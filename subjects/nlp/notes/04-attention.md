# 04 · Attention mechanism

> Sources: Attention Mechanism lecture PDF (26 Aug, "Attention Mechanism in NLP — Complete Mathematical Walkthrough", pp. 1–2), Transformers Phase 1 pp. 1–3 (recap of attention), Practice Sample Paper Section A Q12–Q14 and Section B Q7, Practice Worksheet Section B Q4–Q6, Contest 2 Q5 and Q10, Mid-term Q18 and Q23.
> Exam weight evidence: the instructor lists Attention first among the topics for numericals. The sample paper has three 1-mark MCQs (context vector, Luong general score, Bahdanau parameter count) and one long question (Section B Q7: softmax weights, context vector, alignment matrix, additive vs multiplicative). Contest 2 asked two 3-mark conceptual questions about learned alignment and attention as explanation. The worksheet has three multi-part Luong dot-product problems. Final paper weights are unknown.

## Big picture

A translation model reads a sentence with an **encoder** and writes the translation with a **decoder**. In the old design the encoder squeezed the whole sentence into **one fixed vector**, and the decoder had to write every output word from that one vector. For long sentences this vector cannot hold everything: an **information bottleneck** [Attention PDF p. 1]. **Attention** removes the bottleneck. The encoder keeps **all** its hidden states h₁ … hₜ, and at **every** decoder step the decoder scores each of them, turns the scores into weights with softmax, and takes a weighted average called the **context vector** [Attention PDF p. 1]. Attention is the bridge to the Transformer: the same "score, softmax, weighted sum" idea becomes self-attention in block 05.

> **Analogy:** An open-book exam versus a one-page cheat sheet. Without attention you must cram the whole chapter onto one page (the fixed vector). With attention you keep the whole book and, for each question, flip to the pages that matter most, reading some closely and others only a little.

> **Yaad rakho:** Score → softmax → weights → weighted sum → context. Har decoder step par naya context.

The instructor's one-line pipeline, to draw in every answer [Attention PDF p. 1]:

```text
Encoder hidden states + Decoder state
              ↓
       Alignment scores   (one number per encoder state)
              ↓
            Softmax
              ↓
      Attention weights   (non-negative, sum to 1)
              ↓
         Weighted sum
              ↓
        Context vector    → fed to the decoder
```

## Concepts

### Limitations of the traditional Encoder–Decoder architecture

**Plain meaning.** An **encoder–decoder** (also called seq2seq) is two RNNs (or LSTMs). The encoder reads the input words one by one. Its **last** hidden state is used as a summary vector c. The decoder starts from c and writes the output words one by one.

```text
Input → Encoder → ONE fixed representation c → Decoder → Output
```
[Attention PDF p. 1]

**The problems.**
1. **Fixed-size bottleneck.** A 5-word and a 50-word sentence are both squeezed into a vector of the same size. Long sentences lose information, so translation quality drops as length grows [Attention PDF p. 1; Transformers Phase 1 p. 1].
2. **Same context for every output word.** The decoder sees the same c whether it is writing the first or the last word, although different output words depend on different input words.
3. **Long-distance memory.** The first input words must survive many RNN steps to reach c, so their information fades (vanishing gradients, block 03).

**Exam fact (Mid-term Q23).** Reversing the source sentence helped early seq2seq models, because the first source words then sit close to the first target words. It did **not** fix long sentences, because the single fixed vector still had to carry everything. Attention fixed that by letting the decoder look back at all encoder states.

> **Exam tip:** Write "information bottleneck: the whole input is forced into one fixed-size vector" — this is the instructor's own phrase.

### Introduction to Attention Mechanism

**Plain meaning.** Keep every encoder hidden state h₁, h₂, …, hₜ. At each decoder step t, compute a **fresh** context vector cₜ that mixes the encoder states, giving more weight to the ones relevant now [Attention PDF p. 1].

