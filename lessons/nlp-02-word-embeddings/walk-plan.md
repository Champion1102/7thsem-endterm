# NLP block 02 walkthrough plan: word embeddings

Written before any JSON, per `research/walkthrough-v2/block-brief.md` phase A and
`research/nlp/walk-brief.md`. The content checklist is
`subjects/nlp/notes/02-word-embeddings.md`; every number below matches it.

## 1. What the exam asks

Evidence (all paths under `sources/nlp/`):

- `raw/Syllabus.pdf`, Unit 2 lists nine topics: introduction to word
  representations; one-hot encoding and its limitations; word embeddings;
  Word2Vec (CBOW, skip-gram, context window, negative sampling); GloVe;
  Word2Vec vs GloVe; contextual word embeddings; ELMo; static vs contextual.
  "Preparation Guidelines" names word embeddings and similarity measures as
  numerical sources and says "pay attention to the mathematical workings of
  Word2Vec … cosine similarity".
- `raw/NLP_Practice_Sample_Paper (1).pdf` p. 2, Section A:
  - Q5: Word2Vec parameters, V = 20,000, d = 100, W (V × d) and W′ (d × V) →
    4,000,000.
  - Q6: skip-gram with k = 5 negatives → 6 output vectors updated.
  - Q7: assertion–reason on GloVe's weighting function (both true, R explains A).
  - Q8: which statement about ELMo is correct (bidirectional LSTM LM, whole sentence).
- Same paper, Section B (long answers):
  - Q3: king = (5, 3), man = (2, 1), woman = (1, 3); v = king − man + woman;
    cosine with queen/prince/castle; two reasons analogies fail; how Word2Vec
    and GloVe train differently.
  - Q4: ELMo for "bank" in two sentences; architecture (character input,
    biLSTM layers, task weighting); static vs contextual on polysemy, memory,
    inference cost.
- `portal/mid-term.md`:
  - Q3: static-embedding failure points; the learner scored 0/2.
  - Q4: why embeddings beat one-hot; dimensions are not hand-assigned.
  - Q5: skip-gram vs CBOW for rare words.
  - Q8: ELMo input-layer vs top-layer vectors; the learner scored 0/2.
  - Q9: ELMo's bidirectionality is shallow; BERT's is deep.
- `portal/03-bpe-word2vec.md`, `04-embeddings-elmo.md`: Gensim `sg=1`;
  analogy geometry; credit/charge as polysemous words; ELMo's character
  encoder and OOV words.

Expected working on paper:

- the analogy vector, then for each candidate the dot product, both norms and
  the cosine;
- 2Vd, written as two products;
- k + 1;
- a co-occurrence grid with row totals;
- the ELMo architecture in three numbered parts, followed by a comparison table.

## 2. Beginner's starting point

From block 01 the learner knows tokens, bag of words and TF-IDF as counting
methods. They do not know vectors as geometry, dot products, square-root
lengths, softmax, sigmoid, logs as a loss, neural-network weights or LSTMs.
LSTMs come in block 03, so ELMo has to describe an LSTM in one plain sentence
("reads one word at a time and carries a memory").

## 3. Concepts in teaching order

| # | Concept | Needs |
|---|---|---|
| c01 | Word representations: two families | block 01 counting |
| c02 | One-hot encoding and its four limits | c01 |
| c03 | Word embeddings (dense, learned, analogy offsets, pre-trained) | c02 |
| c04 | Cosine similarity (numerical) | c02 dot product, c03 |
| c05 | Word2Vec's game and the context window (pair counting) | c03 |
| c06 | CBOW: the network, averaging, where the vectors live | c05 |
| c07 | Skip-gram, and CBOW vs skip-gram | c06 |
| c08 | Word2Vec parameter count 2Vd | c06 |
| c09 | Negative sampling (k + 1, sigmoid, loss, 3/4 power) | c06–c08 |
| c10 | GloVe: co-occurrence matrix and P(j given i) | c05 window |
| c11 | GloVe's weighting and cost; Word2Vec vs GloVe | c09, c10 |
| c12 | Contextual embeddings: polysemy, static vs contextual | c04, c11 |
| c13 | ELMo | c12 |
| c14 | The long question, faded (Sample B Q3), plus the block recap | all |

Syllabus coverage:

- "Context window" (the only `gaps` item in `subjects/nlp/videos.json`) gets
  its own Build scenes in c05.
- Word2Vec vs GloVe is the comparison scene in c11.
- Static vs contextual is built in c12 and restated in the c13 exam card.

## 4. Per concept

**c01 Word representations.**
- Core idea: a model can only do arithmetic, so each word needs numbers.
  There are two ways to choose them: count, or learn.
