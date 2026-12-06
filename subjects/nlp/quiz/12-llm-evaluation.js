window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'nlp-12-01', block: '12', topic: 'Introduction to LLM Evaluation', skill: 'explain', type: 'mcq',
    prompt: 'Assertion (A): A classifier for a rare kind of abusive post (a tiny fraction of all posts) has very high accuracy, so its recall on the rare class must also be high, and accuracy alone is enough to detect a model that ignores the rare class.<br>Reason (R): Accuracy weights every example equally, so the abundant class dominates it, whereas rare-class recall depends only on the rare-class row of the confusion matrix (TP and FN).',
    options: [
      'Both A and R are true, but R is not the correct explanation of A',
      'A is false, but R is true',
      'Both A and R are true, and R is the correct explanation of A',
      'A is true, but R is false'
    ],
    answer: 1,
    why: 'A model that always predicts the common class has very high accuracy and zero rare-class recall, so A is false. R is true, and it is exactly why A fails.',
    wrong: {
      0: 'A is false: on 10 abusive posts in 1,000, always saying “not abusive” scores 99% accuracy with recall 0.',
      2: 'R does not support A; it explains why A is wrong. A pair cannot be “both true” when A is false.',
      3: 'R is a correct description of accuracy and recall; A is the false statement.'
    },
    source: 'Mid-Term (14 Oct) Q25'
  },
  {
    id: 'nlp-12-02', block: '12', topic: 'Introduction to LLM Evaluation', skill: 'produce', type: 'input',
    prompt: 'NER confusion matrix (rows = actual, columns = predicted; order PER, ORG, LOC):<pre>PER: 86  6  8\nORG: 10 64 16\nLOC:  7 13 40</pre>Compute the recall of LOC to 3 decimals.',
    accept: ['0.667', '.667', '0.67', '2/3'],
    why: 'Recall uses the actual (row) total: LOC row = 7 + 13 + 40 = 60, so recall = 40/60 = 0.667. (Precision would use the column: 40/64 = 0.625.)',
    source: 'Worksheet Q7 Part A'
  },
  {
    id: 'nlp-12-03', block: '12', topic: 'Evaluation Dimensions', skill: 'recognize', type: 'mcq',
    prompt: 'What is perturbation testing in NLP?',
    options: [
      'Retraining a model on a larger dataset to improve accuracy',
      'Changing one word or phrase in an input to check whether the model’s output changes as expected',
      'Measuring how long a model takes to respond to each query',
      'Adding noise to the training labels to prevent overfitting'
    ],
    answer: 1,
    why: 'Perturbation testing alters one element (add “not”, swap a synonym, add a typo) to probe robustness and real understanding.',
    wrong: {
      0: 'Retraining is a way to improve a model, not a test of it.',
      2: 'Response time measures efficiency, a different evaluation dimension.',
      3: 'Label noise is a training technique, not an evaluation of input changes.'
    },
    source: 'Quiz 01 (24 Aug) Q1'
  },
  {
    id: 'nlp-12-04', block: '12', topic: 'Perplexity', skill: 'produce', type: 'mcq',
    prompt: 'A language model has an average cross-entropy loss of 0.693 nats per token on a test set. Its perplexity is approximately:',
    options: ['0.693', '4', '1.386', '2'],
    answer: 3,
    why: 'Perplexity = e^(average loss) = e^0.693 = e^(ln 2) = 2: the model is as uncertain as a fair choice between 2 tokens.',
    wrong: {
      0: '0.693 is the loss itself; perplexity exponentiates it.',
      1: '4 = e^1.386, which would need double the loss.',
      2: '1.386 is 2 × 0.693, a doubled loss, not an exponential.'
    },
    source: 'Sample Paper Section A Q23'
  },
  {
    id: 'nlp-12-05', block: '12', topic: 'Perplexity', skill: 'produce', type: 'input',
    prompt: 'A model has average cross-entropy loss 1.2 nats. Compute its perplexity to 2 decimals.',
    accept: ['3.32', '3.320'],
    why: 'PPL = e^1.2 ≈ 3.32 (the instructor’s answer key).',
    source: 'LLM Notes p. 21, Part B Q5'
  },
  {
    id: 'nlp-12-06', block: '12', topic: 'BLEU Score', skill: 'produce', type: 'mcq',
    prompt: 'BLEU’s modified unigram precision for the candidate “the the the cat” and the reference “the cat sat” is:',
    options: ['0.25', '0.75', '0.5', '1.0'],
    answer: 2,
    why: 'Candidate has 4 unigrams. “the” appears once in the reference, so its count is clipped from 3 to 1; “cat” matches 1. (1 + 1)/4 = 0.5.',
    wrong: {
      0: '0.25 counts only “cat”. The first “the” also matches, up to the reference count of 1.',
      1: '0.75 lets two copies of “the” count. The reference contains “the” only once, so at most one copy counts.',
      3: '1.0 is the unclipped precision (every candidate word is in the reference). Clipping exists to stop that.'
    },
    source: 'Sample Paper Section A Q40'
  },
  {
    id: 'nlp-12-07', block: '12', topic: 'BLEU Score', skill: 'produce', type: 'mcq',
    prompt: 'Reference: “the cat sat on the mat” (6 words). Candidate: “the cat sat” (3 words). Both p₁ and p₂ are 1. With BP = exp(1 − r/c) when c ≤ r, what is BLEU-2?',
    options: ['1.000', '0.368', '0.500', '0.607'],
    answer: 1,
    why: 'BP = exp(1 − 6/3) = e^(−1) = 0.368; the geometric mean of p₁ and p₂ is 1; BLEU-2 = 0.368. The brevity penalty stops short outputs from scoring perfectly.',
    wrong: {
      0: 'Precision alone is 1, but the candidate is half the reference length, so the brevity penalty applies.',
      2: '0.5 is c/r. The penalty is exponential: exp(1 − r/c).',
      3: '0.607 = exp(−0.5) uses 1 − c/r; the formula is 1 − r/c = 1 − 2 = −1.'
    },
    source: 'new'
  },
  {
    id: 'nlp-12-08', block: '12', topic: 'ROUGE Score', skill: 'produce', type: 'mcq',
    prompt: 'Candidate summary: “the cat is on the mat today”. Reference: “the cat sat on the mat”. What are ROUGE-1 precision, recall and F1?',
    options: [
      'P = 0.833, R = 0.714, F1 = 0.769',
      'P = 0.714, R = 0.833, F1 = 0.769',
      'P = 0.500, R = 0.600, F1 = 0.545',
      'P = 0.714, R = 0.833, F1 = 0.774'
    ],
    answer: 1,
    why: 'Clipped overlap = the ×2, cat, on, mat = 5. P = 5/7 (candidate length) = 0.714; R = 5/6 (reference length) = 0.833; F1 = 2PR/(P + R) = 0.769.',
    wrong: {
      0: 'This swaps P and R. Recall divides by the reference (6 words); precision by the candidate (7 words).',
      2: 'These are the ROUGE-2 (bigram) values: 3 of 6 candidate bigrams, 3 of 5 reference bigrams.',
      3: '0.774 is the plain average (0.714 + 0.833)/2. F1 is the harmonic mean, 0.769.'
    },
    source: 'Sample Paper Section B Q17(a)'
  },
  {
    id: 'nlp-12-09', block: '12', topic: 'ROUGE Score', skill: 'recognize', type: 'mcq',
    prompt: 'Reference “police killed the gunman”. Candidates A “police kill the gunman” and B “the gunman kill police” both have ROUGE-1 = 0.75. Which metric separates them, and how?',
    options: [
      'ROUGE-L: A has LCS 3 (0.75), B has LCS 2 (0.50), because ROUGE-L needs words in the same order',
      'ROUGE-1 with stemming: B scores higher',
      'BLEU-1: A scores 1.0 and B scores 0',
      'Perplexity: B has higher perplexity'
    ],
    answer: 0,
    why: 'LCS of A with the reference is “police … the gunman” (3 words); for B it is only “the gunman” (2). ROUGE-L uses the longest in-order common subsequence, so word-order scrambling is penalised.',
    wrong: {
      1: 'Stemming makes “kill” match “killed” for both candidates equally; it does not look at order.',
      2: 'BLEU-1 counts unigrams regardless of order, so A and B get the same unigram precision.',
      3: 'Perplexity is a language-model score of one text, not a comparison with a reference.'
    },
    source: 'new'
  },
  {
    id: 'nlp-12-10', block: '12', topic: 'BERTScore', skill: 'explain', type: 'mcq',
    prompt: 'Reference: “The meeting is on Monday.” Candidate: “The meeting is on Tuesday.” Why can BERTScore still be high?',
    options: [
      'BERTScore counts exact n-gram matches only',
      'It matches tokens by contextual-embedding cosine similarity, and “Monday” and “Tuesday” are semantically close, so a factual error is barely penalised',
      'BERTScore always returns 1 for sentences of equal length',
      'BERTScore uses a brevity penalty that rewards equal lengths'
    ],
    answer: 1,
    why: 'BERTScore compares contextual token embeddings; it recognises paraphrases but can score a semantically similar yet factually wrong answer highly [LLM Notes p. 15 §5.3].',
    wrong: {
      0: 'Exact n-gram matching is BLEU/ROUGE. BERTScore uses embeddings precisely to go beyond exact matches.',
      2: 'Length does not make the score 1; it depends on token similarities.',
      3: 'The brevity penalty belongs to BLEU, not BERTScore.'
    },
    source: 'LLM Notes p. 15 §5.3'
  },
  {
    id: 'nlp-12-11', block: '12', topic: 'LLM-as-a-Judge', skill: 'recognize', type: 'mcq',
    prompt: 'Which statement about using an LLM as a judge is correct?',
    options: [
      'It cannot evaluate open-ended answers',
      'It is perfectly objective and needs no validation',
      'It requires a reference answer for every question',
      'It can show biases, such as favouring longer answers, so it should be validated against human judgements'
    ],
    answer: 3,
    why: 'LLM judges show position, verbosity, style and self-preference biases; calibrate them against human labels and audit disagreements [LLM Notes p. 16 §5.5].',
    wrong: {
      0: 'Scoring open-ended answers with a rubric is the main reason to use an LLM judge.',
      1: 'It has documented biases, so validation against humans is required.',
      2: 'A rubric or pairwise comparison works without a reference answer.'
    },
    source: 'Sample Paper Section A Q41'
  },
  {
    id: 'nlp-12-12', block: '12', topic: 'Human Evaluation', skill: 'recognize', type: 'mcq',
    prompt: 'In a human evaluation, raters compare two models’ answers. Which practice reduces bias the most?',
    options: [
      'Show the model names so raters can use their experience',
      'Always show the newer model’s answer first',
      'Blind evaluation: hide model identity and randomise response order, with a clear rubric',
      'Use a single rater to keep scores consistent'
    ],
    answer: 2,
    why: 'Blinding removes brand bias and randomising order removes position bias; a rubric and independent raters with adjudication make scores reliable [LLM Notes p. 16 §5.4].',
    wrong: {
      0: 'Showing names invites brand bias; identity should be hidden.',
      1: 'A fixed order creates position bias; order should be randomised.',
      3: 'One rater’s personal bias goes unchecked; use independent raters and adjudicate disagreements.'
    },
    source: 'LLM Notes p. 16 §5.4'
  },
  {
    id: 'nlp-12-13', block: '12', topic: 'Factuality vs Faithfulness', skill: 'recognize', type: 'mcq',
    prompt: 'A RAG system’s source document wrongly says “The Eiffel Tower is in Rome”, and the system’s answer repeats this. The answer is:',
    options: [
      'Neither faithful nor factual',
      'Both faithful and factual',
      'Faithful to the source but not factual',
      'Factual but not faithful'
    ],
    answer: 2,
    why: 'Faithful = supported by the supplied source (it is); factual = true in the world (it is not). The fix is to correct the source data.',
    wrong: {
      0: 'The answer does match its source, so it is faithful.',
      1: 'The Eiffel Tower is in Paris, so the claim is not factual.',
      3: 'This is the reverse: the answer follows the source (faithful) but is false (not factual).'
    },
    source: 'Sample Paper Section A Q42'
  },
  {
    id: 'nlp-12-14', block: '12', topic: 'Types and Causes of Hallucination', skill: 'recognize', type: 'mcq',
    prompt: 'An assistant answers correctly but writes “(Handbook, p. 12)”, and page 12 contains nothing about the rule. Which hallucination type is this?',
    options: ['Factual fabrication', 'Citation hallucination', 'Reasoning error', 'Overconfident uncertainty'],
    answer: 1,
    why: 'A citation hallucination is a citation whose source does not support the attached claim [LLM Notes p. 16 §5.6].',
    wrong: {
      0: 'The claim itself is correct; what is invented is the support for it.',
      2: 'A reasoning error is an invalid inference (such as causation from correlation), not a wrong source.',
      3: 'Overconfident uncertainty is a guess presented as certain; here the problem is the page reference.'
    },
    source: 'LLM Notes p. 16 §5.6; checkpoint p. 17'
  },
  {
    id: 'nlp-12-15', block: '12', topic: 'Hallucination in LLMs', skill: 'recognize', type: 'mcq',
    prompt: 'Source: “The trial enrolled 120 patients.” Summary A: “The trial enrolled 200 patients.” Summary B: “The trial enrolled 120 patients and was funded by the WHO” (funding is never mentioned in the source). Classify A and B.',
    options: [
      'A extrinsic, B intrinsic',
      'A intrinsic, B extrinsic',
      'Both intrinsic',
      'Neither is a hallucination'
    ],
    answer: 1,
    why: 'Intrinsic hallucination contradicts the source (200 vs 120). Extrinsic hallucination adds information the source cannot verify (the WHO funding).',
    wrong: {
      0: 'This swaps the terms: contradicting the source is intrinsic; adding unverifiable content is extrinsic.',
      2: 'B does not contradict anything in the source; it adds something new, which is extrinsic.',
      3: 'A contradicts the source and B adds unsupported content; both are hallucinations.'
    },
    source: 'new (related: Sample Paper Section B Q18(a))'
  },
  {
    id: 'nlp-12-16', block: '12', topic: 'Hallucination Detection and Measurement', skill: 'produce', type: 'input',
    prompt: 'An answer is split into 10 atomic factual claims; 7 are supported by the trusted evidence. What is the unsupported-claim rate (as a decimal)?',
    accept: ['0.3', '0.30', '.3', '3/10'],
    why: 'Unsupported-claim rate = unsupported claims / all claims = 3/10 = 0.3 (claim support rate = 0.7) [LLM Notes p. 16 §5.8].',
    source: 'LLM Notes p. 16 §5.8 (new numbers)'
  },
  {
    id: 'nlp-12-17', block: '12', topic: 'Hallucination Mitigation Techniques', skill: 'explain', type: 'mcq',
    prompt: 'Which statement about reducing hallucinations is correct?',
    options: [
      'RAG with trusted sources guarantees the model never hallucinates',
      'Allowing the model to abstain when evidence is weak, requiring verified citations and using tools for calculations reduce hallucinations, but none guarantees zero',
      'Raising the temperature makes answers more factual',
      'Fine-tuning on more data removes the next-token objective'
    ],
    answer: 1,
    why: 'The lecture lists RAG, citations, abstention, tools, adversarial testing and human review, and warns that none guarantees a model will never hallucinate [LLM Notes p. 17 §5.9].',
    wrong: {
      0: 'RAG reduces some hallucinations; the model can still ignore or go beyond the retrieved text.',
      2: 'Higher temperature makes sampling more random, which tends to increase unsupported content.',
      3: 'A fine-tuned LLM is still trained to predict likely next tokens; likely is not the same as true.'
    },
    source: 'LLM Notes p. 17 §5.9'
  },
  {
    id: 'nlp-12-18', block: '12', topic: 'Evaluation of RAG-based LLM Applications', skill: 'recognize', type: 'mcq',
    prompt: 'A RAG test set includes questions whose answers are not in any indexed document. What is the expected behaviour?',
    options: [
      'Answer from the model’s general knowledge without saying so',
      'Abstain or state that the available sources do not contain the answer',
      'Return the closest chunk as the answer',
      'Ask the user to rephrase until an answer is found'
    ],
    answer: 1,
    why: 'For “evidence absent” the expected behaviour is to abstain or state the limitation, measured by an abstention rate [LLM Notes p. 17 §5.10].',
    wrong: {
      0: 'An unsupported answer presented as grounded is exactly the hallucination the test is meant to catch.',
      2: 'The closest chunk does not contain the answer; presenting it as one is unsupported.',
      3: 'Rephrasing cannot create evidence that is not in the corpus.'
    },
    source: 'LLM Notes p. 17 §5.10; checkpoint p. 17'
  }
);
