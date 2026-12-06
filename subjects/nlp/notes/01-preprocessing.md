# 01 · NLP fundamentals and text preprocessing

> Sources: WordEmbeddings.pdf pp. 1–4 (text preprocessing, one-hot, BoW, n-grams, TF-IDF), L1 worksheet "Ambiguity, history, and three paradigms that failed", L2 worksheet "Failure: how do you even measure understanding?", portal quizzes 01 (24 Aug), 02 (26 Aug), 03 (31 Aug), 05 (14 Sep), mid-term Q1–Q2, Q6–Q7, Q10–Q11, Q14, Q24–Q25, NLP Practice Sample Paper Section A Q1–Q4 and Section B Q1–Q2.
> Exam weight evidence: the practice sample paper gives this block 4 of its 42 MCQs (regex tokens, TF-IDF, bigram probability, WordPiece) and 2 of its 18 long questions (a normalisation and tokenisation pipeline for a messy review; a bigram model with add-one smoothing). The mid-term spent 9 of its 25 questions on the L1/L2 worksheet ideas (A/D/E failure types, accuracy versus recall, perturbation tests, rules versus statistics versus neural, BPE, vocabulary size). Final paper weights are unknown. BPE, WordPiece, SentencePiece, stemming, lemmatisation and stop words have no lecture notes of their own in the uploaded files (the "L4" tokenisation lecture is missing), so those sections rely on the sample paper, portal quiz 02 and the mid-term.

## Big picture

A computer cannot read a sentence the way you do. It only works with numbers. **Natural Language Processing (NLP)** is the set of methods that turn human language into something a computer can work with, and back again. This block is the first part of every NLP system: clean the raw text, cut it into pieces (**tokens**), and turn those pieces into numbers (**vectors**) that a machine-learning model can use [Lecture WordEmbeddings p. 1]. The instructor's pipeline is: dataset → preprocessing 1 (tokenise, lowercase, regular expressions) → preprocessing 2 (stemming, lemmatisation, stop words) → text to vectors (one-hot, BoW, TF-IDF, Word2Vec) → ML algorithm. The L1 and L2 worksheets add *why* this is hard (ambiguity) and *how to check* a model honestly (precision, recall, perturbation tests, the A/D/E failure types).

> **Analogy:** Cooking dal. Before you cook, you clean the lentils (normalise), pick out the stones (remove noise), and measure them into cups (tokens). Only then do they go into the pot (the model). Bad cleaning ruins even the best recipe.

> **Yaad rakho:** Text → clean → tokens → numbers → model. Har model ko numbers chahiye, words nahi.

## Concepts

### Introduction to Natural Language Processing

**Plain meaning.** NLP means teaching computers to read, write and respond to human language [Lecture L1 worksheet p. 1]. "Natural" language is the language people speak (Hindi, English), as opposed to a programming language.

**Tiny example.** You type "How do I…" and your phone suggests "reset my password". That suggestion is an NLP model predicting the next word.

**Exam definition.** NLP is the field of computer science and AI that builds systems to understand, analyse and generate human language, in text or speech.

**Three paradigms (eras) of NLP** [Lecture L1 worksheet p. 3]:

| Era | Paradigm | How it works | What broke |
|---|---|---|---|
| 1950s–1980s | **Rules** | People write IF–THEN rules by hand ("if the message contains FREE, it is spam") | Brittle: every new pattern needs a new rule; rules fire wrongly on other senses |
| 1990s–2000s | **Statistics** (e.g. Naive Bayes) | Count word patterns in labelled examples | Treats words independently, ignores word order |
| 2013–now | **Neural / pre-trained** (Word2Vec, BERT, GPT) | Learn patterns from billions of sentences | Expensive, hard to explain, still fooled by rare structures |

"Each approach fixed the previous one's problem but created a new one" [Lecture L1 worksheet p. 3]. In her spam exercise, rules scored about 6–7/10, Naive Bayes 8–9/10 and zero-shot BERT 9–10/10 [Lecture L1 worksheet p. 9].

> **Exam tip:** The mid-term (Q7, Q10) asks *why* rules and Naive Bayes fail. Rules match surface patterns, so the same pattern fires for every sense of an ambiguous word. Naive Bayes multiplies one probability per word, and a product does not depend on order, so "Dog bites man" and "Man bites dog" get the same score.

### Applications and challenges of NLP

