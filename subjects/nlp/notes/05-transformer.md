# 05 · Transformer architecture

> Sources: Transformers Phase 1 lecture PDF (21 Sep, pp. 1–24: self-attention, Q/K/V, scaled dot-product attention, multi-head attention, positional encoding), Transformer Phase 2 lecture PDF (23 Sep, pp. 1–15: Add & Norm, FFN, encoder, masking, decoder, cross-attention, linear + softmax, generation), Limitations of Transformer lecture PDF (28 Sep, pp. 1–5), GPT lecture PDF p. 19 (keys and values kept between steps), Practice Sample Paper Section A Q15–Q19 and Section B Q8–Q10, Practice Worksheet Section A Q1–Q3, Portal Quiz 06 (16 Sep) Q4–Q5, Quiz 07 (21 Sep), Quiz 08 (23 Sep), Contest 2 Q1, Q6, Q7, Q9, Mid-term Q15–Q17.
> Exam weight evidence: the instructor names the Transformer for numericals and asks students to "compare architectures, explain their limitations and discuss how those limitations are addressed". The sample paper has five 1-mark MCQs (scaled attention code, FFN parameters, n²d vs nd², RoPE, KV cache) and three long questions (B8 decoder trace with teacher forcing; B9 attention memory and local attention; B10 sinusoidal PE of position 1, why PE, RoPE). Contest 2 had two 3-mark attention calculations (masked and scaled) and the √dₖ variance argument. The mid-term had three 4-mark questions (logit variance, PE dot product, score-matrix memory). The worksheet's whole Section A is positional encoding with attention. Final paper weights are unknown.

## Big picture

The **Transformer** ("Attention Is All You Need", 2017) is a sequence model built **only** from attention and small per-token networks, with **no recurrence**. RNNs read one word at a time, so they are slow (no parallelism) and forget distant words. The Transformer lets **every word look at every other word at once** using **self-attention**, computed with matrix products that run in parallel on a GPU [Transformers Phase 1 pp. 2–3]. Because attention alone does not know word order, **positional encodings** are added to the word embeddings. An **encoder** stack turns the input into context-aware vectors; a **decoder** stack generates the output one token at a time, using **masked self-attention** (no peeking at the future) and **cross-attention** (looking at the encoder) [Transformer Phase 2 pp. 10–13]. The price is that every pair of tokens is scored, so cost grows as **n²**. Part C of the syllabus is about that cost and its fixes: efficient/sparse attention, better positional schemes (relative, RoPE) and the KV cache [Limitations pp. 1–3].

> **Analogy:** An RNN is a relay race: the message passes runner to runner and gets garbled. A Transformer is a round-table meeting: everyone hears everyone directly, at the same time. But with n people the number of conversations is n × n, so a huge meeting gets very expensive.

> **Yaad rakho:** Match → Normalize → Retrieve. QKᵀ (kaun relevant) → softmax (kitna) → × V (woh information le lo).

The instructor's one formula, read left to right [Transformers Phase 1 p. 23]:

```text
Attention(Q, K, V) = softmax( QKᵀ / √dₖ ) V

QKᵀ      how relevant is every key to every query?
/ √dₖ    keep the scores numerically well behaved
softmax  turn scores into weights that sum to 1 in each row
× V      retrieve information according to those weights
```

## Concepts

**Part A — Transformer fundamentals**

### Limitations of RNN-based architectures

**Plain meaning.** An RNN computes hₜ = f(xₜ, hₜ₋₁): each step needs the previous step, so the work is **sequential** [Transformers Phase 1 p. 3].

**The limitations to list.**
1. **No parallelism.** You cannot compute h₅ before h₁ … h₄. Training on long texts is slow, and GPUs sit idle [Transformers Phase 1 p. 3].
2. **Long-range dependencies fade.** In "The man who was standing near the cars that were parked outside the building was very tired", the link man → was must pass through many steps. Self-attention connects them in **one** operation [Transformers Phase 1 p. 14].
3. **Fixed-size bottleneck** in encoder–decoder RNNs (block 04), only partly fixed by attention.
4. **Vanishing/exploding gradients** over many steps (block 03).

The instructor's summary table [Transformers Phase 1 p. 21]:

| Earlier problem | What self-attention provides |
|---|---|
| Fixed encoder–decoder bottleneck | Dynamic token-to-token interactions |
| Long-distance dependencies | Direct connections between distant tokens |
| Sequential RNN computation | Highly parallel matrix operations |
| Context-independent embeddings | Context-dependent representations |
| One attention pattern | Multiple patterns through multiple heads |

### Introduction to Transformers

**Plain meaning.** A Transformer is an encoder–decoder model where both halves are stacks of identical blocks made of **attention + feed-forward network**, each wrapped with **residual connections and LayerNorm**. No RNN, no convolution.

```text
Input tokens → Embedding + Positional Encoding → Encoder × N → encoder outputs
Output tokens so far → Embedding + PE → Decoder × N (masked self-attn, cross-attn, FFN)
             → Linear → Softmax → next-token probabilities
```
[Transformer Phase 2 p. 13]. In the original paper N = 6, `d_model` = 512, h = 8 heads, `d_ff` = 2048 [Transformer Phase 2 pp. 8–9].

**The key change from block 04** [Transformers Phase 1 p. 20]: old attention was **decoder → encoder**; self-attention is **sequence → same sequence**. That gives contextual representations, direct long-range links, parallel computation, no recurrence, and several attention patterns via multiple heads.

**Quiz 07 (21 Sep) Q2:** the Transformer processes all words in parallel with no recurrence; its advantage is speed through parallelism, not a smaller parameter count.

### Self-Attention Mechanism

**Plain meaning.** Every token builds its new vector by looking at **all tokens of the same sentence** (including itself), weighting them by relevance [Transformers Phase 1 pp. 2–4]. "Self" means Q, K and V all come from the same sequence, **not** "each word looks only at itself" [Transformers Phase 1 p. 20].

**Why it was needed** [Transformers Phase 1 p. 2]: in "The animal didn't cross the road because it was tired", the word *it* needs *animal* from the same sentence. No decoder is involved. We need word → other words in the same sequence.

**Creating Q, K, V** [Transformers Phase 1 p. 5]. Put the token vectors as rows of X (n × `d_model`). Three learned matrices give

```text
Q = X W_Q      K = X W_K      V = X W_V
```

Q/K decide **who** to attend to; V decides **what** information is passed [Transformers Phase 1 p. 10]. The weights are learned by gradient descent: W_Q ← W_Q − η ∂L/∂W_Q [Transformers Phase 1 p. 13].

**Contextual output.** After self-attention, "I" changes from x = [1, 0] to o = [0.844, 0.577] because it has mixed in information from *love* and *cats*. This is the step from static embeddings (Word2Vec: bank → one vector) to contextual ones (bank in "deposit money" ≠ bank in "river") [Transformers Phase 1 pp. 9–10].