```text
Decoder step 1 → c₁
Decoder step 2 → c₂
Decoder step 3 → c₃
```

**Instructor's example** [Transformers Phase 1 p. 2]: translating "The cat ate the mouse", while generating the word for *mouse* the weights might be α = [0.02, 0.03, 0.05, 0.10, 0.80], so the decoder mostly looks at *mouse*.

**Why it helps.**
- No bottleneck: the decoder can reach every input word directly.
- The context changes at every step: "Changing the decoder state changes the scores, weights, and context" [Attention PDF p. 2].
- The weights give a soft **alignment** between output and input words, learned without any alignment labels (Contest 2 Q5).

**Common misconceptions** [Attention PDF p. 2]:
- Attention does not necessarily select exactly one word: it is a **soft** weighted mix.
- Attention weights are not automatically a complete explanation of the model's reasoning.
- Q, K and V are learned vectors, not literal human questions and answers.

### Query, Key and Value (Q, K, V)

**Plain meaning** [Attention PDF p. 2]:
- **Query (Q):** what the current position is looking for.
- **Key (K):** what each position offers to be matched against the query.
- **Value (V):** the information actually taken once the weights are known.

```text
Q + K → scores → softmax → weights → weighted combination of V
Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V
```

> **Analogy:** A library search. Your search phrase is the **query**. Each book's catalogue label is its **key**. The book's contents are its **value**. You compare the phrase with every label, then read the books in proportion to how well their labels matched.

**In encoder–decoder attention:** the decoder state is the query; the encoder states are both the keys and the values. In the instructor's numeric example the same vectors hᵢ serve as keys (to score) and values (to average) [Attention PDF p. 1].

**Attention vs self-attention** [Attention PDF p. 2]:

| | Encoder–decoder attention | Self-attention |
|---|---|---|
| Query from | decoder | the same sequence |
| Keys/values from | encoder | the same sequence |
| Used in | seq2seq with attention, Transformer cross-attention | Transformer encoder and decoder (block 05) |

### Alignment scores

**Plain meaning.** An **alignment score** eₜᵢ is one number saying how relevant encoder state hᵢ is to the current decoder state. A bigger score means "more relevant" [Attention PDF p. 1].

**Where scores come from.** A **scoring function** compares the decoder state with every encoder state. The instructor stresses: numbers like e = [1, 2, 3] in a softmax drill "are outputs of a scoring function in a real model; they are not normally hand-chosen" [Attention PDF p. 1].

The common scoring functions (each explained below):

| Name | Score(s, hᵢ) | Learned parameters |
|---|---|---|
| Luong dot | sᵀhᵢ | none |
| Luong general | sᵀ W hᵢ | W (d × d) |
| Luong concat | vᵀ tanh(W [s ; hᵢ]) | W, v |
| Bahdanau additive | vᵀ tanh(W₁ sₜ₋₁ + W₂ hᵢ) | W₁, W₂, v |

**Instructor's example (Luong dot)** [Attention PDF p. 1]: s = [0.8, 0.6], h₁ = [1, 0], h₂ = [0.5, 1], h₃ = [1, 1.5].

```text
e₁ = 0.8·1   + 0.6·0   = 0.8
e₂ = 0.8·0.5 + 0.6·1   = 0.4 + 0.6 = 1.0
e₃ = 0.8·1   + 0.6·1.5 = 0.8 + 0.9 = 1.7
e  = [0.8, 1.0, 1.7]
```

### Attention weights and Softmax

**Plain meaning.** Scores can be any real numbers. **Softmax** turns them into weights that are all positive and add up to 1, so they can be used as "how much of each" [Attention PDF p. 1]:

```text
αₜᵢ = exp(eₜᵢ) / Σⱼ exp(eₜⱼ)
```

**Instructor's drill** [Attention PDF p. 1]: e = [1, 2, 3].