**Applications** (the instructor's list): machine translation (Google Translate), autocomplete and next-word prediction, chatbots and AI assistants (ChatGPT), spam detection, sentiment analysis of reviews, complaint routing (her running "Bank Complaint Router" project), question answering, summarisation, named-entity recognition [Lecture L1 worksheet p. 1].

**Challenges.** Language is **ambiguous at every level** [Lecture L1 worksheet p. 2]:

| Level | Example | Why it is hard |
|---|---|---|
| Word (lexical) | "bank" = river side or money place | One spelling, many senses (**polysemy**) |
| Grammar (syntactic) | "The old man the boats." | "man" is the verb here (= to crew); you first read it as a noun |
| Meaning | "Flying planes can be dangerous." | Piloting planes, or planes that are flying? |
| Intent (pragmatic) | "Can you pass the salt?" | A request, not a question about ability |

Further challenges that the quizzes test: **negation** ("not good"), **sarcasm and twist endings** ("wonderful, if you enjoy watching paint dry"), **coreference** (what does "it" refer to?), **word order** ("The account credited the card" vs "The card credited the account"), **code-mixed text** ("Movie toh bahut bakwaas thi"), **out-of-vocabulary (OOV)** words such as new brand names, and **spelling variation** ("gooood", "pls").

> **Analogy:** A pocket dictionary gives one entry per word. A friend who heard your whole sentence knows which meaning you meant. Most of NLP history is the move from the dictionary to the friend.

### Text normalization and cleaning

**Plain meaning.** *Normalisation* means rewriting text into one standard form, so that words that mean the same thing look the same to the computer. *Cleaning* means removing noise that does not help the task.

**Common steps** (in a sensible order):
1. **Remove or replace noise**: HTML tags, URLs, e-mail addresses, extra spaces. (Replace a URL by a placeholder such as `<URL>` if links matter, e.g. phishing.)
2. **Lowercase**: "Good", "GOOD" and "good" become one token [Lecture WordEmbeddings p. 1]. Risk: "US" (country) becomes "us", and "LOVE" in capitals carries emphasis.
3. **Expand contractions**: "didn't" → "did not". This keeps the negation word "not" as its own token.
4. **Handle emojis, emoticons and hashtags**: map ":(" to a word like `sad`, and split "#fail" into `fail`. They often carry the sentiment.
5. **Normalise repeated letters and punctuation**: "gooood" → "good", "!!!" → "!" (keep it if intensity matters).
6. **Numbers**: replace by a placeholder (`<NUM>`) or keep, depending on the task.

> **Exam tip:** Sample paper Section B Q1 asks you to *order* the steps for "I didn't LOVE the product!!! :( #fail" and *justify* each one. The marks are in the justification: say what each step keeps or loses for **this** task (sentiment), for example "expand didn't → did not so the negation survives".

### Tokenization: sentence and word tokenization

**Plain meaning.** *Tokenisation* is splitting text into smaller units called **tokens** [portal Quiz 02 (26 Aug) Q1]. *Sentence tokenisation* cuts a paragraph into sentences. *Word tokenisation* cuts a sentence into words (and punctuation).

**Tiny example.** "Dr. Rao teaches NLP. It is fun!" → sentences: ["Dr. Rao teaches NLP.", "It is fun!"]. A naive rule "split after every full stop" wrongly splits after "Dr." too (verified: the regex `(?<=[.!?])\s+` gives `['Dr.', 'Rao teaches NLP.', 'It is fun!']`). Abbreviations are the classic sentence-tokenisation trap.

**Regular expressions (regex)** are patterns for finding text. The ones the sample paper uses:

| Pattern | Meaning |
|---|---|
| `\w` | one "word character": a letter, digit or underscore |
| `\w+` | one or more word characters in a row |
| `\s` | whitespace (space, tab, newline) |
| `[^\w\s]` | anything that is neither a word character nor whitespace (punctuation) |
| `+`, `*`, `?` | one or more, zero or more, zero or one |

`re.findall(pattern, s)` returns every non-overlapping match, left to right.

**Instructor's sample question** [Sample paper Section A Q1] (verified by running it):

```text
s = "Dr. Rao's NLP-101 course costs $250!"
re.findall(r"\w+", s)   →  ['Dr', 'Rao', 's', 'NLP', '101', 'course', 'costs', '250']
s.split()               →  ['Dr.', "Rao's", 'NLP-101', 'course', 'costs', '$250!']
```

Why: `.`, `'`, `-`, `$` and `!` are not word characters, so each one ends a match and is dropped. `\w+` cannot keep "Rao's" or "NLP-101" whole. Plain `split()` cuts only at spaces, so punctuation stays glued to the words.

> **Exam tip:** For any `re.findall` question, walk the string character by character. Every non-`\w` character is a cut point and disappears; digits **are** `\w`, so "101" and "250" survive.

### Subword tokenization: BPE, WordPiece and SentencePiece

**Plain meaning.** A *word-level* vocabulary has one entry per whole word, so any word not seen in training becomes a single unknown symbol `[UNK]` (the **OOV problem**). *Subword* tokenisation breaks rare words into smaller, frequent pieces, so every word can be written with known pieces [mid-term Q11].

> **Analogy:** You see the shop board "RuPay" for the first time and still read it by sounding out "Ru + Pay" [Lecture Glove and ELMO p. 6]. Subwords let a model do the same.

**Byte-Pair Encoding (BPE)** — training:
1. Start with a vocabulary of single characters (or bytes). Write every training word as characters.
2. Count every pair of adjacent symbols, weighted by how often the word occurs.
3. **Merge** the most frequent pair into one new symbol and add it to the vocabulary.
4. Repeat for a chosen number of merges (this number sets the vocabulary size).

At test time the learned merges are applied **in the same order**, deterministically. Whatever cannot be merged stays as smaller pieces, so no `[UNK]` is needed. The pieces come from frequency, so they need not match real morphemes [mid-term Q11].

**WordPiece** (used by BERT) builds pieces in a similar way but picks merges by how much they increase the likelihood of the training data, not by raw count. In its output, `##` marks a piece that **continues** the previous one: "unhappiness" → `[un, ##happi, ##ness]` [Sample paper Section A Q4].

**SentencePiece** works on the raw text stream, treating the space as an ordinary symbol (written `▁`), so it needs no language-specific pre-tokeniser. That suits languages written without spaces. It can train BPE or a unigram language model. Example: "I love NLP" → `▁I ▁love ▁N LP`.

**Vocabulary size is a trade-off** [mid-term Q14]:

| Small vocabulary (few merges) | Large vocabulary (many merges) |
|---|---|
| More, shorter pieces per word → longer sequences, more computation | Fewer pieces → shorter sequences |
| Pieces are frequent and well trained, generalise to new words | Many rare entries with few training examples; bigger embedding and output layers; can over-fit the corpus with whole-word merges [portal Quiz 02 (26 Aug) Q3] |

> **Exam tip:** Subword tokenisation helps misspellings like "gooood": BPE splits it into known pieces such as `go` + `oo` + `od`, so the model still sees pieces it knows instead of one `[UNK]` (Sample paper Section B Q1).

### Stemming and Lemmatization

**Plain meaning.** Both reduce different forms of a word to one base form, so that "play", "plays", "playing" count as one word [Lecture WordEmbeddings p. 1].

| | Stemming | Lemmatisation |
|---|---|---|
| How | Chops suffixes with fixed rules (e.g. the Porter stemmer) | Looks the word up in a dictionary, using its part of speech |
| Output | A **stem**, which may not be a real word | A **lemma**, always a real dictionary word |
| Examples | studies → `studi`, happiness → `happi`, running → `run` | studies → `study`, better (adjective) → `good`, was → `be` |
| Speed | Fast, simple | Slower, needs a dictionary and POS tags |

> **Analogy:** Stemming is cutting a word with scissors at a fixed place. Lemmatisation is asking a dictionary for the root.

**Risk for sentiment:** aggressive stemming can merge words with different meanings ("university" and "universe" both become `univers` in Porter) and can strip useful form information.

### Stop-word removal

**Plain meaning.** *Stop words* are very common words ("the", "is", "a", "and") that carry little meaning for many tasks. Removing them shrinks the vocabulary. In the instructor's BoW example, "He is a good boy" becomes "good boy" after lowercasing and removing stop words [Lecture WordEmbeddings p. 2].

**Risk.** Standard stop-word lists contain **"not", "no", "never"**. Removing them turns "not good" into "good" and flips the sentiment. For sentiment and question answering, keep negations (and words like "who", "where").

> **Exam tip:** Sample paper Section B Q1 asks for **two risks** of aggressive stop-word removal and stemming. Safe answers: (1) negation words are deleted, so "didn't love" becomes "love"; (2) stemming merges different words or produces non-words, and both lose information the classifier needed.

### Bag of Words (BoW)

**Plain meaning.** Make a list of all distinct words in the corpus (the **vocabulary**). Represent each sentence by a vector with one slot per vocabulary word: the count of that word in the sentence (**BoW**), or just 1/0 for present/absent (**binary BoW**) [Lecture WordEmbeddings p. 2].

**Instructor's example** [Lecture WordEmbeddings p. 2]: "He is a good boy", "She is a good girl", "Boy and girl are good". After lowercasing and removing stop words: S1 = good boy, S2 = good girl, S3 = boy girl good. Vocabulary (sorted by frequency): good (3), boy (2), girl (2).

| | good | boy | girl |
|---|---|---|---|
| S1 | 1 | 1 | 0 |
| S2 | 1 | 0 | 1 |
| S3 | 1 | 1 | 1 |

**Advantages:** simple and intuitive; every sentence becomes a fixed-size vector, which ML algorithms need.

**Disadvantages** [Lecture WordEmbeddings p. 3]: (1) sparse vectors (mostly zeros) → over-fitting; (2) **word order is lost**; (3) new words at test time are ignored (OOV), like "school" in her example; (4) meaning is not captured. "The food is good" = [1 1 1 0 1] and "The food is not good" = [1 1 1 1 1] get cosine similarity 4/(2·√5) ≈ **0.894**, almost identical, though they mean the opposite (verified).

> **Exam tip:** Portal Quiz 01 Q8 asks why a BoW classifier still fails on "not good" with 10× more data. Answer: **Architectural** failure. The design has no slot for word order, so no amount of data fixes it.

### TF-IDF representation

**Plain meaning.** BoW treats every word as equally important. **TF-IDF** gives a word a high weight when it is frequent **in this document** but rare **across the corpus**, because such a word tells documents apart.

**Exam notation** (instructor's formulas) [Lecture WordEmbeddings p. 4]:

```text
TF(w, d)  = (number of times w occurs in sentence d) / (number of words in d)
IDF(w)    = logₑ( N / df(w) )      N = number of sentences, df(w) = sentences containing w
TF-IDF    = TF × IDF
```

Variants you must recognise from the question wording:
- TF as the **raw count** and IDF = log₂(N / df) [Sample paper Section A Q2].
- **Smooth IDF** (scikit-learn): IDF = ln((N + 1)/(df + 1)) + 1 [portal Quiz 02 (26 Aug) Q2].

**Instructor's worked example** [Lecture WordEmbeddings p. 4] (S1 = good boy, S2 = good girl, S3 = boy girl good): IDF(good) = ln(3/3) = 0, IDF(boy) = IDF(girl) = ln(3/2) ≈ 0.405. See Worked examples for the full table.

**Advantages:** intuitive; fixed size (vocabulary size); **word importance is captured**. **Disadvantages:** still sparse; still OOV; still no word order or meaning [Lecture WordEmbeddings p. 4].

> **Exam tip:** A word in **every** document gets IDF = log(1) = 0, so its TF-IDF is 0 everywhere (the instructor's "good"). With smooth IDF, a very common word gets an IDF close to 1, so TF-IDF barely changes it (portal "UPI" question: ln(56/41) + 1 ≈ 1.31).

### N-grams

**Plain meaning.** An **n-gram** is a run of n consecutive tokens: unigram (1), bigram (2), trigram (3). They are used in two ways in this course.

**1. As features (to keep some word order)** [Lecture WordEmbeddings p. 3]. S1 = "food good", S2 = "food not good". Unigrams alone: [food, not, good]. Adding bigrams [food good, food not, not good] makes the two sentences clearly different. In scikit-learn, `ngram_range=(1,1)` = unigrams, `(1,2)` = unigrams + bigrams, `(1,3)` = up to trigrams, `(2,3)` = bigrams and trigrams. A sentence of N tokens has N − n + 1 n-grams.

**2. As a language model (to give a sentence a probability).** By the chain rule, P(w1 … wn) = P(w1) · P(w2 | w1) · … . A **bigram model** assumes each word depends only on the previous word (the **Markov assumption**):

```text
P(w1 … wn) ≈ Π P(wi | wi−1)          with <s> at the start and </s> at the end
MLE:            P(wi | wi−1) = C(wi−1 wi) / C(wi−1)
Add-one (Laplace): P(wi | wi−1) = ( C(wi−1 wi) + 1 ) / ( C(wi−1) + V )
```

C = count in the training corpus; V = vocabulary size. **MLE** (maximum-likelihood estimate) = "count and divide".

**Why smoothing.** With MLE, any bigram never seen in training gets probability 0, and then the whole sentence gets probability 0, even if it is a perfectly good sentence. Add-one smoothing pretends every bigram was seen once more, so nothing is exactly 0 (and it takes a little probability away from seen bigrams).

> **Analogy:** MLE is a teacher who marks any answer she has never seen before as zero. Laplace gives every possible answer one free mark first.

### Ambiguity, history and three paradigms that failed (worksheet L01)

This is the L1 worksheet [Lecture L1 worksheet pp. 1–16]. The key points a marker looks for:

- **Ambiguity at every level**: word, grammar, meaning, intent (table in "Applications and challenges").
- **Rules** are brittle: "Congratulations on your promotion!" is flagged as spam because it contains the keyword "congratulations"; "I won the argument about the free upgrade" matches "won" and "free".
- **Statistics (Naive Bayes)** learns from counts but treats words independently: "The old man the boats" and "The man boats the old" look identical to it.
- **Neural / pre-trained (BERT)** generalises from pre-training (**transfer learning**: knowledge from one task reused on another) but is expensive and still fooled by rare structures. Even its POS tagger usually reads "man" in "The old man the boats" as a noun.
- **Classification is not understanding**: a model can give the right label for the wrong reason.
- Choosing a production model is a trade-off of accuracy, speed, cost and interpretability (telecom with millions of SMS → Naive Bayes; bank phishing → BERT) [Lecture L1 worksheet p. 10].

### Measuring understanding: accuracy, confusion matrix, perturbations and A/D/E failures (worksheet L02)

This is the L2 worksheet [Lecture L2 worksheet pp. 1–16].

**Confusion matrix** (2 × 2 for spam):

| | Actually SPAM | Actually NOT SPAM |
|---|---|---|
| Model said SPAM | True Positive (TP) | False Positive (FP) |
| Model said NOT SPAM | False Negative (FN) | True Negative (TN) |

```text
Accuracy  = (TP + TN) / total
Precision = TP / (TP + FP)      "of what I flagged, how much was really spam?"
Recall    = TP / (TP + FN)      "of all real spam, how much did I catch?"
F1        = 2 · P · R / (P + R)  harmonic mean of precision and recall
```

**Accuracy hides dangerous errors.** Two filters can both score 90%, but one misses a phishing message that steals money. For a rare class, a model that always says "not rare" has very high accuracy and **zero recall** [mid-term Q25]. FN is the dangerous cell for phishing ("people lose money"); FP is where "people lose trust" [Lecture L2 worksheet p. 4].

**Averages hide weak tasks.** GLUE is a benchmark of 9 tasks (SST-2 sentiment, MNLI, QQP, QNLI, RTE, MRPC, CoLA grammar, STS-B similarity, WNLI pronoun resolution). BERT scores 93.5% on SST-2 but 60.5% on CoLA and 65.1% on WNLI; the single headline GLUE score (80.5%) hides that [Lecture L2 worksheet p. 11; portal Quiz 01 (24 Aug) Q2–Q3].

**Perturbation testing** = change one word or phrase and check that the output changes (or stays) as it should [portal Quiz 01 (24 Aug) Q1]:
- **Synonym swap** ("wonderful" → "excellent"): label should **stay** (invariance test).
- **Insert negation** ("is" → "is not"): label should **flip** (directional test) [mid-term Q24].
- **Twist ending / sarcasm** ("wonderful, if you enjoy watching paint dry"): hardest; breaks models most.

**Build–break evaluation**: a high held-out score is "unproven" until independent people try to break the system, because the test set shares the training distribution and builders share blind spots [mid-term Q6].

**The A/D/E failure types** (the instructor's framework, used in nearly every quiz):

| Type | Meaning | Test | Example |
|---|---|---|---|
| **A**rchitectural | The design cannot do it, whatever the data | More data would **not** fix it | BoW labels "not good" = "good" (no word order) |
| **D**ata-driven | The design could do it, but the right training data was missing | More or better **training** data would fix it | English-only model fails on Hinglish |
| **E**valuation | The model may be fine; the metric or test set cannot show the real problem | Change **how you measure** | 97% accuracy hides 38% fraud recall |

> **Analogy:** A — a calculator cannot play music. D — a fluent English reader who never learned Hindi. E — an essay-thinker graded by an MCQ test [Lecture L1 worksheet p. 15].

> **Exam tip:** The role of the data decides the type. New data used only to **test** is an **E** response, not D [mid-term Q1]. A failure can be an **A × D interaction** when both the formula and the data are at fault [portal Quiz 02 (26 Aug) Q4]. Calibration (confidence 0.9 → right about 90% of the time), robustness (stable under perturbation) and fairness (equal performance across groups) are separate from accuracy [mid-term Q2].

## Worked examples

### Example 1 — regex word tokenisation [Sample paper Section A Q1]

**Question.** Output of `re.findall(r"\w+", "Dr. Rao's NLP-101 course costs $250!")`?

```text
Walk the string:   D r . _ R a o ' s _ N L P - 1 0 1 _ c o u r s e _ c o s t s _ $ 2 5 0 !
\w runs:           Dr | Rao | s | NLP | 101 | course | costs | 250
cut and dropped:   .  space  '  space  -  space  space  space  $  !
```

**Answer:** `['Dr', 'Rao', 's', 'NLP', '101', 'course', 'costs', '250']` — option (B). Verified by running it.

### Example 2 — the instructor's TF-IDF table [Lecture WordEmbeddings p. 4]

Corpus after preprocessing: S1 = good boy, S2 = good girl, S3 = boy girl good. N = 3.

**Step 1 — TF** (count ÷ words in the sentence):

| | S1 | S2 | S3 |
|---|---|---|---|
| good | 1/2 | 1/2 | 1/3 |
| boy | 1/2 | 0 | 1/3 |
| girl | 0 | 1/2 | 1/3 |

**Step 2 — IDF** = ln(N / df):

| Word | df | IDF |
|---|---|---|
| good | 3 | ln(3/3) = 0 |
| boy | 2 | ln(3/2) ≈ 0.405 |
| girl | 2 | ln(3/2) ≈ 0.405 |

**Step 3 — TF × IDF:**

| | good | boy | girl |
|---|---|---|---|
| Sent 1 | 0 | ½ ln(3/2) ≈ 0.203 | 0 |
| Sent 2 | 0 | 0 | ½ ln(3/2) ≈ 0.203 |
| Sent 3 | 0 | ⅓ ln(3/2) ≈ 0.135 | ⅓ ln(3/2) ≈ 0.135 |

"good" is in every sentence, so it carries no information to tell sentences apart: weight 0. (Values verified by script.)

### Example 3 — TF-IDF with raw counts and log₂ [Sample paper Section A Q2]

A term occurs 3 times in a document; N = 64 documents; df = 4.

```text
TF  = 3                      (raw count, as the question says)
IDF = log₂(64 / 4) = log₂(16) = 4
TF-IDF = 3 × 4 = 12          → option (A)
```

### Example 4 — smooth IDF [portal Quiz 02 (26 Aug) Q2]

"UPI" appears in 40 of 55 documents. Smooth IDF = ln((55 + 1)/(40 + 1)) + 1 = ln(56/41) + 1 = 0.312 + 1 ≈ **1.31**. The term is down-weighted (multiplier only ≈ 1.3), though it is a key routing word. That is why TF-IDF can do worse than BoW on a corpus where an important keyword is very common.

### Example 5 — bigram probability, MLE [Sample paper Section A Q3]

C(I) = 100, C(I want) = 20, C(want) = 50, C(want to) = 15.

```text
P(want | I) = C(I want) / C(I)     = 20 / 100 = 0.2
P(to | want) = C(want to) / C(want) = 15 / 50  = 0.3
Product = 0.2 × 0.3 = 0.06          → option (C)
```

### Example 6 — bigram model with add-one smoothing [Sample paper Section B Q2]

Corpus: "`<s>` I like NLP `</s>`", "`<s>` I like AI `</s>`", "`<s>` students like NLP `</s>`". V = 6 (I, like, NLP, AI, students, `</s>`). Find P(I like NLP `</s>`).

**Counts** (a history word is counted where it is followed by something):

| History | Count | Bigrams from it |
|---|---|---|
| `<s>` | 3 | `<s>` I: 2, `<s>` students: 1 |
| I | 2 | I like: 2 |
| like | 3 | like NLP: 2, like AI: 1 |
| NLP | 2 | NLP `</s>`: 2 |

**(a) MLE:**

| Bigram | MLE |
|---|---|
| P(I \| `<s>`) | 2/3 |
| P(like \| I) | 2/2 = 1 |
| P(NLP \| like) | 2/3 |
| P(`</s>` \| NLP) | 2/2 = 1 |
| **Product** | 2/3 × 1 × 2/3 × 1 = **4/9 ≈ 0.444** |

**(b) Add-one:** (count + 1) / (history count + 6).

| Bigram | Laplace |
|---|---|
| P(I \| `<s>`) | (2+1)/(3+6) = 3/9 |
| P(like \| I) | (2+1)/(2+6) = 3/8 |
| P(NLP \| like) | (2+1)/(3+6) = 3/9 |
| P(`</s>` \| NLP) | (2+1)/(2+6) = 3/8 |
| **Product** | (1/3)(3/8)(1/3)(3/8) = 9/576 = **0.015625** |

**(c)** Without smoothing, any unseen bigram (for example "like students") has MLE probability 0/3 = 0, so every sentence containing it gets probability 0. Add-one gives it (0 + 1)/(3 + 6) = 1/9 instead. The price: seen bigrams lose probability (here the sentence drops from 0.444 to 0.016, because V is large relative to these tiny counts). (All values verified by script.)

### Example 7 — BPE merges (new example)

Corpus word counts: hug 10, pug 5, pun 12, bun 4, hugs 5. Start from characters; base vocabulary {b, g, h, n, p, s, u} (7 symbols).

| Round | Top pair counts | Merge | Words after the merge |
|---|---|---|---|
| 1 | u g = 10+5+5 = **20**, p u = 17, u n = 16, h u = 15 | u + g → `ug` | h ug, p ug, p u n, b u n, h ug s |
| 2 | u n = 12+4 = **16**, h ug = 15, p u = 12 | u + n → `un` | h ug, p ug, p un, b un, h ug s |
| 3 | h ug = 10+5 = **15**, p un = 12 | h + ug → `hug` | hug, p ug, p un, b un, hug s |

Vocabulary after 3 merges: 7 + 3 = 10 symbols. Applying the merges in order to new words: "bug" → `b ug`, "puns" → `p un s`, "snug" → `s n ug` — no `[UNK]` needed, because every character is already in the base vocabulary. ("mug" would need `m`, which is not in this toy base; real BPE starts from all 256 bytes, so no character is ever missing.) (Merges and counts verified by script; no ties.)

### Example 8 — precision, recall, F1 for the rule-based spam filter [Lecture L2 worksheet p. 3]

Test set: 10 messages, spam = 2, 5, 6, 8. Rule-based flags 2, 4, 5, 6.

```text
TP = 3 (2, 5, 6)   FP = 1 (4: "Congratulations on your promotion")
FN = 1 (8: phishing "Verify at bit.ly/xyz")   TN = 5
Accuracy  = (3 + 5)/10 = 0.8
Precision = 3/(3 + 1) = 0.75
Recall    = 3/(3 + 1) = 0.75
F1        = 2(0.75)(0.75)/(0.75 + 0.75) = 0.75
```

The missed message (#8, phishing) is the most dangerous one, which no single number shows.

## How it is asked

- **Sample paper Section A (1 mark each, MCQ):** predict the output of `re.findall` (Q1); a TF-IDF number with stated TF and IDF definitions (Q2); a bigram product from given counts (Q3); recognise WordPiece from `##` (Q4).
- **Sample paper Section B Q1 (long, theory):** order and justify normalisation and tokenisation steps for a messy review; two risks of aggressive stop-word removal and stemming; how BPE/WordPiece helps with "gooood".
- **Sample paper Section B Q2 (long, numerical):** bigram MLE, then add-one smoothing with a given V, then explain why smoothing is needed. Show the count table, each conditional probability, and the product.
- **Mid-term (2–6 marks each, MCQ with assertion–reason or "which statements are correct"):** A/D/E classification (Q1), calibration/robustness/fairness (Q2), build–break (Q6), rules and ambiguity (Q7), Naive Bayes vs BERT on shuffled text (Q10), BPE on an unseen word (Q11), vocabulary-size trade-off (Q14), negation vs synonym perturbation (Q24), accuracy vs rare-class recall (Q25).
- **Portal quizzes 01, 02, 05:** perturbation testing, GLUE averages hiding CoLA/WNLI, coreference, word order, code-mixed failures, smooth IDF.
- Expect assertion–reason items: decide whether A is true, whether R is true, and **whether R explains A**. A true R that explains something else (e.g. "Naive Bayes is cheap to train") does not explain A.

## Exam recipe

**Preprocessing pipeline (long answer).**
1. Clean noise: strip HTML/URLs (or replace with a placeholder).
2. Lowercase (say what you lose, e.g. emphasis in "LOVE").
3. Expand contractions ("didn't" → "did not") so negation survives.
4. Map emojis/emoticons/hashtags to words (":(" → sad, "#fail" → fail).
5. Normalise elongations ("gooood" → "good") and repeated punctuation.
6. Sentence-tokenise, then word-tokenise (or subword-tokenise).
7. Remove stop words **but keep negations**; lemmatise rather than stem.
8. Justify each step for the task; end with the risks.

**TF-IDF.**
1. Write the formula exactly as the question defines TF and IDF (raw count or ratio; ln, log₂ or smooth).
2. Table of TF per word per document.
3. df per word, then IDF per word.
4. Multiply; a word in every document gets 0.

**Bigram probability.**
1. Add `<s>` and `</s>` to every sentence.
2. Count unigrams (as histories) and bigrams.
3. MLE: C(prev word) in the denominator. Laplace: + 1 on top, + V below.
4. Multiply the conditional probabilities; show the fraction and the decimal.

**BPE.**
1. Write words as characters with their counts.
2. Count adjacent pairs weighted by word count.
3. Merge the top pair everywhere; rewrite the words.
4. Repeat; vocabulary = base symbols + number of merges.

**A/D/E.** Ask: would more training data fix it? No → A. Yes → D. Is the model fine but the metric or test set misleading → E.

## Traps

- **Digits are `\w`**: `\w+` keeps "101" and "250"; it drops `$`, `.`, `'`, `-`, `!`.
- **Using the wrong log**: the instructor's notes use ln; the sample paper uses log₂; smooth IDF adds 1 inside and outside. Use the one the question states.
- **TF as a ratio vs raw count**: the instructor's TF divides by sentence length; the sample paper's TF is the raw count.
- **Bigram denominator**: it is C(previous word), not the number of sentences or the total word count.
- **Laplace denominator**: add **V**, not 1. And in Laplace, V is the vocabulary size the question gives.
- **Removing "not" as a stop word** flips sentiment. Keep negations.
- **Stem ≠ lemma**: `studi` is a stem, `study` is a lemma.
- **Calling a test-only data change "Data-driven"**: data used only to evaluate is an **E** response.
- **"Both A and R true, R explains A"** is wrong when R is true but about something else (mid-term Q10).
- **BPE does not create new merges at test time** and is deterministic; it never maps a new word to `[UNK]` (base symbols are characters or bytes).
- **Small vocabulary = longer sequences**, not shorter.

## Practice

**Q1.** (adapted from Sample paper Section A Q1) What does `re.findall(r"\w+", "I didn't LOVE it!!! #fail")` return?

<details><summary>Answer</summary>

`['I', 'didn', 't', 'LOVE', 'it', 'fail']`. The apostrophe, spaces, `!` and `#` are not word characters, so they cut the string and disappear. Note that "didn't" is split into `didn` and `t`, which is why expanding contractions before tokenising helps.

</details>

**Q2.** (new example) Four documents: D1 = "cheap loan offer", D2 = "loan approved", D3 = "cheap offer offer", D4 = "meeting today". Using TF = raw count and IDF = log₂(N/df), find the TF-IDF of "offer" in D3 and of "loan" in D1.

<details><summary>Answer</summary>

N = 4. "offer" is in D1 and D3, so df = 2 and IDF = log₂(4/2) = 1. In D3 it occurs twice: TF-IDF = 2 × 1 = **2**.
"loan" is in D1 and D2: df = 2, IDF = 1. In D1 it occurs once: TF-IDF = **1**.

</details>

**Q3.** (adapted from Sample paper Section B Q2) Same three-sentence corpus as Example 6. Compute P(`<s>` students like AI `</s>`) with MLE and with add-one smoothing (V = 6).

<details><summary>Answer</summary>

MLE: P(students | `<s>`) = 1/3, P(like | students) = 1/1, P(AI | like) = 1/3, P(`</s>` | AI) = 1/1. Product = 1/9 ≈ **0.111**.
Laplace: (1+1)/(3+6) = 2/9, (1+1)/(1+6) = 2/7, (1+1)/(3+6) = 2/9, (1+1)/(1+6) = 2/7. Product = 16/3969 ≈ **0.00403**. (Verified by script.)

</details>

**Q4.** (new example) Continue Example 7's BPE for one more round. Which pair is merged in round 4, and what does "bun" become?

<details><summary>Answer</summary>

After round 3 the words are: hug 10, p ug 5, p un 12, b un 4, hug s 5. Pair counts: p un = 12, p ug = 5, hug s = 5, b un = 4. Round 4 merges p + un → `pun`. "bun" stays `b un` (no merge for b + un yet).

</details>

**Q5.** (adapted from mid-term Q1) Classify each as A, D or E: (i) a BoW model treats "Dog bites man" and "Man bites dog" the same; (ii) an English-trained sentiment model fails on Hinglish reviews; (iii) a spam filter scores 92% accuracy but misses every phishing message; (iv) a team builds a new sarcasm test set to report the model's score.

<details><summary>Answer</summary>

(i) **A** — BoW has no slot for word order; more data cannot help. (ii) **D** — the architecture could handle it with code-mixed training data. (iii) **E** — accuracy hides the failure; per-class (phishing) recall would expose it. (iv) **E** response — the new data is used only to test, not to train.

</details>

**Q6.** (adapted from Sample paper Section B Q1) Give the preprocessing steps for "I didn't LOVE the product!!! :( #fail" in order, with a reason each, and two risks of aggressive stop-word removal and stemming.

<details><summary>Answer</summary>

1. Expand contractions: didn't → did not, so "not" survives as a token.
2. Map emoticon and hashtag: ":(" → sad, "#fail" → fail; both carry negative sentiment.
3. Lowercase: LOVE → love so it matches the vocabulary (note: the capital emphasis is lost; could add a feature for all-caps).
4. Reduce "!!!" to "!" (or keep a count as an intensity feature).
5. Word- or subword-tokenise (BPE/WordPiece handles misspellings like "gooood" by splitting into known pieces instead of `[UNK]`).
6. Remove stop words but keep "not"; lemmatise.
Risks: (1) standard stop-word lists delete "not", turning "did not love" into "love" → predicted positive. (2) Stemming chops words into non-words or merges different words, losing information the classifier needs.

</details>

## One-day revision

- **NLP** = computers reading, writing and responding to human language. Three paradigms: **rules** (brittle, every new pattern needs a rule) → **statistics** / Naive Bayes (counts, ignores order) → **neural / pre-trained** (transfer learning; expensive, hard to explain).
- **Ambiguity** at word ("bank"), grammar ("The old man the boats"), meaning ("Flying planes…") and intent ("Can you pass the salt?") levels. Other challenges: negation, sarcasm, coreference, word order, code-mixing, OOV, spelling variants.
- **Normalisation**: clean noise → lowercase → expand contractions → map emojis/hashtags → squash elongations → tokenise → stop words (keep "not") → lemmatise. Justify each step for the task.
- **Tokenisation**: sentence (watch abbreviations like "Dr.") and word. `\w+` keeps letters, digits, underscore; drops punctuation, `$`, `'`, `-`. "Dr. Rao's NLP-101 … $250!" → `Dr, Rao, s, NLP, 101, course, costs, 250`.
- **Subwords**: BPE = merge the most frequent adjacent pair, repeat; apply merges in order at test time; no `[UNK]`. WordPiece (BERT) marks continuations with `##`: un ##happi ##ness. SentencePiece treats space as `▁`, works on raw text. Small vocab = longer sequences but general pieces; large vocab = shorter sequences, rare rows, bigger layers.
- **Stemming** (rule-based chop, `studi`) vs **lemmatisation** (dictionary root, `study`, better → good).
- **Stop words**: common words removed; never remove negations for sentiment.
- **BoW**: count vector over the vocabulary; binary BoW = 1/0. Loses order, sparse, OOV, no meaning. "good" vs "not good" cosine ≈ 0.894.
- **TF-IDF**: TF = count/length (or raw count), IDF = ln(N/df) (or log₂, or smooth ln((N+1)/(df+1)) + 1). Word in all docs → 0. Mini: 3 × log₂(64/4) = 12.
- **N-grams**: features (bigrams keep local order; `ngram_range`) and language model: P(wi | wi−1) = C(wi−1 wi)/C(wi−1); Laplace (C + 1)/(C(prev) + V). Mini: 20/100 × 15/50 = 0.06.
- **Evaluation**: precision = TP/(TP+FP), recall = TP/(TP+FN), F1 = 2PR/(P+R). Accuracy hides rare-class failure. GLUE average 80.5% hides CoLA 60.5%, WNLI 65.1%.
- **Perturbations**: synonym → label stays; negation → label flips; twist endings break models most. Build–break: independent breakers.
- **A/D/E**: would more training data fix it? No → A; yes → D; the measuring is wrong → E. Test-only data = E.

## Two-hour revision

- **Exam:** `re.findall(r"\w+", s)`: digits survive, every punctuation mark is a cut. "Rao's" → `Rao`, `s`.
- TF-IDF = TF × IDF; use the question's TF (ratio or raw count) and log base. A word in every document → IDF 0.
- Bigram MLE = C(prev, word)/C(prev). Laplace = (C + 1)/(C(prev) + V). Unseen bigram → 0 without smoothing → whole sentence 0.
- BPE: count adjacent pairs × word frequency, merge the top pair, repeat. WordPiece `##` = continuation piece. SentencePiece `▁` = space.
- Stem (chop, may be a non-word) vs lemma (dictionary word).
- BoW and TF-IDF: sparse, no order, OOV, no meaning (the reasons embeddings came next).
- Precision, recall, F1; accuracy hides the rare class. A/D/E by asking "would more training data fix it?".
- **Trap:** stop-word lists contain "not"; removing it flips sentiment.
- **Trap:** test-only data is an Evaluation response, not Data-driven.

## Thirty-minute revision

- `\w+` keeps letters, digits, underscore; everything else cuts and disappears.
- TF-IDF = TF × log(N/df); 3 × log₂(64/4) = 12.
- Bigram P(b | a) = C(a b)/C(a); Laplace (C(a b) + 1)/(C(a) + V).
- BPE merges the most frequent pair; `##` = WordPiece continuation; no `[UNK]` for new words.
- Stemming chops (`studi`); lemmatisation returns a dictionary word (`study`).
- BoW loses word order: "good" and "not good" look almost the same.
- Precision = TP/(TP+FP), recall = TP/(TP+FN), F1 = 2PR/(P+R).
- A = design can't, D = data missing, E = metric or test misleading.
- Never remove "not" as a stop word for sentiment.
