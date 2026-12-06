# NLP end-sem: watch paths

Exam: 2026-12-10, pen and paper, theory and numericals. Syllabus: `sources/nlp/raw/Syllabus.pdf` (12 units = blocks 01–12).

App data: [`subjects/nlp/videos.json`](../../subjects/nlp/videos.json). Each block has `paths` (an ordered playlist of clips per language), `videos` (the remaining verified videos, shown collapsed as "More videos") and `gaps` (syllabus topics no English clip teaches, with a short note). `walkConcept` is left out; the lead merges it from `lessons/nlp-*/gap-map.json`.

## How the paths were built (2026-12-07)

- A path is the shortest ordered set of clips (video + start–end) that teaches each of the block's syllabus topics once, in teaching order, without intros, outros or recaps. The English path is the main one. A Hindi path is given only where CampusX, Krish Naik Hindi or Gate Smashers cover the block well.
- Clip boundaries were read from YouTube auto-captions (`yt-dlp --write-auto-subs`), and from chapters where they exist. Starts are rounded down and ends up to 5 s, at sentence boundaries. A clip's `covers` lists only the topics the caption text inside that range teaches. Topic strings are exactly those in `subjects/nlp/subject.js`.
- Hindi boundaries mostly follow CampusX chapter marks, spot-checked in the Hindi captions by keyword. They are less closely checked than the English ones.
- Every id was checked with `youtube.com/oembed`. Ids new in this pass: fLvJ8VdHLA0 (IBM), FQGxPb0Tmx4 (Gate Smashers), Akv3poqqwI4, XnGGmvpDLA0, bX2QwpjsmuA, Vs87qcdm8l0, DI2_hrAulYo, smOnJtCevoU and BjRVS2wTtcA (CampusX), BIMV3Av5CRU (Learn With Jay) and 9-Jl0dxWQs8 (3Blue1Brown).
- Captions could not be fetched (HTTP 429) for kCc8FmEb1nY, hvGa5Mba4c8 and 2XegvMul_mE, so those stay under More videos with their chapter lists.
- Round 2 (same day, user follow-up): long videos are fine when they teach a topic well. Hindi paths were added for blocks 06, 07, 09, 10 and 11, and block 12's was rebuilt. New English clips fill the gaps and thin spots: WordPiece and padding (06), GPT history (07), RLHF limitations (09), Euclidean distance and dot product, HNSW and IVF (10), ingestion, workflow, query rewriting, advanced RAG and failure analysis (11), and the BLEU brevity penalty, evaluation dimensions, human evaluation, factuality vs faithfulness and hallucination detection (12). Some transcripts in this round came from `youtube-transcript-api` because yt-dlp hit HTTP 429.
- Stanford CS224N and CME295 lectures teach several of these topics best, but their embedding is disabled (oEmbed 401; `playable_in_embed` false), so they cannot play in the app and are not listed.
- A clip with an empty `covers` list adds detail (for example the BLEU brevity penalty or the [PAD] token) to a topic another clip in the path already credits.
- New ids in round 2 (oEmbed-verified): qpv6ms_t_1A, M6adb1j2jPI, OFS90-FX6pg, 2MBJOuVq380, 6eYpVV7chnc, S0wmNcnxQQQ, QXcUKp96o9M, 30VRxh22twE, 8fX3rOjTloc, NDEIoAIbv6A, sC_Od9gCH4c, zhs1IfdWye8, wd7TZ4w1mSw, MykcjWPJ6T4, JChPi0CRnDY, yl3eJAoN7C0, sGvXO7CVwc0, 25kutmqou6o, l_tk9OAULuA, vdhsy4G5wMk, A5NleSeJmBw, ImW4vJ5XZQc, bj_hkrXgtNE, k13WK0bxQP0, X0btK9X0Xnk, SEWS9P4ODmc, pJdMxwXBsk0, 41XDn81nR5c, 4zn-gSckVTQ, bL92ALSZ2Cg, DcZ-XCk-O_M, PATGn2XhmCY, YitjkFRN20Q, hva5pRbVnR8, VenmMRkLQJ4, b46DB2b8tqs, Y3K9F__Q8f4.
- Paths are self-contained per block, so a clip can appear in two blocks (for example the retrieval and reranking clips in blocks 10 and 11, and RAG evaluation in blocks 11 and 12).

## Summary

English total: 407 min; Hindi total: 932 min. Coverage counts the block topics a path's clips teach.

| Block | English path | Hindi path | More videos | Gaps |
|---|---|---|---|---|
| 01 | 5 clips, 31.0 min, 10/12 | 7 clips, 137.7 min, 10/12 | 3 | 2 |
| 02 | 3 clips, 19.8 min, 8/9 | 3 clips, 45.9 min, 6/9 | 1 | 1 |
| 03 | 5 clips, 42.0 min, 9/10 | 5 clips, 86.4 min, 8/10 | 2 | 1 |
| 04 | 4 clips, 18.7 min, 10/10 | 2 clips, 78.3 min, 9/10 | 1 | 0 |
| 05 | 10 clips, 68.2 min, 25/26 | 11 clips, 163.8 min, 15/26 | 4 | 1 |
| 06 | 5 clips, 22.6 min, 13/13 | 1 clip, 12.8 min, 6/13 | 2 | 0 |
| 07 | 7 clips, 26.8 min, 13/13 | 4 clips, 61.6 min, 7/13 | 2 | 0 |
| 08 | 7 clips, 22.5 min, 11/12 | 1 clip, 25.4 min, 9/12 | 1 | 1 |
| 09 | 6 clips, 35.5 min, 10/10 | 2 clips, 17.5 min, 10/10 | 2 | 0 |
| 10 | 7 clips, 37.4 min, 12/12 | 4 clips, 91.4 min, 10/12 | 1 | 0 |
| 11 | 10 clips, 39.6 min, 16/16 | 8 clips, 151.8 min, 15/16 | 5 | 0 |
| 12 | 12 clips, 43.0 min, 14/14 | 9 clips, 59.1 min, 11/14 | 3 | 0 |

## Block 01: NLP fundamentals and text preprocessing

