# NLP block 06 walkthrough v2: plan (BERT)

Written before any JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/nlp/walk-brief.md`. Binding rules: `research/walkthrough-v2/spec.md`.
Content checklist: `subjects/nlp/notes/06-bert.md` (same numbers, same wording of
the instructor's points). Every number below is recomputed in `verify_walk.mjs`.

## 1. What the exam asks

- **Syllabus Unit 6** (`sources/nlp/raw/Syllabus.pdf`) lists 13 lines: introduction,
  encoder-only architecture, input representation (token, segment, position
  embeddings), the four special tokens, WordPiece, bidirectional self-attention,
  MLM, NSP, pre-training, fine-tuning, applications (classification, sentiment,
  NER, QA, sentence similarity), limitations, and BERT vs Transformer vs GPT.
- **Sample Paper Section A** (`NLP_Practice_Sample_Paper (1).pdf`): Q4 "un ##happi
  ##ness" is WordPiece; Q20 token table 30,000 × 768 = 23,040,000; Q21 how an NER
  head outputs tags (every token); Q22 assertion–reason, right context because no
  causal mask.
- **Sample Paper Section B Q11** (the long question): "(a) Describe the input format
  and the output layer. (b) start logits (0.1, 2.0, 0.5, −1.0, 0.0), end logits
  (−0.5, 0.2, 2.5, 0.1, 1.0): find the best answer span (start ≤ end) and its
  score. (c) Explain how the same pre-trained model is adapted for sentiment
  classification and for NER, and give two limitations of BERT." Answer: tokens
  2–3, 4.5.
- **Mid-term** (`sources/nlp/portal/mid-term.md`): Q12 (4 marks) MLM counts on 200
  tokens → 27 differ, 30 in the loss (traps 24, 27/27, 30/30); Q13 (4 marks) new
  head parameters MNLI 2,307 and NER 6,921 (traps: no bias 2,304/6,912, pooler
  counted 592,899 / 597,513); Q9 ELMo vs BERT bidirectionality; Q14 vocabulary-size
  trade-off.
- **Worksheet** (`NLP_Practice_Worksheet (2).pdf`) Section C Q7–Q9 and D Q11–Q12:
  MLM counts for N = 2,000 / 1,600, P(target ∣ not [MASK]) = 60/1760 = 0.0341,
  P(target ∣ unchanged) = 0.015/0.865 = 0.0173, loss −ln 0.4 = 0.916 with
  perplexity 2.5, softmax at a [MASK] (3, 2, 0, −1) → 0.256, loss 1.362; BERT
  epochs 4000/300 ≈ 13.3; per-class NER P/R/F1 from a confusion matrix.
- **Portal quizzes**: Quiz 09 Q1 (why BERT is not a generator), Quiz 10 Q1–Q3
  (right context changes the prediction; purpose of [CLS]; per-entity F1 for NER),
  Contest 2 Q6 (padding mask gives a padded key weight 0).
- **Instructor lecture** (`BERT .pdf`, 5 Oct): the "bank" example, "The animal
  didn't cross the road because it was tired", "The students studied [MASK]
  models", "The cat drinks milk" 80/10/10, the restaurant/pizza NSP pair, the
  sizes table, three heads, Word2Vec vs BERT, BERT vs GPT ("This one equation
  captures a huge part of the difference") and the five problems, ending "BERT →
  RoBERTa".

## 2. The beginner's starting point

- **Knows (blocks 01–05):** tokens, BPE and the ## mark (block 01), word vectors,
  Word2Vec, cosine similarity and ELMo (block 02), softmax and attention (block 04),
  the Transformer encoder and decoder, self-attention, FFN, Add & Norm, sinusoidal
  positions (block 05), precision/recall/F1 (block 01). These are "prior" glossary
  terms, reminded in plain words at first use and exempt from the Name-it rule.
- **Does not know:** why one vector per word fails, why an encoder alone is enough,
  how WordPiece actually splits (the videos only flash "##"), [PAD] and the
  attention mask (the videos skip them), the three summed embeddings, why a
  both-sides model needs a hiding game, the 15% / 80-10-10 arithmetic, NSP, heads
  and their parameter counts, span scoring, GPT (block 07 comes later).
- **Weak spots to expect:** counting only [MASK] in the loss; forgetting the random
  replacements in "differs"; bias terms; the pretrained pooler; end before start in
  QA; [CLS] for NER; "BERT has a decoder"; sinusoidal positions for BERT.

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | Why BERT: one word, many meanings | Word2Vec, ELMo (block 02) |
| c02 | Encoder-only architecture and sizes | Transformer encoder (block 05) |
| c03 | WordPiece tokenisation (full build) | tokens, BPE (block 01) |
| c04 | Special tokens and padding | c03 |
| c05 | Input representation: three embeddings summed | c04 |
| c06 | Bidirectional self-attention | c05, self-attention |
| c07 | Masked language modelling | c06, softmax |
| c08 | The 15% rule and the 80/10/10 split, with counts | c07 |
| c09 | Next sentence prediction and pre-training | c04, c07 |
| c10 | Fine-tuning and task heads | c09 |
| c11 | Applications: classification, NER, QA, similarity | c10 |
| c12 | Limitations and the fixes: RoBERTa, DistilBERT, ALBERT | c08–c11 |
| c13 | BERT vs Transformer vs GPT | c06, c12 |
| c14 | The long question (Sample B11), then the recap | all |

The syllabus puts input representation before WordPiece. I teach WordPiece first,
because the pieces are what the special tokens are added to and what the token
table looks up. Sizes sit with the architecture (as in the lecture, p. 6).

## 4. Each concept

**c01 Why BERT.** Core: a word's vector should depend on its sentence. Analogies
considered: a dictionary entry vs a reader; a name tag vs a live caption; a
chameleon. Chosen: the dictionary lists every meaning of "bank" in one entry, a
reader picks by looking at the words around it. Build: "bank" in the river and
loan sentences; one Word2Vec list for both (trap); then two different vectors
(illustrative [0.9, 0.1] and [0.1, 0.8], cosine 0.23); "it" needs "animal" on the
left and "tired" on the right; little labelled data → learn from plain text first.
Name: BERT, bidirectional, contextual embedding, pre-training, fine-tuning. Watch
out: ELMo's two separate one-way readers (shallow) vs mixing in every layer
(Mid-term Q9). Check: the two "bank" vectors. Exam: the Word2Vec vs BERT table.

**c02 Encoder-only and sizes.** Core: keep the Transformer's reading half, stack it.
Build: the pipeline text → pieces → IDs → input vectors → encoder layer × 12 → one
vector per token; inside a layer: attention → Add & Norm → FFN → Add & Norm; sizes
table (12/768/12/64 and 24/1024/16/64); the 110 M tally (23,837,184 + 12 ×
7,087,872 + 590,592 = 109,482,240). Name: encoder-only, BERT-base, BERT-large,
hidden size. Check: head size of BERT-large (64). Trap folded into the name: no
decoder.

**c03 WordPiece (gap-filling build).** Core: split a rare word into known pieces,
longest first. Analogy: Lego bricks. Build 1: the letters of `unhappiness` slide
together (group) into `un`, `##happi`, `##ness` while the matching entry of a
six-piece list is marked; `##ne` loses to `##ness` (longest wins). Build 2:
`playing` → play ##ing, `gooood` → go ##oo ##od, a symbol not in the list → the
whole word unknown. Build 3: how the list is learned: BPE merges the most frequent
pair (t+h: 30), WordPiece the highest count(ab)/(count(a)·count(b)) (q+u: 0.02 >
0.005). Name: WordPiece, subword, continuation piece, [UNK], greedy longest-match.
Watch out: vocabulary-size trade-off (Mid-term Q14). Check: `unplayable` with a
given list → un ##play ##able (trap ##a ##ble).