**Permutation equivariance** (Contest 2 Q1). Without positional encoding, un-masked self-attention is permutation-**equivariant**: shuffling the input rows shuffles the output rows the same way, so "Dog bites man" and "Man bites dog" get the same set of vectors. A causal mask breaks this symmetry (token i sees only tokens 1..i), so a masked decoder can recover some order implicitly. Residual, LayerNorm and FFN act per token and add no position information.

### Scaled Dot-Product Attention

**Formula** [Transformers Phase 1 p. 11]:

```text
A = softmax( QKᵀ / √dₖ )       (n × n attention weights, each row sums to 1)
Z = A V                        (n × dᵥ output, one row per token)
```

**Why Kᵀ?** Q is n × dₖ and K is n × dₖ. QK is invalid (inner sizes dₖ ≠ n). QKᵀ is (n × dₖ)(dₖ × n) = n × n: every query against every key. Rows = queries, columns = keys [Transformers Phase 1 pp. 6–7].

**Why softmax?** Each row needs weights ≥ 0 that sum to 1 [Transformers Phase 1 p. 7].

**Why divide by √dₖ?** [Transformers Phase 1 pp. 11–12; Contest 2 Q9]
1. If the components of q and k are independent with mean 0 and variance 1, then q·k = Σ qᵢkᵢ is a sum of dₖ terms, each with mean 0 and variance 1. So **Var(q·k) = dₖ** and its standard deviation is √dₖ.
2. Large scores make softmax nearly one-hot ([1, 2, 3] → [0.090, 0.245, 0.665], but [10, 20, 30] → [0.000, 0.000, 1.000]). A one-hot softmax has almost zero gradient, so learning stalls.
3. Dividing by √dₖ brings the variance back to 1, whatever the head size.

Example: dₖ = 64 → raw std 8 → scaled std 1. The scaling does **not** make rows sum to 1 (softmax already does), and dividing by dₖ instead would over-flatten (variance 1/dₖ).

**Generalisation (Mid-term Q15).** If each component has variance σ², each product term has variance σ⁴, so Var(q·k) = dₖσ⁴ and Var(q·k/√dₖ) = σ⁴. With dₖ = 16, σ² = 4: 256 and 16 (not 1).

### Positional Encoding

**Plain meaning.** Self-attention treats the sentence like a bag of vectors; it does not know who came first [Transformers Phase 1 p. 14]. So we **add** a position vector to each token embedding [Transformers Phase 1 p. 19]:

```text
Xᵢ = Eᵢ + PEᵢ
E_cat = [0.2, 0.7, 0.1, 0.4],  PE_position 2 = [0.9, 0.1, 0.5, 0.2]  →  X_cat = [1.1, 0.8, 0.6, 0.6]
```

**Sinusoidal formula** (original Transformer) [Transformers Phase 1 p. 18]:

```text
PE(pos, 2i)   = sin( pos / 10000^(2i / d_model) )
PE(pos, 2i+1) = cos( pos / 10000^(2i / d_model) )
pos = token position (from 0), i = dimension-pair index, d_model = model size
```

Even dimensions use sin, odd use cos; each pair (2i, 2i+1) shares one frequency ωᵢ = 1/10000^(2i/d). Low i = fast waves, high i = slow waves.

**For `d_model` = 4** the frequencies are 1 and 1/100, so PE(p) = [sin p, cos p, sin(0.01p), cos(0.01p)] [Worksheet Section A]:

| pos | PE (verified, 4 decimals) |
|---|---|
| 0 | [0, 1, 0, 1] |
| 1 | [0.8415, 0.5403, 0.0100, 1.0000] |
| 2 | [0.9093, −0.4161, 0.0200, 0.9998] |
| 3 | [0.1411, −0.9900, 0.0300, 0.9996] |
| 5 | [−0.9589, 0.2837, 0.0500, 0.9988] |

(Angles are in **radians**. Using degrees is the classic error.)

**Why sine and cosine?**
- Every position gets a unique pattern, values stay in [−1, 1], and no training is needed.
- Works for any length (a formula, not a lookup table).
- **Relative offsets are easy:** for each frequency, sin(ωp)sin(ω(p+k)) + cos(ωp)cos(ω(p+k)) = cos(ωk). So PE(p)·PE(p+k) = Σᵢ cos(ωᵢk), which depends **only on k**, not on p (Mid-term Q16). For d = 4: PE(p)·PE(p+k) = cos k + cos(0.01k). Check: PE(2)·PE(5) = 0.00956 = cos 3 + cos 0.03.

**Quiz 07 (21 Sep) Q5:** PE is needed because processing all words at once discards order; it is not for GPU batching, sorting or restoring something tokenisation removed.

### Multi-Head Attention

**Plain meaning.** Run **several attention operations in parallel**, each with its own W_Q, W_K, W_V, so different heads can learn different relationships (it → animal, it → tired, cross → road, grammar). Then **concatenate** the head outputs and mix them with one more matrix W_O [Transformers Phase 1 pp. 15–17].

```text
headᵢ = Attention(X W_Qⁱ, X W_Kⁱ, X W_Vⁱ)
MultiHead(X) = Concat(head₁, …, head_h) W_O
```

**Dimension rule:** dₖ = dᵥ = `d_model` / h. Original: 512 / 8 = 64. BERT-base: 768 / 12 = 64.

**Instructor's shape walk-through** [Transformers Phase 1 p. 17]: X is 4 × 8 (n = 4 tokens, `d_model` = 8), h = 2, dₖ = 4.

| Step | Shape |
|---|---|
| W_Qⁱ, W_Kⁱ, W_Vⁱ | 8 × 4 |
| Qᵢ = XW_Qⁱ, Kᵢ, Vᵢ | (4 × 8)(8 × 4) = 4 × 4 |
| QᵢKᵢᵀ, softmax | (4 × 4)(4 × 4) = 4 × 4 |
| headᵢ = AᵢVᵢ | 4 × 4 |
| Concat of 2 heads | 4 × 8 |
| × W_O (8 × 8) | 4 × 8 — same as the input |

**Parameter count.** All heads together have W_Q, W_K, W_V of `d_model` × `d_model` in total (h × `d_model` × dₖ), plus W_O `d_model` × `d_model`: **4·d²** weights (+ 4d biases). For d = 512: 4 × 262,144 = 1,048,576 (+ 2,048 = 1,050,624). Multi-head costs the same as one big head; it just splits the space.

**Quiz 07 (21 Sep) Q3:** heads are not identical copies averaged together, not chunks of the sequence, and not stacked layers; they are parallel views with different learned weights.

### Transformer Encoder architecture

**Plain meaning.** The encoder is N identical blocks stacked. Each block = multi-head self-attention → Add & Norm → FFN → Add & Norm. Shapes never change (n × `d_model` in, n × `d_model` out), which is what allows stacking [Transformer Phase 2 pp. 7–8].

