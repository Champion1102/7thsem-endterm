# 12 · L13 · Attention and the Vision Transformer

> Sources: Worksheet L13 (Attention Is All You Need: self-attention, multi-head attention, the Vision Transformer), L13 worksheet MCQs.
> Exam weight evidence: Contest 2 (L13–L20, 25 MCQs) asked five questions from this block: Q4 (what V is, 1 mark), Q9 (why divide by √dₖ, 2 marks), Q11 (256 × 256 image, 16 × 16 patches → 257 tokens, 2 marks), Q19 (ViT-L from scratch on 3k images fails, 3 marks) and Q22 (attention by hand → [0.910, 0.335], 3 marks). The instructor reuses questions, so expect these again, with new numbers in the numericals.

## Big picture

A convolution looks only at a small window, so a CNN (convolutional neural network) needs many layers before far-apart pixels can "talk". **Attention** lets every position look at every other position in **one** layer. It is soft matching: each token asks a question (query), compares it with what every token offers (keys) by a dot product, turns the scores into weights with softmax, and takes a weighted blend of their contents (values). The **ViT** (Vision Transformer) cuts the image into patches, treats them as a sentence of tokens, adds a **CLS** (classification) token and position information, and runs a transformer encoder. Because the ViT has almost no built-in image assumptions, it needs a lot of data or pretraining.

> **Analogy:** a CNN is a game of Chinese whispers: a message crosses the room one neighbour at a time. Attention is a group call: everyone hears everyone at once.

> **Yaad rakho:** conv = local, depth chahiye; attention = global, ek layer kaafi.

## Concepts

### Why convolution is local and attention is global

- A 3 × 3 convolution sees a tiny window. Each extra 3 × 3 layer grows the **receptive field** by about **2 pixels** (1 on each side). To reach a pixel 20 pixels away you need about **10 layers** (20 / 2) [L13 R1].
- So in a CNN, long-range relationships form **late and weakly**, and the network spends depth just widening its view. Locality is good for efficiency, bad for global reasoning.
- **Attention removes the locality limit:** in one attention layer every token computes a relationship with every other token directly. Global context from layer 1.

**Key insight:** convolution is local by construction, so global relationships cost depth; attention is global by construction, so one layer connects everything to everything.

### Scaled dot-product attention: Q, K, V

You already know matching: SIFT (scale-invariant feature transform) descriptors, ByteTrack, DETR. Attention matches with two twists: the comparison is a **dot product**, and instead of one winner it takes a **weighted blend** of all.

Each token makes three vectors with three learned linear projections:

| Vector | Meaning | Analogy (library search) |
|---|---|---|
| **Query (Q)** | what this token is **looking for** | the question you type |
| **Key (K)** | what each token **offers**, for matching | the title/tags on each book |
| **Value (V)** | the **content** a token contributes once matched | the book's actual pages |

**The four-step recipe (one query):**

1. **Score:** dot the query with every key. Big dot product = good match.
2. **Scale:** divide every score by **√dₖ** (dₖ = key dimension).
3. **Weight:** softmax the scaled scores into weights that sum to 1 (the "soft" part).
4. **Blend:** output = weighted sum of the value vectors.

The one equation to write from memory:

    Attention(Q, K, V) = softmax( Q Kᵀ / √dₖ ) V

Matrix shapes: Q (n × dₖ) · Kᵀ (dₖ × n) → QKᵀ (n × n, "who attends to whom") → ÷√dₖ, row-wise softmax → A (n × n, rows sum to 1) → A · V (n × dᵥ) → output (n × dᵥ).

**Why divide by √dₖ (Contest 2 Q9).** A dot product is a sum of dₖ products, so scores grow as dₖ grows. Large scores make softmax **saturate toward one-hot**, which kills the gradient and stops learning.

