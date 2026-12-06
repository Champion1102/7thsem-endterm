# NLP block 01 walkthrough v2: plan

Written before any JSON, per `research/walkthrough-v2/block-brief.md` Phase A
and `research/nlp/walk-brief.md`. Content checklist:
`subjects/nlp/notes/01-preprocessing.md` (same numbers, same wording of the
instructor's points). Every number below is recomputed by `verify_walk.mjs`.

## 1. What the exam asks

- **Sample paper Section B Q1** (long, theory), `sources/nlp/raw/NLP_Practice_Sample_Paper (1).pdf` p. 8:
  "classify reviews such as 'I didn't LOVE the product!!! :( #fail' … Describe,
  in order, the text normalisation and tokenization steps you would apply and
  justify each one. Discuss two risks of aggressive stop-word removal and
  stemming for this task, and explain how subword tokenization (BPE or
  WordPiece) helps with misspellings such as 'gooood'."
- **Sample paper Section B Q2** (long, numerical), same page: the corpus
  "<s> I like NLP </s>", "<s> I like AI </s>", "<s> students like NLP </s>";
  (a) MLE bigram P(I like NLP </s>), (b) add-one with V = 6, (c) why
  smoothing is needed. "Show all steps in numerical parts."
- **Sample paper Section A Q1–Q4** (MCQ), p. 1: `re.findall(r"\w+", "Dr. Rao's NLP-101 course costs $250!")`;
  TF-IDF with raw count and log₂ (3 × log₂(64/4) = 12); bigram product from
  counts (20/100 × 15/50 = 0.06); `[un, ##happi, ##ness]` is WordPiece.
- **Instructor's worked TF-IDF**, `sources/nlp/raw/WordEmbeddings.pdf` p. 4:
  S1 good boy, S2 good girl, S3 boy girl good; TF = count / words,
  IDF = logₑ(N / df); final table ½·ln(3/2), ⅓·ln(3/2). BoW on p. 2, n-gram
  features and the "food is (not) good" vectors on p. 3.
- **Portal mid-term** (`sources/nlp/portal/`): 9 of 25 questions on the
  L1/L2 worksheet ideas: A/D/E (Q1), calibration (Q2), build–break (Q6),
  rules and ambiguity (Q7), Naive Bayes vs BERT on shuffled text (Q10), BPE on
  an unseen word (Q11), vocabulary-size trade-off (Q14), negation vs synonym
  perturbation (Q24), accuracy vs rare-class recall (Q25).
- **Worksheets** `L1 -NLP_Worksheet_Three_Paradigms_That_Failed.pdf` (ambiguity
  p. 1–2, spam rules p. 3–7, A/D/E p. 14–15) and
  `L2_-NLP_Worksheet_Failure_Measuring_Understanding.pdf` (90 % disaster p. 1,
  precision/recall/F1 p. 2–3, confusion matrix p. 4, perturbations p. 5–8,
  GLUE p. 10–11).

The caller flagged Q1–Q2 as the likely long questions. Q2 (bigram MLE and
Laplace) is the faded worked example at the end; Q1 (pipeline) is built in
c03/c04/c07 and summed up as the exam card. TF-IDF gets a full numerical
concept (c09) because it is Section A Q2 and the instructor's own worked
example.

## 2. The beginner's starting point

Knows basic programming and school maths (fractions, logs on a calculator).
Has never seen any NLP word. Does not know: why computers need numbers, what
a token, vocabulary or corpus is, conditional probability notation, or what
precision and recall mean. Logs: ln and log₂ are read aloud in plain words
the first time ("the natural log, the ln key on a calculator").

## 3. Concepts, in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | What NLP is: three ways to build a spam filter (rules → counting → neural) | none |
| c02 | Applications, and why language is hard (ambiguity at four levels) | c01 |
| c03 | Normalisation and cleaning (the messy review) | c02 |
| c04 | Tokenisation: sentences, words, `\w+` | c03 |
| c05 | Subwords: the unknown-word problem and BPE | c04 |
| c06 | WordPiece, SentencePiece and vocabulary size | c05 |
| c07 | Stemming, lemmatisation and stop words | c04 |
| c08 | Bag of Words (and one-hot) | c07 |
| c09 | TF-IDF (instructor's table + paper variants) | c08 |
| c10 | N-grams as features | c08 |
| c11 | Bigram language model: MLE and add-one smoothing | c10 |
| c12 | Measuring a model: confusion matrix, precision, recall, F1, GLUE | c01 |
| c13 | Breaking models: perturbations, build–break, A/D/E failures | c12 |
| c14 | Exam workout: recap and the faded bigram question | all |

Limitation → fix chain told across the block: rules (brittle) → counting
(order-blind) → neural (costly); whole-word list (unknown words) → subwords;
BoW (every word equal) → TF-IDF (still order-blind) → n-grams (sparser) →
embeddings in block 02; MLE (zeros) → add-one; accuracy (hides the rare
class) → precision/recall; average (hides weak tasks) → per-task; held-out
test (shared blind spots) → perturbation and build–break.

## 4. Each concept

**c01 NLP and three paradigms.** Core: NLP turns human language into numbers
a program can learn from; people have built it three ways, each fixing the
last one's problem. Analogies considered: a translator, a new employee
learning the office, a spam guard; chosen: the spam guard (the instructor's
own L1 exercise). Build: the rule `contains "congratulations" → junk` catches
the lottery message and wrongly blocks "Congratulations on your promotion!";
counting learns spammy words but multiplies one score per word, so "Dog bites
man" = "Man bites dog"; the neural, pre-trained model reads billions of
sentences first. Timeline boxes with scores 6–7, 8–9, 9–10 out of 10. Traps:
"Naive Bayes is cheap" is true but does not explain order-blindness. Check:
why NB scores the two dog sentences the same.

**c02 Applications and challenges.** Core: every application meets the same
wall: one sentence can mean several things. Analogy: pocket dictionary vs a
friend who heard the whole sentence. Build: four cards (bank / The old man
the boats / Flying planes / pass the salt) each opening into two readings;
then the extra troubles (not good, sarcasm, "it", Hinglish, new words,
gooood, word order). Traps: thinking ambiguity is only about word meaning.
Check: which complaint exposes a coreference problem.

**c03 Normalisation and cleaning.** Core: rewrite text into one standard form
and drop noise, justified by the task. Analogy: washing and picking stones
from dal. Build: the review line is rewritten one step per reveal, the trail
kept on screen (expand contraction → emoticon/hashtag → lowercase → squash
!!! ; then noise and elongation on a second example). Trap: every step loses
something (US→us, LOVE emphasis). Check: which step must come first so
"not" survives.

**c04 Tokenisation.** Core: cut text into pieces; sentence first, then words.
Build: naive sentence split cuts after "Dr."; `split()` keeps `$250!` glued;
`\w+` walks the paper's string character by character: letter, digit,
underscore join; anything else cuts and disappears; 8 chips fly into a result
list. Traps: digits are `\w`; "didn't" → `didn`, `t`. Check: findall on the
review "I didn't LOVE it!!! #fail".

**c05 Subwords and BPE.** Core: build a list of frequent pieces so any new
word can be spelled from known pieces. Analogy: sounding out "Ru + Pay" on a
new shop board (Glove and ELMO p. 6). Build: hug 10, pug 5, pun 12, bun 4,
hugs 5 as letters; pair counts weighted by word count (u g = 20); merge,
rewrite, repeat (un = 16, hug = 15); vocabulary 7 → 10; apply merges in order
to bug, puns, snug. (Changed from the notes' "mug": `m` is not in this toy
base list; the scene says real BPE starts from all bytes.) Traps: merges are
not real word parts; no new merges at test time. Check: the round-4 merge
(p + un = 12).

**c06 WordPiece, SentencePiece, vocabulary size.** Core: cousins of BPE you
must recognise by their output; the number of merges is a trade-off. Build:
un ##happi ##ness (## = continues the previous piece; merge chosen by a
likelihood score); "I love NLP" → ▁I ▁love ▁N LP (space is a symbol, works
on raw text); a two-column table small vs large vocabulary. Trap: small
vocabulary means LONGER sequences. Check: Sample A Q4.

**c07 Stemming, lemmatisation, stop words.** Core: collapse word forms to one
base; drop very common words, but never "not" for sentiment. Analogy:
scissors vs a dictionary. Build: studies→studi, happiness→happi,
running→run, university/universe→univers; then studies→study,
better→good, was→be; then "He is a good boy" → "good boy". Trap: deleting
"not" flips the label. Check: the stem/lemma pair for "studies".

**c08 Bag of Words.** Core: one slot per vocabulary word, count per sentence.
Build: the instructor's three sentences cleaned to good boy / good girl / boy
girl good; vocabulary by frequency; one-hot rows; table filled cell by cell.
Watch out: order lost ("The food is good" [1 1 1 0 1] vs "… not good"
[1 1 1 1 1]), OOV "school", sparse, no meaning. Check: BoW vector of "girl
girl good".

**c09 TF-IDF.** Core: weight = how often here × how rare everywhere.
Analogy: the word everyone in class says tells you nothing about who is
speaking. Build: TF table cell by cell; df, N/df, ln; product table (0, 0.203,
0.135). Watch out: the question picks the formula (raw count, log₂: 12;
smooth IDF: 1.31). Check: new 4-document example, "offer" in D3 = 2.

**c10 N-grams as features.** Core: add neighbouring pairs as extra columns so
some order survives. Build: window slides over "food not good"; the
instructor's six-column table (p. 3). Watch out: N − n + 1 count, ngram_range
(2,3) has no single words, more columns = sparser. Check: ngram_range meaning.

**c11 Bigram language model.** Core: a sentence's probability is the product
of next-word chances, each estimated as count of the pair ÷ count of the
previous word; add one to every pair so unseen pairs are not zero. Build:
corpus with <s> </s>; history count table; MLE table (4/9); the unseen pair
"like students" → 0 → whole sentence 0; add-one table (9/576 = 0.015625,
unseen 1/9). Watch out: denominators (history count, + V not + 1). Check:
Sample A Q3 (0.06).

**c12 Measuring.** Core: count the four kinds of right and wrong separately.
Build: L2 test set, 10 messages, spam 2 5 6 8, rule flags 2 4 5 6 → sort
into four boxes; 2×2 table; precision 0.75, recall 0.75, accuracy 0.8, F1
0.75; GLUE table (93.5 / 65.1 / 60.5, average 80.5). Watch out: 95 % accuracy
with recall 0 on 5 phishing of 100. Check: recall of a filter that flags only
2 and 5 (0.5).

**c13 Breaking models and A/D/E.** Core: change one word on purpose; let
outsiders attack; then ask "would more training data fix it?". Build:
synonym (stay), add not (flip), twist ending (hardest); build–break; three
failure cards with the A/D/E test and the worksheet analogies (calculator,
English reader, MCQ grader). Watch out: test-only data is E, not D; A × D
can mix. Check: medical complaints fixed by adding training data → D.

**c14 Exam workout.** Recap of the pipeline answer (Q1) and the numbers card,
then the faded Q2: worked (P(<s> students like AI </s>), MLE 1/9, add-one
16/3969), one blank (P(<s> I like AI </s>): the cell P(AI | like) is "?",
revealed on Continue, 2/9 and 1/126), with support (P(<s> students like NLP
</s>): pairs and counts given, learner multiplies), check typed "2/9".

## 5. Try-it widgets

None. The engine's widgets are compiler widgets (its `regex` widget uses the
formal-language syntax with no `\w`, and `tokenizer` makes compiler tokens),
so a Try-it would teach the wrong syntax. Checks carry the interaction.

