# Past papers, solved

Every question from the instructor's two practice documents and the two
captured portal assessments, with a model answer laid out the way a marker
expects. The sources are private and are not deployed:

- `sources/nlp/raw/NLP_Practice_Sample_Paper (1).pdf` (11 pages): Section A,
  42 MCQs; Section B, 18 long "theory" questions with numerical parts.
- `sources/nlp/raw/NLP_Practice_Worksheet (2).pdf` (9 pages): 12 multi-part
  problems on positional encoding, Luong attention, NER metrics and BERT
  masking.
- `sources/nlp/portal/mid-term.md`: the portal Mid Term Examination Quiz
  (25 MCQs, 94 marks, 14 Oct 2026).
- `sources/nlp/portal/c2-contest2.md`: the portal Contest 2 (10 MCQs,
  9 Oct 2026).

Block numbers follow `subjects/nlp/subject.js`: 01 preprocessing,
02 word embeddings, 03 RNN/LSTM, 04 attention, 05 Transformer, 06 BERT,
07 GPT, 08 fine-tuning, 09 alignment, 10 semantic search, 11 RAG,
12 LLM evaluation.

How the answers were checked: every number below was recomputed with
throwaway Python scripts (regex output, TF-IDF, bigram and add-one
probabilities, cosine, RNN and BPTT values, LSTM and Transformer parameter
counts, softmax and attention outputs, KV-cache and score memory, top-k and
top-p, LoRA counts, IVF counts, chunk counts, ROUGE, every confusion-matrix
metric and every MLM count). The attention Jacobians in the worksheet were
also checked against finite differences.

The sample paper prints **no marks** for any question; it says only "Attempt
Section A first, then Section B" and, for Section B, "Show all steps in
numerical parts. Calculators may be used; values of exponentials are given
where needed." Treat it as evidence of format and depth, not of weights.

## Summary

| Paper | Questions | Blocks | Marks | Format |
| --- | --- | --- | --- | --- |
| Practice Sample Paper, Section A | Q1–Q42 | 01 ×4, 02 ×4, 03 ×3, 04 ×3, 05 ×5, 06 ×3, 07 ×4, 08 ×3, 09 ×3, 10 ×3, 11 ×4, 12 ×3 | not printed | MCQ: code output, one-line numericals, assertion–reason, concept |
| Practice Sample Paper, Section B | Q1–Q18 | 01 ×2, 02 ×2, 03 ×2, 04, 05 ×3, 06, 07, 08, 09, 10, 11, 12 ×2 | not printed | Long answer: scenario + numerical (a)(b) + explain/compare (c)(d) |
| Practice Worksheet | Q1–Q12 | 05/04 (Q1–Q3), 04 (Q4–Q6), 06/01 (Q7–Q9), mixed (Q10–Q12) | not printed | Multi-part numericals with short proofs |
| Portal Mid-Term (Oct) | Q1–Q25 | 01, 02, 03, 05, 06 | 94 (Q1–Q10 ×2, Q11–Q18 ×4, Q19–Q25 ×6) | MCQ: statements I/II/III, assertion–reason, numericals, scenarios |
| Portal Contest 2 (Oct) | Q1–Q10 | 03, 04, 05 | 48 shown (printed per question: 1, 1, 2, 2, then 3 ×6) | MCQ: concept and three attention/LSTM calculations |

Learner's recorded result: mid-term 58/94. The nine questions marked wrong
on the portal are Q1, Q3, Q8, Q16, Q17, Q18, Q20, Q22 and Q24 (36 marks);
the right answer and the reason are given at each. Contest 2 was not
attempted.

---

## Practice Sample Paper (60 questions)

Source: `sources/nlp/raw/NLP_Practice_Sample_Paper (1).pdf`. Section A is
pp. 1–8, Section B pp. 9–11. "For practice only. Attempt Section A first,
then Section B." Each MCQ has exactly one correct answer.

### Section A, Q1 — Regex word tokens · block 01

> What is the output of the following code?
>
>     import re
>     s = "Dr. Rao's NLP-101 course costs $250!"
>     print(re.findall(r"\w+", s))
>
> - (A) ['Dr', 'Rao', 's', 'NLP-101', 'course', 'costs', '$250']
> - (B) ['Dr', 'Rao', 's', 'NLP', '101', 'course', 'costs', '250']
> - (C) ['Dr', "Rao's", 'NLP', '101', 'course', 'costs', '250']
> - (D) ['Dr.', "Rao's", 'NLP-101', 'course', 'costs', '$250!']

<details><summary>Model answer</summary>

**(B).** `\w` matches only letters, digits and underscore, and `\w+` returns
each maximal run of them. Every other character (`.`, `'`, `-`, `$`, `!`,
space) ends a run and is dropped. So `Rao's` → `Rao`, `s`; `NLP-101` → `NLP`,
`101`; `$250!` → `250`. (A) and (D) keep `-`, `$` or `.`; (C) keeps the
apostrophe. Verified by running the code.

</details>

### Section A, Q2 — TF-IDF weight · block 01

> A term occurs 3 times in a document. The corpus has 64 documents and the
> term appears in 4 of them. Taking TF as the raw count and IDF = log2(N / df),
> the TF-IDF weight of the term is:
>
> - (A) 12
> - (B) 3
> - (C) 48
> - (D) 6

<details><summary>Model answer</summary>

**(A) 12.** IDF = log2(64 / 4) = log2 16 = 4. TF-IDF = TF × IDF = 3 × 4 = 12.
(B) is TF alone; (C) uses N/df = 16 without the log (3 × 16); (D) would need
log2 4 = 2.

</details>

### Section A, Q3 — Bigram probability · block 01

> A bigram model uses maximum-likelihood estimates from these counts:
> C(I) = 100, C(I want) = 20, C(want) = 50, C(want to) = 15. The value of
> P(want | I) × P(to | want) is:
>
> - (A) 0.006
> - (B) 0.5
> - (C) 0.06
> - (D) 0.35

<details><summary>Model answer</summary>

**(C) 0.06.** MLE bigram: P(w2 | w1) = C(w1 w2) / C(w1).
P(want | I) = 20/100 = 0.2; P(to | want) = 15/50 = 0.3; product = 0.06.
(B) adds the two probabilities (0.2 + 0.3 = 0.5); (D) is (20 + 15)/100;
(A) slips a decimal place.

</details>

### Section A, Q4 — WordPiece pieces · block 01

> A tokenizer splits "unhappiness" into [un, ##happi, ##ness]. This output is
> most consistent with:
>
> - (A) Character-level tokenization
> - (B) WordPiece subword tokenization, where ## marks a continuation piece
> - (C) Whitespace word tokenization
> - (D) Sentence tokenization

<details><summary>Model answer</summary>

**(B).** The `##` prefix is WordPiece's (BERT's) marker for a piece that
continues the previous one inside the same word. Characters would give one
letter per token (A); whitespace or sentence tokenization would leave
"unhappiness" whole (C, D).

</details>

### Section A, Q5 — Word2Vec parameter count · block 02

> Word2Vec has a vocabulary of 20,000 words and embedding size 100, with an
> input matrix W (V × d) and an output matrix W′ (d × V). Ignoring biases,
> the number of trainable parameters is:
>
> - (A) 2,000,000
> - (B) 20,100
> - (C) 4,000,000
> - (D) 400,000

<details><summary>Model answer</summary>

**(C) 4,000,000.** W has V × d = 20,000 × 100 = 2,000,000 entries and W′ has
d × V = 2,000,000 more, so 2Vd = 4,000,000. (A) counts only one matrix;
(B) adds V + d.

</details>

### Section A, Q6 — Negative sampling updates · block 02

> In skip-gram with negative sampling, each positive (centre, context) pair is
> trained with k = 5 negative samples. How many output word vectors are
> updated for this pair?
>
> - (A) All V vectors of the vocabulary
> - (B) 5
> - (C) 6
> - (D) 1

<details><summary>Model answer</summary>

**(C) 6.** Negative sampling replaces the full softmax by k + 1 binary
(sigmoid) decisions: the one true context word plus k = 5 sampled "noise"
words. Only those 6 output vectors (and the one centre input vector) get a
gradient. (A) is the full softmax that negative sampling avoids; (B) forgets
the positive word.

</details>

### Section A, Q7 — GloVe weighting function · block 02

> Assertion (A): GloVe's training loss applies a weighting function to each
> co-occurrence count.
> Reason (R): Very frequent co-occurrences (for example with "the") should not
> dominate training, and very rare ones are noisy.
>
> - (A) Both A and R are true, and R is the correct explanation of A.
> - (B) Both A and R are true, but R is not the correct explanation of A.
> - (C) A is true, but R is false.
> - (D) A is false, but R is true.

<details><summary>Model answer</summary>

**(A).** GloVe minimises Σ f(Xij)(wiᵀw̃j + bi + b̃j − log Xij)². The weight
f(x) = (x / x_max)^α for x < x_max (α = 0.75) and 1 above it: it is small for
rare, noisy pairs and capped so that very frequent pairs cannot dominate.
That purpose is exactly R, so R explains A.

</details>

### Section A, Q8 — ELMo · block 02

> Which statement about ELMo is correct?
>
> - (A) It gives each word a vector computed from the whole sentence using a
>   bidirectional LSTM language model
> - (B) It assigns one fixed vector to each word type, like GloVe
> - (C) It uses a Transformer encoder trained with masked language modelling
> - (D) It is trained by factorising a global co-occurrence matrix

<details><summary>Model answer</summary>

**(A).** ELMo runs a forward and a backward LSTM language model over the
sentence, so the vector of a word depends on its context. (B) describes
static embeddings; (C) describes BERT; (D) describes GloVe.

</details>

### Section A, Q9 — Linear RNN forward pass · block 03

> A linear RNN follows h_t = 0.5·h_(t−1) + x_t with h_0 = 0. For the inputs
> 2, 4, 2 the value of h_3 is:
>
> - (A) 8
> - (B) 4.5
> - (C) 5
> - (D) 2.5

<details><summary>Model answer</summary>

**(B) 4.5.** h1 = 0.5·0 + 2 = 2; h2 = 0.5·2 + 4 = 5; h3 = 0.5·5 + 2 = 4.5.
(C) stops at h2; (A) sums the inputs without the 0.5 decay.

</details>

### Section A, Q10 — Gradient clipping by norm · block 03

> A gradient vector g = (12, 16) is clipped by norm with threshold 5. The
> clipped gradient is:
>
> - (A) (12, 16)
> - (B) (5, 5)
> - (C) (3, 4)
> - (D) (0.6, 0.8)

<details><summary>Model answer</summary>

**(C) (3, 4).** ‖g‖ = √(144 + 256) = √400 = 20 > 5, so g ← g × 5/20 =
(3, 4). The direction is kept and the norm becomes 5. (B) clips each
component separately (clip by value) and changes the direction; (D) is the
unit vector (norm 1).

</details>

### Section A, Q11 — LSTM parameter count · block 03

> An LSTM layer has input size 10 and hidden size 20. Counting the four sets
> of weights and biases, the number of trainable parameters is:
>
> - (A) 2,400
> - (B) 1,240
> - (C) 2,480
> - (D) 620

<details><summary>Model answer</summary>

**(C) 2,480.** Each of the 4 gates (forget, input, candidate, output) has
W (h × x), U (h × h) and a bias (h):
4 × (h·x + h·h + h) = 4 × (20·10 + 20·20 + 20) = 4 × 620 = 2,480.
(A) drops the biases (4 × 600); (D) is one gate only.

</details>

### Section A, Q12 — Context vector · block 04

> Attention weights (0.5, 0.3, 0.2) are applied to encoder states h1 = (2, 0),
> h2 = (0, 5) and h3 = (10, 10). The context vector is:
>
> - (A) (12, 15)
> - (B) (4, 5)
> - (C) (2, 5)
> - (D) (3, 3.5)

<details><summary>Model answer</summary>

**(D) (3, 3.5).** c = Σ αi hi = 0.5(2, 0) + 0.3(0, 5) + 0.2(10, 10)
= (1, 0) + (0, 1.5) + (2, 2) = (3, 3.5). (A) is the unweighted sum; (B) the
unweighted mean.

</details>

### Section A, Q13 — Luong general score · block 04

> In Luong "general" attention, score = sᵀ W h. For s = (1, 2), h = (3, 1)
> and W = [[1, 0], [0, 2]], the score is:
>
> - (A) 14
> - (B) 7
> - (C) 5
> - (D) 10

<details><summary>Model answer</summary>

**(B) 7.** W h = (1·3 + 0·1, 0·3 + 2·1) = (3, 2); sᵀ(Wh) = 1·3 + 2·2 = 7.
(C) is the plain dot product s·h = 3 + 2 (it ignores W).

</details>

### Section A, Q14 — Bahdanau parameter count · block 04

> In Bahdanau attention the score is vᵀ tanh(W₁s + W₂h) with s of size 256,
> encoder state h of size 512, and attention size 128 (v has 128 entries).
> The number of parameters in W₁, W₂ and v is:
>
> - (A) 98,304
> - (B) 32,896
> - (C) 196,864
> - (D) 98,432

<details><summary>Model answer</summary>

**(D) 98,432.** W₁ is 128 × 256 = 32,768; W₂ is 128 × 512 = 65,536; v has
128. Total 98,432. (A) forgets v; (B) is W₁ + v only.

</details>

### Section A, Q15 — Softmax of scaled scores in code · block 05

> What does the following code print?
>
>     import numpy as np
>     Q = K = np.eye(2)
>     S = Q @ K.T / np.sqrt(2)
>     W = np.exp(S) / np.exp(S).sum(axis=1, keepdims=True)
>     print(np.round(W, 2))
>
> - (A) [[1. 0.] [0. 1.]]
> - (B) [[0.67 0.33] [0.33 0.67]]
> - (C) [[0.73 0.27] [0.27 0.73]]
> - (D) [[0.5 0.5] [0.5 0.5]]

<details><summary>Model answer</summary>

**(B).** QKᵀ = I, so S = [[0.7071, 0], [0, 0.7071]]. Row 1:
e^0.7071 = 2.028, e^0 = 1, so 2.028 / 3.028 = 0.67 and 0.33. (C) forgets the
√2 (softmax of (1, 0) gives 0.73, 0.27); (A) confuses the scores with the
weights.

</details>

### Section A, Q16 — Feed-forward parameter count · block 05

> A Transformer feed-forward block uses d_model = 512 and d_ff = 2048, with
> biases in both linear layers. The number of trainable parameters is:
>
> - (A) 1,048,576
> - (B) 2,099,712
> - (C) 2,097,152
> - (D) 1,050,624

<details><summary>Model answer</summary>

**(B) 2,099,712.** Layer 1: 512 × 2048 + 2048 = 1,050,624. Layer 2:
2048 × 512 + 512 = 1,049,088. Sum 2,099,712. (C) drops both biases; (D) is
the first layer only.

</details>

### Section A, Q17 — Self-attention versus RNN cost · block 05

> For a sequence of n = 100 tokens and model size d = 512, self-attention
> costs about n²d operations per layer and a recurrent layer about nd². Which
> is cheaper?
>
> - (A) Self-attention, about 5 times cheaper
> - (B) Both cost the same
> - (C) Self-attention, about 100 times cheaper
> - (D) The RNN, about 5 times cheaper

<details><summary>Model answer</summary>

**(A).** n²d = 10,000 × 512 = 5,120,000; nd² = 100 × 262,144 = 26,214,400.
Ratio nd² / n²d = d / n = 512 / 100 = 5.12. Self-attention is cheaper
whenever n < d; it loses only for long sequences (n > d).

</details>

### Section A, Q18 — RoPE · block 05

> Why is Rotary Positional Embedding (RoPE) attractive for long contexts?
>
> - (A) It stores keys and values of past tokens to avoid recomputation
> - (B) It removes the need for any positional information
> - (C) It rotates queries and keys by position-dependent angles, so the
>   attention score depends on relative position
> - (D) It adds a learned vector to every token embedding, limited to the
>   training length

<details><summary>Model answer</summary>

**(C).** RoPE rotates each 2-D pair of q and k by angle m·θ at position m.
The dot product of two rotated vectors depends only on the angle difference
(m − n)·θ, i.e. on the relative distance. (A) is the KV cache; (D) is learned
absolute position embeddings; (B) is false, RoPE *is* position information.

</details>

### Section A, Q19 — KV-cache size · block 05

> A decoder has 32 layers, 32 heads, head dimension 128, and stores keys and
> values in 16-bit (2-byte) format. The KV cache for one sequence of 2,048
> tokens is approximately:
>
> - (A) 0.5 GB
> - (B) 4 GB
> - (C) 2 GB
> - (D) 1 GB

<details><summary>Model answer</summary>

**(D) 1 GB.** KV cache = 2 (K and V) × layers × heads × head dim × tokens ×
bytes = 2 × 32 × 32 × 128 × 2,048 × 2 = 1,073,741,824 bytes = 1 GiB ≈ 1 GB.
(A) forgets the factor 2 for K and V; (C) double-counts it.

</details>

### Section A, Q20 — BERT token-embedding table · block 06

> A BERT-style model has a vocabulary of 30,000 WordPiece tokens and hidden
> size 768. The token-embedding table has:
>
> - (A) 768,000 parameters
> - (B) 230,400 parameters
> - (C) 2,304,000 parameters
> - (D) 23,040,000 parameters

<details><summary>Model answer</summary>

**(D) 23,040,000.** One row of 768 numbers per token: 30,000 × 768 =
23,040,000. (C) is ten times too small (3,000 × 768).

</details>

### Section A, Q21 — BERT for NER · block 06

> How does a BERT model fine-tuned for Named Entity Recognition produce its
> output?
>
> - (A) The final hidden state of every token is passed through a
>   classification layer that predicts the token's tag
> - (B) A decoder generates the tags left to right using a causal mask
> - (C) Only the [CLS] hidden state is used to output one label for the
>   sentence
> - (D) The model predicts whether sentence B follows sentence A

<details><summary>Model answer</summary>

**(A).** NER is token classification: each token's final vector goes through
a shared linear layer + softmax over the tags (B-PER, I-ORG, O, ...). (C) is
sentence classification; (D) is NSP pre-training; BERT has no decoder (B).

</details>

### Section A, Q22 — MLM uses right context · block 06

> Assertion (A): During MLM pre-training, BERT can use words to the right of a
> masked token to predict it.
> Reason (R): BERT's self-attention is bidirectional and is not restricted by
> a causal mask.
>
> - (A) Both A and R are true, and R is the correct explanation of A.
> - (B) Both A and R are true, but R is not the correct explanation of A.
> - (C) A is true, but R is false.
> - (D) A is false, but R is true.

<details><summary>Model answer</summary>

**(A).** Every token attends to every other token (no causal mask), so the
masked position sees both left and right words. That is why A holds.

</details>

### Section A, Q23 — Perplexity from loss · block 07

> A language model has an average cross-entropy loss of 0.693 nats per token
> on a test set. Its perplexity is approximately:
>
> - (A) 0.693
> - (B) 4
> - (C) 1.386
> - (D) 2

<details><summary>Model answer</summary>