- scaled scores [2, 0, 1] → softmax ≈ [0.67, 0.09, 0.24] (healthy, soft)
- at dₖ = 64 the same pattern gives raw scores ≈ [16, 0, 8] → softmax ≈ [0.9997, 0, 0.0003] (saturated)
- divide by √64 = 8 → [2, 0, 1] again (healthy)

**Soft vs hard.** Hungarian matching (L9) picks one winner (hard argmax). Attention blends all values (soft). Softness makes attention **differentiable**, so Q and K can be learned by backpropagation. An argmax would give a crisp pick but no useful gradient [L13 R2].

### Multi-head attention

- A patch may relate to others by colour, position and texture at once. One attention computation learns one kind of relationship.
- **Multi-head attention** runs h attention computations ("heads") in parallel, each with its own learned Q, K, V projections into a smaller space. Concatenate the heads' outputs, then project back.
- Model dimension D, h heads → each head works in **dₖ = D / h**. ViT-Base: D = 768, h = 12 → dₖ = 64. D = 512, h = 8 → dₖ = 64 [L13 P2].

**Transformer encoder block** (L6 callback): two sublayers, each wrapped in a **residual add** and a **LayerNorm**:

1. Multi-head self-attention → add input back → LayerNorm.
2. Position-wise feed-forward (two linear layers with a **GELU** (Gaussian error linear unit) between) → add → LayerNorm.

- The residual "add" is the ResNet skip from L6 (gradient highway; add, not concat).
- **LayerNorm, not BatchNorm:** LayerNorm normalizes across the features of each token, so it does not depend on batch size.
- Stack L blocks = the encoder. The original transformer is **post-norm** (LN after each add); ViT and most modern models are **pre-norm** (LN before each sublayer), which trains more stably when deep.

### Positional encoding

- Attention treats its input as a **set**. Shuffle the tokens and every output shuffles the same way: attention is **permutation-equivariant**. The model cannot tell patch 1 from patch 50.
- For images this is fatal: position carries meaning. Without positions, a ViT given scrambled patches gives the **same** prediction [L13 P2(b)].
- **Fix:** **add** a positional-encoding vector to each token embedding before the encoder (token + position). It is an **addition, not a concatenation**. Two kinds: fixed **sinusoidal** (original transformer) and **learned** (ViT).

> **Analogy:** a jigsaw puzzle tipped out of its box. Every piece is there, but without the picture on the box you don't know where each goes. Positional encoding writes the grid position on the back of each piece.

### Vision Transformer: patches, CLS token and token count

ViT's one idea: turn the image into a **sentence of patches**. Pipeline [L13 Part 4]:

1. **Patchify:** cut the image into fixed-size square patches (for example 16 × 16).
2. **Flatten and embed:** flatten each patch's pixels and pass it through **one shared linear layer** → a token (the **patch embedding**, the only image-specific learned step).
3. **Prepend the [CLS] token:** one extra **learnable** token that gathers a summary of the whole image.
4. **Add positional encodings:** learned, one per patch position plus one for CLS.
5. **Transformer encoder:** L blocks; every patch attends to every other at every layer.
6. **Read out:** final CLS vector → small **MLP head** (multi-layer perceptron) → class.

**Token arithmetic (formulas):**

    patches per side     = image side / patch side
    number of patches    = (patches per side)²
    flattened patch size = patch side × patch side × channels   (3 for RGB)
    sequence length      = number of patches + 1 (CLS)

224 × 224, 16 × 16, RGB → 14 per side, 196 patches, 16 × 16 × 3 = 768 values per patch (ViT-Base also uses D = 768), **197 tokens**.

**Cost.** Attention cost grows with the **square** of the token count (an n × n matrix). Halving the patch side quadruples the tokens: 224 with 8 × 8 patches → 28 × 28 = 784 tokens = 4× the tokens, so about **16×** the attention compute. Smaller patches keep more detail (more accurate) but are much more expensive [L13 R3].

A trained ViT's CLS token attends mostly to the object, not the background: free interpretability and the seed of label-free segmentation (DINO, self-distillation with no labels, L15).

