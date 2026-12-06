# 07 · GPT: Generative Pre-trained Transformer

> Sources: GPT.pdf (the instructor's copy of "The Illustrated GPT-2", pp. 1–29), LLM_Lecture_Notes pp. 2 and 14 (token loss and perplexity), Syllabus Unit 7, NLP Practice Sample Paper Section A Q19, Q23–Q26 and Section B Q8, Q12, NLP Practice Worksheet Q11, Portal Quiz 09 Q1, Contest 2 Q1 and Q6.
> Exam weight evidence: the sample paper gives this block 5 MCQs (KV-cache memory, perplexity from loss, top-k code, temperature, GPT-3 in-context learning) and one long question (B Q12: softmax at T = 1 and T = 0.5, then top-p). B Q8 asks you to trace a decoder generation step and a training step. The syllabus lists "Transformers" and "evaluation metrics" (which include perplexity) among the numerical areas. The final paper's weights are unknown.

## Big picture

GPT is a **language model**: a program that reads part of a sentence and guesses the next word, like the word suggestions on a phone keyboard, only much bigger [GPT p. 3]. It is built from the **decoder** half of the Transformer only, stacked 12 to 48 times or more. It writes text **one token at a time**: each new token is added to the input, and the model runs again to get the next one [GPT p. 4]. Training is simple to state: for every position in a huge amount of text, make the true next token as likely as possible (cross-entropy loss). Everything else in this block follows from that one design: the causal mask (no peeking at the future), perplexity (how surprised the model is), decoding strategies (how to pick a word from the probabilities), and the KV cache (how to avoid repeating work while generating).

> **Analogy:** GPT is a storyteller who may only look back at what has already been said. BERT is a crossword solver who sees the letters on both sides of a blank. The storyteller can keep talking forever; the crossword solver is better at understanding a finished sentence.

> **Yaad rakho:** GPT = decoder-only + causal mask + agla token predict karo. Ek baar mein ek token.

## Concepts

### Introduction to GPT

**Plain meaning.** GPT stands for **G**enerative (it writes text), **P**re-trained (it first learns from a huge pile of raw text with no labels), **T**ransformer (its building block). The lecture's GPT-2 was trained on 40 GB of web text (WebText); its smallest version needs about 500 MB to store its weights, the largest more than 6.5 GB [GPT p. 3].

**Exam definition.** GPT is an autoregressive, decoder-only Transformer language model, pre-trained by next-token prediction on a large unlabelled corpus and then used for generation directly (zero/few-shot) or after fine-tuning.

**GPT-2 sizes** [GPT p. 4]:

| Model | Decoder blocks | Model dimension d |
|---|---|---|
| GPT-2 Small | 12 | 768 |
| GPT-2 Medium | 24 | 1024 |
| GPT-2 Large | 36 | 1280 |
| GPT-2 Extra Large | 48 | 1600 |

GPT-2 has a context of **1024 tokens** and a vocabulary of about **50,000** BPE tokens (50,257 exactly) [GPT pp. 8, 9, 26].

### Decoder-only Transformer architecture

**Plain meaning.** The original Transformer had two stacks: an **encoder** (reads the source sentence) and a **decoder** (writes the translation). GPT throws away the encoder. Each GPT block is a decoder block **without** the cross-attention layer (there is no encoder to attend to). What is left in each block is: masked self-attention → feed-forward network, each with a residual connection and layer normalisation [GPT pp. 6–7].

```text
   next-token probabilities (softmax over ~50,000 tokens)
                 ▲
     output vector × embedding matrixᵀ   (one score per vocabulary word)
                 ▲
   ┌───────── decoder block 12 ─────────┐
   │  feed-forward (768 → 3072 → 768)   │
   │  masked self-attention (12 heads)  │
   └────────────────────────────────────┘
                 ⋮   (identical blocks, each with its own weights)
   ┌───────── decoder block 1 ──────────┐
   │  feed-forward                      │
   │  masked self-attention             │
   └────────────────────────────────────┘
                 ▲
   token embedding + positional embedding
```

The feed-forward layer is **4 × d** wide: 768 × 4 = 3072 units for GPT-2 Small [GPT p. 24].

**Encoder-only vs decoder-only vs encoder–decoder** (the comparison the syllabus asks for in Unit 6 item 13):

| | BERT (encoder-only) | GPT (decoder-only) | Original Transformer (encoder–decoder) |
|---|---|---|---|
| Attention | bidirectional: every token sees left and right | causal: a token sees only itself and the left | encoder bidirectional; decoder causal + cross-attention |
| Pre-training task | masked LM: fill the [MASK] blanks | next-token prediction | translation (supervised pairs) |
| Output | one vector per token (understanding) | next-token distribution (generation) | target sentence |
| Autoregressive? | no | yes | decoder yes |
| Best at | classification, NER, extractive QA | writing, chat, completion, few-shot | translation, summarisation |

> **Exam tip:** The portal's argument for GPT in generation [Portal Quiz 09 Q1]: when generating, token t+1 does not exist yet, so a model trained to look at both sides (BERT) has a train–inference mismatch. GPT's causal mask matches the way text is generated.

### Autoregressive Language Modelling

**Plain meaning.** *Auto* = self, *regressive* = feeding back. The model's own output is fed back as input. After each token is produced, it is appended to the sequence, and the longer sequence is the input for the next step [GPT p. 4].

**Exam notation.** A language model gives a probability to a whole sequence by the **chain rule**:

    P(x1, x2, …, xn) = P(x1) · P(x2 | x1) · P(x3 | x1, x2) · … · P(xn | x1 … xn−1)

Each factor is one next-token prediction.

**Trade-off** [GPT p. 5]: GPT-2 is autoregressive, BERT is not. By giving up autoregression, BERT gained context from both sides. XLNet brings autoregression back while still using both sides in another way.

> **Analogy:** Writing a sentence by tapping the keyboard's middle suggestion again and again: each tap uses everything typed so far.

### Next-Token Prediction

**Plain meaning.** At every step GPT answers one question: "given everything so far, how likely is each word in the vocabulary to come next?" The top block's output vector is multiplied by the **embedding matrix**, giving one score (logit) per vocabulary word; softmax turns the scores into probabilities [GPT p. 13].

Tiny example [GPT p. 8]: given only the start token `<s>`, GPT-2 scored all 50,000 words and the highest was "the".

**Generation stops** when the model produces an end-of-sequence token or the context (1024 tokens for GPT-2) is full [GPT p. 14].

### Causal Masked Self-Attention

**Plain meaning.** In self-attention, every token compares its **query** with every token's **key** to decide how much to borrow from each token's **value** [GPT p. 12]. *Masked* (causal) self-attention adds one rule: **a token may not look at tokens to its right** (the future). Position 4 can attend to positions 1–4 only [GPT p. 6]. BERT hides words by replacing them with [MASK]; GPT instead "interferes in the self-attention calculation" [GPT p. 6].

**How it is done** [GPT p. 18]:
1. Scores = Q Kᵀ / √d_k (one row per query token).
2. Add the **mask**: put −∞ (GPT-2 uses about −1 billion) in every cell **above the diagonal** (key position > query position).
3. Softmax each row. e^(−∞) = 0, so future tokens get weight exactly 0.

```text
            keys →  robot   must   obey   orders
query robot         s11     −∞     −∞     −∞
query must          s21     s22    −∞     −∞
query obey          s31     s32    s33    −∞
query orders        s41     s42    s43    s44
```

Row 1 always gives 100% to the first token [GPT p. 18].

**Why it is needed.** During training, all positions are processed together. Without the mask, the prediction at position t could simply copy the answer (token t+1), which is visible in the same input. The mask makes training honest and matches generation.

**A side effect** [Contest 2 Q1]: un-masked self-attention without positional encoding is *permutation-equivariant* (shuffle the input, the outputs shuffle the same way). The causal mask breaks this, because token i sees only a set of size i, so some order information leaks in.

> **Yaad rakho:** Mask = diagonal ke upar −∞, softmax ke baad 0. Future nahi dikhta.

### GPT input representation

**Plain meaning.** Text → **BPE tokens** (usually parts of words) [GPT p. 14] → look up each token's row in the **token embedding matrix** → **add** the **positional embedding** for its position (GPT-2 learns one vector for each of the 1024 positions) → send to block 1 [GPT pp. 9–10].

    input to block 1 at position t = TokenEmbedding[token_t] + PositionEmbedding[t]

**Numbers for GPT-2 Small** [GPT pp. 9, 26]:
- Token embedding matrix: 50,257 × 768 = **38,597,376** parameters.
- Positional embedding matrix: 1,024 × 768 = **786,432** parameters.
- The same token-embedding matrix is reused at the output to score words (weight tying) [GPT p. 13].
- Whole model ≈ **124 M** parameters (the lecture's tally; published as 117 M) [GPT p. 26].

**Compare BERT:** BERT adds token + **segment** + position embeddings and uses [CLS]/[SEP]. GPT-2 has no segment embeddings; it uses one special token `<|endoftext|>` as the start token [GPT p. 8].

### GPT training objective

**Plain meaning.** Take a long piece of real text. At each position, the "correct answer" is simply the next token of the text. No human labels are needed: the text labels itself (*self-supervised*).

**Exam formula** (causal language-modelling loss, natural log):

    L(θ) = − Σₜ log P_θ(xₜ | x₁ … xₜ₋₁)          (usually averaged over the N tokens)

The same form appears for SFT in the lecture notes: `L_SFT(θ) = − Σₜ log P_θ(yₜ | x, y<t)` [LLM Notes p. 2].

**Teacher forcing.** During training the model is always given the **true** previous tokens (not its own guesses) [LLM Notes p. 2]. With the causal mask, one forward pass gives a prediction at **every** position at once, so training is parallel.

### Softmax and Cross-Entropy Loss

**Softmax** turns any list of scores (logits) z₁ … z_V into probabilities that are positive and add up to 1:

    softmax(z)ᵢ = e^(zᵢ) / Σⱼ e^(zⱼ)

Adding the same constant to every logit does not change the result (shift-invariance) [Mid-term Q18].

**Cross-entropy loss** for one position = − ln(probability the model gave to the **correct** token). If the model is sure and right (p = 1), loss = 0. If it gave the right token p = 0.2, loss = −ln 0.2 = 1.609.

| p(correct) | 1.0 | 0.8 | 0.5 | 0.25 | 0.2 | 0.1 |
|---|---|---|---|---|---|---|
| −ln p (nats) | 0 | 0.223 | 0.693 | 1.386 | 1.609 | 2.303 |

> **Analogy:** A fine for being surprised. Expecting the right word costs almost nothing; dismissing it (tiny probability) costs a lot.

### Perplexity

**Plain meaning.** Perplexity = "on average, the model was as confused as if it had to choose uniformly between **this many** words". Lower is better.

**Exam formula** [LLM Notes p. 14]:

    PPL = exp( − (1/N) Σᵢ ln P(xᵢ | x<i) ) = exp(average cross-entropy in nats)

Equivalently PPL = 1 / (geometric mean of the correct-token probabilities). If the loss is in bits (log base 2), PPL = 2^(loss).

**Quick facts.**
- Average loss 0.693 nats → PPL = e^0.693 = **2** [Sample Paper A Q23].
- A model that is uniform over V words has PPL = V.
- A perfect model has PPL = 1 (loss 0).
- Perplexity measures prediction fit, not helpfulness, truth or safety, and is only comparable with the **same tokenizer and test set** [LLM Notes p. 14].

### Text generation strategies: Greedy Decoding, Temperature Sampling, Top-k Sampling, Top-p (Nucleus) Sampling

The model gives a probability for every token. A **decoding strategy** decides which one to output.

**Greedy decoding** (top-k = 1): always take the single most probable token [GPT p. 8]. Deterministic and good for short factual answers, but it can get **stuck in repetitive loops**, like tapping the middle keyboard suggestion again and again [GPT p. 8].

**Temperature sampling.** Divide every logit by T before softmax, then sample:

    pᵢ = e^(zᵢ / T) / Σⱼ e^(zⱼ / T)

- T = 1: the model's own distribution.
- T < 1: **sharper** (big logits get bigger relative to small ones). As T → 0 it becomes greedy.
- T > 1: **flatter**, more random. As T → ∞ it approaches uniform [Sample Paper A Q25].
- T changes only the decoding distribution, never the training loss.

**Top-k sampling.** Keep only the k most probable tokens, set the rest to 0, **renormalise** (divide by the kept total), then sample. GPT-2 used k = 40 as a middle ground [GPT p. 13]. Weakness: k is fixed, so it keeps too many tokens when the model is confident and too few when many words fit.

**Top-p (nucleus) sampling.** Sort tokens by probability and keep the **smallest set whose cumulative probability reaches p** (e.g. 0.9), renormalise, sample. The set size **adapts**: one token when the model is sure, many when it is unsure.

> **Exam tip:** Always write the steps: (1) sort, (2) cumulative sum, (3) stop at the first total ≥ p, (4) renormalise the kept ones. Marks are lost when the renormalising step is skipped.

**When to use which** [Sample Paper B Q12(d)]:

| Strategy | Use when | Risk |
|---|---|---|
| Greedy (or low T) | one correct answer: maths, code, extraction, classification | repetition, dull text |
| Top-k | creative text with a simple fixed cut-off | k fixed regardless of confidence |
| Top-p | open-ended chat or stories; adapts to confidence | p too high lets in odd tokens |
| Temperature | combined with top-k/top-p to tune creativity | high T → incoherent |

### Training vs Inference

**Plain meaning.** *Training* = learning the weights. *Inference* = using the fixed weights to generate.

| | Training | Inference (generation) |
|---|---|---|
| Input | whole true sequence (teacher forcing) | prompt + tokens generated so far |
| Positions processed | all at once, in parallel (causal mask) | one new token per step, sequential |
| Batch | large (GPT-2: 512) [GPT p. 14] | often 1 [GPT p. 14] |
| Output used | loss at every position, backprop | sample one token, append, repeat |
| Weights | updated | frozen |
| Speed-up | parallel matrix multiplication | KV cache |

Why inference cannot be parallel: token t+1 depends on token t, which must be chosen first [Sample Paper B Q8].

### KV Cache and efficient generation

**Plain meaning.** When generating token 100, the keys and values of tokens 1–99 are exactly the same as they were in the last step (a causal model never re-reads old tokens in light of new ones [GPT p. 8]). So **store** each layer's keys and values and only compute Q, K, V for the **new** token [GPT p. 19]. "GPT-2 holds on to the key and value vectors of the *a* token. Every self-attention layer holds on to its respective key and value vectors" [GPT p. 19].

> **Analogy:** A shopkeeper's running bill. When a new item is added, you add one line; you do not re-write and re-add every earlier line.

**Cost without a cache:** step t recomputes K and V for all t tokens → total work grows like n². **With a cache:** each step computes one new K and V and reads the stored ones.

**Memory formula** (the factor 2 is for K **and** V):

    KV cache bytes = 2 × layers × heads × head_dim × tokens × bytes per number
                   = 2 × layers × d_model × tokens × bytes      (since heads × head_dim = d_model)

Sample Paper A Q19: 2 × 32 × 32 × 128 × 2048 × 2 = 1,073,741,824 bytes ≈ **1 GB**.

**Trade-off:** the cache trades memory for speed. It grows linearly with sequence length and batch size, which is why long contexts are memory-hungry.

### Evolution of GPT models

The instructor's PDF covers GPT-2 in depth; the other rows are standard published facts (not in the lecture PDF), and the sample paper asks about GPT-3's few-shot ability [Sample Paper A Q26].

| Model (year) | Size | Key idea |
|---|---|---|
| GPT-1 (2018) | 117 M, 12 layers | generative pre-training on books, then supervised fine-tuning per task |
| GPT-2 (2019) | up to 1.5 B, 48 layers, 1024-token context | bigger + 40 GB WebText; zero-shot task ability from the prompt [GPT pp. 3–4] |
| GPT-3 (2020) | 175 B, 96 layers, 2048-token context | **in-context (few-shot) learning**: solve a new task from examples written in the prompt, with no gradient updates |
| InstructGPT / ChatGPT (2022) | GPT-3.5 family | SFT + RLHF to follow instructions (blocks 08 and 09) |
| GPT-4 (2023) | not disclosed | multimodal (text + image input), stronger reasoning; details not published |

> **Yaad rakho:** 1 = pre-train + fine-tune, 2 = bada + zero-shot, 3 = 175B + few-shot in prompt, ChatGPT = RLHF.

## Worked examples

### Example 1 — Next-token loss and perplexity [LLM Notes p. 2]

The target is "A tree can overfit when it". The model's probability for each correct next token:

| Prefix | Correct next token | P | Loss = −ln P |
|---|---|---|---|
| A tree can | overfit | 0.20 | 1.609 |
| A tree can overfit | when | 0.80 | 0.223 |
| A tree can overfit when | it | 0.50 | 0.693 |

- Mean loss = (1.609 + 0.223 + 0.693) / 3 = 2.525 / 3 ≈ **0.842 nats**.
- Perplexity = e^0.842 ≈ **2.32**.
- Check: 1 / (0.20 × 0.80 × 0.50)^(1/3) = 1 / 0.08^(1/3) = 1 / 0.431 = 2.32 ✓.

(new example) Probabilities 0.5, 0.25, 0.125 → losses 0.693, 1.386, 2.079 → mean 1.386 = ln 4 → **PPL = 4**: the model was as unsure as a fair choice among 4 words.

### Example 2 — Temperature and top-p on the sample-paper logits [Sample Paper B Q12]

Logits (3, 1, 0, −1) for tokens A, B, C, D.

**(a) T = 1.** e³ = 20.09, e¹ = 2.72, e⁰ = 1, e⁻¹ = 0.37. Sum = 24.18.

| Token | e^z | p = e^z / 24.18 |
|---|---|---|
| A | 20.09 | 0.831 |
| B | 2.72 | 0.112 |
| C | 1 | 0.041 |
| D | 0.37 | 0.015 |

**(b) T = 0.5.** Divide logits by 0.5: (6, 2, 0, −2). e⁶ = 403.4, e² = 7.39, 1, e⁻² = 0.135. Sum = 411.93.

| Token | e^(z/T) | p |
|---|---|---|
| A | 403.4 | 0.979 |
| B | 7.39 | 0.018 |
| C | 1 | 0.0024 |
| D | 0.135 | 0.0003 |

Lower T made A even more dominant (0.831 → 0.979).

**(c) Top-p with p = 0.9.**
- T = 1: cumulative 0.831 (< 0.9) → add B: 0.943 (≥ 0.9) → keep {A, B}. Renormalised: A = 0.831/0.943 = 0.881, B = 0.119.
- T = 0.5: cumulative 0.979 (≥ 0.9) already → keep {A} only → this is greedy.

**(d)** Greedy for one right answer; top-k for a fixed amount of variety; top-p for open-ended text because the kept set adapts (2 tokens at T = 1, 1 token at T = 0.5 here).

(For comparison, T = 2 gives (0.579, 0.213, 0.129, 0.078): flatter.)

### Example 3 — Top-k and top-p on a given distribution [Sample Paper A Q24]

p = (0.4, 0.3, 0.2, 0.1).

- **Top-k, k = 2:** keep 0.4 and 0.3 (total 0.7). Renormalise: 0.4/0.7 = **0.571**, 0.3/0.7 = **0.429**, others 0. The code prints `[0.571 0.429 0. 0.]`.
- **Top-p, p = 0.75** (new): cumulative 0.4 → 0.7 (< 0.75) → 0.9 (≥ 0.75), so keep 3 tokens: 0.4/0.9 = 0.444, 0.3/0.9 = 0.333, 0.2/0.9 = 0.222.
- **Top-p, p = 0.5** (new): 0.4 → 0.7 ≥ 0.5, keep 2 tokens → same as top-2.

### Example 4 — Causal mask by hand [Contest 2 Q6]

QKᵀ for token 3 against tokens 1–4 is (4, 2, 6, 8), d_k = 4. Token 1 is padding (masked) and the causal mask applies. Values v1 = (1, 0), v2 = (0, 2), v3 = (2, 2), v4 = (4, 1).

| Step | Work |
|---|---|
| Allowed keys | token 2 and token 3 (1 = padding, 4 = future) |
| Scale by √4 = 2 | (2/2, 6/2) = (1, 3) |
| Softmax | e¹ = 2.718, e³ = 20.086 → (0.119, 0.881) |
| Output | 0.119·(0, 2) + 0.881·(2, 2) = **(1.762, 2.000)** |

Forgetting the padding mask gives (1.575, 1.511); forgetting the scale gives (1.964, 2.000); no mask at all gives (3.137, 1.182).

(new example) Scores rows for 3 tokens, `[2, 1, 0]`, `[1, 3, 1]`, `[0, 2, 2]` (already scaled). After the mask: row 1 keeps (2) → (1.0); row 2 keeps (1, 3) → (0.119, 0.881); row 3 keeps (0, 2, 2) → (0.063, 0.468, 0.468).

Note: the lecture's mask figure [GPT p. 18] shows illustrative percentages (48% / 52% for row 2); the exact softmax of its row (0.19, 0.50) is (0.42, 0.58). In the exam, compute the softmax yourself.

### Example 5 — KV-cache memory [Sample Paper A Q19]

32 layers, 32 heads, head dimension 128, 16-bit (2-byte) numbers, 2,048 tokens.

    per token  = 2 (K and V) × 32 layers × 32 heads × 128 × 2 bytes = 524,288 bytes = 0.5 MB
    2,048 tokens: 524,288 × 2,048 = 1,073,741,824 bytes = 1 GiB ≈ 1 GB   → option (D)

(new) GPT-2 Small, 12 layers × d = 768, 1,024 tokens, 2 bytes: 2 × 12 × 768 × 1,024 × 2 = 37,748,736 bytes = 36 MiB.

### Example 6 — GPT-2 Small embedding parameters [GPT pp. 9, 24, 26]

- Token embeddings: 50,257 × 768 = 38,597,376.
- Positional embeddings: 1,024 × 768 = 786,432.
- Feed-forward per block: 768 × 3,072 + 3,072 + 3,072 × 768 + 768 = 4,722,432.
- One block ≈ 7.09 M; × 12 blocks ≈ 85 M; plus embeddings ≈ **124 M** total.

## How it is asked

- **MCQ numericals** (Sample Paper Section A): perplexity from loss (A Q23: 0.693 → 2), KV-cache size (A Q19), what a top-k code snippet prints (A Q24), what temperature does (A Q25), naming in-context learning (A Q26).
- **Long numerical** (Sample Paper B Q12, the likely format): logits → softmax at two temperatures (exponentials given) → which tokens top-p keeps → explain when to use greedy, top-k, top-p. Show the table of e^z, the sum, and each probability.
- **Long theory** (Sample Paper B Q8): trace one generation step and one training step of a decoder; explain masked self-attention, residuals, layer norm, and why teacher forcing allows parallel training while inference stays sequential.
- **Comparison** (Syllabus Unit 6 item 13 and Portal Quiz 09 Q1): BERT vs GPT vs the original Transformer, and why GPT suits generation.
- **Masked attention calculation** (Contest 2 Q6): apply padding + causal masks, scale, softmax, weighted sum of values.
- Related worksheet skill [Worksheet Q11(c)]: divide or multiply logits by 2 and recompute softmax (the same as T = 2 and T = 0.5).

## Exam recipe

**A. Softmax with temperature**
1. Divide each logit by T.
2. Write e^(z/T) for each token (use the given values).
3. Add them up.
4. pᵢ = e^(zᵢ/T) / sum. Check they add to ≈ 1.
5. State the effect: T < 1 sharper, T > 1 flatter.

**B. Top-k**
1. Sort by probability. 2. Keep the top k. 3. Divide each kept p by their total. 4. Others = 0.

**C. Top-p**
1. Sort descending. 2. Running total. 3. Stop at the first total ≥ p. 4. Renormalise the kept set. 5. Say how many tokens were kept.

**D. Cross-entropy and perplexity**
1. Loss per token = −ln p(correct). 2. Average over tokens. 3. PPL = e^(average). 4. Interpret: "as unsure as choosing among PPL words".

**E. Causal masked attention**
1. Scores = q·k / √d_k. 2. Mask keys to the right (and padding) with −∞. 3. Softmax the allowed scores. 4. Output = Σ weight × value.

**F. KV-cache memory**
1. Multiply 2 × layers × heads × head_dim (or d_model) × tokens × bytes. 2. Divide by 2³⁰ (GiB) or 10⁹ (GB).

**G. Decoder trace (theory)**
Embedding + position → masked self-attention (+ residual, layer norm) → feed-forward (+ residual, layer norm) → repeat for every block → × embedding matrix → softmax → choose a token → append and repeat.

## Traps

- **Forgetting to renormalise** after top-k/top-p. Fix: divide the kept probabilities by their sum.
- **Top-p stopping one token early.** Keep adding until the total **reaches or passes** p, and include the token that crosses it.
- **Getting temperature backwards.** Low T = sharper/greedy, high T = flatter/random. Fix: dividing by a small T makes logit gaps bigger.
- **Using log base 10** for loss. Fix: natural log (nats) unless the question says bits; then PPL = 2^loss.
- **Perplexity = loss.** No: PPL = e^loss. Loss 0.693 → PPL 2, not 0.693.
- **"GPT masks words like BERT."** No: GPT masks **attention scores** (−∞ above the diagonal); BERT replaces input tokens with [MASK].
- **Putting the mask after softmax.** Fix: add −∞ before softmax, so the remaining weights still add to 1.
- **Forgetting the factor 2 (K and V)** in KV-cache memory, or forgetting bytes per number.
- **Saying inference is parallel.** Training is parallel (teacher forcing + mask); generation is sequential.
- **Calling GPT bidirectional or giving it cross-attention.** Decoder-only GPT has no encoder, so no cross-attention.
- **"Lower perplexity means a more truthful model."** It only means better next-token fit on that test set.

## Practice

**Q1.** (new example) A model gives the correct tokens of a 4-token sentence probabilities 0.5, 0.25, 0.5, 0.125. Compute the average cross-entropy (nats) and the perplexity.

<details><summary>Answer</summary>

Losses: −ln 0.5 = 0.693, −ln 0.25 = 1.386, 0.693, −ln 0.125 = 2.079. Sum = 4.852. Average = 1.213 nats. PPL = e^1.213 = 3.36. Check: 1 / (0.5 × 0.25 × 0.5 × 0.125)^(1/4) = 1 / 0.0078125^(0.25) = 1 / 0.297 = 3.36 ✓.

</details>

**Q2.** (new example) Logits (2, 1, 0.5, −1) for tokens w1–w4. (a) Softmax at T = 1. (b) Which tokens does top-p with p = 0.8 keep, and what are their renormalised probabilities? (c) What does top-k with k = 2 give? (d) What happens at T = 0.5?

<details><summary>Answer</summary>

(a) e² = 7.389, e¹ = 2.718, e^0.5 = 1.649, e⁻¹ = 0.368; sum = 12.124 → (0.609, 0.224, 0.136, 0.030).

(b) Cumulative 0.609 < 0.8 → 0.834 ≥ 0.8 → keep {w1, w2}: 0.609/0.834 = 0.731, 0.224/0.834 = 0.269.

(c) Top-2 keeps the same two tokens here: (0.731, 0.269, 0, 0).

(d) Logits become (4, 2, 1, −2) → (0.842, 0.114, 0.042, 0.002): sharper; now top-p 0.8 keeps only w1.

</details>

**Q3.** (adapted from Sample Paper B Q8) Explain why a GPT model can be trained on all positions of a sentence in parallel but must generate one token at a time.

<details><summary>Answer</summary>

In training the whole true sentence is known (teacher forcing). One forward pass computes predictions for every position; the causal mask (−∞ above the diagonal before softmax) stops position t from seeing tokens after t, so each prediction is honest. The losses at all positions are averaged and back-propagated together. In generation the next token is unknown until it is chosen: token t+1 needs token t as input, so steps are sequential. The KV cache stores past keys and values so each step only processes the new token.

</details>

**Q4.** (new example) A decoder has 24 layers, d_model = 2048, stores K and V in 16-bit format, and serves a batch of 4 sequences of 4,096 tokens. Estimate the KV cache.

<details><summary>Answer</summary>

2 × 24 × 2048 × 4096 × 2 bytes = 805,306,368 bytes per sequence = 0.75 GiB. × 4 sequences = 3,221,225,472 bytes = **3 GiB** (≈ 3.2 GB).

</details>

**Q5.** (adapted from Portal Quiz 09 Q1 and Syllabus Unit 6 item 13) Compare BERT and GPT under: architecture, attention, pre-training objective, typical tasks, and why BERT is a poor generator.

<details><summary>Answer</summary>

BERT: encoder-only, bidirectional self-attention, masked LM (+ NSP), used for classification, NER, extractive QA. GPT: decoder-only, causal masked self-attention, next-token prediction, used for generation, chat, few-shot. BERT was trained with all positions visible at once; during generation the future tokens do not exist, so its objective mismatches left-to-right generation. GPT's causal mask is the same at training and generation time.

</details>

## One-day revision

**GPT.** Generative Pre-trained Transformer: decoder-only, autoregressive LM, pre-trained by next-token prediction on raw text. GPT-2: 12/24/36/48 blocks, d = 768/1024/1280/1600, 1024-token context, ~50,257 BPE tokens, 40 GB WebText [GPT pp. 3–4].

**Block.** Masked self-attention → feed-forward (d → 4d → d, 768 → 3072 → 768), residual + layer norm around each; no cross-attention [GPT pp. 6–7, 24].

**Autoregressive.** Output token appended to input; chain rule P(x1…xn) = Π P(xₜ | x<t) [GPT p. 4].

**Causal mask.** Scores QKᵀ/√d_k; −∞ above the diagonal; softmax → future weight 0. Row 1 = 100% on itself [GPT p. 18]. BERT masks inputs, GPT masks attention.

**Input.** BPE token embedding + learned positional embedding (1024 positions). GPT-2 Small: 50,257 × 768 = 38,597,376 token params; 786,432 position params; ≈124 M total [GPT p. 26].

**Objective.** L = − Σ ln P(xₜ | x<t); teacher forcing; parallel over positions. Mini: probs 0.2, 0.8, 0.5 → losses 1.609, 0.223, 0.693 → mean 0.842 [LLM Notes p. 2].

**Softmax / CE.** pᵢ = e^(zᵢ)/Σe^(zⱼ); loss = −ln p(correct). Shift-invariant.

**Perplexity.** PPL = e^(mean CE). 0.842 → 2.32; 0.693 → 2; uniform over V → V. Lower is better; only comparable on the same tokenizer and data [LLM Notes p. 14].

**Decoding.** Greedy = argmax (repetition loops) [GPT p. 8]. Temperature: z/T; T → 0 greedy, T → ∞ uniform. Top-k: keep k, renormalise (GPT-2 k = 40) [GPT p. 13]. Top-p: smallest set with cumulative ≥ p, renormalise. Logits (3, 1, 0, −1): T = 1 → (0.831, 0.112, 0.041, 0.015), top-p 0.9 keeps 2; T = 0.5 → (0.979, 0.018, 0.002, 0.0003), keeps 1.

**Training vs inference.** Training: whole sequence, parallel, batch 512, weights updated. Inference: one token per step, batch 1, weights frozen [GPT p. 14].

**KV cache.** Store each layer's K and V for past tokens; compute only the new token's Q, K, V [GPT p. 19]. Memory = 2 × layers × heads × head_dim × tokens × bytes. 32 × 32 × 128, 2,048 tokens, 2 bytes → 1 GB.

**Evolution.** GPT-1 (117 M, pre-train + fine-tune) → GPT-2 (1.5 B, zero-shot) → GPT-3 (175 B, few-shot in-context learning) → InstructGPT/ChatGPT (SFT + RLHF) → GPT-4 (multimodal).

- **Exam:** Long numerical = softmax at two temperatures + top-p, with a table of e^z, sum and p [Sample Paper B Q12].
- **Exam:** Masked attention: list allowed keys, scale, softmax, weighted sum [Contest 2 Q6].
- **Trap:** Renormalise after top-k/top-p; PPL = e^loss, not the loss.
- **Trap:** KV memory needs the factor 2 (K and V) and bytes per number.

## Two-hour revision

- GPT = decoder-only, causal mask, next-token prediction, autoregressive generation; BERT = encoder-only, bidirectional, masked LM.
- Mask: −∞ above the diagonal **before** softmax.
- Loss = −ln p(correct); PPL = e^(mean loss); 0.693 → 2.
- Softmax with T: divide logits by T; T < 1 sharper, T > 1 flatter.
- Top-k: keep k, renormalise. Top-p: smallest set reaching p, renormalise.
- Training parallel (teacher forcing); inference sequential (KV cache saves recomputing K, V).
- KV bytes = 2 × L × heads × head_dim × tokens × bytes.
- GPT-3 = in-context few-shot learning; ChatGPT = RLHF.
- **Exam:** Show each e^z, the sum, then each p, in a table.
- **Trap:** Low T is not "more random"; it is closer to greedy.

## Thirty-minute revision

- GPT: decoder-only, causal (left-only) attention, predicts the next token, appends it, repeats.
- Causal mask = −∞ above the diagonal, then softmax → 0 for future tokens.
- Cross-entropy = −ln p(correct); perplexity = e^(average loss); loss 0.693 → PPL 2.
- T → 0 greedy; T → ∞ uniform. Top-k keeps k; top-p keeps the smallest set with total ≥ p; always renormalise.
- KV cache: keep past keys and values; memory = 2 × layers × heads × head_dim × tokens × bytes.
- Training parallel, inference one token at a time.
- GPT-1 fine-tune, GPT-2 zero-shot, GPT-3 few-shot in prompt, ChatGPT RLHF.
- **Exam:** Logits (3, 1, 0, −1): T = 1 → 0.831 top; top-p 0.9 keeps 2 tokens; at T = 0.5 keeps 1.
- **Trap:** Forgetting to renormalise, or to multiply by 2 for K and V.
