# NLP block 05 walkthrough plan: the Transformer (parts A, B and C)

Written before any JSON, per `research/walkthrough-v2/block-brief.md` and
`research/nlp/walk-brief.md`. Content checklist: `subjects/nlp/notes/05-transformer.md`
(same numbers and wording). Quiz bank: `subjects/nlp/quiz/05-transformer.js`.

## 1. What the exam asks

No marks are published for the end-semester paper. The evidence of format and depth:

| Source (all in `sources/nlp/`) | Question | What a full answer shows |
|---|---|---|
| `raw/NLP_Practice_Sample_Paper (1).pdf` p. 2, Section A Q15 | NumPy code: `Q = K = np.eye(2)`, `S = Q @ K.T / np.sqrt(2)`, row softmax, print | [[0.67 0.33] [0.33 0.67]]; the distractor [[0.73 0.27] …] forgets √2 |
| same, A16 | FFN parameters, d_model 512, d_ff 2048, with biases | 2,099,712 (traps: 2,097,152 no biases; 1,048,576 MHA) |
| same, A17 | n²d vs nd² for n = 100, d = 512 | self-attention about 5 times cheaper |
| same, A18 | Why RoPE for long contexts | rotates q and k so the score depends on relative position (trap: "stores keys and values" is the KV cache) |
| same, A19 | KV cache, 32 layers, 32 heads, d_head 128, 2,048 tokens, 2 bytes | 1 GiB (traps: forget the 2 for K and V; fp32) |
| same, Section B Q8 (p. 8) | "Trace one generation step and one training step of a Transformer decoder block. Explain masked self-attention, cross-attention (what the queries, keys and values are), the feed-forward layer, residual connections and layer normalization, and why teacher forcing allows parallel training while inference remains sequential." | the decoder flow in order, Q/K/V sources, the mask, training vs inference |
| same, B9 | n = 4,096, 16 heads, fp16: score memory; local window 256; two other fixes with trade-offs | 32 MiB per head, 512 MiB per layer; 1,048,576 scores, 16× smaller; sparse/linear/FlashAttention |
| same, B10 | PE of position 1 for d_model 4; why PE; why sinusoids allow relative reasoning; RoPE vs absolute | [0.8415, 0.5403, 0.0100, 1.0000]; PE(p)·PE(p+k) depends only on k; RoPE rotates q, k |
| `portal/c2-contest2.md` Q6 (3 marks) | token 3 of 4, raw scores [4, 2, 6, 8], dₖ 4, token 1 padding, causal mask | [1.762, 2.000] |
| same, Q7 (3 marks) | "I love cats", W_Q, W_K, W_V given, output for "cats" | [1.365, 0.962] (trap [1.469, 0.987] forgets √dₖ) |
| same, Q9 (3 marks) | why divide by √dₖ (variance argument) | Var(q·k) = dₖ; saturation kills gradients |
| same, Q1 (1 mark) | no positional encoding | permutation equivariant |
| `portal/mid-term.md` Q15, Q16, Q17 (4 marks each) | Var with σ² = 4; PE(p)·PE(p+k) depends on?; score memory | 256 and 16; only k; 512 MiB. **The learner scored 0/4 on Q16 and Q17.** |
| `portal/07-…`, `08-…` quizzes | why PE, multi-head purpose, ×16 length → ×256 entries, context cap | |
| `raw/NLP_Practice_Worksheet (2).pdf` Section A | PE vectors, the cos k + cos 0.01k proof, left/right symmetry, rotated key projection | |

The syllabus guidance names the Transformer for numericals and asks to "compare
architectures, explain their limitations and discuss how those limitations are addressed".
So every concept carries: the picture, the step-by-step build, why it was needed, its limit,
the comparison, and the numerical.

## 2. The beginner's starting point

They know from blocks 01–04: tokens, word vectors (embeddings), the dot product, the RNN
(hidden state passed step to step, vanishing gradients), and block 04's encoder–decoder
attention with its weights that add up to 1. They do NOT know: Q/K/V, matrices of a whole
sentence at once, why √dₖ, positions, heads, LayerNorm, the decoder's mask, teacher forcing,
or any of part C. They are weak on the two mid-term misses: Q16 (PE dot product depends only
on k) and Q17 (score memory for all heads). The walkthrough assumes they never saw a video.

Words treated as known from earlier blocks and reminded in plain words on first use: RNN,
embedding, vector, dot product, gradient, token, attention (block 04), encoder–decoder.

## 3. Concepts in teaching order (14)