### ViT vs CNN: inductive bias and data

- **Inductive bias** = assumptions built into an architecture. A CNN has two: **locality** (nearby pixels relate) and **translation equivariance** (a feature is the same wherever it appears, because one kernel slides everywhere). These are correct priors for images, so a CNN learns efficiently from limited data.
- A ViT has almost none: attention is global and order-blind; the only spatial prior is the learned position embeddings. It must **learn image structure from the data**. Powerful at scale, but **data-hungry**.
- Accuracy vs dataset size: CNN wins on small and medium data; ViT overtakes only with large data or large-scale pretraining then fine-tuning (the crossover).
- So you almost never train a ViT from scratch on a normal dataset. **Fine-tune a pretrained ViT** (L6) with heavy augmentation and regularization (L11), or use a CNN.

| | CNN | Vision Transformer |
|---|---|---|
| Core operation | local convolution | global self-attention |
| Inductive bias | locality + translation equivariance | almost none (learned positions) |
| Data efficiency | strong on small data | data-hungry; needs scale or pretraining |
| Receptive field | grows with depth | global from layer 1 |
| Cost driver | image resolution | token count, squared |
| Best when | limited data, edge, real-time | large data or strong pretraining |

**DECIDE — when to reach for what [L13]:**

| Situation | Reach for |
|---|---|
| Global, long-range relationships matter | Self-attention (transformer) |
| Small or medium labelled dataset, from scratch | CNN (locality prior wins) |
| Want a ViT but have limited data | Pretrained ViT, fine-tune, heavy augmentation |
| Order or position matters (it does, for images) | Add positional encodings |
| Softmax attention saturating, training stalls | Check that the √dₖ scaling is there |
| Need several relationship types at once | Multi-head attention |
| Edge or real-time, tight compute | CNN, or a small / hybrid model (attention is quadratic in tokens) |

Carry forward: DETR (L10) was the first transformer; CLIP (L15) uses transformer encoders for image and text; SAM (L17) uses a ViT image encoder; modern systems often use hybrid CNN + transformer backbones.

## Worked examples

### Example 1 — Attention by hand, the worksheet's example [L13 Part 2]

dₖ = 4, so the scale is √4 = 2. q = [1, 0, 1, 0]; k₁ = [1, 0, 1, 0], k₂ = [0, 1, 0, 1], k₃ = [1, 0, 0, 0]; v₁ = [1, 0], v₂ = [0, 1], v₃ = [1, 1].

1. **Score** q · kᵢ (multiply matching positions, add):
   - s₁ = 1·1 + 0·0 + 1·1 + 0·0 = **2**
   - s₂ = 1·0 + 0·1 + 1·0 + 0·1 = **0**
   - s₃ = 1·1 + 0 + 0 + 0 = **1**
2. **Scale** ÷ 2: [1.0, 0.0, 0.5].
3. **Softmax:** e¹ = 2.718, e⁰ = 1, e^0.5 = 1.649; sum = 5.367. Weights: 2.718 / 5.367 = **0.506**, 1 / 5.367 = **0.186**, 1.649 / 5.367 = **0.307**.
4. **Blend:** 0.506·[1, 0] + 0.186·[0, 1] + 0.307·[1, 1] = [0.506 + 0.307, 0.186 + 0.307] = **[0.813, 0.493]**.

Reading: the query equals key 1, so value 1 gets the biggest share, but the output is a **blend, not a pick**. A hard matcher would return v₁ = [1, 0].

### Example 2 — Contest 2 Q22 (3 marks)

q = [0, 2, 0, 0]; k₁ = [0, 2, 0, 0], k₂ = [0, 0, 0, 2], k₃ = [2, 1, 0, 0]; v₁ = [1, 0], v₂ = [0, 1], v₃ = [1, 1]; dₖ = 4.