## 6. How the block ends

c11 works Q2 fully; c14 fades it: worked → one blank → supported attempt →
typed check. The exam card lists the Q1 steps with one reason each and the
two risks.

## 7. Phase D: cold self-review fixes

Read the generated `walk.json` scene by scene as a beginner (plain-text dump of
every stage label, reveal and check). Fixed in `build_walk.mjs`:

- c04-build3: the `·` used for spaces on the character tape was never
  explained. Added "A dot · marks a space."
- c07-build1: the rule example "remove -ies" would give `stud`, contradicting
  the shown `studi`. Now "-ies → -i" and "drop -ness" (Porter's actual steps).
- c10-why: the cleaned sentences keep "not" although c07 removed stop words.
  Now says "with 'not' kept", which matches the c07 watch-out.
- c11-why: "probability" appeared later (c11-build5, c11-name) without a plain
  link to "chance". Now "a chance, or probability, between 0 and 1".
- c12-build3: the F1 formula used a and b without saying what they were. Now
  "the first two answers, a and b".
- c12-name1: "positive means the model said spam" was wrong for FN. Now
  "positive means the spam class".
- c06-build3: the table row "rows per piece" was jargon. Now "training per
  piece".
- c14-check: the stage table showed the add-one column, including the
  answer. That column is now hidden in the check.
- c09-name, c12-name2: formulas were on stage before their terms were named
  (the lint caught it). They now appear with the reveal that names them.
- Earlier passes: dropped c03-picture and c06-watch (repeats), merged the two
  c13 Name-it scenes, and moved the small-vocabulary trap into c06-exam, to
  bring the walk from 118 to 115 scenes.

Left as is:

- 115 scenes, above the 110 guide. The block covers ten syllabus topics plus
  both worksheets (the mid-term spent 9 of 25 questions on them); the other
  rebuilt blocks run 92–119.
- "go + oo + od" for "gooood" is illustrative, as in the notes; the real
  split depends on the learned merges, and the scene says "for example".
- `videos.json` lists no gaps for block 01, so `gap-map.json` is `{}`.

## 8. Engine features wished for

- A Python-style regex widget (`\w`, `\s`, `re.findall` showing the list of
  matches). The `regex` widget uses formal-language syntax, so c04 has no
  Try-it.
- A small text-transform widget (type a review, toggle cleaning steps) would
  suit c03 and c07.