| # | Concept | Syllabus topics | Prerequisite |
|---|---|---|---|
| c01 | Why replace the RNN? | Limitations of RNN-based architectures; Introduction to Transformers | block 03 RNN |
| c02 | Self-attention: query, key, value | Self-Attention Mechanism | c01, dot product |
| c03 | Attention by hand: QKᵀ, softmax, × V | Self-attention numerics (lecture, unscaled) | c02 |
| c04 | Why divide by √dₖ | Scaled Dot-Product Attention | c03 |
| c05 | Positional encoding | Positional Encoding (sinusoidal values, relative property) | c02–c04 |
| c06 | Multi-head attention | Multi-Head Attention (dims and parameters) | c04 |
| c07 | Add & Norm | Residual Connections; Layer Normalization | c06 |
| c08 | Feed-forward network and the encoder block | Feed-Forward Neural Network; Encoder Block; Transformer Encoder architecture | c06, c07 |
| c09 | The decoder: masked self-attention and cross-attention | Masked Self-Attention; Decoder Block; Cross-Attention | c08 |
| c10 | From vector to word | Linear Layer and Softmax; Autoregressive text generation; Teacher Forcing | c09 |
| c11 | The n² wall and cheaper attention | Computational complexity; Memory and long-sequence limitations; Efficient Attention; Sparse and Local Attention | c06, c10 |
| c12 | Generation limits and the KV cache | Autoregressive generation limitations; KV Cache | c09, c10 |
| c13 | Position limits, relative PE and RoPE | Positional encoding limitations; Relative Positional Encoding; RoPE | c05, c12 |
| c14 | Recap and the long attention question | all; faded worked example | all |

Part C is grouped by "what breaks → what fixes it": cost (c11), generation (c12), position
(c13). The KV cache comes before RoPE because RoPE's long-context advantage includes working
with the cache.

## 4. Each concept

### c01 Why replace the RNN?
- **Core idea:** an RNN must wait for each step, and far-apart words are linked through every
  step in between; the Transformer links every word to every word directly, all at once.
