# NLP block 07 walkthrough v2: plan (GPT)

Written before any JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/nlp/walk-brief.md`. Binding rules: `research/walkthrough-v2/spec.md`.
Content checklist: `subjects/nlp/notes/07-gpt.md` (same numbers, same wording of the
instructor's points). Quiz bank: `subjects/nlp/quiz/07-gpt.js`. Every number below is
recomputed in `verify_walk.mjs`.

## 1. What the exam asks

All in `sources/nlp/`. No end-semester weights are published.

| Source | Question | What a full answer shows |
|---|---|---|
| `raw/NLP_Practice_Sample_Paper (1).pdf` Section B Q12 (p. 8) | "A GPT-style model outputs the logits (3, 1, 0, −1) … (a) probabilities at T = 1 (use e^3 = 20.09 …) (b) at T = 0.5 (use e^6 = 403.4 …) (c) Which tokens are kept by top-p sampling with p = 0.9 in each case? (d) Explain when you would prefer greedy decoding, top-k and top-p." | a table of e^(z/T), the sum, each p; the running total for top-p; renormalised kept probabilities; the use-case paragraph. **The block's long numerical.** |
| same, Section B Q8 | "Trace one generation step and one training step of a Transformer decoder block … why teacher forcing allows parallel training while inference remains sequential." | the decoder flow; the mask; teacher forcing; the KV cache |
| same, A19 | KV cache, 32 layers, 32 heads, head dim 128, fp16, 2,048 tokens | 1 GB (traps: forget ×2 for K and V, or the bytes) |
| same, A23 | loss 0.693 nats → perplexity | 2 (trap: 0.693) |
| same, A24 | NumPy top-k code, p = (0.4, 0.3, 0.2, 0.1), k = 2 | `[0.571 0.429 0. 0.]` (trap: forget to renormalise) |
| same, A25 | temperature limits | T → 0 greedy, T → ∞ uniform |
| same, A26 | GPT-3 learns a task from examples in the prompt | in-context (few-shot) learning |
| same, A22 | BERT uses right context because no causal mask | the GPT vs BERT contrast |
| `portal/09-bert-masked-lm.md` Q1 (3 marks) | why GPT, not BERT, for generation | train–inference mismatch argument |
| `portal/c2-contest2.md` Q6 (3 marks) | token 3, scores [4, 2, 6, 8], d_k 4, padding + causal mask | [1.762, 2.000] (A forgets padding, C forgets √d_k, D no mask) |
| `portal/c2-contest2.md` Q1 | causal mask breaks permutation equivariance | order can leak in |
| `raw/GPT .pdf` (The Illustrated GPT-2) pp. 3–19 | keyboard analogy, sizes, top-k = 40, mask figure "robot must obey orders", −1 billion, KV storage | the instructor's own wording and figure |
| `raw/LLM_Lecture_Notes…pdf` pp. 2, 14 | token loss example "A tree can overfit when it" (0.20, 0.80, 0.50); perplexity formula | mean 0.842, PPL 2.32 |

The syllabus guidance lists Transformers and evaluation metrics (perplexity) among numerical
areas, and asks for architecture comparisons and limitations → fixes.

## 2. The beginner's starting point

- **Knows (blocks 01–06), reminded in plain words at first use:** token, BPE, embedding,
  vector, dot product, attention, self-attention with query/key/value, the Transformer's
  encoder and decoder, cross-attention, positional encoding, feed-forward network, residual
  connection and layer normalisation (block 05), BERT and [MASK] (block 06), parameter,
  matrix, fine-tuning. These are PRIOR glossary terms, exempt from the Name-it rule.
- **Does not know:** what a language model is, logits, softmax over a vocabulary (they met
  softmax for attention weights only), the generation loop, why the decoder alone suffices,
  the causal mask as numbers, cross-entropy and perplexity, any decoding strategy, the KV
  cache, the history of GPT, in-context learning.
- **Weak spots to expect:** temperature direction (low T = sharper), forgetting to
  renormalise, top-p stopping one token early, perplexity = loss, mask after softmax, the
  factor 2 in KV memory, "GPT masks words like BERT".

## 3. Concepts in teaching order (14)

| # | Concept | Syllabus items | Prerequisite |
|---|---|---|---|
| c01 | Next-token prediction: from scores to probabilities | 1 Introduction to GPT, 4 Next-Token Prediction, 8 Softmax | token, vector |
| c02 | Autoregressive generation | 3 Autoregressive Language Modelling | c01 |
| c03 | The decoder-only architecture | 2 Decoder-only Transformer architecture (+ GPT-2 sizes, output head) | c01, block 05 |
| c04 | GPT input representation | 6 GPT input representation | c03 |
| c05 | Causal masked self-attention, with a numeric mask | 5 Causal Masked Self-Attention | c03, block 05 |
| c06 | The training objective and cross-entropy | 7 GPT training objective, 8 Cross-Entropy Loss | c01, c05 |
| c07 | Perplexity | 9 Perplexity | c06 |
| c08 | Greedy decoding and beam search | 10 Greedy Decoding (+ beam search, asked by the lead) | c01, c02 |
| c09 | Temperature sampling | 10 Temperature Sampling | c01, c08 |
| c10 | Top-k and top-p sampling | 10 Top-k, Top-p (Nucleus) | c09 |
| c11 | Training vs inference, and the KV cache | 11 Training vs Inference, 12 KV Cache | c05, c06 |
| c12 | Evolution of GPT and in-context learning | 13 Evolution of GPT models (**video gap**: full Build scenes), zero/one/few-shot | c01–c11 |
| c13 | GPT vs BERT | the comparison (Syllabus Unit 6 item 13, Portal Quiz 09 Q1, A22) | c03, c05 |
| c14 | The long question (faded) and the exam card | B Q12 end to end; recap | all |

Softmax is re-named in c01 (it is the output layer here, over the whole vocabulary), so the
attention concept c05 can use it.

## 4. Each concept

**c01 Next-token prediction.** Core: the model scores every word it knows, turns the scores
into chances that add to 1, and the top chance is its guess. Analogies considered: phone
keyboard suggestions (the instructor's, chosen), a quiz contestant buzzing, autocomplete in
search. Build: prompt chips "A robot may not" (the First Law of Robotics, the lecture's
running text) → four candidate words with scores (2, 1, 0.5, −1) → exp column → total 12.124
→ divide → (0.609, 0.224, 0.136, 0.030). Real GPT-2 does this over 50,257 tokens. Name:
language model, vocabulary, logit, softmax. Watch out: probabilities, not a single word,
come out. Check: biggest logit → biggest probability; and the sum is 1. Yaad rakho: "score
→ e^score → total se divide".

**c02 Autoregressive generation.** Core: the chosen word is appended and the whole thing is
fed back in. Analogy: tapping the keyboard's middle suggestion again and again (lecture).
Build: three loops "A robot may not" → injure → a → human, chips appear one per reveal; then
the chain rule with probabilities 0.609 × 0.7 × 0.8 = 0.341; then the stop rule
(<|endoftext|> or 1,024 tokens). Name: prompt, autoregressive, chain rule, context window.
Watch out: GPT-2 does not re-read old tokens in light of new ones. Check: what is the input
at step 3.

**c03 Decoder-only architecture.** Core: GPT keeps only the Transformer's decoder stack, and
each block loses its cross-attention layer because there is no encoder to look at. Analogy:
a storyteller who talks from memory, no source text to consult. Build (elements): the
original encoder | decoder picture, encoder dims away, cross-attention struck (trap tone),
what's left: masked self-attention → feed-forward with Add & Norm; stack 12 times; top
vector × embedding matrixᵀ → 50,257 scores → softmax. Then the GPT-2 sizes table (12/24/36/48
blocks; 768/1024/1280/1600). FFN 768 → 3,072 → 768. Name: decoder-only, masked
self-attention (named here, built in c05), model dimension. Watch out: every block has its
own weights. Check: which layer is removed.

**c04 Input representation.** Core: each token becomes its row of the token table plus the
row of the position table. Analogy: a name badge plus a seat number. Build: "robot" → token
id → a row of 768 numbers (show 4); position 2 → its row; add cell by cell on a 4-number toy
(0.2, −0.1, 0.5, 0.3) + (0.0, 0.1, −0.2, 0.1) = (0.2, 0.0, 0.3, 0.4). Then parameter counts
50,257 × 768 = 38,597,376 and 1,024 × 768 = 786,432; weight tying. Name: token embedding,
position embedding, weight tying. Watch out: no segment embeddings, no [CLS]/[SEP] (BERT);
learned positions, not sinusoids. Check: the position-table size for GPT-2 Small.

**c05 Causal masked self-attention.** Core: before softmax, put −∞ in every score where the
key is to the right of the query, so the future gets weight exactly 0. Analogy: reading a
story with a card covering the rest of the page. Build (table): the lecture's own 4 × 4 score
table for "robot must obey orders" (GPT p. 18), the mask turning cells above the diagonal
to −∞ one row at a time, then each row's softmax: (1), (0.423, 0.577), (0.244, 0.383,
0.372), (0.263, 0.277, 0.171, 0.288). Then the why: in training all positions run at once,
so without the mask position t could copy token t+1. Then Contest 2 Q6 (padding + causal):
(1, 3) → (0.119, 0.881) → [1.762, 2.000]. Name: causal mask. Watch out: mask before softmax,
not after (after: (0.107, 0.787, 0) sums to 0.893); the lecture figure's 48%/52% is
illustrative, the exact softmax is 42%/58%. Check: a fresh row (1, 1, 5, 2) for token 2 →
(0.5, 0.5, 0, 0).

**c06 Training objective.** Core: at every position the right answer is simply the next
word of the text; the loss is −ln of the chance given to it. Analogy: a fine for being
surprised. Build (table): "A tree can overfit when it" (LLM notes p. 2): P = 0.20, 0.80,
0.50 → −ln → 1.609, 0.223, 0.693 → mean 0.842; a −ln p ladder (1, 0.8, 0.5, 0.25, 0.1).
Then teacher forcing: the true previous words go in, not the model's guesses, and with the
mask one pass gives a loss at every position. Name: cross-entropy loss, language-modelling
objective, teacher forcing, self-supervised. Watch out: natural log; loss is about the
correct token only. Check: −ln 0.5.

**c07 Perplexity.** Core: e to the mean loss = how many words the model was "choosing
between". Analogy: a multiple-choice paper with that many equally likely options. Build:
0.842 → e^0.842 = 2.32; check with 1 / geometric mean; 0.5, 0.25, 0.125 → mean ln 4 → 4;
uniform over V → V; perfect → 1. Name: perplexity. Watch out: PPL ≠ loss; same tokenizer
and test set; not truthfulness. Check: A23 (0.693 → 2).

**c08 Greedy and beam search.** Core: greedy always takes the top word; beam search keeps
the B best partial sentences and compares whole-sentence probabilities. Analogy: hiking by
always taking the steepest-looking path vs sending two scouts. Build: a tiny tree (new
example) "The robot" → will 0.5 / can 0.4 / is 0.1; will → obey 0.4, help 0.35, stop 0.25;
can → obey 0.9, help 0.1. Greedy: will obey 0.5 × 0.4 = 0.20. Beam B = 2: keeps {will, can},
expands, scores 0.20, 0.175, 0.125, 0.36, 0.04 → best can obey 0.36. Name: decoding
strategy, greedy decoding, beam search, beam width. Watch out: greedy loops (keyboard); beam
gives safe but bland text in open chat. Check: why beam found a better sentence.

**c09 Temperature.** Core: divide every logit by T before softmax; small T sharpens, large T
flattens. Analogy: a volume knob on the differences between scores. Build (table): the c01
logits (2, 1, 0.5, −1) at T = 1, 0.5, 2 → (0.609, 0.224, 0.136, 0.030), (0.842, 0.114,
0.042, 0.002), (0.434, 0.263, 0.205, 0.097), column by column with z/T shown. Name:
sampling, temperature. Watch out: getting the direction backwards; T → 0 greedy, T → ∞
uniform (A25); T never changes training. Check: A25.

**c10 Top-k and top-p.** Core: cut the list, then rescale what is left so it adds to 1.
Top-k keeps a fixed number; top-p keeps the smallest top group whose total reaches p.
Analogy: a shortlist of a fixed 3 candidates vs "enough candidates to cover 80% of votes".
Build (table): A24 (0.4, 0.3, 0.2, 0.1), k = 2 → 0.571, 0.429; top-p 0.75 running total
0.4 → 0.7 → 0.9 → keep 3 → 0.444, 0.333, 0.222. Then adaptivity on c09's two
distributions: p = 0.8 keeps 2 at T = 1 (0.609 → 0.834) but 1 at T = 0.5 (0.842). GPT-2 used
k = 40. Name: top-k sampling, top-p sampling, renormalise. Watch out: forgetting to
renormalise (A24 option C), stopping before the crossing token. Check: top-p 0.5 on A24.

**c11 Training vs inference and the KV cache.** Core: training sees the whole true sentence
and runs every position in parallel; generation must wait for each word; the KV cache stops
recomputing old keys and values. Analogy: a shopkeeper's running bill. Build: comparison
table row by row (input, positions, batch 512 vs 1, weights updated vs frozen, speed-up);
then the cache: step 4 computes K, V only for the new token; work count 1+2+3+4 = 10 vs 4,
and 500,500 vs 1,000 for 1,000 tokens; then the memory formula on A19: 2 × 32 × 32 × 128 ×
2,048 × 2 = 1,073,741,824 bytes ≈ 1 GB. Name: inference, KV cache. Watch out: the factor 2,
the bytes; only K and V are cached, not Q. Check: GPT-2 Small cache (36 MiB).

**c12 Evolution of GPT and in-context learning (gap: full Build scenes).** Core: each GPT
was the same recipe, scaled up, and each scale-up unlocked a new way to use it. Analogy: the
same school syllabus taught to a student who reads 10× and then 100× more books. Build:
a timeline row by row — GPT-1 (2018, 117 M, 12 layers, 512-token context, books; pre-train
then fine-tune per task) → GPT-2 (2019, 1.5 B, 48 layers, 1,024 tokens, 40 GB WebText;
zero-shot from the prompt) → GPT-3 (2020, 175 B, 96 layers, 2,048 tokens; few-shot in the
prompt, no weight updates) → InstructGPT / ChatGPT (2022; SFT + RLHF to follow
instructions) → GPT-4 (2023; text and image input; size not published). The size jumps
(about 13× and 117×). Then the three prompt styles on GPT-3's own translation example
(cheese → fromage; sea otter → loutre de mer). Name: fine-tuning reminder, zero-shot,
one-shot, few-shot, in-context learning, RLHF, multimodal. Watch out: in-context learning
changes no weights. Check: A26.

**c13 GPT vs BERT.** Core: same Transformer parts, opposite choices: BERT reads both sides to
understand; GPT reads left only to write. Analogy (notes): a crossword solver vs a
storyteller. Build: the comparison table row by row (stack, attention, pre-training task,
output, autoregressive, best at, input extras); then Portal Quiz 09 Q1's argument
(train–inference mismatch). Name: encoder-only, bidirectional, train–inference mismatch.
Watch out: "BERT uses more context so it is better at everything". Check: A22-style.

**c14 The long question and the exam card.** Worked: B Q12 (a) at T = 1 with the printed
exponentials, then (c) top-p 0.9 keeps {A, B} → 0.881, 0.119. Blanks: B Q12 (b) at T = 0.5
(each column asked before it is shown) and its top-p (keeps A only). Support: a fresh
question, logits (1, 0, −1, −2) at T = 1 and T = 2 with p = 0.8, prompts only. Then part (d)
in words, the answer layout, one check, the recap screen and the exam card.

## 5. Try-it widgets

None. The engine's widgets are compiler widgets (tokenizer, regex, dfa, grammar). Softmax,
temperature and top-p are better as "your turn" reveals on paper, the way the exam is set.

## 6. How the block ends

c14 takes the learner from a fully worked B Q12(a)(c), to B Q12(b)(c) with each column asked
before it is shown, to a fresh question with only prompts, then part (d) in words. Then the
six-line answer layout, a check, the recap and the exam card.

## 7. Changes made while writing

- The first build had 116 scenes. To meet the 110 cap, six scenes were cut: the pictures
  for c04, c05, c09, c11 and c12, and the −ln ladder in c06. Three of those analogies were
  kept as one clause inside a Build reveal: the badge and seat (c04-why), the contrast knob
  (c09-build1) and the running bill (c11-build2).
- The recap screens sit inside c14, after its check and before the exam card. The verifier
  ranks `recap` between check and exam for this reason.

## 8. Phase D: cold self-review

I re-read only `walk.json`, scene by scene, as a beginner who has seen nothing else. These
fixes are in `build_walk.mjs`:

- c01-name: the stage showed `z₁ … z_V` with no reading, and V was never defined. It now
  says "logits: one score per token", and the text reads the softmax formula aloud.
- c02-build2: the conditional bar in P(injure | A robot may not) appeared with no plain
  reading. The text now explains it: "the chance of injure, given the words before it".
- c03-build2: the stage said "token embedding" two concepts before that term is named. It
  now says "word vectors + positions".
- c05-build4: d_k had no reading. It now says "each key has length d_k = 4".
- c06-build1: "nats" was first used in the c06 check without explanation. The unit is now
  introduced where −ln is first computed.
- c07-build2: V was not defined. The text now says "all V words of its vocabulary".
- c11-build1: a table cell said "KV cache" before c11-name. It now says "store old keys,
  values".
- c12-build2: the `TL;DR:` prompt had no explanation. It is now glossed.
- c12-name1: "instruction training" was vague. It now says "training on human-written
  answers".
- c13-check: the stage used the abbreviation "MLM". It now says "blank-filling".
- c05-watch: the stage showed 0.107 + 0.787 = 0.893, which does not match the rounded
  numbers on screen. It now shows 0.894.
- c05-check: the no-mask distractor had wrong numbers. It is now the true unmasked softmax
  (0.017, 0.017, 0.920, 0.046).

Notes for the lead:

- **Beam search** is not in the syllabus, the notes or the lecture PDF. It is taught in c08
  because the brief asked for it, with a new example.
- **GPT-1, GPT-3, InstructGPT and GPT-4 facts** come from the published papers, as the notes
  say. They are not in the lecture PDF.