**c04 Special tokens and padding (gap-filling build).** Core: four reserved tokens
mark the start seat, the ends, a hidden word and fillers. Build: placeholder chips
⟨start⟩ ⟨end⟩ around one sentence, then a pair; a batch of 5 and 6 tokens gets one
⟨fill⟩ and a 1/0 row. Name: the placeholders turn into [CLS] [SEP] [PAD] (set
moves); [MASK] shown on "The cat is [MASK]"; attention mask. Watch out: the
padding mask numerically: scores (2, 1, 3) where 3 is [PAD]; without the mask
[PAD] takes 0.665; with −∞ the weights are 0.731, 0.269, 0 (Contest 2 Q6 idea).
Check: Quiz 10 Q2 purpose of [CLS].

**c05 Input representation.** Core: each token's input is the sum of three looked-up
rows. Analogy considered (address with house, street, floor); kept the plain
three-question framing instead. Build 1: three lookup tables answer which piece /
which sentence / which slot; the 4-number sum [0.2, 0.5, 0.1, 0.7] + [0.1, 0, 0.1,
0] + [0, 0.3, 0.2, 0.1] = [0.3, 0.8, 0.4, 0.8] column by column. Build 2: table
sizes 30,000 × 768 = 23,040,000; 2 × 768 = 1,536; 512 × 768 = 393,216. Name:
token, segment, position embedding, input representation. Watch out: learned not
sinusoidal; added not joined. Check: a fresh table size (32,000 × 512 =
16,384,000).

