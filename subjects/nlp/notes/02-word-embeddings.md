# 02 · Word embeddings and representation learning

> Sources: WordEmbeddings.pdf pp. 1–9 (one-hot, BoW, TF-IDF, word embeddings, Word2Vec, cosine similarity, CBOW, skip-gram, average Word2Vec), L3 worksheet "Can meaning be geometry? (Word2Vec)" pp. 1–14, "Glove and ELMO.pdf" pp. 1–11 (GloVe co-occurrence matrix and the L05 worksheet on contextual embeddings and ELMo), portal quizzes 03 (31 Aug), 04 (2 Sep), 05 (14 Sep) Q4, mid-term Q3–Q5, Q8–Q9, NLP Practice Sample Paper Section A Q5–Q8 and Section B Q3–Q4.
> Exam weight evidence: the syllabus "Preparation Guidelines" name **word embeddings** as a source of numericals and ask for special attention to the **maths of Word2Vec** and **cosine similarity**. The practice sample paper gives this block 4 of its 42 MCQs (Word2Vec parameter count, negative-sampling update count, GloVe weighting, ELMo) and 2 of its 18 long questions (analogy arithmetic with cosine similarity; ELMo for "bank" with static versus contextual). The mid-term asked 5 questions here (static-embedding failure points, one-hot vs embeddings, skip-gram vs CBOW, ELMo layers, ELMo's shallow bidirectionality). Final paper weights are unknown. The lecture notes cover GloVe only up to the co-occurrence matrix; the weighting function and loss come from the sample paper and the GloVe paper.

## Big picture

Block 01 turned text into count vectors (one-hot, BoW, TF-IDF). Those vectors are long, mostly zeros, and blind to meaning: "good" and "excellent" are as different as "good" and "banana". This block replaces them with **word embeddings**: short, dense vectors of real numbers **learned** from a large corpus, so that words used in similar ways get similar vectors and "closeness" can be measured with cosine similarity [Lecture WordEmbeddings p. 5]. Word2Vec (CBOW and skip-gram) learns them by a fill-in-the-blank game; GloVe learns them from global co-occurrence counts; both give **one fixed (static) vector per word**. ELMo then gives a **different (contextual) vector for each occurrence**, by reading the whole sentence with bidirectional LSTMs. The chain the instructor draws is: one-hot → Word2Vec/GloVe (one fixed vector per word) → FastText (subword-aware static) → ELMo (context-aware, BiLSTMs) → BERT/Transformers → GPT-style LLMs [Lecture Glove and ELMO p. 1].

> **Analogy:** A map of a city. One-hot gives every shop its own street with nothing nearby. Embeddings put shops on one map: all the sweet shops cluster in one market, all the phone shops in another. "Find a shop like this one" becomes "look at the nearest dots".

> **Yaad rakho:** "You shall know a word by the company it keeps." Jaise dost, waisa vector.

## Concepts

### Introduction to word representations

**Plain meaning.** A *word representation* is the way we turn a word into numbers. ML models need fixed-size numeric input, so every NLP system needs one.

**Two families** [Lecture WordEmbeddings p. 5]:

| Family | Methods | Idea |
|---|---|---|
| Count or frequency based | One-hot (OHE), BoW, TF-IDF | Count which words appear |
| Deep-learning trained (ANN) | Word2Vec (CBOW, skip-gram), then GloVe, ELMo | Learn dense vectors from context |

**Distributional hypothesis.** Words that occur in similar contexts tend to have similar meanings. Training pushes such words towards similar vectors [mid-term Q4]. "doctor" and "nurse" both appear near "hospital" and "patient", so they end up close; "banana" does not.

### One-hot encoding and its limitations

**Plain meaning.** Give every vocabulary word its own position. A word's vector is all zeros except a 1 in its own position.

**Instructor's example** [Lecture WordEmbeddings p. 1]. D1 = "The food is good", D2 = "The food is bad", D3 = "Pizza is Amazing". Vocabulary (7): The, food, is, good, bad, Pizza, Amazing. Then "The" = [1 0 0 0 0 0 0], "food" = [0 1 0 0 0 0 0], and D1 is a **4 × 7** matrix (4 words, each a 7-long one-hot row); D3 is 3 × 7.

**Advantage:** easy to implement (scikit-learn `OneHotEncoder`, pandas `get_dummies`) [Lecture WordEmbeddings p. 2].

**Disadvantages** [Lecture WordEmbeddings p. 2]:
1. **Sparse** (with a 50k vocabulary, each word is 49,999 zeros and one 1) → over-fitting.
2. **No fixed-size input**: a 4-word sentence is 4 × V, a 3-word sentence 3 × V, but ML algorithms need one fixed size.
3. **No semantic meaning**: every pair of different one-hot vectors is orthogonal (dot product 0) and equally far apart. food–pizza is as far as food–burger [mid-term Q4 R1].
4. **Out of vocabulary (OOV)**: a test word not in the vocabulary (her "Burger") has no position.

### Word embeddings

**Plain meaning.** A *word embedding* is a short list of real numbers (a dense vector, typically 50–300 numbers) for each word, such that words closer in the vector space are expected to be similar in meaning [Lecture WordEmbeddings p. 5].

**Instructor's feature picture** [Lecture WordEmbeddings p. 5]: imagine dimensions "Gender", "Royal", "Age", "Food". Boy = (−1, 0.01, 0.03, …), Girl = (1, 0.02, 0.02, …), King = (−0.92, 0.95, 0.75, …), Queen = (0.93, 0.96, 0.68, …), Apple = (0.01, −0.02, 0.95, 0.91), Mango = (0.05, 0.02, 0.96, 0.92). Real embeddings are learned, not hand-labelled, and individual dimensions are usually **not** interpretable [mid-term Q4 R3]; her table is only an illustration. Google's pre-trained Word2Vec uses **300 dimensions**, trained on about 3 billion words of Google News [Lecture WordEmbeddings p. 8].

**Analogy arithmetic.** Offsets carry relations: king − man + woman ≈ queen [Lecture WordEmbeddings p. 6]. The answer is the vocabulary word whose vector has the highest **cosine similarity** with the result (Gensim: `most_similar(positive=["king","woman"], negative=["man"])`) [portal Quiz 03 (31 Aug) Q3].

**Cosine similarity and distance** [Lecture WordEmbeddings p. 6]:

```text
cos(a, b) = (a · b) / (‖a‖ ‖b‖)          range −1 … 1; 1 = same direction
cosine distance = 1 − cos(a, b)
angle 45°: cos = 1/√2 = 0.7071, distance = 0.29
angle 90°: cos = 0, distance = 1        angle 0°: cos = 1, distance = 0
```

**Advantages of Word2Vec embeddings** [Lecture WordEmbeddings p. 9]: sparse → **dense**; **semantic information captured** ("honest" near "good"); a **fixed** dimension (300) whatever the vocabulary size. (Her slide also writes "OOV is also solved"; strictly, standard Word2Vec has **no** vector for a word absent from its training vocabulary [mid-term Q3]. The OOV fix comes from subword models such as FastText and from ELMo's character layer.)

**Average Word2Vec** (sentence vector) [Lecture WordEmbeddings p. 9]: average the vectors of the words in a sentence to get one 300-number vector per sentence, which a classifier can use. It ignores word order [mid-term Q3 explanation].

**Two ways to use it** [Lecture WordEmbeddings p. 6]: use a **pre-trained** model (download Google Word2Vec or GloVe; this is **transfer learning**), or **train from scratch** on your own corpus (needs a huge corpus: her six-sentence demo gave near-random neighbours) [Lecture L3 worksheet pp. 7, 14].

### Word2Vec: CBOW, Skip-gram, Context window, Negative Sampling

**Plain meaning.** Word2Vec (Google, 2013) is a shallow neural network trained to play a **fill-in-the-blank game** on raw text. The game itself is not the goal: the weights it learns along the way **are** the word vectors [Lecture L3 worksheet p. 11].

> **Analogy:** "Claim your ___ now." Your brain guesses *reward, prize, gift, cashback* because you have seen those words in that slot before. Words that keep filling the same blanks drift close together [Lecture L3 worksheet p. 11].

**Context window.** The *window size* says how many words on each side of the centre word count as its neighbours (Gensim `window=2` = 2 on each side) [Lecture L3 worksheet p. 6]. In her CBOW example she says "window size = 5", meaning a 5-word span: 4 context words plus the centre [Lecture WordEmbeddings p. 7]. Read each question's wording carefully.

**CBOW (Continuous Bag of Words): context → centre word** [Lecture WordEmbeddings p. 7].
- Input: the context words (as one-hot vectors). Output: the centre word.
- Her example corpus "iNeuron Company Is Related To Data Science" (V = 7), 5-word window: [iNeuron, Company, Related, To] → Is; [Company, Is, To, Data] → Related; [Is, Related, Data, Science] → To.
- Network: each context one-hot (1 × 7) is multiplied by the same 7 × 5 input weight matrix; the hidden layer (size 5 = the embedding size) **averages** them; a 5 × 7 output matrix and softmax predict the centre word; the loss (ŷ − y) is reduced by backpropagation. After training, the row of the input matrix for "iNeuron" (e.g. [0.92, 0.44, 0.25, 0.36, 0.45]) is its 5-dimensional vector.

**Skip-gram: centre word → each context word** [Lecture WordEmbeddings p. 8].
- Input: the centre word. Output: each of its context words (one softmax per context position, all sharing weights).
- Gensim: `sg=1` = skip-gram, `sg=0` (default) = CBOW [portal Quiz 03 (31 Aug) Q2].

**Which to use.** Skip-gram makes several training pairs from each occurrence of a word, so even **rare words** get many updates; CBOW averages the context into one input, which is **faster** and works well for **frequent words** [mid-term Q5]. (The instructor's slide states "small dataset → CBOW, huge dataset → skip-gram" [Lecture WordEmbeddings p. 8]; the original paper and the mid-term explanation say skip-gram is better for rare words and small data. Give the mechanism, not just the slogan.) Improve either by more training data, a larger window, or a larger vector size [Lecture WordEmbeddings p. 8].

**Parameter count.** Input matrix W is V × d (one row per word = the embeddings). Output matrix W′ is d × V. Ignoring biases:

```text
parameters = V·d + d·V = 2·V·d
V = 20,000, d = 100  →  2 × 20,000 × 100 = 4,000,000      [Sample paper Section A Q5]
```

**Negative sampling.** A full softmax over V words needs V dot products for every training pair, which is too slow for large V. **Negative sampling** turns the task into small yes/no questions: "is this (centre, context) pair real?" For each real (positive) pair, draw **k** random "negative" words that were not in the context, and train a sigmoid to say 1 for the positive and 0 for each negative. So for each pair only **k + 1 output vectors** are updated (plus the one input vector of the centre word) [Sample paper Section A Q6].

```text
loss for one pair = −log σ(u_o · v_c) − Σ (k negatives) log σ(−u_n · v_c)
v_c = input vector of the centre word, u_o = output vector of the true context word,
u_n = output vectors of the k negatives, σ(x) = 1 / (1 + e^(−x))
```

Negatives are drawn from the unigram distribution raised to the power 3/4, which gives rare words a bit more chance than their raw frequency (and frequent words a bit less).

> **Exam tip:** "How many output vectors are updated with k = 5 negatives?" → **6** (1 positive + 5 negatives), not V and not 5. The L3 worksheet describes the same thing in plain words: pull each true neighbour toward the centre word; push a random non-neighbour (say "dinner") away [Lecture L3 worksheet p. 12].

### GloVe (Global Vectors for Word Representation)

**Plain meaning.** GloVe (Stanford, 2014) learns word vectors from **global** statistics: first count, over the whole corpus, how often each word appears near each other word (a **co-occurrence matrix** X); then fit vectors so that their dot products match the logarithms of those counts [Lecture Glove and ELMO p. 1].

**Instructor's co-occurrence example** [Lecture Glove and ELMO p. 1]: S1 = "I love Python", S2 = "I love Java". X_ij = number of times word j appears within the window of word i. With a window of 1 (verified by script):

| | I | love | Python | Java |
|---|---|---|---|---|
| I | 0 | 2 | 0 | 0 |
| love | 2 | 0 | 1 | 1 |
| Python | 0 | 1 | 0 | 0 |
| Java | 0 | 1 | 0 | 0 |

So X(I, love) = 2. (Her board changes the window to 2 and updates only the I–Python cell; with a full window of 2, I–Python and I–Java are 1 and the matrix stays symmetric. See Worked examples.)

**Co-occurrence probability.** P(j | i) = X_ij / X_i, where X_i = Σ_k X_ik is the **row total** of word i (the GloVe paper's definition). With window 1, P(I | love) = 2/4 = 0.5. (Her board writes 2/2 = 100%, dividing by the number of times "love" occurs; use the row total in an exam answer and state the definition you use.)

**Why ratios.** GloVe's key observation is that **ratios** of co-occurrence probabilities separate meaning: P(solid | ice) / P(solid | steam) is large (≈ 8.9), P(gas | ice) / P(gas | steam) is small (≈ 0.085), and for words related to both (water) or neither (fashion) the ratio is ≈ 1 (figures from the GloVe paper, Pennington et al. 2014).

**Training objective (cost function)** [Lecture Glove and ELMO p. 1 names it; formula from the GloVe paper]:

```text
J = Σ over i, j with X_ij > 0 of  f(X_ij) · ( w_iᵀ w̃_j + b_i + b̃_j − log X_ij )²

f(x) = (x / x_max)^α  if x < x_max,   else 1        usually x_max = 100, α = 3/4
```

**The weighting function f** [Sample paper Section A Q7]: very frequent pairs (with "the") should not dominate training, so f is capped at 1; very rare pairs are noisy, so they get a small weight (f(1) ≈ 0.03, f(10) ≈ 0.18, f(50) ≈ 0.59, f(100) = f(1000) = 1; verified); pairs with X_ij = 0 are skipped (log 0 is undefined). In the sample paper's assertion–reason item, **both A and R are true and R explains A**.

### Word2Vec vs GloVe

| | Word2Vec | GloVe |
|---|---|---|
| Learns from | **Local** context windows, one (centre, context) pair at a time | **Global** co-occurrence counts over the whole corpus |
| Method | **Predictive**: a shallow network predicts context (skip-gram) or centre (CBOW) | **Count-based**: weighted least-squares fit of w_iᵀ w̃_j to log X_ij |
| Training data pass | Streams through the corpus many times | Builds X once, then trains only on the non-zero cells |
| Efficiency trick | Negative sampling (or hierarchical softmax) | Weighting function f(X_ij) |
| Output | One static vector per word | One static vector per word (usually w + w̃) |
| Shared weaknesses | Polysemy blended into one vector; OOV words have no vector; antonyms ("hot", "cold") land close because they share contexts [mid-term Q3] | Same |

> **Exam tip:** "GloVe learns from global co-occurrence counts instead of local windows **but is still static**" [mid-term Q3 explanation]. Name both the difference (global counts vs local prediction) and the similarity (static, one vector per type).

### Contextual word embeddings

**Plain meaning.** A *static* embedding is **one vector per word**. A *contextual* embedding is **one vector per occurrence**: the word **plus** the sentence around it [Lecture Glove and ELMO p. 2].

**The problem it fixes: polysemy** (one word, several meanings). "The bank put an extra **charge** on my card" (fee), "My phone will not hold a **charge**" (battery), "The police filed a **charge**" (accusation). Static GloVe gives "charge" one blurred average vector for all three [Lecture Glove and ELMO p. 2]. So the cosine of the two static "charge" vectors (fee vs battery) is **exactly 1.0**; a contextual model gives clearly less than 1.0 (about 0.5–0.7 in her run) [Lecture Glove and ELMO pp. 3, 8].

> **Analogy:** A pocket dictionary gives "charge" one entry that blends every meaning. A friend sitting beside you, who heard your whole sentence, knows at once whether you meant a bank fee, a phone battery or a police case [Lecture Glove and ELMO p. 3].

### ELMo (Embeddings from Language Models)

**Plain meaning.** ELMo (Peters et al., 2018) reads the whole sentence with a **language model** (a model that predicts the next word) and uses the model's **internal vectors** for each word as that word's embedding. Because those internal vectors have already absorbed the sentence, they are contextual [Lecture Glove and ELMO p. 5].

**Architecture** (three parts):
1. **Character-level input layer.** Each word's first vector is built from its **characters** (a character CNN), not looked up in a table. So a brand-new word ("RuPay", "GST2024") still gets a sensible starting vector instead of `[UNK]` [Lecture Glove and ELMO p. 6; portal Quiz 04 (2 Sep) Q2]. This layer is **context-independent**: "bank" gets the same input vector in every sentence [mid-term Q8].
2. **Bidirectional LSTM language model (biLM), 2 layers.** A **forward** LM reads left-to-right and predicts the next word; a separate **backward** LM reads right-to-left and predicts the previous word [Lecture Glove and ELMO p. 1 figure]. They are trained with their own objectives and **joined (concatenated) afterwards**, so ELMo's bidirectionality is **shallow**: no layer combines left and right context jointly (BERT does that in every layer) [mid-term Q9].
3. **Task-specific weighted sum of layers.** For token k, ELMo_k = γ · Σ_j s_j · h_k,j over the layers j = 0 (character layer), 1, 2 (biLSTM layers, forward and backward states joined). The weights s_j (softmax-normalised) and the scale γ are learned **by the downstream task**. Lower layers capture more **syntax** (part of speech); higher layers capture more **word sense** [Lecture Glove and ELMO p. 6; mid-term Q8].

So for "She sat on the river bank" vs "He deposited cash at the bank": the two **input-layer** vectors of "bank" are identical; the two **top-layer** vectors differ and reflect the two senses [mid-term Q8].

**What ELMo still cannot do.** Contextual vectors fix word sense, but they are still not full sentence understanding: negation ("I did NOT authorise this charge" still routes like "authorise this charge"), sarcasm, long-range reasoning [Lecture Glove and ELMO p. 11; portal Quiz 05 (14 Sep) Q4]. These motivate attention and Transformers.

### Static vs contextual embeddings

| | Static (Word2Vec, GloVe) | Contextual (ELMo, BERT) |
|---|---|---|
| Vectors per word | One, fixed | One per occurrence |
| Knows the sentence? | No | Yes (reads both directions) |
| Same word, two senses | Identical vector (cosine = 1.0) | Different vectors |
| New / unseen word | Often missing (OOV) | ELMo: built from characters; BERT: WordPiece pieces |
| Memory | A V × d lookup table | The whole network's weights (much larger) |
| Inference cost | One table lookup per word (microseconds) | A full forward pass over the sentence (milliseconds) |

[Lecture Glove and ELMO p. 8; Sample paper Section B Q4]

> **Exam tip:** "Measure, do not assume." On her small bank-complaint data, contextual vectors did not clearly beat GloVe-average on macro-F1: routing was driven by unambiguous keywords (ATM, UPI, OTP) and a 17-row test set is too noisy to show a 0.05–0.10 gap [Lecture Glove and ELMO p. 11; portal Quiz 04 (2 Sep) Q3]. A hybrid (static for clear keywords, contextual for ambiguous ones) trades accuracy, latency and robustness [portal Quiz 04 (2 Sep) Q4].

## Worked examples

### Example 1 — Word2Vec parameter count [Sample paper Section A Q5]

V = 20,000 words, d = 100, input matrix W (V × d), output matrix W′ (d × V), no biases.

```text
W  : 20,000 × 100 = 2,000,000
W′ :    100 × 20,000 = 2,000,000
Total = 4,000,000            → option (C)
```

Traps: 2,000,000 counts only one matrix; 20,100 adds instead of multiplying.

### Example 2 — negative-sampling update count [Sample paper Section A Q6]

Skip-gram with negative sampling, k = 5 negatives per positive pair.

```text
Output vectors updated = 1 (the true context word) + 5 (negatives) = 6      → option (C)
(Also updated: the one input vector of the centre word.)
Full softmax would touch all V output vectors; with V = 20,000 that is 20,000 vs 6.
```

### Example 3 — skip-gram training pairs for a window [Lecture L3 worksheet p. 12]

Sentence: "claim your free cashback today", window = 2 (2 words each side; her code uses `range(max(0, i − 2), min(len, i + 3))` and skips `i == j`).

| Centre | Context words (pairs) | Count |
|---|---|---|
| claim | your, free | 2 |
| your | claim, free, cashback | 3 |
| free | claim, your, cashback, today | 4 |
| cashback | your, free, today | 3 |
| today | free, cashback | 2 |
| **Total** | | **14 pairs** |

Words near the edges have fewer neighbours, so the total is less than 2 × window × length (= 20). With window 1 the same sentence gives 8 pairs. (Verified by script.)

### Example 4 — CBOW averaging by hand [Lecture L3 worksheet p. 11]

Vectors: free = [0.2, 0.5, −0.1], claim = [0.3, 0.4, 0.0], your = [−0.1, 0.2, 0.1], cashback = [0.4, 0.3, −0.2]. CBOW predicts "free" from claim, your, cashback.

```text
context = (claim + your + cashback) / 3
        = ([0.3, 0.4, 0.0] + [−0.1, 0.2, 0.1] + [0.4, 0.3, −0.2]) / 3
        = [0.6, 0.9, −0.1] / 3 = [0.20, 0.30, −0.03]
```

Compare with the real "free" = [0.2, 0.5, −0.1]: the first number matches, the second is off, so training nudges "free" and its neighbours so that next time the average lands closer. The average of all four words, [0.20, 0.35, −0.05], is the message vector for "claim your free cashback" (average Word2Vec) [Lecture L3 worksheet p. 13]. (Verified.)

### Example 5 — analogy with cosine similarity [Sample paper Section B Q3]

king = (5, 3), man = (2, 1), woman = (1, 3). Candidates: queen = (4, 5), prince = (5, 1), castle = (1, −2).

**(a)** v = king − man + woman = (5 − 2 + 1, 3 − 1 + 3) = **(4, 5)**. ‖v‖ = √41 ≈ 6.403.

**(b)**

| Candidate | v · c | ‖c‖ | cos = v·c / (‖v‖‖c‖) |
|---|---|---|---|
| queen (4, 5) | 16 + 25 = 41 | √41 ≈ 6.403 | 41 / 41 = **1.000** |
| prince (5, 1) | 20 + 5 = 25 | √26 ≈ 5.099 | 25 / 32.65 ≈ **0.766** |
| castle (1, −2) | 4 − 10 = −6 | √5 ≈ 2.236 | −6 / 14.32 ≈ **−0.419** |

Predicted word: **queen** (highest cosine). (Verified by script.)

**(c) Why analogies fail on real embeddings:** (1) the relation offset is noisy when the words co-occur in many unrelated contexts (bird:fly :: fish:swim, where "fly" is also an insect and travel) [portal Quiz 03 (31 Aug) Q3]; (2) polysemous words have one blended vector; (3) rare words have poorly trained vectors; (4) the input words themselves are usually excluded from the answer and the nearest neighbour may be a near-synonym of the input. Word2Vec learns the vectors by **predicting** local context (skip-gram/CBOW with negative sampling); GloVe fits them to **global log co-occurrence counts** with a weighted least-squares loss.

### Example 6 — GloVe co-occurrence matrix, window 2 [Lecture Glove and ELMO p. 1]

S1 = "I love Python", S2 = "I love Java", window = 2 (each sentence has only 3 words, so every pair in a sentence co-occurs):

| | I | love | Python | Java | Row total X_i |
|---|---|---|---|---|---|
| I | 0 | 2 | 1 | 1 | 4 |
| love | 2 | 0 | 1 | 1 | 4 |
| Python | 1 | 1 | 0 | 0 | 2 |
| Java | 1 | 1 | 0 | 0 | 2 |

P(I | love) = X(love, I) / X_love = 2/4 = 0.5. "Python" and "Java" have **identical rows**, so GloVe would give them similar vectors: they appear in the same contexts. (Verified by script.)

### Example 7 — GloVe weighting values (new example)

f(x) = (x/100)^0.75 for x < 100, else 1.

| X_ij | f(X_ij) |
|---|---|
| 1 | 0.032 |
| 10 | 0.178 |
| 50 | 0.595 |
| 100 | 1 |
| 1,000 | 1 (capped) |

A pair seen 1,000 times gets the same weight as one seen 100 times: frequent pairs cannot dominate. A pair seen once gets only 3% of the weight: rare noise is damped. (Verified.)

### Example 8 — negative-sampling noise distribution (new example)

Three words with counts 81, 16, 1. Unigram probabilities: 81/98, 16/98, 1/98 ≈ 0.827, 0.163, 0.010. Raise counts to the power 3/4: 81^0.75 = 27, 16^0.75 = 8, 1^0.75 = 1; total 36. Noise probabilities: 27/36 = **0.750**, 8/36 = **0.222**, 1/36 = **0.028**. The rare word's chance of being drawn as a negative almost triples (0.010 → 0.028). (Verified.)

### Example 9 — the negative-sampling loss for one pair (new example)

Scores: positive u_o · v_c = 2; two negatives with u_n · v_c = −1 and 0.5.

```text
L = −ln σ(2) − ln σ(−(−1)) − ln σ(−0.5)
  = −ln 0.881 − ln 0.731 − ln 0.378
  = 0.127 + 0.313 + 0.974 = 1.414
```

The second negative (score 0.5, wrongly looking "real") contributes most; training will push it down. (Verified.)

## How it is asked

- **Sample paper Section A Q5 (MCQ):** Word2Vec parameter count 2Vd. **Q6:** outputs updated with k negatives = k + 1. **Q7:** assertion–reason on GloVe weighting (both true, R explains A). **Q8:** which statement about ELMo is correct (vector from the whole sentence via a bidirectional LSTM LM).
- **Sample paper Section B Q3 (long, numerical + theory):** king − man + woman, cosine with each candidate, name the answer; two reasons analogies fail; how Word2Vec and GloVe differ in training.
- **Sample paper Section B Q4 (long, theory):** ELMo for "bank" in two sentences: character input, biLSTM layers, task-specific weighting; compare static vs contextual on polysemy, memory, inference cost.
- **Mid-term:** static-embedding failure points (antonyms close, one vector per type, OOV, t-SNE distances unreliable) (Q3); why embeddings beat one-hot (Q4, assertion with three reasons); skip-gram vs CBOW for rare words (Q5); ELMo input vs top-layer vectors (Q8); ELMo shallow vs BERT deep bidirectionality (Q9).
- **Portal quizzes 03–05:** Gensim `sg=1`; analogy geometry and why it fails; which words a contextual model separates ("credit", "charge"); ELMo's character encoder and OOV; static vs contextual trade-offs.

## Exam recipe

**Word2Vec parameters.** Embedding matrix V × d + output matrix d × V = 2Vd (add biases only if the question says so).

**Negative sampling.** Per positive pair: update k + 1 output vectors and 1 input vector. Loss = −log σ(pos) − Σ log σ(−neg).

**Skip-gram pairs.**
1. Number the words.
2. For each centre word, list the words within ±window (stop at the sentence edges).
3. Write each (centre, context) pair; count them.

**Analogy a : b :: c : ?**
1. v = b − a + c (for "man : woman :: king : ?", v = woman − man + king).
2. For each candidate: dot product, both norms, cosine.
3. Answer = highest cosine. State the cosine values.

**Cosine similarity.** cos = a·b / (‖a‖‖b‖); distance = 1 − cos. Show the dot product and the norms separately.

**GloVe.** Build X (count neighbours within the window, both directions) → P(j | i) = X_ij / row total → loss Σ f(X_ij)(w_iᵀw̃_j + b_i + b̃_j − log X_ij)² → f caps frequent pairs, damps rare ones.

**ELMo answer (long).** Character CNN (OOV-proof, context-free) → 2-layer forward LM + backward LM (LSTMs), concatenated → task-learned weighted sum γ Σ s_j h_j → lower layer syntax, higher layer sense → same input vector, different top vectors for "bank" → compare with static on polysemy, memory, compute.

## Traps

- **Counting only one matrix** in Word2Vec: there are two (input and output), 2Vd.
- **k negatives → k + 1 updated output vectors**, not k and not V.
- **Window "2" means 2 on each side** in Gensim; check whether the question means a span.
- **Edge words have fewer pairs**: do not just multiply 2 × window × length.
- **Analogy order**: man : woman :: king : ? → king − man + woman, not man − king + woman.
- **Cosine, not raw dot product**, picks the nearest word (a long vector can have a big dot product but a small cosine).
- **"Word2Vec solves OOV"** is false for standard Word2Vec; FastText (subwords) and ELMo (characters) handle unseen words.
- **Embedding dimensions are not hand-assigned** ("is a person", "is edible"); they are learned.
- **GloVe is still static.** It differs from Word2Vec in *how* it learns, not in giving one vector per word.
- **ELMo's character layer is context-free**: the two input vectors of "bank" are identical; only the biLSTM layers differ.
- **ELMo is not "deeply" bidirectional**: two separate one-way LMs joined at the end; BERT mixes both sides in every layer.
- **t-SNE plots**: local neighbourhoods are meaningful, gaps between clusters are not [mid-term Q3].

## Practice

**Q1.** (new example) Word2Vec with V = 50,000 and d = 300, input and output matrices, no biases. How many parameters? How many output vectors are updated per positive pair with k = 10 negatives?

<details><summary>Answer</summary>

2 × 50,000 × 300 = **30,000,000** parameters. Output vectors updated per pair = 10 + 1 = **11** (plus the centre word's input vector).

</details>

**Q2.** (new example) List all skip-gram pairs for "the quick brown fox jumps" with window = 1. How many are there?

<details><summary>Answer</summary>

(the, quick), (quick, the), (quick, brown), (brown, quick), (brown, fox), (fox, brown), (fox, jumps), (jumps, fox). **8 pairs.** (Verified by script.)

</details>

**Q3.** (adapted from Sample paper Section B Q3) Vectors: paris = (4, 1), france = (3, 0), italy = (1, 2). Candidates: rome = (2, 3), milan = (3, 1), pasta = (−1, 2). Solve france : paris :: italy : ? using cosine similarity.

<details><summary>Answer</summary>

v = paris − france + italy = (4 − 3 + 1, 1 − 0 + 2) = **(2, 3)**, ‖v‖ = √13 ≈ 3.606.
rome: v·c = 4 + 9 = 13, ‖c‖ = √13 → cos = **1.000**.
milan: 6 + 3 = 9, ‖c‖ = √10 ≈ 3.162 → cos = 9 / 11.40 ≈ **0.789**.
pasta: −2 + 6 = 4, ‖c‖ = √5 ≈ 2.236 → cos = 4 / 8.062 ≈ **0.496**.
Answer: **rome**. (Verified by script.)

</details>

**Q4.** (adapted from Sample paper Section B Q4) Explain how ELMo gives "bank" different vectors in "She sat on the river bank" and "He deposited cash at the bank", and compare static and contextual embeddings on polysemy, memory and inference cost.

<details><summary>Answer</summary>

ELMo first builds each word's vector from its characters with a character CNN: "bank" gets the **same** input vector in both sentences (this layer is context-free and also handles unseen words). Then a 2-layer forward LSTM language model reads left-to-right and a separate backward LSTM language model reads right-to-left; at each layer the forward and backward states for "bank" are concatenated. In sentence 1 these states have seen "river"; in sentence 2, "deposited cash". Finally the downstream task learns weights s_j and a scale γ and takes ELMo = γ Σ s_j h_j over the character layer and the two LSTM layers (lower layers carry syntax, higher layers word sense). So the top-layer vectors differ and fall near the river sense and the money sense.
Static (Word2Vec/GloVe): one vector per word type, polysemy blended (cosine of the two "bank" vectors = 1.0); memory = one V × d table; inference = a lookup. Contextual (ELMo): one vector per occurrence, senses separated; memory = all the network's weights; inference = a full biLSTM pass over the sentence, much slower.

</details>

**Q5.** (adapted from mid-term Q3) Which are true? (I) Word2Vec puts "hot" and "cold" close. (II) "bank" gets one vector blending its senses. (III) An unseen word gets a vector by averaging character vectors. (IV) Distances between t-SNE clusters reliably show distances in the original space.

<details><summary>Answer</summary>

**I and II only.** I: antonyms share contexts ("it is ___ today"). II: one vector per type. III is false: standard Word2Vec has no vector for an unseen word (that is FastText or ELMo's character layer). IV is false: t-SNE keeps local neighbourhoods, not global distances.

</details>

## One-day revision

- **Representations**: count-based (one-hot, BoW, TF-IDF) vs learned (Word2Vec, GloVe, ELMo). Distributional hypothesis: similar contexts → similar meaning → similar vectors.
- **One-hot**: 1 in the word's own slot. Limits: sparse (over-fitting), no fixed-size sentence input, no meaning (all pairs orthogonal, equally far), OOV.
- **Embedding**: dense real vector (50–300 numbers); similar words close; king − man + woman ≈ queen; cosine = a·b/(‖a‖‖b‖); distance = 1 − cos (45° → 0.7071, distance 0.29).
- **Word2Vec** = shallow network, fill-in-the-blank. **CBOW**: context → centre (average of context vectors; fast, good for frequent words). **Skip-gram**: centre → each context word (more updates per occurrence; good for rare words). Gensim `sg=1` skip-gram, `sg=0` CBOW.
- **Window** = words on each side. Pairs for "claim your free cashback today", window 2 = 14.
- **Parameters** = 2Vd: 20,000 × 100 → 4,000,000.
- **Negative sampling**: per positive pair, k negatives; update k + 1 output vectors (k = 5 → 6). Loss −log σ(pos) − Σ log σ(−neg). Negatives drawn ∝ count^0.75.
- **GloVe**: global co-occurrence matrix X; P(j | i) = X_ij / row total; loss Σ f(X_ij)(w_iᵀw̃_j + b_i + b̃_j − log X_ij)²; f = (x/100)^0.75 capped at 1 (frequent pairs don't dominate, rare noise damped, zeros skipped). Ratios like P(solid|ice)/P(solid|steam) carry meaning.
- **Word2Vec vs GloVe**: local prediction vs global counts; negative sampling vs weighting f; both static, both blend polysemy and miss OOV.
- **Contextual**: one vector per occurrence. "charge" (fee/battery/accusation): static cosine = 1.0, contextual < 1.
- **ELMo**: character CNN (context-free, handles OOV) → 2-layer forward + backward LSTM LMs, concatenated (shallow bidirectional) → task-weighted sum γ Σ s_j h_j; low layers syntax, high layers sense. Same input vector for "bank", different top vectors.
- **Static vs contextual**: one fixed vs one per occurrence; table lookup vs full network pass; small table vs large model.

## Two-hour revision

- **Exam:** Word2Vec parameters = 2Vd; k negatives → k + 1 output vectors updated.
- **Exam:** analogy a : b :: c : ? → v = b − a + c, then the highest **cosine**. king − man + woman = (4, 5) → queen (cos 1.0).
- Skip-gram pairs: list ±window neighbours per word; edges have fewer.
- CBOW = average context → centre; skip-gram = centre → each context word; skip-gram better for rare words.
- GloVe = weighted least squares on log co-occurrence; f(x) caps frequent and damps rare pairs; still static.
- ELMo: char CNN → biLSTM forward + backward LMs → weighted layer sum; contextual, OOV-proof, shallowly bidirectional.
- **Trap:** standard Word2Vec has no vector for an unseen word.
- **Trap:** ELMo's character-layer vectors for "bank" are identical in both sentences.

## Thirty-minute revision

- cos(a, b) = a·b / (‖a‖‖b‖); distance = 1 − cos.
- Word2Vec parameters = 2 × V × d (20k × 100 → 4M).
- Negative sampling with k negatives updates k + 1 output vectors.
- CBOW: context → word; skip-gram: word → context (`sg=1`).
- GloVe: global co-occurrence counts, weighting f caps frequent pairs; still one vector per word.
- ELMo: characters → forward + backward LSTM LMs → weighted sum of layers; one vector per occurrence.
- Static cosine of the same word in two sentences = 1.0; contextual < 1.
- Don't say Word2Vec solves OOV; FastText and ELMo do.