```text
Input → Embedding + Positional Encoding
      → Encoder Block 1 → Encoder Block 2 → … → Encoder Block N (N = 6)
      → Encoder output (one context-aware vector per input token)
```

The full Phase 1 pipeline [Transformers Phase 1 p. 19]: tokenize → embed E → add PE → Q, K, V → S = QKᵀ → S/√dₖ → A = softmax → Z = AV → repeat per head → concat → × W_O.

**Part B — Transformer encoder and decoder**

### Residual Connections

**Plain meaning.** Add the sub-layer's **input** back to its **output**: Y = X + F(X), where F is attention or the FFN [Transformer Phase 2 p. 2].

**Instructor's example** [Transformer Phase 2 p. 2]: X = [2, 3, 1, 4], Attention(X) = [0.5, −1, 2, 0.5] → X + Attention(X) = [2.5, 2, 3, 4.5]. "The attention layer doesn't completely replace the original representation."

**Why.**
- The layer only has to learn a **change** (the residual) to the input.
- Gradients flow straight through the "+" path, which makes deep stacks trainable.
- **Condition:** X and F(X) must have the same shape. That is why `d_model` stays fixed through the whole model [Transformer Phase 2 p. 3].

> **Analogy:** Editing a document with "track changes": you keep the original text and add corrections, instead of rewriting the page from scratch.

### Layer Normalization

**Plain meaning.** For **each token separately**, rescale its feature values to mean 0 and variance 1, then let the model stretch and shift them with learned γ and β [Transformer Phase 2 pp. 3–4]:

```text
LayerNorm(x) = γ · (x − μ) / √(σ² + ε) + β      (μ, σ² over the features of this one token)
```

**Instructor's example** [Transformer Phase 2 p. 3]: x = [2, 4, 6, 8].

```text
μ  = (2 + 4 + 6 + 8)/4 = 5
σ² = (9 + 1 + 1 + 9)/4 = 5   (divide by n, the population variance)
σ  = √5 ≈ 2.236
x̂  = [−3, −1, 1, 3]/2.236 = [−1.342, −0.447, 0.447, 1.342]
```

With γ = 1, β = 0 (the usual start) the output is x̂. Parameters per LayerNorm: 2·`d_model` (γ and β).

**Why.** Keeps each token's features numerically well behaved so training is stable. **LayerNorm normalises across the features of one token; BatchNorm normalises one feature across the batch** [Transformer Phase 2 p. 4]. LayerNorm does not depend on batch size or sequence length.

**Add & Norm** = LayerNorm(X + Sublayer(X)) — the original "post-norm" order [Transformer Phase 2 p. 3].

### Feed-Forward Neural Network

**Formula** [Transformer Phase 2 p. 5]:

```text
FFN(x) = W₂ · ReLU(W₁x + b₁) + b₂
```

**Attention = communication, FFN = transformation** [Transformer Phase 2 p. 5]. Attention mixes information **between** tokens; the FFN then processes **each token on its own**, with the **same weights** for every position. There is no token-to-token interaction inside the FFN [Transformer Phase 2 p. 6].

**Instructor's numeric example** [Transformer Phase 2 p. 6]: x = [2, 1], W₁ = [[1, 2], [2, 1], [1, −1]], W₂ = [[1, 0, 1], [0, 1, 1]], no biases.

```text
W₁x = [1·2 + 2·1, 2·2 + 1·1, 1·2 − 1·1] = [4, 5, 1]
ReLU([4, 5, 1]) = [4, 5, 1]
W₂[4, 5, 1] = [4 + 1, 5 + 1] = [5, 6]
FFN(x) = [5, 6]
```

**Expansion:** the hidden layer is wider: 8 → 32 → 8 in the toy example; 512 → 2048 → 512 in the original paper [Transformer Phase 2 p. 9].

**Parameter count** (Sample Paper A16, verified): `d_model` = 512, `d_ff` = 2048, with biases: 512·2048 + 2048 + 2048·512 + 512 = **2,099,712**.

### Encoder Block

The complete block, four steps [Transformer Phase 2 p. 7]:

```text
Step 1  A = MultiHeadAttention(X)
Step 2  Z = LayerNorm(X + A)
Step 3  F = FFN(Z)
Step 4  Output = LayerNorm(Z + F)

X → MHA → Add & Norm → FFN → Add & Norm
```

Shapes (n = 4, `d_model` = 8): 4 × 8 → 4 × 8 → 4 × 8 → 4 × 8 [Transformer Phase 2 p. 8].

**Parameters of one original encoder block** (verified): MHA 1,050,624 + FFN 2,099,712 + two LayerNorms 2 × 1,024 = **3,152,384**; six blocks ≈ 18.9 million.

### Masked Self-Attention

**Plain meaning.** When the decoder learns to generate "I love cats", the position predicting *love* must not see *love* or *cats*, or it could cheat. So each position may attend only to itself and **earlier** positions [Transformer Phase 2 p. 10].

**The mask** [Transformer Phase 2 pp. 10–11]: add −∞ above the diagonal of the score matrix before softmax.

```text
        I    love  cats
I     [ s    −∞    −∞ ]
love  [ s    s     −∞ ]
cats  [ s    s     s  ]
```

Since e^(−∞) = 0, every future position gets weight exactly 0: "future token → attention weight = 0" [Transformer Phase 2 p. 11]. The mask is applied **after scaling, before softmax**.

**Numeric (new example, verified):** the instructor's scaled scores for "I love cats" with the causal mask:

| Row | Allowed scaled scores | Weights |
|---|---|---|
| I | [0.707] | [1, 0, 0] |
| love | [0, 0.707] | [0.330, 0.670, 0] |
| cats | [0.707, 0.707, 1.414] | [0.248, 0.248, 0.503] |

**Padding mask.** [PAD] positions are also set to −∞ so no token attends to padding (Contest 2 Q6).

### Decoder Block

A decoder block has **three** sub-layers, each followed by Add & Norm [Transformer Phase 2 p. 11]:

```text
Decoder input (outputs so far, shifted right) + PE
   ↓
1. Masked multi-head self-attention   (looks at earlier output tokens)
   ↓ Add & Norm
2. Cross-attention                    (Q from decoder, K and V from encoder output)
   ↓ Add & Norm
3. Feed-forward network
   ↓ Add & Norm
Decoder output → (next block, or Linear + Softmax)
```

### Cross-Attention

**Plain meaning.** The decoder asks the encoder "which source words matter for the word I am generating?" [Transformer Phase 2 p. 12]. This is block 04's encoder–decoder attention in Q/K/V form.

```text
Q = X_decoder W_Q        K = X_encoder W_K        V = X_encoder W_V
```

| | Self-attention | Cross-attention |
|---|---|---|
| Q from | sequence X | decoder |
| K, V from | the same X | encoder output |
| Score matrix | n × n | (target length) × (source length) |
| Example | I ↔ love ↔ cats | French decoder → English encoder |

[Transformer Phase 2 p. 12]