1. Scores: q·k₁ = 2·2 = 4; q·k₂ = 0; q·k₃ = 2·1 = 2 → [4, 0, 2].
2. Scale ÷ √4 = 2 → [2, 0, 1].
3. Softmax: e² = 7.389, e⁰ = 1, e¹ = 2.718; sum = 11.107 → [**0.665, 0.090, 0.245**].
4. Output: 0.665·[1, 0] + 0.090·[0, 1] + 0.245·[1, 1] = [0.665 + 0.245, 0.090 + 0.245] = **[0.910, 0.335]**.

Common slips: forgetting to scale (softmax of [4, 0, 2] gives different weights); attaching weight 0.245 to v₂ instead of v₃ (keep each weight with its own key's value).

### Example 3 — Practice P1 [L13 P1]

q = [2, 0, 0, 0]; k₁ = [2, 0, 0, 0], k₂ = [1, 0, 0, 0], k₃ = [0, 0, 1, 0]; same values. e² = 7.39, e¹ = 2.72, e⁰ = 1.

(a) Scores [4, 2, 0]. (b) Scaled [2, 1, 0]. (c) Sum = 11.11 → [**0.665, 0.245, 0.090**]. (d) Output = [0.665 + 0.090, 0.245 + 0.090] = **[0.755, 0.335]**.

### Example 4 — Softmax of [2, 1, 0] [L13 S3]

7.39, 2.72, 1; sum 11.11 → 0.665, 0.245, 0.090 (they add to 1). The highest score gets the largest share, not all of it.

### Example 5 — Two keys [L13 MCQ 6]

q = [2, 0, 0, 0]; k₁ = [2, 0, 0, 0], k₂ = [1, 0, 0, 0]; v₁ = [1, 0], v₂ = [0, 1]. Scores [4, 2] → scaled [2, 1] → 7.39 / 10.11 = **0.731**, 2.72 / 10.11 = **0.269** → output **[0.731, 0.269]**.

### Example 6 — ViT token counts

| Image | Patch | Per side | Patches | Flattened (RGB) | Tokens with CLS |
|---|---|---|---|---|---|
| 224 × 224 | 16 × 16 | 14 | 196 | 768 | **197** [L13 S7] |
| 256 × 256 | 16 × 16 | 16 | 256 | 768 | **257** [Contest 2 Q11] |
| 384 × 384 | 32 × 32 | 12 | 144 | 3072 | **145** [L13 P3] |
| 224 × 224 | 8 × 8 | 28 | 784 | 192 | 785 [L13 R3] |
| 384 × 384 | 16 × 16 → 8 × 8 | 24 → 48 | 576 → 2304 | | 4× tokens, ≈16× attention [L13 MCQ 10] |

Common slip: forgetting the +1 for CLS (Contest 2 Q11's trap answer is 256).

### Example 7 — Heads and dₖ [L13 P2]

D = 512, h = 8 → dₖ = 512 / 8 = **64**. D = 768, h = 12 → **64**.

### Example 8 — Saturation without scaling [L13 Part 2]

At dₖ = 64, raw scores ≈ [16, 0, 8] → softmax ≈ [0.9997, 0.0000, 0.0003]: one-hot, no gradient. ÷ √64 = 8 → [2, 0, 1] → [0.665, 0.090, 0.245].

## How it is asked

The portal export kept each Contest 2 stem and its correct answer, not the wrong options; the options below are rebuilt from the worksheet's traps.

**Pattern 1 — What Q, K and V mean.** Other forms: "match each vector to its role"; "which vector is compared with the query?" (key).

Real question [Contest 2 Q4]: *In attention, V is:*

- what a token is looking for
- what a token offers for matching against queries
- **the content a token contributes once it is matched** ✅
- the softmax weight given to a token

Why: V is the payload that gets blended. "Looking for" is Q; "offers for matching" is K; the weight comes out of softmax(QKᵀ/√dₖ), it is not a vector the token makes.

**Pattern 2 — Why √dₖ.**

Real question [Contest 2 Q9]: *Why are attention scores divided by √dₖ?*

- To make the weights sum to 1
- **Large dot products saturate softmax toward one-hot and shrink the gradients** ✅
- To turn the dot product into a cosine similarity
- To reduce the number of parameters in each head

Why: scores grow with dₖ; big scores make softmax nearly one-hot, so gradients vanish. Softmax (not the scaling) makes weights sum to 1; dividing by √dₖ does not normalise vector lengths, so it is not cosine; it adds no and removes no parameters.

**Pattern 3 — Token count.**

Real question [Contest 2 Q11]: *A ViT gets a 256 × 256 image with 16 × 16 patches. What is the sequence length including the CLS token?*

- 256
- **257** ✅
- 196
- 197

Why: 256 / 16 = 16 per side, 16 × 16 = 256 patches, + 1 CLS = 257. 256 forgets the CLS; 196 and 197 are the 224 × 224 answers.

**Pattern 4 — ViT vs CNN on small data.**

Real question [Contest 2 Q19]: *ViT-L trained from scratch on 3,000 images does poorly. Why?*

- Attention cannot process medical images
- **ViT has weak inductive bias (no built-in locality prior) and is data-hungry** ✅
- ViT has too few parameters for the task
- The CLS token overfits to the background

Why: with no locality or translation equivariance built in, a ViT must learn image structure from data, and 3,000 images is far too few. Fix: fine-tune a pretrained ViT or use a CNN. ViT-L has hundreds of millions of parameters, not too few.

**Pattern 5 — Attention by hand (3 marks).** Contest 2 Q22 (above). Write the four steps with every intermediate number.

Other likely questions (worksheet MCQs): how many 3 × 3 layers to reach 20 pixels (≈10); dₖ per head; scrambled patches without positions (prediction unchanged); 8 × 8 vs 16 × 16 cost (4× tokens, 16× attention); the CLS token's role; the encoder block (attention + feed-forward, each with residual add and LayerNorm).

## Exam recipe

**Attention by hand**
1. Scores sᵢ = q · kᵢ (write each sum).
2. Scale: sᵢ / √dₖ.
3. Exponentiate each, add them, divide each by the sum → weights (check they add to 1).
4. Output = Σ weightᵢ · vᵢ, column by column.

**ViT token count**
1. Per side = image / patch. 2. Patches = per side². 3. Flattened = p × p × 3. 4. Tokens = patches + 1.

**Heads:** dₖ = D / h.

**ViT vs CNN answer:** inductive bias (locality, translation equivariance) → data efficiency → choose CNN or pretrained ViT on small data; ViT wins at scale.

**ViT pipeline (6 steps):** patchify → linear embed → prepend CLS → add positions → L encoder blocks → CLS → MLP head.

## Traps

- **Q, K, V swapped.** Q = looking for, K = offers, V = content.
- **Forgetting to divide by √dₖ**, or dividing by dₖ instead of √dₖ.
- **Saying √dₖ makes the weights sum to 1.** Softmax does that.
- **Forgetting the +1 CLS token** (256 vs 257).
- **Flattened patch without the 3 channels** (256 instead of 768).
- **"Attention cost grows linearly with tokens."** It grows with the square.
- **"Positional encoding is concatenated."** It is added.
- **"Shuffling patches changes the prediction (no positions)."** It does not: attention is permutation-equivariant.
- **"Multi-head = the same relationship learnt several times."** Each head learns a different relationship.
- **"ViT always beats CNN."** Only with large data or pretraining.
- **BatchNorm in the transformer block.** It uses LayerNorm.

## Practice

**Q1.** q = [1, 1, 0, 0]; k₁ = [1, 1, 0, 0], k₂ = [0, 0, 1, 1], k₃ = [1, 0, 0, 0]; v₁ = [1, 0], v₂ = [0, 1], v₃ = [1, 1]; dₖ = 4. Find the output.

<details><summary>Answer</summary>

Scores [2, 0, 1] → scaled [1, 0, 0.5] → exps 2.718, 1, 1.649, sum 5.367 → weights [0.506, 0.186, 0.307] → output [0.506 + 0.307, 0.186 + 0.307] = **[0.813, 0.493]** (same numbers as the worksheet example).

</details>

**Q2.** A 512 × 512 image, 32 × 32 patches, RGB. Patches, flattened length, tokens?

<details><summary>Answer</summary>

512 / 32 = 16 per side → **256** patches; 32 × 32 × 3 = **3072**; 256 + 1 = **257** tokens.

</details>

**Q3.** D = 1024, 16 heads. dₖ per head?

<details><summary>Answer</summary>

1024 / 16 = **64**.

</details>

**Q4.** You have 4,000 images. ViT from scratch or fine-tuned CNN? Why?

<details><summary>Answer</summary>

**Fine-tuned CNN** (or a pretrained ViT fine-tuned with heavy augmentation). A ViT has almost no inductive bias, so from scratch it must learn image structure from data, and 4,000 images is far too few; it overfits. The CNN's locality and translation equivariance are correct priors that make it data-efficient.

</details>

**Q5.** Why are positional encodings needed, and how are they combined with the token?

<details><summary>Answer</summary>

Attention is permutation-equivariant: it treats tokens as a set, so without positions a scrambled image gives the same output. A position vector (sinusoidal or learned; ViT uses learned) is **added** to each token embedding before the encoder.

</details>

## One-day revision

- Conv is local: each 3 × 3 layer adds ~2 px of reach, ~10 layers for 20 px. Attention is global in one layer.
- Q = looking for, K = offers, V = content. Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V. Score → scale → softmax → blend.
- √dₖ: big dₖ → big scores → softmax saturates to one-hot → no gradient. [16, 0, 8] → [0.9997, 0, 0.0003]; ÷8 → [2, 0, 1] → [0.665, 0.090, 0.245].
- Worked: [2, 0, 1] → [1, 0, 0.5] → [0.506, 0.186, 0.307] → [0.813, 0.493]. Contest 2 Q22: [4, 0, 2] → [2, 0, 1] → [0.665, 0.090, 0.245] → [0.910, 0.335]. P1: → [0.755, 0.335].
- Soft (blend, differentiable) vs hard (argmax, Hungarian, no gradient).
- Multi-head: h heads, dₖ = D/h (768/12 = 64; 512/8 = 64); concat then project.
- Encoder block: MHSA + add + LayerNorm; feed-forward (GELU) + add + LayerNorm. LayerNorm per token, batch-independent. Pre-norm in ViT.
- Positional encoding: attention is permutation-equivariant; add (not concat) sinusoidal or learned positions.
- ViT: patchify → shared linear embed → prepend CLS → add positions → encoder → CLS → MLP head. 224/16 → 196 + 1 = 197; flattened 768. 256/16 → 257. 384/32 → 145, 3072.
- Cost ∝ tokens²: 8 × 8 patches → 4× tokens, 16× attention.
- Inductive bias: CNN has locality + translation equivariance → data-efficient; ViT has none → data-hungry; fine-tune a pretrained ViT on normal data.

## Two-hour revision

- softmax(QKᵀ/√dₖ)V; four steps with numbers.
- V = content; Q = query; K = key.
- √dₖ stops softmax saturation (Contest 2 Q9).
- Tokens = (image/patch)² + 1: 256/16 → 257.
- dₖ = D/h. Positions are added. Attention cost is quadratic.
- ViT-L from scratch on 3k images fails: weak inductive bias, data-hungry.

## Thirty-minute revision

- Q looks, K offers, V is content.
- Score, ÷√dₖ, softmax, blend. Q22 → [0.910, 0.335].
- √dₖ prevents one-hot saturation.
- 256/16 → 257 tokens; 224/16 → 197.
- dₖ = D/h = 64.
- No positions → scrambled patches give the same answer.
- Small data → CNN or pretrained ViT.