**(D) 2.** Perplexity = e^(loss in nats) = e^0.693 ≈ 2.000 (0.693 = ln 2).
It means the model is as unsure as a fair choice between 2 tokens. (C) is
2 × 0.693; (B) is 2².

</details>

### Section A, Q24 — Top-k renormalisation in code · block 07

> What does the following code print?
>
>     import numpy as np
>     p = np.array([0.4, 0.3, 0.2, 0.1])
>     k = 2
>     top = np.argsort(p)[::-1][:k]
>     q = np.zeros_like(p)
>     q[top] = p[top]
>     q = q / q.sum()
>     print(np.round(q, 3))
>
> - (A) [0.4 0.3 0.2 0.1]
> - (B) [0.571 0.429 0. 0.]
> - (C) [0.4 0.3 0. 0.]
> - (D) [0.5 0.5 0. 0.]

<details><summary>Model answer</summary>

**(B).** Top-2 keeps indices 0 and 1 (0.4 and 0.3), zeros the rest, then
renormalises: 0.4 / 0.7 = 0.571, 0.3 / 0.7 = 0.429. (C) forgets the
renormalisation line; (D) makes the kept tokens equal.

</details>

### Section A, Q25 — Temperature · block 07

> Which statement about the sampling temperature T is correct?
>
> - (A) As T → 0 sampling approaches greedy decoding; as T → ∞ the
>   distribution approaches uniform
> - (B) As T → 0 the distribution becomes uniform; as T → ∞ it approaches
>   greedy decoding
> - (C) T > 1 makes the distribution sharper than T = 1
> - (D) T changes only the training loss, not the sampling distribution

<details><summary>Model answer</summary>

**(A).** p_i = softmax(z_i / T). Small T stretches the gaps between logits,
so the top token takes almost all the mass (greedy); large T shrinks them
towards 0, so all tokens become equally likely. (B) reverses this; T > 1
flattens, not sharpens (C); T is applied at sampling time (D).

</details>

### Section A, Q26 — In-context learning · block 07

> GPT-3 showed that a large pre-trained model can perform a new task from a
> few examples written in the prompt, with no gradient updates. This ability
> is called:
>
> - (A) In-context (few-shot) learning
> - (B) Reward modelling
> - (C) Parameter-efficient fine-tuning with LoRA
> - (D) Next sentence prediction

<details><summary>Model answer</summary>

**(A).** The examples live only in the context window; no weights change.
LoRA (C) and reward modelling (B) both train weights; NSP (D) is a BERT
pre-training task.

</details>

### Section A, Q27 — LoRA scaling · block 08

> LoRA adds ΔW = (α / r)·B·A with α = 16 and r = 4. If an entry of B·A is
> 0.03, its contribution to the weight is:
>
> - (A) 0.48
> - (B) 0.12
> - (C) 0.0075
> - (D) 0.03

<details><summary>Model answer</summary>

**(B) 0.12.** α / r = 16 / 4 = 4, and 4 × 0.03 = 0.12. (A) multiplies by α
only (16 × 0.03); (C) divides by r only; (D) ignores the scale.

</details>

### Section A, Q28 — 4-bit quantization level · block 08

> Weights in [−1, 1] are quantized to 4 bits using 16 equally spaced levels
> (including −1 and 1). The weight 0.5 is stored as the nearest level, which
> is approximately:
>
> - (A) 0.600
> - (B) 0.467
> - (C) 0.333
> - (D) 0.500

<details><summary>Model answer</summary>

**(B) 0.467.** 16 levels from −1 to 1 have 15 gaps of 2/15 = 0.1333. The
levels near 0.5 are −1 + 11 × 0.1333 = 0.4667 and −1 + 12 × 0.1333 = 0.6.
|0.5 − 0.4667| = 0.033 < |0.6 − 0.5| = 0.1, so 0.467. (D) is not a level,
because 16 levels (an even number) do not include 0 or 0.5. The rounding
error 0.033 is the quantization error.

</details>

### Section A, Q29 — Instruction tuning · block 08

> A pre-trained model keeps continuing text but does not follow instructions
> such as "Summarise this paragraph". Which step is most appropriate?
>
> - (A) Instruction tuning on (instruction, response) pairs
> - (B) Increase the sampling temperature
> - (C) Quantize the model to 4 bits
> - (D) Continue pre-training on more raw web text

<details><summary>Model answer</summary>

**(A).** A base model only learned next-token prediction on raw text, so it
continues text. Supervised fine-tuning on instruction–response pairs teaches
it to answer. Temperature (B) and quantization (C) do not teach behaviour;
more raw text (D) reinforces continuation.

</details>

### Section A, Q30 — Bradley–Terry probability · block 09

> A reward model gives scores 2.0 (chosen) and 0.5 (rejected). With the
> Bradley–Terry model, the probability that the chosen response is preferred,
> σ(2.0 − 0.5), is approximately:
>
> - (A) 0.82
> - (B) 0.95
> - (C) 0.50
> - (D) 0.60

<details><summary>Model answer</summary>

**(A) 0.82.** σ(1.5) = 1 / (1 + e^−1.5) = 1 / (1 + 0.2231) = 0.8176.
(C) would need equal rewards.

</details>

### Section A, Q31 — KL coefficient β · block 09

> In RLHF, the KL penalty coefficient β is increased from 0.01 to 1.0. The
> expected effect is:
>
> - (A) The reward model is retrained with more preference data
> - (B) The reference model is updated at every step
> - (C) The policy stays closer to the reference model, with less reward
>   improvement and less drift
> - (D) The policy ignores the reference model and maximises reward freely

<details><summary>Model answer</summary>

**(C).** The PPO objective is reward − β·KL(π ‖ π_ref). A larger β makes
moving away from the reference (SFT) model more expensive, so the policy
drifts less and gains less reward (but is also harder to reward-hack). (D) is
β → 0. β does not touch the reward model (A) or the frozen reference (B).

</details>

### Section A, Q32 — What DPO needs · block 09

> What does DPO need for training?
>
> - (A) A value network and online sampling from the policy
> - (B) A separately trained reward model and PPO rollouts
> - (C) A frozen reference model and chosen/rejected preference pairs, with no
>   separate reward model
> - (D) Only a reward model, with no preference pairs

<details><summary>Model answer</summary>

**(C).** DPO's loss is
−log σ(β[log π(y_c|x)/π_ref(y_c|x) − log π(y_r|x)/π_ref(y_r|x)]): it needs
the policy, a frozen reference and the preference pairs, and nothing else.
(A) and (B) describe PPO-based RLHF.

</details>

### Section A, Q33 — Distance from cosine · block 10

> a and b are unit vectors with cosine similarity 0.8. The value of ‖a − b‖²
> is:
>
> - (A) 0.8
> - (B) 0.2
> - (C) 0.4
> - (D) 1.6

<details><summary>Model answer</summary>

**(C) 0.4.** ‖a − b‖² = ‖a‖² + ‖b‖² − 2a·b = 1 + 1 − 2(0.8) = 0.4.
For unit vectors a·b = cos θ, so ranking by cosine and by Euclidean distance
gives the same order. (B) is 1 − cos; (D) is 2·cos.

</details>

### Section A, Q34 — IVF comparisons · block 10

> An IVF index divides 10 million vectors into 100 clusters of roughly equal
> size and probes 5 clusters per query. Ignoring the centroid comparisons,
> about how many vectors are compared?
>
> - (A) 100,000
> - (B) 50,000
> - (C) 5,000,000
> - (D) 500,000

<details><summary>Model answer</summary>

**(D) 500,000.** Each cluster holds 10,000,000 / 100 = 100,000 vectors;
5 probed clusters → 500,000 comparisons (5% of brute force). (A) is one
cluster.

</details>

### Section A, Q35 — Cross-encoder only for reranking · block 10

> Why is a cross-encoder normally used only to rerank the top few dozen
> results and not to search a corpus of millions?
>
> - (A) It only works with sparse vectors
> - (B) Its scores are always worse than those of a bi-encoder
> - (C) It cannot read the query text
> - (D) It must process every query–document pair jointly, so document
>   embeddings cannot be precomputed and scoring everything is too slow

<details><summary>Model answer</summary>

**(D).** A cross-encoder feeds "[CLS] query [SEP] document" through the
model together, so each pair needs a full forward pass at query time. A
bi-encoder embeds documents once, offline. Cross-encoder scores are usually
*more* accurate (B is false), which is why they are used to rerank.

</details>

### Section A, Q36 — Context-window budget · block 11

> An LLM has a 4,096-token context window. The prompt template and question
> use 300 tokens, 500 tokens are reserved for the answer, and each retrieved
> chunk has 350 tokens. The maximum number of chunks that fit is:
>
> - (A) 8
> - (B) 9
> - (C) 10
> - (D) 11

<details><summary>Model answer</summary>

**(B) 9.** Space left = 4,096 − 300 − 500 = 3,296 tokens; 3,296 / 350 =
9.42, rounded **down** to 9 (9 × 350 = 3,150 fits; 10 × 350 = 3,500 does
not). Forgetting the answer reserve gives 3,796 / 350 = 10.8 → 10 (C).

</details>

### Section A, Q37 — Answer contradicts retrieved passage · block 11

> The retrieved chunks contain the correct passage, but the generated answer
> contradicts it. Which stage should be fixed first?
>
> - (A) ANN index: increase the number of probes
> - (B) Prompt augmentation / generation: instruct the model to answer only
>   from the context and cite it
> - (C) Embedding model: increase the vector dimension
> - (D) Chunking: reduce the chunk size

<details><summary>Model answer</summary>

**(B).** Retrieval already succeeded (the right passage is there), so the
failure is in generation: a faithfulness problem. Grounding instructions and
citations fix it. (A), (C), (D) all change retrieval, which is not broken.

</details>

### Section A, Q38 — Follow-up question in a chatbot · block 11

> In a multi-turn RAG chatbot the user asks "And what is its price?" after
> discussing a laptop model, and retrieval returns irrelevant chunks. The best
> fix is to:
>
> - (A) Increase the chunk overlap
> - (B) Embed only the last message exactly as typed
> - (C) Lower the generation temperature
> - (D) Rewrite the query using the conversation history into a standalone
>   question before retrieval

<details><summary>Model answer</summary>

**(D).** "its" refers to the laptop named earlier; embedding the bare
message has no laptop in it. Query rewriting turns it into a standalone
question such as "What is the price of (the laptop model named earlier)?" (B) is the cause of the failure; (A) and (C) do not add
the missing reference.

</details>

### Section A, Q39 — Precision@5 and Recall@5 · block 11

> A retriever returns 5 chunks, of which 2 are relevant; 4 relevant chunks
> exist in the corpus. The values of Precision@5 and Recall@5 are:
>
> - (A) Precision@5 = 0.4 and Recall@5 = 1.0
> - (B) Precision@5 = 0.2 and Recall@5 = 0.5
> - (C) Precision@5 = 0.5 and Recall@5 = 0.4
> - (D) Precision@5 = 0.4 and Recall@5 = 0.5

<details><summary>Model answer</summary>

**(D).** Precision@5 = relevant retrieved / 5 = 2/5 = 0.4.
Recall@5 = relevant retrieved / all relevant = 2/4 = 0.5. (C) swaps them.

</details>

### Section A, Q40 — BLEU modified unigram precision · block 12

> BLEU's modified unigram precision for the candidate "the the the cat" and
> the reference "the cat sat" is:
>
> - (A) 0.25
> - (B) 0.75
> - (C) 0.5
> - (D) 1.0

<details><summary>Model answer</summary>

**(C) 0.5.** Each candidate word's count is clipped at its count in the
reference: "the" min(3, 1) = 1, "cat" min(1, 1) = 1. Modified precision =
(1 + 1) / 4 candidate words = 0.5. Without clipping it would be 4/4 = 1.0
(D), which is the cheat clipping prevents.

</details>

### Section A, Q41 — LLM-as-a-judge · block 12

> Which statement about using an LLM as a judge is correct?
>
> - (A) It cannot evaluate open-ended answers
> - (B) It is perfectly objective and needs no validation
> - (C) It requires a reference answer for every question
> - (D) It can show biases, such as favouring longer answers, so it should be
>   validated against human judgements

<details><summary>Model answer</summary>

**(D).** Known judge biases: verbosity (longer answers), position (first
answer in a pair), self-preference (its own style). Hence spot-check against
humans. It *can* grade open-ended answers (A false) and can work without a
reference (C false).

</details>

### Section A, Q42 — Faithful versus factual · block 12

> A RAG system's source document wrongly says "The Eiffel Tower is in Rome",
> and the system's answer repeats this. The answer is:
>
> - (A) Neither faithful nor factual
> - (B) Both faithful and factual
> - (C) Faithful to the source but not factual
> - (D) Factual but not faithful

<details><summary>Model answer</summary>

**(C).** Faithfulness = the answer agrees with the given context (it does).
Factuality = the answer agrees with the real world (Paris, so it does not).

</details>

### Section B, Q1 — Normalising a noisy review · block 01

> A product-review start-up wants to classify reviews such as "I didn't LOVE
> the product!!! :( #fail" as positive or negative. Describe, in order, the
> text normalisation and tokenization steps you would apply and justify each
> one. Discuss two risks of aggressive stop-word removal and stemming for this
> task, and explain how subword tokenization (BPE or WordPiece) helps with
> misspellings such as "gooood".

<details><summary>Model answer</summary>

**Pipeline, in order** (each step says why):

| Step | Applied to the example | Why |
| --- | --- | --- |
| 1. Clean encoding, strip HTML/URLs | nothing to strip here | removes noise that carries no sentiment |
| 2. Map emoticons and emoji to tokens | `:(` → `<sad_emoticon>` | `:(` is strong negative evidence; a plain tokenizer would split or delete it |
| 3. Split hashtags, keep the word | `#fail` → `<hashtag> fail` | "fail" is a sentiment word hidden inside the tag |
| 4. Record emphasis, then lowercase | `LOVE` → `love` + `<allcaps>` | lowercasing merges `LOVE`/`love` (smaller vocabulary) but caps signal intensity, so keep a flag |
| 5. Normalise repeats | `!!!` → `!` + `<repeat>`; `gooood` → `good` (cap a run at 2 letters, then spell-check) | fewer rare variants, intensity kept as a feature |
| 6. Expand contractions | `didn't` → `did not` | makes the negation an explicit token |
| 7. Tokenize with a social-media-aware word tokenizer | `i did not love <allcaps> the product ! <sad_emoticon> <hashtag> fail` | keeps emoticons and hashtags as single tokens |
| 8. Mark negation scope (optional for BoW models) | `love` → `NOT_love` until the next punctuation | lets a bag-of-words model see that "love" is negated |
| 9. Lemmatize lightly (not stem), keep negation words | `loved` → `love` | groups word forms without destroying them |

**Risk 1, stop-word removal deletes negation.** Standard lists contain
"not", "no", "didn't", "very". Removing them turns "I didn't love the
product" into "love product", which reads as positive. Fix: a custom list
that keeps negations and intensifiers.

**Risk 2, stemming over-cuts and merges.** Porter-style stemming chops
suffixes by rule: "university" and "universe" both become "univers", and the
result is often not a real word, so it no longer matches a pretrained
embedding or WordPiece vocabulary. It also throws away cues such as
comparatives. Fix: lemmatization or no reduction for neural models.

**Subword tokenization and "gooood".** A word-level vocabulary maps an
unseen spelling to a single [UNK] token, losing all meaning. BPE or
WordPiece split any string into known pieces learned from frequent
character sequences, e.g. `go`, `##oo`, `##od`. The pieces overlap with
those of "good", so the model still gets a related signal, and nothing is
ever out of vocabulary.

</details>

### Section B, Q2 — Bigram model with add-one smoothing · block 01

> A tiny corpus has three sentences: "&lt;s&gt; I like NLP &lt;/s&gt;", "&lt;s&gt; I like AI
> &lt;/s&gt;" and "&lt;s&gt; students like NLP &lt;/s&gt;". (a) Estimate the bigram
> probabilities needed and compute P(I like NLP &lt;/s&gt;) with maximum
> likelihood. (b) Recompute it with add-one (Laplace) smoothing, taking the
> vocabulary size as V = 6 (I, like, NLP, AI, students, &lt;/s&gt;). (c) Explain why
> smoothing is needed and what happens to unseen bigrams without it.

<details><summary>Model answer</summary>

**Counts** (the history count C(w1) is the number of times w1 is followed by
something):

| Bigram | C(w1 w2) | C(w1) |
| --- | --- | --- |
| &lt;s&gt; I | 2 | 3 |
| I like | 2 | 2 |
| like NLP | 2 | 3 |
| NLP &lt;/s&gt; | 2 | 2 |

**(a) MLE**, P(w2 | w1) = C(w1 w2) / C(w1):

    P(I | <s>)    = 2/3
    P(like | I)   = 2/2 = 1
    P(NLP | like) = 2/3
    P(</s> | NLP) = 2/2 = 1
    P(<s> I like NLP </s>) = 2/3 × 1 × 2/3 × 1 = 4/9 ≈ 0.444

**(b) Add-one**, P(w2 | w1) = (C(w1 w2) + 1) / (C(w1) + V), V = 6:

    P(I | <s>)    = (2+1)/(3+6) = 3/9 = 1/3
    P(like | I)   = (2+1)/(2+6) = 3/8
    P(NLP | like) = (2+1)/(3+6) = 1/3
    P(</s> | NLP) = (2+1)/(2+6) = 3/8
    Product = 1/3 × 3/8 × 1/3 × 3/8 = 9/576 = 1/64 ≈ 0.0156

The smoothed value is much smaller because add-one moves probability mass
from seen bigrams to the many unseen ones (with only 8 bigram tokens in the
corpus, that shift is large).

**(c) Why smoothing.** MLE gives probability 0 to every bigram not seen in
training, e.g. P(I | students) = 0/1. Any test sentence containing one unseen
bigram then gets probability 0 for the whole product, and its perplexity is
infinite, even if the sentence is perfectly normal. Smoothing (add-one,
add-k, Kneser–Ney, back-off) reserves some probability for unseen events,
e.g. P(I | students) = (0 + 1)/(1 + 6) = 1/7 with add-one.

</details>

### Section B, Q3 — Word analogy with cosine similarity · block 02

> Word vectors are king = (5, 3), man = (2, 1) and woman = (1, 3). The
> candidate answers for the analogy "man : woman :: king : ?" are queen =
> (4, 5), prince = (5, 1) and castle = (1, −2). (a) Compute v = king − man +
> woman. (b) Compute the cosine similarity of v with each candidate and name
> the predicted word. (c) Give two reasons why vector analogies can fail on
> real embeddings, and explain how Word2Vec and GloVe differ in how such
> vectors are trained.

<details><summary>Model answer</summary>

**(a)** v = (5, 3) − (2, 1) + (1, 3) = (4, 5).

**(b)** cos(v, c) = v·c / (‖v‖ ‖c‖), with ‖v‖ = √(16 + 25) = √41 = 6.403.

| Candidate | v·c | ‖c‖ | cosine |
| --- | --- | --- | --- |
| queen (4, 5) | 16 + 25 = 41 | √41 = 6.403 | 41 / 41 = **1.000** |
| prince (5, 1) | 20 + 5 = 25 | √26 = 5.099 | 25 / 32.65 = 0.766 |
| castle (1, −2) | 4 − 10 = −6 | √5 = 2.236 | −6 / 14.32 = −0.419 |

Predicted word: **queen** (highest cosine; here v equals queen exactly).

**(c) Why analogies fail on real embeddings** (any two):

1. The nearest vector to king − man + woman is often one of the input words
   (usually "king" itself), so the method only "works" once the inputs are
   excluded from the search.
2. Relations are only roughly parallel offsets; polysemy (one vector per word
   type), rare words with poorly trained vectors, and corpus bias (e.g.
   doctor − man + woman → nurse) bend the geometry.

**Word2Vec vs GloVe.** Word2Vec is *predictive*: a shallow network slides a
local context window over the text and learns vectors by predicting context
words from the centre word (skip-gram) or the centre from its context (CBOW),
trained by SGD with negative sampling. GloVe is *count-based*: it first builds
the global word–word co-occurrence matrix X of the whole corpus, then fits
wiᵀw̃j + bi + b̃j ≈ log Xij with a weighted least-squares loss. Both give one
static vector per word.

</details>

### Section B, Q4 — ELMo vectors for "bank" · block 02

> Explain how ELMo produces a vector for the word "bank" in "She sat on the
> river bank" and in "He deposited cash at the bank". Describe the
> architecture (character-level input, bidirectional LSTM layers,
> task-specific weighting of layers), and compare static and contextual
> embeddings in terms of polysemy, memory use and computation at inference
> time.

<details><summary>Model answer</summary>

**Architecture.**

1. **Character-level input (layer 0).** Each word is spelled out as
   characters; a character CNN with max-pooling (plus highway layers) turns
   them into a word vector x_k. This layer sees no context, so "bank" gets
   the *same* x_k in both sentences, and unseen words still get a vector.
2. **Two bidirectional LSTM layers.** A forward LSTM language model reads
   left to right (predicting the next word); a separate backward LSTM reads
   right to left (predicting the previous word). At "bank" the forward state
   has read "She sat on the river"; in the other sentence it has read "He
   deposited cash at the". The two directions are trained separately and
   concatenated at each layer, so each layer j gives h_k,j = [→h; ←h].
3. **Task-specific weighting.** The ELMo vector is
   ELMo_k = γ · Σj sj · h_k,j over layers j = 0, 1, 2, where the softmax
   weights sj and the scale γ are learned by the downstream task. Lower
   layers carry more syntax, higher layers more word sense.

**Result for "bank".** Layer 0 is identical in both sentences; layers 1 and 2
differ because their states depend on "river" versus "deposited cash", so the
final ELMo vectors separate the river sense from the money sense.

**Static vs contextual.**

| | Static (Word2Vec, GloVe) | Contextual (ELMo) |
| --- | --- | --- |
| Polysemy | one vector per word type, senses blended (biased to the frequent sense) | different vector per occurrence, senses separated |
| Memory | a lookup table V × d | the network weights (char-CNN + 2 biLSTM layers, ~94M params); no per-word table needed |
| Inference computation | one table lookup per word, O(1) | a full forward and backward LSTM pass over the sentence, sequential, much slower |
| Unseen words | none (OOV) unless subword-based | handled by the character layer |

</details>

### Section B, Q5 — BPTT on a linear RNN · block 03

> A linear RNN uses h_t = w·h_(t−1) + x_t with w = 0.5 and h_0 = 0. The inputs
> are x = (1, 2, 3), and the loss is L = ½ (h_3 − 4)². (a) Compute h_1, h_2,
> h_3 and L. (b) Use Backpropagation Through Time to compute dL/dw. (c) If the
> sequence had 50 steps, by what factor is the contribution of the first
> input to the gradient scaled, and what does this show?

<details><summary>Model answer</summary>

**(a) Forward pass.**

    h1 = 0.5·0   + 1 = 1
    h2 = 0.5·1   + 2 = 2.5
    h3 = 0.5·2.5 + 3 = 4.25
    L  = ½ (4.25 − 4)² = ½ (0.0625) = 0.03125

**(b) BPTT.** dL/dh3 = h3 − 4 = 0.25. The same w is used at every step, so
the gradient sums one term per step: h_t depends on w directly (through
w·h_(t−1)) and through h_(t−1).

    dh1/dw = h0                 = 0
    dh2/dw = h1 + w·dh1/dw      = 1 + 0.5·0 = 1
    dh3/dw = h2 + w·dh2/dw      = 2.5 + 0.5·1 = 3
    (unrolled: dh3/dw = h2 + w·h1 + w²·h0 = 2.5 + 0.5 + 0 = 3)
    dL/dw  = dL/dh3 · dh3/dw    = 0.25 × 3 = 0.75

**(c)** ∂h_T/∂h_1 = w^(T−1), so the first input's effect on h_50 (and on the
gradient through it) is scaled by 0.5^49 ≈ 1.8 × 10⁻¹⁵. It is effectively
zero: this is the **vanishing gradient** problem. The network gets almost no
learning signal from early inputs, so it cannot learn long-range
dependencies. (With |w| > 1 the factor would blow up instead: exploding
gradients, handled by clipping.)