```text
exp(1) ≈ 2.718   exp(2) ≈ 7.389   exp(3) ≈ 20.086   sum ≈ 30.193
α ≈ [2.718/30.193, 7.389/30.193, 20.086/30.193] = [0.090, 0.245, 0.665]
```

**Properties to quote.**
1. Every weight is > 0 and the weights sum to 1.
2. Order is kept: a larger score always gets a larger weight (exp is increasing).
3. **Shift-invariant:** adding the same constant to every score changes nothing, because exp(e + c) = exp(c)·exp(e) and exp(c) cancels top and bottom. Example: [0, 1, 2] gives the same weights as [1, 2, 3], namely [0.090, 0.245, 0.665]. This is why adding a fixed vector c to every **key** leaves the weights unchanged (each score gains the same qᵢ·c), while adding c to the **query** changes them (Mid-term Q18).
4. **Scale-sensitive:** multiplying all scores by λ > 1 makes the weights sharper (more one-hot); dividing makes them flatter. Worksheet Q4 (new numbers verified): e = [2, 1, 3] gives α = [0.245, 0.090, 0.665]; e/2 gives [0.307, 0.186, 0.507]; 3e gives [0.047, 0.002, 0.950]. A nearly one-hot softmax passes almost no gradient to the other positions. This is the reason for √dₖ in block 05.

> **Exam tip:** Always show the three exponentials, their sum, then each division. Round to 3 decimals and check that the weights add to 1.

### Context vector calculation

**Plain meaning.** The context vector is the **weighted sum** of the encoder states (values) [Attention PDF p. 1]:

```text
cₜ = Σᵢ αₜᵢ hᵢ
```

It is a timestep-specific summary of the input.

**Matrix form** [Attention PDF p. 1]. Stack the hᵢ as rows of H (T × d). Put the weights in a row vector α (1 × T). Then cₜ = αH, with shapes (1 × T)(T × d) = (1 × d). The first entry of c is α dotted with the first column of H, the second entry with the second column. "Weighted sum and matrix multiplication describe the same operation" [Attention PDF p. 1].