- Analogy: none needed, because the review sentence is concrete.
- Build: the two family boxes fill in (counting: BoW, TF-IDF; learning: reads
  text and adjusts), then good/excellent shows why learning matters.
- Trap: thinking TF-IDF knows that "good" ≈ "excellent".
- No check; the concept is small. Exam: her diagram's split.

**c02 One-hot.**
- Core idea: one slot per vocabulary word; a 1 in your own slot.
- Analogies considered: lockers, roll numbers, seats. They add nothing; her
  D1–D3 example is concrete enough.
- Build:
  - the 7 × 7 table row by row;
  - D1 as a 4 × 7 grid next to D3 as 3 × 7 (no fixed size);
  - 49,999 zeros (sparse);
  - "Burger" has no column (OOV);
  - food·Pizza = 0, computed position by position (no meaning).
- Traps: 7 × 4 instead of 4 × 7; believing one-hot shows similarity.
- Check: why it cannot show good is closer to great.

**c03 Word embeddings.**
- Core idea: short dense learned lists where closeness means similar meaning.
- Analogies considered: city map (shops cluster), library shelves, a seating
  plan. Chosen: the city map, which is also in the notes.
- Build:
  - her Gender/Royal/Age/Food table, row by row;
  - King − Boy + Girl on three dimensions = (1.08, 0.96, 0.74), nearest Queen;
  - doctor and nurse share their neighbours, banana does not.
- Name: embedding, dense, dimension, distributional hypothesis. A second Name:
  pre-trained, transfer learning.
- Watch out: dimensions are not hand-labelled (mid-term Q4 R3).
- Check: why doctor is near nurse.

**c04 Cosine.**
- Core idea: compare direction, not length.
- Analogy: two arrows pointing the same way.
- Build:
  - a = (3, 4), b = (4, 3): 12 + 12 = 24, both lengths 5, 24/25 = 0.96;
  - angle table: 0° → 1, 45° → 0.7071 (distance 0.29), 90° → 0.
- Watch out: raw dot product picks a long, wrong vector (5 > 2, but cosine
  0.7071 < 1).
- Check: (1, 2) and (2, 4) → 1.

**c05 Word2Vec's game and the window** (the gap item).
- Core idea: fill-in-the-blank on raw text; the weights become the vectors.
- Analogy: "Claim your ___ now" (her worksheet).
- Build: pick "free", light 2 neighbours on each side, make 4 pairs; then the
  count table 2 + 3 + 4 + 3 + 2 = 14.
- Watch out:
  - window = 2 per side (Gensim) vs her "window size = 5" span;
  - do not multiply 2 × w × n.
- Check: window 1 → 8.

**c06 CBOW.**
- Core idea: context words in, centre word out. The input table's rows are
  the embeddings.
- Build:
  - her iNeuron rows (3 training rows);
  - the network drawn box by box (one-hot picks a row, then average, second
    table, chances);
  - the worksheet's averaging [0.20, 0.30, −0.03] vs free [0.2, 0.5, −0.1];
  - the iNeuron row [0.92, 0.44, 0.25, 0.36, 0.45] and the average-Word2Vec
    message vector [0.20, 0.35, −0.05].
- Name: CBOW, input matrix, hidden layer, output matrix, softmax.
- Check: which input row predicts "To".

**c07 Skip-gram.**
- Core idea: flip the game; the centre word guesses each context word.
- Build:
  - free → 4 separate guesses (these are the 14 pairs);
  - rare-word comparison table (one averaged guess vs several updates).
- Watch out: her slide says small data → CBOW; her graded mid-term Q5 says
  skip-gram is better for rare words and small data. Teach the graded answer
  and its mechanism.
- Check: the rare-word choice with its reason.

**c08 Parameters.**
- Build: 35 + 35 = 70 for her network, then 2,000,000 + 2,000,000 = 4,000,000.
- Watch out: the distractors 2,000,000 (one matrix), 20,100 (adding),
  400,000 (dropped zero).
- Check: 50,000 × 300 → 30,000,000.

**c09 Negative sampling.**
- Core idea: a few yes/no questions instead of a 20,000-way choice.
- Analogy: asking a few yes/no questions instead of checking every word in
  the dictionary.
- Build:
  - one positive and 5 negatives → 6 vectors changed;
  - the squash curve: 2 → 0.881, 0 → 0.5, −1 → 0.269;
  - a k = 2 loss table: 0.127 + 0.313 + 0.974 = 1.414;
  - noise shares 81/16/1 → 27/8/1 → 0.750/0.222/0.028.