</details>

### Section B, Q6 — LSTM keeping "plural" across a clause · block 03

> Consider the sentence "The cats, which were sitting near the window all
> afternoon, were hungry." Explain how an LSTM can carry the information that
> the subject is plural across the long clause. Describe what the forget,
> input and output gates do at the words "cats", "which" and "were", why
> sigmoid is used for gates and tanh for the candidate and output squashing,
> and why a plain RNN struggles here.

<details><summary>Model answer</summary>

**Equations** (σ = sigmoid, ⊙ = element-wise product):

    f_t = σ(W_f [h_(t−1), x_t] + b_f)        forget gate
    i_t = σ(W_i [h_(t−1), x_t] + b_i)        input gate
    C̃_t = tanh(W_C [h_(t−1), x_t] + b_C)     candidate
    C_t = f_t ⊙ C_(t−1) + i_t ⊙ C̃_t          cell state
    o_t = σ(W_o [h_(t−1), x_t] + b_o)        output gate
    h_t = o_t ⊙ tanh(C_t)

**Gate behaviour at the three words** (one cell unit tracking "subject is
plural"):

| Word | Forget gate | Input gate | Output gate |
| --- | --- | --- | --- |
| "cats" | ≈ 0 for the number unit: forget any older subject | ≈ 1: write "plural subject" into the cell | moderate; nothing needs the number yet |
| "which" … "afternoon" | ≈ 1: keep the plural fact unchanged for many steps | ≈ 0 for this unit: clause words must not overwrite it | ≈ 0 for this unit: hide it, the clause verb "were" agrees with "which" |
| "were" (main verb) | ≈ 1 until the agreement is used | ≈ 0 | ≈ 1: expose "plural" in h_t so the model predicts "were", not "was" |

**Why sigmoid for gates.** Its output is in (0, 1), so it acts as a soft
switch: the fraction of each value to forget, write or show.
**Why tanh for the candidate and the output.** Its output is in (−1, 1) and
centred on 0, so new content can push a cell value up or down, and the
exposed state stays bounded.

**Why a plain RNN struggles.** h_t = tanh(W h_(t−1) + U x_t) rewrites the
whole state at every word, so the plural fact is mixed with ~9 intervening
words. In training, the gradient from "were" back to "cats" is a product of
~9 Jacobians W·tanh′, which shrinks towards 0 (vanishing gradient). The LSTM
cell path has ∂C_t/∂C_(t−1) = f_t; with f ≈ 1 the signal passes almost
unchanged (the additive "conveyor belt").

</details>

### Section B, Q7 — Attention weights and alignment · block 04

> In a Hindi-to-English translation model with attention, at one decoding step
> the alignment scores for three source words are (0, 2, 2) and the encoder
> states are h1 = (4, 0), h2 = (2, 2), h3 = (0, 6). (a) Compute the attention
> weights (use e^0 = 1, e^2 = 7.39) and the context vector. (b) Describe what
> the alignment matrix of the full translation looks like for a pair of
> languages with different word order. (c) Compare additive and
> multiplicative attention, and state one drawback of attention for very long
> inputs.

<details><summary>Model answer</summary>

**(a)** Softmax of the scores:

    sum = e^0 + e^2 + e^2 = 1 + 7.39 + 7.39 = 15.78
    α1 = 1/15.78    = 0.0634
    α2 = 7.39/15.78 = 0.4683
    α3 = 7.39/15.78 = 0.4683        (check: 0.0634 + 0.4683 + 0.4683 = 1)

    c = 0.0634·(4, 0) + 0.4683·(2, 2) + 0.4683·(0, 6)
      = (0.254, 0) + (0.937, 0.937) + (0, 2.810)
      = (1.190, 3.747)

**(b)** The alignment matrix has one row per target (English) word and one
column per source (Hindi) word; each row is that step's attention weights
(sums to 1). For the same word order it is close to a diagonal. Hindi is
subject–object–verb and English subject–verb–object, so the English verb
(early in the output) attends to the Hindi verb at the *end* of the source:
the matrix shows bright cells off the diagonal and crossing patterns, and a
row may spread over several source words (one-to-many, soft alignment).
No alignment labels are used; the pattern is learned from the translation
loss alone.

**(c)**

| | Additive (Bahdanau) | Multiplicative (Luong) |
| --- | --- | --- |
| Score | vᵀ tanh(W₁ s_(t−1) + W₂ h_i) | s_tᵀ h_i (dot) or s_tᵀ W h_i (general) |
| Decoder state used | previous state s_(t−1) | current state s_t |
| Parameters | W₁, W₂, v (a small feed-forward net) | none (dot) or one W |
| Speed | slower, more parameters | faster, a matrix multiplication |
| Dimensions | s and h can differ | dot needs equal sizes |

**Drawback for long inputs:** every decoder step scores all T source
positions, so cost and memory grow as O(T) per step and O(T·T′) for the
sentence; the weights also spread thin over very long inputs.

</details>

### Section B, Q8 — One step of a Transformer decoder · block 05

> Trace one generation step and one training step of a Transformer decoder
> block. Explain masked self-attention, cross-attention (what the queries,
> keys and values are), the feed-forward layer, residual connections and
> layer normalization, and why teacher forcing allows parallel training while
> inference remains sequential.

<details><summary>Model answer</summary>

**One decoder block** (post-norm as in the original Transformer):

    x  = token embeddings + positional encodings     (target side, shifted right)
    a  = LayerNorm(x + MaskedSelfAttention(x))
    b  = LayerNorm(a + CrossAttention(Q = a, K = V = encoder output))
    y  = LayerNorm(b + FFN(b))
    after the last block: logits = y W_vocab; p = softmax(logits)

- **Masked self-attention:** softmax(QKᵀ/√d_k + M)V where M has −∞ above the
  diagonal, so position t attends only to positions ≤ t. Without it, training
  would let a token copy the answer from the future.
- **Cross-attention:** queries come from the decoder (what am I looking for
  now?); keys and values come from the encoder's final outputs (the source
  sentence). This is where translation reads the source.
- **Feed-forward network:** the same two-layer MLP applied to each position
  separately, FFN(x) = W₂ ReLU(W₁x + b₁) + b₂, with d_ff ≈ 4 × d_model; it
  transforms each token's features after attention has mixed them.
- **Residual connections:** x + Sublayer(x) gives gradients a direct path
  through deep stacks and lets each layer learn a correction.
- **Layer normalization:** normalises each token vector to mean 0 and
  variance 1 (then a learned scale and shift), which keeps activations stable
  and speeds training.

**Generation step (inference).** Input "&lt;s&gt; The cat"; the block computes
all of the above; take the last position's distribution, pick "sat" (greedy
or sampling), append it, and run again. Each new token needs the previous
ones, so inference is **sequential** (a KV cache avoids recomputing past keys
and values).

**Training step.** The whole gold target "&lt;s&gt; The cat sat" is fed at once
and the model predicts "The cat sat &lt;/s&gt;" at every position in one pass,
using cross-entropy summed over positions. Feeding the *gold* previous
tokens instead of the model's own guesses is **teacher forcing**; with the
causal mask it allows all positions to be trained **in parallel**, because no
position has to wait for a generated token.

</details>

### Section B, Q9 — Attention memory and local attention · block 05

> A model processes a sequence of n = 4,096 tokens with 16 heads. Scores are
> stored in 16-bit (2-byte) format. (a) Compute the memory of the score matrix
> for one head and for all 16 heads in one layer. (b) A local (sliding-window)
> attention with window 256 is used instead. How many scores are stored per
> head and how many times smaller is this? (c) Explain two other approaches
> that reduce the cost of attention for long sequences and the trade-off
> involved.

<details><summary>Model answer</summary>

**(a)**

    scores per head = n² = 4096² = 16,777,216
    one head  = 16,777,216 × 2 B = 33,554,432 B = 32 MiB
    16 heads  = 16 × 32 MiB     = 512 MiB per layer

**(b)** Each token keeps only 256 scores: 4096 × 256 = 1,048,576 scores per
head (2 MiB), which is n / w = 4096 / 256 = **16 times smaller**. Memory is
now linear in n.

**(c)** Any two:

- **Sparse attention** (Longformer, BigBird): a local window plus a few
  global tokens and/or random links. O(n) cost; information between distant
  tokens must travel through global tokens or several layers.
- **Low-rank / linear attention** (Linformer projects K, V to k ≪ n rows;
  Performer approximates softmax with random features). O(n); an
  approximation, so some accuracy loss.
- **FlashAttention:** exact attention computed in tiles inside fast on-chip
  memory without storing the n × n matrix. Memory O(n), same result, but the
  compute is still O(n²·d).
- **KV cache / multi-query attention** reduce inference cost of generation,
  not the n² of training.

</details>

### Section B, Q10 — Sinusoidal PE and RoPE · block 05

> (a) For d_model = 4, compute the sinusoidal positional encoding of position
> 1 using PE(pos, 2i) = sin(pos / 10000^(2i/d)) and PE(pos, 2i+1) = cos(pos /
> 10000^(2i/d)). (b) Explain why a Transformer needs positional information
> and why sinusoidal encodings allow a model to reason about relative
> positions. (c) Explain how RoPE differs from adding an absolute encoding and
> why it is helpful for long contexts.

<details><summary>Model answer</summary>

**(a)** With d = 4, i = 0 uses 10000^0 = 1 and i = 1 uses 10000^(2/4) = 100.

    PE(1, 0) = sin(1/1)    = sin 1    = 0.8415
    PE(1, 1) = cos(1/1)    = cos 1    = 0.5403
    PE(1, 2) = sin(1/100)  = sin 0.01 = 0.0100
    PE(1, 3) = cos(1/100)  = cos 0.01 = 0.99995 ≈ 1.0000
    PE(1) = [0.8415, 0.5403, 0.0100, 1.0000]   (angles in radians)

**(b)** Self-attention treats its input as a set: permuting the tokens just
permutes the outputs, so without position information "dog bites man" and
"man bites dog" look the same. Sinusoids help with relative position because
for each frequency ω, PE(p + k) is a fixed **rotation** of PE(p):

    [sin ω(p+k)]   [ cos ωk  sin ωk] [sin ωp]
    [cos ω(p+k)] = [−sin ωk  cos ωk] [cos ωp]

so a linear map can shift by k, and PE(p)·PE(p + k) = Σ cos(ω_i k) depends
only on the offset k. They also extend to positions longer than any seen in
training.

**(c)** An absolute encoding is *added* to the token embedding once at the
input, so content and position get mixed and the attention logit contains
absolute-position cross terms. RoPE instead *rotates* the query and key
vectors (each 2-D pair by angle m·θ_i at position m) inside every attention
layer. Then q_mᵀ k_n depends only on m − n, a purely relative score, and
nothing is added to the token vector. For long contexts this gives
relative-distance behaviour, a natural decay of far-apart interactions, and
easier extension past the training length (with scaling tricks such as
position interpolation).

</details>

### Section B, Q11 — BERT extractive question answering · block 06

> A BERT model is fine-tuned for extractive question answering. (a) Describe
> the input format and the output layer. (b) For a 5-token passage the start
> logits are (0.1, 2.0, 0.5, −1.0, 0.0) and the end logits are (−0.5, 0.2,
> 2.5, 0.1, 1.0). Find the best answer span (start ≤ end) and its score.
> (c) Explain how the same pre-trained model is adapted for sentiment
> classification and for NER, and give two limitations of BERT.

<details><summary>Model answer</summary>

**(a) Input:** `[CLS] question tokens [SEP] passage tokens [SEP]`, with
segment embedding A for the question and B for the passage, plus token and
position embeddings (max 512 tokens). **Output layer:** two new learned
vectors S and E (size 768). For every passage token i with final hidden
state T_i, start logit = S·T_i and end logit = E·T_i; a softmax over the
passage positions gives P_start and P_end. Training loss = cross-entropy of
the true start + true end.

**(b)** Score of span (i, j) = start_i + end_j with i ≤ j. The best start is
token 2 (2.0) and the best end is token 3 (2.5); since 2 ≤ 3 the pair is
valid:

    best span = tokens 2–3, score = 2.0 + 2.5 = 4.5
    next best: (3, 3) = 0.5 + 2.5 = 3.0 and (2, 5) = 2.0 + 1.0 = 3.0

**(c)** **Sentiment:** add a linear layer + softmax on the final [CLS]
vector (one label per sentence) and fine-tune all weights. **NER:** add a
linear layer on *every* token's final vector to predict its BIO tag (label
on the first WordPiece of each word).

Two limitations: (1) the input is capped at 512 tokens and attention costs
O(n²); (2) it is encoder-only, so it cannot generate text left to right.
Others: [MASK] appears in pre-training but never in fine-tuning (mismatch);
masked tokens are predicted independently; only 15% of tokens give training
signal.

</details>

### Section B, Q12 — Temperature and top-p · block 07

> A GPT-style model outputs the logits (3, 1, 0, −1) for four candidate
> tokens. (a) Compute the probabilities at T = 1 (use e^3 = 20.09, e^1 = 2.72,
> e^0 = 1, e^−1 = 0.37). (b) Compute them at T = 0.5 (use e^6 = 403.4,
> e^2 = 7.39, e^0 = 1, e^−2 = 0.135). (c) Which tokens are kept by top-p
> sampling with p = 0.9 in each case? (d) Explain when you would prefer greedy
> decoding, top-k and top-p.

<details><summary>Model answer</summary>

**(a) T = 1:** p_i = e^(z_i) / Σ e^(z_j); sum = 20.09 + 2.72 + 1 + 0.37 = 24.18.

    p = (20.09, 2.72, 1, 0.37) / 24.18 = (0.831, 0.112, 0.041, 0.015)

**(b) T = 0.5:** divide the logits by 0.5, giving (6, 2, 0, −2);
sum = 403.4 + 7.39 + 1 + 0.135 = 411.925.

    p = (403.4, 7.39, 1, 0.135) / 411.925 = (0.979, 0.018, 0.002, 0.0003)

Lower temperature made the distribution sharper.