**Mini example** (the lecture's practice question, verified): h₁ = [1, 2], h₂ = [3, 4], h₃ = [5, 6], α = [0.2, 0.3, 0.5].

```text
c = 0.2[1, 2] + 0.3[3, 4] + 0.5[5, 6]
  = [0.2 + 0.9 + 2.5,  0.4 + 1.2 + 3.0]
  = [3.6, 4.6]
```

### Bahdanau (Additive) Attention

**Plain meaning.** Bahdanau (2015) learned the scoring function with a tiny neural network: transform the decoder state, transform the encoder state, **add** them, squash with tanh, and project to one number with a vector v [Attention PDF p. 2].

```text
eₜᵢ = vₐᵀ tanh(Wₛ sₜ₋₁ + Wₕ hᵢ)
```

Steps [Attention PDF p. 2]: transform the decoder state → transform the encoder state → add → tanh → project with vₐ → softmax → weighted context.

Note it uses the **previous** decoder state sₜ₋₁: the context is computed **before** the decoder produces its new state.

**Shapes and parameter count.** If sₜ₋₁ has size dₛ, hᵢ has size dₕ and the attention (hidden) size is a:

| Matrix | Shape | Parameters |
|---|---|---|
| Wₛ | a × dₛ | a·dₛ |
| Wₕ | a × dₕ | a·dₕ |
| vₐ | a | a |
| Total | | a·dₛ + a·dₕ + a |

**Sample Paper A14** (verified): dₛ = 256, dₕ = 512, a = 128 → 128·256 + 128·512 + 128 = 32,768 + 65,536 + 128 = **98,432**. (98,304 forgets v.)

**Tiny numeric example** (new example, verified): sₜ₋₁ = [1, 0], Wₛ = Wₕ = I (2 × 2 identity), v = [1, 1].

| Encoder state | Wₛs + Wₕh | tanh | score = v · tanh |
|---|---|---|---|
| h₁ = [0, 1] | [1, 1] | [0.762, 0.762] | 1.523 |
| h₂ = [1, 1] | [2, 1] | [0.964, 0.762] | 1.726 |
| h₃ = [−1, 0] | [0, 0] | [0, 0] | 0 |

Softmax of [1.523, 1.726, 0] = [0.409, 0.501, 0.089]; context = 0.409[0, 1] + 0.501[1, 1] + 0.089[−1, 0] = [0.412, 0.911].

> **Yaad rakho:** Bahdanau = **add** (additive), tanh, v, aur pichhla state sₜ₋₁.

### Luong (Multiplicative) Attention

**Plain meaning.** Luong (2015) scored with a **multiplication** (a dot product), which is simpler and faster. It uses the **current** decoder state sₜ [Attention PDF p. 2].

| Variant | Score | Parameters | When |
|---|---|---|---|
| dot | sₜᵀhᵢ | 0 | s and h have the same size |
| general | sₜᵀ Wₐ hᵢ | dₛ × dₕ | sizes may differ; W learns which features to match |
| concat | vₐᵀ tanh(Wₐ [sₜ ; hᵢ]) | a·(dₛ + dₕ) + a | like Bahdanau, but with sₜ |

"Luong also described dot, general, and concat scoring variants" [Attention PDF p. 2]. [s ; h] means the two vectors written one after the other (concatenated).

**General — Sample Paper A13** (verified): s = (1, 2), h = (3, 1), W = [[1, 0], [0, 2]].

```text
W h  = [1·3 + 0·1, 0·3 + 2·1] = [3, 2]
sᵀWh = 1·3 + 2·2 = 7
```
(The plain dot score s·h = 3 + 2 = 5 is the trap option.)

**Concat** (new example, verified): s = [1, 0], h = [1, 1], Wₐ = [[1, 0, 1, 0], [0, 1, 0, −1]], v = [1, 1].

```text
[s ; h]          = [1, 0, 1, 1]
Wₐ[s ; h]        = [1 + 1, 0 − 1] = [2, −1]
tanh             = [0.964, −0.762]
score = v · tanh = 0.964 − 0.762 = 0.202
```

### Bahdanau vs Luong Attention

The instructor's table [Attention PDF p. 2], extended with the facts examiners ask:

| Aspect | Bahdanau | Luong |
|---|---|---|
| Other name | Additive | Multiplicative |
| Scoring | neural scoring network | similarity / matrix operation |
| Example | vᵀ tanh(Wₛs + Wₕh) | sᵀh (dot), sᵀWh (general) |
| Decoder state used | previous, sₜ₋₁ | current, sₜ |
| Parameters in the score | Wₛ, Wₕ, v | none (dot) or one W (general) |
| Speed | slower (extra layer, tanh) | faster (one matrix product) |
| Works when sizes of s and h differ | yes | general/concat yes; dot needs equal sizes |
| After scoring | softmax → weights → context | softmax → weights → context |

> **Exam tip:** In a comparison answer, write at least four rows: name, formula, which decoder state, parameters/speed. Finish with "both then apply softmax and a weighted sum".

**Drawback shared by both** (Sample Paper B7c): every decoder step scores **every** encoder state, so the cost grows with the input length T for each output word (T × T′ scores for a whole translation). For very long inputs this becomes expensive, and the weights spread thin.

### Attention-based Encoder–Decoder architecture

**The full step at decoder time t** [Attention PDF p. 2, "Complete mental model"]:

```text
Encoder input → Encoder hidden states h₁ … hₜ
                         ↓
Decoder state  →  Alignment scores eₜᵢ = score(s, hᵢ)
                         ↓
                 Softmax → αₜᵢ
                         ↓
                 Context cₜ = Σ αₜᵢ hᵢ
                         ↓
Decoder combines cₜ with its state → next output word
```

At every decoder timestep the decoder state changes. This changes the scores, the weights and the context vector [Attention PDF p. 2].

**Next step example** [Attention PDF p. 2]: with s₂ = [0.2, 0.9] the scores become e₂ = [0.2, 1.0, 1.55], so the weights and c₂ differ from c₁. (Verified: α = [0.141, 0.314, 0.545], c₂ = [0.843, 1.131].)

**Alignment matrix.** Plot the weights for the whole translation as a grid: rows = output words, columns = input words. For languages with the same word order the bright cells lie near the diagonal. For different word order (Hindi is subject-object-verb, English is subject-verb-object) the bright cells jump off the diagonal, for example the English verb aligns with the Hindi verb at the end of the sentence (Sample Paper B7b). These alignments are **soft**, learned only from the translation loss, and need not match human alignments (Contest 2 Q5).

**Attention as explanation — caution** (Contest 2 Q10): a large weight on one word does not prove that word caused the prediction. In a bidirectional encoder each state already mixes neighbouring words, so causal claims need interventions such as removing the word and checking the output.

## Worked examples

### Example 1 — The instructor's complete numerical example: "I love cats" [Attention PDF pp. 1–2]

**Given.** Encoder states h₁ = [1, 0], h₂ = [0.5, 1], h₃ = [1, 1.5]. Decoder state s = [0.8, 0.6]. Luong dot scoring.

**Step 1 — Alignment scores** eᵢ = sᵀhᵢ:

| i | hᵢ | s · hᵢ | eᵢ |
|---|---|---|---|
| 1 | [1, 0] | 0.8·1 + 0.6·0 | 0.8 |
| 2 | [0.5, 1] | 0.4 + 0.6 | 1.0 |
| 3 | [1, 1.5] | 0.8 + 0.9 | 1.7 |

**Step 2 — Softmax:**

```text
exp(0.8) ≈ 2.2255   exp(1.0) ≈ 2.7183   exp(1.7) ≈ 5.4739
Total ≈ 10.4177
α₁ ≈ 0.214   α₂ ≈ 0.261   α₃ ≈ 0.525
```

**Step 3 — Context vector** c = Σ αᵢhᵢ:

```text
First dimension:  (0.214)(1) + (0.261)(0.5) + (0.525)(1)   = 0.8695
Second dimension: (0.214)(0) + (0.261)(1)   + (0.525)(1.5) = 1.0485
c = [0.8695, 1.0485]
```

**Matrix check:** α (1 × 3) times H (3 × 2) gives a 1 × 2 vector, the same [0.8695, 1.0485].

(With unrounded weights the second entry is 1.0491; the lecture's 1.0485 comes from using the 3-decimal weights. Either is accepted if the working is shown.)

### Example 2 — Sample Paper Section B Q7(a): scores (0, 2, 2)

**Given.** Scores e = (0, 2, 2); encoder states h₁ = (4, 0), h₂ = (2, 2), h₃ = (0, 6); e⁰ = 1, e² = 7.39.

```text
Sum = 1 + 7.39 + 7.39 = 15.78
α₁ = 1/15.78    = 0.063
α₂ = 7.39/15.78 = 0.468
α₃ = 7.39/15.78 = 0.468
c  = 0.063(4, 0) + 0.468(2, 2) + 0.468(0, 6)
   = (0.253 + 0.937 + 0,  0 + 0.937 + 2.810)
   = (1.190, 3.747)
```

Equal scores always get equal weights (α₂ = α₃).

### Example 3 — Worksheet Q4: Luong dot, gradient and scaling [Worksheet Section B Q4]

**Given.** s = [2, 1]; h₁ = [1, 0], h₂ = [0, 1], h₃ = [1, 1].

```text
(a) e = [2, 1, 3]
    exp: 7.389, 2.718, 20.086;  sum = 30.193
    a  = [0.245, 0.090, 0.665]
(b) c  = 0.245[1, 0] + 0.090[0, 1] + 0.665[1, 1] = [0.910, 0.755]
```

**(c) Prove ∂c/∂eₖ = aₖ(hₖ − c).** Softmax derivative: ∂aᵢ/∂eₖ = aᵢ(δᵢₖ − aₖ), where δᵢₖ = 1 if i = k, else 0. So

```text
∂c/∂eₖ = Σᵢ (∂aᵢ/∂eₖ) hᵢ = Σᵢ aᵢ(δᵢₖ − aₖ) hᵢ = aₖhₖ − aₖ Σᵢ aᵢhᵢ = aₖ(hₖ − c)
```

**(d)** ∂c/∂e₃ = 0.665([1, 1] − [0.910, 0.755]) = 0.665[0.090, 0.245] = [0.060, 0.163]. Raising e₃ pulls c towards h₃.

**(e)** e/2 → [0.307, 0.186, 0.507] (flatter); 3e → [0.047, 0.002, 0.950] (almost one-hot). Large score magnitudes concentrate the softmax, and the non-dominant positions then get almost no gradient.

**(g)** For dₖ = 64, std of q·k = √64 = 8; after dividing by √dₖ it is 1. With T = 25 encoder states of size 128, attention can reach 25 × 128 = 3,200 numbers, versus 128 in one fixed context vector (25 times more).

### Example 4 — Bahdanau vs Luong parameter counts (new example, verified)

Decoder and encoder states both of size 256, attention size 256.

| Scoring | Parameters |
|---|---|
| Luong dot | 0 |
| Luong general (W: 256 × 256) | 65,536 |
| Bahdanau (Wₛ 256 × 256, Wₕ 256 × 256, v 256) | 65,536 + 65,536 + 256 = 131,328 |

## How it is asked

- **1-mark numerical MCQs** (Sample Paper Section A): context vector from given weights and states (Q12); Luong general score sᵀWh (Q13); Bahdanau parameter count with the trap of forgetting v (Q14).
- **Long question** (Sample Paper Section B Q7): compute weights from given scores using given exponentials, compute the context vector, describe the alignment matrix for languages with different word order, compare additive vs multiplicative attention, and give one drawback for long inputs.
- **Worksheet Section B (Q4–Q6):** Luong dot scores → weights → context → ∂c/∂eₖ → effect of dividing/multiplying scores → Var(q·k) = dₖ → counting floats accessible through attention vs one context vector.
- **Conceptual 3-markers** (Contest 2 Q5, Q10): attention alignments are soft and learned only from the translation loss; a large weight is not proof of causation.
- **Mid-term Q18 (4 marks):** which change leaves attention weights unchanged (adding the same vector to every key).
- **Lecture practice list** [Attention PDF p. 2]: softmax of [0, 1, 2]; context from h₁ = [1, 2], h₂ = [3, 4], h₃ = [5, 6] with weights [0.2, 0.3, 0.5]; Luong dot scores and weights for s = [1, 2], h₁ = [1, 0], h₂ = [0, 1]; why a larger score gives a larger weight; why the context changes with the decoder state; compare Bahdanau and Luong.

## Exam recipe

**Recipe A — attention numerical (Luong dot).**
1. Write the given s and every hᵢ.
2. Scores: eᵢ = s · hᵢ, one line per i, showing the products.
3. Exponentials: write each exp(eᵢ) and the sum.
4. Weights: αᵢ = exp(eᵢ)/sum, to 3 decimals; check Σα = 1.
5. Context: c = Σ αᵢhᵢ, one line per dimension.
6. Box the answer with its shape (1 × d).

**Recipe B — other scores.**
- general: compute W h first, then s · (W h).
- concat: stack [s ; h], multiply by W, apply tanh to each entry, dot with v.
- Bahdanau: Wₛs + Wₕh, tanh each entry, dot with v. Use sₜ₋₁.

**Recipe C — Bahdanau parameter count.** a·dₛ + a·dₕ + a (add a bias of size a only if the question says so).

**Recipe D — compare Bahdanau and Luong.** Name, formula, which decoder state, parameters/speed, same softmax + weighted sum afterwards.

## Traps

- **Forgetting v** in Bahdanau parameter counts (98,304 instead of 98,432). Fix: list Wₛ, Wₕ and v separately.
- **Using the dot score in a "general" question** (5 instead of 7). Fix: compute Wh first.
- **Taking a weighted sum of the scores instead of the vectors.** Fix: c is built from the hᵢ (values), not from the eᵢ.
- **Weights that do not sum to 1** because of rounding or a missing term. Fix: always check Σα ≈ 1.
- **Saying attention picks one word.** Fix: it is a soft weighted mix; even α = 0.80 leaves 0.20 for the others.
- **Mixing up sₜ₋₁ and sₜ.** Fix: Bahdanau uses the previous state, Luong the current one.
- **Thinking softmax needs scaling to sum to 1.** Fix: softmax always sums to 1; scaling only changes how peaked it is.
- **Treating a heatmap as proof of causation.** Fix: say an intervention (remove or replace the word) is needed.

## Practice

1. Compute the softmax of the scores [0, 1, 2]. [Attention PDF p. 2]

<details><summary>Answer</summary>

exp(0) = 1, exp(1) = 2.718, exp(2) = 7.389; sum = 11.107. Weights = [0.090, 0.245, 0.665]. They match the weights for [1, 2, 3] because softmax is shift-invariant.

</details>

2. Given s = [1, 2], h₁ = [1, 0], h₂ = [0, 1], compute Luong dot scores, the weights and the context vector. [Attention PDF p. 2]

<details><summary>Answer</summary>

e₁ = 1·1 + 2·0 = 1, e₂ = 1·0 + 2·1 = 2. exp: 2.718, 7.389; sum = 10.107. α = [0.269, 0.731]. c = 0.269[1, 0] + 0.731[0, 1] = [0.269, 0.731].

</details>

3. Attention weights (0.5, 0.3, 0.2) are applied to h₁ = (2, 0), h₂ = (0, 5), h₃ = (10, 10). Find the context vector. (adapted from Sample Paper Section A Q12)

<details><summary>Answer</summary>

c = 0.5(2, 0) + 0.3(0, 5) + 0.2(10, 10) = (1 + 0 + 2, 0 + 1.5 + 2) = **(3, 3.5)**.

</details>

4. A Bahdanau attention layer has decoder state size 512, encoder state size 1024 (a bidirectional encoder of 512 per direction) and attention size 256. Count the parameters of Wₛ, Wₕ and v. (new example)

<details><summary>Answer</summary>

Wₛ: 256 × 512 = 131,072. Wₕ: 256 × 1024 = 262,144. v: 256. Total = **393,472**.

</details>

5. Explain why the context vector changes when the decoder state changes, and compare Bahdanau with Luong attention in a table. [Attention PDF p. 2]

<details><summary>Answer</summary>

The scores are computed from the decoder state and each encoder state. A new decoder state gives new scores, so softmax gives new weights, and the weighted sum of the same encoder states gives a new context. Table: Bahdanau = additive, vᵀtanh(Wₛsₜ₋₁ + Wₕh), previous state, more parameters, slower; Luong = multiplicative, sᵀh or sᵀWh, current state, fewer or no parameters, faster; both then use softmax and a weighted sum.

</details>

6. Encoder states h₁ = (4, 0), h₂ = (2, 2), h₃ = (0, 6) have scores (0, 2, 2). Using e² = 7.39, find the weights and context, and state one drawback of attention for very long inputs. (Sample Paper Section B Q7)

<details><summary>Answer</summary>

α = (0.063, 0.468, 0.468); c = (1.190, 3.747). Drawback: every output step scores every input position, so the cost grows with input length (quadratic over a whole sequence), and the weights can spread thinly over many positions.

</details>

## One-day revision

- **Problem:** the plain encoder–decoder squeezes the whole input into one fixed vector c → information bottleneck; long sentences lose information; the same c for every output word.
- **Idea:** keep all encoder states h₁ … hₜ; at each decoder step compute scores → softmax → weights → context cₜ = Σ αᵢhᵢ. Recomputed at every step.
- **Q, K, V:** query = what I look for (decoder state); key = what each position offers for matching (encoder state); value = what is taken (encoder state). Attention(Q, K, V) = softmax(QKᵀ/√dₖ)V.
- **Self-attention vs encoder–decoder attention:** Q, K, V all from one sequence vs Q from the decoder and K, V from the encoder.
- **Softmax:** αᵢ = exp(eᵢ)/Σ exp(eⱼ). [1, 2, 3] → [0.090, 0.245, 0.665]. Positive, sums to 1, keeps order, shift-invariant, sharper when scores are scaled up.
- **Instructor's example:** s = [0.8, 0.6]; h = [1, 0], [0.5, 1], [1, 1.5] → e = [0.8, 1.0, 1.7] → α = [0.214, 0.261, 0.525] → c = [0.8695, 1.0485].
- **Matrix form:** c = αH, (1 × T)(T × d) = 1 × d.
- **Scores:** dot sᵀh; general sᵀWh; concat vᵀtanh(W[s ; h]); Bahdanau vᵀtanh(Wₛsₜ₋₁ + Wₕh).
- **Bahdanau parameters:** a·dₛ + a·dₕ + a. (256, 512, 128) → 98,432.
- **Luong general example:** s = (1, 2), W = diag(1, 2), h = (3, 1) → Wh = (3, 2) → 7.
- **Bahdanau vs Luong:** additive vs multiplicative; sₜ₋₁ vs sₜ; neural network vs matrix product; slower vs faster.
- **Gradient:** ∂c/∂eₖ = aₖ(hₖ − c).
- **Cautions:** alignments are soft and learned without labels; weights are not explanations; cost grows with input length.

## Two-hour revision

- Bottleneck: one fixed vector for the whole input → attention keeps all encoder states.
- Pipeline: scores → softmax → weights → weighted sum → context, at every decoder step.
- Softmax by hand: exponentials, sum, divide, check Σ = 1. [1, 2, 3] → [0.090, 0.245, 0.665].
- Context: c = Σ αᵢhᵢ, one line per dimension. Sample: (0.5, 0.3, 0.2) on (2, 0), (0, 5), (10, 10) → (3, 3.5).
- Luong dot sᵀh, general sᵀWh (compute Wh first), concat vᵀtanh(W[s ; h]).
- Bahdanau vᵀtanh(Wₛsₜ₋₁ + Wₕh); parameters a·dₛ + a·dₕ + a.
- Comparison table: additive vs multiplicative, sₜ₋₁ vs sₜ, parameters, speed.
- Traps: forgetting v; using dot instead of general; averaging scores instead of vectors.

## Thirty-minute revision

- Old seq2seq = one fixed vector = bottleneck. Attention = look at all encoder states every step.
- αᵢ = exp(eᵢ)/Σ exp(eⱼ); c = Σ αᵢhᵢ.
- [1, 2, 3] → [0.090, 0.245, 0.665]. Same for [0, 1, 2] (shift-invariant).
- Dot sᵀh · general sᵀWh · concat vᵀtanh(W[s ; h]).
- Bahdanau vᵀtanh(Wₛsₜ₋₁ + Wₕh): params a·dₛ + a·dₕ + a (do not forget v).
- Bahdanau = additive, previous state; Luong = multiplicative, current state.
- Q = what I want, K = what I offer, V = what I give.
- Weights are soft, sum to 1, and are not proof of causation.
