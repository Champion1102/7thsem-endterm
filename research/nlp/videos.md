# NLP end-sem: watch paths

Exam: 2026-12-10, pen and paper, theory and numericals. Syllabus: `sources/nlp/raw/Syllabus.pdf` (12 units = blocks 01–12).

App data: [`subjects/nlp/videos.json`](../../subjects/nlp/videos.json). Each block has `paths` (an ordered playlist of clips per language), `videos` (the remaining verified videos, shown collapsed as "More videos") and `gaps` (syllabus topics no English clip teaches, with a short note). `walkConcept` is left out; the lead merges it from `lessons/nlp-*/gap-map.json`.

## How the paths were built (2026-12-07)

- A path is the shortest ordered set of clips (video + start–end) that teaches each of the block's syllabus topics once, in teaching order, without intros, outros or recaps. The English path is the main one. A Hindi path is given only where CampusX, Krish Naik Hindi or Gate Smashers cover the block well.
- Clip boundaries were read from YouTube auto-captions (`yt-dlp --write-auto-subs`), and from chapters where they exist. Starts are rounded down and ends up to 5 s, at sentence boundaries. A clip's `covers` lists only the topics the caption text inside that range teaches. Topic strings are exactly those in `subjects/nlp/subject.js`.
- Hindi boundaries mostly follow CampusX chapter marks, spot-checked in the Hindi captions by keyword. They are less closely checked than the English ones.
- Every id was checked with `youtube.com/oembed`. Ids new in this pass: fLvJ8VdHLA0 (IBM), FQGxPb0Tmx4 (Gate Smashers), Akv3poqqwI4, XnGGmvpDLA0, bX2QwpjsmuA, Vs87qcdm8l0, DI2_hrAulYo, smOnJtCevoU and BjRVS2wTtcA (CampusX), BIMV3Av5CRU (Learn With Jay) and 9-Jl0dxWQs8 (3Blue1Brown).
- Captions could not be fetched (HTTP 429) for kCc8FmEb1nY, hvGa5Mba4c8, chz74Mtd1AA, rhZgXNdhWDY and 2XegvMul_mE, so those stay under More videos with their chapter lists.
- Paths are self-contained per block, so a clip can appear in two blocks (for example the retrieval and reranking clips in blocks 10 and 11, and RAG evaluation in blocks 11 and 12).

## Summary

English total: 353 min across 12 blocks. Coverage counts the block topics a path's clips teach.

| Block | English path | Hindi path | More videos | Gaps |
|---|---|---|---|---|
| 01 | 5 clips, 31.0 min, 10/12 | 7 clips, 137.7 min, 10/12 | 3 | 2 |
| 02 | 3 clips, 19.8 min, 8/9 | 3 clips, 45.9 min, 6/9 | 1 | 1 |
| 03 | 5 clips, 42.0 min, 9/10 | 5 clips, 86.4 min, 8/10 | 2 | 1 |
| 04 | 4 clips, 18.7 min, 10/10 | 2 clips, 78.3 min, 9/10 | 1 | 0 |
| 05 | 10 clips, 68.2 min, 25/26 | 11 clips, 163.8 min, 15/26 | 4 | 1 |
| 06 | 3 clips, 16.3 min, 13/13 | — | 1 | 0 |
| 07 | 6 clips, 22.0 min, 12/13 | — | 2 | 1 |
| 08 | 7 clips, 22.5 min, 11/12 | 1 clip, 25.4 min, 9/12 | 1 | 1 |
| 09 | 5 clips, 33.8 min, 10/10 | — | 2 | 0 |
| 10 | 5 clips, 20.8 min, 11/12 | — | 2 | 1 |
| 11 | 6 clips, 26.9 min, 12/16 | — | 3 | 4 |
| 12 | 8 clips, 30.8 min, 10/14 | 3 clips, 15.1 min, 3/14 | 1 | 4 |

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