- Name: negative sampling, positive pair, negative sample, sigmoid, loss.
- Check: k = 10 → 11.

**c10 GloVe counts.**
- Core idea: count every pair over the whole corpus first, then fit vectors.
- Build:
  - the window-1 grid cell by cell (I–love becomes 2);
  - row totals and P(I | love) = 2/4;
  - the window-2 grid, where Python and Java get identical rows;
  - the ice/steam ratios (cited from the GloVe paper).
- Watch out: her board divides 2/2 = 100%. Use the row total and state it.
- Check: P(Python | love) = 0.25.

**c11 GloVe weighting, cost, and the comparison.**
- Build:
  - target: dot + biases ≈ log X; X = 4 gives a squared error of 0.149;
  - f table: 1 → 0.032, 4 → 0.089, 10 → 0.178, 50 → 0.595, 100 → 1,
    1,000 → 1;
  - the weighted error 0.0133.
- Name: weighting function, cost function J.
- Watch out: the comparison table; both still give one fixed vector per word.
- Check: Sample A Q7 (assertion–reason).

**c12 Contextual.**
- Core idea: one vector per occurrence, made after reading the sentence.
- Analogy: pocket dictionary vs a friend who heard the sentence (her lecture).
- Build:
  - lookup gives the same row, so cosine = 1.0;
  - a reader gives different vectors (about 0.5–0.7 in her run);
  - the cost comparison table.
- Name: polysemy, static, contextual.
- Check: credit/charge (Quiz 04 Q1).

**c13 ELMo.**
- Build:
  - letters group into a starting vector (same for both "bank"s; RuPay
    still works);
  - forward and backward readers reach "charge" and are joined;
  - weighted mix 0.2·h0 + 0.3·h1 + 0.5·h2 = (1.2, 1.6).
- Two Name scenes: ELMo, language model, character encoder; then LSTM, biLM,
  shallow bidirectionality.
- Watch out: mid-term Q8 and Q9, plus negation and sarcasm.
- Check: the Q8 prediction.

**c14 The long question.**
- Why: Sample B Q3 in full.
- Build 1: fully worked (queen 1.000, prince 0.766, castle −0.419).
- Build 2: faded. france : paris :: italy : ? gives v = (2, 3); rome is
  worked; milan is left blank for the learner and then revealed (0.789).
- Name: the four-step recipe.
- Watch out: part (c), why analogies fail, and the training difference.
- Check, done with support: pasta → 0.496.
- Recap: the chain and the numbers card. Exam line.

## 5. Try-it widgets

None. The engine's widgets (tokenizer, regex, dfa, grammar) do not fit vector
arithmetic. The faded example's paper step in c14 plays that role.

## 6. How the block ends

c14 takes the learner through Sample B Q3 three times:

1. fully worked;
2. with the milan row blank, done on paper before it is revealed;
3. the learner computes the pasta cosine as a typed check.

The recap then lists every numerical recipe of the block (2Vd, k + 1, pair
counting, P(j | i), f(x), cosine).

## 7. Cold self-review (phase D) fixes

I re-read `walk.json` cold, scene by scene, as a beginner who has seen
nothing else. Fixed:

- **c02-exam:** "over-fitting" appeared in the exam line without a
  definition. c02-build3 now names it where the wasted zeros are shown.
- **c03-build1:** "Apple and Mango score about 0.95 and 0.91" did not say
  which row was which. It now says Age 0.95 and Food 0.91.
- **c07-build2 (early draft):** the column header "skip-gram" appeared
  before the Name-it scene. The table now says "flipped game", and the exam
  scene uses a twin table headed "skip-gram".
- **c09-build2:** "output vector" was used without saying what it is. It
  now says "its column of W′".
- **c09-name:** the loss is written with log, but the build used −ln. The
  scene now says "log means ln".
- **c08-build2:** the bias remark assumed the learner knew what a bias is.
  It now says "one extra number per output word".
- **c12:** the chain mentioned ELMo, and the exam line "GloVe paper"
  appeared before those terms were named. Both were reworded.
- **c13-name1:** "Embeddings from Language Models" came before "language
  model" was named. The two reveals were swapped.
- **c13-watch:** "which scored 0/2" now reads "scored 0/2 last time", so it
  is clearly the learner's own mid-term result.
- **c05-name:** cut a sixth highlight.
- **c02-name and c11-check:** an overlap and an element running off the stage
  (caught by the verifier).

Left as they are:

- Four exam lines run to 30–33 words in one sentence. Each is the model
  answer the learner should copy, so splitting it would hide its structure.
- c09-build2's sigmoid curve is shown as three table values, not a plotted
  curve. The engine has no plot stage.