### English path — 5 clips, 31.0 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | What is NLP (Natural Language Processing)? | IBM Technology | [0:35–8:20](https://www.youtube.com/watch?v=fLvJ8VdHLA0&t=35s) | 7.8 | What NLP is, where it is used (translation, chatbots, sentiment, spam), then tokenization, stemming vs lemmatization and why "make" is ambiguous | Introduction to Natural Language Processing; Applications and challenges of NLP; Tokenization: sentence and word tokenization; Stemming and Lemmatization |
| 2 | LLM Tokenizers Explained: BPE Encoding, WordPiece and SentencePiece | DataMListic | [0:30–4:50](https://www.youtube.com/watch?v=hL4ZnAWSyuU&t=30s) | 4.3 | Subword tokenizers: BPE merges the most frequent pair, WordPiece merges the pair that most raises likelihood, SentencePiece treats spaces as characters | Subword tokenization: BPE, WordPiece and SentencePiece |
| 3 | Natural Language Processing\|Bag Of Words Intuition | Krish Naik | [0:45–8:40](https://www.youtube.com/watch?v=IKgBLTeQQL8&t=45s) | 7.9 | Lowercase, remove stop words, then build a binary and a count Bag of Words matrix by hand; why BoW gives every word equal weight | Text normalization and cleaning; Stop-word removal; Bag of Words (BoW) |
| 4 | Natural Language Processing\|TF-IDF Intuition\| Text Prerocessing | Krish Naik | [0:20–8:10](https://www.youtube.com/watch?v=D2V1okCEsiE&t=20s) | 7.8 | TF-IDF worked by hand on three sentences: TF = count / words in sentence, IDF = log(N / docs containing word), then TF × IDF | TF-IDF representation |
| 5 | N-Grams in Natural Language Processing \| Data Science in Minutes | Data Science Dojo | [0:00–3:10](https://www.youtube.com/watch?v=E_mN90TYnlg&t=0s) | 3.2 | Unigrams, bigrams and trigrams by sliding a window over a sentence; how bigrams catch "not friendly" | N-grams |

English path covers 10 of 12 topics.

### Hindi path — 7 clips, 137.7 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Introduction to NLP \| NLP Lecture 1 \| End to End NLP Course | CampusX | [2:00–3:45](https://www.youtube.com/watch?v=zlUpTlaxAKI&t=120s) | 1.8 | What NLP is (definition) | Introduction to Natural Language Processing |
| 2 | Introduction to NLP \| NLP Lecture 1 \| End to End NLP Course | CampusX | [9:20–15:30](https://www.youtube.com/watch?v=zlUpTlaxAKI&t=560s) | 6.2 | Real-world NLP applications | Applications and challenges of NLP |
| 3 | Introduction to NLP \| NLP Lecture 1 \| End to End NLP Course | CampusX | [23:55–46:15](https://www.youtube.com/watch?v=zlUpTlaxAKI&t=1435s) | 22.3 | Approaches over time (heuristic/rules, machine learning, deep learning) and why NLP is hard: ambiguity, context, sarcasm | Applications and challenges of NLP; Ambiguity, history and three paradigms that failed (worksheet L01) |
| 4 | Text Preprocessing \| NLP Course Lecture 3 | CampusX | [4:00–15:20](https://www.youtube.com/watch?v=6C0sLtw5ctc&t=240s) | 11.3 | Cleaning steps: lowercasing, removing HTML tags and URLs | Text normalization and cleaning |
| 5 | Text Preprocessing \| NLP Course Lecture 3 | CampusX | [28:10–31:25](https://www.youtube.com/watch?v=6C0sLtw5ctc&t=1690s) | 3.2 | Removing stop words | Stop-word removal |
| 6 | Text Preprocessing \| NLP Course Lecture 3 | CampusX | [34:10–61:35](https://www.youtube.com/watch?v=6C0sLtw5ctc&t=2050s) | 27.4 | Sentence and word tokenization, then stemming vs lemmatization | Tokenization: sentence and word tokenization; Stemming and Lemmatization |
| 7 | Text Representation \| NLP Lecture 4 \| Bag of Words \| Tf-Idf \| N-grams, Bi-grams and Uni-grams | CampusX | [33:25–98:50](https://www.youtube.com/watch?v=vo6gQz5lYRI&t=2005s) | 65.4 | Bag of Words, n-grams (with pros and cons) and TF-IDF, each worked on a small corpus | Bag of Words (BoW); N-grams; TF-IDF representation |

Hindi path covers 10 of 12 topics.

### More videos

- [A visual introduction to tokenization in LLMs | Byte Pair Encoding Algorithm](https://www.youtube.com/watch?v=APnKbi448O4) — Vizuara, en, alternative: Tokenization: sentence and word tokenization; Subword tokenization: BPE, WordPiece and SentencePiece
- [Natural Language Processing| Stemming And Lemmatization Intuition](https://www.youtube.com/watch?v=JpxCt3kvbLk) — Krish Naik, en, alternative: Stemming and Lemmatization
- [Let's build the GPT Tokenizer](https://www.youtube.com/watch?v=zduSFxRajkE) — Andrej Karpathy, en, deeper (start 23:50): Subword tokenization: BPE, WordPiece and SentencePiece

### Not covered by the English path

- **Ambiguity, history and three paradigms that failed (worksheet L01)**: Ambiguity exists at every level: a word ("bank"), grammar ("I saw the man with the telescope"), meaning and intent (sarcasm). NLP went through three paradigms: hand-written rules (brittle, every new pattern needs a rule), statistics such as Naive Bayes (learns from counts but ignores word order), and neural or pre-trained models such as BERT (transfer learning, but expensive and hard to explain). Each fixed the previous one's problem and created a new one; this framing comes from the course worksheet, not from a video.
- **Measuring understanding: accuracy, confusion matrix, perturbations and A/D/E failures (worksheet L02)**: Confusion matrix: TP, FP, FN, TN. Accuracy = (TP+TN)/total, precision = TP/(TP+FP), recall = TP/(TP+FN), F1 = 2PR/(P+R); accuracy hides a rare class, where recall can be zero. Perturbation tests: a synonym swap should keep the label, adding a negation should flip it. A/D/E failures: Architectural (more data would not fix it), Data-driven (more training data would fix it), Evaluation (the metric or test set hides the problem).

Coverage: 10 of 12 topics (EN).

Evidence: every EN clip boundary from the English auto-captions (IBM, DataMListic, Krish Naik, Data Science Dojo); the IBM video (fLvJ8VdHLA0) is new and was checked with oEmbed. HI boundaries from CampusX chapter markers, spot-checked against the Hindi auto-captions. Partial claims: the IBM clip shows word tokenization only (no sentence splitting), and the Krish Naik clip shows lowercasing as the only normalization step. "Applications and challenges" rests on IBM's use cases plus its mistranslation and "make" (verb/noun) ambiguity examples.

## Block 02: Word embeddings and representation learning

### English path — 3 clips, 19.8 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Word2Vec, GloVe, FastText- EXPLAINED! | CodeEmporium | [0:00–9:40](https://www.youtube.com/watch?v=9S0-OC4LFNo&t=0s) | 9.7 | Why words need dense vectors, Word2Vec CBOW and skip-gram with window size 2 and one-hot inputs, pros and cons, then GloVe's co-occurrence matrix and probability ratios vs Word2Vec's local window | Introduction to word representations; Word embeddings; Word2Vec: CBOW, Skip-gram, Context window, Negative Sampling; GloVe (Global Vectors for Word Representation); Word2Vec vs GloVe |
| 2 | Word Embedding and Word2Vec, Clearly Explained!!! | StatQuest with Josh Starmer | [12:25–15:25](https://www.youtube.com/watch?v=viZrOnJclY0&t=745s) | 3.0 | Why Word2Vec training is slow (3M words × 100 dims) and how negative sampling updates only a few output words per step | Word2Vec: CBOW, Skip-gram, Context window, Negative Sampling |
| 3 | ELMo (Deep contextualized word representations) | Minsuk Heo 허민석 | [1:30–8:40](https://www.youtube.com/watch?v=YZerhaFMPTw&t=90s) | 7.2 | Static embeddings give "present" one vector; ELMo's forward and backward LSTM language models give a vector per context, combined with learned layer weights | Contextual word embeddings; ELMo (Embeddings from Language Models); Static vs contextual embeddings |

English path covers 8 of 9 topics.

### Hindi path — 3 clips, 45.9 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Text Representation \| NLP Lecture 4 \| Bag of Words \| Tf-Idf \| N-grams, Bi-grams and Uni-grams | CampusX | [18:00–33:25](https://www.youtube.com/watch?v=vo6gQz5lYRI&t=1080s) | 15.4 | One-hot encoding of words and its problems: sparse, huge, no similarity, out-of-vocabulary words | One-hot encoding and its limitations |
| 2 | Introduction to Word Embedding \| Static vs Dynamic Embedding \| Deep Learning | Gate Smashers | [0:40–9:15](https://www.youtube.com/watch?v=95eQCwQpS4k&t=40s) | 8.6 | Word embeddings as vectors, then static vs contextual embeddings with the "bank" example | Introduction to word representations; Word embeddings; Contextual word embeddings; Static vs contextual embeddings |
| 3 | Word2vec Complete Tutorial \| CBOW and Skip-gram \| Game of Thrones Word2vec | CampusX | [34:30–56:25](https://www.youtube.com/watch?v=DDfLc5AHoJI&t=2070s) | 21.9 | Word2Vec architectures: CBOW and skip-gram, built with a sliding window | Word2Vec: CBOW, Skip-gram, Context window, Negative Sampling |

Hindi path covers 6 of 9 topics.

### More videos

- [Introduction to NLP | GloVe Model Explained](https://www.youtube.com/watch?v=Fn_U2OG1uqI) — Normalized Nerd, en, deeper: GloVe (Global Vectors for Word Representation); Word2Vec vs GloVe

### Not covered by the English path

- **One-hot encoding and its limitations**: One-hot encoding gives each vocabulary word a vector of length |V| with a single 1 (for example cat = [1,0,0], dog = [0,1,0]). Its limits: vectors are huge and sparse, every pair of words is equally far apart (dot product 0, so no similarity), and a word not in the vocabulary cannot be represented. The English Word2Vec clip uses one-hot vectors as the network input but does not discuss these limits.

Coverage: 8 of 9 topics (EN).

Evidence: EN boundaries from English auto-captions. CodeEmporium names the window size (2) and one-hot inputs but not the limits of one-hot; it does not cover the GloVe weighting function f(X_ij) (see Normalized Nerd 14:27–19:55 under More videos). HI boundaries from CampusX chapter markers and the Gate Smashers Hindi captions. No Hindi GloVe or ELMo clip was found.

## Block 03: RNN, LSTM and sequence modelling

### English path — 5 clips, 42.0 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Recurrent Neural Networks (RNNs), Clearly Explained!!! | StatQuest with Josh Starmer | [1:55–11:15](https://www.youtube.com/watch?v=AsNTP8Kwu80&t=115s) | 9.3 | Why sequential data of different lengths needs a new network; the RNN feedback loop, unrolling it, and running inputs through with shared weights | Introduction to sequence modelling; Recurrent Neural Networks (RNN); Forward propagation in RNN |
| 2 | Tutorial 31- Back Propagation In Recurrent Neural Network | Krish Naik | [2:15–7:00](https://www.youtube.com/watch?v=6EXP2-d_xQA&t=135s) | 4.8 | Backpropagation through time: the chain rule from the loss back through each unrolled time step to update the shared weights | Backpropagation Through Time (BPTT) |
| 3 | Recurrent Neural Networks (RNNs), Clearly Explained!!! | StatQuest with Josh Starmer | [11:15–15:55](https://www.youtube.com/watch?v=AsNTP8Kwu80&t=675s) | 4.7 | Why gradients explode (w = 2, 2^50) or vanish (w = 0.5, 0.5^50) as the network is unrolled | Vanishing and exploding gradient problems |
| 4 | Long Short-Term Memory (LSTM), Clearly Explained | StatQuest with Josh Starmer | [2:35–14:25](https://www.youtube.com/watch?v=YCzL96nL7j0&t=155s) | 11.8 | LSTM keeps separate long-term (cell state) and short-term paths; stage by stage: forget gate, input gate, output gate, with sigmoid and tanh | Long Short-Term Memory (LSTM); LSTM architecture and gates: Forget gate, Input gate, Cell state, Output gate; RNN vs LSTM |
| 5 | Sequence-to-Sequence (seq2seq) Encoder-Decoder Neural Networks, Clearly Explained!!! | StatQuest with Josh Starmer | [1:30–12:55](https://www.youtube.com/watch?v=L8HKweZIOmg&t=90s) | 11.4 | Seq2seq with an LSTM encoder and decoder: variable-length input and output, the final cell and hidden states as the context vector, decoding until <EOS> | Sequence-to-sequence (Encoder–Decoder) architecture |

English path covers 9 of 10 topics.

### Hindi path — 5 clips, 86.4 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Recurrent Neural Network \| Forward Propagation \| Architecture | CampusX | [0:40–22:50](https://www.youtube.com/watch?v=BjWqCcbusMM&t=40s) | 22.2 | Why RNNs, how sequence data is shaped, and how an RNN processes it step by step | Introduction to sequence modelling; Recurrent Neural Networks (RNN) |
| 2 | Recurrent Neural Network \| Forward Propagation \| Architecture | CampusX | [25:10–37:00](https://www.youtube.com/watch?v=BjWqCcbusMM&t=1510s) | 11.8 | RNN forward propagation with weight shapes | Forward propagation in RNN |
| 3 | How Backpropagation works in RNN \| Backpropagation Through Time | CampusX | [1:55–33:30](https://www.youtube.com/watch?v=OvCz1acvt-k&t=115s) | 31.6 | Backpropagation through time derived with the chain rule | Backpropagation Through Time (BPTT) |
| 4 | Introduction to LSTM (Long Short-Term Memory) \| Deep Learning | Gate Smashers | [0:40–12:10](https://www.youtube.com/watch?v=FQGxPb0Tmx4&t=40s) | 11.5 | LSTM vs RNN: cell state (long-term) and hidden state (short-term), forget, input and output gates | Long Short-Term Memory (LSTM); LSTM architecture and gates: Forget gate, Input gate, Cell state, Output gate; RNN vs LSTM |
| 5 | Encoder Decoder \| Sequence-to-Sequence Architecture \| Deep Learning \| CampusX | CampusX | [10:05–19:25](https://www.youtube.com/watch?v=KiL74WsgxoA&t=605s) | 9.3 | Encoder, context vector and decoder: high-level overview and what is inside each block | Sequence-to-sequence (Encoder–Decoder) architecture |

Hindi path covers 8 of 10 topics.

### More videos

- [Tutorial 34- LSTM Recurrent Neural Network In Depth Intuition](https://www.youtube.com/watch?v=rdkIOM78ZPk) — Krish Naik, en, alternative: Long Short-Term Memory (LSTM); LSTM architecture and gates: Forget gate, Input gate, Cell state, Output gate
- [LSTM Architecture | Part 2 | The How? | CampusX](https://www.youtube.com/watch?v=Akv3poqqwI4) — CampusX, hi, deeper: Long Short-Term Memory (LSTM); LSTM architecture and gates: Forget gate, Input gate, Cell state, Output gate

### Not covered by the English path

- **Context vector and information bottleneck**: The encoder squeezes the whole input sentence into one fixed-size context vector (its final hidden and cell states), and the decoder sees only that vector. For long sentences this single vector cannot hold everything, so early words are forgotten and translation quality drops as length grows: this is the information bottleneck. Attention (block 04) removes it by letting the decoder look at every encoder hidden state. The seq2seq clip names the context vector but does not discuss the bottleneck.

Coverage: 9 of 10 topics (EN).

Evidence: EN boundaries from English auto-captions. The StatQuest RNN video is split into two clips so that BPTT comes before vanishing/exploding gradients. HI boundaries from CampusX chapter markers and Hindi captions; the Gate Smashers LSTM video (FQGxPb0Tmx4) and CampusX LSTM Part 2 (Akv3poqqwI4) are new and were checked with oEmbed. The CampusX BPTT video does not discuss vanishing gradients, so the HI path leaves that topic to the EN clip.

## Block 04: Attention mechanism

### English path — 4 clips, 18.7 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Attention for Neural Networks, Clearly Explained!!! | StatQuest with Josh Starmer | [1:45–14:20](https://www.youtube.com/watch?v=PSs6nxngL6k&t=105s) | 12.6 | Why a single context vector forgets early words, then attention step by step: dot-product scores, softmax weights, weighted sum, next word | Limitations of the traditional Encoder–Decoder architecture; Introduction to Attention Mechanism; Alignment scores; Attention weights and Softmax; Context vector calculation; Attention-based Encoder–Decoder architecture |
| 2 | Bahdanau vs Luong Attention — Additive vs Multiplicative | SourceCode AI | [0:00–3:05](https://www.youtube.com/watch?v=aXStSw-XSms&t=0s) | 3.1 | Bahdanau (additive) score vs Luong dot, general and concat scores, and the architecture differences | Bahdanau (Additive) Attention; Luong (Multiplicative) Attention |
| 3 | Bahdanau vs Luong Attention — Additive vs Multiplicative | SourceCode AI | [9:10–10:00](https://www.youtube.com/watch?v=aXStSw-XSms&t=550s) | 0.8 | The key difference: Luong scores with the current decoder state, Bahdanau with the previous one | Bahdanau vs Luong Attention |
| 4 | Attention is all you need (Transformer) - Model explanation (including math), Inference and Training | Umar Jamil | [35:40–37:50](https://www.youtube.com/watch?v=bCz4OMemCcA&t=2140s) | 2.2 | Why they are called query, key and value: a dictionary-lookup analogy | Query, Key and Value (Q, K, V) |

Coverage (en): 10 of 10 topics.

### Hindi path — 2 clips, 78.3 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Attention Mechanism in 1 video \| Seq2Seq Networks \| Encoder Decoder Architecture | CampusX | [0:55–40:55](https://www.youtube.com/watch?v=rj5V6q6-XUM&t=55s) | 40.0 | Hindi: why encoder–decoder needs attention, alignment scores alpha, context vector c_i, the attention encoder–decoder | Limitations of the traditional Encoder–Decoder architecture; Introduction to Attention Mechanism; Alignment scores; Context vector calculation; Attention-based Encoder–Decoder architecture |
| 2 | Bahdanau Attention Vs Luong Attention | CampusX | [14:00–52:20](https://www.youtube.com/watch?v=0hZT4_fHfNQ&t=840s) | 38.3 | Hindi: Bahdanau attention (neural-network score, softmax weights), then Luong attention and the differences | Attention weights and Softmax; Bahdanau (Additive) Attention; Luong (Multiplicative) Attention; Bahdanau vs Luong Attention |

Coverage (hi): 9 of 10 topics.

### More videos

- [Attention in transformers, step-by-step | Deep Learning Chapter 6](https://www.youtube.com/watch?v=eMlx5fFNoYc) — 3Blue1Brown, en, 26:09, deeper, start 4:29. Covers: Query, Key and Value (Q, K, V); Alignment scores; Attention weights and Softmax.

### Not covered by the English path

Every topic in this block is covered by the English path.

Evidence: English boundaries and covers from auto-captions (StatQuest, SourceCode AI, Umar Jamil). Hindi boundaries from YouTube chapters (CampusX), with covers checked against Hindi auto-captions (softmax is named only in the Bahdanau/Luong video, so it is credited there). The Hindi path does not cover Q, K, V; the Umar Jamil clip in the English path does.

## Block 05: Transformer architecture

### English path — 10 clips, 68.2 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Attention is all you need (Transformer) - Model explanation (including math), Inference and Training | Umar Jamil | [2:25–8:50](https://www.youtube.com/watch?v=bCz4OMemCcA&t=145s) | 6.4 | Why RNNs fall short (slow sequential loop, vanishing gradients, forgetting early tokens) and the transformer's encoder–decoder layout | Limitations of RNN-based architectures; Introduction to Transformers |
| 2 | Transformer Neural Networks, ChatGPT's foundation, Clearly Explained!!! | StatQuest with Josh Starmer | [7:20–33:20](https://www.youtube.com/watch?v=zxQyTK8quyY&t=440s) | 26.0 | The whole transformer on one tiny translation: positional encoding, self-attention with Q/K/V, residual connections, the encoder, then decoder self-attention, encoder–decoder (cross) attention, the final linear layer + softmax, and decoding token by token | Positional Encoding; Self-Attention Mechanism; Residual Connections; Transformer Encoder architecture; Decoder Block; Cross-Attention; Linear Layer and Softmax; Autoregressive text generation |
| 3 | Attention in transformers, step-by-step \| Deep Learning Chapter 6 | 3Blue1Brown | [10:15–13:05](https://www.youtube.com/watch?v=eMlx5fFNoYc&t=615s) | 2.8 | The paper's formula softmax(QK^T/sqrt(d_k))V, causal masking with -infinity, and why the attention grid grows with the square of context size | Scaled Dot-Product Attention; Masked Self-Attention; Computational complexity of Self-Attention |
| 4 | Attention in transformers, step-by-step \| Deep Learning Chapter 6 | 3Blue1Brown | [20:30–22:15](https://www.youtube.com/watch?v=eMlx5fFNoYc&t=1230s) | 1.8 | Multi-head attention: many heads in parallel, each with its own Q, K, V maps, outputs summed | Multi-Head Attention |
| 5 | Attention is all you need (Transformer) - Model explanation (including math), Inference and Training | Umar Jamil | [37:45–40:15](https://www.youtube.com/watch?v=bCz4OMemCcA&t=2265s) | 2.5 | Add & Norm: layer normalization formula with learnable gamma and beta, and layer norm vs batch norm | Layer Normalization |
| 6 | Encoder Architecture in Transformers \| Step by Step Guide | Learn With Jay | [13:15–22:30](https://www.youtube.com/watch?v=BIMV3Av5CRU&t=795s) | 9.2 | Why the feed-forward network is needed (non-linearity), its 512→2048→512 shape, and how attention + add & norm + FFN form one encoder block stacked six times | Feed-Forward Neural Network; Encoder Block |
| 7 | L9: Teacher forcing & masked attention \| autoregressive decoding with masking in transformers | IIT Madras - B.S. Degree Programme | [7:55–11:35](https://www.youtube.com/watch?v=UM-YGZi6jRo&t=475s) | 3.7 | Teacher forcing: during training feed the correct previous word, not the model's own guess | Teacher Forcing |
| 8 | The KV Cache: Memory Usage in Transformers | Efficient NLP | [2:20–8:05](https://www.youtube.com/watch?v=80bIUggRJf4&t=140s) | 5.8 | Token-by-token generation recomputes keys and values; the KV cache stores them, and its memory grows with sequence length | Autoregressive generation limitations; KV Cache; Memory and long-sequence limitations |
| 9 | How Attention Got So Efficient [GQA/MLA/DSA] | Jia-Bin Huang | [9:40–12:15](https://www.youtube.com/watch?v=Y-o545eYjXM&t=580s) | 2.6 | Shrinking the KV cache: multi-query and grouped-query attention share keys and values across heads | Efficient Attention |
| 10 | Rotary Positional Embeddings: Combining Absolute and Relative | Efficient NLP | [1:20–8:50](https://www.youtube.com/watch?v=o29P0Kpobz0&t=80s) | 7.5 | Absolute positional embeddings and their limits, relative positions (T5 bias), and RoPE rotating Q and K by m·theta | Positional encoding limitations; Relative Positional Encoding; Rotary Positional Embeddings (RoPE) |

Coverage (en): 25 of 26 topics.

### Hindi path — 11 clips, 163.8 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | What is Self Attention \| Transformers Part 2 \| CampusX | CampusX | [1:50–11:45](https://www.youtube.com/watch?v=XnGGmvpDLA0&t=110s) | 9.9 | Hindi: what self-attention is, turning static embeddings into contextual ones | Self-Attention Mechanism |
| 2 | Scaled Dot Product Attention \| Why do we scale Self Attention? | CampusX | [5:00–7:25](https://www.youtube.com/watch?v=r7mAt0iVqwo&t=300s) | 2.4 | Hindi: why the dot products need scaling | Scaled Dot-Product Attention |
| 3 | Scaled Dot Product Attention \| Why do we scale Self Attention? | CampusX | [42:30–49:50](https://www.youtube.com/watch?v=r7mAt0iVqwo&t=2550s) | 7.3 | Hindi: summary — divide by sqrt(d_k) to keep the variance stable before softmax | (continues the previous clip) |
| 4 | Positional Encoding in Transformers \| Deep Learning \| CampusX | CampusX | [34:25–55:25](https://www.youtube.com/watch?v=GeoQBNNqIbM&t=2065s) | 21.0 | Hindi: the sine–cosine positional encoding explained | Positional Encoding |
| 5 | What is Multi-head Attention in Transformers \| Multi-head Attention v Self Attention \| Deep Learning | CampusX | [11:20–27:40](https://www.youtube.com/watch?v=bX2QwpjsmuA&t=680s) | 16.3 | Hindi: how multi-head attention works and is applied | Multi-Head Attention |
| 6 | Transformer Architecture \| Part 1 Encoder Architecture \| CampusX | CampusX | [13:00–41:40](https://www.youtube.com/watch?v=Vs87qcdm8l0&t=780s) | 28.7 | Hindi: the encoder step by step — input block, multi-head attention, residual add & norm, feed-forward network, stacked encoder blocks | Transformer Encoder architecture; Residual Connections; Feed-Forward Neural Network; Encoder Block |
| 7 | Layer Normalization in Transformers \| Layer Norm Vs Batch Norm | CampusX | [38:25–46:55](https://www.youtube.com/watch?v=qti0QPdaelg&t=2305s) | 8.5 | Hindi: how layer normalization works and where it sits in the transformer | Layer Normalization |
| 8 | Masked Self Attention \| Masked Multi-head Attention in Transformer \| Transformer Decoder | CampusX | [17:55–1:00:15](https://www.youtube.com/watch?v=m6onaKFzF94&t=1075s) | 42.3 | Hindi: the transformer decoder as an autoregressive model, teacher forcing during training, and the causal mask that lets training run in parallel | Autoregressive text generation; Teacher Forcing; Masked Self-Attention |
| 9 | Transformer Decoder Architecture \| Deep Learning \| CampusX | CampusX | [2:20–10:10](https://www.youtube.com/watch?v=DI2_hrAulYo&t=140s) | 7.8 | Hindi: simplified view of the decoder block — masked attention, cross-attention, feed-forward, add & norm | Decoder Block |
| 10 | Cross Attention in Transformers \| 100 Days Of Deep Learning \| CampusX | CampusX | [3:10–12:45](https://www.youtube.com/watch?v=smOnJtCevoU&t=190s) | 9.6 | Hindi: what cross-attention is and how queries from the decoder meet keys and values from the encoder | Cross-Attention |
| 11 | Transformer Decoder Architecture \| Deep Learning \| CampusX | CampusX | [37:55–47:50](https://www.youtube.com/watch?v=DI2_hrAulYo&t=2275s) | 9.9 | Hindi: the output block — final linear layer and softmax over the vocabulary | Linear Layer and Softmax |

Coverage (hi): 15 of 26 topics.

### More videos

- [How might LLMs store facts | Deep Learning Chapter 7](https://www.youtube.com/watch?v=9-Jl0dxWQs8) — 3Blue1Brown, en, 22:42, alternative, start 6:07. Covers: Feed-Forward Neural Network.
- [The matrix math behind transformer neural networks, one step at a time!!!](https://www.youtube.com/watch?v=KphmOJnLAdI) — StatQuest with Josh Starmer, en, 23:42, deeper. Covers: Self-Attention Mechanism; Scaled Dot-Product Attention; Residual Connections; Masked Self-Attention; Cross-Attention; Linear Layer and Softmax.
- [Rotary Positional Encodings | Explained Visually](https://www.youtube.com/watch?v=a17DlNxkv2k) — Vizuara, en, 34:38, alternative. Covers: Rotary Positional Embeddings (RoPE).
- [Introduction to Transformers | Transformers Part 1](https://www.youtube.com/watch?v=BjRVS2wTtcA) — CampusX, hi, 1:00:04, deeper. Covers: Introduction to Transformers; Limitations of RNN-based architectures.

### Not covered by the English path

- **Sparse and Local Attention**: Sparse attention lets each token attend to only a chosen subset of positions instead of all n, cutting the n² cost. Local (sliding-window) attention is the simplest case: each token attends only to its w nearest neighbours, so the cost becomes O(n·w); Longformer and BigBird mix local windows with a few global tokens. DeepSeek Sparse Attention (Jia-Bin Huang's video, 22:18–23:57) is a learned variant that picks the top-k most relevant earlier tokens.

Evidence: every English boundary and cover was read from auto-captions. New ids (Learn With Jay BIMV3Av5CRU, 3Blue1Brown 9-Jl0dxWQs8, and the CampusX XnGGmvpDLA0, bX2QwpjsmuA, Vs87qcdm8l0, DI2_hrAulYo, smOnJtCevoU, BjRVS2wTtcA) were verified with oEmbed on 2026-12-07. Hindi boundaries are CampusX chapter marks, except the DI2 output-block clip and the r7mA clips, which were cut from Hindi captions. Covers were confirmed by keyword checks in the Hindi captions. The Hindi path covers the Part A/B core (15 topics) and is long, at 2.7 h. For Part C (limitations, RoPE, KV cache, efficient attention), use the English clips 8–10. The English StatQuest clip names multi-head attention but does not teach it; the 3Blue1Brown clip does. The masking in this path is taught by 3Blue1Brown in its GPT setting; the IIT Madras teacher-forcing clip also motivates it.

## Block 06: BERT

### English path — 5 clips, 22.6 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | BERT Neural Network - EXPLAINED! | CodeEmporium | [2:00–9:45](https://www.youtube.com/watch?v=xI0HHN5XKDo&t=120s) | 7.8 | BERT = stacked encoders; MLM and NSP pretraining; fine-tuning; token + segment + position input | Introduction to BERT; Masked Language Modelling (MLM); Next Sentence Prediction (NSP); BERT pretraining; BERT fine-tuning; Applications of BERT; BERT input representation |
| 2 | BERT explained: Training, Inference,  BERT vs GPT/LLamA, Fine tuning, [CLS] token | Umar Jamil | [29:15–34:45](https://www.youtube.com/watch?v=90mGPxR2GgY&t=1755s) | 5.5 | BERT-base sizes, learned positions capped at 512, WordPiece, BERT vs GPT, left + right context | Encoder-only Transformer architecture; BERT limitations; BERT vs Transformer vs GPT; Bidirectional Self-Attention |
| 3 | WordPiece Tokenization | Hugging Face | [0:05–3:35](https://www.youtube.com/watch?v=qpv6ms_t_1A&t=5s) | 3.5 | How WordPiece builds its vocabulary (## continuation pieces, pair score = freq(pair) / (freq(a) x freq(b))) and splits a new word by longest match | WordPiece Tokenization |
| 4 | BERT explained: Training, Inference,  BERT vs GPT/LLamA, Fine tuning, [CLS] token | Umar Jamil | [42:00–45:05](https://www.youtube.com/watch?v=90mGPxR2GgY&t=2520s) | 3.1 | Packing a sentence pair: [CLS] A [SEP] B [SEP], segment embeddings, NSP head on [CLS] | Special tokens: [CLS], [SEP], [MASK] and [PAD] |
| 5 | Batching inputs together (PyTorch) | Hugging Face | [0:05–2:50](https://www.youtube.com/watch?v=M6adb1j2jPI&t=5s) | 2.8 | Why short sentences are padded with the pad token id, and how the attention mask (1 = real token, 0 = [PAD]) makes attention ignore padding | (adds detail; topic credited to another clip) |

Coverage (en): 13 of 13 topics.

### Hindi path — 1 clip, 12.8 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | BERT Complete Pipeline in NLP Explained \| Architecture & Working | Gate Smashers | [0:00–12:50](https://www.youtube.com/watch?v=6eYpVV7chnc&t=0s) | 12.8 | Hindi: contextual "bank" example, bidirectional reading, tokenization, [CLS] and [SEP], token + segment + position embeddings, encoder layers with self-attention, and uses (sentiment, sentence pairs, NER, QA) | Introduction to BERT; Bidirectional Self-Attention; BERT input representation; Special tokens: [CLS], [SEP], [MASK] and [PAD]; Encoder-only Transformer architecture; Applications of BERT |

Coverage (hi): 6 of 13 topics.

### More videos

- [Encoder-Only Transformers (like BERT) for RAG, Clearly Explained!!!](https://www.youtube.com/watch?v=GDN649X_acE) — StatQuest with Josh Starmer, en, 18:51, alternative. Covers: Introduction to BERT; Encoder-only Transformer architecture; Bidirectional Self-Attention; Applications of BERT.
- [What is BERT in Hindi? | Deep Learning Tutorial (Tensorflow, Keras & Python)](https://www.youtube.com/watch?v=S0wmNcnxQQQ&t=39s) — codebasics Hindi, hi, 25:24, alternative. Covers: Introduction to BERT.

### Not covered by the English path

Every syllabus topic in this block is covered by an English clip.

Evidence: English boundaries from auto-captions (CodeEmporium, Umar Jamil, Hugging Face). The Hugging Face batching clip (clip 5) has no `covers` because the special-tokens topic is already credited to clip 4; it adds the [PAD] token and the attention mask, which the other clips never show. WordPiece now has its own clip. Hindi: Gate Smashers boundaries and covers from its Hindi auto-captions (keyword checks plus reading the 6:16 to end section); it shows [CLS] and [SEP] but not [MASK] or [PAD], and does not teach MLM, NSP or fine-tuning. The codebasics Hindi BERT video's captions could not be downloaded (HTTP 429), so it is listed under More videos with its chapter marks only.

## Block 07: GPT

### English path — 7 clips, 26.8 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Transformers, the tech behind LLMs \| Deep Learning Chapter 5 | 3Blue1Brown | [0:00–6:35](https://www.youtube.com/watch?v=wjZofJX0v4M&t=0s) | 6.6 | What GPT stands for, predict-sample-repeat generation, data flow: tokens to vectors, attention, MLP, final distribution | Introduction to GPT; Next-Token Prediction; Autoregressive Language Modelling; GPT input representation |
| 2 | Decoder-Only Transformers, ChatGPTs specific Transformer, Clearly Explained!!! | StatQuest with Josh Starmer | [32:15–35:55](https://www.youtube.com/watch?v=bQ5BoolX9Ag&t=1935s) | 3.7 | Decoder-only vs encoder-decoder transformer; masked self-attention on prompt and output; parallel training vs step-by-step inference | Decoder-only Transformer architecture; Training vs Inference |
| 3 | Attention in transformers, step-by-step \| Deep Learning Chapter 6 | 3Blue1Brown | [11:05–12:45](https://www.youtube.com/watch?v=eMlx5fFNoYc&t=665s) | 1.7 | Train on every next token at once; mask future tokens with minus infinity before softmax | Causal Masked Self-Attention; GPT training objective |
| 4 | What is perplexity? | Hugging Face | [0:05–2:10](https://www.youtube.com/watch?v=NURcDHhYe98&t=5s) | 2.1 | Likelihood, cross-entropy as the LM loss, perplexity = exp(cross-entropy) | Softmax and Cross-Entropy Loss; Perplexity |
| 5 | LLM Prompt Engineering with Random Sampling: Temperature, Top-k, Top-p | DataMListic | [0:35–5:10](https://www.youtube.com/watch?v=-BBulGM6xF0&t=35s) | 4.6 | Greedy decoding, temperature-scaled softmax, top-k, top-p (nucleus) with a worked example | Text generation strategies: Greedy Decoding, Temperature Sampling, Top-k Sampling, Top-p (Nucleus) Sampling |
| 6 | The KV Cache: Memory Usage in Transformers | Efficient NLP | [2:35–6:00](https://www.youtube.com/watch?v=80bIUggRJf4&t=155s) | 3.4 | Why decoding recomputes K and V; caching them so each new token costs constant work | KV Cache and efficient generation |
| 7 | The 35 Year History of ChatGPT | Art of the Problem | [15:45–20:30](https://www.youtube.com/watch?v=OFS90-FX6pg&t=945s) | 4.8 | GPT-1 (books, next-word prediction, zero-shot hints), GPT-2 (web data, much larger), GPT-3 (175B, in-context learning), then InstructGPT and ChatGPT | Evolution of GPT models |

Coverage (en): 13 of 13 topics.

### Hindi path — 4 clips, 61.6 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Autoregressive Transformer (GPT) Full Architecture Explained in Hindi with Example & Math | MindVector | [0:00–34:20](https://www.youtube.com/watch?v=QXcUKp96o9M&t=0s) | 34.3 | Hindi: the decoder-only GPT stack step by step: token ids to embeddings, positional encoding, masked multi-head attention with math, residual + layer norm, feed-forward, softmax over the vocabulary for the next token | Introduction to GPT; Decoder-only Transformer architecture; GPT input representation; Causal Masked Self-Attention; Next-Token Prediction |
| 2 | Temperature, Top-p & Top-k explained simply in Hindi \| LLM Basics | Logic by Tewatia (Hindi) | [0:00–13:25](https://www.youtube.com/watch?v=30VRxh22twE&t=0s) | 13.4 | Hindi: token-by-token generation and why answers vary; temperature, top-k and top-p with examples and when to use each | Text generation strategies: Greedy Decoding, Temperature Sampling, Top-k Sampling, Top-p (Nucleus) Sampling |
| 3 | The Epic History of Large Language Models (LLMs) \| From LSTMs to ChatGPT \| CampusX | CampusX | [66:55–70:45](https://www.youtube.com/watch?v=8fX3rOjTloc&t=4015s) | 3.8 | Hindi: 2018 BERT (encoder-only) and GPT (decoder-only), then GPT-2 and GPT-3 grow so large they are called LLMs | Evolution of GPT models |
| 4 | The Epic History of Large Language Models (LLMs) \| From LSTMs to ChatGPT \| CampusX | CampusX | [76:10–86:10](https://www.youtube.com/watch?v=8fX3rOjTloc&t=4570s) | 10.0 | Hindi: from GPT-3 to ChatGPT: GPT vs ChatGPT, dialogue-specific fine-tuning, human feedback, GPT-4 | (adds detail; topic credited to another clip) |

Coverage (hi): 7 of 13 topics.

### More videos

- [Large Language Models explained briefly](https://www.youtube.com/watch?v=LPZh9BOjkQs) — 3Blue1Brown, en, 7:58, alternative. Covers: Introduction to GPT; Next-Token Prediction; GPT training objective.
- [Let's build GPT: from scratch, in code, spelled out.](https://www.youtube.com/watch?v=kCc8FmEb1nY&t=1331s) — Andrej Karpathy, en, 116:20, deeper. Covers: GPT training objective; Softmax and Cross-Entropy Loss; Causal Masked Self-Attention; Training vs Inference.

### Not covered by the English path

Every syllabus topic in this block is covered by an English clip.

Evidence: auto-captions for every English clip. The Art of the Problem clip fills the former 'Evolution of GPT models' gap. Stanford CS224N 2023 Lecture 10 (SXpJ9EmG3s4) teaches GPT-1 to GPT-3 well (5:25-14:25) but has embedding disabled (oEmbed returns 401), so it was not used. Hindi: Tewatia and CampusX boundaries from Hindi captions. MindVector has no captions; its clip follows its chapter list (0:00 intro to 34:21 'Transformer models Equations and Diagrams Comparison'), and its covers rest on those chapter titles. The last CampusX clip has no `covers` because 'Evolution of GPT models' is credited to the clip before it; it continues the story to ChatGPT and GPT-4. Hindi has no clip for training objective / cross-entropy, perplexity, training vs inference or the KV cache.

## Block 08: GPT fine-tuning: SFT, LoRA and QLoRA

### English path — 7 clips, 22.5 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Reinforcement Learning with Human Feedback (RLHF), Clearly Explained!!! | StatQuest with Josh Starmer | [2:25–7:00](https://www.youtube.com/watch?v=qPN_XZcJf_s&t=145s) | 4.6 | Pretraining = next-token prediction on huge text; SFT on human prompt-response pairs, and why it overfits | Pretraining vs Fine-Tuning; Supervised Fine-Tuning (SFT) |
| 2 | Fine Tuning LLM Explained Simply | codebasics | [4:30–5:40](https://www.youtube.com/watch?v=ezdIOLbUSWg&t=270s) | 1.2 | Base model (autocomplete) vs instruct model fine-tuned to follow instructions | Instruction Tuning |
| 3 | LoRA & QLoRA Fine-tuning Explained In-Depth | Mark Hennings | [0:45–2:25](https://www.youtube.com/watch?v=t1caDsMzWBk&t=45s) | 1.7 | Kinds of fine-tuning; full fine-tuning updates every weight and needs huge GPU memory | Full Fine-Tuning; Parameter-Efficient Fine-Tuning (PEFT) |
| 4 | LoRA: Low-Rank Adaptation of Large Language Models - Explained visually + PyTorch code from scratch | Umar Jamil | [3:45–10:25](https://www.youtube.com/watch?v=PXWYUTMt-AU&t=225s) | 6.7 | Freeze W, train B (d x r) and A (r x k); parameter count d*r + r*k vs d*k; why low rank works | Low-Rank Adaptation (LoRA); LoRA parameter-efficient training |
| 5 | LoRA & QLoRA Fine-tuning Explained In-Depth | Mark Hennings | [11:00–12:40](https://www.youtube.com/watch?v=t1caDsMzWBk&t=660s) | 1.7 | Rank r and alpha: the update BA is scaled by alpha / r before it is added to W | LoRA mathematical formulation |
| 6 | What Is Quantization? How AI Models Get Smaller & Faster | IBM Technology | [1:30–6:30](https://www.youtube.com/watch?v=mmns33BsBcY&t=90s) | 5.0 | Memory of a 70B model in FP16; scale-and-round to fewer bits; FP16 / INT8 / INT4 sizes and accuracy cost | Quantization fundamentals |
| 7 | LoRA & QLoRA Fine-tuning Explained In-Depth | Mark Hennings | [7:55–9:40](https://www.youtube.com/watch?v=t1caDsMzWBk&t=475s) | 1.8 | QLoRA: 4-bit quantized base + LoRA; less memory than LoRA; LoRA on all layers matches full fine-tuning | Quantized LoRA (QLoRA); Full Fine-Tuning vs LoRA vs QLoRA |

### Hindi path — 1 clip, 25.4 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Finetuning LLM- LoRA And QLoRA Techniques- Krish Naik Hindi | Krish Naik Hindi | [1:20–26:45](https://www.youtube.com/watch?v=SrYXAd4nMvQ&t=80s) | 25.4 | Quantization (FP32 to INT8), pretrained vs domain/task fine-tuning, full fine-tuning, LoRA W + BA with rank tables, QLoRA | Quantization fundamentals; Pretraining vs Fine-Tuning; Fine-Tuning workflow and applications; Full Fine-Tuning; Parameter-Efficient Fine-Tuning (PEFT); Low-Rank Adaptation (LoRA); LoRA mathematical formulation; LoRA parameter-efficient training; Quantized LoRA (QLoRA) |

### More videos

- [[1hr Talk] Intro to Large Language Models](https://www.youtube.com/watch?v=zjkBMFhNj_g&t=854s) — Andrej Karpathy, en, 59:48, deeper. Covers: Pretraining vs Fine-Tuning; Supervised Fine-Tuning (SFT).

### Not covered by the English path

- **Fine-Tuning workflow and applications** *(uncertain)*: A typical workflow: choose a base model, prepare the dataset as prompt/response pairs, pick full fine-tuning or PEFT (LoRA/QLoRA), train while watching validation loss, evaluate, then merge the adapters and deploy. Applications include domain assistants (legal, medical, finance), a custom tone or output format, classification and company chatbots on private data. The English path's codebasics and Mark Hennings clips mention domain and brand-tone use cases but never walk through the steps.

Coverage: 11 of 12 topics (EN).

Evidence: auto-captions for every English clip; Hindi times come from the Hindi auto-captions of the Krish Naik Hindi video (word-level times 1:23 and 26:41). Umar Jamil's English track is a machine translation; the content and times match the chapters. The Hindi clip has no instruction-tuning or SFT section.

## Block 09: LLM alignment: RLHF and DPO

### English path — 6 clips, 35.5 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Reinforcement Learning with Human Feedback (RLHF), Clearly Explained!!! | StatQuest with Josh Starmer | [3:40–17:15](https://www.youtube.com/watch?v=qPN_XZcJf_s&t=220s) | 13.6 | Why a pretrained model is unaligned; SFT then RLHF; pairwise human preferences; reward model and its loss; RL with the reward model | Introduction to LLM Alignment; Human Preference Data; Chosen and Rejected Responses; Reward Modelling; Reinforcement Learning from Human Feedback (RLHF) |
| 2 | Reinforcement Learning from Human Feedback explained with math derivations and the PyTorch code. | Umar Jamil | [93:00–97:00](https://www.youtube.com/watch?v=qGyFrqc34yc&t=5580s) | 4.0 | PPO loss: the probability ratio between new and old policy, times the advantage, clipped to 1 +/- epsilon | Proximal Policy Optimization (PPO) |
| 3 | Reinforcement Learning from Human Feedback explained with math derivations and the PyTorch code. | Umar Jamil | [100:55–104:00](https://www.youtube.com/watch?v=qGyFrqc34yc&t=6055s) | 3.1 | Reward hacking ("thank you thank you"); penalise the reward by the KL divergence from a frozen reference model | KL Divergence and Reference Policy |
| 4 | Reinforcement Learning from Human Feedback: From Zero to chatGPT | Hugging Face | [41:10–42:55](https://www.youtube.com/watch?v=2MBJOuVq380&t=2470s) | 1.8 | Open problems of RLHF: poorly documented RL optimiser choices (is PPO needed?), costly reward-model queries, high labelling cost, annotator disagreement and no single ground truth for human values | Alignment limitations and challenges |
| 5 | Direct Preference Optimization (DPO) - How to fine-tune LLMs directly without reinforcement learning | Luis Serrano Academy | [3:45–11:30](https://www.youtube.com/watch?v=k2pD3k1485A&t=225s) | 7.8 | RLHF needs two networks; DPO's objective (reward minus beta x KL); Bradley-Terry turns rewards into probabilities | Direct Preference Optimization (DPO) |
| 6 | Direct Preference Optimization (DPO) - How to fine-tune LLMs directly without reinforcement learning | Luis Serrano Academy | [14:55–20:15](https://www.youtube.com/watch?v=k2pD3k1485A&t=895s) | 5.3 | From the objective to the DPO loss on winning vs losing responses with a reference model; RLHF vs DPO summary | RLHF vs DPO |

Coverage (en): 10 of 10 topics.

### Hindi path — 2 clips, 17.5 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | ChatGPT Models Kaise Train Hota Hai? Krish Naik Hindi | Krish Naik Hindi | [2:00–14:05](https://www.youtube.com/watch?v=NDEIoAIbv6A&t=120s) | 12.1 | Hindi: ChatGPT training in three stages: generative pretraining, supervised fine-tuning on request-response pairs, then RLHF where humans rank responses | Introduction to LLM Alignment; Human Preference Data |
| 2 | Fine-tuning aur RLHF kya hai? SFT, DPO \| Hindi \| GenAI #9 | Code Improve | [3:20–8:45](https://www.youtube.com/watch?v=sC_Od9gCH4c&t=200s) | 5.4 | Hindi: the three RLHF steps; reward model and its loss (worked numbers); PPO loop; reward hacking and the KL penalty; DPO on chosen/rejected pairs; RLHF vs DPO; sycophancy and over-refusal | Reinforcement Learning from Human Feedback (RLHF); Reward Modelling; Proximal Policy Optimization (PPO); KL Divergence and Reference Policy; Direct Preference Optimization (DPO); RLHF vs DPO; Chosen and Rejected Responses; Alignment limitations and challenges |

Coverage (hi): 10 of 10 topics.

### More videos

- [Proximal Policy Optimization (PPO) - How to train Large Language Models](https://www.youtube.com/watch?v=TjHH_--7l8g) — Luis Serrano Academy, en, 38:23, alternative. Covers: Proximal Policy Optimization (PPO).
- [Direct Preference Optimization (DPO) explained: Bradley-Terry model, log probabilities, math](https://www.youtube.com/watch?v=hvGa5Mba4c8&t=248s) — Umar Jamil, en, 48:46, deeper. Covers: Introduction to LLM Alignment; Direct Preference Optimization (DPO); Reward Modelling; KL Divergence and Reference Policy.

### Not covered by the English path

Every syllabus topic in this block is covered by an English clip.

Evidence: auto-captions for StatQuest, Umar Jamil (RLHF), Hugging Face and Serrano. The Umar Jamil RLHF clips sit in a 2 h 15 min lecture and assume the advantage term from its 64:30 chapter. The Hugging Face clip adds the broader limitations (labelling cost, annotator disagreement, RL design choices); the Umar Jamil reward-hacking clip remains but is credited only with the KL penalty. Stanford CS224N Lecture 10 has a stronger limitations section (62:05-68:05) but embedding is disabled, so it was not used. Hindi: both clips cut from Hindi auto-captions. Code Improve covers PPO only as the RL step that updates weights towards higher reward (no clipping), and DPO briefly; for depth use the English path.

## Block 10: Embeddings and semantic search

### English path — 7 clips, 37.4 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Text embeddings & semantic search | Hugging Face | [0:10–3:30](https://www.youtube.com/watch?v=OATCgQtNX2o&t=10s) | 3.3 | What a text embedding is, mean/CLS pooling to one sentence vector, comparing vectors, and semantic search over a corpus | Introduction to Text Embeddings; Sentence and Document Embeddings; Embedding Space and Semantic Similarity; Semantic Search |
| 2 | Cosine Similarity, Clearly Explained!!! | StatQuest with Josh Starmer | [1:45–7:45](https://www.youtube.com/watch?v=e9U0QAFbfLI&t=105s) | 6.0 | Cosine similarity from word counts: angle between vectors, values 1 / 0.71 / 0, and the formula worked out by hand | Cosine Similarity |
| 3 | Cosine vs Dot Product vs Euclidean: Which Distance Metric? | Actian for Developers | [0:40–7:15](https://www.youtube.com/watch?v=zhs1IfdWye8&t=40s) | 6.6 | Embeddings, magnitude and normalisation; cosine vs dot product (magnitude counts) vs Euclidean (L2) distance, why normalised cosine is a dot product under the hood, with demos of each | Euclidean Distance and Dot Product |
| 4 | What is a Vector Database? Powering Semantic Search & AI Applications | IBM Technology | [7:25–9:35](https://www.youtube.com/watch?v=gl1r1XV0SLw&t=445s) | 2.2 | Why exact search over millions of vectors is too slow, vector indexing with approximate nearest neighbour (ANN) search, and what a vector database does | Vector Databases; Approximate Nearest Neighbour (ANN) Search |
| 5 | Vector Search & Approximate Nearest Neighbors (ANN) / FAISS (HNSW & IVF) | Mustafa Zaki | [7:00–17:05](https://www.youtube.com/watch?v=chz74Mtd1AA&t=420s) | 10.1 | IVF step by step (cluster the space, search only the nearest centroids) and HNSW step by step (layered small-world graph, greedy search from the top layer, how the graph is built) | HNSW and IVF |
| 6 | Top 3 RAG Retrieval Strategies: Sparse, Dense, & Hybrid Explained | IBM Technology | [1:45–7:20](https://www.youtube.com/watch?v=r0Dciuq0knU&t=105s) | 5.6 | Sparse (TF-IDF, BM25) vs dense (embedding) retrieval, then hybrid search with weighted-sum and reciprocal rank fusion | Dense vs Sparse Retrieval; Hybrid Search |
| 7 | How Retrieval and Reranking works in RAG / Bi Encoder vs Cross Encoder | Techventures | [0:20–4:00](https://www.youtube.com/watch?v=aVgZE746OXw&t=20s) | 3.7 | Bi-encoder (separate embeddings, fast) vs cross-encoder (query and passage together, accurate) and why rerank after retrieval | Reranking and Cross-Encoders |

### Hindi path — 4 clips, 91.4 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Semantic Search in NLP \| Sentence Embedding & Cosine Similarity with Examples | Gate Smashers | [0:05–8:40](https://www.youtube.com/watch?v=bj_hkrXgtNE&t=5s) | 8.6 | Hindi: why word-for-word matching fails, sentence embeddings, cosine similarity worked on 2-D vectors, top-k semantic search | Introduction to Text Embeddings; Sentence and Document Embeddings; Embedding Space and Semantic Similarity; Cosine Similarity; Semantic Search |
| 2 | Vector Stores in LangChain \| Generative AI using LangChain \| Video 12 \| CampusX | CampusX | [18:30–33:40](https://www.youtube.com/watch?v=k13WK0bxQP0&t=1110s) | 15.2 | Hindi: what a vector store is (storage, similarity search, indexing, CRUD) and vector store vs vector database | Vector Databases |
| 3 | How Vector Databases Actually Work \| ANN, HNSW, IVF & Product Quantization \| FDE Full Course #10 | Coder Army | [9:15–68:15](https://www.youtube.com/watch?v=YitjkFRN20Q&t=555s) | 59.0 | Hindi: exact k-NN cost, approximate nearest neighbours and the recall trade-off, IVF clusters and probes, HNSW layered graph search, IVF vs HNSW | Approximate Nearest Neighbour (ANN) Search; HNSW and IVF |
| 4 | Hybrid Search in RAG 🔥 \| Dense Search, BM25 & RRF Explained \| Chapter 3 \| Episode 4 \| Hindi | Loop Kaka | [1:20–10:00](https://www.youtube.com/watch?v=hva5pRbVnR8&t=80s) | 8.7 | Hindi: dense (vector) search vs sparse BM25 keyword search, and hybrid search combining both | Dense vs Sparse Retrieval; Hybrid Search |

Coverage (hi): 10 of 12 topics. Missing in Hindi: Euclidean Distance and Dot Product; Reranking and Cross-Encoders.

Evidence (Hindi, 2026-12-07): boundaries come from the Hindi auto-captions (CampusX k13WK0bxQP0 also has chapters). The Coder Army ANN/IVF/HNSW clip (YitjkFRN20Q) is a 59-minute stretch of one lecture: exact k-NN cost from 9:15, ANN and recall 15:37–24:35, IVF 24:35–39:38, HNSW 39:38–67:28, and a summary of both ending 68:15. Long, but no other Hindi source teaches both index types. No Hindi clip found for Euclidean distance vs dot product or for reranking with cross-encoders (the Yash Patil reranking video is in English). New ids, verified with oEmbed: bj_hkrXgtNE (Gate Smashers), k13WK0bxQP0 (CampusX), YitjkFRN20Q (Coder Army), hva5pRbVnR8 (Loop Kaka).

### More videos

- [Vector Database Search - Hierarchical Navigable Small Worlds (HNSW) Explained](https://www.youtube.com/watch?v=77QH0Y2PYKg&t=100s) — DataMListic, en, 8:02, deeper. Covers: HNSW and IVF.

### Not covered by the English path

Every syllabus topic in this block is taught by a clip in the English path.

Coverage: 12 of 12 topics (EN)

Evidence: every clip boundary was set from auto-caption text (Mustafa Zaki captions fetched in round 2). The IBM clip now carries only vector databases and ANN; HNSW and IVF are taught step by step in the Mustafa Zaki clip. The Actian clip includes short code demos between the three metric explanations.

## Block 11: Retrieval-Augmented Generation (RAG)

### English path — 10 clips, 39.6 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | What is Retrieval-Augmented Generation (RAG)? | IBM Technology | [0:20–6:20](https://www.youtube.com/watch?v=T-D1OfcDW1M&t=20s) | 6.0 | Two LLM problems (no source, out of date), the RAG loop: retrieve from a content store, build a prompt of instruction + retrieved content + question, answer with evidence | Introduction to RAG; Limitations of LLMs and the need for RAG; RAG Architecture; Context Construction and Prompt Augmentation; Grounded Response Generation |
| 2 | RAG From Scratch: Part 1 (Overview) | LangChain | [1:20–4:30](https://www.youtube.com/watch?v=wd7TZ4w1mSw&t=80s) | 3.2 | The three RAG stages (indexing, retrieval, generation), then a code walk-through: load a document, split into 1,000-character chunks, embed into a vector store, retrieve, fill the prompt, call the LLM | RAG Implementation Workflow |
| 3 | 2-Build RAG Pipeline From Scratch-Data Ingestion to Vector DB Pipeline-Part 1 | Krish Naik | [2:20–4:10](https://www.youtube.com/watch?v=MykcjWPJ6T4&t=140s) | 1.8 | The data ingestion pipeline: reading many file types (PDF, HTML, Excel, DB), parsing them into a document structure with content and metadata, and why good parsing makes retrieval more accurate | Document Ingestion and Preprocessing |
| 4 | Chunking Strategies Explained | Redis | [1:05–7:10](https://www.youtube.com/watch?v=ZTOtxiWb2bE&t=65s) | 6.1 | What chunking is, short vs long chunks, fixed-size with overlap, sentence, recursive, specialised and semantic chunking, and how to test chunk sizes | Document Chunking Strategies; Chunk Size and Overlap |
| 5 | Text embeddings & semantic search | Hugging Face | [2:20–3:30](https://www.youtube.com/watch?v=OATCgQtNX2o&t=140s) | 1.2 | Embed every document, store them in a FAISS index, embed the question and fetch the nearest passages | Embedding Generation and Vector Indexing |
| 6 | RAG from scratch: Part 5 (Query Translation -- Multi Query) | LangChain | [0:00–2:50](https://www.youtube.com/watch?v=JChPi0CRnDY&t=0s) | 2.8 | Query translation as the first stage of advanced RAG: why poorly worded queries retrieve the wrong chunks, rewriting vs decomposing vs step-back, and multi-query fan-out | Query Processing |
| 7 | Top 3 RAG Retrieval Strategies: Sparse, Dense, & Hybrid Explained | IBM Technology | [1:45–7:20](https://www.youtube.com/watch?v=r0Dciuq0knU&t=105s) | 5.6 | Sparse, dense and hybrid retrieval with fusion (same clip as block 10) | Dense, Sparse and Hybrid Retrieval |
| 8 | How Retrieval and Reranking works in RAG / Bi Encoder vs Cross Encoder | Techventures | [0:20–4:00](https://www.youtube.com/watch?v=aVgZE746OXw&t=20s) | 3.7 | Rerank retrieved passages with a cross-encoder after fast bi-encoder retrieval (same clip as block 10) | Reranking |
| 9 | Why Classic RAG Struggles: Issues and Solutions | AppliedAI | [0:40–5:30](https://www.youtube.com/watch?v=yl3eJAoN7C0&t=40s) | 4.8 | Stage-by-stage failure points of classic RAG (segmentation, vectorisation, ambiguous questions, noisy retrieval, long context, hallucinated answers) and the advanced fixes for each: semantic chunking, query rewriting and expansion, sentence-window retrieval, reranking, prompt compression, evaluation | Advanced RAG Concepts; RAG Limitations and Failure Analysis |
| 10 | RAG Evaluation: Precision, Recall, Faithfulness, RAGAS Explained Clearly | Logical Lenses | [5:05–9:30](https://www.youtube.com/watch?v=7_LTU0LA374&t=305s) | 4.4 | Why BLEU/ROUGE are not enough for RAG; context precision (2/5), context recall (2/3), answer relevance, faithfulness and groundedness | RAG Evaluation |

### Hindi path — 8 clips, 151.8 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Retrieval Augmented Generation \| What is RAG \| How does RAG Work \| RAG Explained \| CampusX | CampusX | [3:25–10:50](https://www.youtube.com/watch?v=X0btK9X0Xnk&t=205s) | 7.4 | Hindi: LLMs store knowledge in their weights; three failures: private data, recent data (knowledge cut-off) and hallucination | Limitations of LLMs and the need for RAG |
| 2 | Retrieval Augmented Generation \| What is RAG \| How does RAG Work \| RAG Explained \| CampusX | CampusX | [31:25–36:20](https://www.youtube.com/watch?v=X0btK9X0Xnk&t=1885s) | 4.9 | Hindi: from in-context learning to RAG: send the relevant transcript as context with the question; the RAG definition | Introduction to RAG |
| 3 | Retrieval Augmented Generation \| What is RAG \| How does RAG Work \| RAG Explained \| CampusX | CampusX | [36:40–58:20](https://www.youtube.com/watch?v=X0btK9X0Xnk&t=2200s) | 21.7 | Hindi: the four RAG steps: indexing (ingest documents, chunk, embed, store), retrieval (embed the query, semantic search, top chunks), augmentation (query plus context prompt), generation; how this grounds answers | RAG Architecture; Document Ingestion and Preprocessing; Embedding Generation and Vector Indexing; Query Processing; Context Construction and Prompt Augmentation; Grounded Response Generation; RAG Implementation Workflow |
| 4 | Text Splitters in LangChain \| Generative AI using LangChain \| Video 11 \| CampusX | CampusX | [0:35–58:35](https://www.youtube.com/watch?v=SEWS9P4ODmc&t=35s) | 58.0 | Hindi: why split text; length-based splitting with chunk size and chunk overlap; text-structure (recursive), document-structure and semantic chunking | Document Chunking Strategies; Chunk Size and Overlap |
| 5 | Hybrid Search in RAG 🔥 \| Dense Search, BM25 & RRF Explained \| Chapter 3 \| Episode 4 \| Hindi | Loop Kaka | [1:20–10:00](https://www.youtube.com/watch?v=hva5pRbVnR8&t=80s) | 8.7 | Hindi: dense (vector) search vs sparse BM25 keyword search, and hybrid search combining both | Dense, Sparse and Hybrid Retrieval |
| 6 | Retrievers in LangChain \| Generative AI using LangChain \| Video 13 \| CampusX | CampusX | [22:05–47:55](https://www.youtube.com/watch?v=pJdMxwXBsk0&t=1325s) | 25.8 | Hindi: advanced retrievers: maximal marginal relevance, multi-query (query rewriting) and contextual compression | Advanced RAG Concepts |
| 7 | Advanced RAG: How Corrective RAG (CRAG) Solves Traditional RAG Problems \| CampusX | CampusX | [4:05–19:40](https://www.youtube.com/watch?v=41XDn81nR5c&t=245s) | 15.6 | Hindi: where traditional RAG fails (blind trust in irrelevant retrieved chunks gives wrong answers), a live failure demo, and how corrective RAG grades retrieval | RAG Limitations and Failure Analysis |
| 8 | How to Answer "How Do You Evaluate Your RAG App?" in GenAI Interviews \| CampusX | CampusX | [9:20–19:00](https://www.youtube.com/watch?v=4zn-gSckVTQ&t=560s) | 9.7 | Hindi: three-level RAG evaluation: retriever and generator in isolation (faithfulness, relevance), the pipeline-level RAG triad, application-level checks | RAG Evaluation |

Coverage (hi): 15 of 16 topics. Missing in Hindi: Reranking.

More videos (Hindi): CampusX "Document Loaders in LangChain" (bL92ALSZ2Cg, deeper; What is RAG 3:50, RAG components 8:30, loaders from 10:56) for document ingestion in depth.

Evidence (Hindi, 2026-12-07): the CampusX RAG lecture X0btK9X0Xnk has no chapters, so its three clips were cut from the Hindi captions: why (3:25), RAG defined (31:25), the four steps (36:40–58:20). The other CampusX videos follow chapter marks (text splitters, retrievers 22:09–47:54, CRAG), spot-checked in the captions. "Document Ingestion and Preprocessing" is taught as loading documents into memory (Drive, S3, PDF and web loaders); text cleaning is not discussed. The text-splitter clip runs 58 minutes and includes LangChain code. No Hindi reranking clip was found. New ids, verified with oEmbed: X0btK9X0Xnk, SEWS9P4ODmc, pJdMxwXBsk0, 41XDn81nR5c, 4zn-gSckVTQ, bL92ALSZ2Cg (CampusX), hva5pRbVnR8 (Loop Kaka).

### More videos

- [Understanding Precision@K and Recall@K Metrics](https://www.youtube.com/watch?v=A0K3K4fOvY8&t=45s) — TechViz - The Data Science Guy, en, 6:08, alternative. Covers: RAG Evaluation.
- [Retrieval Augmented Generation (RAG) Explained: Embedding, Sentence BERT, Vector Database (HNSW)](https://www.youtube.com/watch?v=rhZgXNdhWDY&t=615s) — Umar Jamil, en, 49:24, deeper. Covers: RAG Architecture; Embedding Generation and Vector Indexing; Query Processing.
- [Every Ranking Metric : MRR, MAP, NDCG](https://www.youtube.com/watch?v=2XegvMul_mE&t=255s) — ritvikmath, en, 21:16, deeper. Covers: RAG Evaluation.
- [Advanced RAG techniques for developers](https://www.youtube.com/watch?v=sGvXO7CVwc0&t=25s) — Google Cloud Tech, en, 8:16, alternative. Covers: Advanced RAG Concepts; Reranking; Query Processing.
- [Document Loaders in LangChain |  Generative AI using LangChain | Video 10 | CampusX](https://www.youtube.com/watch?v=bL92ALSZ2Cg) — CampusX, hi, 56:44, deeper. Covers: Document Ingestion and Preprocessing; RAG Architecture.

### Not covered by the English path

Every syllabus topic in this block is taught by a clip in the English path.

Coverage: 16 of 16 topics (EN)

Evidence: boundaries from auto-captions or the youtube-transcript-api caption track (LangChain Part 1, Krish Naik, AppliedAI, Umar Jamil). Block 11 reuses the block 10 retrieval and reranking clips and the block 12 RAG-evaluation clip so the block stands alone. Query Processing is taught by the LangChain multi-query clip (query rewriting, decomposition, step-back); the AppliedAI clip also touches question rewriting while walking through failure points. The Stanford CS25 RAG lecture was considered but its English captions are a garbled machine translation, so it was not used.

## Block 12: LLM evaluation and hallucination

### English path — 12 clips, 43.0 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | LLM evaluation methods and metrics | Evidently AI | [0:20–2:55](https://www.youtube.com/watch?v=6eOcgYP5D4Q&t=20s) | 2.6 | Manual vs automated evals, ground-truth vs open-ended methods, predictive metrics, BLEU/ROUGE-style overlap, embedding similarity | Introduction to LLM Evaluation |
| 2 | What is perplexity? | Hugging Face | [0:20–2:13](https://www.youtube.com/watch?v=NURcDHhYe98&t=20s) | 1.9 | Perplexity = exp(cross-entropy): likelihood of each token given the previous ones; lower is better | Perplexity |
| 3 | What is the BLEU metric? | Hugging Face | [0:10–4:10](https://www.youtube.com/watch?v=M05L1DhFqcw&t=10s) | 4.0 | BLEU: unigram precision (4/5), clipped (modified) precision, n-gram precisions combined by geometric mean (BLEU-4), and its weaknesses | BLEU Score |
| 4 | BLEU Score Explained | DataMListic | [3:10–5:35](https://www.youtube.com/watch?v=25kutmqou6o&t=190s) | 2.4 | BLEU's brevity penalty: why a too-short candidate gets a perfect n-gram precision, BP = e^(1 - r/c) when c <= r, and worked numbers (BP 0.51 and 0.22) | (adds to the previous clip) |
| 5 | What is the ROUGE metric? | Hugging Face | [0:10–3:10](https://www.youtube.com/watch?v=TMshhnrEXlg&t=10s) | 3.0 | ROUGE-1 recall and precision (6/6, 6/7), F1, ROUGE-2 with bigrams, ROUGE-L with the longest common subsequence | ROUGE Score |
| 6 | BERTScore: Evaluating Text Generation with BERT (Paper Summary) | TechViz - The Data Science Guy | [0:00–1:50](https://www.youtube.com/watch?v=Nq4VKXhumSY&t=0s) | 1.8 | BERTScore: contextual embeddings, token-to-token similarity matrix, greedy max-match recall/precision/F1, IDF weights | BERTScore |
| 7 | Evaluating GenAI Performance: Human Evaluation vs. Automated Metrics (ROUGE/BLEU) | Cloud Explainers | [4:05–7:00](https://www.youtube.com/watch?v=l_tk9OAULuA&t=245s) | 2.9 | What overlap metrics miss (facts, safety, logic, helpfulness, tone), then human evaluation: trained raters with a rubric, pairwise comparison, 1-5 Likert scores, and a hybrid human-plus-automatic workflow | Evaluation Dimensions; Human Evaluation |
| 8 | LLM as a Judge: Scaling AI Evaluation Strategies | IBM Technology | [0:35–5:50](https://www.youtube.com/watch?v=trfUBIDeI1Y&t=35s) | 5.2 | LLM-as-a-judge: direct assessment with a rubric vs pairwise comparison, benefits, and positional, verbosity and self-enhancement bias | LLM-as-a-Judge |
| 9 | Why Large Language Models Hallucinate | IBM Technology | [1:05–8:55](https://www.youtube.com/watch?v=cfqtFvWOfg0&t=65s) | 7.8 | What a hallucination is, its types (sentence, prompt and factual contradiction, irrelevant), causes (data, generation method, context) and mitigation (clear prompts, temperature, multi-shot) | Hallucination in LLMs; Types and Causes of Hallucination; Hallucination Mitigation Techniques |
| 10 | LLM Hallucinations Explained: Why AI Makes Things Up & How to Reduce Them | Code & Intelligence | [1:50–3:15](https://www.youtube.com/watch?v=vdhsy4G5wMk&t=110s) | 1.4 | Intrinsic hallucinations (contradict the source) vs extrinsic (add unsupported details), and factuality errors (wrong about the world) vs faithfulness errors (stray from the prompt or contradict its own reasoning) | Factuality vs Faithfulness |
| 11 | SelfcheckGPT: Black-Box Hallucination Detection in Large Language Models | AI Focus | [0:20–5:50](https://www.youtube.com/watch?v=A5NleSeJmBw&t=20s) | 5.5 | SelfCheckGPT: sample several answers to the same prompt and score each sentence by how consistent the samples are (token-probability, and NLI contradiction scores); low consistency flags a hallucination | Hallucination Detection and Measurement |
| 12 | RAG Evaluation: Precision, Recall, Faithfulness, RAGAS Explained Clearly | Logical Lenses | [5:05–9:30](https://www.youtube.com/watch?v=7_LTU0LA374&t=305s) | 4.4 | Evaluating a RAG app: context precision and recall, answer relevance, faithfulness, groundedness (same clip as block 11) | Evaluation of RAG-based LLM Applications |

### Hindi path — 9 clips, 59.1 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | LLM Eval Methods \| LLM-as-a-Judge \| Reference Based Evals Vs Reference Free Evals \| CampusX | CampusX | [0:00–2:05](https://www.youtube.com/watch?v=uQFLY8rQVYA&t=0s) | 2.1 | Hindi: three ways to run an eval: programmatic (deterministic), human and model-graded (LLM) | Introduction to LLM Evaluation |
| 2 | Why Your AI Application Needs Multiple Eval Pipelines? \| CampusX | CampusX | [19:20–27:40](https://www.youtube.com/watch?v=DcZ-XCk-O_M&t=1160s) | 8.3 | Hindi: evaluate along separate risk categories: application quality (correctness, relevance), safety (toxicity, leaks, jailbreaks) and operations (latency, cost) | Evaluation Dimensions |
| 3 | 45. BLEU Score Explained: Evaluating Machine Translation & NLP Models \| In Hindi | AI SayI | [0:20–4:10](https://www.youtube.com/watch?v=VenmMRkLQJ4&t=20s) | 3.8 | Hindi: BLEU: n-gram overlap with human references, the brevity penalty for short outputs, a 0–1 score, uses and limits | BLEU Score |
| 4 | LLM Eval Methods \| LLM-as-a-Judge \| Reference Based Evals Vs Reference Free Evals \| CampusX | CampusX | [21:15–31:00](https://www.youtube.com/watch?v=uQFLY8rQVYA&t=1275s) | 9.8 | Hindi: human evaluation: graders score answers on a rubric, agreement between graders, red teaming and A/B tests, cost as the main drawback | Human Evaluation |
| 5 | LLM Eval Methods \| LLM-as-a-Judge \| Reference Based Evals Vs Reference Free Evals \| CampusX | CampusX | [37:20–47:25](https://www.youtube.com/watch?v=uQFLY8rQVYA&t=2240s) | 10.1 | Hindi: LLM-as-a-judge worked example: rubric per question, judge marks vs human marks, mean absolute error to calibrate the judge | LLM-as-a-Judge |
| 6 | 41. What is LLM Hallucination? Causes & Mitigation Strategies (RAG, RLHF, PEFT) In Hindi | AI SayI | [0:40–4:00](https://www.youtube.com/watch?v=b46DB2b8tqs&t=40s) | 3.3 | Hindi: what hallucination is, four causes (pattern over-reliance, limited context, outdated knowledge, complex reasoning) and mitigation (RAG, prompting, fine-tuning/RLHF, fact-checking, output filtering) | Hallucination in LLMs; Types and Causes of Hallucination; Hallucination Mitigation Techniques |
| 7 | Evaluating RAG: Testing the Generator & Full Pipeline with the RAG Triad \| CampusX | CampusX | [8:05–11:35](https://www.youtube.com/watch?v=PATGn2XhmCY&t=485s) | 3.5 | Hindi: an unfaithful RAG answer that ignores its context; faithful means true to the context, not necessarily correct | Factuality vs Faithfulness |
| 8 | Evaluating RAG: Testing the Generator & Full Pipeline with the RAG Triad \| CampusX | CampusX | [15:20–23:50](https://www.youtube.com/watch?v=PATGn2XhmCY&t=920s) | 8.5 | Hindi: measuring faithfulness: split the answer into atomic claims and check each against the context with an LLM judge | Hallucination Detection and Measurement |
| 9 | How to Answer "How Do You Evaluate Your RAG App?" in GenAI Interviews \| CampusX | CampusX | [9:20–19:00](https://www.youtube.com/watch?v=4zn-gSckVTQ&t=560s) | 9.7 | Hindi: three-level RAG evaluation: retriever and generator in isolation, the pipeline-level RAG triad, application-level checks | Evaluation of RAG-based LLM Applications |

Coverage (hi): 11 of 14 topics. Missing in Hindi: Perplexity; ROUGE Score; BERTScore.

More videos (Hindi): codebasics Hindi "Hallucination - Simply Explained" (Y3K9F__Q8f4, alternative): hallucination examples, causes (pattern prediction, too little training data, ambiguous prompts) and remedies.

Evidence (Hindi, 2026-12-07): all boundaries come from the Hindi auto-captions, with chapter marks where the video has them (DcZ-XCk-O_M, PATGn2XhmCY). The BLEU clip's captions say "ग्रेविटी पेनाल्टी", a mis-transcription of brevity penalty. The hallucination clip lists causes but not the intrinsic/extrinsic types. The faithfulness clip (PATGn2XhmCY 8:05–11:35) states that a faithful answer need not be correct; this is the factuality vs faithfulness point. No Hindi clip was found for perplexity, ROUGE or BERTScore. New ids, verified with oEmbed: DcZ-XCk-O_M, PATGn2XhmCY, 4zn-gSckVTQ (CampusX), VenmMRkLQJ4 and b46DB2b8tqs (AI SayI), Y3K9F__Q8f4 (codebasics Hindi).

### More videos

- [What Is LLM HAllucination And How to Reduce It?](https://www.youtube.com/watch?v=r0q1n8BJ0QI) — Krish Naik, en, 12:00, alternative. Covers: Hallucination in LLMs; Types and Causes of Hallucination; Hallucination Mitigation Techniques.
- [LM Evaluation (Natural Language Processing at UT Austin)](https://www.youtube.com/watch?v=ImW4vJ5XZQc) — Greg Durrett, en, 3:09, alternative. Covers: Perplexity.
- [Hallucination - Simply Explained](https://www.youtube.com/watch?v=Y3K9F__Q8f4) — codebasics Hindi, hi, 9:33, alternative. Covers: Hallucination in LLMs; Types and Causes of Hallucination; Hallucination Mitigation Techniques.

### Not covered by the English path

Every syllabus topic in this block is taught by a clip in the English path.

Coverage: 14 of 14 topics (EN)

Evidence: boundaries from auto-captions or the youtube-transcript-api caption track. The DataMListic clip has no `covers` of its own: it adds BLEU's brevity penalty to the Hugging Face BLEU clip (which teaches clipped precision and the geometric mean). The Code & Intelligence clip defines faithfulness errors as straying from the prompt or the model's own reasoning; faithfulness to retrieved context is in the final Logical Lenses clip. Stanford CS224N Lecture 11 (human-evaluation section at 67:12) and Stanford CME295 Lecture 8 (factuality scoring at 53:54) teach these topics well but oEmbed returns 401 for both (embedding disabled), so they cannot play in the app and were left out.
