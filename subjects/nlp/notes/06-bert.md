# 06 · BERT

> Sources: BERT lecture PDF (5 Oct, "BERT — Bidirectional Encoder Representations from Transformers", pp. 1–9), Limitations of Transformer p. 5 (transfer learning leads to BERT), Practice Sample Paper Section A Q4, Q20–Q22 and Section B Q11, Practice Worksheet Section C Q7–Q9 and Section D Q11–Q12, Portal Quiz 09 (28 Sep) Q1, Quiz 10 (5 Oct) Q1–Q3, Mid-term Q9, Q12 and Q13, Contest 2 Q3.
> Exam weight evidence: the sample paper has four 1-mark MCQs (WordPiece "##", token-embedding table size, NER head, MLM bidirectionality assertion) and one long question (B11: QA input and output layer, best answer span from start/end logits, adapting BERT to sentiment and NER, two limitations). The mid-term asked two 4-mark numericals (MLM 15/80/10/10 counts; new head parameters for MNLI and NER). The worksheet's Section C combines BERT NER metrics with MLM probability and loss calculations. Final paper weights are unknown.

## Big picture

Word2Vec gives the word *bank* one vector, whether the sentence is about a river or a loan. **BERT** (Google, 2018) gives every token a **contextual** vector computed from the **whole** sentence, both left and right [BERT PDF p. 1]. It is simply the **Transformer encoder** stack (no decoder), **pre-trained** on huge unlabelled text with two self-made tasks: **Masked Language Modelling** (fill in hidden words) and **Next Sentence Prediction** (does sentence B follow sentence A?) [BERT PDF pp. 4–6]. After pre-training, the same model is **fine-tuned** for a task by adding a tiny output layer: [CLS] → classifier for sentiment; every token → tagger for NER; start/end scores for question answering [BERT PDF pp. 7–8]. BERT is built for **understanding**, not for writing text; that is GPT's job (block 07).

> **Analogy:** BERT learns language the way you solve fill-in-the-blank exercises: "The students studied ___ models." You read the words before **and** after the blank. After thousands of such exercises you understand sentences well, and a short extra lesson (fine-tuning) teaches you a specific job like marking reviews positive or negative.

> **Yaad rakho:** BERT = Encoder-only + Bidirectional + MLM (+ NSP). Pehle pre-train, phir fine-tune.

## Concepts

### Introduction to BERT

**Plain meaning.** BERT = **B**idirectional **E**ncoder **R**epresentations from **T**ransformers. It produces a context-dependent vector for every token [BERT PDF p. 1].

