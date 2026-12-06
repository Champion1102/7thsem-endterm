# NLP block 04 walkthrough v2: plan

Written before any JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/nlp/walk-brief.md`. Binding rules: `research/walkthrough-v2/spec.md`.
Content checklist: `subjects/nlp/notes/04-attention.md` (same numbers, same
wording of the instructor's points). Every number below is recomputed in
`verify_walk.mjs`.

## 1. What the exam asks

- **The instructor lists Attention first** among the topics numericals "may be
  asked from" (`sources/nlp/raw/Syllabus.pdf`, Preparation Guidelines), and asks
  for "the mathematical workings of … Attention".
- **Sample Paper Section A** (`sources/nlp/raw/NLP_Practice_Sample_Paper (1).pdf`, p. 2):
  - Q12: weights (0.5, 0.3, 0.2) on h₁ = (2, 0), h₂ = (0, 5), h₃ = (10, 10) → context (3, 3.5).
  - Q13: Luong general sᵀWh, s = (1, 2), h = (3, 1), W = [[1, 0], [0, 2]] → 7 (trap 5 = plain dot).
  - Q14: Bahdanau parameters, dₛ = 256, dₕ = 512, a = 128 → 98,432 (trap 98,304 forgets v).
- **Sample Paper Section B Q7** (the long question): Hindi-to-English, scores (0, 2, 2),
  h₁ = (4, 0), h₂ = (2, 2), h₃ = (0, 6), e² = 7.39. (a) weights and context;
  (b) the alignment matrix for languages with different word order; (c) compare
  additive and multiplicative attention, one drawback for very long inputs.
  "Show all steps in numerical parts."
- **Worksheet Section B Q4–Q6** (`NLP_Practice_Worksheet (2).pdf`): Luong dot
  s = [2, 1], h = [1, 0], [0, 1], [1, 1] → scores, weights, context, scaling.
- **Contest 2 Q5, Q10** (`sources/nlp/portal/c2-contest2.md`, 3 marks each):
  alignments are soft and emerge from the translation loss alone; a large
  weight is not proof of causation (needs an intervention).
- **Mid-term Q18** (`sources/nlp/portal/mid-term.md`, 4 marks, the learner
  scored 0/4): adding c to every key leaves the weights unchanged (softmax is
  shift-invariant); adding c to the query changes them. → its own Watch-out.
- **Mid-term Q23** (6 marks): reversing the source helped, but long sentences
  still failed because the single fixed vector still carries everything.
- **The instructor's own worked example** (`Attention Mechanism .pdf` pp. 1–2,
  typed sheet plus her red handwriting): s = [0.8, 0.6], h₁ = [1, 0],
  h₂ = [0.5, 1], h₃ = [1, 1.5]; her steps "Step 1 get hᵢ and s; Step 2
  eᵢ = sᵀhᵢ; Step 3 α = exp eᵢ / Σ exp eⱼ → [0.214 0.261 0.525]; Step 4
  cₜ = Σ αᵢhᵢ, 1×3 × 3×2 → [0.8695 1.0485]". Her handwriting labels this
  "Luong". Her bottleneck example: "I love Python" (x₁ x₂ x₃), "context vector
  = [hidden states summary] = h₃", then the long sentence "I love Python and I
  usually take part in the Hackathons and any coding …", then "Attention:
  context vector [h₁ h₂ h₃ h₄]".

## 2. The beginner's starting point

- **Knows (blocks 02–03):** words as vectors (lists of numbers), an RNN reads one
  word per step and keeps a hidden state, LSTM gates use sigmoid and tanh,
  vanishing gradients. These are reminded in plain words at first use (RNN,
  hidden state, vector, matrix, tanh are "prior" glossary terms, exempt from
  the Name-it rule).
- **Does not know:** encoder/decoder, why one summary vector fails, the idea of
  looking back, Q/K/V, scoring, softmax by hand, weighted sum as a matrix
  product, the two scoring families, alignment matrices.
- **Weak spots to expect:** e (Euler's number) vs eᵢ (a score) on the
  calculator; blending scores instead of vectors; sₜ₋₁ vs sₜ; forgetting v;
  shift invariance (a real mid-term miss).

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | Encoder–decoder and its bottleneck | RNN, hidden state (block 03) |
| c02 | The attention idea: a fresh blend at every step | c01 |
| c03 | Query, key and value | c02 |
| c04 | Alignment scores (dot product) | c03 |
| c05 | Softmax and attention weights | c04 |
| c06 | The context vector (weighted sum, matrix form) | c05 |
| c07 | The attention-based encoder–decoder (the full loop, step 2) | c06 |
| c08 | The alignment matrix and reading attention carefully | c07 |
| c09 | Bahdanau (additive) attention | c04–c06 |
| c10 | Luong (multiplicative): dot, general, concat | c09 |
| c11 | Bahdanau vs Luong | c09, c10 |
| c12 | The long question, start to finish (faded worked example) | all |
| c13 | Recap and exam card | all |

The syllabus order puts the architecture last. I teach it at c07, right after
the context vector, because the step-2 recomputation reuses the same dot-product
example and the learner should see the whole loop before the scoring variants.
Q/K/V stays third (syllabus order) but only as roles; the formula
softmax(QKᵀ/√dₖ)V waits until c06, when every piece has been built.

## 4. Each concept

**c01 Encoder–decoder and its bottleneck.** Core: the old model squeezes the whole
input into one fixed-size vector, and long inputs lose information. Analogies
considered: a single postcard for a whole trip; a phone message through one
narrow pipe; the bottle neck (chosen, it is the exam word). Build: three RNN
cells read "I love Python" into h₁ h₂ h₃; h₁ and h₂ dim, h₃ is kept; a second
RNN writes "mujhe Python pasand hai" from h₃ only; the teacher's long sentence is
squeezed into the same box (trap tone). Traps: "reversing the input fixes it"
(Mid-term Q23). Check: why long sentences translate worse.

**c02 The attention idea.** Core: keep every encoder state, and at every decoder
step build a fresh blend of them. Analogy (from the notes): open-book exam vs a
one-page cheat sheet. Build: shares 0.214 / 0.261 / 0.525 appear under h₁ h₂ h₃,
c₁ appears; then the step changes and the shares become 0.141 / 0.314 / 0.545,
c₂ (the instructor's step 2). Name: attention, decoder state, soft attention.
Watch out: "The cat ate the mouse" with 0.80 on mouse still leaves 0.20.
Check: what changes at step 2.

**c03 Q, K, V.** Core: one look-back has three jobs: ask, match, give. Analogy
(notes): library search phrase / catalogue label / book contents. Build: s asks,
h's are matched (top row), the same h's are taken from (bottom row). Name:
query, key, value, self-attention, cross-attention. Watch out: learned vectors,
not literal questions. Check: where keys come from.

**c04 Alignment scores.** Core: one number per encoder state, made by comparing
it with s. Build: dot product entry by entry for h₁, then a table filled row by
row: 0.8, 1.0, 1.7. Name: alignment score, scoring function, dot product (sᵀh
read aloud). Watch out: scores are model outputs, can be any size. Check: s · [1, 1].

**c05 Softmax.** Core: exp, add, divide → positive shares that sum to 1. Build:
the softmax table cell by cell (2.2255, 2.7183, 5.4739, total 10.4177, 0.214,
0.261, 0.525, total 1.000); then the property table ([1,2,3], [0,1,2], [2,1,3],
[6,3,9]). Name: softmax, attention weights, shift-invariant. Watch out:
Mid-term Q18 (key shift vs query shift). Check: scores [5, 6, 7].

**c06 Context vector.** Core: blend the vectors, not the scores. Build: table
αᵢ × hᵢ row by row, then column sums → [0.8695, 1.0485]; then the same thing as
α (1×3) times H (3×2), column by column (her handwritten layout). Name: weighted
sum, cₜ = Σ αₜᵢhᵢ, c = αH, and now the full Attention(Q, K, V) formula read in
words. Watch out: blending scores; 1.0485 vs 1.0491 rounding. Check: Sample A12.

**c07 Attention-based encoder–decoder.** Core: the loop at every step. Build:
architecture on the elements stage (encoder → h's → attention box ← s → c₁ →
decoder → word); then the step-2 table (s₂ = [0.2, 0.9] → 0.2, 1.0, 1.55 →
0.141, 0.314, 0.545 → c₂ = [0.843, 1.131]). Check: why c₂ ≠ c₁.

**c08 Alignment matrix.** Core: stack each step's weights into a grid; bright
cells show which input word each output word used. Build: a 3 × 4 grid for
"main seb khaata hoon" → "I eat apples" (illustrative weights, rows sum to 1),
the verb jumps off the diagonal (SOV vs SVO, Sample B7(b)); then "learned with no
labels" and the cost T × T′. Watch out: Contest 2 Q10. Check: Contest 2 Q5 style.

**c09 Bahdanau.** Core: a tiny learned network scores: Wₛsₜ₋₁ + Wₕhᵢ → tanh → v.
Build: the pipeline on the elements stage; a tiny numeric table (identity W's,
v = [1, 1]) → 1.523, 1.726, 0; parameter count 98,432. Name: additive attention,
attention size. Watch out: forgetting v; sₜ₋₁. Check: 393,472.

**c10 Luong.** Core: score by multiplying; uses current sₜ. Build: her four
handwritten steps (dot); general (Wh first, then 7); concat (0.202). Name:
multiplicative attention, general score, concat score. Watch out: 5 vs 7.
Check: a fresh general score (8).

**c11 Comparison.** Build: comparison table row by row; parameter counts at
size 256 (0, 65,536, 131,328). Watch out: the shared drawback for long inputs.
Check: which uses sₜ₋₁ and tanh.

**c12 Faded worked example.** Worked: the instructor's whole chain on one table.
Blanks: Sample B7(a) with e² = 7.39 (learner writes each blank before
Continue). Support: Worksheet Q4 (s = [2, 1]). Then B7(b), (c) written answers.
Check: a fresh pair of weights ([0.269, 0.731]).

## 5. Try-it widgets

None. The engine's widgets are compiler widgets (tokenizer, regex, dfa,
grammar). The numerical practice is better as "your turn" reveals on paper,
which is how the exam is written.

## 6. How the block ends

c12 takes the learner from a fully worked table (every cell shown), to the
sample paper's long question with blanks (each cell asked before it is shown),
to a worksheet question with only prompts, then the written parts (b) and (c).
c13 recaps and gives the exam card.

## 7. Phase D: cold self-review

Re-read only `walk.json`, scene by scene, as a beginner who saw nothing else.
Fixed in `build_walk.mjs`:

- c02-build1: "21.4% of h₁" had no plain reading for a vector. Now "every number
  in h₁ times 0.214".
- c05-build1: Euler's e and the score eᵢ share a letter. Added "This e is the
  fixed number 2.718, not a score."
- c05-watch: the mid-term's fixed vector is called c, which clashes with the
  context vector c. Renamed it u, with "(the paper says c)".
- c01-watch: "source words" was never defined. Now "English words" and "Hindi
  word".
- c07-build1: the last reveal relabelled the context chip c₂ while the text
  still described step 1. Removed the relabel.
- c10-check: the prompt wrote W as `[[2, 0], [0, 1]]`, which the rich-text
  renderer would draw as an exam highlight. The prompt now says "W with rows
  (2, 0) and (0, 1)", and the verifier rejects markup in check texts.
- c13-exam: a bracketed vector inside an exam mark (`[0.8695, 1.0485].]]`) was
  fragile markup. Rewritten without brackets.
- c11-build1/2: "against a multiplication" (ambiguous) → "versus";
  "infinitely more than dot" → "while dot has none".
- Two sentences over 30 words split (c06-exam, c13-recap1).

Kept: c05-check shows the [1, 2, 3] drill result on the stage, because the
check tests whether the learner sees that [5, 6, 7] is the same drill shifted.
It is not highlighted.

Number note for the notes owner: in Sample B7(a) the notes write α₁h₁ =
(0.254, 0), but 4 ÷ 15.78 = 0.2535, so 0.253. The final context (1.190, 3.747)
is unaffected. The walk shows 0.253.
