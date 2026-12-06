window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'nlp-02-01',
    block: '02',
    topic: 'Introduction to word representations',
    skill: 'explain',
    type: 'mcq',
    prompt: 'Assertion (A): dense word embeddings trained on unlabelled text place "doctor" closer to "nurse" than to "banana", whereas one-hot vectors make all three pairs equally far apart.<br>R1: One-hot vectors are orthogonal by construction, so they carry no information about which words are used similarly.<br>R2: By the distributional hypothesis, words in similar contexts tend to have similar meanings, and embedding training pushes such words towards similar vectors.<br>R3: The dimensions of an embedding are assigned by hand to properties such as "is a person" or "is edible".<br>Which reasons correctly explain A?',
    options: ['R1 only', 'R1, R2 and R3', 'R1 and R2 only', 'R2 and R3 only'],
    answer: 2,
    why: 'R1 explains why one-hot cannot express similarity (every pair is orthogonal and equally far). R2 is the mechanism that makes doctor and nurse close: both appear near "hospital" and "patient". R3 is false: dimensions are learned and usually not individually interpretable [mid-term Q4].',
    wrong: {
      0: 'R1 alone explains only the one-hot half. It leaves out the mechanism (R2) that produces closeness in embeddings.',
      1: 'R3 is false: nobody assigns embedding dimensions by hand; the lecture\'s Gender/Royal/Age table is only an illustration.',
      3: 'R3 is false, and this option drops R1, which explains the one-hot half of the assertion.'
    },
    source: 'Mid-term Q4'
  },
  {
    id: 'nlp-02-02',
    block: '02',
    topic: 'One-hot encoding and its limitations',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Vocabulary (7 words): The, food, is, good, bad, Pizza, Amazing. Each word is one-hot encoded. What is the shape of the one-hot representation of "The food is good", and which limitation does the different shape for "Pizza is Amazing" show?',
    options: [
      '1 × 7; one-hot vectors are dense',
      '4 × 7; sentences of different lengths give different-sized inputs, but ML algorithms need a fixed-size input',
      '7 × 4; one-hot captures word order too well',
      '4 × 4; the vocabulary is too small'
    ],
    answer: 1,
    why: 'Each of the 4 words is a 7-long one-hot row, so the sentence is 4 × 7; "Pizza is Amazing" is 3 × 7. The instructor lists "ML algorithm → fixed size input" as a disadvantage, with sparsity, no semantic meaning and OOV [WordEmbeddings pp. 1–2].',
    wrong: {
      0: '1 × 7 would be a single word (or a BoW vector). One-hot rows are sparse, not dense: six zeros and one 1.',
      2: 'The row count is the number of words (4) and the column count the vocabulary size (7), so 4 × 7, not 7 × 4.',
      3: 'The width of each one-hot row is the vocabulary size, 7, not the sentence length.'
    },
    source: 'Lecture WordEmbeddings p. 1'
  },
  {
    id: 'nlp-02-03',
    block: '02',
    topic: 'Word embeddings',
    skill: 'produce',
    type: 'input',
    prompt: 'Word vectors: king = (5, 3), man = (2, 1), woman = (1, 3). For the analogy "man : woman :: king : ?", compute v = king − man + woman. Write it as <code>(x, y)</code>.',
    accept: ['(4, 5)', '4,5', '(4,5)'],
    why: 'v = (5 − 2 + 1, 3 − 1 + 3) = (4, 5). Then compare v with each candidate by cosine similarity: queen (4, 5) gives 1.000, prince (5, 1) gives 0.766, castle (1, −2) gives −0.419, so the answer is queen. Verified by script.',
    source: 'Sample paper Section B Q3'
  },
  {
    id: 'nlp-02-04',
    block: '02',
    topic: 'Word embeddings',
    skill: 'produce',
    type: 'mcq',
    prompt: 'v = (4, 5). Candidate word vectors: queen = (4, 5), prince = (5, 1), castle = (1, −2). What is the cosine similarity of v with prince, to 3 decimals?',
    options: ['25.000', '0.766', '0.981', '−0.419'],
    answer: 1,
    why: 'cos = v·c / (‖v‖‖c‖) = (4·5 + 5·1) / (√41 · √26) = 25 / (6.403 × 5.099) = 25 / 32.65 ≈ 0.766. Verified by script.',
    wrong: {
      0: '25 is the raw dot product. Cosine divides it by both vector lengths.',
      2: '0.981 does not come from these vectors; check ‖v‖ = √41 and ‖prince‖ = √26.',
      3: '−0.419 is the cosine with castle (dot product 4 − 10 = −6), not prince.'
    },
    source: 'Sample paper Section B Q3'
  },
  {
    id: 'nlp-02-05',
    block: '02',
    topic: 'Word2Vec: CBOW, Skip-gram, Context window, Negative Sampling',
    skill: 'produce',
    type: 'mcq',
    prompt: 'Word2Vec has a vocabulary of 20,000 words and embedding size 100, with an input matrix W (V × d) and an output matrix W′ (d × V). Ignoring biases, how many trainable parameters are there?',
    options: ['2,000,000', '20,100', '4,000,000', '400,000'],
    answer: 2,
    why: 'W has 20,000 × 100 = 2,000,000 entries and W′ has 100 × 20,000 = 2,000,000. Total 2Vd = 4,000,000. Verified by script.',
    wrong: {
      0: '2,000,000 counts only one of the two matrices. Word2Vec has both an input (embedding) matrix and an output matrix.',
      1: '20,100 adds V and d instead of multiplying them.',
      3: '400,000 is off by a factor of 10; 2 × 20,000 × 100 = 4,000,000.'
    },
    source: 'Sample paper Section A Q5'
  },
  {
    id: 'nlp-02-06',
    block: '02',
    topic: 'Word2Vec: CBOW, Skip-gram, Context window, Negative Sampling',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'In skip-gram with negative sampling, each positive (centre, context) pair is trained with k = 5 negative samples. How many output word vectors are updated for this pair?',
    options: ['All V vectors of the vocabulary', '5', '6', '1'],
    answer: 2,
    why: 'The true context word (1 positive) plus the 5 sampled negatives = 6 output vectors. Only these get gradients; that is the whole point of negative sampling. (The centre word\'s input vector is also updated.)',
    wrong: {
      0: 'Updating all V output vectors is what a full softmax does. Negative sampling avoids exactly that.',
      1: '5 counts only the negatives and forgets the positive context word.',
      3: '1 counts only the positive. The negatives are also pushed away, so their vectors change too.'
    },
    source: 'Sample paper Section A Q6'
  },
  {
    id: 'nlp-02-07',
    block: '02',
    topic: 'Word2Vec: CBOW, Skip-gram, Context window, Negative Sampling',
    skill: 'produce',
    type: 'input',
    prompt: 'Sentence: "claim your free cashback today". Skip-gram with window = 2 (2 words on each side, stopping at the sentence edges). How many (centre, context) training pairs are generated?',
    accept: ['14'],
    why: 'claim: 2 (your, free); your: 3; free: 4 (claim, your, cashback, today); cashback: 3; today: 2. Total 14. Edge words have fewer neighbours, so it is less than 2 × 2 × 5 = 20 [L3 worksheet p. 12]. Verified by script.',
    source: 'adapted from Lecture L3 worksheet p. 12'
  },
  {
    id: 'nlp-02-08',
    block: '02',
    topic: 'Word2Vec: CBOW, Skip-gram, Context window, Negative Sampling',
    skill: 'explain',
    type: 'mcq',
    prompt: 'Assertion (A): on a corpus where many words are rare, skip-gram usually learns better vectors for those rare words than CBOW.<br>Reason (R): in skip-gram each occurrence of a word predicts several context words, giving several separate updates to that word\'s vector; CBOW averages the context into one input, so a rare word\'s occurrence yields fewer distinct updates.',
    options: [
      'A is true, but R is false',
      'Both A and R are true, and R is the correct explanation of A',
      'A is false, but R is true',
      'Both A and R are true, but R is not the correct explanation of A'
    ],
    answer: 1,
    why: 'Skip-gram turns each occurrence into several centre-context pairs, so even a rarely seen word gets many updates. CBOW smooths the context, which suits frequent words and is faster. R states the mechanism behind A [mid-term Q5].',
    wrong: {
      0: 'R is true: it is the standard description of how the two objectives build training examples.',
      2: 'A is true: "skip-gram is better for rare words" is the commonly quoted result.',
      3: 'R is not a side fact about speed; it is exactly why skip-gram helps rare words.'
    },
    source: 'Mid-term Q5'
  },
  {
    id: 'nlp-02-09',
    block: '02',
    topic: 'Word2Vec: CBOW, Skip-gram, Context window, Negative Sampling',
    skill: 'produce',
    type: 'mcq',
    prompt: 'CBOW, size-3 vectors: claim = [0.3, 0.4, 0.0], your = [−0.1, 0.2, 0.1], cashback = [0.4, 0.3, −0.2]. CBOW averages the three context vectors to predict the middle word "free". What is the averaged context vector (2 decimals)?',
    options: ['[0.60, 0.90, −0.10]', '[0.20, 0.30, −0.03]', '[0.20, 0.35, −0.05]', '[0.15, 0.23, −0.03]'],
    answer: 1,
    why: 'Sum = [0.6, 0.9, −0.1]; divide by 3 → [0.20, 0.30, −0.03]. Compared with free = [0.2, 0.5, −0.1], the first number matches but the second is off, so training nudges the vectors [L3 worksheet p. 11]. Verified by script.',
    wrong: {
      0: 'This is the sum. CBOW averages, so divide by the 3 context words.',
      2: '[0.20, 0.35, −0.05] is the average of all four words including "free" itself (the message vector). CBOW\'s input excludes the centre word.',
      3: 'This divides by 4 instead of 3; there are three context words.'
    },
    source: 'Lecture L3 worksheet p. 11'
  },
  {
    id: 'nlp-02-10',
    block: '02',
    topic: 'GloVe (Global Vectors for Word Representation)',
    skill: 'explain',
    type: 'mcq',
    prompt: 'Assertion (A): GloVe\'s training loss applies a weighting function to each co-occurrence count.<br>Reason (R): very frequent co-occurrences (for example with "the") should not dominate training, and very rare ones are noisy.',
    options: [
      'Both A and R are true, and R is the correct explanation of A.',
      'Both A and R are true, but R is not the correct explanation of A.',
      'A is true, but R is false.',
      'A is false, but R is true.'
    ],
    answer: 0,
    why: 'GloVe minimises Σ f(X_ij)(w_iᵀw̃_j + b_i + b̃_j − log X_ij)² with f(x) = (x/x_max)^0.75 below x_max (=100) and 1 above. The cap stops frequent pairs dominating and the small weight for small x damps noisy rare pairs: exactly R.',
    wrong: {
      1: 'R is the design reason for f, so it does explain A.',
      2: 'R is true: it is how the GloVe paper motivates the weighting function.',
      3: 'A is true: the weighting function f(X_ij) is part of the GloVe loss.'
    },
    source: 'Sample paper Section A Q7'
  },
  {
    id: 'nlp-02-11',
    block: '02',
    topic: 'GloVe (Global Vectors for Word Representation)',
    skill: 'produce',
    type: 'input',
    prompt: 'Two sentences: S1 = "I love Python", S2 = "I love Java". Build the GloVe co-occurrence matrix with a window of 1 word on each side. What is X(I, love), the number of times "love" appears within the window of "I"?',
    accept: ['2'],
    why: '"love" is next to "I" once in each sentence, so X(I, love) = 2 [Glove and ELMO p. 1]. The row of "love" is (I 2, love 0, Python 1, Java 1), total 4, so P(I | love) = X(love, I) / row total = 2/4 = 0.5. Verified by script.',
    source: 'Lecture Glove and ELMO p. 1'
  },
  {
    id: 'nlp-02-12',
    block: '02',
    topic: 'Word2Vec vs GloVe',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Which statement correctly contrasts Word2Vec and GloVe?',
    options: [
      'Word2Vec gives contextual vectors; GloVe gives static vectors',
      'Word2Vec predicts words from local context windows; GloVe fits vectors to global co-occurrence counts, and both give one static vector per word',
      'GloVe uses negative sampling; Word2Vec uses a weighting function f(X_ij)',
      'GloVe solves the OOV problem because it counts every word in the corpus'
    ],
    answer: 1,
    why: 'Word2Vec is predictive and local (skip-gram/CBOW over windows); GloVe is count-based and global (weighted least squares on log X_ij). Both are static: one vector per word type [mid-term Q3 explanation].',
    wrong: {
      0: 'Both Word2Vec and GloVe are static. Contextual vectors come from ELMo and BERT.',
      2: 'This swaps them: negative sampling is Word2Vec\'s trick; the weighting function f is GloVe\'s.',
      3: 'GloVe has a vector only for words in its training vocabulary; an unseen word still has none.'
    },
    source: 'adapted from Mid-term Q3'
  },
  {
    id: 'nlp-02-13',
    block: '02',
    topic: 'Contextual word embeddings',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'New complaint: "Please credit my account for the reversed UPI charge." For which TWO words would a contextual model produce the most meaningfully different vectors compared with a static model?',
    options: [
      '"please" and "my" — function words are hardest for static models',
      '"credit" and "charge" — both are polysemous (credit card vs add funds; fee vs battery vs accusation), and the context picks the sense',
      '"reversed" and "UPI" — rare domain words GloVe may lack',
      '"account" and "for" — prepositions are under-represented in static embeddings'
    ],
    answer: 1,
    why: 'Contextual embeddings matter most for polysemous words. A static model gives "credit" and "charge" one blended vector; a contextual model uses "account", "reversed", "UPI" to land near the right sense [Quiz 04 (2 Sep) Q1].',
    wrong: {
      0: 'Function words like "please" and "my" have stable, low-variance meanings; context changes them little.',
      2: 'Missing vocabulary is the OOV problem, a separate issue from polysemy. "reversed" and "UPI" have one dominant sense here.',
      3: '"for" has narrow contextual variation, and "account" is used in its usual banking sense.'
    },
    source: 'Quiz 04 (2 Sep) Q1'
  },
  {
    id: 'nlp-02-14',
    block: '02',
    topic: 'ELMo (Embeddings from Language Models)',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Which statement about ELMo is correct?',
    options: [
      'It gives each word a vector computed from the whole sentence using a bidirectional LSTM language model',
      'It assigns one fixed vector to each word type, like GloVe',
      'It uses a Transformer encoder trained with masked language modelling',
      'It is trained by factorising a global co-occurrence matrix'
    ],
    answer: 0,
    why: 'ELMo builds a character-based input vector, runs a 2-layer forward and a backward LSTM language model over the sentence, and mixes the layers with task-learned weights, so each occurrence gets its own vector.',
    wrong: {
      1: 'One fixed vector per type is a static embedding (Word2Vec, GloVe), which ELMo was designed to move away from.',
      2: 'A Transformer encoder with masked language modelling is BERT. ELMo uses LSTMs and ordinary next/previous-word prediction.',
      3: 'Fitting vectors to global co-occurrence counts is GloVe.'
    },
    source: 'Sample paper Section A Q8'
  },
  {
    id: 'nlp-02-15',
    block: '02',
    topic: 'ELMo (Embeddings from Language Models)',
    skill: 'explain',
    type: 'mcq',
    prompt: 'An ELMo-style model reads "bank" in "She sat on the river bank" and "He deposited money at the bank". For each sentence two vectors are read out for "bank": one from the character-based input layer and one from the top recurrent layer. Which prediction is most accurate?',
    options: [
      'The two input-layer vectors are identical, while the two top-layer vectors differ and reflect the two senses',
      'Both the input-layer and top-layer vectors differ, because the whole sentence is given before any vector is produced',
      'Both pairs are identical, because the model keeps one vector per word type',
      'The input-layer vectors differ and the top-layer vectors are identical'
    ],
    answer: 0,
    why: 'The character layer sees only the letters of "bank", so it is context-free: same vector in both sentences. Context enters through the biLSTM layers, so the top-layer vectors separate the river and money senses [mid-term Q8].',
    wrong: {
      1: 'The bottom layer is built from characters alone; only the layers above it see the neighbouring words.',
      2: 'That describes a static embedding, the opposite of what ELMo does in its recurrent layers.',
      3: 'This reverses the layers: the character layer cannot vary with context, and the recurrent layers are where sense information appears.'
    },
    source: 'Mid-term Q8'
  },
  {
    id: 'nlp-02-16',
    block: '02',
    topic: 'ELMo (Embeddings from Language Models)',
    skill: 'explain',
    type: 'mcq',
    prompt: 'A student claims: "ELMo and BERT are both bidirectional, so ELMo\'s top-layer vector for a token is computed from left and right context jointly, just as in BERT." Which correction is most accurate?',
    options: [
      'BERT sees only left context in pre-training, while ELMo sees both sides jointly through self-attention',
      'ELMo sees only left context, because its backward model is thrown away after training',
      'ELMo trains a forward and a backward language model separately and joins their states afterwards, so no layer builds joint left-right features',
      'The claim is correct: ELMo\'s single recurrent network mixes both directions in every layer'
    ],
    answer: 2,
    why: 'ELMo\'s biLM is two one-way LSTM language models with their own objectives, sharing only the input and output layers; their states are concatenated afterwards ("shallow" bidirectionality). BERT\'s masked LM lets every layer combine both sides [mid-term Q9].',
    wrong: {
      0: 'ELMo uses LSTMs, not self-attention, and BERT is the model that uses both sides jointly.',
      1: 'The backward model is kept; its states are part of every ELMo vector.',
      3: 'The directions are not mixed inside the layers; they are joined only at the end.'
    },
    source: 'Mid-term Q9'
  },
  {
    id: 'nlp-02-17',
    block: '02',
    topic: 'Static vs contextual embeddings',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'The word "charge" appears in "The bank put an extra charge on my card" (fee) and "My phone will not hold a charge" (battery). What cosine similarity do you expect between the two "charge" vectors from static GloVe, and from a contextual model?',
    options: [
      'GloVe: clearly below 1.0; contextual: exactly 1.0',
      'GloVe: exactly 1.0; contextual: clearly below 1.0',
      'Both exactly 1.0, because it is the same word',
      'Both about 0, because the senses are unrelated'
    ],
    answer: 1,
    why: 'Static GloVe looks "charge" up in a fixed table, so it is the very same vector in both sentences: cosine exactly 1.0. A contextual model builds a fresh vector per occurrence, so the fee and battery vectors point in different directions (about 0.5–0.7 in her run) [Glove and ELMO pp. 3, 8].',
    wrong: {
      0: 'This swaps the two. Only the contextual model can give different vectors for the same word.',
      2: 'A contextual model\'s vector depends on the sentence, so the same word in different sentences gets different vectors.',
      3: 'Static vectors are identical (cosine 1.0); contextual vectors still share the word\'s identity, so they are not orthogonal.'
    },
    source: 'Lecture Glove and ELMO p. 3'
  }
);
