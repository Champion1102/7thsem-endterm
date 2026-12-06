# Robustness, Fairness, Calibration, Tokenization, OOV Problem, Subwords - Revision

Source: https://my.newtonschool.co/course/v1os9nph20u7/assessment/2j16atg9rkyi
Date: 26 Aug 2026 (portal quiz list; the review page shows "Test Date Nov 30, 2026"). Questions: 4. Score shown: 10/20 XP.

Q1. What is tokenisation in NLP? (2 marks)
A. Removing stopwords
B. Converting text to lowercase
C. Splitting text into smaller units [correct]
D. Generating embeddings
Explanation: Tokenisation breaks text into words, subwords, or characters.

Q2. The word 'UPI' appears in 40 of 55 training documents. Using smooth IDF = log((N+1)/(df+1)) + 1, which value is closest to IDF('UPI'), and what is the implication? (2 marks)
A. IDF ≈ 2.74 — 'UPI' is strongly emphasised and becomes the most discriminative feature
B. IDF ≈ 1.31 — 'UPI' is downweighted, reducing its discriminative power despite being a key routing signal [correct]
C. IDF ≈ 0.00 — 'UPI' is entirely zeroed out and discarded
D. IDF ≈ 1.00 — TF-IDF and BoW assign identical weight to 'UPI'
Explanation: IDF = log((55+1)/(40+1)) + 1 = log(56/41) + 1 ≈ 0.312 + 1 = 1.312. This small multiplier means TF-IDF barely rewards high term-frequency for 'UPI', even though it is a critical routing signal for the UPI complaint category. BoW preserves the raw count without this penalty. This is the mathematical explanation for why TF-IDF can underperform BoW on domain-specific corpora with high-frequency keywords.

Q3. A student modifies the BPE training loop to stop early when the most frequent pair count drops below 2 (i.e., every remaining pair appears at most once). On the 8-word corpus from Section 2, this fires after ~9 rounds. She then trains a second tokenizer with range(100) — running all 100 rounds. Compare the two tokenizers on: (a) vocabulary size, (b) avg tokens per word, (c) generalization to new words. (3 marks)
A. 100-round tokenizer is strictly better on all three: larger vocab, fewer tokens, better generalization
B. 9-round tokenizer: smaller vocab, more tokens per word, better generalization to new words. 100-round tokenizer: larger vocab (contains many corpus-specific whole-word merges), fewer tokens (words often collapse to 1 token), but worse generalization — it over-fits the 8-word corpus by memorizing whole-word sequences as single pieces [correct]
C. Both tokenizers are identical after round 9 because the early-stop condition and range(100) produce the same merges — rounds 10–100 find no valid pairs and do nothing
D. 9-round tokenizer crashes because Counter.most_common(1) throws an exception on an empty Counter
Explanation:
(a) Vocabulary size: 9-round: 9 new merged symbols added to base chars → compact vocab. 100-round: ~9 meaningful merges + ~91 rounds merging singleton pairs → 100 new symbols, many useless.
(b) Avg tokens per word: After 9 rounds: some frequent subwords merged, moderate fragmentation. After 100 rounds: entire words in the 8-word corpus may be single tokens (e.g., "customer"→one piece) → very few tokens per training word.
(c) Generalization: 9-round: learned pieces are based on truly frequent patterns → subwords reusable on new complaints. 100-round: rounds 10–100 merge pairs that appear exactly once (e.g., the unique beginning of "answered"). These pieces are hyper-specific to the 8-word corpus. A new word like "unanswered" may not benefit from the over-merged "answered" token and instead falls back to character-level for "un" + the merged piece, creating inconsistent tokenization.
Option C is wrong: range(100) runs 100 iterations regardless; Python's Counter does not raise an error on an empty or singleton-frequency dict — it returns the singleton pair. Option D is wrong: Counter.most_common(1) on a non-empty Counter always returns a result; it only fails on an empty Counter, which doesn't occur here until all characters are merged into one symbol.

Q4. A TF-IDF retrieval failure occurs because: (i) IDF penalises high-frequency domain terms (architectural), AND (ii) the corpus over-represents one complaint category making key terms appear in 73% of docs (data-driven). Which classification and proposed fix is most appropriate? (3 marks)
A. Purely Architectural — fix only the IDF formula; corpus statistics are irrelevant
B. Purely Data-driven — rebalancing the corpus fully resolves the IDF penalty issue
C. Interaction failure (Architectural × Data-driven) — neither fix alone resolves it; both the formula and corpus must be addressed jointly [correct]
D. Evaluation failure — Precision@3 fails to detect per-class degradation
Explanation: The IDF formula amplifies corpus imbalance: if the corpus were balanced, IDF would assign a higher weight; if IDF were replaced, skew would matter less. Neither fix alone is sufficient — both must be combined. Option A commits the proximate-cause fallacy; B commits the symmetric fallacy; D identifies a secondary masking issue (Precision@3 also hides class-level degradation) but not the primary root cause.