**Numeric (new example, verified):** decoder query q = [2, 0]; encoder keys = values = [1, 0] and [0, 1]; dₖ = 2. Scaled scores [2, 0]/√2 = [1.414, 0] → softmax [0.804, 0.196] → output 0.804[1, 0] + 0.196[0, 1] = [0.804, 0.196].

### Linear Layer and Softmax

**Plain meaning.** The decoder's final vector h (size `d_model`) must become a probability for **every word in the vocabulary**. A linear layer maps it to one score (**logit**) per word; softmax turns the logits into probabilities [Transformer Phase 2 p. 14]:

```text
logits = h W_vocab + b         W_vocab: d_model × |V|
P(yₜ ∣ y<ₜ, x) = softmax(logits)
```

Example [Transformer Phase 2 p. 14]: `d_model` = 512, |V| = 10,000 → W_vocab is 512 × 10,000 = 5,120,000 weights (+ 10,000 biases); logits are 1 × 10,000. Output like the 0.31, cat 0.18, dog 0.07, love 0.04.

Tiny numeric (new example): logits [2.0, 1.0, 0.1] → probabilities [0.659, 0.242, 0.099].

### Autoregressive text generation

**Plain meaning.** "Autoregressive" = each new token is predicted from the tokens generated so far, then fed back in [Transformer Phase 2 pp. 14–15]:

```text
<BOS>                    → J'
<BOS> J'                 → aime
<BOS> J' aime            → les
<BOS> J' aime les        → chats
<BOS> J' aime les chats  → <EOS>   (stop)
```

The encoder runs **once** on the source; the decoder runs **once per output token**. Which token is chosen (most probable, or sampled) is the decoding strategy (block 07).

### Teacher Forcing

**Plain meaning.** During **training** the decoder is given the **correct** previous tokens (the target shifted right by one), not its own guesses. Because the whole target is known, all positions are computed **in one parallel pass**, with the causal mask stopping each position from seeing its own answer (Sample Paper B8).

```text
Target:          J'     aime   les    chats  <EOS>
Decoder input:   <BOS>  J'     aime   les    chats     (shifted right)
Predict at each: J'     aime   les    chats  <EOS>     (all 5 losses at once)
```

**Training vs inference.**

| | Training (teacher forcing) | Inference |
|---|---|---|
| Decoder input | true previous tokens | its own previous outputs |
| Parallel? | yes, all positions at once (mask) | no, one token per step |
| Risk | — | **exposure bias**: a mistake is fed back and errors snowball, because training never showed the model its own mistakes |

> **Analogy:** A driving instructor who grabs the wheel after every mistake, so the learner always continues from the correct lane. Training is fast, but on the first solo drive the learner has never practised recovering from their own mistakes.

**Part C — Transformer limitations and improvements**

### Computational complexity of Self-Attention

**Plain meaning.** For n tokens, QKᵀ is an n × n matrix: every token scores every token. Cost ≈ **O(n²·d)** time and O(n²) memory per head per layer [Limitations p. 1].

| n | scores (n²) |
|---|---|
| 10 | 100 |
| 1,000 | 1,000,000 |
| 100,000 | 10,000,000,000 (10 billion, one layer, one head) |

[Limitations p. 1]. Multiplying the length by k multiplies the entries by k²: 16 → 256 tokens is ×16 in length but ×256 in entries (Quiz 08 (23 Sep) Q1).

**Self-attention vs RNN per layer** (Sample Paper A17):

| | Self-attention | RNN |
|---|---|---|
| Operations | n²·d | n·d² |
| Sequential steps | O(1) | O(n) |
| Path between two tokens | 1 step | up to n steps |

For n = 100, d = 512: n²d = 5,120,000; nd² = 26,214,400. Self-attention is about **5 times cheaper** here (5.12). Self-attention wins while n < d; for very long sequences (n > d) it loses.

### Memory and long-sequence limitations

**Score memory** = h × n² × bytes per number, per layer (if the scores are stored).

**Mid-term Q17 / Sample Paper B9(a)** (verified): n = 4,096, h = 16, fp16 (2 bytes).

```text
One head:  4096² = 16,777,216 scores × 2 bytes = 33,554,432 bytes = 32 MiB
16 heads:  16 × 32 MiB = 512 MiB   (for one layer; dₖ does not matter)
```

Doubling n to 8,192 → 2 GiB per layer: the "quadratic wall".

**Context window** [Limitations pp. 2–3]: a model trained with a 4,096-token window cannot simply take 100,000 tokens. Classic BERT stops at 512. Long documents, books, codebases, long chats, genomes and audio all hit this. Quiz 08 (23 Sep) Q2: truncating a long judgement drops entities on page 1; the cap is architectural, and chunking/retrieval is a data-pipeline workaround.

**Training cost** [Limitations p. 3]: millions → billions of parameters, huge data, GPU memory, distributed training, so scaling laws matter.

### Autoregressive generation limitations

**Plain meaning.** Training is parallel (teacher forcing), but generation is **sequential**: token 2 needs token 1, token 3 needs tokens 1–2 [Limitations p. 3].

Problems:
1. **Latency:** generating m tokens needs m forward passes of the decoder.
2. **Repeated work:** without a cache, each step recomputes keys and values for every earlier token, so total work grows roughly as n² projections (and n³ attention arithmetic over a whole generation).
3. **Error accumulation / exposure bias:** one wrong token is fed back and influences all later tokens.
4. Cannot plan or revise: once emitted, a token is fixed.

Fix for (2): the **KV cache**. Ideas for (1): speculative decoding, non-autoregressive models (beyond the syllabus).

### Positional encoding limitations

1. **Order is not built in:** self-attention cannot tell ABC from CBA without PE [Limitations p. 2].
2. **Absolute, added to the input:** the PE is added to x and then passed through W_Q, W_K, so the score mixes content × position cross terms; it is not purely relative (Mid-term Q16 note).
3. **Length extrapolation:** learned position embeddings exist only up to the trained maximum (BERT: 512). Sinusoidal PE can be computed for any position, but models still degrade beyond the lengths seen in training.
4. **Symmetry — no direction** (Worksheet Q1(e)): PE(p)·PE(p+k) = Σ cos(ωᵢk) and cos(−k) = cos k, so keys at the same distance to the left and the right get **identical** scores. The model cannot tell "2 words before" from "2 words after" from this term alone.

Fixes [Limitations p. 2]: learned positional embeddings, **relative positional embeddings**, **RoPE**, ALiBi.

### Efficient Attention

**Plain meaning.** Ways to avoid the full n × n cost [Limitations p. 1]:

