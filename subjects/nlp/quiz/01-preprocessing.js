window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'nlp-01-01',
    block: '01',
    topic: 'Introduction to Natural Language Processing',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'A Naive Bayes classifier with word features gives exactly the same class score to "Dog bites man" and "Man bites dog". Which property of Naive Bayes explains this?',
    options: [
      'It estimates its probabilities by counting, which is cheap',
      'It multiplies one probability per word, assuming words are independent given the class, and a product does not depend on order',
      'It removes stop words such as "bites" before scoring',
      'It lowercases the text, so "Dog" and "dog" become the same token'
    ],
    answer: 1,
    why: 'Naive Bayes is a bag-of-words model: the score is a product of one term per word. Reordering the words reorders the factors of a product, which leaves it unchanged. That is why the statistics era "ignores word order" [L1 worksheet p. 3; mid-term Q10].',
    wrong: {
      0: 'Counting is how the probabilities are estimated, and it is true that it is cheap, but that does not explain order-blindness. A counting model could still count word pairs. This is exactly the trap in mid-term Q10.',
      2: '"bites" is not a stop word, and both sentences contain the same three words anyway. Removing words would not explain identical scores for different orders.',
      3: 'Lowercasing explains why "Dog" and "dog" match, but the problem is that the words are in a different order, not a different case.'
    },
    source: 'adapted from Mid-term Q10'
  },
  {
    id: 'nlp-01-02',
    block: '01',
    topic: 'Applications and challenges of NLP',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Which complaint is MOST likely to expose a coreference limitation in an NLP model?',
    options: [
      '"I did not receive my refund."',
      '"Excellent service, my account is frozen again."',
      '"The bank said it would reverse it, but it never did."',
      '"My UPI transaction failed."'
    ],
    answer: 2,
    why: 'Coreference means working out what a pronoun refers to. Here there are three "it"s (the bank? the charge?), so the model must track which entity each one points to.',
    wrong: {
      0: 'This tests negation ("did not"), not pronoun reference. There is no pronoun to resolve.',
      1: 'This is sarcasm: "Excellent service" with a negative event. It has no ambiguous pronoun.',
      3: 'A plain statement with no pronoun and no negation; it tests nothing difficult.'
    },
    source: 'Quiz 05 (14 Sep) Q2'
  },
  {
    id: 'nlp-01-03',
    block: '01',
    topic: 'Text normalization and cleaning',
    skill: 'explain',
    type: 'mcq',
    prompt: 'For sentiment classification of "I didn\'t LOVE the product!!! :( #fail", which normalisation step is MOST important to do before stop-word removal and tokenisation?',
    options: [
      'Remove all punctuation, including the apostrophe, so "didn\'t" becomes "didnt"',
      'Expand the contraction "didn\'t" to "did not" and keep "not" out of the stop-word list',
      'Delete the emoticon ":(" and the hashtag because they are not English words',
      'Stem every word with the Porter stemmer first'
    ],
    answer: 1,
    why: 'The negation is what makes this review negative. Expanding "didn\'t" to "did not" keeps "not" as its own token, and keeping "not" off the stop-word list stops it being deleted. Without it the model sees "love the product" and predicts positive.',
    wrong: {
      0: '"didnt" is a rare token that many vocabularies will not know, and the separate negation word is lost. The safer step is to expand the contraction.',
      2: '":(" and "#fail" carry strong negative sentiment. Map them to words (sad, fail) instead of deleting them.',
      3: 'Stemming does nothing to protect the negation; and stemming before handling the contraction can produce odd pieces like "didn".'
    },
    source: 'adapted from Sample paper Section B Q1'
  },
  {
    id: 'nlp-01-04',
    block: '01',
    topic: 'Tokenization: sentence and word tokenization',
    skill: 'produce',
    type: 'mcq',
    prompt: 'What is the output of this code?<pre>import re\ns = "Dr. Rao\'s NLP-101 course costs $250!"\nprint(re.findall(r"\\w+", s))</pre>',
    options: [
      '[\'Dr\', \'Rao\', \'s\', \'NLP-101\', \'course\', \'costs\', \'$250\']',
      '[\'Dr\', \'Rao\', \'s\', \'NLP\', \'101\', \'course\', \'costs\', \'250\']',
      '[\'Dr\', "Rao\'s", \'NLP\', \'101\', \'course\', \'costs\', \'250\']',
      '[\'Dr.\', "Rao\'s", \'NLP-101\', \'course\', \'costs\', \'$250!\']'
    ],
    answer: 1,
    why: '<code>\\w</code> matches letters, digits and underscore only. Every other character (<code>.</code>, <code>\'</code>, <code>-</code>, <code>$</code>, <code>!</code>, space) ends a match and is dropped. Digits are word characters, so 101 and 250 survive. Verified by running the code.',
    wrong: {
      0: '<code>-</code> and <code>$</code> are not word characters, so "NLP-101" splits into NLP and 101, and the <code>$</code> is dropped from 250.',
      2: 'The apostrophe is not a word character, so "Rao\'s" splits into Rao and s. Keeping it would need a pattern like <code>\\w+(?:\'\\w+)?</code>.',
      3: 'This is the output of <code>s.split()</code>, which only cuts at spaces and keeps punctuation attached.'
    },
    source: 'Sample paper Section A Q1'
  },
  {
    id: 'nlp-01-05',
    block: '01',
    topic: 'Tokenization: sentence and word tokenization',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'A sentence tokenizer uses the rule "split after every . ! or ? followed by a space". On "Dr. Rao teaches NLP. It is fun!" what goes wrong?',
    options: [
      'Nothing; it returns two sentences',
      'It splits after "Dr." and returns three pieces: "Dr.", "Rao teaches NLP.", "It is fun!"',
      'It cannot split at "!" because "!" is the last character',
      'It joins the whole text into one sentence because "NLP" is in capitals'
    ],
    answer: 1,
    why: 'The full stop in the abbreviation "Dr." is followed by a space, so the naive rule treats it as a sentence end. Abbreviations are the classic sentence-tokenisation trap. Verified with the regex <code>(?<=[.!?])\\s+</code>.',
    wrong: {
      0: 'The rule cannot tell an abbreviation\'s full stop from a sentence-ending one, so it splits after "Dr." too.',
      2: 'The final "!" simply ends the last sentence; there is nothing after it to split, and that is not an error.',
      3: 'Capital letters play no part in this rule; it looks only at . ! ? followed by a space.'
    },
    source: 'new'
  },
  {
    id: 'nlp-01-06',
    block: '01',
    topic: 'Subword tokenization: BPE, WordPiece and SentencePiece',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'A tokenizer splits "unhappiness" into <code>[un, ##happi, ##ness]</code>. This output is most consistent with:',
    options: [
      'Character-level tokenization',
      'WordPiece subword tokenization, where ## marks a continuation piece',
      'Whitespace word tokenization',
      'Sentence tokenization'
    ],
    answer: 1,
    why: 'WordPiece (used by BERT) writes a piece that continues the previous piece with the prefix <code>##</code>. The word is split into frequent subword pieces, not characters or whole words.',
    wrong: {
      0: 'Character-level output would be u, n, h, a, p, … one symbol per letter, with no ## markers.',
      2: 'Whitespace tokenization would keep "unhappiness" as one token, since it contains no spaces.',
      3: 'Sentence tokenization splits a paragraph into sentences; it never breaks a word.'
    },
    source: 'Sample paper Section A Q4'
  },
  {
    id: 'nlp-01-07',
    block: '01',
    topic: 'Subword tokenization: BPE, WordPiece and SentencePiece',
    skill: 'produce',
    type: 'input',
    prompt: 'BPE training corpus (word: count): <code>hug: 10, pug: 5, pun: 12, bun: 4, hugs: 5</code>. Start from single characters. Pair counts are weighted by word counts. Which pair is merged in round 1? Write the two symbols joined, e.g. <code>pu</code>.',
    accept: ['ug'],
    why: 'Count adjacent pairs times word frequency: u+g occurs in hug (10), pug (5) and hugs (5) = 20; p+u = 5 + 12 = 17; u+n = 12 + 4 = 16; h+u = 10 + 5 = 15. The top pair u+g (20) is merged into <code>ug</code>. Round 2 then merges u+n (16) and round 3 merges h+ug (15). Verified by script.',
    source: 'new'
  },
  {
    id: 'nlp-01-08',
    block: '01',
    topic: 'Subword tokenization: BPE, WordPiece and SentencePiece',
    skill: 'explain',
    type: 'mcq',
    prompt: 'A team replaces a word-level vocabulary (every unseen word becomes one unknown symbol) with a BPE tokenizer trained on the same corpus. At test time a newly invented product name appears. How does the BPE tokenizer handle it?',
    options: [
      'It maps the word to one unknown symbol, because BPE merges can only produce whole words seen in training',
      'It splits the word into smaller known pieces by applying the learned merges in order, so no unknown symbol is needed, though the pieces need not follow morpheme boundaries',
      'It learns new merge rules from the new word on the spot, so the split always matches its true morphology',
      'It splits the word at random positions, so the result can differ from run to run'
    ],
    answer: 1,
    why: 'BPE starts from characters (or bytes) and applies its fixed, learned merge list deterministically. Whatever cannot be merged stays as smaller pieces, so any string can be written. The pieces come from frequency, not meaning [mid-term Q11].',
    wrong: {
      0: 'BPE merges build pieces, not only whole words. Breaking unseen words into known pieces is exactly what removes the unknown symbol.',
      2: 'The merge list is fixed after training; the tokenizer does not learn from test inputs, and frequency-based merges know nothing about meaning.',
      3: 'Standard BPE segmentation is deterministic for a given merge list. Random splitting exists only in special regularisation variants.'
    },
    source: 'Mid-term Q11'
  },
  {
    id: 'nlp-01-09',
    block: '01',
    topic: 'Stemming and Lemmatization',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Which pair shows the difference between stemming and lemmatisation correctly?',
    options: [
      'Stemming: studies → study; lemmatisation: studies → studi',
      'Stemming: studies → studi; lemmatisation: studies → study',
      'Both give studies → study, because both use a dictionary',
      'Stemming: better → good; lemmatisation: better → bett'
    ],
    answer: 1,
    why: 'A stemmer (e.g. Porter) chops suffixes by fixed rules, so the stem may not be a real word ("studi"). A lemmatiser looks the word up in a dictionary with its part of speech and returns a real word, the lemma ("study"; and "better" as an adjective → "good").',
    wrong: {
      0: 'This swaps the two. The non-word "studi" is what a rule-based stemmer produces, not a dictionary lemmatiser.',
      2: 'Only lemmatisation uses a dictionary. A stemmer applies suffix-chopping rules and often produces non-words.',
      3: 'Mapping "better" to "good" needs dictionary knowledge, which is lemmatisation. A stemmer cannot know that "better" is a form of "good".'
    },
    source: 'new'
  },
  {
    id: 'nlp-01-10',
    block: '01',
    topic: 'Stop-word removal',
    skill: 'explain',
    type: 'mcq',
    prompt: 'A sentiment model uses a standard English stop-word list. Reviews like "The food was not good" are often predicted positive. What is the most likely cause?',
    options: [
      'The stop-word list contains "not", so the review becomes "food good" after removal',
      'Stop-word removal makes the vocabulary too small to learn anything',
      'Stop words are removed only after classification, so they have no effect',
      '"food" is a stop word, so the model never sees the topic'
    ],
    answer: 0,
    why: 'Standard stop-word lists include negations such as "not", "no" and "never". Deleting them turns a negative review into a positive-looking one. For sentiment, keep negation words.',
    wrong: {
      1: 'Removing a few hundred very common words barely changes the vocabulary size; the damage comes from which words are removed.',
      2: 'Stop-word removal is a preprocessing step done before the model sees the text, so it does affect the prediction.',
      3: '"food" is a content word and is not on stop-word lists.'
    },
    source: 'adapted from Sample paper Section B Q1'
  },
  {
    id: 'nlp-01-11',
    block: '01',
    topic: 'Bag of Words (BoW)',
    skill: 'explain',
    type: 'mcq',
    prompt: 'A bag-of-words classifier labels "not good" and "good" identically because it only counts word frequency. Even with 10× more training data it would still fail. How is this failure best classified?',
    options: [
      'Data-driven (D): more diverse data could overcome the word-order blindness',
      'Evaluation-based (E): accuracy is the wrong metric for this task',
      'Architectural (A): the model design has no mechanism to encode word order or position',
      'Data-driven (D): the training set lacked negation examples'
    ],
    answer: 2,
    why: 'BoW discards word order by design. The test for A versus D is whether more training data would fix it; here the question says it would not, because the architecture has no slot for position.',
    wrong: {
      0: 'More data cannot add a capability the representation lacks. BoW vectors for the two inputs differ only by the count of "not", with no notion of what "not" modifies.',
      1: 'The model is genuinely wrong on these inputs; changing the metric would only report the failure differently.',
      3: 'The question states that 10× more data still fails, which rules out a data gap.'
    },
    source: 'Quiz 01 (24 Aug) Q8'
  },
  {
    id: 'nlp-01-12',
    block: '01',
    topic: 'TF-IDF representation',
    skill: 'produce',
    type: 'input',
    prompt: 'A term occurs 3 times in a document. The corpus has 64 documents and the term appears in 4 of them. Taking TF as the raw count and IDF = log<sub>2</sub>(N / df), what is the TF-IDF weight?',
    accept: ['12', '12.0'],
    why: 'IDF = log<sub>2</sub>(64 / 4) = log<sub>2</sub>(16) = 4. TF-IDF = 3 × 4 = 12. Verified by script.',
    source: 'Sample paper Section A Q2'
  },
  {
    id: 'nlp-01-13',
    block: '01',
    topic: 'TF-IDF representation',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Sentences after preprocessing: S1 = "good boy", S2 = "good girl", S3 = "boy girl good". With TF = count / sentence length and IDF = ln(N / df), what is the TF-IDF of "good" in every sentence, and why?',
    options: [
      '0.5 in S1 and S2, 0.33 in S3, because TF-IDF equals TF when a word is common',
      '0 in every sentence, because "good" appears in all 3 sentences, so IDF = ln(3/3) = 0',
      'ln(3/2) ≈ 0.405 in every sentence, because "good" is the most frequent word',
      '1 in every sentence, because IDF of a word in every document is 1'
    ],
    answer: 1,
    why: 'df(good) = 3 = N, so IDF = ln(1) = 0 and TF × 0 = 0 everywhere. A word present in every document cannot help tell documents apart [WordEmbeddings p. 4].',
    wrong: {
      0: 'Those are the TF values. TF-IDF multiplies them by IDF, which is 0 here.',
      2: 'ln(3/2) is the IDF of "boy" and "girl" (df = 2). "good" has df = 3.',
      3: 'With IDF = ln(N/df) the value is ln(1) = 0, not 1. (Smooth IDF, ln((N+1)/(df+1)) + 1, would give 1, but that is not the formula given.)'
    },
    source: 'Lecture WordEmbeddings p. 4'
  },
  {
    id: 'nlp-01-14',
    block: '01',
    topic: 'N-grams',
    skill: 'produce',
    type: 'mcq',
    prompt: 'A bigram model uses maximum-likelihood estimates from these counts: C(I) = 100, C(I want) = 20, C(want) = 50, C(want to) = 15. What is P(want | I) × P(to | want)?',
    options: ['0.006', '0.5', '0.06', '0.35'],
    answer: 2,
    why: 'P(want | I) = C(I want) / C(I) = 20/100 = 0.2. P(to | want) = C(want to) / C(want) = 15/50 = 0.3. Product = 0.06. Verified by script.',
    wrong: {
      0: '0.006 has an extra factor of 10: check that 0.2 × 0.3 = 0.06.',
      1: '0.5 adds the two probabilities (0.2 + 0.3). A sentence probability multiplies them.',
      3: '0.35 = 20/100 + 15/100, which divides both counts by C(I). The second probability must be divided by C(want) = 50.'
    },
    source: 'Sample paper Section A Q3'
  },
  {
    id: 'nlp-01-15',
    block: '01',
    topic: 'N-grams',
    skill: 'produce',
    type: 'input',
    prompt: 'Corpus: "&lt;s&gt; I like NLP &lt;/s&gt;", "&lt;s&gt; I like AI &lt;/s&gt;", "&lt;s&gt; students like NLP &lt;/s&gt;". Using add-one (Laplace) smoothing with V = 6, what is P(like | I)? Give a fraction, e.g. <code>2/7</code>.',
    accept: ['3/8', '0.375'],
    why: 'C(I like) = 2 and C(I) = 2. Laplace: (C(I like) + 1) / (C(I) + V) = (2 + 1)/(2 + 6) = 3/8. The full sentence probability P(I like NLP &lt;/s&gt;) with Laplace is (3/9)(3/8)(3/9)(3/8) = 0.015625; with MLE it is 4/9. Verified by script.',
    source: 'adapted from Sample paper Section B Q2'
  },
  {
    id: 'nlp-01-16',
    block: '01',
    topic: 'Ambiguity, history and three paradigms that failed (worksheet L01)',
    skill: 'explain',
    type: 'mcq',
    prompt: 'Assertion (A): A hand-written rule-based system that is correct for every case its author considered can still misinterpret ambiguous sentences, and adding more rules tends to make it harder to maintain rather than solving the ambiguity.<br>Reason (R): Rules match surface patterns, so the same pattern fires for every sense of an ambiguous word; the information that selects the sense lies in the wider context, which needs ever more specific, interacting rules.',
    options: [
      'A is true, but R is false',
      'A is false, but R is true',
      'Both A and R are true, and R is the correct explanation of A',
      'Both A and R are true, but R is not the correct explanation of A'
    ],
    answer: 2,
    why: 'A rule triggers on a pattern such as "congratulations"; the same pattern appears in "Congratulations on your promotion", so it fires wrongly. Repairs need narrower rules that check more context, which conflict and leave new gaps. R states this mechanism, so it explains A [mid-term Q7; L1 worksheet p. 5].',
    wrong: {
      0: 'Nothing in R is false: surface-pattern matching and sense depending on context are the standard reasons rule-based NLP scales badly.',
      1: 'A is true: the L1 worksheet shows rules failing on new messages such as "Congratulations on your promotion".',
      3: 'R is not a side remark; it is the very mechanism that produces both the misinterpretation and the maintenance problem in A.'
    },
    source: 'Mid-term Q7'
  },
  {
    id: 'nlp-01-17',
    block: '01',
    topic: 'Measuring understanding: accuracy, confusion matrix, perturbations and A/D/E failures (worksheet L02)',
    skill: 'produce',
    type: 'input',
    prompt: 'A spam filter is tested on 10 messages; messages 2, 5, 6 and 8 are spam. It flags messages 2, 4, 5 and 6 as spam. What is its recall on the spam class? Give a decimal.',
    accept: ['0.75', '3/4', '.75'],
    why: 'TP = 3 (messages 2, 5, 6), FN = 1 (message 8, the phishing message it missed). Recall = TP / (TP + FN) = 3/4 = 0.75. Precision is also 3/4 (FP = 1, message 4), F1 = 0.75, accuracy = 8/10 [L2 worksheet p. 3].',
    source: 'Lecture L2 worksheet p. 3'
  },
  {
    id: 'nlp-01-18',
    block: '01',
    topic: 'Measuring understanding: accuracy, confusion matrix, perturbations and A/D/E failures (worksheet L02)',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'In the A/D/E framework: Statement I: adding automatically negated sentences with flipped labels to the training data is a Data-driven response to negation failures. Statement II: adding a mechanism that lets the model look directly at distant earlier words when resolving pronouns is an Architectural response to coreference failures. Statement III: creating a new test set of sarcastic reviews and reporting the score on it is a Data-driven response, because it introduces new data. Which are correct?',
    options: ['I, II and III', 'I and II only', 'I and III only', 'II and III only'],
    answer: 1,
    why: 'I changes what the model learns from (D). II changes the model\'s structure (A). III uses new data only to test the model, which changes how it is judged: an Evaluation response. The role of the data, training or testing, decides the category [mid-term Q1].',
    wrong: {
      0: 'Statement III is wrong: data used only for testing does not change what the model learns, so it is an E response, not D.',
      2: 'This keeps the false Statement III and drops the true Statement II (an attention-like mechanism is a change to the architecture).',
      3: 'This drops the true Statement I (training on negated examples is a classic data-driven fix) and keeps the false III.'
    },
    source: 'Mid-term Q1'
  }
);
