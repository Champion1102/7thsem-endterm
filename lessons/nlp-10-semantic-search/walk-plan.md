# NLP block 10 walkthrough v2: plan

Block: Unit 10, embeddings and semantic search. Notes: `subjects/nlp/notes/10-semantic-search.md`.
Quiz bank: `subjects/nlp/quiz/10-semantic-search.js`. No film, no `lesson.js`, so no `legacyStep`.

## 1. What the exam asks

All from `sources/nlp/raw/`:

- **Syllabus, Preparation Guidelines:** numericals may come from "similarity measures"; pay special
  attention to the maths of **cosine similarity**.
- **LLM Lecture Notes pp. 8–10 (§3.1–3.9):** the definitions this block teaches, the worked cosine
  q = [1, 2], d = [2, 1] → 4/5 = 0.80 (p. 8), ‖u − v‖² = 2 − 2cos for normalised vectors (p. 8), the
  pruning / Gini / Word2Vec retrieval table 0.91 / 0.72 / 0.18 (p. 9), the sparse / dense / hybrid
  table (p. 9 §3.6), vector database payloads, ANN, HNSW, IVF, PQ (p. 9 §3.7), bi- vs cross-encoder
  (p. 9 §3.8), the `doc_vectors @ query_vector` pseudocode (p. 9 §3.9), and five checkpoint
  questions (p. 10). Practice Part B Q3 (answer key p. 21): q = [2, 1], d = [1, 2], cosine 0.8.
- **NLP Practice Sample Paper, Section A** (1 mark MCQs): Q33 unit vectors, cos 0.8, ‖a − b‖² = 0.4;
  Q34 IVF, 10 M vectors, 100 clusters, probe 5 → 500,000; Q35 why a cross-encoder only reranks.
- **Sample Paper Section B Q15** (the long question): (a) bi-encoder vs cross-encoder and why both;
  (b) how HNSW and IVF work, and the efSearch / M / nprobe trade-offs; (c) 1,000,000 vectors, 1,000
  lists, nprobe 10 → 1,000 + 10,000 = 11,000 computations vs 1,000,000 (≈ 91×); (d) hybrid search
  with an example.
- No portal quiz or mid-term question covers this block.

Expected working: cosine in three lines (dot, both norms, divide); a comparison table for the three
measures; the IVF count as centroids + nprobe × N/nlist; RRF as a rank table; a labelled two-stage
pipeline for bi/cross-encoders.

## 2. The beginner's starting point