| Method | Idea | Cost | Trade-off |
|---|---|---|---|
| Sparse attention | each token attends to a chosen subset (local + a few global/strided) | ≈ O(n·k) | may miss some long links |
| Local / sliding-window | each token attends to w neighbours | O(n·w) | no direct long-range link in one layer |
| Linear attention (kernel) | rewrite softmax(QKᵀ)V as φ(Q)(φ(K)ᵀV) | O(n·d²) | approximates softmax, often lower quality |
| Low-rank (Linformer-style) | project K, V from n down to k rows | O(n·k) | assumes the attention matrix is low-rank |
| FlashAttention | exact attention computed in tiles, never storing n × n | memory O(n), compute still O(n²d) | exact, but does not reduce FLOPs |
| Recurrent / state-space models | replace attention by a recurrence | O(n) | weaker exact recall of distant tokens |

Quiz 08 (23 Sep) Q4: replacing standard attention with a linear-complexity variant is an **Architectural** fix; adding long documents to training is **Data-driven**; reporting F1 by length bucket is an **Evaluation** fix.

### Sparse and Local Attention

**Local (sliding-window) attention:** token i attends only to positions within a window of size w around it. Scores per head = n × w instead of n × n.

**Sample Paper B9(b)** (verified): n = 4,096, w = 256 → 4,096 × 256 = **1,048,576** scores per head, versus 16,777,216: **16 times smaller** (= n / w). In fp16 that is 2 MiB per head instead of 32 MiB.

**Sparse attention:** a fixed pattern such as local window + a few **global tokens** that see and are seen by everyone (Longformer, BigBird) or strided patterns. Long-range information still travels, but through several layers or through the global tokens.

**Trade-off:** big memory/compute savings, but a token cannot directly attend to a far word outside its pattern in one layer; information must hop through layers.

### Relative Positional Encoding

**Plain meaning.** Instead of telling the model "this token is at position 7", tell the attention score "these two tokens are 3 apart". A learned bias or vector that depends on the **offset j − i** is added inside the attention score:

```text
scoreᵢⱼ = qᵢ·kⱼ / √dₖ + b(j − i)          (bias version, e.g. T5)
ALiBi:   scoreᵢⱼ = qᵢ·kⱼ / √dₖ − m·|i − j|  (fixed linear penalty with distance)
```

**Why better:** language patterns depend on distance ("the word just before"), not on absolute index; the same offset gets the same treatment anywhere in the sequence; and it extrapolates better to longer inputs.

**Numeric (new example, verified, ALiBi):** three keys with equal content scores [2, 2, 2] at distances [2, 1, 0] from the query, slope m = 0.5 → [1, 1.5, 2] → softmax [0.186, 0.307, 0.506]. Nearer tokens get more weight.

### Rotary Positional Embeddings (RoPE)

**Plain meaning.** Do not add a position vector. Instead **rotate** the query and key vectors by an angle proportional to their position, pair of dimensions by pair: the 2-D pair at position m is turned by angle m·θᵢ (Sample Paper A18, B10c).

```text
2-D rotation by angle φ:  R(φ) = [[cos φ, −sin φ], [sin φ, cos φ]]
q at position m → R(mθ) q       k at position n → R(nθ) k
(R(mθ)q) · (R(nθ)k) = qᵀ R((n − m)θ) k
```

The score depends only on the **relative position n − m**, and the vector lengths are unchanged.

**Numeric (new example, verified):** q = (1, 2), k = (3, 1), θ = 0.5 rad.
- Positions (m, n) = (1, 3): offset 2, angle 1 rad. R(1)k = (3cos 1 − sin 1, 3sin 1 + cos 1) = (0.779, 3.065); score = 1·0.779 + 2·3.065 = **6.909**.
- Positions (5, 7): also offset 2 → also **6.909**.
- Positions (2, 2): offset 0 → plain q·k = 3 + 2 = **5**.

**Why it helps long contexts:** relative by construction; no learned table limited to the training length; applied to Q and K at every layer (not only at the input), so position is never washed out; and it works with the KV cache (each key is rotated once by its own position). RoPE is used in LLaMA-style LLMs; "RoPE scaling" stretches θ to extend the context [Limitations pp. 2–3].

**Worksheet connection** (Section A Q1(f–g)): replacing W_K by diag(R, I₂) with R = [[0, −1], [1, 0]] (a 90° rotation) turns the first-pair contribution sin p sin j + cos p cos j = cos k into −sin p cos j + cos p sin j = **sin k**. sin is odd (sin(−k) = −sin k), so left and right neighbours now get different scores: the model can tell direction.

### KV Cache

**Plain meaning.** During generation, the keys and values of earlier tokens never change (thanks to the causal mask). So **store them** and, for each new token, compute only its own q, k, v, append k and v to the cache, and attend to the whole cache [GPT lecture p. 19: "GPT-2 holds on to the key and value vectors … it just reuses the ones it saved"; Limitations p. 3].

```text
Step t:  new token → qₜ, kₜ, vₜ
         cache K = [k₁ … kₜ],  V = [v₁ … vₜ]   (append, never recompute)
         output = softmax(qₜ Kᵀ / √dₖ) V
```

**Memory formula:**

```text
KV cache bytes = 2 (K and V) × layers × heads × d_head × tokens × bytes per number (× batch)
```

**Sample Paper A19** (verified): 32 layers, 32 heads, `d_head` = 128, 2,048 tokens, 2 bytes:
2 × 32 × 32 × 128 × 2048 × 2 = 1,073,741,824 bytes = **1 GiB** (≈ 1 GB). Per token: 2 × 32 × 32 × 128 × 2 = 524,288 bytes = 0.5 MiB.

**Trade-off:** saves compute (no recomputation of past K, V) but the cache grows **linearly** with sequence length and batch size, and memory becomes the bottleneck for long contexts. Fixes beyond the syllabus: multi-query / grouped-query attention (fewer K, V heads), quantised caches.

**Sample Paper A18 trap:** "stores keys and values of past tokens" describes the KV cache, not RoPE.

## Worked examples

### Example 1 — Self-attention for "I love cats" with identity weights [Transformers Phase 1 pp. 4–9]

**Given.** X = [[1, 0], [0, 1], [1, 1]] (rows I, love, cats), W_Q = W_K = W_V = I, so Q = K = V = X.

**Step 1 — QKᵀ** (rows = queries, columns = keys):

```text
          I   love  cats
I       [ 1    0     1 ]     [1,0]·[1,0] = 1, [1,0]·[0,1] = 0, [1,0]·[1,1] = 1
love    [ 0    1     1 ]
cats    [ 1    1     2 ]     [1,1]·[1,1] = 2
```

**Step 2 — softmax per row (unscaled, as in the lecture):**

```text
Row I:    e¹ = 2.718, e⁰ = 1, e¹ = 2.718; sum 6.436 → [0.422, 0.155, 0.422]
Row love: [0.155, 0.422, 0.422]
Row cats: [e¹, e¹, e²] → [0.212, 0.212, 0.576]
```

**Step 3 — Z = AV:**

```text
o_I = 0.422[1, 0] + 0.155[0, 1] + 0.422[1, 1]
    = [0.422 + 0.422, 0.155 + 0.422] = [0.844, 0.577]
Z ≈ [[0.844, 0.577], [0.577, 0.844], [0.788, 0.788]]
```

