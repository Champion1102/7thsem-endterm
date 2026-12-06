window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'nlp-10-01', block: '10', topic: 'Introduction to Text Embeddings', skill: 'explain', type: 'mcq',
    prompt: '“How can I reduce model overfitting?” and “Ways to prevent a model from memorizing training data” share almost no words. Why can an embedding model still give them a high cosine similarity?',
    options: [
      'The embedding model is trained on meaning and context, so paraphrases are mapped to nearby vectors even without shared words',
      'Cosine similarity counts the shared words and ignores the rest',
      'Both sentences have the same length, and cosine similarity compares lengths',
      'Embeddings are one-hot vectors, so any two sentences about machine learning are identical'
    ],
    answer: 0,
    why: 'Dense embeddings are learned so that texts with similar meaning land close together; similarity is computed on the vectors, not on word overlap [LLM Notes p. 8 §3.1].',
    wrong: {
      1: 'Counting shared words is what sparse/keyword methods do. These two sentences share almost nothing, so word counting would give a low score.',
      2: 'Cosine similarity ignores length completely; it measures only the angle between the vectors.',
      3: 'One-hot vectors are the opposite of embeddings: sparse, and two different words share nothing. Embeddings are dense learned vectors.'
    },
    source: 'LLM Notes p. 8 §3.1; checkpoint p. 10'
  },
  {
    id: 'nlp-10-02', block: '10', topic: 'Sentence and Document Embeddings', skill: 'produce', type: 'input',
    prompt: 'A sentence vector is made by mean pooling three token vectors (1, 2), (3, 0) and (2, 4). Write the sentence vector as <code>x, y</code>.',
    accept: ['2, 2', '2,2', '(2,2)', '2.0,2.0'],
    why: 'Average each coordinate: x = (1 + 3 + 2)/3 = 2, y = (2 + 0 + 4)/3 = 2. Note the weakness: averaging ignores word order.',
    source: 'new'
  },
  {
    id: 'nlp-10-03', block: '10', topic: 'Cosine Similarity', skill: 'produce', type: 'input',
    prompt: 'q = [2, 1] and d = [1, 2]. Compute cos(q, d) as a decimal.',
    accept: ['0.8', '0.80', '4/5', '.8'],
    why: 'Dot = 2×1 + 1×2 = 4. ‖q‖ = ‖d‖ = √5. cos = 4/(√5 × √5) = 4/5 = 0.8. This is the instructor’s practice question and answer key.',
    source: 'LLM Notes p. 21, Part B Q3'
  },
  {
    id: 'nlp-10-04', block: '10', topic: 'Cosine Similarity', skill: 'produce', type: 'mcq',
    prompt: 'Calculate the cosine similarity of [1, 0] and [1, 1].',
    options: ['1.000', '0.500', '0.707', '1.414'],
    answer: 2,
    why: 'Dot = 1×1 + 0×1 = 1. Norms are 1 and √2. cos = 1/√2 ≈ 0.707 (an angle of 45°).',
    wrong: {
      0: '1 is the dot product, not the cosine. You still have to divide by ‖[1,1]‖ = √2.',
      1: '0.5 divides by 2 instead of √2. ‖[1,1]‖ = √(1² + 1²) = √2.',
      3: '1.414 is √2 itself, the norm of [1,1]. Cosine can never exceed 1.'
    },
    source: 'LLM Notes checkpoint p. 10'
  },
  {
    id: 'nlp-10-05', block: '10', topic: 'Euclidean Distance and Dot Product', skill: 'produce', type: 'mcq',
    prompt: 'a and b are unit vectors with cosine similarity 0.8. What is ‖a − b‖²?',
    options: ['0.8', '0.2', '0.4', '1.6'],
    answer: 2,
    why: '‖a − b‖² = ‖a‖² + ‖b‖² − 2a·b = 1 + 1 − 2(0.8) = 0.4. For unit vectors a·b equals the cosine.',
    wrong: {
      0: '0.8 is the cosine itself, not the squared distance.',
      1: '0.2 is 1 − 0.8: it forgets that the formula is 2 − 2cos, with a factor 2 on both terms.',
      3: '1.6 is 2 × 0.8 = 2a·b, only one part of the formula. Subtract it from 2.'
    },
    source: 'Sample Paper Section A Q33'
  },
  {
    id: 'nlp-10-06', block: '10', topic: 'Euclidean Distance and Dot Product', skill: 'recognize', type: 'mcq',
    prompt: 'Query q = [3, 4]. Documents: A = [0.6, 0.8], B = [8, 2], C = [4, 4]. (Dot with q: A 5, B 32, C 28. Cosine: A 1.000, B 0.776, C 0.990. Euclidean distance: A 4.0, B 5.39, C 1.0.) Which statement is correct?',
    options: [
      'All three measures pick A, because A points in exactly the same direction as q',
      'Dot product picks B, cosine picks A, Euclidean distance picks C',
      'Dot product picks B, cosine picks A, Euclidean distance picks B',
      'Dot product picks C, cosine picks C, Euclidean distance picks A'
    ],
    answer: 1,
    why: 'Dot: largest is B (32), helped by B’s length. Cosine: largest is A (1.0, same direction). Euclidean: smallest distance is C (1.0). They disagree because dot and Euclidean depend on magnitude.',
    wrong: {
      0: 'Only cosine ignores length. Dot rewards B’s long vector (32), and Euclidean prefers the nearest point C (distance 1).',
      2: 'For Euclidean distance smaller is better. B has the largest distance (5.39), so it ranks last, not first.',
      3: 'C has dot 28 < 32 (B) and cosine 0.990 < 1.000 (A). A’s Euclidean distance 4.0 is larger than C’s 1.0.'
    },
    source: 'new'
  },
  {
    id: 'nlp-10-07', block: '10', topic: 'Embedding Space and Semantic Similarity', skill: 'explain', type: 'mcq',
    prompt: 'All document and query vectors are normalised to length 1 before search. What happens to the rankings by dot product, cosine similarity and Euclidean distance?',
    options: [
      'They become identical, because dot = cosine and ‖u − v‖² = 2 − 2cos for unit vectors',
      'Dot product rankings change but cosine and Euclidean stay different from each other',
      'Euclidean distance becomes meaningless for unit vectors',
      'Cosine similarity changes, because normalisation changes the angle'
    ],
    answer: 0,
    why: 'For unit vectors the dot product equals the cosine, and the squared distance is 2 − 2cos, a decreasing function of cosine. So all three give the same ranking [LLM Notes p. 8 §3.3].',
    wrong: {
      1: 'After normalising, Euclidean distance is a direct function of cosine (‖u − v‖² = 2 − 2cos), so it cannot rank differently.',
      2: 'Euclidean distance still works; it just becomes equivalent to cosine for ranking.',
      3: 'Scaling a vector does not change its direction, so the angle and the cosine stay the same.'
    },
    source: 'LLM Notes p. 8 §3.3'
  },
  {
    id: 'nlp-10-08', block: '10', topic: 'Dense vs Sparse Retrieval', skill: 'recognize', type: 'mcq',
    prompt: 'A user searches a university handbook for “Rule FIN-204”. Dense retrieval returns general finance passages but not the passage that contains “FIN-204”. Which change helps most?',
    options: [
      'Use a larger embedding dimension',
      'Add BM25 (sparse) retrieval, as hybrid search, because it matches exact identifiers',
      'Lower the generation temperature',
      'Use a cross-encoder to search the whole handbook'
    ],
    answer: 1,
    why: 'Sparse retrieval such as BM25 matches exact terms, IDs and rare keywords; dense vectors can miss exact identifiers [LLM Notes p. 9 §3.6].',
    wrong: {
      0: 'A bigger dense vector still blurs rare tokens like “FIN-204”; the weakness is the dense method itself, not its size.',
      2: 'Temperature affects text generation, not which passages retrieval returns.',
      3: 'A cross-encoder must score every (query, passage) pair, so it is too slow as a first-stage search and it is still not a keyword matcher.'
    },
    source: 'LLM Notes p. 9 §3.6; checkpoint p. 10'
  },
  {
    id: 'nlp-10-09', block: '10', topic: 'Semantic Search', skill: 'recognize', type: 'mcq',
    prompt: 'In the pseudocode <code>doc_vectors = embed(texts, normalize=True)</code>, <code>scores = doc_vectors @ query_vector</code>, why is a plain dot product used as the score?',
    options: [
      'Because dot product and BM25 give the same score',
      'Because the vectors were normalised, so the dot product equals cosine similarity',
      'Because dot product is a distance, so smaller means more similar',
      'Because the query vector is sparse'
    ],
    answer: 1,
    why: 'With unit-length vectors the cosine denominator ‖u‖‖v‖ is 1, so cosine = dot product, and a matrix–vector product scores every document at once [LLM Notes p. 9 §3.9].',
    wrong: {
      0: 'BM25 is a sparse term-matching score; it is unrelated to the dot product of dense embeddings.',
      2: 'A dot product is a similarity: larger means more similar. The code sorts it in descending order.',
      3: 'The query is a dense embedding made by the same model as the documents.'
    },
    source: 'LLM Notes p. 9 §3.9'
  },
  {
    id: 'nlp-10-10', block: '10', topic: 'Approximate Nearest Neighbour (ANN) Search', skill: 'explain', type: 'mcq',
    prompt: 'What does an Approximate Nearest Neighbour (ANN) index trade for speed?',
    options: [
      'It gives up some exactness: it may miss some true nearest neighbours (lower recall)',
      'It gives up the payload metadata, so citations are lost',
      'It gives up cosine similarity and can only use BM25',
      'Nothing: it always returns the exact nearest neighbours, only faster'
    ],
    answer: 0,
    why: 'Exact search compares the query with every vector; ANN checks only a smart subset, so it is much faster but may occasionally miss the true best match [LLM Notes p. 9 §3.7].',
    wrong: {
      1: 'Vector databases keep the payload (text, source, page, permissions) whatever index is used.',
      2: 'ANN indexes work with cosine, dot or Euclidean distance; BM25 is a sparse method.',
      3: '“Approximate” is the point: the speed comes from not checking every vector, so exactness is not guaranteed.'
    },
    source: 'LLM Notes p. 9 §3.7; checkpoint p. 10'
  },
  {
    id: 'nlp-10-11', block: '10', topic: 'HNSW and IVF', skill: 'produce', type: 'mcq',
    prompt: 'An IVF index divides 10 million vectors into 100 clusters of roughly equal size and probes 5 clusters per query. Ignoring the centroid comparisons, about how many vectors are compared?',
    options: ['100,000', '50,000', '5,000,000', '500,000'],
    answer: 3,
    why: 'Each cluster holds 10,000,000 / 100 = 100,000 vectors. Probing 5 clusters compares 5 × 100,000 = 500,000 vectors.',
    wrong: {
      0: '100,000 is one cluster only. The index probes 5 clusters.',
      1: '50,000 would be 5 clusters of 10,000; but each cluster has 10,000,000/100 = 100,000 vectors.',
      2: '5,000,000 is half the collection, as if 50 clusters were probed.'
    },
    source: 'Sample Paper Section A Q34'
  },
  {
    id: 'nlp-10-12', block: '10', topic: 'HNSW and IVF', skill: 'produce', type: 'input',
    prompt: 'A collection has 1,000,000 vectors in 1,000 IVF lists, and nprobe = 10. Counting the centroid comparisons plus the vectors in the probed lists, how many distance computations are made per query?',
    accept: ['11,000', '11000'],
    why: '1,000 centroids + 10 lists × 1,000 vectors = 11,000, compared with 1,000,000 for brute force (about 91× fewer).',
    source: 'Sample Paper Section B Q15(c)'
  },
  {
    id: 'nlp-10-13', block: '10', topic: 'HNSW and IVF', skill: 'recognize', type: 'mcq',
    prompt: 'In an HNSW index, what is the effect of increasing efSearch?',
    options: [
      'Higher recall but slower queries, because a larger candidate list is explored',
      'Faster queries and higher recall at no cost',
      'Fewer links per node, so less memory',
      'More clusters are probed, as in IVF'
    ],
    answer: 0,
    why: 'efSearch is the size of the candidate list kept during the greedy graph search. A larger list explores more nodes: better recall, more time.',
    wrong: {
      1: 'Exploring more candidates always costs time; ANN parameters trade recall against speed.',
      2: 'Links per node are set by M, not efSearch. More links (larger M) means more memory.',
      3: 'Probing clusters is IVF’s nprobe. HNSW is a graph, not a set of clusters.'
    },
    source: 'Sample Paper Section B Q15(b)'
  },
  {
    id: 'nlp-10-14', block: '10', topic: 'Hybrid Search', skill: 'produce', type: 'mcq',
    prompt: 'Reciprocal Rank Fusion with k = 60. BM25 ranks: D3 (1), D1 (2), D2 (3). Dense ranks: D1 (1), D2 (2), D3 (4). Which document is first after fusion? (RRF = Σ 1/(60 + rank).)',
    options: [
      'D3, because it is first in BM25',
      'D1, with 1/62 + 1/61 ≈ 0.0325',
      'D2, because it is in the middle of both lists',
      'D3 and D1 tie, because rank 1 counts the same in either list'
    ],
    answer: 1,
    why: 'D1 = 1/62 + 1/61 = 0.03252; D3 = 1/61 + 1/64 = 0.03202; D2 = 1/63 + 1/62 = 0.03200. D1 is high in both lists, so it wins.',
    wrong: {
      0: 'D3 is only 4th in the dense list, so its total 1/61 + 1/64 = 0.03202 is below D1’s 0.03252.',
      2: 'D2 = 1/63 + 1/62 = 0.03200, the smallest of the three.',
      3: 'The ranks in the other list differ (D1 is 2nd in BM25, D3 is 4th in dense), so the totals differ.'
    },
    source: 'new'
  },
  {
    id: 'nlp-10-15', block: '10', topic: 'Reranking and Cross-Encoders', skill: 'explain', type: 'mcq',
    prompt: 'Why is a cross-encoder normally used only to rerank the top few dozen results and not to search a corpus of millions?',
    options: [
      'It only works with sparse vectors',
      'Its scores are always worse than those of a bi-encoder',
      'It cannot read the query text',
      'It must process every query–document pair jointly, so document embeddings cannot be precomputed and scoring everything is too slow'
    ],
    answer: 3,
    why: 'A cross-encoder reads query and passage together and outputs one score, so it needs one forward pass per pair. It is accurate but too slow for millions; a bi-encoder retrieves first [LLM Notes p. 9 §3.8].',
    wrong: {
      0: 'A cross-encoder is a Transformer over text; it produces a score, not sparse vectors.',
      1: 'Its scores are usually better, because query and passage words attend to each other. That is why it is used to rerank.',
      2: 'It reads the query and the passage together in one input (<code>[CLS] query [SEP] passage</code>).'
    },
    source: 'Sample Paper Section A Q35'
  },
  {
    id: 'nlp-10-16', block: '10', topic: 'Vector Databases', skill: 'recognize', type: 'mcq',
    prompt: 'Why does a vector database store a payload (text, source, page, date, permissions) alongside each vector?',
    options: [
      'So the vector can be decoded back into the exact text',
      'So results can be shown and cited, and filtered by metadata such as date or access permissions',
      'Because ANN indexes need the text to compute cosine similarity',
      'To make the vectors sparse'
    ],
    answer: 1,
    why: 'The payload lets the system return the passage with its source for citations and apply filters such as document type, date or permissions [LLM Notes p. 9 §3.7].',
    wrong: {
      0: 'Embeddings cannot be reliably decoded back into text; that is why the text itself is stored.',
      2: 'Similarity is computed on the vectors only; the text is not used in the distance.',
      3: 'Metadata does not change the vector; dense vectors stay dense.'
    },
    source: 'LLM Notes p. 9 §3.7'
  }
);