**(c) Top-p, p = 0.9:** sort by probability and keep the smallest set whose
cumulative probability reaches 0.9, then renormalise.

    T = 1:   0.831 < 0.9 → add token 2: 0.831 + 0.112 = 0.943 ≥ 0.9
             keep {token 1, token 2}; renormalised (0.881, 0.119)
    T = 0.5: 0.979 ≥ 0.9 already → keep {token 1} only (greedy in effect)

**(d)**

- **Greedy** (always the top token): deterministic and reproducible; best
  for short factual answers, classification-style outputs, code, maths. Can
  repeat itself in long text.
- **Top-k** (sample from the k most likely): adds variety with a hard cap on
  junk tokens; but k is fixed, so it keeps too many tokens when the model is
  confident and too few when it is unsure.
- **Top-p** (nucleus): the candidate set adapts to the distribution's shape
  (1 token when confident, many when unsure); preferred for open-ended chat
  and creative writing, usually with T around 0.7–1.

</details>

### Section B, Q13 — Adapting a 13B model on one 24 GB GPU · block 08

> A company wants to adapt a 13-billion-parameter model on a single 24 GB GPU.
> (a) Estimate the memory for the weights alone in 16-bit and in 4-bit
> format. (b) With LoRA of rank 16 on the four attention matrices (each
> 5,120 × 5,120) in each of 40 layers, compute the number of trainable
> parameters and the percentage of the full model. (c) Compare full
> fine-tuning, LoRA and QLoRA, and recommend one with reasons. (d) Outline
> the workflow from pre-trained model to a deployed instruction-following
> model.

<details><summary>Model answer</summary>

**(a)**

    16-bit: 13 × 10⁹ × 2 B   = 26 GB  (≈ 24.2 GiB) → does not fit in 24 GB
    4-bit:  13 × 10⁹ × 0.5 B = 6.5 GB (≈ 6.05 GiB) → fits, with room to train

**(b)** LoRA replaces the update of a d × k matrix by B (d × r) · A (r × k),
so each adapted matrix adds r(d + k) parameters.

    per matrix  = 16 × (5,120 + 5,120) = 163,840
    per layer   = 4 × 163,840          = 655,360
    40 layers   = 40 × 655,360         = 26,214,400  (≈ 26.2 M)
    percentage  = 26,214,400 / 13 × 10⁹ = 0.20 %
    (a full 5,120 × 5,120 matrix has 26,214,400 entries: LoRA trains the
     equivalent of one matrix out of 160)

**(c)**

| | Full fine-tuning | LoRA | QLoRA |
| --- | --- | --- | --- |
| Trained | all 13B weights | ~26M adapter weights, base frozen (16-bit) | same adapters, base frozen in 4-bit NF4 |
| Memory | weights + gradients + Adam states ≈ 16 B/param ≈ 208 GB | ≥ 26 GB for the base alone | ≈ 6.5 GB base + adapters, optimizer and activations |
| Fits 24 GB? | no | no | **yes** |
| Quality | best ceiling, risk of forgetting | close to full on most tasks | close to LoRA; small loss from quantization |
| Output | a full copy of the model per task | small adapter file per task | small adapter file per task |

**Recommendation: QLoRA.** It is the only option that fits the 24 GB GPU,
trains ~0.2% of the parameters, keeps one shared base with swappable
adapters, and reaches near-LoRA quality (double quantization and paged
optimizers keep the memory down).

**(d) Workflow:** pre-trained base model → collect and clean instruction
data (instruction, input, response), apply the chat template → SFT with
QLoRA (choose r, α, target modules; train a few epochs; watch validation
loss) → evaluate (held-out tasks, human or LLM-judge checks, safety tests) →
optionally preference-tune (RLHF/DPO) → merge the adapter into the weights
(or load it at serve time), quantize for inference → deploy with
monitoring and feedback collection.

</details>

### Section B, Q14 — Reward model, RLHF and DPO · block 09

> A reward model gives the scores 1.2 for the chosen response and 0.4 for the
> rejected response of the same prompt. (a) Compute the reward-model loss
> −ln σ(r_c − r_r) (σ(0.8) = 0.690). (b) Describe the three stages of RLHF and
> the role of the KL penalty. (c) Explain how DPO uses the same data without a
> reward model or PPO, and discuss one limitation of each method. (d) What is
> reward hacking and how can it be reduced?

<details><summary>Model answer</summary>

**(a)** r_c − r_r = 1.2 − 0.4 = 0.8; σ(0.8) = 0.690;
loss = −ln 0.690 = **0.371**. (The loss falls towards 0 as the margin grows,
and is ln 2 = 0.693 when the two scores are equal.)

**(b) Three stages of RLHF.**

1. **SFT:** fine-tune the base model on human-written demonstrations; this
   gives the starting policy and the frozen reference π_ref.
2. **Reward model:** humans pick the better of two responses (chosen y_c,
   rejected y_r); train r(x, y) with the Bradley–Terry loss
   −ln σ(r(x, y_c) − r(x, y_r)).
3. **RL with PPO:** sample responses from the policy, score them with the
   reward model, and update the policy to maximise
   r(x, y) − β·KL(π(·|x) ‖ π_ref(·|x)).

**KL penalty:** keeps the policy close to the SFT model, so it does not
drift into odd text that the reward model scores highly but humans dislike;
larger β → less drift, less reward gain.

**(c) DPO.** The optimal policy of the KL-regularised objective can be
written in closed form, so the reward can be expressed by the policy itself:
r = β log(π/π_ref) + const. Substituting this into the Bradley–Terry loss
gives a plain classification loss on the preference pairs:

    L_DPO = −ln σ( β [ ln π(y_c|x)/π_ref(y_c|x) − ln π(y_r|x)/π_ref(y_r|x) ] )

No reward model, no sampling, no PPO: just supervised training with the
policy and a frozen reference.

Limitations: **RLHF** is complex and unstable (4 models in memory: policy,
reference, reward, value; many hyper-parameters) and prone to reward
hacking. **DPO** is offline: it learns only from the fixed pairs, cannot
explore new responses, and can overfit or push down both responses'
likelihoods.

**(d) Reward hacking:** the policy finds outputs that score high on the
learned reward model but are not actually better (very long answers,
flattery, repeated "safe" phrases), exploiting the reward model's flaws.
Reduce it with the KL penalty, length penalties or normalisation, retraining
the reward model on new policy outputs, reward-model ensembles, and human
spot checks.

</details>

### Section B, Q15 — Bi-encoders, ANN indexes and hybrid search · block 10

> (a) Explain the difference between a bi-encoder and a cross-encoder and why
> both are used in a search pipeline. (b) Explain how HNSW and IVF indexes
> work and what the parameters efSearch (or ef) and M and nprobe trade off.
> (c) A collection has 1,000,000 vectors divided into 1,000 IVF lists and
> nprobe = 10. Estimate the number of distance computations (centroids plus
> probed vectors) compared with brute force. (d) Explain hybrid search with
> an example.

<details><summary>Model answer</summary>

**(a)** A **bi-encoder** encodes query and document *separately* into
vectors and scores them by cosine or dot product; document vectors are
computed once and indexed, so search over millions is fast, but the two
texts never interact. A **cross-encoder** reads "[CLS] query [SEP]
document" *together* and outputs a relevance score; it is more accurate
(token-level interaction) but needs one forward pass per pair. Pipeline:
bi-encoder + ANN retrieves the top ~100 fast (recall), the cross-encoder
reranks those to the top ~5 (precision).

**(b)** **HNSW** (Hierarchical Navigable Small World) builds a layered
proximity graph: sparse upper layers for long jumps, dense bottom layer with
all vectors. A search starts at the top, greedily moves to the closest
neighbour, and descends. **M** = number of links per node (higher → better
recall, more memory and build time); **efSearch** = size of the candidate
list during search (higher → better recall, slower queries).
**IVF** (inverted file) clusters the vectors with k-means into nlist
lists; a query is compared to the centroids, then only to the vectors in the
**nprobe** nearest lists. Higher nprobe → better recall, slower.

**(c)**

    centroid comparisons = 1,000
    vectors per list     = 1,000,000 / 1,000 = 1,000
    probed vectors       = 10 × 1,000 = 10,000
    total ≈ 11,000 vs 1,000,000 brute force → about 91 times fewer (1.1%)

**(d) Hybrid search** runs a sparse keyword retriever (BM25/TF-IDF) and a
dense embedding retriever and merges the lists, e.g. by reciprocal rank
fusion score = Σ 1/(k + rank) or a weighted sum of normalised scores.
Example (new example): the query "printer error E1043 won't print". BM25
finds documents with the exact code "E1043" (embeddings blur rare codes);
the dense retriever finds "printer fails to start a job" (a paraphrase with
no shared words). Fused, the results cover both.

</details>

### Section B, Q16 — RAG chunking and failure diagnosis · block 11

> A university builds a RAG assistant for its policy documents. (a) A document
> has 2,000 tokens, the chunk size is 300 and the overlap is 50 tokens (the
> last chunk may be shorter). How many chunks are created? (b) Diagnose the
> likely stage and give a fix for each symptom: (i) the answer is correct but
> cites an outdated policy; (ii) the correct policy is in the corpus but never
> retrieved for paraphrased queries; (iii) retrieved context is correct but
> the answer adds unsupported details; (iv) answers are cut off because the
> prompt exceeds the context window. (c) Name two advanced RAG techniques and
> explain how they help.

<details><summary>Model answer</summary>

**(a)** Each new chunk starts 300 − 50 = 250 tokens after the previous one.

    chunk 1: 0–300      chunk 5: 1000–1300
    chunk 2: 250–550    chunk 6: 1250–1550
    chunk 3: 500–800    chunk 7: 1500–1800
    chunk 4: 750–1050   chunk 8: 1750–2000 (250 tokens, shorter)
    formula: ⌈(L − overlap) / (size − overlap)⌉ = ⌈1950 / 250⌉ = ⌈7.8⌉ = 8 chunks

**(b)**

| Symptom | Stage | Fix |
| --- | --- | --- |
| (i) correct but cites an outdated policy | ingestion / indexing (stale or duplicate versions) | remove or re-index old versions; store effective-date and version metadata and filter or boost the latest |
| (ii) never retrieved for paraphrases | retrieval (sparse keyword match or weak embeddings) | dense or hybrid retrieval with a better embedding model; query rewriting/expansion; rerank |
| (iii) adds unsupported details | generation (faithfulness) | prompt "answer only from the context, say I don't know", require citations, lower temperature, a faithfulness check before returning |
| (iv) cut off, prompt too long | context construction | fewer or smaller chunks after reranking, compress or summarise context, budget tokens (template + chunks + answer reserve ≤ window) |

**(c)** Any two: **query rewriting / HyDE** (turn a vague or follow-up
question into a standalone query, or embed a hypothetical answer) improves
recall; **cross-encoder reranking** puts the truly relevant chunks first so
fewer are needed; **parent–child (small-to-big) chunks** match on small
chunks but give the LLM the surrounding section; **multi-hop / iterative
retrieval** retrieves again using what was found, for questions that need
two documents; **self-RAG / corrective RAG** lets the model judge whether
the retrieved context is good enough and retrieve again if not.

</details>

### Section B, Q17 — ROUGE-1 and choosing a metric · block 12

> A summarisation system produces the candidate "the cat is on the mat today"
> for the reference "the cat sat on the mat". (a) Compute ROUGE-1 precision,
> recall and F1. (b) Compare BLEU, ROUGE and BERTScore and say when each is
> appropriate. (c) Explain why human evaluation and LLM-as-a-judge are still
> needed, and give one weakness of each.

<details><summary>Model answer</summary>

**(a)** Candidate: 7 words; reference: 6 words. Clipped unigram overlap:

| Word | in candidate | in reference | overlap |
| --- | --- | --- | --- |
| the | 2 | 2 | 2 |
| cat | 1 | 1 | 1 |
| on | 1 | 1 | 1 |
| mat | 1 | 1 | 1 |
| is, today | 1 each | 0 | 0 |
| sat | 0 | 1 | 0 |

    overlap = 5
    ROUGE-1 precision = 5/7 = 0.714
    ROUGE-1 recall    = 5/6 = 0.833
    ROUGE-1 F1        = 2PR/(P + R) = 2(0.714)(0.833)/(1.548) = 0.769

**(b)**

| Metric | What it measures | Use for |
| --- | --- | --- |
| BLEU | clipped n-gram **precision** (n = 1–4, geometric mean) × brevity penalty | machine translation, against one or more references |
| ROUGE | n-gram / longest-common-subsequence **recall** (ROUGE-1, -2, -L) | summarisation: did the summary cover the reference content? |
| BERTScore | cosine similarity of contextual BERT token embeddings, greedily matched (P, R, F1) | paraphrase-heavy outputs, where the same meaning uses different words |

BLEU and ROUGE reward exact words only ("sat" ≠ "is"), so a correct
paraphrase scores low; BERTScore handles synonyms but still cannot check
facts.

**(c)** Overlap metrics do not measure factual correctness, helpfulness,
safety or coherence, and open-ended answers have many valid forms. **Human
evaluation** is the gold standard but is slow, costly and inconsistent
between annotators. **LLM-as-a-judge** is cheap and scalable but biased
(prefers longer answers, the first position, its own style) and can be
wrong on facts, so it must be validated against human ratings.

</details>

### Section B, Q18 — Hallucination in a medical chatbot · block 12

> A hospital plans a medical question-answering chatbot built on an LLM.
> (a) Define hallucination and distinguish intrinsic from extrinsic
> hallucination and factuality from faithfulness, with an example of each.
> (b) Explain three causes of hallucination. (c) Design a pipeline to detect
> and reduce hallucinations (retrieval, prompting, decoding, verification,
> human review) and explain how you would measure its success.

<details><summary>Model answer</summary>

**(a) Hallucination:** fluent, confident output that is not supported by the
source or not true. Examples below use the context "Paracetamol: adult
maximum 4 g per day."

- **Intrinsic** (contradicts the given source): "The adult maximum is 8 g
  per day."
- **Extrinsic** (adds content the source cannot confirm or deny): "It was
  first sold in 1955 and is safe in all pregnancies."
- **Faithfulness** = consistency with the provided context; **factuality** =
  consistency with real-world knowledge. If an outdated leaflet in the
  context says "maximum 6 g" and the bot repeats it, the answer is faithful
  but not factual; if the bot ignores the context and states a correct fact
  from memory that the context does not contain, it is factual but not
  faithful.

**(b) Causes** (any three): training data with errors or outdated facts;
the next-token objective rewards fluent, likely text, not truth; knowledge
gaps or a training cut-off, with no "I don't know" behaviour; exposure bias
in decoding (an early wrong token is built upon) and high-temperature
sampling; retrieval returning wrong or no context; instruction tuning that
rewards always answering.

**(c) Pipeline.**

1. **Retrieval:** RAG over approved, dated medical guidelines; hybrid search
   + reranking; show sources.
2. **Prompting:** "Answer only from the context; cite the passage; if the
   context does not answer, say so and refer to a clinician."
3. **Decoding:** low temperature / greedy for factual answers; limit length.
4. **Verification:** a second model or NLI checker tests each claim against
   the retrieved passages (claim-level faithfulness); flag unsupported or
   low-confidence claims; self-consistency (sample several answers and check
   agreement).
5. **Human review:** clinicians review flagged answers and a random sample;
   high-risk topics (dosage, emergencies) always go to a human.

**Measuring success:** faithfulness score (fraction of claims supported by
context), hallucination rate on a gold medical QA set, answer correctness
judged by clinicians, context precision/recall of retrieval, refusal rate on
unanswerable questions, and the rate of harmful errors in production
monitoring, tracked before and after each change.

</details>

---

## Practice Worksheet (12 problems)

Source: `sources/nlp/raw/NLP_Practice_Worksheet (2).pdf`, pp. 1–9. Four
sections: A, sinusoidal positional encoding and attention (Q1–Q3);
B, seq2seq and Luong attention (Q4–Q6); C, BERT NER metrics and masked
language modelling (Q7–Q9); D, integrated problems (Q10–Q12). Within a
section the three problems repeat the same parts with new numbers, so the
proofs are written out in full once (Q1, Q4, Q7) and referred to after that.

Common setting for Q1–Q3 (worksheet p. 1): d_model = d_k = 4, so

    PE_p = [sin p, cos p, sin(0.01p), cos(0.01p)]ᵀ        (radians)

Positional-only attention: x_j = PE_j, q = W_Q x_p, k_j = W_K x_j,
logit ℓ_j = qᵀk_j / √d_k = qᵀk_j / 2, α_j = softmax_j(ℓ_j). First
W_Q = W_K = I₄; later W_K = diag(R, I₂) with R = [[0, −1], [1, 0]].

### Q1 — PE dot product and direction, query at p = 2 · block 05

> Query at position p = 2 attending to keys at j ∈ {0, 1, 2, 3, 4}, with
> k = j − p. (a) Compute PE₂ and PE₅. (b) Prove PE_pᵀPE_(p+k) = cos k +
> cos(0.01k) for any p, k, and verify it for p = 2, k = 3. (c) Explain why it
> depends only on k. (d) With W_Q = W_K = I₄, compute the scaled logits and the
> attention weights for all five keys. (e) Identify the left–right symmetry
> and why it is a limitation. (f) With W_K = diag(R, I₂), derive the first two
> dimensions' contribution to qᵀk_j and simplify it to a function of k.
> (g) Recompute the logits and weights and explain how the asymmetric
> projection distinguishes left from right.

<details><summary>Model answer</summary>

**(a)**

    PE₂ = [sin 2, cos 2, sin 0.02, cos 0.02] = [ 0.9093, −0.4161, 0.0200, 0.9998]
    PE₅ = [sin 5, cos 5, sin 0.05, cos 0.05] = [−0.9589,  0.2837, 0.0500, 0.9988]

**(b) Proof.** Group the four terms into the two frequency pairs (ω = 1 and
ω = 0.01):

    PE_pᵀPE_(p+k) = [sin p·sin(p+k) + cos p·cos(p+k)]
                  + [sin 0.01p·sin 0.01(p+k) + cos 0.01p·cos 0.01(p+k)]

By cos(A − B) = cos A cos B + sin A sin B, each bracket equals the cosine of
the angle difference: cos((p + k) − p) = cos k and cos(0.01k). Hence
PE_pᵀPE_(p+k) = cos k + cos(0.01k). ∎

**Check, p = 2, k = 3:**

    PE₂ᵀPE₅ = (0.9093)(−0.9589) + (−0.4161)(0.2837) + (0.0200)(0.0500) + (0.9998)(0.9988)
            = −0.8719 − 0.1181 + 0.0010 + 0.9986 = 0.0096
    cos 3 + cos 0.03 = −0.9900 + 0.9996 = 0.0096 ✓

**(c)** In the proof p cancels inside cos((p + k) − p): each frequency pair
of PE_(p+k) is PE_p's pair rotated by a fixed angle ωk, and the dot product of
two vectors of fixed length depends only on the angle between them. So the
similarity of two positions depends on their distance, not on where they sit.

**(d)** ℓ_j = (cos k + cos 0.01k) / 2.