**c06 Bidirectional self-attention.** Core: no causal mask, every token sees every
token. Build: the 4 × 4 who-sees-whom grid for "The cat sat down" (16 ✓), then the
left-to-right grid (10 ✓, −∞ above the diagonal), then the copying problem (a
position that sees itself can copy the answer). Name: bidirectional
self-attention, causal mask, GPT; P(xᵢ ∣ x<ᵢ, x>ᵢ) vs P(xᵢ ∣ x₁ … xᵢ₋₁). Watch out: no
causal mask ≠ no mask ([PAD] is still masked). Check: Sample A22.

**c07 MLM.** Core: hide words, predict them from both sides. Analogy (notes):
fill-in-the-blank exercise. Build: "The students studied [MASK] models" → target
Transformer; the head h (768) → Linear → 30,000 scores → softmax; a 4-word softmax
(3, 2, 0, −1) → 0.256 → loss 1.362. Name: MLM, prediction target, logit,
perplexity; L_MLM = −Σ log P(xᵢ ∣ x∖M). Watch out: loss is −ln, and p = 0.4 gives
0.916 and perplexity 2.5. Check: −ln 0.5 = 0.693.

**c08 15% and 80/10/10.** Core: choose 15% as targets; of those 80% [MASK], 10%
random, 10% unchanged; target is always the original. Build: "The cat drinks milk"
three ways; N = 200 table (30, 24, 3, 3, differs 27, in loss 30); the four groups
of all tokens for N = 2,000 and the conditional probabilities 0.0341 and 0.0173.
Name: 80/10/10 rule, [MASK] mismatch. Watch out: the mid-term's 24 and 27/27
traps. Check: N = 1,200 → 162 and 180.

**c09 NSP and pre-training.** Core: a yes/no game on sentence pairs; both losses
added on plain text. Build: IsNext and NotNext pairs; h_CLS → Linear 768 → 2 →
softmax, logits (2.0, 0.5) → 0.818; corpus → MLM + NSP → L = L_MLM + L_NSP →
update. Name: NSP, IsNext, self-supervised. Check: NSP input format and vector.

**c10 Fine-tuning and heads.** Core: keep the body, add one small layer. Analogy:
a graduate doing a one-week job course. Build: one body, three heads ([CLS],
every token, start/end); parameter table 1,538 / 2,307 / 6,921 / 1,538. Name:
transfer learning, task head, pooler (590,592, already trained). Watch out:
Mid-term Q13 traps. Check: 5 classes and 7 tags → 3,845 and 5,383.

**c11 Applications.** Core: four task families, one body. Build: sentiment from
[CLS]; entity tags per token (label on the first piece); per-class P/R/F1 from the
worksheet's confusion matrix (macro 0.748, micro 0.759); answer span on a 3-token
passage (Paris, 5.5); similarity: cross-encoder vs bi-encoder, cosine 8/9 = 0.889.
Name: NER, extractive QA, answer span, cross-encoder, bi-encoder. Watch out: [CLS]
for NER, end before start, accuracy for NER. Check: Sample A21. Exam: the
input/output summary table.

