window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'nlp-06-01', block: '06',
    topic: 'Introduction to BERT',
    skill: 'recognize', type: 'mcq',
    prompt: 'BERT reads "The bank approved my loan" and "The bank is beside the river". Which statement about the vectors it produces for "bank" is correct?',
    options: [
      'They are identical, because BERT stores one vector per word type like Word2Vec',
      'They are generally different, because each token\'s vector is computed from the whole sentence (contextual representation)',
      'They differ only because of different position embeddings',
      'BERT cannot represent "bank" because it is ambiguous'
    ],
    answer: 1,
    why: 'BERT\'s goal is a contextual representation: h_bank in the loan sentence ≠ h_bank in the river sentence [BERT PDF p. 1].',
    wrong: {
      0: 'That describes static embeddings (Word2Vec, GloVe), which BERT was built to replace.',
      2: '"bank" is at position 2 in both sentences; the difference comes from attending to different context words.',
      3: 'Ambiguous words are exactly what contextual vectors handle.'
    },
    source: 'BERT PDF p. 1'
  },
  {
    id: 'nlp-06-02', block: '06',
    topic: 'Introduction to BERT',
    skill: 'explain', type: 'mcq',
    prompt: 'A student says: "ELMo and BERT are both bidirectional, so ELMo\'s top-layer vector is built from left and right context jointly, just like BERT." Which correction is most accurate?',
    options: [
      'BERT sees only left context in pre-training, while ELMo sees both sides through self-attention',
      'ELMo sees only left context, because its backward model is thrown away',
      'ELMo trains a forward and a backward language model separately and joins their states afterwards, so no layer builds joint left-right features; BERT\'s masked LM lets every layer use both sides',
      'The claim is correct'
    ],
    answer: 2,
    why: 'ELMo\'s bidirectionality is "shallow" (two one-way LSTMs concatenated). BERT is deeply bidirectional because MLM lets every layer combine left and right context.',
    wrong: {
      0: 'Reversed: ELMo uses LSTMs, and BERT is the one that uses both sides jointly via self-attention.',
      1: 'The backward model is kept; its states are part of the ELMo vector.',
      3: 'The two directions are never mixed inside ELMo\'s layers.'
    },
    source: 'adapted from Mid-term Q9'
  },
  {
    id: 'nlp-06-03', block: '06',
    topic: 'Encoder-only Transformer architecture',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which configuration is BERT-base?',
    options: [
      '12 encoder layers, hidden size 768, 12 heads, about 110 M parameters',
      '24 encoder layers, hidden size 1024, 16 heads, about 340 M parameters',
      '6 encoder + 6 decoder layers, hidden size 512, 8 heads',
      '12 decoder layers with a causal mask, hidden size 768'
    ],
    answer: 0,
    why: 'BERT-base: L = 12, H = 768, A = 12, dₖ = 768/12 = 64, ≈ 110 M parameters. Encoder only [BERT PDF p. 6].',
    wrong: {
      1: 'That is BERT-large (dₖ = 1024/16 = 64).',
      2: 'That is the original encoder–decoder Transformer; BERT has no decoder.',
      3: 'A causal decoder stack is GPT-style, not BERT.'
    },
    source: 'BERT PDF p. 6'
  },
  {
    id: 'nlp-06-04', block: '06',
    topic: 'BERT input representation',
    skill: 'recognize', type: 'mcq',
    prompt: 'How is the input vector of each token in BERT formed?',
    options: [
      'Token embedding concatenated with a sinusoidal positional encoding',
      'Token embedding + segment embedding + position embedding (learned), all of size H, added together',
      'Token embedding only; position is learned by attention',
      'Segment embedding × position embedding'
    ],
    answer: 1,
    why: 'E = E_token + E_segment + E_position. BERT uses learned position embeddings and adds segment (sentence A/B) information [BERT PDF p. 3].',
    wrong: {
      0: 'BERT adds (not concatenates), and its positions are learned rather than sinusoidal.',
      2: 'Without position embeddings self-attention would not know word order.',
      3: 'The three embeddings are summed, not multiplied, and the token embedding is essential.'
    },
    source: 'BERT PDF p. 3'
  },
  {
    id: 'nlp-06-05', block: '06',
    topic: 'BERT input representation',
    skill: 'produce', type: 'mcq',
    prompt: 'A BERT-style model has a vocabulary of 30,000 WordPiece tokens and hidden size 768. The token-embedding table has:',
    options: ['768,000 parameters', '230,400 parameters', '2,304,000 parameters', '23,040,000 parameters'],
    answer: 3,
    why: 'One row of 768 numbers per vocabulary entry: 30,000 × 768 = 23,040,000.',
    wrong: {
      0: '768,000 = 1,000 × 768: the vocabulary size is off by a factor of 30.',
      1: '230,400 is 100 times too small (300 × 768).',
      2: '2,304,000 is 10 times too small (3,000 × 768).'
    },
    source: 'Sample Paper Section A Q20'
  },
  {
    id: 'nlp-06-06', block: '06',
    topic: 'Special tokens: [CLS], [SEP], [MASK] and [PAD]',
    skill: 'recognize', type: 'mcq',
    prompt: 'What is the primary purpose of the [CLS] token in BERT?',
    options: [
      'It separates two sentences',
      'It marks the end of a sentence',
      'Its final vector stores a summary representation of the entire input, used for classification tasks',
      'It replaces unknown words'
    ],
    answer: 2,
    why: '[CLS] is placed first; after all layers its vector summarises the input and feeds sentence-level heads (sentiment, NSP) [BERT PDF p. 3].',
    wrong: {
      0: 'That is [SEP].',
      1: '[SEP] also ends the input; [CLS] is at the start.',
      3: 'Unknown words are split into WordPiece pieces (or become [UNK]); [CLS] is unrelated.'
    },
    source: 'Quiz 10 (5 Oct) Q2'
  },
  {
    id: 'nlp-06-07', block: '06',
    topic: 'Special tokens: [CLS], [SEP], [MASK] and [PAD]',
    skill: 'recognize', type: 'mcq',
    prompt: 'Two sentences of different length are put in one batch. Which token makes them the same length, and what stops the model from attending to it?',
    options: [
      '[SEP], and the causal mask',
      '[PAD], and an attention (padding) mask that gives those positions −∞ scores',
      '[MASK], and the MLM loss',
      '[CLS], and segment embeddings'
    ],
    answer: 1,
    why: '[PAD] fills short sequences; the padding mask sets their attention scores to −∞ so they get weight 0 [BERT PDF p. 3].',
    wrong: {
      0: '[SEP] separates sentences, and BERT has no causal mask.',
      2: '[MASK] hides words for MLM; it is not used for padding.',
      3: '[CLS] is the summary token; segment embeddings mark sentence A or B.'
    },
    source: 'BERT PDF p. 3'
  },
  {
    id: 'nlp-06-08', block: '06',
    topic: 'WordPiece Tokenization',
    skill: 'recognize', type: 'mcq',
    prompt: 'A tokenizer splits "unhappiness" into <code>[un, ##happi, ##ness]</code>. This output is most consistent with:',
    options: [
      'Character-level tokenization',
      'WordPiece subword tokenization, where ## marks a continuation piece',
      'Whitespace word tokenization',
      'Sentence tokenization'
    ],
    answer: 1,
    why: 'WordPiece breaks rare words into known pieces; "##" means the piece continues the previous one inside the same word [BERT PDF p. 4].',
    wrong: {
      0: 'Character-level would give single letters: u, n, h, a, …',
      2: 'Whitespace splitting would keep "unhappiness" as one token.',
      3: 'Sentence tokenization splits a text into sentences, not words into pieces.'
    },
    source: 'Sample Paper Section A Q4'
  },
  {
    id: 'nlp-06-09', block: '06',
    topic: 'Bidirectional Self-Attention',
    skill: 'explain', type: 'mcq',
    prompt: 'Assertion (A): During MLM pre-training, BERT can use words to the right of a masked token to predict it. Reason (R): BERT\'s self-attention is bidirectional and is not restricted by a causal mask.',
    options: [
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is not the correct explanation of A',
      'A is true, but R is false',
      'A is false, but R is true'
    ],
    answer: 0,
    why: 'Because no causal mask hides later positions, the [MASK] position attends to both sides, which is exactly why right-hand words help.',
    wrong: {
      1: 'R is the direct reason A holds: the absence of a causal mask is what lets right context in.',
      2: 'R is true: BERT is an encoder with full (bidirectional) attention.',
      3: 'A is true: P(xᵢ ∣ x<ᵢ, x>ᵢ) uses both sides.'
    },
    source: 'Sample Paper Section A Q22'
  },
  {
    id: 'nlp-06-10', block: '06',
    topic: 'Masked Language Modelling (MLM)',
    skill: 'produce', type: 'mcq',
    prompt: 'BERT selects 15% of positions for prediction; of these 80% become [MASK], 10% a random token and 10% stay unchanged. For 200 ordinary tokens, what are the expected number of positions whose input differs from the original, and the number that contribute to the MLM loss?',
    options: ['27 and 27', '24 and 30', '30 and 30', '27 and 30'],
    answer: 3,
    why: 'Selected = 30 (all in the loss). [MASK] = 24, random = 3, unchanged = 3. Input differs for 24 + 3 = 27.',
    wrong: {
      0: 'The 3 unchanged positions are still predicted, so the loss has 30 positions.',
      1: '24 counts only [MASK] and forgets the 3 random replacements.',
      2: 'The 3 unchanged positions have the same input token, so only 27 differ.'
    },
    source: 'Mid-term Q12'
  },
  {
    id: 'nlp-06-11', block: '06',
    topic: 'Masked Language Modelling (MLM)',
    skill: 'explain', type: 'mcq',
    prompt: 'Why does BERT replace only 80% of the selected tokens with [MASK], using a random token for 10% and leaving 10% unchanged?',
    options: [
      'To make pre-training faster',
      '[MASK] never appears in fine-tuning or real inputs, so always masking would create a pre-train/fine-tune mismatch; mixing in random and unchanged tokens also forces a good representation of every token',
      'Because the vocabulary has too few [MASK] tokens',
      'So that only 80% of the selected tokens are predicted'
    ],
    answer: 1,
    why: 'The model never knows which visible token is corrupt, and it sometimes sees real words at target positions, reducing the mismatch [BERT PDF p. 5].',
    wrong: {
      0: 'The split does not change speed; the same positions are predicted.',
      2: '[MASK] is one vocabulary entry used as often as needed.',
      3: 'All selected tokens are predicted, including the random and unchanged ones.'
    },
    source: 'BERT PDF p. 5'
  },
  {
    id: 'nlp-06-12', block: '06',
    topic: 'Masked Language Modelling (MLM)',
    skill: 'produce', type: 'input',
    prompt: 'Standard BERT masking (15% selected; 80% [MASK], 10% random, 10% unchanged). A token is observed to be unchanged (not [MASK] and not randomly replaced). What is the probability that it is a prediction target? Give 4 decimals, e.g. <code>0.1234</code>.',
    accept: ['0.0173', '.0173', '0.017'],
    why: 'Unchanged-looking tokens: not selected 0.85 + selected-unchanged 0.15 × 0.1 = 0.015. P = 0.015 / 0.865 = 0.0173.',
    source: 'Worksheet Section D Q12(e)(i)'
  },
  {
    id: 'nlp-06-13', block: '06',
    topic: 'Next Sentence Prediction (NSP)',
    skill: 'recognize', type: 'mcq',
    prompt: 'How does BERT perform Next Sentence Prediction?',
    options: [
      'It generates sentence B word by word after sentence A',
      'It receives [CLS] A [SEP] B [SEP] and classifies the final [CLS] vector as IsNext or NotNext (50% real pairs, 50% random)',
      'It predicts the masked words in sentence B only',
      'It compares the average vectors of A and B with cosine similarity'
    ],
    answer: 1,
    why: 'h_CLS → Linear → Softmax → P(IsNext). Positive pairs are real consecutive sentences, negatives are random [BERT PDF p. 6].',
    wrong: {
      0: 'BERT does not generate text; NSP is a binary classification.',
      2: 'That is MLM, a separate objective.',
      3: 'That is a bi-encoder similarity method, not NSP.'
    },
    source: 'BERT PDF p. 6'
  },
  {
    id: 'nlp-06-14', block: '06',
    topic: 'BERT pretraining',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which statement about the original BERT pre-training is correct?',
    options: [
      'It uses labelled sentiment data and the loss is cross-entropy over two classes',
      'It is self-supervised on unlabelled text with L = L_MLM + L_NSP',
      'It uses next-token prediction with a causal mask',
      'It trains only the [CLS] vector'
    ],
    answer: 1,
    why: 'The labels (hidden words, real next sentence) come from the text itself, and the two losses are added [BERT PDF p. 6].',
    wrong: {
      0: 'Labelled task data is used in fine-tuning, not pre-training.',
      2: 'That is GPT\'s objective.',
      3: 'All parameters are trained; [CLS] is used only for the NSP loss.'
    },
    source: 'BERT PDF p. 6'
  },
  {
    id: 'nlp-06-15', block: '06',
    topic: 'BERT pretraining',
    skill: 'produce', type: 'input',
    prompt: 'At one MLM target the model gives the correct token probability 0.4. Using L = −ln p, what is the perplexity exp(L) if every target has this loss? Write the number.',
    accept: ['2.5', '2.50'],
    why: 'L = −ln 0.4 = 0.916; perplexity = e^0.916 = 1/0.4 = 2.5.',
    source: 'Worksheet Section C Q7 Part B(iii)'
  },
  {
    id: 'nlp-06-16', block: '06',
    topic: 'BERT fine-tuning',
    skill: 'produce', type: 'mcq',
    prompt: 'BERT-base (hidden 768) is fine-tuned separately for MNLI (3-way sentence-pair classification) and CoNLL NER (9 BIO tags). The pretrained pooler (768 × 768 + tanh) is kept. Only one linear layer with bias is added per task. How many newly initialised parameters for MNLI and for NER?',
    options: ['2,307 and 6,921', '2,307 and 597,513', '2,304 and 6,912', '592,899 and 6,921'],
    answer: 0,
    why: 'MNLI: pooled [CLS] → 768 × 3 + 3 = 2,307. NER: each token → 768 × 9 + 9 = 6,921. The pooler is pretrained, not new.',
    wrong: {
      1: '597,513 adds the pooler (590,592) to the NER head, but token classification does not use the pooler.',
      2: '2,304 and 6,912 forget the bias terms.',
      3: '592,899 counts the pretrained pooler as new for MNLI.'
    },
    source: 'Mid-term Q13'
  },
  {
    id: 'nlp-06-17', block: '06',
    topic: 'Applications of BERT',
    skill: 'recognize', type: 'mcq',
    prompt: 'How does a BERT model fine-tuned for Named Entity Recognition produce its output?',
    options: [
      'The final hidden state of every token is passed through a classification layer that predicts that token\'s tag',
      'A decoder generates the tags left to right with a causal mask',
      'Only the [CLS] hidden state is used to output one label for the sentence',
      'The model predicts whether sentence B follows sentence A'
    ],
    answer: 0,
    why: 'NER is token-level: zᵢ = W hᵢ + b, Pᵢ = softmax(zᵢ) for each token [BERT PDF p. 7].',
    wrong: {
      1: 'BERT has no decoder.',
      2: '[CLS] gives one label per input, which suits sentiment, not per-token tags.',
      3: 'That is NSP, a pre-training task.'
    },
    source: 'Sample Paper Section A Q21'
  },
  {
    id: 'nlp-06-18', block: '06',
    topic: 'Applications of BERT',
    skill: 'produce', type: 'input',
    prompt: 'BERT extractive QA on a 5-token passage. Start logits <code>(0.1, 2.0, 0.5, −1.0, 0.0)</code>, end logits <code>(−0.5, 0.2, 2.5, 0.1, 1.0)</code>. Score of a span = start + end, with start ≤ end. Write the best span as <code>start-end</code> (token numbers from 1), e.g. <code>1-4</code>.',
    accept: ['2-3', '2–3', '2to3'],
    why: 'The largest start is token 2 (2.0) and the largest end is token 3 (2.5); 2 ≤ 3 is allowed, so the best span is tokens 2–3 with score 4.5.',
    source: 'Sample Paper Section B Q11(b)'
  },
  {
    id: 'nlp-06-19', block: '06',
    topic: 'Applications of BERT',
    skill: 'explain', type: 'mcq',
    prompt: 'Why is per-entity F1 preferred over overall token accuracy when evaluating a legal NER model?',
    options: [
      'Token accuracy always gives lower values',
      'F1 measures training speed',
      'Most tokens are labelled O, so accuracy can be high even when important entities (such as STATUTE) are missed',
      'F1 ignores false positives'
    ],
    answer: 2,
    why: 'Predicting O almost everywhere gives high accuracy; per-entity precision, recall and F1 expose missed or wrong entities.',
    wrong: {
      0: 'Accuracy is usually higher (inflated by O tokens), not lower.',
      1: 'F1 is a quality metric, unrelated to speed.',
      3: 'F1 uses precision, which counts false positives.'
    },
    source: 'Quiz 10 (5 Oct) Q3'
  },
  {
    id: 'nlp-06-20', block: '06',
    topic: 'BERT limitations',
    skill: 'explain', type: 'mcq',
    prompt: 'A student argues BERT is strictly better than GPT because it uses more context. What is the strongest counter-argument?',
    options: [
      'GPT is always better because larger scale compensates for direction',
      'All modern models use the same attention, so direction is irrelevant',
      'Generation conditions only on past tokens; future tokens do not exist yet at inference, so BERT\'s bidirectional MLM objective mismatches generation, and GPT\'s causal objective is the right prior for it',
      'BERT\'s [CLS] vector can be decoded into a full sentence, so it is better for generation too'
    ],
    answer: 2,
    why: 'BERT assumes the whole sentence is visible; when writing text token t + 1 has not been produced yet. Task type decides: BERT for understanding, GPT for generation.',
    wrong: {
      0: 'Scale does not remove the train/inference mismatch for generation.',
      1: 'The mask (bidirectional vs causal) is exactly the architectural difference.',
      3: 'One [CLS] vector is a summary for classification, not a generator.'
    },
    source: 'Quiz 09 (28 Sep) Q1'
  },
  {
    id: 'nlp-06-21', block: '06',
    topic: 'BERT limitations',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which is NOT one of BERT\'s limitations listed in the lecture?',
    options: [
      'Mismatch: [MASK] appears in pre-training but not in downstream inputs',
      'MLM is inefficient: only about 15% of positions give a training signal',
      'Classic BERT handles only about 512 tokens',
      'BERT cannot produce contextual representations'
    ],
    answer: 3,
    why: 'Contextual representations are BERT\'s main strength. The lecture\'s limitations are the [MASK] mismatch, MLM inefficiency, not a natural generator, the 512 limit and the questioned NSP [BERT PDF pp. 8–9].',
    wrong: {
      0: 'This is Problem 1 in the lecture.',
      1: 'This is Problem 2: of 100 tokens only about 15 are prediction targets.',
      2: 'This is Problem 4, linked to quadratic attention.'
    },
    source: 'BERT PDF pp. 8–9'
  },
  {
    id: 'nlp-06-22', block: '06',
    topic: 'BERT vs Transformer vs GPT',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which row correctly matches architecture and objective?',
    options: [
      'Transformer: encoder only, MLM; BERT: decoder only, next token; GPT: encoder–decoder, translation',
      'Transformer: encoder–decoder, translation; BERT: encoder only, MLM (+ NSP); GPT: decoder only, next-token prediction',
      'Transformer: decoder only, MLM; BERT: encoder–decoder, NSP; GPT: encoder only, translation',
      'All three are encoder-only and differ only in size'
    ],
    answer: 1,
    why: 'The original Transformer is an encoder–decoder for translation; BERT keeps the encoder with bidirectional MLM; GPT keeps a causal decoder with next-token prediction [BERT PDF p. 8].',
    wrong: {
      0: 'All three labels are shuffled.',
      2: 'BERT has no decoder and GPT has no encoder.',
      3: 'GPT is decoder-only and the original Transformer has both parts.'
    },
    source: 'BERT PDF p. 8'
  }
);