| j | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| k | −2 | −1 | 0 | 1 | 2 |
| ℓ_j | 0.2918 | 0.7701 | 1.0000 | 0.7701 | 0.2918 |
| α_j | 0.1378 | 0.2223 | 0.2798 | 0.2223 | 0.1378 |

(softmax: e^ℓ = 1.3389, 2.1600, 2.7183, 2.1600, 1.3389; sum 9.7161.)

**(e)** cos is even, cos(−k) = cos k, so keys at k and −k get identical
logits and weights (j = 1 and 3; j = 0 and 4). The model can tell how far a
key is but not whether it is before or after the query, so it cannot
distinguish e.g. "the word just before me" from "the word just after me",
which matters for word order (subject before verb, "not good" vs "good
not").

**(f)** q = PE_p, so its first two entries are (sin p, cos p). The first two
entries of k_j = W_K PE_j are R (sin j, cos j)ᵀ = (−cos j, sin j). Their
contribution:

    sin p·(−cos j) + cos p·sin j = sin j cos p − cos j sin p = sin(j − p) = sin k

The last two dimensions are unchanged and give cos(0.01k), so
qᵀk_j = sin k + cos(0.01k).

**(g)** ℓ_j = (sin k + cos 0.01k) / 2.

| j | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| k | −2 | −1 | 0 | 1 | 2 |
| ℓ_j | 0.0453 | 0.0792 | 0.5000 | 0.9207 | 0.9545 |
| α_j | 0.1177 | 0.1218 | 0.1855 | 0.2826 | 0.2923 |

sin is odd, sin(−k) = −sin k, so keys to the right (k > 0, sin k > 0 for
k < π) get larger logits than the keys the same distance to the left. The
rotation R makes W_K asymmetric, which turns the even function cos k into
the odd function sin k: the score now carries the *sign* of the
displacement.

</details>

### Q2 — PE dot product and direction, query at p = 5 · block 05

> Same parts as Q1 with p = 5 and keys j ∈ {2, 4, 5, 6, 8}: (a) compute PE₃ and
> PE₅; (b) prove the identity and verify it for p = 3, k = 2; (c)–(g) as in Q1.

<details><summary>Model answer</summary>

**(a)**

    PE₃ = [ 0.1411, −0.9900, 0.0300, 0.9996]
    PE₅ = [−0.9589,  0.2837, 0.0500, 0.9988]

**(b)** Proof as in Q1(b). Check, p = 3, k = 2:

    PE₃ᵀPE₅ = (0.1411)(−0.9589) + (−0.9900)(0.2837) + (0.0300)(0.0500) + (0.9996)(0.9988)
            = −0.1353 − 0.2809 + 0.0015 + 0.9984 = 0.5837
    cos 2 + cos 0.02 = −0.4161 + 0.9998 = 0.5837 ✓

**(c)** As Q1(c): p cancels, only the offset k = 2 remains.

**(d)** ℓ_j = (cos k + cos 0.01k)/2:

| j | 2 | 4 | 5 | 6 | 8 |
| --- | --- | --- | --- | --- | --- |
| k | −3 | −1 | 0 | 1 | 3 |
| ℓ_j | 0.0048 | 0.7701 | 1.0000 | 0.7701 | 0.0048 |
| α_j | 0.1111 | 0.2387 | 0.3004 | 0.2387 | 0.1111 |

**(e)** j = 4 and j = 6 (|k| = 1) tie, and j = 2 and j = 8 (|k| = 3) tie:
the even cosine hides the direction (same limitation as Q1(e)).

**(f)** As Q1(f): first-two-dimension contribution = sin(j − p) = sin k.

**(g)** ℓ_j = (sin k + cos 0.01k)/2:

| j | 2 | 4 | 5 | 6 | 8 |
| --- | --- | --- | --- | --- | --- |
| k | −3 | −1 | 0 | 1 | 3 |
| ℓ_j | 0.4292 | 0.0792 | 0.5000 | 0.9207 | 0.5703 |
| α_j | 0.1797 | 0.1266 | 0.1929 | 0.2938 | 0.2070 |

At each distance the right-hand key wins (0.2938 > 0.1266 at |k| = 1;
0.2070 > 0.1797 at |k| = 3), because sin k > 0 for k = 1, 3 and < 0 for
k = −1, −3. Note that the far-left key (k = −3) still beats the near-left
key (k = −1), since sin(−3) = −0.14 is less negative than sin(−1) = −0.84:
the score is periodic in k, not monotonic.

</details>

### Q3 — PE dot product and direction, query at p = 4 · block 05

> Same parts as Q1 with p = 4 and keys j ∈ {0, 2, 4, 6, 8}: (a) compute PE₁ and
> PE₅; (b) verify the identity for p = 1, k = 4; (f) also state how the
> contribution changes if R is replaced by Rᵀ; (g) also state which key at
> |k| = 4 gets more weight, and whether the model can reliably tell left from
> right at all distances.

<details><summary>Model answer</summary>

**(a)**

    PE₁ = [0.8415, 0.5403, 0.0100, 1.0000]
    PE₅ = [−0.9589, 0.2837, 0.0500, 0.9988]

**(b)** Proof as in Q1(b). Check, p = 1, k = 4:

    PE₁ᵀPE₅ = (0.8415)(−0.9589) + (0.5403)(0.2837) + (0.0100)(0.0500) + (1.0000)(0.9988)
            = −0.8069 + 0.1533 + 0.0005 + 0.9988 = 0.3456
    cos 4 + cos 0.04 = −0.6536 + 0.9992 = 0.3456 ✓

**(c)** As Q1(c).

**(d)** ℓ_j = (cos k + cos 0.01k)/2:

| j | 0 | 2 | 4 | 6 | 8 |
| --- | --- | --- | --- | --- | --- |
| k | −4 | −2 | 0 | 2 | 4 |
| ℓ_j | 0.1728 | 0.2918 | 1.0000 | 0.2918 | 0.1728 |
| α_j | 0.1529 | 0.1722 | 0.3497 | 0.1722 | 0.1529 |

**(e)** Mirror pairs (0, 8) and (2, 6) tie, as in Q1(e).

**(f)** With R: sin(j − p) = sin k (Q1(f)). With Rᵀ = [[0, 1], [−1, 0]]:
Rᵀ(sin j, cos j)ᵀ = (cos j, −sin j), and

    sin p·cos j − cos p·sin j = sin(p − j) = −sin k

so the preference flips: whichever side R favoured, Rᵀ favours the other.

**(g)** ℓ_j = (sin k + cos 0.01k)/2:

| j | 0 | 2 | 4 | 6 | 8 |
| --- | --- | --- | --- | --- | --- |
| k | −4 | −2 | 0 | 2 | 4 |
| ℓ_j | 0.8780 | 0.0453 | 0.5000 | 0.9545 | 0.1212 |
| α_j | 0.2726 | 0.1185 | 0.1868 | 0.2943 | 0.1279 |

At |k| = 2 the right key wins (0.2943 > 0.1185). At |k| = 4 the **left**
key (j = 0, 0.2726) beats the right key (j = 8, 0.1279), because
sin 4 = −0.757 < 0 and sin(−4) = +0.757. So the model cannot reliably tell
left from right at all distances: sin k changes sign every π ≈ 3.14
positions, so with this single frequency the "direction" signal flips with
distance. Real models use many frequencies (and learned projections) to
make direction unambiguous over the needed range.

</details>

Common setting for Q4–Q6 (worksheet pp. 2–3): Luong dot-product attention,
e_i = sᵀh_i, a_i = exp(e_i) / Σ_j exp(e_j), c = Σ_i a_i h_i; rescaled
scores e′ = λe give a′ = softmax(e′).

### Q4 — Luong attention, Jacobian and softmax scaling (T = 3) · block 04

> s = (2, 1); h₁ = (1, 0), h₂ = (0, 1), h₃ = (1, 1). (a) Compute e_i and a_i.
> (b) Compute c. (c) Prove ∂c/∂e_k = a_k(h_k − c). (d) Evaluate ∂c/∂e₃.
> (e) (i) Divide the scores by τ = 2 and recompute the softmax; (ii) multiply
> them by λ = 3; (iii) for case (ii) compute ∂a′_i/∂e_i for the index with
> the smallest original score and compare with a_i(1 − a_i); (iv) compare the
> three distributions and explain the effect on gradients. (f) Prove
> Var(qᵀk) = d_k for independent zero-mean unit-variance components.
> (g) Give the standard deviation of qᵀk for d_k = 64 and after dividing by
> √d_k; then for T = 25 encoder states of dimension d = 128, compare the
> encoder values accessible through attention with a single context vector.

<details><summary>Model answer</summary>

**(a)**

    e₁ = 2·1 + 1·0 = 2,   e₂ = 2·0 + 1·1 = 1,   e₃ = 2·1 + 1·1 = 3
    exp: e² = 7.389, e¹ = 2.718, e³ = 20.086; sum = 30.193
    a = (0.2447, 0.0900, 0.6652)

**(b)** c = 0.2447(1, 0) + 0.0900(0, 1) + 0.6652(1, 1) = **(0.9100, 0.7553)**.

**(c) Proof.** Softmax derivative: ∂a_i/∂e_k = a_i(δ_ik − a_k), where δ_ik = 1
if i = k, else 0. Then

    ∂c/∂e_k = Σ_i (∂a_i/∂e_k) h_i = Σ_i a_i(δ_ik − a_k) h_i
            = a_k h_k − a_k Σ_i a_i h_i = a_k (h_k − c).   ∎

Meaning: raising one score pulls c towards that state, in proportion to its
weight.

**(d)** ∂c/∂e₃ = 0.6652 × ((1, 1) − (0.9100, 0.7553)) = 0.6652 × (0.0900, 0.2447)
= **(0.0599, 0.1628)** (checked by finite differences).

**(e)**

    (i)  e/2 = (1, 0.5, 1.5)  → a = (0.3072, 0.1863, 0.5065)   flatter
    (ii) 3e  = (6, 3, 9)      → a′ = (0.0473, 0.0024, 0.9503)  almost one-hot
    (iii) smallest original score: e₂ = 1. By the chain rule
          ∂a′₂/∂e₂ = λ·a′₂(1 − a′₂) = 3 × 0.0024 × 0.9976 = 0.0071
          original: a₂(1 − a₂) = 0.0900 × 0.9100 = 0.0819  (about 11 times larger)

(iv) Dividing by τ flattens the distribution; multiplying by λ sharpens it
until the top state takes 95% of the weight. Softmax depends only on score
*differences*, and λ multiplies the differences, so large magnitudes push it
towards one-hot. A saturated softmax has derivatives a(1 − a) ≈ 0 for every
non-dominant position (and also for the dominant one, as a → 1), so almost
no gradient reaches those positions and they stop learning.

**(f) Proof.** qᵀk = Σ_(i=1..d_k) q_i k_i. For each term, independence gives
E[q_i k_i] = E[q_i]E[k_i] = 0 and
Var(q_i k_i) = E[q_i² k_i²] − 0 = E[q_i²]E[k_i²] = 1 × 1 = 1. The d_k terms are
independent, so variances add: Var(qᵀk) = d_k. ∎

**(g)** std(qᵀk) = √64 = **8**; after dividing by √d_k = 8 the standard
deviation is **1**. Counting only encoder hidden-state numbers (not weights):
attention can read all T × d = 25 × 128 = **3,200** values, while a single
fixed context vector holds **128**, i.e. 25 times fewer, whatever the
sentence length. This is the information bottleneck attention removes.

</details>

### Q5 — Luong attention, Jacobian and softmax scaling (T = 4) · block 04

> s = (1.0, 0.5); h₁ = (1, 2), h₂ = (0, 1), h₃ = (−1, 1), h₄ = (2, 0). Same parts
> as Q4 with ∂c/∂e₄, τ = 4, λ = 2, d_k = 256, and T = 40 states of dimension
> d = 512.

<details><summary>Model answer</summary>

**(a)**

    e = (1 + 1, 0 + 0.5, −1 + 0.5, 2 + 0) = (2, 0.5, −0.5, 2)
    exp = (7.389, 1.649, 0.607, 7.389); sum = 17.033
    a = (0.4338, 0.0968, 0.0356, 0.4338)

**(b)** c = 0.4338(1, 2) + 0.0968(0, 1) + 0.0356(−1, 1) + 0.4338(2, 0)
= **(1.2658, 1.0000)**.

**(c)** Proof as in Q4(c).

**(d)** ∂c/∂e₄ = 0.4338 × ((2, 0) − (1.2658, 1.0000)) = 0.4338 × (0.7342, −1.0000)
= **(0.3185, −0.4338)**.

**(e)**

    (i)  e/4 = (0.5, 0.125, −0.125, 0.5) → (0.3103, 0.2133, 0.1661, 0.3103)
    (ii) 2e  = (4, 1, −1, 4)             → (0.4863, 0.0242, 0.0033, 0.4863)
    (iii) smallest original score: e₃ = −0.5
          ∂a′₃/∂e₃ = 2 × 0.0033 × 0.9967 = 0.0065
          original a₃(1 − a₃) = 0.0356 × 0.9644 = 0.0343  (about 5 times larger)

(iv) As Q4(e)(iv). Here two states tie for the top score, so scaling by 2
concentrates the mass on both of them (0.486 each) and starves h₂ and h₃.

**(f)** Proof as in Q4(f).

**(g)** std = √256 = **16**, and **1** after dividing by 16. Attention can
read T × d = 40 × 512 = **20,480** encoder values versus **512** in one
context vector (40 times more).

</details>

### Q6 — Luong attention, Jacobian and softmax scaling (T = 3, second set) · block 04

> s = (0.5, 1.0); h₁ = (2, 1), h₂ = (−1, 2), h₃ = (0, −1). Same parts as Q4 with
> ∂c/∂e₂, τ = 2, λ = 3, d_k = 100, and T = 15 states of dimension d = 256.

<details><summary>Model answer</summary>

**(a)**

    e = (1 + 1, −0.5 + 2, 0 − 1) = (2, 1.5, −1)
    exp = (7.389, 4.482, 0.368); sum = 12.239
    a = (0.6037, 0.3662, 0.0301)

**(b)** c = 0.6037(2, 1) + 0.3662(−1, 2) + 0.0301(0, −1) = **(0.8413, 1.3061)**.

**(c)** Proof as in Q4(c).

**(d)** ∂c/∂e₂ = 0.3662 × ((−1, 2) − (0.8413, 1.3061)) = 0.3662 × (−1.8413, 0.6939)
= **(−0.6743, 0.2541)**.

**(e)**

    (i)  e/2 = (1, 0.75, −0.5) → (0.4995, 0.3890, 0.1115)
    (ii) 3e  = (6, 4.5, −3)    → (0.8175, 0.1824, 0.0001)
    (iii) smallest original score: e₃ = −1
          ∂a′₃/∂e₃ = 3 × 0.0001 × 0.9999 ≈ 0.0003
          original a₃(1 − a₃) = 0.0301 × 0.9699 = 0.0292  (about 100 times larger)

(iv) As Q4(e)(iv): h₃'s weight drops from 3% to 0.01% and its gradient
almost disappears.

**(f)** Proof as in Q4(f).

**(g)** std = √100 = **10**, and **1** after scaling. Attention: T × d =
15 × 256 = **3,840** values versus **256** in one context vector (15 times
more).

</details>

Common setting for Q7–Q9 (worksheet p. 5): rows = actual, columns =
predicted. P = TP/(TP + FP) (divide by the **column** total),
R = TP/(TP + FN) (divide by the **row** total), F1 = 2PR/(P + R),
F_β = (1 + β²)PR/(β²P + R). Macro = unweighted mean over classes;
weighted-F1 weights each class's F1 by its support (row total); micro-F1
pools all counts (for single-label classification it equals accuracy). MLM:
15% of tokens are targets; of these 80% [MASK], 10% random, 10% unchanged;
natural logs.

### Q7 — NER metrics and BERT masking counts (N = 2000) · block 06

> Confusion matrix (rows actual, columns predicted):
>
>     Actual \ Predicted   PER   ORG   LOC
>     PER                   86     6     8
>     ORG                   10    64    16
>     LOC                    7    13    40
>
> Part A: (a) precision, recall and F1 per class; (b) macro-P, macro-R,
> macro-F1, weighted-F1, micro-F1; (c) F1 of macro-P and macro-R, and why it
> differs from macro-F1; (d) F2 for LOC, and whether F2 favours precision or
> recall. Part B, N = 2000 tokens per epoch: (i) expected targets, [MASK],
> random and unchanged tokens; (ii) P(target | not [MASK]); (iii)
> P(randomly replaced | not [MASK]); (iii) loss with p_correct = 0.4: total,
> per target, perplexity; (iv) a left-to-right LM predicts every token for
> 2 epochs: how many BERT epochs give as many targets?

<details><summary>Model answer</summary>

**(a)** Column totals (predicted): PER 103, ORG 83, LOC 64. Row totals
(actual): PER 100, ORG 90, LOC 60.

| Class | TP | P = TP/col | R = TP/row | F1 |
| --- | --- | --- | --- | --- |
| PER | 86 | 86/103 = 0.8350 | 86/100 = 0.8600 | 0.8473 |
| ORG | 64 | 64/83 = 0.7711 | 64/90 = 0.7111 | 0.7399 |
| LOC | 40 | 40/64 = 0.6250 | 40/60 = 0.6667 | 0.6452 |

**(b)**

    macro-P  = (0.8350 + 0.7711 + 0.6250)/3 = 0.7437
    macro-R  = (0.8600 + 0.7111 + 0.6667)/3 = 0.7459
    macro-F1 = (0.8473 + 0.7399 + 0.6452)/3 = 0.7441
    weighted-F1 = (100·0.8473 + 90·0.7399 + 60·0.6452)/250 = 0.7601
    micro-F1 = Σ TP / total = 190/250 = 0.7600

**(c)** F1(macro-P, macro-R) = 2(0.7437)(0.7459)/(0.7437 + 0.7459) =
**0.7448**, slightly above macro-F1 = 0.7441. F1 is a harmonic mean, a
non-linear function, so "F1 of the averages" ≠ "average of the F1s"; the
gap grows when a class's precision and recall are far apart (the harmonic
mean punishes that imbalance per class, but averaging first hides it).

**(d)** F2_LOC = 5PR/(4P + R) = 5(0.625)(0.6667)/(2.5 + 0.6667) = **0.6579**.
β = 2 weights recall as twice as important as precision, so F2 favours
**recall** (it is above F1 = 0.6452 here because R > P).

**Part B (N = 2000).**

    (i)   targets   = 0.15 × 2000 = 300
          [MASK]    = 0.8 × 300   = 240
          random    = 0.1 × 300   = 30
          unchanged = 0.1 × 300   = 30
    (ii)  not [MASK] = 2000 − 240 = 1760 tokens, of which 30 + 30 = 60 are targets
          P(target | not [MASK]) = 60/1760 = 0.0341
    (iii) P(random | not [MASK]) = 30/1760 = 0.0170
    (iii) L_target = −ln 0.4 = 0.9163
          total    = 300 × 0.9163 = 274.89
          perplexity = e^0.9163 = 1/0.4 = 2.5
    (iv)  LM targets = 2 × 2000 = 4000; BERT gives 300 per epoch
          4000/300 = 13.3 → about 13–14 BERT epochs