They have met (blocks 01–02, 05–06): text as one-hot / bag-of-words / TF-IDF count vectors (long,
mostly zeros); word vectors such as Word2Vec, and cosine for word vectors; the Transformer encoder and
BERT's [CLS]. They have **not** met: a vector for a whole sentence, comparing measures, search over
millions of passages, indexes, fusion or rerankers. The walk re-teaches cosine from zero (it is the
instructor's named topic) and reminds them where they saw it.

## 3. Concepts, in order (prerequisite in brackets)

| id | Concept | Builds on |
|---|---|---|
| c01 | A list of numbers for meaning: text embeddings and the embedding space | block 01 one-hot |
| c02 | From words to sentences and documents: mean pooling, sentence encoders, chunks | c01 |
| c03 | Cosine similarity (instructor's worked example; normalising) | c01 |
| c04 | Euclidean distance and dot product (gap item; ‖u − v‖² = 2 − 2cos) | c03 |
| c05 | When the three measures disagree, and how normalising fixes it | c03, c04 |
| c06 | Semantic search: the pipeline, top-k, the pseudocode | c02, c03 |
| c07 | Sparse retrieval and the BM25 idea; dense vs sparse | c06, block 01 TF-IDF |
| c08 | Vector databases and ANN (payloads, exact search cost, recall, PQ) | c06 |
| c09 | IVF: clusters, nlist, nprobe, the cost arithmetic | c08 |
| c10 | HNSW: a layered graph, greedy hops, M / efConstruction / efSearch | c08 |
| c11 | Hybrid search and Reciprocal Rank Fusion | c07, c06 |
| c12 | Reranking: bi-encoder vs cross-encoder, two-stage retrieval | c06, c11 |
| c13 | One full question: Sample Paper Section B Q15 (faded) | all |
| c14 | Recap and exam card | all |

## 4. Each concept

**c01 Text embeddings.** Core: a model turns any text into a fixed-length list of numbers, placed so
that texts with similar meaning get nearby lists. Analogies considered: GPS coordinates for meaning;
a library map; colour codes (RGB). Chosen: **the library map** (same as the notes), because "near on
the map" is exactly what search uses. Build: the instructor's two sentences, word overlap struck out
(only `model` is shared), then both pinned near each other on a toy 2-number map, a pizza sentence far
away, arrows from the origin. Traps: thinking similar = shared words; reading meaning into one
coordinate; mixing models. Check: why can two sentences with little overlap have close lists
(checkpoint p. 10). Name: embedding, embedding model, dense, dimension, embedding space.

**c02 Sentence and document embeddings.** Core: search compares whole passages, so we need one list
per sentence or chunk. Analogy: one photo vs a group photo (notes). Build: mean pooling table
dog (1, 2), bites (3, 0), man (2, 4) → (2, 2), cell by cell; then "man bites dog" gives the same
(2, 2) (limitation → fix: a sentence encoder reads the whole sentence in order, then pools); then a
50-page document split into chunks. Trap: one list for a whole long document blurs topics. Check:
mean of (4, 0), (2, 2), (0, 4).

**c03 Cosine similarity.** Core: compare directions, ignore length. Analogy: two people pointing at
the same star with long and short arms. Build: q = [1, 2], d = [2, 1] in three lines (dot 4, norms √5,
4/5 = 0.80); then [1, 0] vs [1, 1] = 0.707; then dividing by the length (normalising) and seeing
that for unit lists the dot product already is the cosine. Name: cosine similarity, dot product,
norm, unit vector, normalise; range −1 … 1. Watch out: [1, 2] and [2, 4] have cosine exactly 1.
Check: [1, 3] vs [3, 1] → 0.6.

**c04 Euclidean distance and dot product (gap item, full builds).** Core: ruler distance, smaller is
closer; dot product, bigger is closer but grows with length. Build: q = [1, 2] with d = [2, 1] and a
stretched d′ = [4, 2] (same direction): dot 4 → 8, distance √2 → 3, cosine 0.8 → 0.8. Then the link
‖u − v‖² = ‖u‖² + ‖v‖² − 2u·v → 2 − 2cos for unit lists, checked on q̂, d̂ (0.4) = Sample Paper
Q33. Traps: "bigger distance is better"; forgetting the 2. Check: unit lists with cos 0.5 → 1.

**c05 When the measures disagree.** Core: dot and distance feel length, cosine does not; normalise
and they all agree. Build: q = [3, 4], A = [0.6, 0.8], B = [8, 2], C = [4, 4] table cell by cell
(dot 5 / 32 / 28, cos 1.000 / 0.776 / 0.990, distance 4.000 / 5.385 / 1.000) → winners B, A, C; then
the normalised table (A > C > B for all three). Name: magnitude. Check: q = [1, 1], X = [5, 5],
Y = [1, 0.9], Z = [2, 0]: which wins under Euclidean distance (Y).

**c06 Semantic search.** Core: embed every chunk once, embed the question, return the nearest few.
Build: the instructor's pipeline drawn box by box; the pruning / Gini / Word2Vec table with 0.91 /
0.72 / 0.18; the pseudocode line `scores = doc_vectors @ query_vector`. Name: semantic search, dense
retrieval, top-k. Check: why a plain dot product works in the pseudocode (normalize=True).

**c07 Sparse retrieval and BM25.** Core: score by the exact words a passage contains; great for IDs.
Why: "Rule FIN-204" lost by dense search. Build: a vocabulary-long list of mostly zeros; the BM25
idea as TF-IDF plus two fixes; numbers (IDF 4.557; tf 1 → 4.56, 3 → 7.16, 6 → 8.36, 10 → 8.95;
tf 3 in a double-length document → 5.90). Name: sparse retrieval, BM25, saturation, length
normalisation. Watch out: dense is not always better (comparison table, two rows). No check (the
quiz bank covers it; keeps the interactive share low).

**c08 Vector databases and ANN.** Core: store list + payload; finding the exact nearest in millions
is slow, so an approximate index checks a smart subset. Analogy: finding a friend in a stadium by
section, not seat by seat. Build: a stored record (vector + text, source, page, date, permissions) and
a filter; storage 1 M × 768 × 4 B = 3.072 GB; exact search 10 M × 768 = 7.68 billion multiplications
per query; then ANN: fewer checks, may miss the true best (recall). PQ: 3,072 B → 96 B, 32×. Check:
what ANN trades (checkpoint p. 10).

**c09 IVF.** Core: group the lists into clusters, look only inside the closest few. Analogy: a
post office sorting letters by PIN code first. Build: 12 points in 4 clusters with centres, query
compares 4 centres, probes 1, finds the best inside; then a boundary point missed; then Q34 (500,000)
and Q15(c) (11,000, 91×) in a table. Name: IVF, centroid, k-means, nlist, nprobe. Watch out: include
centroids when asked; nprobe = nlist is exact. Check: 2,000,000 / 2,000 lists, nprobe 5, with centroids
→ 7,000.

**c10 HNSW.** Core: a graph of near neighbours in layers; hop greedily from coarse to fine.
Analogy: highway → main road → lane. Build: three layers (A, K / A, E, H, K / A … L); query near I;
trace A → K, drop, K → H, drop, H → I, stop (I is the true nearest; 6 nodes looked at vs 12). Name:
HNSW, greedy search, M, efConstruction, efSearch. Watch out: efSearch is not nprobe; greedy can stop
early, a bigger candidate list helps. Check: effect of raising efSearch.

**c11 Hybrid search and RRF.** Core: run both searches, fuse the ranked lists by rank, not raw score.
Why: BM25 12.4 and cosine 0.83 live on different scales. Build: the instructor's table gains its
Hybrid row; RRF table for BM25 D3, D1, D2, D5 and dense D1, D2, D4, D3 (k = 60) cell by cell → D1,
D3, D2, D4, D5. Name: hybrid search, fusion, RRF. Watch out: adding raw scores; min–max weighted sum
(D2 0.667 > D1 0.500 > D3 0.321). Check: BM25 A, B, C and dense C, A, D → A first.

**c12 Reranking.** Core: a fast, separate encoder finds 100 candidates; a slow, joint reader re-scores
them. Analogy: a shortlist round then interviews. Build: bi-encoder towers (passages done in
advance), cross-encoder joint input `[CLS] query [SEP] passage` → one score; the cost: 10 M forward
passes per query vs 100; the two-stage pipeline 10 M → 100 → 5. Name: bi-encoder, cross-encoder,
reranking, two-stage retrieval. Comparison table. Check: which part can be computed before any query
arrives. Exam: Q35.

**c13 One full question (faded worked example).** Sample Paper Section B Q15. Worked: parts (a)–(d)
outline and (c) with the instructor's numbers (11,000, 91×). Blank: 20,000,000 vectors, 4,000 lists,
nprobe 8: per list 5,000 → centroids 4,000 → probed 40,000 → 44,000 → 455×, each line shown with a "?"
first and filled on Continue. Support: (b) and (d) as fill-in skeletons (parameter → effect; query
with an ID and a paraphrase). Check: fresh numbers 5,000,000 / 500 lists / nprobe 4 → 40,500.

**c14 Recap and exam card.** Two recap screens and one exam card: cosine in three lines, the
measures table, IVF count, RRF, bi/cross table.

## 5. Try-it widgets

None. The engine's widgets (tokenizer, regex, dfa, grammar) do not fit vectors or retrieval; the
learner practises the numericals in the separate Practice stage. Wished-for widget: a 2-D vector
playground (drag two arrows, see dot, norms, cosine, distance live).

## 6. How the block ends

c13 builds up to Section B Q15 end to end on paper (worked → blank → with support), and c14 gives
the cosine and RRF recipes, which are the other likely numericals.

## Phase D: cold self-review fixes

I re-read only `walk.json`, in order, as a beginner who has seen nothing else. Fixed:

- c03-why said "here it is from zero" next to a block 02 reminder; it now says the score is rebuilt
  from zero, so a learner who skipped block 02 is not lost.
- c05-build1 divided by "5" without saying that 5 is ‖q‖; the text now points to ‖q‖ = 5 under the
  table and writes the cosine as dot ÷ (5 × ‖d‖).
- c06-build1 used the verb "embed" with no plain reading; it now says "turn it into its embedding".
- c07-build2 showed a "count part" column with no meaning; the text now says it grows with each use
  but never passes 2.2 (= k₁ + 1), which is exactly the saturation idea.
- c08-build2 said "a third trick" when only two tricks had been named in that scene; now "another".
- c12-why used "retriever", a word never taught; now "our search so far".
- c13-build1 used "brute force" for the first time without a gloss; now "(checking every vector)".
- c04-exam said "magnitude" before c05 names it (caught by the lint); now "vector length".
- c08-name2 and c08-exam named HNSW and IVF before their Name-it scenes (lint); reworded to point
  ahead without the names. c11-build1's reason line said "fused" before fusion is named; now
  "combined".
- Word budgets: c01-build, c05-build2, c07-build2, c10-build, c11-build1 and c12-build1 were over
  90 words and were tightened; two check prompts were under 8 words and were lengthened.

Left as is: seven sentences of 26–30 words (verify warnings) in exam and picture scenes, where the
sentence is a list the learner copies; splitting them would separate the items of one answer.
