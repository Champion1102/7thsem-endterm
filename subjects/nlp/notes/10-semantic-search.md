# 10 · Embeddings and semantic search

> Sources: LLM Lecture Notes (file `LLM_Lecture_Notes_Fine_Tuning_RLHF_Embeddings_RAG_Evaluation.pdf`) §3.1–3.9, pp. 8–10, practice Part B Q3 and answer key p. 21; NLP Practice Sample Paper Section A Q33–Q35 and Section B Q15; Syllabus Unit 10 and Preparation Guidelines.
> Exam weight evidence: the syllabus names "similarity measures" as a numerical source and the instructor's own recommendation singles out **cosine similarity**. The sample paper has three MCQs here (Q33 ‖a − b‖² from cosine, Q34 IVF vectors compared, Q35 why a cross-encoder only reranks) and one long question (Section B Q15: bi-encoder vs cross-encoder, HNSW and IVF parameters, an IVF cost estimate, hybrid search). No portal quiz or mid-term question covers this block yet. Final paper weights are unknown.

## Big picture

A keyword search finds a page only if it contains your words. **Semantic search** finds a page that *means* the same thing, even with different words. It does this in two moves: an **embedding model** turns every piece of text into a list of numbers (a vector), and a **similarity measure** (usually cosine) says how close two vectors are. Close vectors = similar meaning [LLM Notes p. 8 §3]. To make this fast over millions of passages we store the vectors in a **vector database** with an **approximate nearest-neighbour (ANN)** index such as HNSW or IVF; to make it accurate we mix in keyword search (**hybrid search**) and re-score the top few with a **cross-encoder** (reranking). This block is the "R" (retrieval) half of RAG in block 11.

> **Analogy:** A library where every book is pinned on a giant map so that books about similar things sit near each other. Your question is pinned on the same map, and you pick up the books nearest to the pin. Keyword search is the old card catalogue: it only finds the exact words you typed.

> **Yaad rakho:** Text → vector → angle dekho. Chhota angle = same meaning.

## Concepts

### Introduction to Text Embeddings

**Plain meaning.** An *embedding* is a fixed-length list of numbers that stands for a piece of text. The model is trained so that texts with similar meaning get similar lists.