</details>

### Q8 — NER metrics and BERT masking counts (N = 1200) · block 06

> Confusion matrix (rows actual, columns predicted):
>
>     Actual \ Predicted   PER   ORG   LOC
>     PER                   52     9     4
>     ORG                   11    71     8
>     LOC                    6    14    25
>
> Part A (a)–(d) as in Q7 (F2 for LOC). Part B, N = 1200: (i) as Q7;
> (ii) P(target left unchanged | not [MASK]); (iii) P(randomly replaced |
> the visible token differs from the original); (iii) loss with
> p_correct = 0.25; (iv) the LM runs 3 epochs.

<details><summary>Model answer</summary>

**(a)** Column totals: PER 69, ORG 94, LOC 37. Row totals: PER 65, ORG 90,
LOC 45.

| Class | TP | P | R | F1 |
| --- | --- | --- | --- | --- |
| PER | 52 | 52/69 = 0.7536 | 52/65 = 0.8000 | 0.7761 |
| ORG | 71 | 71/94 = 0.7553 | 71/90 = 0.7889 | 0.7717 |
| LOC | 25 | 25/37 = 0.6757 | 25/45 = 0.5556 | 0.6098 |

**(b)**

    macro-P = 0.7282   macro-R = 0.7148   macro-F1 = 0.7192
    weighted-F1 = (65·0.7761 + 90·0.7717 + 45·0.6098)/200 = 0.7367
    micro-F1 = 148/200 = 0.7400

**(c)** F1(0.7282, 0.7148) = **0.7214** > macro-F1 0.7192; the gap comes
mostly from LOC, whose P and R differ by 0.12 (reason as in Q7(c)).

**(d)** F2_LOC = 5(0.6757)(0.5556)/(4(0.6757) + 0.5556) = **0.5760**,
below F1 = 0.6098 because LOC's recall is its weak side; F2 favours recall.

**Part B (N = 1200).**

    (i)   targets 180; [MASK] 144; random 18; unchanged 18
    (ii)  P(unchanged target | not [MASK]) = 18/(1200 − 144) = 18/1056 = 0.0170
    (iii) visible token differs = [MASK] or random = 144 + 18 = 162
          P(random | differs) = 18/162 = 0.1111
    (iii) L_target = −ln 0.25 = 1.3863; total = 180 × 1.3863 = 249.53;
          perplexity = 1/0.25 = 4
    (iv)  LM: 3 × 1200 = 3600 targets; 3600/180 = 20 BERT epochs

</details>

### Q9 — NER metrics and BERT masking counts (N = 5000) · block 06

> Confusion matrix (rows actual, columns predicted):
>
>     Actual \ Predicted   PER   ORG   LOC
>     PER                   45     5    10
>     ORG                    8    38    14
>     LOC                   12     9    59
>
> Part A (a)–(d) as in Q7 (F2 for ORG). Part B, N = 5000: (i) as Q7;
> (ii) P(target | not [MASK]); (iii) P(randomly replaced | target and not
> [MASK]); (iii) loss with p_correct = 0.2; (iv) the LM runs 2 epochs.

<details><summary>Model answer</summary>

**(a)** Column totals: PER 65, ORG 52, LOC 83. Row totals: PER 60, ORG 60,
LOC 80.

| Class | TP | P | R | F1 |
| --- | --- | --- | --- | --- |
| PER | 45 | 45/65 = 0.6923 | 45/60 = 0.7500 | 0.7200 |
| ORG | 38 | 38/52 = 0.7308 | 38/60 = 0.6333 | 0.6786 |
| LOC | 59 | 59/83 = 0.7108 | 59/80 = 0.7375 | 0.7239 |

**(b)**

    macro-P = 0.7113   macro-R = 0.7069   macro-F1 = 0.7075
    weighted-F1 = (60·0.7200 + 60·0.6786 + 80·0.7239)/200 = 0.7091
    micro-F1 = 142/200 = 0.7100