### English path — 3 clips, 16.3 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | BERT Neural Network - EXPLAINED! | CodeEmporium | [2:00–9:45](https://www.youtube.com/watch?v=xI0HHN5XKDo&t=120s) | 7.8 | BERT = stacked encoders; MLM and NSP pretraining; fine-tuning; token + segment + position input | Introduction to BERT; Masked Language Modelling (MLM); Next Sentence Prediction (NSP); BERT pretraining; BERT fine-tuning; Applications of BERT; BERT input representation |
| 2 | BERT explained: Training, Inference,  BERT vs GPT/LLamA, Fine tuning, [CLS] token | Umar Jamil | [29:15–34:45](https://www.youtube.com/watch?v=90mGPxR2GgY&t=1755s) | 5.5 | BERT-base sizes, learned positions capped at 512, WordPiece, BERT vs GPT, left + right context | Encoder-only Transformer architecture; WordPiece Tokenization; BERT limitations; BERT vs Transformer vs GPT; Bidirectional Self-Attention |
| 3 | BERT explained: Training, Inference,  BERT vs GPT/LLamA, Fine tuning, [CLS] token | Umar Jamil | [42:00–45:05](https://www.youtube.com/watch?v=90mGPxR2GgY&t=2520s) | 3.1 | Packing a sentence pair: [CLS] A [SEP] B [SEP], segment embeddings, NSP head on [CLS] | Special tokens: [CLS], [SEP], [MASK] and [PAD] |

### More videos

- [Encoder-Only Transformers (like BERT) for RAG, Clearly Explained!!!](https://www.youtube.com/watch?v=GDN649X_acE) — StatQuest with Josh Starmer, en, 18:51, alternative. Covers: Introduction to BERT; Encoder-only Transformer architecture; Bidirectional Self-Attention; Applications of BERT.

### Not covered by the English path

Every syllabus topic in this block is covered by an English clip.

Coverage: 13 of 13 topics (EN).

Evidence: CodeEmporium and Umar Jamil auto-captions. The English path names [MASK], [CLS] and [SEP] but never shows [PAD]. WordPiece gets a one-sentence definition (subword pieces, ~30k vocabulary) inside clip 2, not a worked split. No CampusX or Krish Naik Hindi BERT video was found (one YouTube search), so there is no Hindi path.

## Block 07: GPT

### English path — 6 clips, 22.0 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Transformers, the tech behind LLMs | Deep Learning Chapter 5 | 3Blue1Brown | [0:00–6:35](https://www.youtube.com/watch?v=wjZofJX0v4M&t=0s) | 6.6 | What GPT stands for, predict-sample-repeat generation, data flow: tokens to vectors, attention, MLP, final distribution | Introduction to GPT; Next-Token Prediction; Autoregressive Language Modelling; GPT input representation |
| 2 | Decoder-Only Transformers, ChatGPTs specific Transformer, Clearly Explained!!! | StatQuest with Josh Starmer | [32:15–35:55](https://www.youtube.com/watch?v=bQ5BoolX9Ag&t=1935s) | 3.7 | Decoder-only vs encoder-decoder transformer; masked self-attention on prompt and output; parallel training vs step-by-step inference | Decoder-only Transformer architecture; Training vs Inference |
| 3 | Attention in transformers, step-by-step | Deep Learning Chapter 6 | 3Blue1Brown | [11:05–12:45](https://www.youtube.com/watch?v=eMlx5fFNoYc&t=665s) | 1.7 | Train on every next token at once; mask future tokens with minus infinity before softmax | Causal Masked Self-Attention; GPT training objective |
| 4 | What is perplexity? | Hugging Face | [0:05–2:10](https://www.youtube.com/watch?v=NURcDHhYe98&t=5s) | 2.1 | Likelihood, cross-entropy as the LM loss, perplexity = exp(cross-entropy) | Softmax and Cross-Entropy Loss; Perplexity |
| 5 | LLM Prompt Engineering with Random Sampling: Temperature, Top-k, Top-p | DataMListic | [0:35–5:10](https://www.youtube.com/watch?v=-BBulGM6xF0&t=35s) | 4.6 | Greedy decoding, temperature-scaled softmax, top-k, top-p (nucleus) with a worked example | Text generation strategies: Greedy Decoding, Temperature Sampling, Top-k Sampling, Top-p (Nucleus) Sampling |
| 6 | The KV Cache: Memory Usage in Transformers | Efficient NLP | [2:35–6:00](https://www.youtube.com/watch?v=80bIUggRJf4&t=155s) | 3.4 | Why decoding recomputes K and V; caching them so each new token costs constant work | KV Cache and efficient generation |

### More videos

- [Large Language Models explained briefly](https://www.youtube.com/watch?v=LPZh9BOjkQs) — 3Blue1Brown, en, 7:58, alternative. Covers: Introduction to GPT; Next-Token Prediction; GPT training objective.
- [Let's build GPT: from scratch, in code, spelled out.](https://www.youtube.com/watch?v=kCc8FmEb1nY&t=1331s) — Andrej Karpathy, en, 116:20, deeper. Covers: GPT training objective; Softmax and Cross-Entropy Loss; Causal Masked Self-Attention; Training vs Inference.

### Not covered by the English path

- **Evolution of GPT models**: GPT-1 (2018, 117M parameters) showed generative pretraining plus fine-tuning works. GPT-2 (2019, 1.5B) showed zero-shot task ability from scale. GPT-3 (2020, 175B) introduced few-shot in-context learning. InstructGPT/ChatGPT (2022) added SFT and RLHF to follow instructions, and GPT-4 (2023) added multimodal input and stronger reasoning.

Coverage: 12 of 13 topics (EN).

Evidence: auto-captions for every clip (3Blue1Brown, StatQuest, Hugging Face, DataMListic, Efficient NLP). Clip 1 shows tokens becoming vectors but not position embeddings; positions are covered in block 05. Karpathy's captions could not be downloaded (HTTP 429), so his video stays a deeper extra with its existing chapters. No Hindi path: the block has no CampusX or Krish Naik Hindi video.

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

### English path — 5 clips, 33.8 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Reinforcement Learning with Human Feedback (RLHF), Clearly Explained!!! | StatQuest with Josh Starmer | [3:40–17:15](https://www.youtube.com/watch?v=qPN_XZcJf_s&t=220s) | 13.6 | Why a pretrained model is unaligned; SFT then RLHF; pairwise human preferences; reward model and its loss; RL with the reward model | Introduction to LLM Alignment; Human Preference Data; Chosen and Rejected Responses; Reward Modelling; Reinforcement Learning from Human Feedback (RLHF) |
| 2 | Reinforcement Learning from Human Feedback explained with math derivations and the PyTorch code. | Umar Jamil | [93:00–97:00](https://www.youtube.com/watch?v=qGyFrqc34yc&t=5580s) | 4.0 | PPO loss: the probability ratio between new and old policy, times the advantage, clipped to 1 +/- epsilon | Proximal Policy Optimization (PPO) |
| 3 | Reinforcement Learning from Human Feedback explained with math derivations and the PyTorch code. | Umar Jamil | [100:55–104:00](https://www.youtube.com/watch?v=qGyFrqc34yc&t=6055s) | 3.1 | Reward hacking ("thank you thank you"); penalise the reward by the KL divergence from a frozen reference model | Alignment limitations and challenges; KL Divergence and Reference Policy |
| 4 | Direct Preference Optimization (DPO) - How to fine-tune LLMs directly without reinforcement learning | Luis Serrano Academy | [3:45–11:30](https://www.youtube.com/watch?v=k2pD3k1485A&t=225s) | 7.8 | RLHF needs two networks; DPO's objective (reward minus beta x KL); Bradley-Terry turns rewards into probabilities | Direct Preference Optimization (DPO) |
| 5 | Direct Preference Optimization (DPO) - How to fine-tune LLMs directly without reinforcement learning | Luis Serrano Academy | [14:55–20:15](https://www.youtube.com/watch?v=k2pD3k1485A&t=895s) | 5.3 | From the objective to the DPO loss on winning vs losing responses with a reference model; RLHF vs DPO summary | RLHF vs DPO |

### More videos

- [Proximal Policy Optimization (PPO) - How to train Large Language Models](https://www.youtube.com/watch?v=TjHH_--7l8g) — Luis Serrano Academy, en, 38:23, alternative. Covers: Proximal Policy Optimization (PPO).
- [Direct Preference Optimization (DPO) explained: Bradley-Terry model, log probabilities, math](https://www.youtube.com/watch?v=hvGa5Mba4c8&t=248s) — Umar Jamil, en, 48:46, deeper. Covers: Introduction to LLM Alignment; Direct Preference Optimization (DPO); Reward Modelling; KL Divergence and Reference Policy.

### Not covered by the English path

Every syllabus topic in this block is covered by an English clip.

Coverage: 10 of 10 topics (EN).

Evidence: auto-captions for StatQuest, Umar Jamil (RLHF) and Serrano (DPO). The Umar Jamil RLHF clips sit in a 2 h 15 min lecture; they assume the advantage term from earlier chapters (64:30 Advantage function) if the learner wants it. The Umar Jamil DPO video had no downloadable captions (HTTP 429); it stays a deeper extra. No Hindi path: no CampusX or Krish Naik Hindi alignment video is in the verified list.

## Block 10: Embeddings and semantic search

### English path — 5 clips, 20.8 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Text embeddings & semantic search | Hugging Face | [0:10–3:30](https://www.youtube.com/watch?v=OATCgQtNX2o&t=10s) | 3.3 | What a text embedding is, mean/CLS pooling to one sentence vector, comparing vectors, and semantic search over a corpus | Introduction to Text Embeddings; Sentence and Document Embeddings; Embedding Space and Semantic Similarity; Semantic Search |
| 2 | Cosine Similarity, Clearly Explained!!! | StatQuest with Josh Starmer | [1:45–7:45](https://www.youtube.com/watch?v=e9U0QAFbfLI&t=105s) | 6.0 | Cosine similarity from word counts: angle between vectors, values 1 / 0.71 / 0, and the formula worked out by hand | Cosine Similarity |
| 3 | What is a Vector Database? Powering Semantic Search & AI Applications | IBM Technology | [7:25–9:35](https://www.youtube.com/watch?v=gl1r1XV0SLw&t=445s) | 2.2 | Why exact search is too slow: vector indexing with ANN, HNSW graphs and IVF clusters, and what a vector database does | Vector Databases; Approximate Nearest Neighbour (ANN) Search; HNSW and IVF |
| 4 | Top 3 RAG Retrieval Strategies: Sparse, Dense, & Hybrid Explained | IBM Technology | [1:45–7:20](https://www.youtube.com/watch?v=r0Dciuq0knU&t=105s) | 5.6 | Sparse (TF-IDF, BM25) vs dense (embedding) retrieval, then hybrid search with weighted-sum and reciprocal rank fusion | Dense vs Sparse Retrieval; Hybrid Search |
| 5 | How Retrieval and Reranking works in RAG / Bi Encoder vs Cross Encoder | Techventures | [0:20–4:00](https://www.youtube.com/watch?v=aVgZE746OXw&t=20s) | 3.7 | Bi-encoder (separate embeddings, fast) vs cross-encoder (query and passage together, accurate) and why rerank after retrieval | Reranking and Cross-Encoders |

### More videos

- [Vector Database Search - Hierarchical Navigable Small Worlds (HNSW) Explained](https://www.youtube.com/watch?v=77QH0Y2PYKg&t=100s) — DataMListic, en, 8:02, deeper. Covers: Approximate Nearest Neighbour (ANN) Search; HNSW and IVF.
- [Vector Search & Approximate Nearest Neighbors (ANN) / FAISS (HNSW & IVF)](https://www.youtube.com/watch?v=chz74Mtd1AA&t=300s) — Mustafa Zaki, en, 18:36, deeper. Covers: Approximate Nearest Neighbour (ANN) Search; HNSW and IVF.

### Not covered by the English path

- **Euclidean Distance and Dot Product**: Euclidean distance d(a,b) = sqrt(sum (a_i - b_i)^2) is straight-line distance: smaller means more similar. The dot product a.b = sum a_i*b_i grows with both direction and vector length. Cosine similarity = a.b / (|a||b|), so for unit-length vectors the dot product equals cosine similarity, and ||a - b||^2 = 2 - 2cos(a,b), which ranks results the same way.

Coverage: 11 of 12 topics (EN)

Evidence: every clip boundary was set from the auto-caption text; the IBM vector-database clip mentions HNSW and IVF in one sentence each, so the DataMListic HNSW video (captions read) and the Mustafa Zaki FAISS video (chapters only; captions rate-limited) are listed for depth. No Hindi path: no CampusX or Krish Naik Hindi video on this block was in the verified set.

## Block 11: Retrieval-Augmented Generation (RAG)

### English path — 6 clips, 26.9 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | What is Retrieval-Augmented Generation (RAG)? | IBM Technology | [0:20–6:20](https://www.youtube.com/watch?v=T-D1OfcDW1M&t=20s) | 6.0 | Two LLM problems (no source, out of date), the RAG loop: retrieve from a content store, build a prompt of instruction + retrieved content + question, answer with evidence | Introduction to RAG; Limitations of LLMs and the need for RAG; RAG Architecture; Context Construction and Prompt Augmentation; Grounded Response Generation |
| 2 | Chunking Strategies Explained | Redis | [1:05–7:10](https://www.youtube.com/watch?v=ZTOtxiWb2bE&t=65s) | 6.1 | What chunking is, short vs long chunks, fixed-size with overlap, sentence, recursive, specialised and semantic chunking, and how to test chunk sizes | Document Chunking Strategies; Chunk Size and Overlap |
| 3 | Text embeddings & semantic search | Hugging Face | [2:20–3:30](https://www.youtube.com/watch?v=OATCgQtNX2o&t=140s) | 1.2 | Embed every document, store them in a FAISS index, embed the question and fetch the nearest passages | Embedding Generation and Vector Indexing; Query Processing |
| 4 | Top 3 RAG Retrieval Strategies: Sparse, Dense, & Hybrid Explained | IBM Technology | [1:45–7:20](https://www.youtube.com/watch?v=r0Dciuq0knU&t=105s) | 5.6 | Sparse, dense and hybrid retrieval with fusion (same clip as block 10) | Dense, Sparse and Hybrid Retrieval |
| 5 | How Retrieval and Reranking works in RAG / Bi Encoder vs Cross Encoder | Techventures | [0:20–4:00](https://www.youtube.com/watch?v=aVgZE746OXw&t=20s) | 3.7 | Rerank retrieved passages with a cross-encoder after fast bi-encoder retrieval (same clip as block 10) | Reranking |
| 6 | RAG Evaluation: Precision, Recall, Faithfulness, RAGAS Explained Clearly | Logical Lenses | [5:05–9:30](https://www.youtube.com/watch?v=7_LTU0LA374&t=305s) | 4.4 | Why BLEU/ROUGE are not enough for RAG; context precision (2/5), context recall (2/3), answer relevance, faithfulness and groundedness | RAG Evaluation |

### More videos

- [Understanding Precision@K and Recall@K Metrics](https://www.youtube.com/watch?v=A0K3K4fOvY8&t=45s) — TechViz - The Data Science Guy, en, 6:08, alternative. Covers: RAG Evaluation.
- [Retrieval Augmented Generation (RAG) Explained: Embedding, Sentence BERT, Vector Database (HNSW)](https://www.youtube.com/watch?v=rhZgXNdhWDY&t=615s) — Umar Jamil, en, 49:24, deeper. Covers: RAG Architecture; Embedding Generation and Vector Indexing; Query Processing.
- [Every Ranking Metric : MRR, MAP, NDCG](https://www.youtube.com/watch?v=2XegvMul_mE&t=255s) — ritvikmath, en, 21:16, deeper. Covers: RAG Evaluation.

### Not covered by the English path

- **Document Ingestion and Preprocessing**: Ingestion loads source documents (PDF, HTML, docs), extracts clean text, removes boilerplate such as headers and navigation, and attaches metadata (source, date, section). Good preprocessing matters because the retriever can only find what was extracted cleanly.
- **RAG Implementation Workflow**: Offline: load documents, chunk, embed each chunk, store vectors in an index. Online: embed the query, retrieve top-k chunks, optionally rerank, build the augmented prompt, generate the answer and return it with citations. The path's clips show each stage separately; this is the order to write them in an answer.
- **Advanced RAG Concepts**: Advanced RAG improves each stage: query rewriting or expansion (HyDE, multi-query), hybrid retrieval plus reranking, parent-child or hierarchical chunks, iterative or multi-hop retrieval, and agentic RAG that decides when to retrieve. GraphRAG retrieves over a knowledge graph.
- **RAG Limitations and Failure Analysis**: RAG fails if retrieval misses the relevant chunk (low recall), if bad chunking splits the answer, or if the model ignores or contradicts the context (unfaithful answers). Too many irrelevant chunks add noise ('lost in the middle'). Diagnose by checking retrieval metrics (P@k, R@k, MRR) separately from generation metrics (faithfulness, answer relevance). The IBM clip mentions only one case: a weak retriever makes the model say 'I don't know' to an answerable question.

Coverage: 12 of 16 topics (EN)

Evidence: boundaries from auto-captions. Block 11 reuses the block 10 retrieval and reranking clips and the block 12 RAG-evaluation clip so the block stands alone. The Hugging Face 70-second clip covers embedding and indexing the corpus and embedding the query (no query rewriting). Umar Jamil's RAG video is listed by its YouTube chapters only (captions rate-limited). No Hindi path (Krish Naik Hindi RAG videos not checked).

## Block 12: LLM evaluation and hallucination

### English path — 8 clips, 30.8 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | LLM evaluation methods and metrics | Evidently AI | [0:20–2:55](https://www.youtube.com/watch?v=6eOcgYP5D4Q&t=20s) | 2.6 | Manual vs automated evals, ground-truth vs open-ended methods, predictive metrics, BLEU/ROUGE-style overlap, embedding similarity | Introduction to LLM Evaluation |
| 2 | What is perplexity? | Hugging Face | [0:20–2:13](https://www.youtube.com/watch?v=NURcDHhYe98&t=20s) | 1.9 | Perplexity = exp(cross-entropy): likelihood of each token given the previous ones; lower is better | Perplexity |
| 3 | What is the BLEU metric? | Hugging Face | [0:10–4:10](https://www.youtube.com/watch?v=M05L1DhFqcw&t=10s) | 4.0 | BLEU: unigram precision (4/5), clipped (modified) precision, n-gram precisions combined by geometric mean (BLEU-4), and its weaknesses | BLEU Score |
| 4 | What is the ROUGE metric? | Hugging Face | [0:10–3:10](https://www.youtube.com/watch?v=TMshhnrEXlg&t=10s) | 3.0 | ROUGE-1 recall and precision (6/6, 6/7), F1, ROUGE-2 with bigrams, ROUGE-L with the longest common subsequence | ROUGE Score |
| 5 | BERTScore: Evaluating Text Generation with BERT (Paper Summary) | TechViz - The Data Science Guy | [0:00–1:50](https://www.youtube.com/watch?v=Nq4VKXhumSY&t=0s) | 1.8 | BERTScore: contextual embeddings, token-to-token similarity matrix, greedy max-match recall/precision/F1, IDF weights | BERTScore |
| 6 | LLM as a Judge: Scaling AI Evaluation Strategies | IBM Technology | [0:35–5:50](https://www.youtube.com/watch?v=trfUBIDeI1Y&t=35s) | 5.2 | LLM-as-a-judge: direct assessment with a rubric vs pairwise comparison, benefits, and positional, verbosity and self-enhancement bias | LLM-as-a-Judge |
| 7 | Why Large Language Models Hallucinate | IBM Technology | [1:05–8:55](https://www.youtube.com/watch?v=cfqtFvWOfg0&t=65s) | 7.8 | What a hallucination is, its types (sentence, prompt and factual contradiction, irrelevant), causes (data, generation method, context) and mitigation (clear prompts, temperature, multi-shot) | Hallucination in LLMs; Types and Causes of Hallucination; Hallucination Mitigation Techniques |
| 8 | RAG Evaluation: Precision, Recall, Faithfulness, RAGAS Explained Clearly | Logical Lenses | [5:05–9:30](https://www.youtube.com/watch?v=7_LTU0LA374&t=305s) | 4.4 | Evaluating a RAG app: context precision and recall, answer relevance, faithfulness, groundedness (same clip as block 11) | Evaluation of RAG-based LLM Applications |

### Hindi path — 3 clips, 15.1 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | LLM Eval Methods / LLM-as-a-Judge / Reference Based Evals Vs Reference Free Evals / CampusX | CampusX | [0:00–2:05](https://www.youtube.com/watch?v=uQFLY8rQVYA&t=0s) | 2.1 | Three ways to run an eval: programmatic (deterministic), human, and model-graded (LLM) | Introduction to LLM Evaluation |
| 2 | LLM Eval Methods / LLM-as-a-Judge / Reference Based Evals Vs Reference Free Evals / CampusX | CampusX | [28:05–31:00](https://www.youtube.com/watch?v=uQFLY8rQVYA&t=1685s) | 2.9 | Human evaluation: reliable judgement but costly, so it does not scale; why LLM-graded evals sit in between | Human Evaluation |
| 3 | LLM Eval Methods / LLM-as-a-Judge / Reference Based Evals Vs Reference Free Evals / CampusX | CampusX | [37:20–47:25](https://www.youtube.com/watch?v=uQFLY8rQVYA&t=2240s) | 10.1 | LLM-as-a-judge worked example: rubric per question, judge marks vs human marks, mean absolute error to calibrate the judge | LLM-as-a-Judge |

### More videos

- [What Is LLM HAllucination And How to Reduce It?](https://www.youtube.com/watch?v=r0q1n8BJ0QI) — Krish Naik, en, 12:00, alternative. Covers: Hallucination in LLMs; Types and Causes of Hallucination; Hallucination Mitigation Techniques.

### Not covered by the English path

- **Evaluation Dimensions**: LLM outputs are judged on several separate dimensions rather than one score. Correctness: is it factually right? Relevance: does it answer the question asked? Completeness: does it cover all parts? Faithfulness: is it supported by the given context? Coherence: is it logical and well organised? Safety: does it avoid harmful, biased or toxic content?
- **Human Evaluation**: People (ideally domain experts) rate outputs with a rubric, on a Likert scale or by pairwise preference. It is the most reliable judge of fluency, helpfulness and subtle errors, and is used to check automatic metrics. It is slow and costly, raters disagree (report inter-annotator agreement such as Cohen's kappa), so it does not scale to every output.
- **Factuality vs Faithfulness**: Factuality means the output agrees with real-world truth. Faithfulness means it agrees with the provided source or context. An answer can be faithful but not factual (the source was wrong), or factual but unfaithful (true, but not stated in the given documents). RAG evaluation mainly measures faithfulness.
- **Hallucination Detection and Measurement**: Hallucinations are detected by checking claims against a source: split the answer into atomic claims and verify each against the context or a knowledge base (NLI models, QA-based checks, LLM-as-judge). Self-consistency checks (SelfCheckGPT) sample several answers and flag claims that disagree. Faithfulness score = supported claims / total claims.

Coverage: 10 of 14 topics (EN)

Evidence: boundaries from auto-captions (Hindi captions for the CampusX lecture). The Hindi path is partial: it covers evaluation methods, human evaluation and LLM-as-a-judge only. BLEU's brevity penalty is not explained in the BLEU clip.
