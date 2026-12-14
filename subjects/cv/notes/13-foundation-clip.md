# 13 · L14–L15 · Foundation models and CLIP

> Sources: L14 worksheet ("Worksheet 13b: One Model, Many Tasks", vision foundation models), L15 worksheet ("Worksheet 14: Matching Images to Words", CLIP), the L14 and L15 worksheet MCQs (10 each), Contest 2 Q1, Q3, Q5, Q10, Q12, Q14, Q20, Q23.
> Exam weight evidence: Contest 2 (25 MCQs on L13–L20) took **8 of its 25 questions** from this block: four 1-mark definitions (what defines a foundation model, which pretext task gives zero-shot, where CLIP's supervision comes from), 2-mark questions on collapse, prompt wording and a cosine numerical, and 3-mark questions on CLIP for safety certification and MAE's 75% masking. The instructor reuses questions, so learn these eight cold. Written answers come from the worksheets' Self-check S1–S8.

## Big picture

Until L13 every problem started from zero: collect labels for one task, train one model for that task. A **foundation model** (FM) flips this: train **one large model once** on a huge, varied, mostly **unlabelled** image collection, then **adapt it cheaply** to many tasks (classify, segment, retrieve, detect) [L14 P1]. Nobody can label billions of images, so the model must teach itself with **self-supervised learning (SSL)**: hide part of the data and learn to recover it [L14 P3]. **CLIP** (Contrastive Language–Image Pre-training) is the most famous example: it learns from web image–caption pairs to put images and text into **one shared space**, so you can classify an image into classes it never trained on just by typing their names (**zero-shot**) [L15 P2–P3].

> **Analogy:** The old way is hiring a different specialist for every chore. A foundation model is one broadly educated graduate who can be trained for almost any chore in a few days [L14 P1].

> **Yaad rakho:** Ek baar bada model train karo (scale + self-supervised data), phir har task ke liye sasta adapt karo.

Spell-outs used in this block: FM = foundation model; ViT = Vision Transformer; CNN = convolutional neural network; SSL = self-supervised learning; MAE = Masked Autoencoder; CLIP = Contrastive Language–Image Pre-training; DINO = self-DIstillation with NO labels; SimCLR = Simple framework for Contrastive Learning of visual Representations; BYOL = Bootstrap Your Own Latent; EMA = exponential moving average; LoRA = Low-Rank Adaptation; InfoNCE = Info Noise-Contrastive Estimation (the contrastive loss); τ = temperature; SKU = stock-keeping unit (one product variant).

## Concepts

### What makes a vision foundation model

**Plain meaning.** A model trained on broad data at large scale that can be adapted to a wide range of downstream tasks (the term is from Bommasani et al., Stanford, 2021) [L14 P1].

**The three properties (miss any one and it breaks)** [L14 P1; Contest 2 Q1]:

| Property | What it means | Miss it → |
|---|---|---|
| **Scale** | large model, large data, lots of compute | narrow |
| **Broad data via self-supervision** | learns from mostly unlabelled images, so it covers very wide content | cannot see broad data |
| **Adaptability** | one trained model serves many tasks (classification, segmentation, retrieval …) | cannot be reused |

**Label efficiency** is the payoff: an adapted FM reaches strong accuracy with far fewer labels of your own.

**Why the ViT is the default backbone** [L14 P2]:
1. **Few priors (weak inductive bias).** A CNN assumes nearby pixels relate and one filter works everywhere; that wins on little data. A ViT assumes little and learns structure from data; at foundation scale it learns *better* assumptions than we hand-design (the L13 crossover).
2. **Scales smoothly.** ViTs keep improving as model and data grow; CNNs plateau earlier.
3. **Patches are tokens.** An image becomes a token sequence, the same form language uses for words, so one architecture serves vision, language and vision-language models (CLIP, MLLMs).

**Good foundation data** [L14 P3]: scale (millions to billions), diversity (many domains), mostly unlabelled, and care with quality, deduplication and bias.

**The labelling bottleneck** [L14 P3]: 5 billion images × 10 s = 5 × 10¹⁰ s; one year = 31,536,000 s, so about **1,585 years (≈ 1,600)** of non-stop labelling. So supervision must come from the data itself.

> **Exam tip:** Contest 2 Q1's answer is word for word "scale + broad self-supervised data + adaptability to many tasks". A conventional model learns a task; a foundation model learns general structure first and the task second.

### Self-supervised pretext tasks: MAE, CLIP, DINO

**Plain meaning.** **Self-supervised learning:** build a training task whose answers come from the data (hide part of the input, predict it), so no human labels. The made-up task is the **pretext task**; the task you actually care about is the **downstream task** [L14 P3].

**The three families and what each gives** [L14 P4; Contest 2 Q3]:

| Family | What is hidden / matched | Capability it produces |
|---|---|---|
| **Masked image modelling (MAE)** | hide ~75% of patches, reconstruct them | strong **dense features** (segmentation, fine-tuning) |
| **Contrastive image–text (CLIP)** | match each image to its caption, push wrong pairs apart | **zero-shot recognition** from text, language grounding |
| **Self-distillation (DINO)** | two augmented views must agree (teacher–student) | strong **dense features** for segmentation and retrieval |

**Same data, different pretext task, different capability.** Pick the pretext task by the capability you want.

**Three criteria for a good pretext task:** (1) solvable from data alone, (2) **hard enough** to require understanding (no cheap shortcut), (3) transfers well.

**Why 75% masking?** With only 10% hidden, the model can cheat by copying from visible neighbours (interpolation) without understanding the scene. Hiding 75% removes that shortcut [L14 R4; Contest 2 Q23].

**Masked-patch count:** 224 × 224 image, patch 16 → 14 × 14 = 196 patches; hidden 0.75 × 196 = **147**, visible **49** [L14 P4].

### Representation collapse

**Plain meaning.** If the objective only says "make two views of the same image similar", the cheapest solution is to **map every image to the same vector**. Every pair is then perfectly similar, the loss is near zero, and the model has learned nothing [L14 P5; Contest 2 Q10].

**Two fixes** [L14 P5]:
- **Contrastive methods** (CLIP, SimCLR) add **negative pairs**: an embedding must be close to its match *and far from other images*. All-same now breaks the objective.
- **Self-distillation** (DINO, BYOL) uses a **teacher–student** setup with a **stop-gradient** and a slowly updated **EMA teacher**, so the target the student chases cannot collapse.

**Augmentations are the training signal.** With no labels, two altered views (crops, flips, colour shifts) of one image are treated as "the same thing". To succeed, the features must become **invariant** to those changes, which makes them robust.

> **Analogy:** A teacher who only checks "did both students write the same answer?" can be fooled if both write nothing. Negatives add "and different from everyone else's question".

### Adaptation: zero-shot, linear probe, LoRA, full fine-tuning

**The spectrum** (cheapest first; move down only if accuracy is not enough; most projects never need full fine-tuning) [L14 P6]:

| Method | What you train | Data | Cost |
|---|---|---|---|
| **Zero-shot** | nothing (CLIP-style matching) | none | lowest |
| **Linear probe** | a small classifier head on **frozen** features | little | low; quick baseline |
| **LoRA / adapters** | a few added parameters | moderate | medium; near full fine-tune accuracy |
| **Full fine-tune** | the whole model | most | highest; top accuracy |

**Parameter fraction** [L14 P6]: ViT-Base ≈ 86,000,000 parameters. A linear probe from 768-dim features to 10 classes = 768 × 10 + 10 = **7,690** parameters = **≈ 0.009%** of the backbone.

**Alignment, two senses** [L14 P6]: (1) **Representational alignment**: bring two spaces together so related things land near each other (CLIP puts a cat photo near "a photo of a cat"; this is what makes zero-shot possible). (2) Alignment to human intent and values (from language models).

**The model tour:** ViT (backbone), CLIP (image–text, zero-shot), MAE (masked reconstruction), DINO/DINOv2 (dense features), SAM (promptable segmentation, block 14), plus EVA and Florence.

**Limitations of the paradigm:** cost and access (few can pretrain; most adapt), bias (web data), environmental impact (energy), evaluation (a general capability is hard to measure).

### CLIP: two encoders and contrastive training

**The problem it fixes** [L15 P1]: a fixed-label classifier (1,000 ImageNet outputs) can never say "capybara" or "pneumothorax". Three limits: the label set is **frozen**; every new class needs **new labels and retraining**; labels carry **no meaning** (class 7 is just an index). **Reframe:** match the image to a *description in words*, supplied at test time.

**Move 1, two encoders, one space (dual encoder):** an **image encoder** (ViT or CNN) and a **text encoder** (a transformer) each output a vector of the same length D, after a final linear projection, in one **shared embedding space** [L15 P2].

**Move 2, similarity is cosine:**

    cos(i, t) = (i · t) / (|i| |t|)        range −1 … +1, measures the angle only

Worked: i = [3, 4], t = [4, 3]: i · t = 12 + 12 = 24; |i| = |t| = 5; cos = 24 / 25 = **0.96** [L15 P2].

**Move 3, contrastive training:** a batch of **N** web (image, caption) pairs → N × N **similarity matrix** (rows images, columns captions). The **N correct pairs are on the diagonal**; the **N² − N** wrong pairs are off-diagonal. Train the diagonal **up**, the off-diagonal **down**. **The pairing itself is the label**: no hand annotation [L15 P2; Contest 2 Q5].

**The loss (InfoNCE, temperature-scaled softmax) on one row:** divide the row's cosines by **τ**, softmax, loss = −ln(p of the true caption). Symmetric: done per row (image → texts) and per column (text → images). **Small τ sharpens** the softmax (more decisive) [L15 P2].

> **Analogy:** A matching game at a wedding: each guest (image) must find their own name card (caption) on a big table. Pull towards your own card, away from everyone else's.

### Zero-shot classification and prompt engineering

**Five steps** [L15 P3]:
1. Write a prompt per class: "a photo of a {class}".
2. Text-encode every prompt.
3. Image-encode the image.
4. Cosine similarity of the image with each prompt.
5. Softmax (after dividing by τ) → class probabilities → the top one is the prediction.

The "classifier" is just the set of text embeddings you chose **at test time**, so the class list can change with no retraining (**open vocabulary**).

**Why "a photo of a {class}"?** CLIP's text encoder trained on natural **captions**, not bare nouns, so a bare word like "cat" is **out of distribution**. Caption-style wording matches training and measurably helps (worksheet figure: "cat" → 0.20, "a photo of a cat" → 0.72) [L15 P3; Contest 2 Q12]. Add domain words ("a chest X-ray showing {finding}", "a satellite photo of {class}") and average several templates (**prompt ensembling**).

### CLIP limitations

[L15 P4; Contest 2 Q20]
- A **fine-tuned specialist usually wins once labels exist**: zero-shot is the baseline, not the ceiling.
- **Weak at counting, spatial relations and fine-grained** distinctions (bird species, SKUs, defect types).
- **Prompt-sensitive.**
- **Inherits web bias and gaps** (rare online concepts such as medical or industrial images → distribution shift).
- **Not a detector or segmenter**: it scores the whole image against the whole text; it cannot localise.

| | CLIP zero-shot | Fine-tuned supervised model |
|---|---|---|
| Labels needed | none | many per class |
| New classes | type the text | retrain / relabel |
| Accuracy ceiling | good baseline | higher with enough data |
| Counting / spatial / fine-grained | weak | can be trained |
| Localisation | no | detectors / segmenters |
| Best when | few labels, open vocabulary, fast start | labels available, peak accuracy |

**System patterns** [L15 P5]: **detect-then-match** (a detector proposes crops, CLIP names each crop = open-vocabulary detection); CLIP as a **triage baseline, not a diagnosis** for medical images. CLIP's shared space later powers text-to-image diffusion (block 15), SAM + CLIP naming and MLLMs (block 14).

## Worked examples

### 1. The labelling bottleneck [L14 P3, P1]

Formula: years = (images × seconds per image) ÷ seconds per year.
- 5,000,000,000 × 10 s = 5 × 10¹⁰ s.
- One year = 365 × 24 × 3600 = 31,536,000 s.
- 5 × 10¹⁰ ÷ 3.1536 × 10⁷ = **1,585 years ≈ 1,600**.
- Practice P1: 2 × 10⁹ × 8 s = 1.6 × 10¹⁰ s; ÷ 3.15 × 10⁷ = **≈ 508 years**.
- Why it matters: labels cannot supply the supervision, so training must be **self-supervised**.
- Slip: using 3,600 s (one hour) or 86,400 s (one day) as "a year".

### 2. Masked patches [L14 P4, S5]

- Patches per side = 224 / 16 = 14; total = 14 × 14 = **196**.
- Hidden = 0.75 × 196 = **147**; visible = 196 − 147 = **49**.
- Slip: adding a CLS token here. MAE masking counts image patches only.

### 3. Linear-probe parameter fraction [L14 P6, P5]

Formula: head parameters = D × classes + classes (weights + one bias per class).
- 768 × 10 + 10 = **7,690**; 7,690 / 86,000,000 = 0.0000894 = **0.009%**.
- P5: 768 × 20 + 20 = **15,380**; 15,380 / 86,000,000 = **0.018%**.
- Why it is cheap: the backbone is **frozen**, so gradients and optimiser state cover only the head.
- Slip: forgetting the + classes bias term; reporting 0.018 instead of 0.018%.

### 4. Cosine similarity [L15 P2, P1, S3; Contest 2 Q14]

Formula: cos = (i · t) / (|i| × |t|), where i · t multiplies matching entries and adds them, and |v| = √(sum of squares).
- i = [1, 2, 2], t = [2, 0, 1]: i · t = 2 + 0 + 2 = 4; |i| = √9 = 3; |t| = √5 = 2.236; cos = 4 / 6.708 = **0.596**.
- Contest 2 Q14: [2, 1, 2] and [1, 2, 2]: dot = 2 + 2 + 4 = 8; both norms = √9 = 3; cos = 8 / 9 = **0.889**.
- S3: [0, 3, 4] and [0, 4, 3]: 24 / 25 = **0.96**.
- Slips: norm as a plain sum (1 + 2 + 2 = 5) instead of √(sum of squares); dividing by only one norm.

### 5. Contrastive loss on one row [L15 P2, P1]

- Cosines [0.9, 0.2, 0.1], true match first, τ = 0.5 → scaled [1.8, 0.4, 0.2].
- e^1.8 = 6.05, e^0.4 = 1.49, e^0.2 = 1.22; sum 8.76.
- p₁ = 6.05 / 8.76 = **0.69**; loss = −ln 0.69 = **0.37**.
- P1(c): scaled [2, 1, 0]: 7.39 + 2.72 + 1 = 11.11; p = **0.665**; loss = −ln 0.665 = **0.408**.
- Batch counts (P1(b)): N = 6 → **6** diagonal (correct) and 6² − 6 = **30** off-diagonal (wrong) pairs.
- Slips: dividing by 2 instead of by 0.5; taking −ln(1 − p).

### 6. Zero-shot by hand [L15 P3, P2, S6]

- Cosines: cat 0.10, dog 0.25, bird 0.05; τ = 0.1 → [1.0, 2.5, 0.5].
- e¹ = 2.72, e^2.5 = 12.18, e^0.5 = 1.65; sum 16.55.
- p(cat) = **0.16**, p(dog) = **0.74**, p(bird) = **0.10** → predict **dog**.
- P2: [0.30, 0.20, 0.10, 0.05] / 0.1 = [3, 2, 1, 0.5]; 20.09 + 7.39 + 2.72 + 1.65 = 31.85; p(car) = 20.09 / 31.85 = **0.63**.
- S6: [0.3, 0.1, 0.05] → [3, 1, 0.5]; sum 24.46; first class p = **0.82**.

## How it is asked

**Pattern 1: "What defines / which property" (1 mark).** Teach-back: the three properties. Also asked as "which is NOT a property", "why ViT is the backbone". Real question [Contest 2 Q1]: *What defines a vision foundation model?* Answer: **scale + broad self-supervised data + adaptability to many tasks**. Options that say "trained on ImageNet with full supervision", "has a billion parameters" or "needs no adaptation" are wrong: supervision on a fixed label set is the old pattern; size alone is not the definition; foundation models are adapted.

**Pattern 2: "Which pretext task for capability X" (1 mark).** Zero-shot from text → **contrastive image–text (CLIP)** [Contest 2 Q3]. Dense per-pixel features → MAE or DINO. The trap is swapping MAE and CLIP.

**Pattern 3: "Where does CLIP's supervision come from?" (1 mark)** [Contest 2 Q5] → **the pairing of each image with its caption** (the diagonal of the N × N matrix). Not human class labels, not clustering.

**Pattern 4: collapse (2 marks)** [Contest 2 Q10] → **every image maps to one vector**; negatives push different images apart (or a stop-gradient EMA teacher). Distractors: overfitting, distribution shift, vanishing gradients.

**Pattern 5: prompt wording (2 marks)** [Contest 2 Q12] → **the text encoder was trained on captions, so a bare word is out of distribution.** Distractors: "CLIP cannot tokenise single words", "dimension mismatch".

**Pattern 6: numericals (2 marks)** [Contest 2 Q14] cosine; worksheet MCQs ask the τ-scaled loss, zero-shot softmax, labelling years, masked-patch counts, probe fraction.

**Pattern 7: "CLIP or fine-tune?" scenario (3 marks)** [Contest 2 Q20]: CLIP zero-shot for 99%-recall safety certification? → **No: CLIP is weak at fine-grained distinctions; a fine-tuned model wins once labels exist.**

**Pattern 8: "Why mask 75%?" (3 marks)** [Contest 2 Q23] → **with few patches hidden the model can just interpolate neighbours without understanding**. Distractors: "it cuts compute by 75%" (a side benefit, not the reason), "it matches the paper's default".

Written (Section B style): S1 (define FM + three properties), S4 (three pretext families), S6 (collapse and two fixes), S7 (adaptation spectrum), L15 S4 (contrastive training on the N × N matrix), S5 (five zero-shot steps), S7 (three CLIP weaknesses), P4 design question (wildlife NGO).

## Exam recipe

**Cosine similarity**
1. Dot product: multiply matching entries, add.
2. Each norm: √(sum of squares).
3. Divide the dot by the product of the norms. Sanity: −1 ≤ cos ≤ 1.

**Contrastive / zero-shot softmax**
1. Divide each cosine by τ.
2. Exponentiate each (use the e-values given).
3. Sum; divide each by the sum → probabilities.
4. Zero-shot: predict the largest. Loss: −ln(p of the true pair).

**Choose the adaptation**
1. No labels, need it now / open vocabulary → zero-shot.
2. A few labels, want a quick baseline → linear probe on frozen features.
3. Moderate labels, want near-best accuracy cheaply → LoRA / adapters.
4. Ample labels and compute, top accuracy → full fine-tune.

**Design question with CLIP**
1. First pass: CLIP zero-shot with domain prompts ("a camera-trap photo of a {species}").
2. Need localisation or counting → add a detector (detect-then-match).
3. Priority classes / safety-critical → collect labels and fine-tune; report per-class recall.
4. Warn: fine-grained confusions, distribution shift, human review.

## Traps

- "Foundation model = big model." **Fix:** scale **and** broad self-supervised data **and** adaptability.
- Swapping MAE and CLIP. **Fix:** MAE/DINO → dense features; CLIP → zero-shot from text.
- "Collapse = overfitting." **Fix:** collapse = one constant vector for all images; low loss, useless features.
- "Self-distillation uses negatives." **Fix:** contrastive uses negatives; self-distillation uses teacher–student + stop-gradient + EMA.
- "75% masking is good because it is cheaper." **Fix:** it is good because it is **hard enough** to force understanding.
- Linear probe fraction without the bias, or as a plain number instead of a percentage.
- Norm as a sum of entries. **Fix:** √(sum of squares).
- Dividing by τ = 0.5 as "halving". **Fix:** dividing by 0.5 **doubles** the scores.
- Loss as −ln(1 − p). **Fix:** −ln(p of the correct pair).
- "CLIP needs retraining for a new class." **Fix:** just type a new prompt.
- "CLIP can count / localise / certify." **Fix:** no; use a detector or a fine-tuned model.
- Bare class words as prompts. **Fix:** "a photo of a {class}", plus domain wording and ensembling.

## Practice

1. A team has 600 labelled defect images and an 86M-parameter ViT-Base backbone. They want a fast, cheap accuracy baseline today. Which adaptation, and how many parameters train if the head maps 768 features to 4 classes?

<details><summary>Answer</summary>

**Linear probe** on the frozen backbone. Head = 768 × 4 + 4 = **3,076** parameters, about 3,076 / 86,000,000 ≈ **0.0036%** of the backbone. Only the head trains, so it is quick and cheap; move to LoRA only if the baseline is not accurate enough.

</details>

2. Compute the cosine similarity of i = [1, 0, 1] and t = [1, 1, 0], and say whether it is a strong match.

<details><summary>Answer</summary>

i · t = 1 + 0 + 0 = 1; |i| = √2, |t| = √2; cos = 1 / 2 = **0.5**. A moderate match: the angle is 60°, far from the 0.96-type values of a strong match.

</details>

3. Zero-shot cosines are [0.20, 0.30, 0.10] for "a photo of a cat / dog / bird" with τ = 0.1. Using e² = 7.39, e³ = 20.09, e¹ = 2.72, give the prediction and its probability.

<details><summary>Answer</summary>

Scaled [2, 3, 1]; exponentials 7.39, 20.09, 2.72; sum 30.20. p(dog) = 20.09 / 30.20 = **0.67** → **dog**. (cat 0.24, bird 0.09.)

</details>

4. A self-supervised model trained to "make two views agree" reaches near-zero loss in a few hundred steps, but a linear probe on its features scores at chance. Name the failure and two fixes.

<details><summary>Answer</summary>

**Representation collapse**: it maps every image to the same vector. Fixes: **negative pairs** (contrastive, as in CLIP/SimCLR) so different images must differ, or a **teacher–student with stop-gradient and an EMA teacher** (DINO/BYOL).

</details>

5. (Written, 6 marks) Explain how CLIP is trained and how it classifies an image into classes it never trained on. Give one limitation.

<details><summary>Answer</summary>

Definition: CLIP is a dual encoder (image encoder: ViT/CNN; text encoder: transformer) mapping both into one D-dimensional shared space. Training: a batch of N web image–caption pairs gives an N × N cosine matrix; a temperature-scaled softmax (InfoNCE) loss, symmetric over rows and columns, pushes the N diagonal (correct) pairs up and the N² − N off-diagonal pairs down; the pairing is the label, so no manual annotation. Zero-shot: write "a photo of a {class}" per class, text-encode, image-encode, cosine, softmax, take the top. Example: cosines cat 0.10, dog 0.25, bird 0.05 at τ = 0.1 → dog 0.74. Limitation: weak at counting, spatial relations and fine-grained classes, and cannot localise; a fine-tuned model wins once labels exist.

</details>

## One-day revision

- **FM** = trained once on broad data at scale, adapted to many tasks. Three properties: **scale, broad self-supervised data, adaptability**. Payoff: label efficiency.
- **ViT as backbone:** few priors (asset at scale), scales smoothly, patches = tokens (shared with language).
- **Labelling bottleneck:** 5 × 10⁹ × 10 s ÷ 31,536,000 ≈ 1,585 ≈ 1,600 years → SSL.
- **SSL:** pretext task hides part of the input, target comes from the data; downstream = the real task.
- **Families:** MAE (hide 75%, dense features), CLIP (image–text contrastive, zero-shot), DINO (two views agree via teacher–student, dense features). Criteria: solvable from data, hard enough, transferable. 224/16 → 196 patches, 147 hidden, 49 visible.
- **Collapse:** all images → one vector. Fix: negatives (contrastive) or teacher–student + stop-gradient + EMA (self-distillation). Augmentations make the signal; features become invariant.
- **Adaptation:** zero-shot (train nothing) → linear probe (head on frozen features; 768×10+10 = 7,690 ≈ 0.009% of 86M) → LoRA (few added params) → full fine-tune (all). Start cheap.
- **Alignment:** representational (shared space, makes zero-shot possible) vs alignment to human intent.
- **Limits of FMs:** cost/access, bias, energy, evaluation.
- **CLIP:** dual encoder → shared space; cosine = dot / (norms); N × N matrix, diagonal up, off-diagonal (N² − N) down; pairing is the label; InfoNCE with τ (small τ sharpens). [3,4]·[4,3] → 0.96.
- **Zero-shot:** prompt per class → text-encode → image-encode → cosine → softmax; class list = text at test time. "a photo of a {class}" because the encoder learned captions.
- **CLIP weaknesses:** fine-tuned wins with labels; counting/spatial/fine-grained; prompt-sensitive; web bias; cannot localise. Detect-then-match for open-vocabulary detection.

## Two-hour revision

- Contest 2 answers: Q1 scale + broad SSL data + adaptability; Q3 CLIP for zero-shot; Q5 image–caption pairing; Q10 collapse; Q12 captions → bare word out of distribution; Q14 cos = 8/9 = 0.889; Q20 CLIP weak at fine-grained → fine-tune; Q23 few masked → interpolation shortcut.
- Cosine: dot ÷ (√Σi² × √Σt²). Softmax: ÷τ, exp, normalise; loss −ln p.
- MAE 75%: 196 → 147 hidden, 49 visible.
- Adaptation ladder: zero-shot → linear probe → LoRA → full fine-tune.
- Trap: dividing by τ = 0.5 doubles the scores.

## Thirty-minute revision

- FM = scale + broad self-supervised data + adaptability.
- MAE/DINO → dense features; CLIP → zero-shot from text.
- Collapse = everything maps to one vector; fix with negatives or EMA teacher + stop-gradient.
- CLIP's label = the image–caption pairing (diagonal of N × N; N² − N negatives).
- cos([2,1,2],[1,2,2]) = 8/9 = 0.889.
- "a photo of a {class}" because CLIP learned from captions.
- CLIP can't count, localise or do fine-grained; fine-tune once labels exist.
- 75% masking stops the interpolation shortcut.