**c12 Limitations and fixes.** Core: problem → fix → new problem (the lecture's
roadmap). Build: the instructor's five problems plus two (independent predictions,
size), with 15 of 100 tokens and 512² = 262,144 scores; the epoch arithmetic
4,000 ÷ 300 ≈ 13.3; fix 1 (training recipe: drop NSP, fresh masks, 10× data); fix 2
(6-layer student, ≈ 66 M, ≈ 97% of the score, ≈ 60% faster); fix 3 (thin embedding
tables 3,938,304 vs 23,040,000; one shared layer; sentence-order task). Name:
RoBERTa, dynamic masking, DistilBERT, knowledge distillation, ALBERT. The
variants are beyond the lecture slides (only RoBERTa is named there, p. 9); the
scenes say so. Check: which limitation RoBERTa answers.

**c13 BERT vs Transformer vs GPT.** Build: three diagrams (encoder + decoder, encoder
only, decoder only) with their equations; the comparison table row by row. Name:
decoder-only, next-token prediction, autoregressive. Watch out: Quiz 09 Q1 ("more
context is better"). Check: Sample-style row matching.

**c14 Faded worked example + recap.** Worked: notes Practice 3 (span 3–4, 4.5, with
the end-before-start trap). Blanks: Sample B11 5 × 5 grid (2–3, 4.5). Support: a
fresh passage with the row-best shortcut (2–4, 3.5). Then parts (a) and (c) in
words, the answer layout, a check (3–3, 3.2 with the 5.0 trap), two recap
screens and the exam card.

## 5. Try-it widgets

None. The engine's widgets are compiler widgets (tokenizer, regex, dfa, grammar).
The `tokenizer` widget tokenises source code, not WordPiece, so it would teach the
wrong thing. The WordPiece build uses `group` moves on character elements instead.

## 6. How the block ends

c14 takes the learner from a fully worked span grid, to the sample paper's own
grid with blanks (each row asked before it appears), to a fresh passage with only
prompts, then the written parts (a) and (c), the six-step answer layout, a fresh
check, the recap and the exam card.

## 7. Phase D: cold self-review

Re-read only `walk.json`, scene by scene, as a beginner who saw nothing else.
Fixed in `build_walk.mjs`:

- c01-name: "Bidirectional" appeared in reveal 1 (spelling out the name) before the
  term was named in reveal 2. Both are now bolded in reveal 1.
- c04-exam, c06-exam, c06-check: used "MLM" before concept 7 names it. Reworded
  ("a hiding game (concept 7)"; the A22 assertion now says "when a word is hidden").
- c10-exam: "NER" on the stage before c11 names it. Now "9 tags".
- c12-check and c13-build2: "decoder-only" and "next-token prediction" before c13
  names them. Now "keeps only the decoder" and "predicting the next word".
- c12-name: the "only RoBERTa is in the lecture slides" note showed RoBERTa before
  it was named; it now appears with reveal 1. ALBERT's three textbook phrases are
  now tied back to the build ("its thin tables are called factorised embeddings…").
- c03-why: the whole-word list said "30,000 words", which clashed with the 30,000
  WordPiece pieces named later. Now "a fixed list of whole words".
- c11-build1: h_CLS had no plain reading. Now "the [CLS] vector, h_CLS".
- c08-watch: "27 and 27: forgot that unchanged count" was unclear. Now "unchanged
  are still predicted".
- c06-build2: the reason line started as "?"; now "allowed cells: count them".
- c11-build4: the cross-encoder code chip overflowed its box; split into a short
  code line and a label. c06-watch: the two-masks line overflowed; now a label.
- Word budgets: c03-build1 (109 → 78), c12-build1 (105 → 86), c11-build3/4 and
  c01-name trimmed to ≤ 90; c13-exam raised to 40.

Kept on purpose:
- mlm4's total shows 28.843, the sum of the shown exponentials, as the notes do
  (the unrounded sum is 28.842). The verifier checks the shown-sum.
- The variants (DistilBERT, ALBERT figures) are beyond the lecture slides; their
  scenes' footnotes say so, and the name scene says only RoBERTa is in the slides.
- No gap-map entries: `videos.json` lists no gaps for block 06. WordPiece (c03)
  and [PAD] with the attention mask (c04) are nonetheless taught with full builds,
  since the videos only touch them.