**(c)** F1(0.7113, 0.7069) = **0.7091** > macro-F1 0.7075 (reason as in
Q7(c); ORG's P–R gap of 0.10 drives it).

**(d)** F2_ORG = 5(0.7308)(0.6333)/(4(0.7308) + 0.6333) = **0.6507**, below
F1 = 0.6786 because ORG's recall is lower than its precision; F2 favours
recall.

**Part B (N = 5000).**

    (i)   targets 750; [MASK] 600; random 75; unchanged 75
    (ii)  P(target | not [MASK]) = (75 + 75)/(5000 − 600) = 150/4400 = 0.0341
    (iii) P(random | target and not [MASK]) = 75/150 = 0.5
    (iii) L_target = −ln 0.2 = 1.6094; total = 750 × 1.6094 = 1207.08;
          perplexity = 1/0.2 = 5
    (iv)  LM: 2 × 5000 = 10,000 targets; 10,000/750 = 13.3 BERT epochs

</details>

### Q10 — Integrated: PE encoder states with Luong attention · block 04/05

> Luong dot-product attention without scaling; encoder states h_j = PE_j for
> j = 3, 4, 5 (d_model = 4 as in Section A); query s = PE₄; e_j = sᵀh_j,
> a_j = softmax(e_j), c = Σ a_j h_j. (a) Compute h₃, h₄, h₅. (b) Prove
> PE_pᵀPE_(p+k) = cos k + cos(0.01k), use it for e₃, e₄, e₅, and check e₃
> directly. (c) Compute the weights and the 4-D context vector. (d) Prove
> ∂c/∂e_k = a_k(h_k − c) and evaluate it for k = 4. (e) With
> e′_j = sᵀW_K h_j, W_K = diag(R, I₂), derive e′_j as a function of
> k = j − 4. (f) Compute a′_j and c′. Which neighbour is attended to more, and
> why can the scores of (b) not make that distinction?

<details><summary>Model answer</summary>

**(a)**

    h₃ = PE₃ = [ 0.1411, −0.9900, 0.0300, 0.9996]
    h₄ = PE₄ = [−0.7568, −0.6536, 0.0400, 0.9992]
    h₅ = PE₅ = [−0.9589,  0.2837, 0.0500, 0.9988]

**(b)** Proof as in Q1(b). With p = 4: e₃ (k = −1) = cos 1 + cos 0.01 =
0.5403 + 1.0000 = **1.5403**; e₄ (k = 0) = 1 + 1 = **2**; e₅ (k = 1) =
**1.5403**. Direct check of e₃:

    PE₄ᵀPE₃ = (−0.7568)(0.1411) + (−0.6536)(−0.9900) + (0.0400)(0.0300) + (0.9992)(0.9996)
            = −0.1068 + 0.6471 + 0.0012 + 0.9988 = 1.5403 ✓

**(c)**

    exp = (4.666, 7.389, 4.666); sum = 16.721
    a = (0.2790, 0.4419, 0.2790)
    c = 0.2790 h₃ + 0.4419 h₄ + 0.2790 h₅ = (−0.5626, −0.4860, 0.0400, 0.9992)

**(d)** Proof as in Q4(c). For k = 4:

    ∂c/∂e₄ = 0.4419 × (h₄ − c) = 0.4419 × (−0.1942, −0.1676, 0.0000, 0.0000)
           = (−0.0858, −0.0741, 0.0000, 0.0000)

(The last two entries are ≈ 0 because the slow frequency barely changes
between positions 3 and 5.)

**(e)** As in Q1(f): the first two dimensions give
(sin 4, cos 4)·(−cos j, sin j) = sin(j − 4) = sin k; the last two give
cos(0.01k). So **e′_j = sin k + cos(0.01k)** (no scaling here):
e′₃ = −0.8415 + 1.0000 = 0.1585, e′₄ = 1.0000, e′₅ = 0.8415 + 1.0000 = 1.8414.

**(f)**

    exp = (1.172, 2.718, 6.306); sum = 10.196
    a′ = (0.1149, 0.2666, 0.6185)
    c′ = (−0.7786, −0.1126, 0.0450, 0.9990)

The **right** neighbour (j = 5) gets 0.6185, over five times the left
neighbour's 0.1149. In (b) the scores depend on cos k, which is even, so
k = −1 and k = +1 score the same (1.5403) and the weights are tied; only the
asymmetric W_K turns the score into the odd function sin k, which carries
direction.

</details>

### Q11 — Integrated: MLM softmax, temperature and attention scaling · block 06/05

> BERT trained on N = 1600 tokens with 15% / 80% / 10% / 10% masking. At one
> [MASK] position the logits over (w₁, w₂, w₃, w₄) are z = (3, 2, 0, −1) and
> the correct word is w₂. (a) Expected targets, [MASK], random and unchanged
> tokens. (b) p_correct, L_target, the perplexity if every target had this
> loss, and the expected total MLM loss. (c) Divide the logits by 2 and,
> separately, multiply them by 2; recompute the softmax and p_correct.
> (d) With z′ = 2z, compute ∂a′₁/∂z₁ (chain rule) and compare with
> a₁(1 − a₁); explain what happens to non-dominant words' gradients.
> (e) Prove Var(qᵀk) = d_k, give the standard deviation for d_k = 64, and
> relate dividing by √d_k to (c)–(d).

<details><summary>Model answer</summary>

**(a)** targets = 0.15 × 1600 = **240**; [MASK] = **192**; random = **24**;
unchanged = **24**.

**(b)**

    exp(z) = (20.086, 7.389, 1.000, 0.368); sum = 28.843
    p = (0.6964, 0.2562, 0.0347, 0.0128)
    p_correct = p(w₂) = 0.2562
    L_target  = −ln 0.2562 = 1.3618
    perplexity = e^1.3618 = 3.903
    total MLM loss = 240 × 1.3618 = 326.84

**(c)**

    z/2 = (1.5, 1, 0, −0.5) → p = (0.5089, 0.3087, 0.1136, 0.0689); p_correct = 0.3087
    2z  = (6, 4, 0, −2)     → p = (0.8786, 0.1189, 0.0022, 0.0003); p_correct = 0.1189

Halving the logits flattens the distribution and *raises* p_correct (the
wrong favourite w₁ loses mass); doubling sharpens it towards w₁ and lowers
p_correct to 0.119 (loss 2.13 instead of 1.36).

**(d)**

    ∂a′₁/∂z₁ = 2 · a′₁(1 − a′₁) = 2 × 0.8786 × 0.1214 = 0.2133
    unscaled a₁(1 − a₁)      = 0.6964 × 0.3036     = 0.2114

For the dominant word the two are almost equal. For non-dominant words the
self-derivatives collapse: w₃ goes from 0.0335 to 2 × 0.0022 × 0.9978 =
0.0043, and w₄ from 0.0126 to 0.0006. As the logit magnitudes grow the
softmax saturates and the gradients reaching the non-dominant words vanish,
so the model can barely correct them.

**(e)** Proof as in Q4(f): Var(qᵀk) = d_k, so std = √64 = **8**. Raw
attention logits of that size act like the 2z case above (or worse, a factor
of 8): the softmax saturates and gradients vanish. Dividing by √d_k brings
the logits back to unit variance, like keeping the logits at scale z rather
than 8z.

</details>

### Q12 — Integrated: NER metrics, attention Jacobian, MLM probabilities · block 06/04

> Part A, confusion matrix (rows actual, columns predicted):
>
>     Actual \ Predicted   PER   ORG   LOC
>     PER                   48     7     5
>     ORG                    9    55     6
>     LOC                    4    10    26
>
> (a) P, R, F1 per class; (b) macro-F1, weighted-F1, micro-F1; (c) F0.5 for
> LOC: does it favour precision or recall? Compare with F1. Part B: Luong
> dot-product attention with s = (0.5, 1.0), h₁ = (1, 2), h₂ = (2, −1),
> h₃ = (0, 1). (d) Prove that the Jacobian J_mn = ∂c_m/∂s_n is
> J = Σ_k a_k(h_k − c)h_kᵀ and evaluate it. Part C: (e)(i) a token is observed
> unchanged (not [MASK], not random): probability it is still a prediction
> target? (ii) an LM trains 4 epochs on N tokens: how many BERT epochs give as
> many targets?

<details><summary>Model answer</summary>

**(a)** Column totals: PER 61, ORG 72, LOC 37. Row totals: PER 60, ORG 70,
LOC 40.

| Class | TP | P | R | F1 |
| --- | --- | --- | --- | --- |
| PER | 48 | 48/61 = 0.7869 | 48/60 = 0.8000 | 0.7934 |
| ORG | 55 | 55/72 = 0.7639 | 55/70 = 0.7857 | 0.7746 |
| LOC | 26 | 26/37 = 0.7027 | 26/40 = 0.6500 | 0.6753 |

**(b)**

    macro-F1    = (0.7934 + 0.7746 + 0.6753)/3 = 0.7478
    weighted-F1 = (60·0.7934 + 70·0.7746 + 40·0.6753)/170 = 0.7579
    micro-F1    = 129/170 = 0.7588

**(c)** F0.5_LOC = 1.25PR/(0.25P + R) = 1.25(0.7027)(0.65)/(0.1757 + 0.65)
= **0.6915**. β = 0.5 weights precision more, so F0.5 favours
**precision**; it is above F1 = 0.6753 because LOC's precision (0.70) is
higher than its recall (0.65).

**(d) Proof.** e_k = sᵀh_k, so ∂e_k/∂s_n = h_kn. By the chain rule and
Q4(c),

    ∂c_m/∂s_n = Σ_k (∂c_m/∂e_k)(∂e_k/∂s_n) = Σ_k a_k (h_k − c)_m h_kn,
    i.e. J = Σ_k a_k (h_k − c) h_kᵀ.   ∎

Numbers:

    e = (0.5 + 2, 1 − 1, 0 + 1) = (2.5, 0, 1)
    a = (0.7662, 0.0629, 0.1710)
    c = 0.7662(1, 2) + 0.0629(2, −1) + 0.1710(0, 1) = (0.8919, 1.6404)
    J = [[ 0.2222, −0.0566],
         [−0.0566,  0.6076]]      (checked by finite differences)

**(e)(i)** Per token: not selected 0.85; selected and unchanged
0.15 × 0.1 = 0.015. An observed-unchanged token is one of these two, so
P(target | unchanged) = 0.015/(0.85 + 0.015) = 0.015/0.865 = **0.0173**.
**(ii)** The LM gets 4N targets; BERT gets 0.15N per epoch:
4N/0.15N = **26.7**, about 27 BERT epochs.

</details>

---

## Portal Mid-Term Examination Quiz — 14 Oct 2026 (94 marks)

Source: `sources/nlp/portal/mid-term.md` (the learner's portal review page,
captured 7 Dec 2026). 25 MCQs: Q1–Q10 are 2 marks, Q11–Q18 are 4 marks and
Q19–Q25 are 6 marks. Formats: three or four numbered statements ("which are
correct?"), assertion with one or several reasons, numericals with traps in
every distractor, and scenario questions asking for the best-supported
conclusion. The learner scored 58/94; the nine wrong answers are flagged
below. Every numerical (Q12, Q13, Q15, Q17) was recomputed.

### Q1 (2 marks) — A/D/E framework · block 01

> In the A/D/E framework, a weakness found in an NLP model can be addressed by an Architectural change (changing the model or its components), a Data-driven change (changing or adding training data), or an Evaluation change (changing how or on what the model is tested).
>
> Statement I: Adding automatically negated sentences, with their flipped labels, to the training data is a Data-driven response to failures on negation.
>
> Statement II: Adding a mechanism that lets the model look directly at distant earlier words when resolving pronoun references is an Architectural response to failures on coreference.
>
> Statement III: Creating a new test set of sarcastic reviews and reporting the model's score on it is a Data-driven response, because it introduces new data.
>
> Which statements are correct?
>
> - A. I, II and III
> - B. I and II only
> - C. I and III only
> - D. II and III only

<details><summary>Model answer</summary>

**B. I and II only.** Classify a fix by *what it changes*: the model (Architectural), what it learns from (Data-driven), or how it is judged (Evaluation). I changes the training data → D, correct. II changes the model's structure (a mechanism such as attention to reach distant words) → A, correct. III builds a test set only; the model learns nothing new, so it is an **Evaluation** response, not Data-driven. The word "data" is the trap: the role of the data (train or test) decides.

Portal: the learner chose **A**, marked incorrect (0/2). The right answer is **B**.

</details>

### Q2 (2 marks) — Calibration, robustness, fairness · block 01

> Statement I: A model that gives confidence 0.9 to a group of predictions is well calibrated if about nine out of ten of those predictions are correct, and this can hold even for a model with mediocre overall accuracy.
>
> Statement II: A model can be highly robust to synonym substitution, meaning its predictions rarely change, and still be wrong on the same examples both before and after the substitution.
>
> Statement III: If two models have the same overall accuracy, their fairness across demographic groups must also be the same.
>
> Which statements are correct?
>
> - A. I and II only
> - B. II only
> - C. I only
> - D. II and III only

<details><summary>Model answer</summary>

**A. I and II only.** I: calibration compares stated confidence with actual frequency of being right, so a 60%-accurate model that says 0.6 is well calibrated; it is independent of accuracy. II: robustness means predictions do not change under perturbation; a model that is consistently wrong is still robust. III is false: equal overall accuracy can hide very different accuracy per demographic group. Accuracy, robustness, calibration and fairness are four separate axes.

</details>

### Q3 (2 marks) — Failure points of Word2Vec · block 02

> Statement I: Word2Vec often places antonyms such as "hot" and "cold" close together, because words with opposite meanings tend to appear in very similar contexts.
>
> Statement II: Word2Vec keeps one vector per word type, so a polysemous word like "bank" gets a single vector that blends its senses, usually weighted towards the sense that is more frequent in the corpus.
>
> Statement III: A word that never occurred in the training corpus still receives a usable vector, because Word2Vec builds it by averaging the vectors of the characters in the word.
>
> Statement IV: In a t-SNE plot of the word vectors, the distances between separate clusters reliably reflect the distances between those groups in the original vector space.
>
> Which statements are correct?
>
> - A. II and IV only
> - B. I, II and III only
> - C. I and III only
> - D. I and II only

<details><summary>Model answer</summary>

**D. I and II only.** I: "hot" and "cold" occur in the same contexts ("it is ___ today"), so the distributional signal puts antonyms close. II: one vector per word type blends the senses of "bank", biased to the frequent sense. III is false: Word2Vec has no vector for an out-of-vocabulary word; character-based vectors belong to fastText and ELMo's character layer. IV is false: t-SNE keeps local neighbourhoods but not global distances, so gaps between clusters mean little.

Portal: the learner chose **B**, marked incorrect (0/2). The right answer is **D**.

</details>

### Q4 (2 marks) — One-hot versus dense embeddings · block 02

> Assertion (A): Dense word embeddings trained on unlabelled text place "doctor" closer to "nurse" than to "banana", whereas one-hot vectors make all three pairs equally far apart.
>
> Reasons:
>
> R1: One-hot vectors are orthogonal by construction, so they contain no information about which words are used in a similar way.
>
> R2: By the distributional hypothesis, words that occur in similar contexts tend to have similar meanings, and embedding training pushes such words towards similar vectors.
>
> R3: The dimensions of an embedding are assigned by hand to properties such as "is a person" or "is edible", so related words automatically share values.
>
> Which of the reasons correctly explain the assertion?
>
> - A. R1 only
> - B. R1, R2 and R3
> - C. R1 and R2 only
> - D. R2 and R3 only

<details><summary>Model answer</summary>

**C. R1 and R2 only.** R1: distinct one-hot vectors are orthogonal and equally far apart, so they carry no similarity. R2: by the distributional hypothesis, "doctor" and "nurse" share contexts (hospital, patient), and training pulls their vectors together. R3 is false: embedding dimensions are learned, not assigned by hand, and are usually not individually interpretable.

</details>

### Q5 (2 marks) — Skip-gram and rare words · block 02

> Assertion (A): On a corpus in which many words are rare, skip-gram usually learns better vectors for those rare words than CBOW does.
>
> Reason (R): In skip-gram each occurrence of a word is used to predict several context words, which creates several separate training updates for that word's vector. In CBOW the context vectors are combined into one averaged input to predict the centre word, so an occurrence of a rare word yields fewer distinct updates.
>
> Choose the correct option.
>
> - A. A is true, but R is false
> - B. Both A and R are true, and R is the correct explanation of A
> - C. A is false, but R is true
> - D. Both A and R are true, but R is not the correct explanation of A

<details><summary>Model answer</summary>

**B. Both true, R explains A.** Skip-gram turns each occurrence of a word into several (centre, context) pairs, so even a rare word gets several separate updates. CBOW averages the context vectors into one input to predict the centre, which smooths the signal and gives a rare word fewer distinct updates. R is the mechanism behind A. (Usual summary: skip-gram for rare words and small data; CBOW faster and good for frequent words.)

</details>

### Q6 (2 marks) — Build-break evaluation · block 01

> Assertion (A): In a build-break style of evaluation, a system with a very high score on a standard held-out test set is still treated as unproven until other people have tried to construct inputs on which it fails.
>
> Reasons:
>
> R1: A held-out test set comes from the same distribution as the training data, so it may contain few examples of hard phenomena, such as negation or sarcasm, on which a model that relies on shortcuts would fail.
>
> R2: The people who break the system are different from the people who built it, so they are not limited by the builders' assumptions about which inputs matter and can deliberately aim at the model's weak spots.
>
> R3: After the failing inputs found by the breakers are added to the training data and the system is retrained, it is guaranteed to be robust against all further attempts to break it.
>
> Which of the reasons correctly explain the assertion?
>
> - A. R1, R2 and R3
> - B. R2 only
> - C. R1 only
> - D. R1 and R2 only

<details><summary>Model answer</summary>

**D. R1 and R2 only.** R1: a held-out test set comes from the training distribution, so it has few hard cases (negation, sarcasm) and can hide shortcut learning. R2: independent breakers do not share the builders' assumptions and attack weak spots deliberately. R3 is false: retraining on found failures improves the system but never guarantees robustness against all future attacks, and it describes what happens after breaking, not why the system is unproven before.

</details>

### Q7 (2 marks) — Rule-based systems and ambiguity · block 01

> Assertion (A): A hand-written rule-based system that is correct for every case its author considered can still misinterpret ambiguous sentences, and adding more rules to repair the failures tends to make the system harder to maintain rather than solving the ambiguity.
>
> Reason (R): Rules match patterns in the surface form, so the same pattern fires for every sense of an ambiguous word or structure. The information that selects the intended sense lies in the wider context, which can be captured only by more and more specific rules that interact and have exceptions the author did not anticipate.
>
> Choose the correct option.
>
> - A. A is true, but R is false
> - B. A is false, but R is true
> - C. Both A and R are true, and R is the correct explanation of A
> - D. Both A and R are true, but R is not the correct explanation of A

<details><summary>Model answer</summary>

**C. Both true, R explains A.** A rule fires on a surface pattern, and the same pattern appears for every sense of an ambiguous word or structure, so the rule misfires. Repairing it needs narrower context-checking rules, which interact and leave new gaps, so the rule base grows fragile. R states exactly this mechanism. This is why NLP moved from hand-written rules to statistical and learned models.

</details>

### Q8 (2 marks) — ELMo layers for "bank" · block 02

> An ELMo-style model is applied to the word "bank" in two sentences: "She sat on the river bank" and "He deposited money at the bank". For each sentence, two vectors are read out for this word: one from the character-based input layer at the bottom, and one from the top recurrent layer. Which prediction is the most accurate?
>
> - A. The two input-layer vectors are identical, while the two top-layer vectors differ and tend to reflect the two different senses of the word
> - B. Both the input-layer vectors and the top-layer vectors differ, because the entire sentence is given to the model before any vector is produced
> - C. Both the input-layer vectors and the top-layer vectors are identical, because the word form is the same and the model keeps a single vector per word type
> - D. The input-layer vectors differ and the top-layer vectors are identical, because the recurrent layers are trained to remove sense information from the word

<details><summary>Model answer</summary>

**A.** The bottom (character) layer builds a vector from the word's letters only, so "bank" gets the **same** input-layer vector in both sentences. Context enters only in the bidirectional LSTM layers, so the top-layer vectors **differ** and reflect the river versus money sense. C describes a static embedding (one vector per type), which ELMo was built to replace; B wrongly makes the bottom layer contextual; D reverses the layers' roles.

Portal: the learner chose **C**, marked incorrect (0/2). The right answer is **A**.

</details>

### Q9 (2 marks) — ELMo's shallow bidirectionality · block 02

> A student claims: "ELMo and BERT are both bidirectional, so the top-layer ELMo representation of a token has been computed from its left and right context jointly, in the same way as in BERT." Which correction is the most accurate?
>
> - A. The claim is wrong because BERT sees only left context in pre-training, while ELMo sees both sides jointly through its self-attention layers
> - B. The claim is wrong in the other direction: ELMo sees only left context, since the backward language model is used in training and thrown away when the vectors are extracted
> - C. ELMo trains a forward and a backward language model separately, and left and right context are combined only afterward by joining the two states, so no layer builds joint left-right features
> - D. The claim is correct, because ELMo uses one recurrent network that reads the sentence in both directions at once and mixes the two directions in every layer

<details><summary>Model answer</summary>

**C.** ELMo trains a forward LM (left context) and a separate backward LM (right context) with their own objectives; they share only the input embeddings and softmax layer. Their states are concatenated afterwards, so no layer builds joint left–right features ("shallow" bidirectionality). BERT's MLM lets every layer use both sides at once. D is wrong (directions are not mixed in a layer); B is wrong (the backward LM is kept); A swaps the models.

</details>

### Q10 (2 marks) — Naive Bayes versus BERT on shuffled text · block 01

> Assertion (A): A Naive Bayes text classifier that uses word features gives exactly the same class scores to a sentence and to any shuffled version of the same sentence, while a fine-tuned BERT classifier can give different scores to the two.
>
> Reason (R): Naive Bayes estimates the class-conditional word probabilities by counting word occurrences in each class of the training data, which makes its training very cheap compared with fine-tuning a large pre-trained model.
>
> Choose the correct option.
>
> - A. Both A and R are true, but R is not the correct explanation of A
> - B. A is true, but R is false
> - C. A is false, but R is true
> - D. Both A and R are true, and R is the correct explanation of A

<details><summary>Model answer</summary>

**A. Both true, but R does not explain A.** A is true: Naive Bayes multiplies one probability per word (conditional independence, bag of words), and a product ignores order, so shuffling changes nothing; BERT uses position embeddings and attention, so order matters. R is true: the probabilities are estimated by cheap counting. But order-blindness comes from the independence assumption, not from counting; a counting model could still count word pairs or positions.

</details>

### Q11 (4 marks) — BPE on an unseen word · block 01

> A team replaces a word-level vocabulary, in which every unseen word becomes one single unknown symbol, with a byte-pair-encoding (BPE) tokenizer trained on the same corpus. At test time a rare word that never occurred in training appears, for example a newly invented product name. Which statement about how the BPE tokenizer handles this word is correct?
>
> - A. It maps the word to one unknown symbol just as before, because the merges learned in training can only produce whole words that were seen in the corpus
> - B. It splits the word into smaller known pieces by applying the learned merge rules, so no unknown symbol is needed, though the pieces need not follow morphological boundaries
> - C. It creates new merge rules on the spot from the character pairs of the new word, so the split always reflects the true morphology and meaning of the word
> - D. It first checks a dictionary of full words in the vocabulary and only if this fails it splits the word at random positions, so the result can differ from run to run

<details><summary>Model answer</summary>

**B.** BPE starts from characters (or bytes) and applies its learned merge rules deterministically, so a new word is split into known subword pieces and never becomes an unknown symbol. The pieces follow frequency statistics, so they need not match morphemes. A is wrong (merges build pieces, not only whole words); C is wrong (merge rules are fixed after training and know nothing of meaning); D is wrong (segmentation is deterministic, not random).

</details>

### Q12 (4 marks) — BERT masking counts · block 06

> BERT's MLM pre-training picks 15% of the token positions of a sequence for prediction. Of the selected positions: 80% are replaced by [MASK], 10% by a random token, and 10% are left unchanged. Take a sequence of 200 ordinary tokens (ignore special tokens, and ignore the tiny chance that a random token equals the original). Expected number of positions where the input token differs from the original, and expected number of positions that contribute to the MLM loss, are respectively:
>
> - A. 27 and 27
> - B. 24 and 30
> - C. 30 and 30
> - D. 27 and 30

<details><summary>Model answer</summary>

**D. 27 and 30.**

    selected      = 15% of 200 = 30   → all 30 are in the MLM loss
    [MASK]        = 80% of 30  = 24
    random        = 10% of 30  = 3
    unchanged     = 10% of 30  = 3
    input differs = 24 + 3     = 27

The 3 unchanged positions keep the original token but are still predicted. B counts only [MASK] (24); A and C forget that 3 selected tokens are unchanged or that all 30 count in the loss.

</details>

### Q13 (4 marks) — New parameters in BERT task heads · block 06

> BERT-base (hidden size 768) is fine-tuned separately for two tasks: MNLI (3-way sentence-pair classification) and CoNLL-2003 NER (9 BIO tags, token classification). The pretrained pooler (dense 768×768 + tanh, trained during NSP) is kept. Dropout has no parameters. Only a single linear layer with bias is added on top for each task. How many newly initialised parameters are added for MNLI and for NER, respectively?
>
> - A. 2,307 and 6,921
> - B. 2,307 and 597,513
> - C. 2,304 and 6,912
> - D. 592,899 and 6,921

<details><summary>Model answer</summary>

**A. 2,307 and 6,921.**

    MNLI (sentence pair, uses pretrained pooler on [CLS]): 768 × 3 + 3 = 2,307
    NER  (every token, no pooler):                        768 × 9 + 9 = 6,921

The pooler (768 × 768 + 768 = 590,592) is pretrained, so it is not new (D and B wrongly add it). C forgets the biases.

</details>

### Q14 (4 marks) — Vocabulary size trade-off · block 01

> Two engineers train otherwise identical language models on the same multilingual corpus. One uses a very small subword vocabulary, the other a very large subword vocabulary. Both tokenizers can represent any input text. Which set of consequences is the most accurate?
>
> - A. The small vocabulary gives shorter sequences and less computation, while the large vocabulary gives longer sequences but fewer and better trained embedding rows
> - B. The large vocabulary always gives better quality on rare words, because every rare word receives its own dedicated and well-trained embedding vector
> - C. The small vocabulary removes the need for context, because each token is then close to a single character and carries the complete meaning of its word
> - D. The small vocabulary splits text into more and shorter pieces, so sequences become longer and costlier; the large one shortens sequences but leaves rare tokens with few examples and enlarges the embedding and output layers

<details><summary>Model answer</summary>

**D.** A small subword vocabulary splits text into more, shorter pieces: longer sequences, more computation, harder long-range modelling. A large vocabulary shortens sequences but many entries are rare and poorly trained, and the embedding and output softmax layers grow. A reverses the sequence-length effect; B is wrong because rare entries get few examples; C is wrong because small pieces carry less meaning and need more context.

</details>

### Q15 (4 marks) — Variance of attention logits · block 05

> In one attention head, dk = 16. A query q and a key k are independent random vectors. Every component of each is i.i.d. with mean 0 and variance 4. Variance of the raw logit q·k, and variance of the scaled logit q·k/√dk, are respectively:
>
> - A. 256 and 1
> - B. 256 and 16
> - C. 64 and 16
> - D. 16 and 1

<details><summary>Model answer</summary>

**B. 256 and 16.**

    each term q_i k_i: mean 0, variance E[q_i²]·E[k_i²] = 4 × 4 = 16
    Var(q·k) = 16 terms × 16 = 256
    Var(q·k / √16) = 256 / 16 = 16

The memorised "variance becomes 1" holds only for unit-variance components; here the scaled variance is σ⁴ = 16. A applies that rule blindly; C uses σ² instead of σ⁴; D forgets the product variance.

</details>

### Q16 (4 marks) — Sinusoidal PE dot product · block 05

> Use the original sinusoidal positional encoding: for each frequency ωi, the encoding of position p contains the pair (sin(ωi p), cos(ωi p)), with d/2 different frequencies. The dot product PE(p) · PE(p + k), for a fixed offset k ≠ 0, depends on:
>
> - A. Only k
> - B. Only p
> - C. Both p and k
> - D. Nothing (always 0)

<details><summary>Model answer</summary>

**A. Only k.** For one frequency ω: sin(ωp)·sin(ω(p + k)) + cos(ωp)·cos(ω(p + k)) = cos(ωk) by cos(A − B). Summing over the d/2 frequencies gives Σ cos(ω_i k), with no p in it. So the similarity of two positions depends only on their offset. It is not always 0 (D): it equals d/2 at k = 0 and oscillates as k grows. **The learner's answer C (both p and k) was marked wrong**: p cancels completely.

Portal: the learner chose **C**, marked incorrect (0/4). The right answer is **A**.

</details>

### Q17 (4 marks) — Memory of attention score matrices · block 05

> A transformer layer has dmodel = 1024, h = 16 heads (so dk = 64), and processes one sequence of n = 4096 tokens in fp16 (2 bytes per number). A naive implementation materialises the full pre-softmax score matrices QKᵀ of all heads, for one layer. Memory needed for these score matrices (1 MiB = 2²⁰ bytes):
>
> - A. 32 MiB
> - B. 256 MiB
> - C. 512 MiB
> - D. 1 GiB

<details><summary>Model answer</summary>

**C. 512 MiB.**

    one head: n × n = 4096² = 16,777,216 scores
    16 heads: 268,435,456 scores
    × 2 bytes (fp16) = 536,870,912 B = 512 MiB

**The learner's answer A (32 MiB) was marked wrong**: it is one head only; multi-head attention keeps one n × n matrix per head. B forgets the 2 bytes; D uses 4 bytes. d_k = 64 is irrelevant because the stored matrix is n × n.

Portal: the learner chose **A**, marked incorrect (0/4). The right answer is **C**.

</details>

### Q18 (4 marks) — Which change leaves attention weights unchanged · block 05

> In softmax attention, weights for query i are aij = softmaxj( qi · kj / √dk ). Let c be a fixed non-zero vector, the same for all positions and all inputs. Which modification leaves every attention weight aij unchanged for all inputs?
>
> - A. q → q + c, for every query
> - B. q → 2q, for every query
> - C. k → −k, for every key
> - D. k → k + c, for every key

<details><summary>Model answer</summary>

**D. k → k + c for every key.** The logit becomes q_i·k_j + q_i·c. The extra q_i·c is the same for every key j of query i, a constant added to the whole row, and softmax is shift-invariant, so the weights do not change. **The learner's answer A (q → q + c) was marked wrong**: it adds c·k_j, which differs across keys j and so changes the weights. B doubles every logit (sharper); C negates them (order reversed). This is why a bias in the key projection is redundant.

Portal: the learner chose **A**, marked incorrect (0/4). The right answer is **D**.

</details>

### Q19 (6 marks) — Char-RNN on source code · block 03

> A character-level RNN is trained on a large collection of program source code. After training it closes brackets and quotation marks correctly in short, shallow expressions, but in deeply nested expressions it begins to produce unmatched closing brackets. When individual hidden units are visualised, some units switch on after an opening quote and stay on until the closing quote, and other units change their activity with the position inside the current line. Which interpretation is best supported by all of these observations together?
>
> - A. The interpretable units prove that the hidden state is easy to read in general, so the errors would disappear if the hidden size were reduced to force cleaner single-purpose units
> - B. The network has learned an explicit stack with separate units per bracket type, and errors at large depth come only from too little training data containing rare characters
> - C. The failure at depth shows that the network only memorises frequent character sequences, so the quote-tracking units must be an artefact of the visualisation rather than learned behaviour
> - D. The network has learned some useful long-lived features in single units, but tracking an unbounded nesting depth inside a bounded, saturating state is fragile, so accuracy falls as depth grows

<details><summary>Model answer</summary>

**D.** The quote-tracking and line-position units show the network learned real long-lived features from characters alone. But matching unbounded nesting needs a counter or stack, and the RNN must squeeze it into a fixed-size, saturating state, so accuracy degrades as depth grows. B claims an explicit stack (no evidence, and a stack would not fail gradually); C dismisses directly measured units; A would reduce capacity and make things worse.

</details>

### Q20 (6 marks) — Two prefixes with the same hidden state · block 03

> A vanilla RNN language model reads a sentence word by word. At every step it updates one fixed-size hidden state and uses only that state to predict the next word. While analysing a trained model, you find two different prefixes, of different lengths and with different meanings, which end in exactly the same hidden state vector after their last word. The next input word is the same in both cases. Which conclusion is forced by the architecture itself, whatever the training was?
>
> - A. The model must give different next-word predictions here, because the hidden state also stores the prefix length implicitly through the accumulated updates
> - B. The model has failed to train properly, because a well-trained network never maps two distinct prefixes to one identical hidden state
> - C. From this step on, the model cannot behave differently for the two prefixes, since it can reach the past only through this shared state
> - D. The model can still separate the two cases through its output layer, because the output layer also sees the embeddings of earlier input words

<details><summary>Model answer</summary>

**C.** In a vanilla RNN, h_t = f(h_(t−1), x_t) and the output uses only h_t, with the same weights at every step. If two prefixes end in the same state and the next input is the same, every later state and output is identical: the model can no longer tell them apart. **The learner's answer A was marked wrong**: nothing in the state automatically stores the prefix length; it holds only what training made useful. B is wrong (a finite state must merge many histories); D is wrong (the output layer sees only the hidden state).

Portal: the learner chose **A**, marked incorrect (0/6). The right answer is **C**.

</details>

### Q21 (6 marks) — Gradient clipping does not fix vanishing gradients · block 03

> An RNN is trained on a task where the label depends on one token at the very beginning of a long input, and everything after that token is irrelevant noise. Training loss falls quickly at first and then stays on a plateau, equal to what a model that ignores the first token would achieve. Logging shows that the gradient reaching the earliest time steps is tiny, while the gradient at the last few steps has normal size. A colleague proposes adding gradient-norm clipping to fix the problem. What is the most accurate assessment?
>
> - A. Clipping will help if the threshold is set below the smallest observed gradient norm, since then the early-step contributions are no longer swamped by later ones
> - B. Clipping only limits gradients that are too large and cannot amplify tiny ones, so the credit-assignment failure remains; a structural change such as gating targets the real cause
> - C. Clipping will help, because it rescales all gradient components to a healthy size, so the early-step signal is amplified until it matches the late-step signal
> - D. Clipping is irrelevant, because the plateau proves that the hidden state is physically unable to carry the early token forward, so no change in training could help

<details><summary>Model answer</summary>

**B.** Clipping rescales the gradient *down* when its norm is too large (exploding gradients). It never enlarges a tiny gradient, so the credit-assignment failure for the early token remains. Gating (LSTM/GRU) gives the signal a path with less shrinking. C and A wrongly claim clipping amplifies or rebalances; D wrongly says the state cannot carry the token: the problem is learning, not representation.

</details>

### Q22 (6 marks) — Truncated BPTT · block 03

> A recurrent language model is trained on a very long text, split into consecutive segments. For every segment, the final hidden state is passed on as the initial hidden state of the next segment, but gradients are back-propagated only inside the current segment and never across the boundary. Which statement correctly describes what this training procedure allows the model to learn?
>
> - A. The model is restricted to information inside the current segment, because carrying the state without its gradient is equivalent to resetting it to zeros
> - B. The model can learn long-range dependencies only if segments are shuffled randomly, so that the initial state becomes independent of the previous segment
> - C. The model can use information from earlier segments at prediction time, but it gets no direct learning signal that rewards storing information across the boundary
> - D. The model can learn dependencies that span many segments, because carrying the hidden state forward makes the learning signal cross the segment boundary automatically

<details><summary>Model answer</summary>

**C.** The carried hidden state really contains traces of earlier segments, so the model can *use* them at prediction time, but gradients stop at the segment boundary, so nothing directly *rewards* storing information across it. **The learner's answer D was marked wrong**: the state is carried forward only; the backward pass is cut at the boundary, which is the whole point of truncation. A is wrong (a carried state is not a zero state); B is wrong (shuffling would remove even the forward information).

Portal: the learner chose **D**, marked incorrect (0/6). The right answer is **C**.

</details>

### Q23 (6 marks) — Reversing the source sentence in seq2seq · block 03

> In an early encoder-decoder translation model, the encoder compresses the entire source sentence into a single fixed-size vector, and the decoder generates the translation from that vector alone. Researchers found that simply reversing the order of the source words, while keeping the target order unchanged, improved the results clearly. However, the quality still dropped for very long sentences. Which explanation fits both observations best?
>
> - A. Reversal put the first source words closer in time to the first target words, easing early dependencies, but the single fixed-size vector still had to carry everything, so long inputs stayed hard
> - B. Reversal gave the encoder a stronger gradient at every position, which removed the vanishing-gradient problem completely, so long sentences failed only because of limited training data
> - C. Reversal made the decoder ignore the encoder vector at later steps, so long sentences were produced by the decoder's language model alone and quality dropped only there
> - D. Reversal reduced the amount of information the encoder must store, so the fixed-size vector became large enough in principle to hold a sentence of any length

<details><summary>Model answer</summary>

**A.** Reversing the source puts the first source words close in time to the first target words, creating many short-range dependencies that are easy to learn first. But the whole sentence still has to fit through one fixed-size vector, so long sentences remain hard: the information bottleneck that attention later removed. B overclaims (vanishing gradients are not removed); D is wrong (the same information must be stored); C has no basis.

</details>

### Q24 (6 marks) — Negation versus synonym perturbations · block 01

> Assertion (A): A model with a near-human score on a GLUE-style benchmark is evaluated on perturbed test sentences. Inserting a negation into a sentiment sentence and replacing a word by a synonym test different expected behaviours: the label should flip in the negation case and stay the same in the synonym case.
>
> Reason (R): In both kinds of perturbation the true label is expected to stay unchanged, so the perturbed test can be created automatically without any new human annotation, and every change in the prediction counts directly as a failure.
>
> Choose the correct option.
>
> - A. A is false, but R is true
> - B. Both A and R are true, and R is the correct explanation of A
> - C. Both A and R are true, but R is not the correct explanation of A
> - D. A is true, but R is false

<details><summary>Model answer</summary>

**D. A is true, R is false.** A synonym swap should keep the label (an invariance test); inserting a negation should flip a sentiment label (a directional test), so the two test different behaviours. R claims the label stays the same in both cases, which is false for negation: there a prediction that does *not* change is the failure. **The learner's answer C was marked wrong**: R is not even a true statement, so "both true" cannot hold.

Portal: the learner chose **C**, marked incorrect (0/6). The right answer is **D**.

</details>

### Q25 (6 marks) — Accuracy on a rare class · block 01

> Assertion (A): A classifier is trained to detect a rare kind of abusive post which forms a tiny fraction of all posts. If its accuracy is very high, this guarantees that its recall on the rare class is also high, so reporting the accuracy alone is enough to detect a model that ignores the rare class.
>
> Reason (R): Accuracy counts correct predictions over all examples with equal weight, so the abundant class dominates the score, whereas the recall of the rare class depends only on the rare-class row of the confusion matrix, that is, on the true positives and false negatives.
>
> Choose the correct option.
>
> - A. Both A and R are true, but R is not the correct explanation of A
> - B. A is false, but R is true
> - C. Both A and R are true, and R is the correct explanation of A
> - D. A is true, but R is false

<details><summary>Model answer</summary>

**B. A is false, R is true.** A model that always predicts the abundant class has very high accuracy and **zero** recall on the rare class, so accuracy alone cannot detect it (A false). R is true: accuracy weights every example equally, so the abundant class dominates, while rare-class recall = TP/(TP + FN) uses only the rare class's row. R is in fact the reason A fails. Use precision, recall and F1 for the class of interest.

</details>


---

## Portal Contest 2 — 9 Oct 2026 (48 marks)

Source: `sources/nlp/portal/c2-contest2.md`. 10 MCQs. The portal header
says 48 marks; the per-question marks it prints are 1, 1, 2, 2 and then 3
for Q5–Q10, which add up to 24 (each probably counts double). Not attempted
by the learner. The three calculations (Q6, Q7, Q8) and every distractor's
value were recomputed.

### Q1 (1 mark) — No positional encoding: equivariance · block 05

> A Transformer layer is built WITHOUT any positional encoding. Which statement is correct?
>
> - A. Both un-masked and causally-masked self-attention are exactly permutation-equivariant, so no order information can ever be recovered without positional encoding.
> - B. Self-attention is permutation-invariant: the output matrix is identical for every ordering of the input tokens, which is why the FFN is needed to restore order.
> - C. Un-masked self-attention is permutation-equivariant (permuting the input tokens permutes the output rows in the same way), so it cannot tell "Dog bites man" from "Man bites dog"; a causally masked decoder is no longer equivariant, because token i only sees tokens 1..i, so it can recover some order information implicitly.
> - D. Residual connections and LayerNorm inject token-position information, so positional encoding is only an optional accuracy improvement.

<details><summary>Model answer</summary>

**C.** Q, K, V are applied to each token separately and QKᵀ treats the tokens as a set, so permuting the input rows permutes the output rows the same way (permutation-**equivariant**, not invariant). Un-masked self-attention therefore cannot tell "Dog bites man" from "Man bites dog". A causal mask breaks the symmetry: token i sees only tokens 1..i, so some order information leaks in. A ignores this; B confuses invariance with equivariance; D is false, residuals, LayerNorm and FFN act per token and carry no position.

</details>

### Q2 (1 mark) — Why LSTMs ease vanishing gradients · block 03

> In an LSTM, Ct = ft ⊙ Ct−1 + it ⊙ C̃t. Which statement best explains why LSTMs mitigate the vanishing-gradient problem of a vanilla tanh-RNN?
>
> C - cell state, f - forget gate
>
> - A. Because sigmoid gates are bounded in (0, 1), the gradient can never vanish in an LSTM.
> - B. Along the cell-state path, ∂C_t/∂C_{t-1} = diag(f_t): the update is additive and element-wise, so there is no repeated multiplication by W_h and tanh′; when f_t ≈ 1 the gradient flows almost unchanged across many time steps.
> - C. Because the LSTM has four interacting layers and therefore more parameters, which exactly cancels the gradient decay and guarantees no vanishing or exploding gradients.
> - D. Because the cell state is passed through tanh at every step, which bounds its derivative to exactly 1.

<details><summary>Model answer</summary>

**B.** Along the cell path `C_t = f_t ⊙ C_(t−1) + i_t ⊙ C̃_t`, the Jacobian is `∂C_t/∂C_(t−1) = diag(f_t)`: additive and element-wise, with no repeated multiplication by W_h and tanh′. When f_t ≈ 1 the gradient passes almost unchanged over many steps (hence the forget-bias-1 trick). It is a mitigation only: Π f_k still decays if f < 1. A, C and D are false reasons (bounded gates, more parameters, tanh′ = 1).

</details>

### Q3 (2 marks) — Probing with a control task · block 06

> A linear probe is trained on frozen BERT layer-8 embeddings for POS tagging and reaches 96% accuracy. As a sanity check, the same probe is trained on a control task, where every word type is given a fixed random tag (independent of context and of any linguistic property). It reaches 93% accuracy. What is the most valid conclusion?
>
> - A. The control task is invalid
> - B. The probe mostly memorises word types
> - C. POS is strongly encoded at layer 8
> - D. POS is absent from layer 8

<details><summary>Model answer</summary>

**B. The probe mostly memorises word types.** Selectivity = task accuracy − control accuracy = 96 − 93 = **3 points**. The probe reaches 93% on random tags tied to word identity, so most of the 96% can come from lexical identity, not POS structure. C trusts raw accuracy alone; D overclaims (low selectivity does not prove POS is absent); A is wrong (control tasks are the standard test, Hewitt and Liang).

</details>

### Q4 (2 marks) — What a constant-depth transformer cannot do · block 05

> Consider a transformer with fixed (constant) depth, log-precision arithmetic, and no chain-of-thought (the answer is produced directly). Such models can be simulated by uniform TC⁰ circuits. Assume the standard conjecture TC⁰ ≠ NC¹. For inputs of length n, which task can such a transformer NOT solve exactly?
>
> - A. Sorting n integers
> - B. Composing n permutations of S₅
> - C. Majority of n bits
> - D. Adding two n-bit numbers

<details><summary>Model answer</summary>

**B. Composing n permutations of S₅.** Constant-depth, log-precision transformers without chain-of-thought sit inside uniform TC⁰. The S₅ word problem is NC¹-complete, so solving it would give NC¹ ⊆ TC⁰, against the assumption TC⁰ ≠ NC¹. Majority (C), sorting (A) and n-bit addition (D) are all in TC⁰. The limit is depth (sequential composition), not sequence length; chain-of-thought with growing steps escapes it.

</details>

### Q5 (3 marks) — Learned soft alignments · block 04

> In a translation model with additive attention, at each decoding step the model computes weights over all encoder positions and forms a weighted combination of the encoder states. When these weights are plotted for many sentence pairs, they often look like a sharp, nearly diagonal alignment between source words and target words. No word-alignment labels were ever used in training. Which statement about these learned alignments is most accurate?
>
> - A. They must closely match human alignments, since otherwise the translation loss could not have decreased, as attention implicitly receives alignment supervision
> - B. They are produced by a separate module trained first on alignment tools, and the decoder only reads them, so they stay fixed during translation training
> - C. They are hard one-to-one links, because the model selects exactly one source word per target word, which is why the plotted picture looks so sharp
> - D. They appear as a by-product of minimising the translation loss, are soft rather than hard, and may differ from linguistic alignments while still being useful for prediction

<details><summary>Model answer</summary>

**D.** The attention weights are trained only through the translation loss, with no alignment labels; they form a probability distribution (soft), and the model uses whatever pattern helps prediction, which often resembles linguistic alignment but need not. C is wrong (a sharp plot is still a distribution; hard attention is a different mechanism); A is wrong (useful patterns need not match human alignment); B is wrong (attention is trained jointly with the network).

</details>

### Q6 (3 marks) — Masked attention output · block 05

> In a decoder, token 3 of a 4-token sequence has raw scores
>
>     QK^T = [4, 2, 6, 8]   against tokens 1–4,   d_k = 4
>
> Token 1 is a padding token and is masked, and the causal mask applies.
>
> The value vectors are
>
>     v1 = [1, 0]
>     v2 = [0, 2]
>     v3 = [2, 2]
>     v4 = [4, 1]
>
> What is the attention output for token 3? (Round to 3 decimals.)
>
> - A. [1.575, 1.511]
> - B. [1.762, 2.000]
> - C. [1.964, 2.000]
> - D. [3.137, 1.182]

<details><summary>Model answer</summary>

**B. [1.762, 2.000].**

    allowed keys: token 2 and token 3 (token 1 is padding, token 4 is in the future)
    scaled scores: 2/√4 = 1, 6/√4 = 3
    softmax: e¹/(e¹ + e³) = 0.1192, e³/(e¹ + e³) = 0.8808
    output = 0.1192·[0, 2] + 0.8808·[2, 2] = [1.762, 2.000]

A forgets the padding mask ([1.575, 1.511]); C forgets the 1/√d_k scaling ([1.964, 2.000]); D applies no mask at all ([3.137, 1.182]). All four recomputed.

</details>

### Q7 (3 marks) — Scaled dot-product attention by hand · block 05

> Three tokens (I, love, cats) have embeddings (one token per row):
>
>     X  = [[1, 0], [0, 1], [1, 1]]
>
> The learned matrices are:
>
>     WQ = [[1, 2], [0, 1]]
>     WK = [[1, 0], [1, 1]]
>     WV = [[2, 0], [0, 1]]
>     dk = 2
>
> Using scaled dot-product attention, softmax(QKᵀ/√dk)V, what is the output vector for the token "cats" (row 3)? (Round to 3 decimals.)
>
> - A. [1.469, 0.987]
> - B. [1.389, 0.926]
> - C. [2.000, 1.000]
> - D. [1.365, 0.962]

<details><summary>Model answer</summary>

**D. [1.365, 0.962].**

    Q = XW_Q = [[1, 2], [0, 1], [1, 3]]
    K = XW_K = [[1, 0], [1, 1], [2, 1]]
    V = XW_V = [[2, 0], [0, 1], [2, 1]]
    row 3 of QKᵀ = [1·1 + 3·0, 1·1 + 3·1, 1·2 + 3·1] = [1, 4, 5]
    ÷ √2 = [0.707, 2.828, 3.536]
    softmax = [0.0381, 0.3177, 0.6443]
    output = 0.0381·[2, 0] + 0.3177·[0, 1] + 0.6443·[2, 1] = [1.365, 0.962]

A skips the √d_k scaling ([1.469, 0.987]); B is row 1's output ([1.389, 0.926]); C is just V₃.

</details>

### Q8 (3 marks) — One LSTM step · block 03

> A one-unit LSTM has the following inputs:
>
>     xt   = 1
>     ht−1 = 0.5
>     Ct−1 = 1
>
> The pre-activations are Wx·xt + Wh·ht−1, with bias = 0:
>
>     Forget gate:  1·x + 2·h
>     Input gate:  −1·x + 2·h
>     Candidate:    2·x − 2·h
>     Output gate:  1·x + 1·h
>
> The gates use the sigmoid function and the candidate uses tanh. What is ht? (Round to 3 decimals.)
>
> - A. 1.031
> - B. 0.578
> - C. 0.297
> - D. 0.696

<details><summary>Model answer</summary>

**D. 0.696.**

    f = σ(1·1 + 2·0.5)  = σ(2)   = 0.8808
    i = σ(−1·1 + 2·0.5) = σ(0)   = 0.5
    C̃ = tanh(2·1 − 2·0.5) = tanh(1) = 0.7616
    o = σ(1·1 + 1·0.5)  = σ(1.5) = 0.8176
    C_t = f·C_(t−1) + i·C̃ = 0.8808·1 + 0.5·0.7616 = 1.2616
    h_t = o·tanh(C_t) = 0.8176 × 0.8516 = 0.696

A forgets the tanh (o·C_t = 1.031); B drops the input-gate term (0.578); C drops the forget path (0.297).

</details>

### Q9 (3 marks) — Why divide by √d_k · block 05

> Assume the components of a query q and key k (each of dimension d_k = 64) are independent with mean 0 and variance 1. Which statement correctly explains why attention uses softmax(QKᵀ/√d_k) rather than softmax(QKᵀ)
>
> - A. Without scaling, the attention weights in each row would not sum to 1, because softmax alone only ranks the scores; dividing by √d_k is the step that normalizes every row into a valid probability distribution.
> - B. Var(q·k) = d_k, so raw scores have standard deviation √d_k = 8; this saturates softmax into a near one-hot output with almost zero gradient, and dividing by √d_k restores unit variance.
> - C. The dot product q·k has a large positive mean that grows linearly with d_k, so dividing by √d_k re-centres the scores around zero and prevents every attention weight from collapsing onto the same token.
> - D. Dividing by d_k rather than √d_k would be even better, since it shrinks the variance to 1/d_k, keeps the logits in a tiny range, and therefore makes the attention distribution sharper and more selective.

<details><summary>Model answer</summary>

**B.** q·k = Σ q_i k_i is a sum of d_k independent terms with mean 0 and variance 1, so Var(q·k) = d_k = 64 and the standard deviation is 8. Logits that large saturate softmax into a near one-hot output whose Jacobian diag(p) − ppᵀ ≈ 0, so gradients vanish. Dividing by √d_k restores unit variance. A is wrong (softmax already normalises rows); C is wrong (the mean is 0; the problem is variance); D is wrong (dividing by d_k gives variance 1/d_k, a nearly uniform, flatter distribution).

</details>

### Q10 (3 marks) — Attention is not explanation · block 04

> A researcher plots attention heatmaps for a sentiment classifier that uses a bidirectional recurrent encoder followed by attention. For many reviews, almost all attention weight falls on one single word, such as "terrible". The researcher concludes that this one word alone caused the model's negative prediction. Which criticism of this conclusion is the strongest?
>
> - A. Attention weights are always close to uniform in trained models, so a strong concentration on one word must be a plotting error rather than a real pattern
> - B. The prediction is decided only by the attention weights, and the encoder states carry no information of their own, so the conclusion is in fact fully justified
> - C. The encoder state at that word already mixes information from neighbouring words, and a large weight alone does not measure influence, so interventions on the input are needed to claim causation
> - D. A heatmap is trustworthy only if it is identical for every random initialisation, and any difference between runs proves that attention is unrelated to the predictions

<details><summary>Model answer</summary>

**C.** In a bidirectional encoder the state at "terrible" already mixes in its neighbours, and the output depends on both the weights and the content being weighted, so a large weight does not measure influence. Claiming causation needs interventions: remove or replace the word, try counterfactual inputs, or compare alternative attention distributions. A is false (trained attention is often peaked); B contradicts itself; D overclaims from run-to-run variation.

</details>