**Step 4 — with scaling** (dₖ = 2, √2 = 1.414) [Transformers Phase 1 p. 12]: scaled scores [[0.707, 0, 0.707], [0, 0.707, 0.707], [0.707, 0.707, 1.414]]. Row I: e^0.707 = 2.028, e⁰ = 1; sum 5.056 → [0.401, 0.198, 0.401]. Full result (verified): A = [[0.401, 0.198, 0.401], [0.198, 0.401, 0.401], [0.248, 0.248, 0.503]], Z = [[0.802, 0.599], [0.599, 0.802], [0.752, 0.752]]. Scaling makes the weights slightly flatter.

### Example 2 — Non-trivial W_Q, W_K, W_V (Contest 2 Q7, 3 marks)

**Given.** X = [[1, 0], [0, 1], [1, 1]]; W_Q = [[1, 2], [0, 1]], W_K = [[1, 0], [1, 1]], W_V = [[2, 0], [0, 1]]; dₖ = 2. Find the output for "cats" (row 3).

```text
Q = XW_Q = [[1, 2], [0, 1], [1, 3]]
K = XW_K = [[1, 0], [1, 1], [2, 1]]
V = XW_V = [[2, 0], [0, 1], [2, 1]]

Row 3 of QKᵀ: q_cats = [1, 3]
  [1,3]·[1,0] = 1,  [1,3]·[1,1] = 4,  [1,3]·[2,1] = 5   → [1, 4, 5]
Scale by √2:  [0.707, 2.828, 3.536]
Softmax:      [0.038, 0.318, 0.644]
Output = 0.038[2, 0] + 0.318[0, 1] + 0.644[2, 1] = [1.365, 0.962]
```

Traps: skipping √dₖ gives [1.469, 0.987]; row 1 gives [1.389, 0.926]; V₃ alone gives [2, 1].

### Example 3 — Masked + padded attention (Contest 2 Q6, 3 marks)

**Given.** Decoder, token 3 of 4. Raw scores QKᵀ = [4, 2, 6, 8] against tokens 1–4; dₖ = 4. Token 1 is padding; causal mask applies. v₁ = [1, 0], v₂ = [0, 2], v₃ = [2, 2], v₄ = [4, 1].

```text
Allowed keys: token 2 and token 3 (token 1 = padding, token 4 = future)
Scaled: [2/2, 6/2] = [1, 3]
Softmax: e¹ = 2.718, e³ = 20.086; sum 22.804 → [0.119, 0.881]
Output = 0.119[0, 2] + 0.881[2, 2] = [1.762, 2.000]
```

Traps: forgetting the padding mask → [1.575, 1.511]; forgetting the scaling → [1.964, 2.000]; no mask at all → [3.137, 1.182].

### Example 4 — Sinusoidal PE of position 1, `d_model` = 4 (Sample Paper Section B Q10a)

```text
i = 0 (dims 0, 1): angle = 1 / 10000^(0/4) = 1
   PE(1, 0) = sin 1 = 0.8415      PE(1, 1) = cos 1 = 0.5403
i = 1 (dims 2, 3): angle = 1 / 10000^(2/4) = 1/100 = 0.01
   PE(1, 2) = sin 0.01 = 0.0100   PE(1, 3) = cos 0.01 = 0.99995 ≈ 1.0000
PE(1) = [0.8415, 0.5403, 0.0100, 1.0000]
```

### Example 5 — Positional-only attention and direction [Worksheet Section A Q1]

Query at p = 2, keys at j = 0..4, k = j − p, ℓⱼ = PEₚ·PEⱼ / √4 = (cos k + cos 0.01k)/2 (verified).

| j | k | ℓⱼ (W_K = I) | αⱼ | ℓⱼ with W_K = diag(R, I) = (sin k + cos 0.01k)/2 | αⱼ |
|---|---|---|---|---|---|
| 0 | −2 | 0.292 | 0.138 | 0.045 | 0.118 |
| 1 | −1 | 0.770 | 0.222 | 0.079 | 0.122 |
| 2 | 0 | 1.000 | 0.280 | 0.500 | 0.186 |
| 3 | +1 | 0.770 | 0.222 | 0.921 | 0.283 |
| 4 | +2 | 0.292 | 0.138 | 0.955 | 0.292 |

With W_K = I the weights are mirror-symmetric (left and right neighbours equal). With the rotated key projection the right-hand keys win: the model can now tell direction.

### Example 6 — Memory: full vs local attention (Sample Paper Section B Q9)

```text
(a) one head: 4096 × 4096 × 2 bytes = 33,554,432 B = 32 MiB
    16 heads:  512 MiB per layer
(b) window 256: 4096 × 256 = 1,048,576 scores per head (2 MiB in fp16)
    ratio 16,777,216 / 1,048,576 = 16 times smaller
(c) other approaches: sparse/global patterns (Longformer/BigBird) — fewer pairs, may miss links;
    linear attention — O(n) via kernels, approximates softmax;
    FlashAttention — exact, no n × n storage, same FLOPs.
```

### Example 7 — Parameter counts (Sample Paper A16 and the original base model)

| Part (`d_model` = 512, h = 8, `d_ff` = 2048) | Count |
|---|---|
| dₖ = dᵥ | 512 / 8 = 64 |
| MHA weights 4·512² | 1,048,576 (+ 2,048 biases = 1,050,624) |
| FFN 512·2048 + 2048 + 2048·512 + 512 | 2,099,712 |
| Two LayerNorms (γ, β) 2 × 2 × 512 | 2,048 |
| One encoder block | 3,152,384 |
| Output layer 512 × 10,000 (+ 10,000 bias) | 5,130,000 |

### Example 8 — KV cache (Sample Paper A19)

2 × 32 layers × 32 heads × 128 × 2,048 tokens × 2 bytes = 1,073,741,824 bytes = 1 GiB.

### Example 9 — One decoder training step and one generation step (Sample Paper Section B Q8)