**Why it was needed** [BERT PDF p. 1]:
1. **Polysemy:** "The bank was near the river" vs "The bank approved my loan". We want h_bank⁽¹⁾ ≠ h_bank⁽²⁾, not one fixed vector.
2. **Static embeddings** (Word2Vec, GloVe) give one vector per word type.
3. **One-direction context:** left-to-right language models (and ELMo's two separate directions) do not combine both sides inside every layer.
4. **Too little labelled data** for many tasks: pre-train once on unlabelled text, then transfer [Limitations p. 5].

**Word2Vec vs BERT** [BERT PDF p. 8]:

| Word2Vec | BERT |
|---|---|
| Static embeddings, one vector per word | Contextual: the vector changes with the sentence |
| Local-window training | Transformer self-attention over the whole input |
| Shallow embedding model | Deep Transformer (12 or 24 layers) |
| No bidirectional Transformer context | Bidirectional contextual representation |
| Usually trained just for embeddings | Pre-trained, then fine-tuned |

**BERT vs ELMo** (Mid-term Q9): ELMo trains a forward LSTM and a backward LSTM **separately** and joins their states afterwards ("shallow" bidirectionality). BERT's masked LM lets **every layer** use left and right context jointly.

### Encoder-only Transformer architecture

**Plain meaning.** BERT keeps the Transformer **encoder** and throws away the decoder [BERT PDF p. 2]:

```text
Input text → WordPiece tokenizer → token IDs
→ input embeddings (token + segment + position)
→ Transformer encoder block × N  (self-attention → Add & Norm → FFN → Add & Norm)
→ contextual representations (one vector per token)
```

**Sizes to memorise** [BERT PDF p. 6]:

| Model | Layers L | Hidden size H | Heads A | dₖ = H/A | Parameters |
|---|---|---|---|---|---|
| BERT-base | 12 | 768 | 12 | 64 | ≈ 110 M |
| BERT-large | 24 | 1024 | 16 | 64 | ≈ 340 M |

`d_ff` = 4H (3072 for base). Maximum input length 512 tokens [BERT PDF p. 9]. "The architecture scales mainly by increasing depth and hidden dimension" [BERT PDF p. 6].

**Parameter check (verified):** with a 30,522-token vocabulary, embeddings ≈ 23.8 M, each encoder layer ≈ 7.09 M (attention 2.36 M + FFN 4.72 M + LayerNorms), 12 layers ≈ 85.1 M, pooler 0.59 M → total ≈ 109.5 M ≈ 110 M.

### BERT input representation

**Plain meaning.** Each input token's vector is the **sum of three embeddings** [BERT PDF p. 3]:

```text
E = E_token + E_segment + E_position
```

| Embedding | Answers | Table size (BERT-base) |
|---|---|---|
| Token | which (sub)word is this? | vocabulary × 768 (30,522 × 768 = 23,440,896) |
| Segment (token type) | sentence A or sentence B? | 2 × 768 = 1,536 |
| Position | which slot, 0 … 511? | 512 × 768 = 393,216 |

- **Token embeddings:** one learned row per WordPiece token [BERT PDF p. 3].
- **Position embeddings:** BERT uses **learned** position embeddings, not the sinusoidal formula of the original Transformer [BERT PDF p. 3]. This is why it cannot go past 512 positions.
- **Segment embeddings:** mark sentence A vs sentence B, needed for pair tasks [BERT PDF p. 3]:

```text
[CLS] The cat is sleeping [SEP] The dog is running [SEP]
  A    A   A   A    A       A    B   B   B    B      B
```

**Numeric (new example, verified):** E_token(cat) = [0.2, 0.5, 0.1, 0.7], E_segment(A) = [0.1, 0, 0.1, 0], E_position(2) = [0, 0.3, 0.2, 0.1] → input = [0.3, 0.8, 0.4, 0.8]. All three have size H, so they can be added.

**Sample Paper A20** (verified): vocabulary 30,000 × hidden 768 → token-embedding table = **23,040,000** parameters.

### Special tokens: [CLS], [SEP], [MASK] and [PAD]

| Token | Plain meaning | Used for |
|---|---|---|
| [CLS] | "classification", always the **first** token | its final vector summarises the input; fed to sentence-level classifiers and NSP |
| [SEP] | "separator" | ends sentence A and sentence B |
| [MASK] | "hidden word" | replaces tokens chosen for MLM during pre-training |
| [PAD] | "padding" | fills short sequences so a batch has equal length; an attention mask stops tokens from attending to [PAD] |

[BERT PDF p. 3]. Example inputs:

```text
Single sentence:  [CLS] The movie was excellent [SEP]
Sentence pair:    [CLS] I went to the restaurant [SEP] I ordered pizza [SEP]
MLM:              [CLS] The cat is [MASK] [SEP]          (predict: sleeping)
Padded batch:     [CLS] The cat sleeps [SEP] [PAD]
                  [CLS] The dog is sleeping [SEP]
```

**Quiz 10 (5 Oct) Q2:** [CLS] stores a summary representation of the whole input for classification; it does not separate sentences ([SEP]), mark the end, or replace unknown words.

### WordPiece Tokenization

**Plain meaning.** Split rare words into **known sub-word pieces** instead of mapping them to [UNK]. A piece that **continues** a word starts with **##** [BERT PDF p. 4]:

```text
playing       → play ##ing
unbelievable  → un ##believ ##able
unhappiness   → un ##happi ##ness      (Sample Paper A4)
```

The exact split depends on the learned vocabulary (about 30,000 pieces for BERT).

**How a word is split (greedy longest-match-first):** start at the beginning of the word; take the **longest** piece in the vocabulary that matches; continue from where it ended, looking for "##" pieces; if nothing matches, the word becomes [UNK].

**How the vocabulary is learned:** like BPE (block 01), start from characters and repeatedly merge pairs. BPE merges the **most frequent** pair; WordPiece merges the pair that most increases the likelihood of the training data, roughly the pair with the highest count(ab) / (count(a) × count(b)).

**Why subwords** [BERT PDF p. 4]: "WordPiece reduces the unknown-word problem while keeping vocabulary manageable." Misspellings and new words ("gooood") still get meaningful pieces. Trade-off: a small vocabulary means longer sequences; a large one means a bigger embedding table and rare pieces with few training examples (Mid-term Q14).

**NER detail:** when a word is split, its label is usually kept on the first piece and the other pieces are ignored in the loss (Mid-term Q13 note).

### Bidirectional Self-Attention

**Plain meaning.** In BERT's self-attention **every token can attend to every other token**, both left and right. There is **no causal mask** [BERT PDF p. 2]:

```text
left context  → The animal didn't cross the road because [it] was tired ← right context
```

| | BERT (encoder) | GPT (decoder) |
|---|---|---|
| Mask | none (only [PAD] is masked) | causal: −∞ above the diagonal |
| Token i sees | all tokens 1 … n | tokens 1 … i |
| Objective | P(xᵢ ∣ x₍<ᵢ₎, x₍>ᵢ₎) (masked positions) | P(xᵢ ∣ x₁ … xᵢ₋₁) |

[BERT PDF pp. 4, 8]

**Why MLM is needed:** if a bidirectional model simply predicted each word from all words, the word could see **itself** through attention and copy it. Hiding the word with [MASK] makes the task honest [BERT PDF p. 4].

**Quiz 10 (5 Oct) Q1:** BERT often predicts a different masked word when the right-hand context is removed, because it uses both sides.

### Masked Language Modelling (MLM)

**Plain meaning.** Hide some tokens and train the model to guess them from the context on both sides [BERT PDF p. 4]:

```text
Original:  The students studied Transformer models.
Input:     The students studied [MASK] models.
Target:    Transformer
```

**Objective** [BERT PDF p. 5]. With M = the set of masked positions and x∖M = the visible tokens:

```text
L_MLM = − Σ_{i ∈ M} log P(xᵢ ∣ x∖M)
```

Only the chosen positions contribute to the loss.

**Prediction head** [BERT PDF p. 5]: h_MASK ∈ ℝ⁷⁶⁸ → linear layer → z ∈ ℝ^30,000 (one score per vocabulary word) → softmax → probability of each vocabulary word.

**The 15% / 80-10-10 rule** [BERT PDF p. 5]. About **15%** of token positions are **selected** as prediction targets. Of the selected ones:
- **80%** → replaced by [MASK]: "The cat [MASK] milk."
- **10%** → replaced by a **random** token: "The cat eats milk."
- **10%** → left **unchanged**: "The cat drinks milk."

The target is the original word (*drinks*) in **all three** cases [BERT PDF p. 6].

**Why not 100% [MASK]?** [MASK] never appears in fine-tuning or real use, so always masking would create a **pre-train/fine-tune mismatch**. Random and unchanged cases also force the model to build a good representation of **every** token, because it never knows which visible token is corrupt [BERT PDF p. 5].

**Counting rule (Mid-term Q12, verified):** for N tokens, targets = 0.15N; [MASK] = 0.12N; random = 0.015N; unchanged = 0.015N.

| N | targets (in loss) | [MASK] | random | unchanged | input differs from original |
|---|---|---|---|---|---|
| 200 | 30 | 24 | 3 | 3 | 27 |
| 2,000 | 300 | 240 | 30 | 30 | 270 |
| 1,600 | 240 | 192 | 24 | 24 | 216 |

### Next Sentence Prediction (NSP)

**Plain meaning.** A yes/no task: given sentence A and sentence B, **is B really the next sentence after A?** [BERT PDF p. 6]

```text
Input: [CLS] I went to the restaurant [SEP] I ordered pizza [SEP]
Label: IsNext (1)

Input: [CLS] I went to the restaurant [SEP] Penguins live in Antarctica [SEP]
Label: NotNext (0)
```

Training pairs are 50% real next sentences and 50% random sentences from the corpus. The **[CLS]** vector is used [BERT PDF p. 6]:

```text
h_CLS → Linear (768 → 2) → Softmax → P(IsNext)
```

**Purpose:** learn relationships between sentences for tasks such as question answering and natural language inference. **Later finding:** NSP was not essential; RoBERTa dropped it and trained longer on more data with dynamic masking [BERT PDF p. 9].

### BERT pretraining

**Plain meaning.** Train on a huge unlabelled corpus (BooksCorpus + English Wikipedia, about 3.3 billion words) with both tasks at once [BERT PDF p. 6]:

```text
L = L_MLM + L_NSP

Huge text corpus → create training examples
   ├── MLM: predict masked tokens
   └── NSP: predict sentence relationship
→ total loss → backpropagation → update BERT
```

This is **self-supervised**: the labels (the hidden word, the real next sentence) come from the text itself, so no human labelling is needed.

**MLM probability practice** (Worksheet Section C Q7 Part B, N = 2,000, verified):

```text
(i)   targets 300; [MASK] 240; random 30; unchanged 30
(ii)  P(target ∣ token is not [MASK]) = (30 + 30) / (2000 − 240) = 60/1760 = 0.0341
      P(random ∣ token is not [MASK]) = 30/1760 = 0.0170
(iii) p_correct = 0.4 at every target:
      L_target = −ln 0.4 = 0.916; total = 300 × 0.916 = 274.9; perplexity = e^0.916 = 1/0.4 = 2.5
(iv)  a left-to-right LM predicts all 2,000 tokens per epoch: 2 epochs = 4,000 predictions;
      BERT gets 300 targets per epoch → 4000/300 ≈ 13.3 BERT epochs
```

### BERT fine-tuning

**Plain meaning.** Start from the pre-trained weights, add a **small task-specific output layer**, and train the whole model a little on labelled data for the task [BERT PDF pp. 6–7]. This is **transfer learning**:

```text
Huge corpus → pre-train BERT → general language representation → fine-tune → specific NLP task
```

"The underlying BERT remains largely the same. Only the task-specific output layer and fine-tuning objective change" [BERT PDF p. 8]:

```text
                 BERT
     ┌─────────────┼─────────────┐
Classification     NER            QA
 [CLS] head     token head     span head
```

**Counting new head parameters (Mid-term Q13, verified)** — one linear layer with bias, hidden size 768:

| Task | Input to head | New parameters |
|---|---|---|
| MNLI (3 classes) | pooled [CLS] (the pretrained 768 × 768 pooler is **not** new) | 768 × 3 + 3 = **2,307** |
| NER (9 BIO tags) | every token's final vector (no pooler) | 768 × 9 + 9 = **6,921** |
| Binary sentiment | [CLS] | 768 × 2 + 2 = 1,538 |
| QA start/end | every passage token | 768 × 2 + 2 = 1,538 (one start score + one end score per token) |

Traps: forgetting the bias (2,304, 6,912); counting the pretrained pooler (768 × 768 + 768 = 590,592) as new.

### Applications of BERT

**Text classification and sentiment analysis** [BERT PDF p. 7]:

```text
[CLS] The movie was excellent [SEP]  →  H ∈ ℝ^(n × 768)
take h_CLS ∈ ℝ⁷⁶⁸  →  z = h_CLS W + b,  z ∈ ℝ² (binary)  →  softmax → positive / negative
```

**Named Entity Recognition (NER)** — a label **per token** [BERT PDF p. 7]:

```text
John → PERSON   lives → O   in → O   London → LOCATION
zᵢ = W hᵢ + b,  Pᵢ = softmax(zᵢ)   for every token i
```

Evaluate with **per-entity precision, recall and F1**, not token accuracy: most tokens are "O", so a model that predicts O everywhere still gets high accuracy (Quiz 10 (5 Oct) Q3).

**Question answering (extractive)** [BERT PDF pp. 7–8]:

```text
[CLS] What is the capital of France? [SEP] Paris is the capital of France. [SEP]
two classifiers over the passage tokens: P(start = i), P(end = j)
answer = passage tokens from start to end
```

Pick the span (i ≤ j) with the highest start score + end score (Sample Paper B11).

**Sentence similarity.** Either (a) a **cross-encoder**: feed "[CLS] A [SEP] B [SEP]" and classify or regress from [CLS] (accurate, but every pair needs a full pass); or (b) a **bi-encoder** (Sentence-BERT): embed each sentence separately (mean-pool or [CLS]) and compare with cosine similarity (fast; embeddings can be precomputed; see block 10). Example (new): u = (1, 2, 2), v = (2, 1, 2) → cos = (2 + 2 + 4)/(3 × 3) = 0.889.

**Input/output summary table:**

| Task | Input format | Output read from | Head |
|---|---|---|---|
| Sentiment / classification | [CLS] text [SEP] | [CLS] | H × classes |
| NLI / paraphrase / similarity (cross-encoder) | [CLS] A [SEP] B [SEP] | [CLS] | H × classes (or 1) |
| NER | [CLS] text [SEP] | every token | H × tags |
| QA | [CLS] question [SEP] passage [SEP] | every passage token | H × 2 (start, end) |

### BERT limitations

The instructor's five [BERT PDF pp. 8–9], plus the ones examiners ask:

1. **[MASK] mismatch:** [MASK] appears in pre-training but never in real inputs (reduced, not removed, by 80/10/10).
2. **MLM is inefficient:** only about 15% of positions give a training signal (15 of 100 tokens), while the whole Transformer processes all 100.
3. **Not a natural text generator:** bidirectional training assumes all positions exist at once; generation must condition only on the past (Quiz 09 (28 Sep) Q1). Use GPT for writing.
4. **Short context (512 tokens):** learned position table + O(n²) attention.
5. **NSP was questioned:** later work (RoBERTa) found it unnecessary.
6. **Masked tokens are predicted independently:** two masked words in one sentence are guessed without seeing each other's answer.
7. **Large and slow** to fine-tune and serve (110 M / 340 M parameters) → distilled versions (DistilBERT).
8. **Probing caution** (Contest 2 Q3): a probe reaching 96% POS accuracy on layer 8 proves little if the same probe gets 93% on a control task with random tags (selectivity only 3 points).

### BERT vs Transformer vs GPT

| Aspect | Original Transformer | BERT | GPT |
|---|---|---|---|
| Parts | Encoder + decoder | Encoder only | Decoder only (no cross-attention) |
| Attention | encoder: bidirectional; decoder: masked + cross | bidirectional (no causal mask) | causal (masked) |
| Training objective | supervised translation (next target token given source) | MLM (+ NSP) | next-token prediction |
| Formula | P(yₜ ∣ y<ₜ, x) | P(xᵢ ∣ x₍<ᵢ₎, x₍>ᵢ₎) | P(xᵢ ∣ x₁ … xᵢ₋₁) |
| Positional info | sinusoidal | learned (512) | learned (GPT-2: 1024) |
| Best at | sequence-to-sequence (translation) | understanding: classification, NER, QA | generation: writing, completion, chat |
| Use after training | translate | fine-tune with a small head | prompt / fine-tune; generates token by token |

[BERT PDF p. 8; Transformer Phase 2 p. 13]. "This one equation captures a huge part of the difference": BERT conditions on both sides, GPT only on the left [BERT PDF p. 8].

## Worked examples

### Example 1 — MLM counts (Mid-term Q12, 4 marks)

**Given.** 200 ordinary tokens; 15% selected; of those 80% [MASK], 10% random, 10% unchanged.

```text
Selected (in the loss)  = 0.15 × 200 = 30
[MASK]                  = 0.80 × 30  = 24
Random                  = 0.10 × 30  = 3
Unchanged               = 0.10 × 30  = 3
Input differs from original = 24 + 3 = 27
Positions in the MLM loss   = 30   (unchanged ones are still predicted)
Answer: 27 and 30
```

### Example 2 — New head parameters (Mid-term Q13, 4 marks)

```text
MNLI: pooled [CLS] (pooler already pretrained) → new Linear 768 → 3: 768 × 3 + 3 = 2,307
NER:  each token's vector → new Linear 768 → 9:                     768 × 9 + 9 = 6,921
```

### Example 3 — Best QA span (Sample Paper Section B Q11b)

**Given.** 5 passage tokens. Start logits (0.1, 2.0, 0.5, −1.0, 0.0); end logits (−0.5, 0.2, 2.5, 0.1, 1.0). Find the best span with start ≤ end.

**Method.** Score(i, j) = start[i] + end[j] for i ≤ j. The largest start is token 2 (2.0); the largest end is token 3 (2.5), and 2 ≤ 3 is allowed.

| start \ end | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| 1 (0.1) | −0.4 | 0.3 | 2.6 | 0.2 | 1.1 |
| 2 (2.0) | — | 2.2 | **4.5** | 2.1 | 3.0 |
| 3 (0.5) | — | — | 3.0 | 0.6 | 1.5 |
| 4 (−1.0) | — | — | — | −0.9 | 0.0 |
| 5 (0.0) | — | — | — | — | 1.0 |

**Answer:** span = tokens 2 to 3, score 2.0 + 2.5 = **4.5** (verified by script).

### Example 4 — MLM softmax and loss (Worksheet Section D Q11, verified)

**Given.** At one [MASK], logits over a 4-word vocabulary z = (3, 2, 0, −1); correct word w₂; batch N = 1,600.

```text
(a) targets 240; [MASK] 192; random 24; unchanged 24
(b) exp: e³ = 20.086, e² = 7.389, e⁰ = 1, e⁻¹ = 0.368; sum = 28.843
    p_correct = 7.389 / 28.843 = 0.256
    L = −ln 0.256 = 1.362;  perplexity = e^1.362 = 3.90;  total = 240 × 1.362 = 326.8
(c) z/2 → (0.509, 0.309, 0.114, 0.069): p_correct rises to 0.309 (flatter)
    2z  → (0.879, 0.119, 0.002, 0.000): p_correct falls to 0.119 (sharper, wrong word dominates)
```

### Example 5 — Per-class NER metrics (Worksheet Section D Q12 Part A, verified)

Rows = actual, columns = predicted:

| Actual \ Predicted | PER | ORG | LOC | Row total |
|---|---|---|---|---|
| PER | 48 | 7 | 5 | 60 |
| ORG | 9 | 55 | 6 | 70 |
| LOC | 4 | 10 | 26 | 40 |
| Column total | 61 | 72 | 37 | 170 |

```text
PER: P = 48/61 = 0.787   R = 48/60 = 0.800   F1 = 0.793
ORG: P = 55/72 = 0.764   R = 55/70 = 0.786   F1 = 0.775
LOC: P = 26/37 = 0.703   R = 26/40 = 0.650   F1 = 0.675
Macro-F1 = (0.793 + 0.775 + 0.675)/3 = 0.748
Weighted-F1 = (60·0.793 + 70·0.775 + 40·0.675)/170 = 0.758
Micro-F1 = (48 + 55 + 26)/170 = 129/170 = 0.759
```

## How it is asked

- **Sample Paper Section A (1 mark):** "un ##happi ##ness" is WordPiece (Q4); token-embedding table = vocabulary × hidden (Q20); how a BERT NER model outputs tags (Q21); assertion–reason: BERT uses right context because its self-attention has no causal mask (Q22).
- **Sample Paper Section B Q11:** QA input format and output layer; best span from start/end logits; adapting the same model to sentiment and NER; two limitations.
- **Mid-term (4 marks):** MLM counts 27 and 30 (Q12); new head parameters 2,307 and 6,921 (Q13); ELMo vs BERT bidirectionality (Q9, 2 marks).
- **Portal quizzes 09–10:** why BERT is not suited to generation; right-hand context matters; purpose of [CLS]; per-entity F1 for NER.
- **Worksheet Sections C–D:** NER confusion-matrix metrics; expected MLM counts; conditional probabilities such as P(target ∣ not [MASK]); MLM loss and perplexity; BERT epochs needed to match a left-to-right LM.
- **Long theory answers likely:** "Explain BERT's input representation and pre-training objectives"; "Compare BERT, GPT and the original Transformer"; "Give BERT's limitations and how later models address them".

## Exam recipe

**Recipe A — explain BERT (theory answer).**
1. Name: Bidirectional Encoder Representations from Transformers; encoder-only stack.
2. Input = token + segment + position embeddings; special tokens [CLS], [SEP], [MASK], [PAD]; WordPiece.
3. Pre-training: MLM (15%, 80/10/10) + NSP; L = L_MLM + L_NSP.
4. Fine-tuning: add a small head ([CLS] / every token / span).
5. Sizes: base 12/768/12 ≈ 110 M; large 24/1024/16 ≈ 340 M.
6. Limitations + BERT vs GPT table.

**Recipe B — MLM counts.** targets = 0.15N; [MASK] = 0.8 × targets; random = 0.1 × targets; unchanged = 0.1 × targets; "differs" = [MASK] + random; "in loss" = all targets.

**Recipe C — conditional MLM probabilities.** Write the four groups (non-selected 0.85N, [MASK] 0.12N, random 0.015N, unchanged 0.015N), keep the groups allowed by the condition, divide.

**Recipe D — head parameters.** H × (number of outputs) + outputs. Sentence-level uses [CLS] (pooler already exists); token-level uses every token.

**Recipe E — QA span.** List start and end logits; score = start[i] + end[j] with i ≤ j; take the maximum.

## Traps

- **Saying BERT has a decoder** or uses a causal mask. Fix: encoder-only, bidirectional.
- **Counting only [MASK] tokens in the loss** (24 instead of 30). Fix: all selected tokens are predicted.
- **"Differs from original" = 24.** Fix: add the random replacements → 27.
- **Forgetting bias terms** or counting the pretrained pooler as new.
- **Using [CLS] for NER.** Fix: NER classifies every token's vector.
- **Sinusoidal positions for BERT.** Fix: BERT learns its position embeddings (max 512).
- **Calling "##" a sentence or character marker.** Fix: it marks a word-continuation piece.
- **QA span with end before start.** Fix: only i ≤ j.
- **"BERT is better than GPT because it uses more context."** Fix: for generation the future does not exist yet; GPT's causal objective matches generation.
- **Mixing up segment and position embeddings.** Fix: segment = which sentence (A/B), position = which slot.

## Practice

1. A sequence of 1,200 tokens is prepared for MLM. Find the expected numbers of targets, [MASK], random and unchanged tokens, and the number of positions whose input differs from the original. (adapted from Worksheet Section C Q8)

<details><summary>Answer</summary>

Targets = 0.15 × 1200 = 180; [MASK] = 144; random = 18; unchanged = 18; differs = 144 + 18 = 162.

</details>

2. A BERT-base model (hidden 768) is fine-tuned for 5-class topic classification and, separately, for NER with 7 tags. How many new parameters does each single linear head (with bias) add? (new example)

<details><summary>Answer</summary>

Topic: 768 × 5 + 5 = 3,845 (on [CLS]). NER: 768 × 7 + 7 = 5,383 (on every token).

</details>

3. Start logits (1.0, 0.2, 3.0, 0.5) and end logits (2.0, 0.1, 0.4, 1.5) are given for a 4-token passage. Find the best span (start ≤ end). (new example)

<details><summary>Answer</summary>

Largest start is token 3 (3.0). Ends allowed from token 3: token 3 (0.4) or token 4 (1.5) → best 3.0 + 1.5 = 4.5 (tokens 3–4). Check other starts: token 1 with end token 1 gives 1.0 + 2.0 = 3.0. Best span = tokens 3 to 4, score 4.5.

</details>

4. Write the input sequence, with segment labels, that BERT receives for NSP on "I went to the restaurant." / "I ordered pizza." and say which output vector is used. [BERT PDF p. 6]

<details><summary>Answer</summary>

`[CLS] I went to the restaurant [SEP] I ordered pizza [SEP]`; segment A for [CLS] through the first [SEP], segment B for the rest. The final [CLS] vector → Linear (768 → 2) → softmax → P(IsNext); label 1 (IsNext).

</details>

5. Compare BERT and GPT in a table of at least five rows, and explain why BERT is not used for open-ended generation. [BERT PDF p. 8]

<details><summary>Answer</summary>

Rows: encoder-only vs decoder-only; bidirectional vs causal; MLM (+NSP) vs next-token prediction; understanding vs generation; sees both sides vs cannot see future tokens; P(xᵢ ∣ left, right) vs P(xᵢ ∣ x₁ … xᵢ₋₁). Generation produces tokens left to right, so future tokens do not exist yet; BERT was trained assuming the whole sentence is visible, which mismatches generation.

</details>

6. A token is observed to be unchanged (not [MASK], not randomly replaced). What is the probability that it is a prediction target? (Worksheet Section D Q12(e)(i))

<details><summary>Answer</summary>

Unchanged-looking tokens = non-selected (0.85) + selected-but-unchanged (0.15 × 0.1 = 0.015). P(target ∣ unchanged) = 0.015 / 0.865 = **0.0173**.

</details>

## One-day revision

- **BERT** = Bidirectional Encoder Representations from Transformers; encoder-only; contextual vectors (bank/river ≠ bank/loan).
- **Why:** static embeddings, one-direction LMs, little labelled data → pre-train + fine-tune.
- **Sizes:** base 12 layers, 768, 12 heads, ≈ 110 M; large 24, 1024, 16, ≈ 340 M; dₖ = 64; max 512 tokens.
- **Input:** E = E_token + E_segment + E_position; token table V × H (30,000 × 768 = 23,040,000); segment 2 × H; learned positions 512 × H.
- **Special tokens:** [CLS] first, summary for classification/NSP; [SEP] separates; [MASK] for MLM; [PAD] fills, masked out of attention.
- **WordPiece:** "##" = continuation; play ##ing, un ##happi ##ness; greedy longest match; reduces [UNK].
- **Bidirectional attention:** no causal mask; P(xᵢ ∣ x₍<ᵢ₎, x₍>ᵢ₎) vs GPT P(xᵢ ∣ x<ᵢ).
- **MLM:** 15% selected; 80% [MASK], 10% random, 10% unchanged; target always the original; L = −Σ log P(xᵢ ∣ x∖M). N = 200 → 30 in loss, 27 changed.
- **NSP:** [CLS] A [SEP] B [SEP] → IsNext/NotNext (50/50) from h_CLS; later dropped (RoBERTa).
- **Pre-training:** L = L_MLM + L_NSP on BooksCorpus + Wikipedia; self-supervised.
- **Fine-tuning:** small head; sentence → [CLS]; token → every token; QA → start/end. Heads: MNLI 2,307; NER(9) 6,921.
- **QA span:** maximise start[i] + end[j], i ≤ j (sample: tokens 2–3, 4.5).
- **NER metrics:** per-class P, R, F1; macro, weighted, micro.
- **Limitations:** [MASK] mismatch; 15% signal; not generative; 512 limit; NSP weak; independent masked predictions; heavy.
- **BERT vs Transformer vs GPT:** enc-only/bidirectional/MLM/understanding vs enc+dec/translation vs dec-only/causal/next-token/generation.

## Two-hour revision

- Encoder-only, bidirectional, MLM + NSP, pre-train then fine-tune.
- Input = token + segment + position (learned); [CLS] [SEP] [MASK] [PAD].
- WordPiece "##" continuation pieces.
- MLM counts: 0.15N; then 80/10/10. In loss = all targets; changed = [MASK] + random.
- Heads: H × outputs + outputs; [CLS] for sentence tasks, every token for NER, start/end for QA.
- QA: best start + end with start ≤ end.
- Base 12/768/12 ≈ 110 M; large 24/1024/16 ≈ 340 M.
- Limitations list and the BERT vs GPT table.

## Thirty-minute revision

- BERT = Transformer encoder only, sees left and right.
- Input = token + segment + position embeddings. [CLS] first, [SEP] between, [PAD] fills.
- MLM: 15% → 80% [MASK], 10% random, 10% same; predict the original.
- 200 tokens → 30 in the loss, 27 changed.
- NSP: is B the next sentence? Uses [CLS].
- Fine-tune: [CLS] → class; each token → NER tag; start/end → QA span.
- New head = 768 × outputs + outputs (MNLI 2,307; NER 6,921).
- BERT understands, GPT generates (causal mask).