- **Analogies considered:** relay race vs round-table meeting (chosen, the notes' own);
  a single-lane toll road vs many lanes; a chain of whispers. Relay race shows both the wait
  and the garbling.
- **Build:** 5 RNN boxes h₁…h₅ light one by one (trace); the instructor's "The man who was
  standing … was very tired" with the long path vs one direct arrow; then "I love cats" with
  9 lines (3 × 3), none waiting.
- **Traps:** "the Transformer's gain is fewer parameters" (Quiz 07 Q2: it is speed through
  parallel work); "it is free" (n × n lines foreshadow part C).
- **Check:** why step 5 cannot start before step 4. **Exam:** the instructor's comparison table.

### c02 Self-attention: query, key, value
- **Core idea:** every word makes three vectors from its own vector — what it looks for, what it
  offers to be matched on, what it hands over — and builds its new vector from the whole sentence.
- **Analogies:** library (question / spine title / book contents) chosen; dating app; search
  engine. The library separates matching (title) from taking (contents), which is exactly K vs V.
- **Build:** X rows I [1,0], love [0,1], cats [1,1]; three learned grids; identity in the toy
  example, so q = k = v = x; cats' q against each k: 1, 1, 2.
- **Traps:** "self" means looks only at itself (Phase 1 p. 20). **Check:** where the keys come from.

### c03 Attention by hand
- **Core idea:** all queries against all keys is one matrix product QKᵀ; each row becomes
  weights that add to 1; each output is the weighted mix of the V rows.
- **Analogy:** none needed (concrete); the library again for "mix of contents".
- **Build:** the QKᵀ table cell by cell (rows = queries, columns = keys); row I through
  e^x → sum 6.436 → [0.422, 0.155, 0.422]; o_I = [0.844, 0.577] (lecture rounding).
- **Traps:** QK instead of QKᵀ (shape check). **Check:** the weight on "I" in row love (0.155).

### c04 Why divide by √dₖ
- **Core idea:** with long vectors the dot products get big, softmax turns almost one-hot and
  learning stalls; dividing by √dₖ brings the spread back to 1.
- **Analogies considered:** a microphone too loud so everything clips (chosen for the Name-it
  Hinglish? no: kept to numbers, which are clearer here).
- **Build:** [1, 2, 3] vs [10, 20, 30]; Var(q·k) = dₖ with dₖ = 64 → typical size 8; the
  scaled lecture row [0.401, 0.198, 0.401], output [0.802, 0.599].
- **Traps:** √dₖ does not make rows sum to 1; the scaled variance is 1 only for unit-variance
  parts (Mid-term Q15: 256 and 16). **Check:** Sample Paper A15 code output.

### c05 Positional encoding
- **Core idea:** attention alone ignores order, so a position pattern is added to every word
  vector; sine and cosine waves give a unique, bounded pattern whose dot product depends only on
  the gap.
- **Analogies:** seat numbers on cinema tickets (chosen for the why: same people, different
  seats); clock hands (used for the waves: fast hand and slow hand).
- **Build:** "I love cats" vs "Cats love I" give the same set of vectors; E_cat + PE₂ =
  [1.1, 0.8, 0.6, 0.6]; d = 4 recipe: angles p and p/100; the PE table rows 0–3; PE(2)·PE(5) =
  0.0096 = cos 3 + cos 0.03.
- **Traps:** degrees instead of radians (sin 1° = 0.0175); PE is not for GPU batching
  (Quiz 07 Q5). **Check:** Mid-term Q16 (the learner's miss).

### c06 Multi-head attention
- **Core idea:** several attention runs side by side, each with its own grids and its own
  pattern, then glued and mixed by W_O.
- **Analogies:** film reviewers (story, music, acting) chosen; several highlighter colours.
- **Build:** the instructor's shape walk (X 4 × 8, h = 2, dₖ = 4); concat 4 × 8, × W_O 8 × 8;
  parameters 4·512² = 1,048,576 (+ 2,048 biases).
- **Traps:** heads are not chunks of the sentence, copies, or layers (Quiz 07 Q3).
  **Check:** dₖ for 768 and 12 heads.

### c07 Add & Norm
- **Core idea:** add the input back (keep the original, learn only the change), then rescale
  each word's numbers to mean 0, variance 1.
- **Analogies:** "track changes" in a document (chosen); a photo edited by layers.
- **Build:** [2,3,1,4] + [0.5,−1,2,0.5] = [2.5,2,3,4.5]; [2,4,6,8] → μ 5 → deviations →
  σ² 5 → [−1.342, −0.447, 0.447, 1.342]; the Add → Norm flow.
- **Traps:** dividing by n − 1; LayerNorm vs BatchNorm. **Check:** LayerNorm of [1, 3].

### c08 Feed-forward network and the encoder block
- **Core idea:** after words talk (attention), each word thinks alone in a small two-layer
  network; the encoder block is MHA → Add & Norm → FFN → Add & Norm, stacked six times.
- **Analogies:** a meeting then desk work (chosen: "attention = communication, FFN =
  transformation").
- **Build:** [2, 1] → [4, 5, 1] → ReLU → [5, 6]; 512 → 2048 → 512 = 2,099,712; the block flow
  with plain labels renamed in Name-it; one block 3,152,384, six ≈ 18.9 million.
- **Traps:** FFN without biases; thinking the FFN mixes words. **Check:** which part lets "it"
  use "animal".

### c09 The decoder
- **Core idea:** the writing half may look only backwards (−∞ above the diagonal before
  softmax), then asks the encoder output which source words matter (Q from decoder, K and V
  from encoder).
- **Analogies:** an exam where the answer sheet is covered beyond the current line (chosen).
- **Build:** the instructor's scaled "I love cats" scores masked → weights [1,0,0],
  [0.330,0.670,0], [0.248,0.248,0.503]; padding mask; cross-attention q = [2, 0] → [0.804,
  0.196]; the three-sub-layer block.
- **Traps:** masking after softmax (row love would sum to 0.599). **Check:** allowed keys for
  token 3 of 4 with token 1 padding.

### c10 From vector to word
- **Core idea:** a linear layer gives one score per vocabulary word, softmax makes
  probabilities; generation feeds each chosen word back in; training feeds the true words
  (shifted right) so all positions learn at once.
- **Analogies:** the driving instructor who grabs the wheel (teacher forcing, chosen).
- **Build:** 512 × 10,000 = 5,120,000 weights; [2.0, 1.0, 0.1] → [0.659, 0.242, 0.099];
  the <BOS> J' aime les chats <EOS> loop as a growing stack; the shifted-right table.
- **Traps:** teacher forcing at inference. **Check:** the decoder input at position 3.

### c11 The n² wall and cheaper attention
- **Core idea:** n words make n × n scores, so length ×2 means cost ×4; memory h·n²·bytes;
  fixes look at fewer pairs (local, sparse) or avoid storing the table (FlashAttention).
- **Build:** the growth table (10 → 100 … 100,000 → 10¹⁰); n²d vs nd²; 32 MiB → 512 MiB; a
  grid of scores dimmed to a band (local) plus a global row/column (sparse); 16× smaller.
- **Traps:** one head only (32 MiB), 4 bytes for fp16, "FlashAttention is O(n) compute".
  **Check:** memory when n doubles.

### c12 Generation limits and the KV cache
- **Core idea:** generation is one token per pass and naively recomputes every old key and
  value; because of the mask old keys and values never change, so keep them.
- **Analogy:** writing a running total instead of re-adding the whole bill.
- **Build:** recompute grid (1 + 2 + 3 + 4 pairs); two stacks K and V that grow by one each
  step; 2 × 32 × 32 × 128 × 2048 × 2 = 1 GiB.
- **Traps:** forgetting the 2 for K and V. **Check:** 16 layers → 0.5 GiB.

### c13 Position limits, relative PE and RoPE
- **Core idea:** the added sine pattern is absolute, mixed with content, bounded by training
  length and blind to direction; relative schemes score the gap, RoPE rotates q and k so the
  score depends only on n − m.
- **Analogy:** "two seats to my left" vs "seat 17" (relative vs absolute).
- **Build:** the worksheet's mirror table (weights 0.138, 0.222, 0.280, 0.222, 0.138); ALiBi
  [2,2,2] − 0.5·[2,1,0] → [0.186, 0.307, 0.506]; RoPE q = (1,2), k = (3,1), θ = 0.5: 6.909 at
  (1,3) and (5,7), 5 at (2,2); the rotated columns break the mirror.
- **Traps:** RoPE vs KV cache vs learned added vector (Sample A18). **Check:** RoPE score at
  positions 10 and 12.

### c14 Recap and faded example
Recap: the full architecture map; the limitation → fix table. Then the faded worked example of
the most likely numerical long question (Contest 2 Q7 style):
1. **Worked:** the "cats" row, every step on the stage → [1.365, 0.962].
2. **With a blank (Check):** the "I" row with every step shown except the output; options are
   the named traps.
3. **With support (Exam):** Contest 2 Q6 masked + padded, the learner works on paper with the
   recipe on screen, each step revealed after → [1.762, 2.000].
A last exam card maps the Section B questions to the concepts.

## 5. Try-it widgets

None. The engine's widgets are tokenizer, regex, dfa and grammar; none fits matrix attention.
Interactivity comes from the Checks (one per concept, 14 of about 120 scenes).

## 6. How the block ends

The learner can (a) compute scaled, masked attention by hand, (b) compute PE values, (c) do
the parameter and memory counts, and (d) write the decoder-trace and limitation → fix answers.
The c14 faded sequence closes the numerical; the exam scenes of c09–c13 close the theory.

## 7. Cold self-review (Phase D)

I read the whole `walk.json` as a plain-text dump, as a beginner who has not seen the film. I checked each term against its definition, each number against its stage, and the order of the concepts.

### Fixed after the review

1. **PE formula wording (c05-build2).** `p / 10000^(2i/d)` is now also said in words.
2. **c05-build4 symbols.** p₂ and p₅ are introduced before they are used. The rounded dot-product terms now show five decimals (−0.87195 − 0.11805 + 0.00100 + 0.99855 ≈ 0.0096). The notes have −0.1181, which is a rounding slip; the exact value is −0.118045.
3. **Undefined symbols in Name-it scenes.**
   - c05-name now defines Eᵢ and ωᵢ, which c05-exam uses.
   - c06-name now spells out MHA.
   - c13-name now spells out ALiBi.
4. **The French example (c10-build2).** It is now introduced before J' appears ("We translate 'I love cats' into 'J'aime les chats'").
5. **Wording in c10-build3.** After the mask is named, "the −∞ triangle" became "the causal mask".
6. **c09-build1, the scaled scores.** It said "you computed before", but only row I was computed. It now says row I came from concept 4 and the other rows are scaled the same way.
7. **c12-build1, step 1.** Clarified as "with only word 1 in the input".
8. **Shorthand in exam scenes.**
   - c11-exam: "fp16" became "16-bit numbers".
   - c12-exam: the stage formula is written with the factor names, not L·h.
9. **c14-check `why`.** The arithmetic now uses the unrounded weights (2 × (0.0742 + 0.6197) = 1.389). The rounded weights give 1.388.
10. **Terms before their names.**
    - c02-check no longer says encoder or decoder.
    - c06-exam no longer says FFN.
    - In c08-name, ReLU is now bolded before the FFN formula uses it.
11. **Stray `[[` in check text.** Matrix literals in c14-build and in the c04-check `why` parsed as exam marks, so they were reworded.
12. **Table fonts.** The rnnVsT and limfix cells were shortened so the tables render above the minimum font size.
13. **Hinglish cues.** Added to c03 ("Score, share, mix: teen kadam") and c11 ("Lambai double, kharcha chaar guna").
14. **gap-map.json.** It is now generated from the current block-05 gaps in `subjects/nlp/videos.json`, which another agent trimmed to "Sparse and Local Attention". `build_walk.mjs` holds a topic → concept map for all 26 block-05 topics, so a rerun picks up any future gap list.

### Left as is

- The c02-build1 sentence is 34 words long (a verify warning). It lists q, k and v with one gloss each, and splitting it hurt the parallel structure.
- The c03 lecture output [0.844, 0.577] uses the teacher's rounded weights; the exact value is [0.845, 0.578]. The scene says so explicitly.
- Rounding slips in the notes (not edited; the notes belong to another task):
  - masked cats weight: 0.504 should be 0.503;
  - ALiBi weight: 0.507 should be 0.506;
  - PE term: −0.1181 should be −0.1180.