**Training (teacher forcing), target "J' aime les chats":**
1. Decoder input = [&lt;BOS&gt;, J', aime, les, chats] + PE.
2. Masked self-attention: row t attends only to positions ≤ t (−∞ above the diagonal).
3. Add & Norm.
4. Cross-attention: Q from these decoder vectors, K and V from the encoder output of "I love cats".
5. Add & Norm → FFN (per token) → Add & Norm.
6. Linear + softmax at every position; cross-entropy loss against [J', aime, les, chats, &lt;EOS&gt;], all positions in one pass.

**Generation:** start with &lt;BOS&gt;; run the decoder; take the softmax at the last position; pick a token (e.g. J'); append it; repeat until &lt;EOS&gt;. Each step needs a new pass (sequential); the KV cache avoids recomputing old keys and values.

## How it is asked

- **Sample Paper Section A (1 mark each):** numpy code computing softmax(QKᵀ/√2) for Q = K = I (Q15); FFN parameter count with biases (Q16); n²d vs nd² (Q17); why RoPE (Q18); KV cache size (Q19).
- **Sample Paper Section B:** Q8 trace a decoder block: masked self-attention, cross-attention (say what Q, K, V are), FFN, residual + LayerNorm, why teacher forcing allows parallel training but inference is sequential. Q9 attention memory for n = 4,096, 16 heads, fp16; local window 256; two other efficient methods with trade-offs. Q10 sinusoidal PE of position 1 for d = 4; why PE; why sinusoids allow relative reasoning; RoPE vs absolute.
- **Contest 2:** masked + padded attention output (Q6, 3 marks), full scaled attention with non-trivial W's (Q7, 3 marks), √dₖ variance reasoning (Q9, 3 marks), permutation equivariance without PE (Q1, 1 mark).
- **Mid-term (4 marks each):** Var(q·k) with σ² = 4 (Q15); PE(p)·PE(p+k) depends only on k (Q16); score memory 512 MiB (Q17).
- **Portal quizzes 06–08:** self-attention vs RNN, purpose of multi-head attention, what the query represents, why PE, quadratic growth (16 → 256 tokens = ×256 entries), the context cap, A/D/E labels for fixes.
- **Worksheet Section A:** PE vectors, the proof PEₚ·PEₚ₊ₖ = cos k + cos 0.01k, logits and weights, left/right symmetry, rotated key projection.

## Exam recipe

**Recipe A — scaled dot-product attention by hand.**
1. Q = XW_Q, K = XW_K, V = XW_V (row by row).
2. S = QKᵀ: entry (i, j) = qᵢ · kⱼ. Label rows = queries, columns = keys.
3. Divide by √dₖ.
4. Apply masks (−∞ for future and padding positions).
5. Softmax each row: exponentials, sum, divide; check row sum = 1.
6. Z = AV, one line per output dimension.

**Recipe B — sinusoidal PE.** For each pair i: angle = pos / 10000^(2i/d) (radians). Dimension 2i = sin, 2i+1 = cos. For d = 4: [sin p, cos p, sin 0.01p, cos 0.01p].

**Recipe C — parameter counts.** MHA = 4d² (+4d). FFN = 2·d·`d_ff` + `d_ff` + d. LayerNorm = 2d. Linear output = d·|V| (+|V|). dₖ = d/h.

**Recipe D — memory.** Scores = h·n²·bytes. Local window = h·n·w·bytes. KV cache = 2·L·h·`d_head`·n·bytes. Convert: 2²⁰ bytes = 1 MiB, 2³⁰ = 1 GiB.

**Recipe E — decoder trace answer.** Masked self-attention (what is masked, −∞) → Add & Norm → cross-attention (Q decoder, K/V encoder) → Add & Norm → FFN → Add & Norm → Linear → softmax → token. Then: teacher forcing (true tokens shifted right, all positions in parallel) vs inference (own outputs, one at a time, exposure bias).

**Recipe F — limitation → fix table.** O(n²) → sparse/local/linear/FlashAttention. Context cap → efficient attention, RoPE scaling, retrieval. Order blindness / absolute PE → relative PE, RoPE, ALiBi. Sequential generation → KV cache. Huge cost → scaling laws, efficient training. Stale knowledge / hallucination → retrieval (RAG).

## Traps

- **QK instead of QKᵀ.** Fix: write the shapes (n × dₖ)(dₖ × n).
- **Forgetting √dₖ** (Contest 2 Q7 trap [1.469, 0.987]). Fix: write "÷ √dₖ" as its own line.
- **Masking after softmax.** Fix: add −∞ to the scores before softmax, never set weights to 0 afterwards (rows would not sum to 1).
- **Forgetting the padding mask** when the question mentions [PAD].
- **Thinking √dₖ makes rows sum to 1.** Fix: that is softmax; scaling only controls variance.
- **"Scaled variance is always 1".** Fix: only when components have variance 1 (Mid-term Q15: 256 and 16).
- **Degrees instead of radians** in PE.
- **Counting one head** in score memory (32 MiB instead of 512 MiB), or using 4 bytes for fp16.
- **Forgetting the factor 2 (K and V)** in the KV cache.
- **FFN without biases** (2,097,152 instead of 2,099,712).
- **"Self-attention = each word attends only to itself."** Fix: Q, K, V come from the same sequence; every token sees every token.
- **"Self-attention is permutation-invariant."** Fix: equivariant — permuting the input permutes the output rows.
- **Confusing RoPE with the KV cache or with additive learned PE.**
- **Saying FlashAttention makes attention O(n) compute.** Fix: memory becomes linear; FLOPs stay O(n²d).
- **Saying teacher forcing is used at inference.** Fix: training only; inference feeds back its own outputs.

## Practice

1. X = [[1, 0], [0, 1], [1, 1]] and Q = K = V = X. Compute the scaled attention weights for the token "I" (row 1) and its output. [Transformers Phase 1 p. 12]

<details><summary>Answer</summary>

Row 1 of QKᵀ = [1, 0, 1]; ÷ √2 → [0.707, 0, 0.707]; exp → [2.028, 1, 2.028], sum 5.056 → weights [0.401, 0.198, 0.401]. Output = 0.401[1, 0] + 0.198[0, 1] + 0.401[1, 1] = [0.802, 0.599].

</details>

2. What does this code print? (Sample Paper Section A Q15)

        import numpy as np
        Q = K = np.eye(2)
        S = Q @ K.T / np.sqrt(2)
        W = np.exp(S) / np.exp(S).sum(axis=1, keepdims=True)
        print(np.round(W, 2))

<details><summary>Answer</summary>

S = I/√2 = [[0.707, 0], [0, 0.707]]. Row 1: e^0.707 = 2.028, e⁰ = 1; 2.028/3.028 = 0.67, 1/3.028 = 0.33. Output `[[0.67 0.33] [0.33 0.67]]`.

</details>

3. Compute PE(2) for `d_model` = 4 and check that PE(2)·PE(5) = cos 3 + cos 0.03. (Worksheet Section A Q1)

<details><summary>Answer</summary>

PE(2) = [sin 2, cos 2, sin 0.02, cos 0.02] = [0.9093, −0.4161, 0.0200, 0.9998]. PE(5) = [−0.9589, 0.2837, 0.0500, 0.9988]. Dot = −0.8720 − 0.1180 + 0.0010 + 0.9986 ≈ 0.0096. cos 3 + cos 0.03 = −0.9900 + 0.9996 = 0.0096. ✓

</details>

4. A model has `d_model` = 768 and 12 heads. Find dₖ, the multi-head attention parameters (with biases) and the FFN parameters for `d_ff` = 3072 (with biases). (new example)

<details><summary>Answer</summary>

dₖ = 768/12 = 64. MHA = 4 × 768² + 4 × 768 = 2,359,296 + 3,072 = **2,362,368**. FFN = 768·3072 + 3072 + 3072·768 + 768 = **4,722,432**.

</details>

5. A decoder with 32 layers, 32 heads and head size 128 caches K and V in fp16 for 2,048 tokens. Find the cache size. Then explain why the KV cache is valid only because of the causal mask. (adapted from Sample Paper Section A Q19)

<details><summary>Answer</summary>

2 × 32 × 32 × 128 × 2048 × 2 = 1,073,741,824 bytes = 1 GiB. Because of the causal mask, an earlier token never attends to later tokens, so its keys and values do not change when new tokens arrive; they can be computed once and reused.

</details>

6. For n = 100 tokens and d = 512, compare the per-layer cost of self-attention (n²d) and an RNN (nd²). At what length do they cost the same? (adapted from Sample Paper Section A Q17)

<details><summary>Answer</summary>

n²d = 5,120,000; nd² = 26,214,400; self-attention ≈ 5.1 times cheaper. Equal when n²d = nd², i.e. n = d = 512. Beyond 512 tokens self-attention is the more expensive per layer (though still parallel).

</details>

## One-day revision

- **Why Transformer:** RNNs are sequential (no parallelism), forget long-range links, have a fixed bottleneck. Self-attention: direct links, parallel matrix products, contextual vectors, several heads.
- **Self-attention:** Q = XW_Q, K = XW_K, V = XW_V; A = softmax(QKᵀ/√dₖ); Z = AV. Q/K = who, V = what. "Self" = Q, K, V from the same sequence.
- **√dₖ:** Var(q·k) = dₖ (unit-variance components), std √dₖ; big scores saturate softmax → tiny gradients; scaling restores variance 1. dₖ = 64 → std 8 → 1. With σ²: dₖσ⁴ → σ⁴.
- **Example:** X = [[1,0],[0,1],[1,1]], identity W: QKᵀ = [[1,0,1],[0,1,1],[1,1,2]]; unscaled row I → [0.422, 0.155, 0.422] → o_I = [0.844, 0.577]; scaled → [0.401, 0.198, 0.401].
- **Contest 2 Q7:** cats row [1, 4, 5] → /√2 → [0.038, 0.318, 0.644] → [1.365, 0.962].
- **PE:** sin(pos/10000^(2i/d)) on even dims, cos on odd; d = 4: [sin p, cos p, sin 0.01p, cos 0.01p]; PE(1) = [0.8415, 0.5403, 0.0100, 1.0000]; PE(p)·PE(p+k) = Σ cos(ωᵢk), depends only on k.
- **Multi-head:** dₖ = d/h; concat → W_O; params 4d² (+4d); 512 → 1,048,576.
- **Encoder block:** A = MHA(X); Z = LN(X + A); F = FFN(Z); Out = LN(Z + F). Shapes stay n × d. N = 6.
- **Residual:** Y = X + F(X); [2,3,1,4] + [0.5,−1,2,0.5] = [2.5,2,3,4.5]; needs equal shapes; helps gradients.
- **LayerNorm:** per token over features; [2,4,6,8] → μ 5, σ² 5 → [−1.342, −0.447, 0.447, 1.342]; γ, β learned; ≠ BatchNorm.
- **FFN:** W₂ReLU(W₁x + b₁) + b₂, per token, same weights; 512 → 2048 → 512; params 2,099,712; example [2,1] → [5,6].
- **Decoder block:** masked self-attn → A&N → cross-attn (Q decoder, K/V encoder) → A&N → FFN → A&N.
- **Mask:** −∞ above diagonal before softmax → weight 0. Padding mask too.
- **Linear + softmax:** d × |V| matrix → logits → probabilities.
- **Autoregressive:** &lt;BOS&gt; → J' → aime → … → &lt;EOS&gt;.
- **Teacher forcing:** true tokens shifted right; parallel training; inference sequential; exposure bias.
- **O(n²):** 1,000 → 10⁶ scores, 100,000 → 10¹⁰; n²d vs nd²; 100/512 → 5× cheaper.
- **Memory:** h·n²·bytes: 4,096, 16 heads, fp16 → 512 MiB. Local w = 256 → 16× smaller.
- **Generation limits:** sequential, recomputation, error accumulation → KV cache.
- **PE limits:** absolute, cross terms, extrapolation, left/right symmetry → relative PE, RoPE, ALiBi.
- **Efficient attention:** sparse, local, linear, low-rank, FlashAttention (memory O(n), FLOPs O(n²)).
- **Relative PE:** bias b(j − i) in the score; ALiBi −m|i − j|.
- **RoPE:** rotate q, k by mθ; (R(mθ)q)·(R(nθ)k) = qᵀR((n−m)θ)k; relative; q = (1,2), k = (3,1), θ = 0.5: offset 2 → 6.909 anywhere.
- **KV cache:** 2·L·h·`d_head`·n·bytes; 32/32/128/2048/fp16 → 1 GiB.

## Two-hour revision

- Attention(Q, K, V) = softmax(QKᵀ/√dₖ)V; Q = XW_Q etc.; rows = queries, columns = keys.
- Recipe: QKᵀ → ÷√dₖ → mask → softmax rows → × V.
- √dₖ: Var(q·k) = dₖ; saturation → tiny gradients.
- PE: sin/cos, radians; d = 4 → [sin p, cos p, sin 0.01p, cos 0.01p]; dot depends only on offset.
- Multi-head: dₖ = d/h; params 4d²; FFN 2·d·`d_ff` + biases (512/2048 → 2,099,712).
- Encoder: MHA → Add & Norm → FFN → Add & Norm. Decoder adds masked self-attn and cross-attn.
- LayerNorm example [2,4,6,8] → [−1.342, −0.447, 0.447, 1.342].
- Teacher forcing = parallel training; inference = sequential, exposure bias.
- O(n²): memory h·n²·bytes (512 MiB example); local window ÷ (n/w).
- Fixes: sparse/local/linear/FlashAttention; relative PE/RoPE; KV cache 2·L·h·`d_head`·n·bytes (1 GiB example).

## Thirty-minute revision

- softmax(QKᵀ/√dₖ)V. Mask with −∞ before softmax.
- Var(q·k) = dₖ → divide by √dₖ (64 → std 8 → 1).
- PE(pos, 2i) = sin(pos/10000^(2i/d)), PE(pos, 2i+1) = cos(…). PE(1), d = 4 = [0.8415, 0.5403, 0.01, 1.0].
- dₖ = d/h. MHA = 4d². FFN (512, 2048) = 2,099,712.
- Encoder: MHA → Add & Norm → FFN → Add & Norm. Decoder: masked self → cross (Q dec, K/V enc) → FFN.
- Teacher forcing: true previous tokens, parallel; inference one token at a time.
- n² cost: 4,096 tokens × 16 heads × 2 bytes = 512 MiB; window 256 → 16× less.
- RoPE rotates q and k → score depends on n − m. KV cache = 2·L·h·`d_head`·n·bytes (1 GiB).
