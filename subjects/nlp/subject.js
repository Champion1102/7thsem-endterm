// Subject manifest for Natural Language Processing (CSA01C4302).
// Same shape as subjects/compiler-design/subject.js; see subjects/AUTHORING.md.
// Topic names are the syllabus lines (sources/nlp/raw/Syllabus.pdf) with the
// duplicated lines left out (Unit 5 part C repeating part B, Unit 10 repeating
// Unit 9). A syllabus line with sub-bullets stays one topic, written either as
// "Parent: a, b, c" or as the parent alone, matching the notes headings.
// Block 01 also carries the two Unit 1 worksheet themes (L01 and L02), which
// the portal quizzes and the mid-term test heavily.
window.registerSubject({
  id: 'nlp',
  title: 'NLP',
  long: 'Natural Language Processing',
  mark: 'Aa',
  goal: 'Pass safely above 40% first, then push for more marks.',
  motto: 'Know the theory a marker accepts and every numerical type in her sample paper: Word2Vec, attention, Transformer, LoRA, DPO, cosine and RAG evaluation.',
  quizPrefix: 'nlp',
  pastPapers: 'past-papers',
  // Pen-and-paper end-semester exam, 10:00–13:00 (research/nlp/brief.md).
  examDate: '2026-12-10',
  // Blocks whose lessons/nlp-NN-<slug>/walk.json is finished: an invalid one fails the
  // build. Other blocks' walkthroughs are picked up as they arrive and skipped (with a
  // check warning) while invalid. See subjects/AUTHORING.md, "Walkthroughs".
  finalWalks: ['04'],
  // Best order for marks when starting from zero. The sample paper spreads its
  // 42 MCQs and 18 long questions almost evenly over the 12 units, so the order
  // follows the instructor's "pay attention to" list first, then dependencies.
  recommendedOrder: [
    { block: '01', film: '', why: 'The words every later block uses (token, vocabulary, n-gram, TF-IDF), plus quick numericals: regex tokens, TF-IDF, bigram probabilities and WordPiece are 4 of the 42 sample-paper MCQs, and long Q1–Q2 are this block. The A/D/E and accuracy-versus-recall ideas from the L01/L02 worksheets fill much of the mid-term.', needs: [] },
    { block: '02', film: '', why: 'On her "pay attention to" list: Word2Vec maths and cosine similarity. Parameter counts, negative-sampling updates, the king − man + woman analogy and ELMo are 4 MCQs and 2 long questions in the sample paper.', needs: ['01'] },
    { block: '04', film: '', why: 'On her list and the richest source of numericals: softmax weights, context vectors, Luong and Bahdanau scores. Worksheet Section B and Contest 2 Q5, Q6 and Q9 are all attention. First read the one block 03 topic it fixes: "Context vector and information bottleneck".', needs: ['02'] },
    { block: '05', film: '', why: 'The largest block and on her list: 5 MCQs and 3 long questions in the sample paper (decoder trace, attention memory, sinusoidal PE), worksheet Section A, and mid-term Q15–Q18.', needs: ['04'] },
    { block: '10', film: '', why: 'Cosine similarity is on her list. Short and mostly standalone: cosine, ‖a − b‖², IVF and HNSW counts, bi-encoder versus cross-encoder.', needs: ['02'] },
    { block: '11', film: '', why: 'RAG evaluation is on her list: Precision@k, Recall@k, MRR and nDCG, chunk counts with overlap, the context-window budget, and diagnosing which stage failed.', needs: ['10'] },
    { block: '12', film: '', why: 'Two long questions in the sample paper (ROUGE-1 with BLEU and BERTScore, and a hallucination pipeline) plus BLEU clipping, LLM-as-a-judge and faithful-versus-factual MCQs. Mostly theory a marker accepts as written.', needs: ['01'] },
    { block: '08', film: '', why: 'LoRA is on her list: ΔW = (α/r)·B·A, LoRA parameter counts, 16-bit versus 4-bit memory, quantization levels, and full fine-tuning versus LoRA versus QLoRA.', needs: ['05'] },
    { block: '09', film: '', why: 'DPO is on her list: the Bradley–Terry probability σ(r_c − r_r), the reward-model loss, the KL penalty β, RLHF versus DPO and reward hacking.', needs: ['08'] },
    { block: '06', film: '', why: 'Worksheet Section C (NER confusion-matrix metrics and MLM 15/80/10/10 counts), mid-term Q12–Q13, 3 MCQs and a question-answering long question.', needs: ['05'] },
    { block: '07', film: '', why: 'Perplexity, temperature, top-k and top-p numericals (4 MCQs and a long question), KV cache and decoding strategies.', needs: ['05'] },
    { block: '03', film: '', why: 'Still 3 MCQs and 2 long questions (BPTT on a linear RNN, LSTM gates) and 30 of the 94 mid-term marks. Placed late because only its last topic is needed earlier, for block 04.', needs: ['02'] },
  ],
  blocks: [
    {
      id: '01', slug: '01-preprocessing', title: 'NLP fundamentals and text preprocessing', priority: 'high',
      evidence: 'Sample paper: 4 MCQs (regex tokens, TF-IDF, bigram, WordPiece) and long Q1–Q2 (normalisation pipeline, bigram with add-one smoothing). Mid-term Q1–Q2, Q6–Q7, Q10–Q11, Q14, Q24–Q25 test the L01/L02 worksheet themes.',
      lessons: [],
      topics: [
        'Introduction to Natural Language Processing', 'Applications and challenges of NLP',
        'Text normalization and cleaning', 'Tokenization: sentence and word tokenization',
        'Subword tokenization: BPE, WordPiece and SentencePiece', 'Stemming and Lemmatization',
        'Stop-word removal', 'Bag of Words (BoW)', 'TF-IDF representation', 'N-grams',
        'Ambiguity, history and three paradigms that failed (worksheet L01)',
        'Measuring understanding: accuracy, confusion matrix, perturbations and A/D/E failures (worksheet L02)',
      ],
    },
    {
      id: '02', slug: '02-word-embeddings', title: 'Word embeddings and representation learning', priority: 'top',
      evidence: 'On the instructor\'s list (Word2Vec maths). Sample paper: 4 MCQs (parameter count, negative sampling, GloVe weighting, ELMo) and long Q3–Q4 (analogy with cosine, ELMo for "bank"). Mid-term Q3–Q5, Q8–Q9.',
      lessons: [],
      topics: [
        'Introduction to word representations', 'One-hot encoding and its limitations', 'Word embeddings',
        'Word2Vec: CBOW, Skip-gram, Context window, Negative Sampling',
        'GloVe (Global Vectors for Word Representation)', 'Word2Vec vs GloVe', 'Contextual word embeddings',
        'ELMo (Embeddings from Language Models)', 'Static vs contextual embeddings',
      ],
    },
    {
      id: '03', slug: '03-rnn-lstm', title: 'RNN, LSTM and sequence modelling', priority: 'high',
      evidence: 'Sample paper: 3 MCQs (linear RNN, gradient clipping, LSTM parameters) and long Q5–Q6 (BPTT, LSTM gates). Mid-term Q19–Q23 (30 of 94 marks); Contest 2 Q2 and Q8.',
      lessons: [],
      topics: [
        'Introduction to sequence modelling', 'Recurrent Neural Networks (RNN)', 'Forward propagation in RNN',
        'Backpropagation Through Time (BPTT)', 'Vanishing and exploding gradient problems',
        'Long Short-Term Memory (LSTM)', 'LSTM architecture and gates: Forget gate, Input gate, Cell state, Output gate',
        'RNN vs LSTM', 'Sequence-to-sequence (Encoder–Decoder) architecture', 'Context vector and information bottleneck',
      ],
    },
    {
      id: '04', slug: '04-attention', title: 'Attention mechanism', priority: 'top',
      evidence: 'On the instructor\'s list. Sample paper: 3 MCQs (context vector, Luong general score, Bahdanau parameters) and long Q7. Worksheet Section B (Q4–Q6) and Q10, Q12B; Contest 2 Q5, Q6, Q9.',
      lessons: [],
      topics: [
        'Limitations of the traditional Encoder–Decoder architecture', 'Introduction to Attention Mechanism',
        'Query, Key and Value (Q, K, V)', 'Alignment scores', 'Attention weights and Softmax',
        'Context vector calculation', 'Bahdanau (Additive) Attention', 'Luong (Multiplicative) Attention',
        'Bahdanau vs Luong Attention', 'Attention-based Encoder–Decoder architecture',
      ],
    },
    {
      id: '05', slug: '05-transformer', title: 'Transformer architecture', priority: 'top',
      evidence: 'On the instructor\'s list. Sample paper: 5 MCQs (softmax code, FFN parameters, n²d vs nd², RoPE, KV cache) and long Q8–Q10. Worksheet Section A (Q1–Q3) and Q10–Q11; mid-term Q15–Q18; Contest 2 Q1, Q4, Q7.',
      lessons: [],
      topics: [
        // Part A: Transformer fundamentals
        'Limitations of RNN-based architectures', 'Introduction to Transformers', 'Self-Attention Mechanism',
        'Scaled Dot-Product Attention', 'Positional Encoding', 'Multi-Head Attention', 'Transformer Encoder architecture',
        // Part B: Transformer encoder and decoder
        'Residual Connections', 'Layer Normalization', 'Feed-Forward Neural Network', 'Encoder Block',
        'Masked Self-Attention', 'Decoder Block', 'Cross-Attention', 'Linear Layer and Softmax',
        'Autoregressive text generation', 'Teacher Forcing',
        // Part C: Transformer limitations and improvements
        'Computational complexity of Self-Attention', 'Memory and long-sequence limitations',
        'Autoregressive generation limitations', 'Positional encoding limitations', 'Efficient Attention',
        'Sparse and Local Attention', 'Relative Positional Encoding', 'Rotary Positional Embeddings (RoPE)', 'KV Cache',
      ],
    },
    {
      id: '06', slug: '06-bert', title: 'BERT', priority: 'high',
      evidence: 'Sample paper: 3 MCQs (embedding table, NER head, MLM assertion) and long Q11 (extractive QA span). Worksheet Section C (Q7–Q9: NER metrics, MLM counts) and Q11–Q12; mid-term Q12–Q13.',
      lessons: [],
      topics: [
        'Introduction to BERT', 'Encoder-only Transformer architecture',
        'BERT input representation',
        'Special tokens: [CLS], [SEP], [MASK] and [PAD]', 'WordPiece Tokenization', 'Bidirectional Self-Attention',
        'Masked Language Modelling (MLM)', 'Next Sentence Prediction (NSP)', 'BERT pretraining', 'BERT fine-tuning',
        'Applications of BERT',
        'BERT limitations', 'BERT vs Transformer vs GPT',
      ],
    },
    {
      id: '07', slug: '07-gpt', title: 'GPT', priority: 'high',
      evidence: 'Sample paper: 4 MCQs (perplexity from loss, top-k code, temperature, in-context learning) and long Q12 (temperature and top-p).',
      lessons: [],
      topics: [
        'Introduction to GPT', 'Decoder-only Transformer architecture', 'Autoregressive Language Modelling',
        'Next-Token Prediction', 'Causal Masked Self-Attention', 'GPT input representation', 'GPT training objective',
        'Softmax and Cross-Entropy Loss', 'Perplexity',
        'Text generation strategies: Greedy Decoding, Temperature Sampling, Top-k Sampling, Top-p (Nucleus) Sampling',
        'Training vs Inference', 'KV Cache and efficient generation', 'Evolution of GPT models',
      ],
    },
    {
      id: '08', slug: '08-finetuning', title: 'GPT fine-tuning: SFT, LoRA and QLoRA', priority: 'top',
      evidence: 'On the instructor\'s list (LoRA). Sample paper: 3 MCQs (LoRA scaling, 4-bit level, instruction tuning) and long Q13 (13B model on a 24 GB GPU).',
      lessons: [],
      topics: [
        'Pretraining vs Fine-Tuning', 'Supervised Fine-Tuning (SFT)', 'Instruction Tuning', 'Full Fine-Tuning',
        'Parameter-Efficient Fine-Tuning (PEFT)', 'Low-Rank Adaptation (LoRA)', 'LoRA mathematical formulation',
        'LoRA parameter-efficient training', 'Quantization fundamentals', 'Quantized LoRA (QLoRA)',
        'Full Fine-Tuning vs LoRA vs QLoRA', 'Fine-Tuning workflow and applications',
      ],
    },
    {
      id: '09', slug: '09-alignment', title: 'LLM alignment: RLHF and DPO', priority: 'top',
      evidence: 'On the instructor\'s list (DPO). Sample paper: 3 MCQs (Bradley–Terry, KL coefficient, what DPO needs) and long Q14 (reward-model loss, RLHF stages, DPO, reward hacking).',
      lessons: [],
      topics: [
        'Introduction to LLM Alignment', 'Human Preference Data', 'Chosen and Rejected Responses', 'Reward Modelling',
        'Reinforcement Learning from Human Feedback (RLHF)', 'Proximal Policy Optimization (PPO)',
        'KL Divergence and Reference Policy', 'Direct Preference Optimization (DPO)', 'RLHF vs DPO',
        'Alignment limitations and challenges',
      ],
    },
    {
      id: '10', slug: '10-semantic-search', title: 'Embeddings and semantic search', priority: 'top',
      evidence: 'On the instructor\'s list (cosine similarity). Sample paper: 3 MCQs (‖a − b‖² from cosine, IVF count, cross-encoder) and long Q15 (bi- vs cross-encoder, HNSW/IVF, hybrid search).',
      lessons: [],
      topics: [
        'Introduction to Text Embeddings', 'Sentence and Document Embeddings', 'Embedding Space and Semantic Similarity',
        'Cosine Similarity', 'Euclidean Distance and Dot Product', 'Dense vs Sparse Retrieval', 'Semantic Search',
        'Vector Databases', 'Approximate Nearest Neighbour (ANN) Search', 'HNSW and IVF', 'Hybrid Search',
        'Reranking and Cross-Encoders',
      ],
    },
    {
      id: '11', slug: '11-rag', title: 'Retrieval-Augmented Generation (RAG)', priority: 'top',
      evidence: 'On the instructor\'s list (RAG evaluation). Sample paper: 4 MCQs (context budget, stage diagnosis, query rewriting, Precision@5/Recall@5) and long Q16 (chunk count, four failure symptoms, advanced RAG).',
      lessons: [],
      topics: [
        'Introduction to RAG', 'Limitations of LLMs and the need for RAG', 'RAG Architecture',
        'Document Ingestion and Preprocessing', 'Document Chunking Strategies', 'Chunk Size and Overlap',
        'Embedding Generation and Vector Indexing', 'Query Processing', 'Dense, Sparse and Hybrid Retrieval', 'Reranking',
        'Context Construction and Prompt Augmentation', 'Grounded Response Generation', 'RAG Implementation Workflow',
        'Advanced RAG Concepts',
        'RAG Evaluation',
        'RAG Limitations and Failure Analysis',
      ],
    },
    {
      id: '12', slug: '12-llm-evaluation', title: 'LLM evaluation and hallucination', priority: 'high',
      evidence: 'Sample paper: 3 MCQs (BLEU clipped unigram precision, LLM-as-a-judge, faithful vs factual) and long Q17–Q18 (ROUGE-1, hallucination pipeline). Evaluation metrics are on the numericals list.',
      lessons: [],
      topics: [
        'Introduction to LLM Evaluation',
        'Evaluation Dimensions',
        'Perplexity', 'BLEU Score', 'ROUGE Score', 'BERTScore', 'Human Evaluation', 'LLM-as-a-Judge',
        'Hallucination in LLMs', 'Types and Causes of Hallucination', 'Factuality vs Faithfulness',
        'Hallucination Detection and Measurement', 'Hallucination Mitigation Techniques',
        'Evaluation of RAG-based LLM Applications',
      ],
    },
  ],
});