**Tiny example (instructor's).** "How can I reduce model overfitting?" and "Ways to prevent a model from memorizing training data" share almost no words, but an embedding model maps them to nearby vectors [LLM Notes p. 8 §3.1].

**Exam notation.**

    f(text) = e ∈ ℝ^d        (d = embedding size, e.g. 384, 768, 1536)

- **Dense**: every one of the d numbers is usually non-zero, and the numbers are *learned*.
- Compare a **one-hot** or bag-of-words vector: as long as the vocabulary, almost all zeros, and two synonyms share nothing.
- Query and document embeddings must come from **the same (compatible) model and preprocessing**, otherwise their coordinates mean different things [LLM Notes p. 8 §3.1].

> **Exam tip:** "Why can two sentences with little word overlap have similar embeddings?" is a checkpoint question [LLM Notes p. 10]. Answer: the embedding model is trained on meaning (context, paraphrase pairs), so it places paraphrases nearby; similarity is computed on the vectors, not on shared words.

### Sentence and Document Embeddings

**Plain meaning.** Word2Vec or GloVe give one vector per **word** (block 02). Search needs one vector per **sentence, paragraph or chunk**, so we can compare a whole question with a whole passage.

**How a sentence vector is made.**
- **Averaging (mean pooling)**: average the token vectors. Tokens (1, 2), (3, 0), (2, 4) → ((1+3+2)/3, (2+0+4)/3) = **(2, 2)** (new example). Cheap, but ignores word order: "dog bites man" and "man bites dog" get the same average.
- **Sentence encoders (Sentence-BERT style)**: a Transformer encoder reads the whole sentence (word order and context included), then pools its outputs (mean of token outputs or the [CLS] output) into one vector. It is fine-tuned so that paraphrase pairs end up close [LLM Notes p. 22, Sentence-BERT reference].
- **Document embeddings**: a long document is first split into **chunks** (block 11), and each chunk gets its own vector, because one vector for 50 pages blurs every topic together.

> **Analogy:** A word vector is one photo of a person; a sentence vector is a group photo. Averaging overlays all the faces on top of each other; a sentence encoder is a photographer who arranges the group so the picture still tells the story.

### Embedding Space and Semantic Similarity

**Plain meaning.** Think of each embedding as a point (or an arrow from the origin) in a space with d directions. Related texts sit close together; unrelated texts sit far apart.

**Exam facts** [LLM Notes p. 8 §3.2]:
- Individual coordinates are **not** human-readable features like "topic = 3rd number". Meaning is **distributed** across all dimensions.
- An embedding only has meaning **relative to the model and the similarity function** that produced it. Scores from two different models cannot be compared.
- Scores are **illustrative, not universal thresholds**: 0.8 can be "close" in one model and "average" in another [LLM Notes p. 9 §3.5].

### Cosine Similarity

**Plain meaning.** Cosine similarity looks only at the **angle** between two arrows, not their length. Same direction → 1, at right angles → 0, opposite → −1.

**Formula** [LLM Notes p. 8 §3.3]:

    cos(u, v) = (u · v) / (‖u‖ ‖v‖)
    u · v = Σ uᵢvᵢ          ‖u‖ = √(Σ uᵢ²)

**Instructor's worked example.** q = [1, 2], d = [2, 1]: q · d = 1×2 + 2×1 = 4; ‖q‖ = ‖d‖ = √5; cos = 4 / (√5 × √5) = 4/5 = **0.80** — "a fairly close direction" [LLM Notes p. 8].

**Key fact.** If both vectors are **normalised** (length 1), the denominator is 1, so **cosine = dot product** [LLM Notes p. 8].

> **Analogy:** Two people pointing at the same star. One has a long arm, one a short arm, but they point the same way, so cosine says "identical". Arm length (vector magnitude) is ignored.

> **Exam tip:** Always write the three lines: dot product, both norms, then the division. Most marks are for the steps, and the instructor's answer key lists exactly "Dot = 4; both norms = √5; cosine = 4/5 = 0.8" [LLM Notes p. 21].

### Euclidean Distance and Dot Product

**Plain meaning.** *Euclidean distance* is the straight-line (ruler) distance between the two points — **smaller = more similar**. The *dot product* multiplies matching coordinates and adds them — **larger = more similar**, but it grows with vector length.

**Formulas** [LLM Notes p. 8 §3.3]:

    d_E(u, v) = √( Σ (uᵢ − vᵢ)² )
    u · v     = Σ uᵢvᵢ = ‖u‖ ‖v‖ cos θ

**How they relate.**
- Both Euclidean distance and dot product **depend on magnitude**; cosine does not.
- For **unit vectors**: dot = cosine, and ‖u − v‖² = 2 − 2 cos(u, v). So after normalising, all three measures give **the same ranking** [LLM Notes p. 8].
- Sample paper Section A Q33: unit vectors with cosine 0.8 ⇒ ‖a − b‖² = 2 − 2(0.8) = **0.4**.

**When they disagree (new example).** Query q = [3, 4]; documents A = [0.6, 0.8], B = [8, 2], C = [4, 4].

| Doc | q · d | ‖d‖ | cos(q, d) | Euclidean d(q, d) |
|---|---|---|---|---|
| A = [0.6, 0.8] | 1.8 + 3.2 = **5** | 1 | 5/(5·1) = **1.000** | √(2.4² + 3.2²) = **4.000** |
| B = [8, 2] | 24 + 8 = **32** | √68 = 8.246 | 32/(5·8.246) = **0.776** | √(5² + 2²) = √29 = **5.385** |
| C = [4, 4] | 12 + 16 = **28** | √32 = 5.657 | 28/(5·5.657) = **0.990** | √(1² + 0²) = **1.000** |

- Dot product picks **B** (largest number, because B is a long vector).
- Cosine picks **A** (exactly the same direction as q).
- Euclidean picks **C** (nearest point).

Normalise every vector first (q → [0.6, 0.8], B → [0.970, 0.243], C → [0.707, 0.707]) and all three measures agree: **A > C > B** (unit dot products 1.000, 0.990, 0.776; distances 0, 0.142, 0.669).

> **Yaad rakho:** Lambai (magnitude) se dot aur Euclidean badalte hain, cosine nahi. Normalise karo, teeno ek jaise rank denge.

### Dense vs Sparse Retrieval

**Plain meaning.**
- **Sparse retrieval** represents text by **which words it contains**, with weights (TF-IDF, BM25). The vector is as long as the vocabulary and mostly zeros — hence "sparse".
- **Dense retrieval** uses learned embeddings: short, full of non-zero numbers, and built to capture meaning.

**Comparison table** [LLM Notes p. 9 §3.6]:

| Approach | Representation | Strength | Limitation |
|---|---|---|---|
| Sparse (BM25) | Term-based weighted features | Exact terms, IDs and rare keywords | May miss paraphrases |
| Dense | Learned dense vectors | Meaning and paraphrases | Can miss exact identifiers |
| Hybrid | Sparse + dense | Balances exact and semantic match | Requires fusion and tuning |

**BM25 in one line (beyond the notes; formula from the BM25 reference).** BM25 is TF-IDF with two fixes: (1) **term-frequency saturation** — the 10th repeat of a word adds much less than the 1st; (2) **length normalisation** — a word in a short document counts more than in a long one.

    score(q, D) = Σ over query terms t of
                  IDF(t) · tf·(k₁ + 1) / ( tf + k₁·(1 − b + b·|D|/avgdl) )
    common defaults: k₁ = 1.2, b = 0.75;   IDF(t) = ln(1 + (N − df + 0.5)/(df + 0.5))

Worked (new example): N = 1000 documents, the term is in df = 10 of them, k₁ = 1.2, b = 0.75.
- IDF = ln(1 + 990.5/10.5) = ln(95.33) = **4.557**.
- tf = 3 in a document of average length: 3 × 2.2 / (3 + 1.2) = 1.571 ⇒ score = **7.16**.
- tf = 6 (doubled): 6 × 2.2 / (6 + 1.2) = 1.833 ⇒ score = **8.36** — only 17% more, not double (saturation).
- tf = 3 but the document is twice the average length: 3 × 2.2 / (3 + 1.2 × 1.75) = 1.294 ⇒ score = **5.90** (length normalisation).

> **Exam tip:** "When might BM25 outperform dense retrieval?" [LLM Notes p. 10]. Answer: when the query depends on an **exact token** — a policy ID ("Rule 7.3.2"), a product code, a person's name, an error code, a rare technical term — or on a domain the embedding model never saw. Dense vectors blur such tokens; BM25 matches them exactly.

### Semantic Search

**Plain meaning.** Retrieve passages by meaning: embed every passage once, embed the question, return the passages whose vectors are most similar.

**Pipeline** [LLM Notes p. 8 §3.4]:

```text
Documents → Clean and chunk → Embed passages → Vector index
                                                    ↑
                         Embed query and rank ──────┘  (top-k by cosine)
```

**Instructor's worked retrieval example** [LLM Notes p. 9 §3.5]. Question: "How do I stop a decision tree from becoming too complex?"

| Chunk | Text | Illustrative cosine |
|---|---|---|
| A | Pruning removes branches that add little predictive value. | 0.91 |
| B | Gini impurity measures class mixing in a tree. | 0.72 |
| C | Word embeddings represent words as vectors. | 0.18 |

Chunk A ranks first because it most directly answers the question, though it shares almost no words with it ("pruning" ≠ "stop … complex").

**Pseudocode** [LLM Notes p. 9 §3.9]: embed the texts with `normalize=True`, then `scores = doc_vectors @ query_vector` — a matrix–vector **dot product**, which equals cosine because the vectors were normalised — and sort the scores in descending order.

### Vector Databases

**Plain meaning.** A database built to store vectors and answer "which stored vectors are nearest to this one?" quickly.

**What it stores** [LLM Notes p. 9 §3.7]: each vector together with a **payload** — the text, source, page, date and **permissions**. The payload lets you (1) show and cite the passage, (2) filter ("only 2026 policies", "only documents this user may see").

**Storage arithmetic (new example).** 1,000,000 chunks × 768 dimensions × 4 bytes (float32) = **3.072 GB**; float16 halves it to 1.536 GB. Product quantization with 96 one-byte codes per vector stores 96 bytes per vector = 96 MB, a **32×** compression (768 × 4 / 96 = 32).

### Approximate Nearest Neighbour (ANN) Search

**Plain meaning.** *Exact* nearest-neighbour search compares the query with **every** stored vector — fine for a thousand, too slow for a hundred million. An **ANN index** checks only a smart subset and returns *almost* the best neighbours, much faster.

**The trade-off** [LLM Notes p. 9 §3.7]: ANN gives up **some exactness (recall)** to gain **speed** (and memory savings). It may occasionally miss the true nearest neighbour.

**Three ideas to name.**
- **HNSW**: a navigable multi-layer graph.
- **IVF**: cluster the vectors and search only a few clusters.
- **Product quantization (PQ)**: compress each vector into short codes so distances are cheaper and storage smaller.

> **Exam tip:** "What does an ANN index trade for speed?" [LLM Notes p. 10] — one line: "a small loss of accuracy/recall (it may miss some true nearest neighbours) in exchange for much faster search and lower cost."

### HNSW and IVF

**HNSW (Hierarchical Navigable Small World) — plain meaning.** Join every vector to a few close neighbours, forming a graph. Build several layers: the top layer has few nodes with long "highway" links, lower layers have more nodes with short "local road" links. A search starts at the top, greedily hops to whichever neighbour is closer to the query, drops a layer, and repeats until the bottom layer.

```text
Layer 2:  A ─────────────── K              (few nodes, long jumps)
Layer 1:  A ──── E ──── H ── K
Layer 0:  A─B─C─D─E─F─G─H─I─J─K─L         (all nodes, short links)
search: enter at top, hop greedily toward the query, go down, repeat
```

> **Analogy:** Travelling to a friend's house: highway to the right city, main road to the right area, then lanes to the door.

Parameters (Sample Paper Section B Q15):
- **M** = links per node. Larger M → better recall, more memory, slower build.
- **efConstruction** = candidate list size while building. Larger → better graph, slower build.
- **efSearch (ef)** = candidate list size while searching. Larger → **higher recall, slower queries**.

**IVF (Inverted File index) — plain meaning.** Run k-means to split the vectors into **nlist** clusters, each with a centroid. At query time, compare the query with the centroids, pick the **nprobe** closest clusters, and search only the vectors inside them.

- **nprobe** small → fast but may miss a neighbour that sits in an unprobed cluster near a boundary; nprobe large → better recall, slower. nprobe = nlist is exact search.

**IVF arithmetic.**
- Sample paper Section A Q34: 10,000,000 vectors in 100 equal clusters, probe 5 ⇒ 5 × 100,000 = **500,000** vectors compared (ignoring centroids).
- Sample paper Section B Q15(c): 1,000,000 vectors, 1,000 lists, nprobe = 10 ⇒ 1,000 centroid comparisons + 10 × 1,000 = 10,000 vectors = **11,000** distance computations vs 1,000,000 for brute force — about **91× fewer**.

### Hybrid Search

**Plain meaning.** Run **both** a sparse (BM25) search and a dense (embedding) search, then **fuse** the two ranked lists into one. You get exact-keyword matches *and* paraphrase matches [LLM Notes p. 9 §3.6].

**Why fusion is needed.** BM25 scores (like 12.4) and cosine scores (like 0.83) are on different scales, so you cannot simply add them.

**Method 1 — Reciprocal Rank Fusion (RRF).** Use only ranks:

    RRF(d) = Σ over lists of 1 / (k + rank of d in that list)     (k = 60 is the usual constant)

A document missing from a list contributes 0 from that list.

**Method 2 — normalised weighted sum.** Min–max normalise each score list to [0, 1], then `score = α · dense + (1 − α) · sparse`.

Both are worked in the examples below.

> **Exam tip:** For "explain hybrid search with an example" (Sample Paper Section B Q15(d)), use a query with an ID plus a paraphrase, e.g. "refund rules in policy FIN-204 for cancelled orders": BM25 finds "FIN-204" exactly, dense search finds "money back after cancellation", and fusion puts the passage that has both on top.

### Reranking and Cross-Encoders

**Plain meaning.**
- **Bi-encoder**: encode the query and each passage **separately** into vectors, compare with cosine. Passage vectors can be computed **once, in advance**, so searching millions is fast. But query and passage never "see" each other.
- **Cross-encoder**: feed the query **and** one passage **together** into a Transformer (`[CLS] query [SEP] passage`); it outputs one relevance score. Every word of the query can attend to every word of the passage, so it is **more accurate**, but it must run once **per (query, passage) pair** and nothing can be precomputed [LLM Notes p. 9 §3.8].

**Two-stage retrieval** [LLM Notes p. 9]:

```text
Query → Bi-encoder (or hybrid) top-k, e.g. 100 from 10 million
      → Cross-encoder rerank those 100
      → Best 5 passages
```

| | Bi-encoder | Cross-encoder |
|---|---|---|
| Input | query and passage separately | query + passage together |
| Output | two vectors, then cosine | one relevance score |
| Precompute passages? | Yes | No |
| Speed | very fast (ANN) | slow (one forward pass per pair) |
| Accuracy | good | better (full interaction) |
| Role | first-stage retrieval | reranking the top few dozen |

> **Exam tip:** Sample paper Section A Q35 asks why a cross-encoder only reranks. Key phrase: "it must process every query–document pair jointly, so document embeddings cannot be precomputed and scoring millions of pairs per query is too slow."

## Worked examples

### Example 1 — cosine similarity, instructor's style [LLM Notes p. 8 and p. 21]

Question (practice Part B Q3): q = [2, 1], d = [1, 2]. Find the dot product, norms and cosine similarity.

| Step | Working |
|---|---|
| Dot product | q · d = 2×1 + 1×2 = **4** |
| Norms | ‖q‖ = √(4 + 1) = √5; ‖d‖ = √(1 + 4) = √5 |
| Cosine | 4 / (√5 × √5) = 4/5 = **0.8** |
| Interpretation | 0.8 ⇒ fairly similar direction |

Checkpoint variant: [1, 0] and [1, 1]: dot = 1, norms 1 and √2, cos = 1/√2 = **0.707** (angle 45°) [LLM Notes p. 10].

### Example 2 — three measures, three different winners (new example)

q = [3, 4]; A = [0.6, 0.8], B = [8, 2], C = [4, 4]. See the table in "Euclidean Distance and Dot Product".

Written answer layout:
1. Dot: A 5, B 32, C 28 ⇒ dot ranks **B > C > A**.
2. Norms: ‖q‖ = 5, ‖A‖ = 1, ‖B‖ = 8.246, ‖C‖ = 5.657.
3. Cosine: A 1.000, B 0.776, C 0.990 ⇒ **A > C > B**.
4. Euclidean: A 4.000, B 5.385, C 1.000 ⇒ (smaller is better) **C > A > B**.
5. Conclusion: the measures disagree because dot and Euclidean depend on vector length. After normalising every vector, ‖u − v‖² = 2 − 2cos, so all three give **A > C > B**.

### Example 3 — distance from cosine for unit vectors [Sample Paper Section A Q33]

a, b unit vectors, cos = 0.8.

    ‖a − b‖² = ‖a‖² + ‖b‖² − 2 a·b = 1 + 1 − 2(0.8) = 0.4

Answer **0.4** (option C). Distractor 0.2 forgets the factor 2; 1.6 is 2 × 0.8.

### Example 4 — IVF cost [Sample Paper Section B Q15(c)]

1,000,000 vectors, nlist = 1,000 ⇒ about 1,000 vectors per list; nprobe = 10.

| Item | Count |
|---|---|
| Centroid comparisons | 1,000 |
| Vectors in probed lists | 10 × 1,000 = 10,000 |
| Total | **11,000** |
| Brute force | 1,000,000 |
| Speed-up | 1,000,000 / 11,000 ≈ **91×** |

Trade-off sentence: a true neighbour in an unprobed list is missed; raising nprobe improves recall at the cost of speed.

### Example 5 — Reciprocal Rank Fusion (new example)

BM25 list: D3, D1, D2, D5. Dense list: D1, D2, D4, D3. k = 60.

| Doc | BM25 rank | Dense rank | RRF score |
|---|---|---|---|
| D1 | 2 | 1 | 1/62 + 1/61 = 0.016129 + 0.016393 = **0.03252** |
| D3 | 1 | 4 | 1/61 + 1/64 = 0.016393 + 0.015625 = **0.03202** |
| D2 | 3 | 2 | 1/63 + 1/62 = 0.015873 + 0.016129 = **0.03200** |
| D4 | — | 3 | 1/63 = **0.01587** |
| D5 | 4 | — | 1/64 = **0.01562** |

Fused order: **D1, D3, D2, D4, D5**. D1 wins because it is high in **both** lists. A document that appears in only one list (D4, D5) gets roughly half the score of one that appears in both.

### Example 6 — normalised weighted fusion (new example)

BM25 scores: D1 = 12, D2 = 6, D3 = 3. Cosine scores: D1 = 0.62, D2 = 0.90, D3 = 0.80. α = 0.5.

| Doc | BM25 min–max | Dense min–max | 0.5·dense + 0.5·sparse |
|---|---|---|---|
| D1 | (12−3)/9 = 1.000 | (0.62−0.62)/0.28 = 0.000 | **0.500** |
| D2 | (6−3)/9 = 0.333 | (0.90−0.62)/0.28 = 1.000 | **0.667** |
| D3 | 0.000 | (0.80−0.62)/0.28 = 0.643 | **0.321** |

Fused order: **D2, D1, D3**. Raising α favours meaning; lowering it favours exact keywords.

## How it is asked

- **MCQ numericals** (Sample Paper Section A): Q33 ‖a − b‖² from a cosine of unit vectors; Q34 IVF vectors compared. Expect cosine from two small vectors, or "which measure ranks which document first".
- **MCQ concepts**: Q35 why the cross-encoder only reranks; likely variants — which retrieval suits exact IDs, what ANN trades, what normalisation does to cosine/dot.
- **Long question** (Sample Paper Section B Q15): (a) bi-encoder vs cross-encoder and why both are used; (b) how HNSW and IVF work, with the parameters efSearch, M and nprobe; (c) an IVF cost estimate; (d) hybrid search with an example. The answer needs a table or diagram for (a), a short procedure for each index in (b), the arithmetic layout in (c), and a concrete query in (d).
- **Lecture checkpoint questions** [LLM Notes p. 10] are likely short answers: why paraphrases have similar embeddings; cosine of [1,0] and [1,1]; when BM25 beats dense; what ANN trades; why a cross-encoder improves a bi-encoder ranking.
- No portal quiz, contest or mid-term question covered this block (they ran before it was taught).

## Exam recipe

**A. Cosine similarity**
1. Write the formula cos = u·v / (‖u‖‖v‖).
2. Dot product term by term.
3. Each norm as √(sum of squares).
4. Divide; round to 3 decimals; say "near 1 = similar, 0 = unrelated, −1 = opposite".

**B. Compare cosine, dot and Euclidean**
1. Make a table: doc | dot | ‖d‖ | cos | Euclidean.
2. Rank each column (Euclidean: smallest first).
3. Explain any disagreement with magnitude.
4. State: after normalising, dot = cos and ‖u − v‖² = 2 − 2cos, so rankings agree.

**C. IVF / ANN cost**
1. Vectors per list = N / nlist.
2. Compared = nlist (centroids) + nprobe × N/nlist.
3. Speed-up = N / compared. Add the recall trade-off sentence.

**D. RRF**
1. Table: doc | rank in list 1 | rank in list 2.
2. Each present rank → 1/(60 + rank); absent → 0.
3. Add across lists; sort descending.

**E. Bi- vs cross-encoder answer**
1. Bi: separate encoding, precomputed vectors, fast, first stage.
2. Cross: joint encoding, one score per pair, accurate, slow, rerank top-k.
3. Draw: query → bi-encoder top-k → cross-encoder → best passages.

## Traps

- **Treating Euclidean like cosine (bigger = better).** Distance: smaller is more similar. Fix: write "(smaller is better)" next to the column.
- **Saying cosine depends on vector length.** It does not; dot product and Euclidean do. Fix: "cosine measures angle only".
- **Forgetting the 2 in ‖a − b‖² = 2 − 2cos.** Fix: expand ‖a‖² + ‖b‖² − 2a·b with ‖a‖ = ‖b‖ = 1.
- **Dense is always better.** Wrong for IDs, codes, names and rare terms. Fix: name BM25 or hybrid for exact identifiers.
- **Using a cross-encoder to search the whole corpus.** It cannot precompute passage vectors. Fix: bi-encoder first, cross-encoder on the top few dozen.
- **Calling ANN exact.** It is approximate: faster, may miss true neighbours. Fix: always state the recall trade-off.
- **Forgetting centroid comparisons in IVF** when the question says to include them (Section B Q15(c)). Fix: add nlist.
- **Adding raw BM25 and cosine scores.** Different scales. Fix: use RRF (ranks) or min–max normalise first.
- **Comparing scores from different embedding models** or using one model for queries and another for documents. Fix: one compatible model; re-embed when the model changes.
- **Reading meaning into one coordinate.** Meaning is distributed across dimensions.

## Practice

**Q1.** (adapted from LLM Notes practice Part B Q3 style) q = [1, 3], d = [3, 1]. Compute the dot product, norms, cosine similarity and Euclidean distance.

<details><summary>Answer</summary>

Dot = 1×3 + 3×1 = 6. ‖q‖ = ‖d‖ = √10. cos = 6/10 = **0.6**. Euclidean = √((1−3)² + (3−1)²) = √8 = **2.828**.

</details>

**Q2.** (new example) Query q = [1, 1]. Documents X = [5, 5], Y = [1, 0.9], Z = [2, 0]. Rank them by dot product, cosine and Euclidean distance, and explain any disagreement.

<details><summary>Answer</summary>

| Doc | dot | ‖d‖ | cos | Euclidean |
|---|---|---|---|---|
| X | 10 | 7.071 | 10/(1.414 × 7.071) = 1.000 | √(16+16) = 5.657 |
| Y | 1.9 | 1.345 | 1.9/(1.414 × 1.345) = 0.999 | √(0 + 0.01) = 0.100 |
| Z | 2 | 2 | 2/(1.414 × 2) = 0.707 | √(1+1) = 1.414 |

Dot: X > Z > Y. Cosine: X > Y > Z. Euclidean (smaller better): Y > Z > X. Dot rewards X's length; Euclidean punishes X for being far away although it points the same way; cosine sees only direction. After normalising, all rank X > Y > Z.

</details>

**Q3.** (adapted from Sample Paper Section A Q34) 20,000,000 vectors are split into 4,000 IVF lists; nprobe = 8. Including centroid comparisons, how many distance computations per query, and what is the speed-up over brute force?

<details><summary>Answer</summary>

Per list: 20,000,000 / 4,000 = 5,000. Compared = 4,000 + 8 × 5,000 = **44,000**. Speed-up = 20,000,000 / 44,000 ≈ **455×**. Cost: neighbours in the other 3,992 lists can be missed.

</details>

**Q4.** (new example) BM25 returns A, B, C; dense search returns C, A, D. Fuse with RRF (k = 60).

<details><summary>Answer</summary>

A: 1/61 + 1/62 = 0.016393 + 0.016129 = **0.03252**. C: 1/63 + 1/61 = 0.015873 + 0.016393 = **0.03227**. B: 1/62 = **0.01613**. D: 1/63 = **0.01587**. Order: **A, C, B, D**.

</details>

**Q5.** (Sample Paper Section B Q15(a) and (b), short form) Explain bi-encoder vs cross-encoder and why both are used. Then say what M, efSearch and nprobe control.

<details><summary>Answer</summary>

Bi-encoder: query and passage encoded separately; passage vectors precomputed and indexed; cosine over an ANN index ⇒ fast over millions, but no word-level interaction. Cross-encoder: query and passage read together; full attention between them gives a more accurate relevance score, but one forward pass per pair and nothing precomputable ⇒ too slow for the corpus. Pipeline: bi-encoder retrieves top-k (e.g. 100), cross-encoder reranks them, best few go to the user or the LLM.

HNSW: M = links per node (recall and memory up as M grows); efSearch = candidate list during search (recall up, speed down). IVF: nprobe = clusters searched per query (recall up, speed down).

</details>

**Q6.** (LLM Notes checkpoint p. 10) Why can a cross-encoder improve a bi-encoder's ranking? Give two lines.

<details><summary>Answer</summary>

The bi-encoder compresses each passage into one vector before seeing the query, so fine details (negation, which entity, exact condition) can be lost. The cross-encoder reads query and passage together, so attention can check those details directly and re-score the candidates.

</details>

## One-day revision

**Embedding.** f(text) = e ∈ ℝ^d: dense, learned, fixed length; similar meaning ⇒ nearby vectors. Paraphrases with no shared words can be close ("reduce overfitting" ≈ "prevent memorizing training data") [LLM Notes p. 8]. Use one compatible model for queries and documents. Coordinates are not individually meaningful; scores are model-specific, not universal thresholds.

**Sentence/document embeddings.** Mean pooling of token vectors ((1,2),(3,0),(2,4) → (2,2)) ignores order; Sentence-BERT style encoders read the whole sentence and are trained so paraphrases are close. Long documents → chunk → one vector per chunk.

**Measures.**
- cos = u·v/(‖u‖‖v‖) ∈ [−1, 1]; angle only. [1,2]·[2,1]: 4/(√5·√5) = 0.8. [1,0],[1,1]: 0.707.
- Dot = Σuᵢvᵢ = ‖u‖‖v‖cos θ: grows with length.
- Euclidean = √Σ(uᵢ − vᵢ)²: smaller = closer; depends on length.
- Unit vectors: dot = cos; ‖u − v‖² = 2 − 2cos (cos 0.8 ⇒ 0.4); all rankings agree.
- Disagreement mini: q = [3,4]; A = [0.6,0.8], B = [8,2], C = [4,4] ⇒ dot picks B (32), cos picks A (1.0), Euclidean picks C (1.0).

**Sparse vs dense vs hybrid.** Sparse (TF-IDF/BM25): exact terms, IDs, rare words; misses paraphrases. Dense: meaning; can miss exact IDs. Hybrid: both; needs fusion and tuning. BM25 = IDF × saturating tf with length normalisation (k₁ ≈ 1.2, b ≈ 0.75).

**Semantic search pipeline.** Documents → clean, chunk → embed → vector index; query → embed → top-k by cosine (dot of normalised vectors).

**Vector DB.** Vectors + payload (text, source, page, date, permissions) for citation and filtering. 1M × 768 × 4 B = 3.07 GB.

**ANN.** Trades a little recall for big speed. HNSW: layered neighbour graph, greedy descent; M (links), efConstruction, efSearch (recall vs speed). IVF: k-means into nlist clusters; search nprobe nearest clusters; cost = nlist + nprobe·N/nlist (1M, 1,000 lists, nprobe 10 ⇒ 11,000, ~91× fewer). PQ compresses vectors (768 floats → 96 bytes = 32×).

**Hybrid fusion.** RRF(d) = Σ 1/(60 + rank); or min–max normalise then α·dense + (1 − α)·sparse.

**Reranking.** Bi-encoder: separate, precomputed, fast, first stage. Cross-encoder: joint, per-pair, accurate, slow, rerank top-k. Pipeline: retrieve 100 → rerank → best 5.

- **Exam:** Always show dot, norms, division for cosine; the answer key does exactly that.
- **Trap:** Euclidean distance is "smaller is better"; cosine and dot are "larger is better".

## Two-hour revision

- cos = u·v/(‖u‖‖v‖); instructor: [1,2],[2,1] ⇒ 4/5 = 0.8; [1,0],[1,1] ⇒ 0.707.
- Dot and Euclidean depend on magnitude; cosine does not. Normalised ⇒ dot = cos, ‖u − v‖² = 2 − 2cos, same ranking.
- Sparse (BM25) for exact IDs/rare terms; dense for paraphrases; hybrid fuses both (RRF = Σ 1/(60 + rank)).
- ANN trades exactness for speed. HNSW = layered graph (M, efSearch). IVF = clusters (nlist, nprobe); cost = nlist + nprobe·N/nlist.
- Bi-encoder retrieves (precomputed, fast); cross-encoder reranks (joint, accurate, slow).
- Vector DB stores payload metadata (source, page, date, permissions) for citations and filters.
- **Exam:** Section B Q15 pattern: bi vs cross, HNSW/IVF with parameters, IVF arithmetic, hybrid example.
- **Trap:** Never add raw BM25 and cosine scores; never use a cross-encoder over the whole corpus.

## Thirty-minute revision

- Embedding = dense learned vector; similar meaning ⇒ close vectors.
- cos = dot / (norm × norm); [1,2],[2,1] ⇒ 0.8.
- Unit vectors: ‖a − b‖² = 2 − 2cos; cos 0.8 ⇒ 0.4.
- Dot and Euclidean change with length; cosine does not; normalise ⇒ all agree.
- BM25 wins on exact IDs and rare words; dense wins on paraphrases; hybrid = both + fusion.
- IVF compared = nlist + nprobe × N/nlist; 10M/100 lists, probe 5 ⇒ 500,000 (no centroids).
- HNSW = multi-layer graph; larger efSearch/M ⇒ better recall, slower/more memory.
- RRF = Σ 1/(60 + rank).
- Write: bi-encoder retrieves, cross-encoder reranks (joint input, cannot precompute).
- Trap: Euclidean distance — smaller is more similar.
