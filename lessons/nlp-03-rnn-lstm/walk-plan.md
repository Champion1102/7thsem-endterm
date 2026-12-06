# NLP block 03 walkthrough v2: plan

Written before any JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/nlp/walk-brief.md`. Binding rules: `research/walkthrough-v2/spec.md`.
Content checklist: `subjects/nlp/notes/03-rnn-lstm.md` (same numbers, same
wording of the instructor's points). Every number below is recomputed in
`verify_walk.mjs`.

## 1. What the exam asks

- **Syllabus Unit 3** (`sources/nlp/raw/Syllabus.pdf`): sequence modelling, RNN,
  forward propagation, BPTT, vanishing and exploding gradients, LSTM, the four
  LSTM parts (forget gate, input gate, cell state, output gate), RNN vs LSTM,
  seq2seq (encoder–decoder), context vector and information bottleneck. The
  writer brief also asks for the GRU (update and reset gates) and LSTM vs GRU;
  the instructor's `LSTM.pdf` p. 6 names the GRU as the LSTM variant that
  "combines the forget and input gates into a single update gate" and "merges
  the cell state and hidden state".
- **Sample Paper Section A** (`NLP_Practice_Sample_Paper (1).pdf`):
  - Q9: linear RNN hₜ = 0.5·hₜ₋₁ + xₜ, inputs 2, 4, 2 → h₃ = 4.5.
  - Q10: clip g = (12, 16) by norm, threshold 5 → (3, 4) (distractor (5, 5)).
  - Q11: LSTM, input 10, hidden 20, "four sets of weights and biases" → 2,480.
- **Sample Paper Section B Q5** (long, numerical): linear RNN, w = 0.5,
  x = (1, 2, 3), L = ½(h₃ − 4)²: forward pass, L, dL/dw by BPTT, and the 50-step
  factor and what it shows. Answer: h = 1, 2.5, 4.25; L = 0.03125;
  dL/dw = 0.25 × 3 = 0.75; 0.5⁴⁹ ≈ 1.8 × 10⁻¹⁵ (vanishing).
- **Sample Paper Section B Q6** (long, theory): "The cats, which were sitting
  near the window all afternoon, were hungry": forget, input and output gates at
  "cats", "which", "were"; why sigmoid for gates and tanh for the candidate; why a
  plain RNN struggles.
- **Mid-term Q19–Q23** (`sources/nlp/portal/mid-term.md`, 6 marks each, 30 of 94
  marks; the learner scored 0/6 on Q20 and Q22): char-RNN memory (Q19), identical
  hidden states force identical futures (Q20), clipping cannot fix vanishing
  gradients (Q21), truncated BPTT carries the state but not the gradient (Q22),
  source reversal helps early words but not the fixed-vector bottleneck (Q23).
- **Contest 2** (`sources/nlp/portal/c2-contest2.md`): Q2 ∂Cₜ/∂Cₜ₋₁ = diag(fₜ);
  Q8 one LSTM step by hand → hₜ = 0.696 (distractors 1.031, 0.578, 0.297).
- **Portal quiz 06** (`06-rnn-sequence-modeling.md`): order-sensitivity (Q1),
  Wₓ (4, 6) and Wₕ (4, 4) (Q3), last hidden state for classification (Q6–Q7),
  fading memory of the first token (Q8).
- **Worksheet Q4(g)**: T = 25 encoder states of d = 128 → 3,200 values
  vs 128 in one context vector.
- **The instructor's own page** (`Sequence Models .pdf` p. 1, handwritten): the
  RNN loop picture, "Python is a Programming ___" unrolled with O₁ = f(w·x₀),
  O₂ = f(w·x₁ + O₁·w′), loss L = ŷ − y, the "thumb rule"
  W_new = W_old − α·∂L/∂W_old, the chain ∂L/∂W(t=3) = ∂L/∂O₄ · ∂O₄/∂W(t=3), and
  "Drawbacks: vanishing GD, exploding GD" with 0.1 × 0.2 × 0.3 × 0.1 = 0.0006.

## 2. The beginner's starting point

- **Knows (blocks 01–02):** a word as a vector (a list of numbers), word
  embeddings, neural network, sigmoid, softmax, loss, parameter, dot product,
  norm (‖v‖), Bag of Words. These are "prior" glossary terms, reminded in plain
  words at first use and exempt from the Name-it rule. ELMo used "LSTM" as a
  black box; here it is taught from zero and named again.
- **Does not know:** reading in order with memory, hidden state, tanh, shared
  weights, unrolling, gradient (as a slope), the chain rule, BPTT, why products
  of factors vanish, clipping, gates, cell state, ⊙, GRU, encoder/decoder.
- **Weak spots to expect:** shapes of Wₓ (hidden × input, not the reverse);
  applying tanh to a "linear" RNN; the product rule in ∂hₜ/∂w (2.5 vs 3);
  clipping by value vs by norm; "clipping fixes vanishing"; hₜ = o·tanh(C), not
  o·C; truncated BPTT = reset (a real mid-term miss); identical hidden states
  (a real mid-term miss); "reversal fixes long sentences".

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | Sequences: why order needs memory | BoW (block 01) |
| c02 | The RNN cell: hidden state, one step, shared weights | c01, vectors |
| c03 | Forward propagation by hand | c02 |
| c04 | Learning from a mistake: loss, gradient, update rule | c03, loss |
| c05 | Backpropagation through time (BPTT) | c04 |
| c06 | Vanishing and exploding gradients, and clipping | c05 |
| c07 | The LSTM idea: a memory belt with gates | c06 |
| c08 | The LSTM equations, gate by gate | c07 |
| c09 | One LSTM step by hand, and its parameters | c08 |
| c10 | The GRU, and RNN vs LSTM vs GRU | c08 |
| c11 | Seq2seq: the encoder–decoder | c02, c07 |
| c12 | Context vector and information bottleneck (video gap) | c11 |
| c13 | The long question, start to finish (faded worked example) | c03–c06 |
| c14 | Recap and the exam card | all |

The syllabus puts "RNN vs LSTM" after the gates; I fold it into c10, so the
comparison table has all three cells side by side, which is how the paper asks
for it. Training (c04) gets its own short concept because BPTT is meaningless
to a learner who has never seen a gradient used.

## 4. Each concept

**c01 Sequences.** Core: when order changes meaning, a model must read in
order and remember. Analogies considered: reading a story aloud; a cricket
scorecard; a recipe out of order. Chosen: "Dog bites man" vs "Man bites dog"
(the portal's own example) with BoW counts that come out identical. Build: two
sentences as chips, their word counts identical (BoW cannot tell), then a reader
that moves word by word with a running note. Second build: four task shapes
(many-to-one sentiment, one-to-many captioning, many-to-many tagging,
different-length translation). Name: sequence modelling, many-to-one,
one-to-many, many-to-many. Trap: averaging also loses order. Check: which task
needs one output for the whole sentence.

**c02 The RNN cell.** Core: one small network used at every step; its output
memory is fed back in with the next word. Analogy: the friend with one notebook
page she rewrites after every sentence (the notes' analogy). Build 1: one step:
xₜ and the old memory are each multiplied by a weight matrix, added with b,
squashed to between −1 and 1 → new memory. Build 2: the loop drawn as a chain of
three copies on "Dog bites man", same weights in every copy. Build 3: shapes on
the portal's numbers (embedding 6, hidden 4 → Wₓ 4 × 6, Wₕ 4 × 4, b 4) and the
parameter count 20 × (10 + 20 + 1) = 620. Name: RNN, hidden state, time step,
tanh, bias, shared weights, unrolling. Watch out: Wₓ is (hidden, input).
Check: the shapes for embedding 8, hidden 3.

**c03 Forward propagation.** Core: start at h₀ = 0 and fill a table, one row
per step. Build 1: the sample paper's linear RNN 0.5·h + x on 2, 4, 2 → 2, 5,
4.5, cell by cell. Build 2: unrolled, h₃ = w²x₁ + w·x₂ + x₃: an input k steps
back is multiplied by wᵏ, so old inputs fade when |w| < 1. Build 3: a tanh RNN
on 1, 0, −1 (0.7616, 0.3634, −0.6741). Build 4: for classification use only the
last hidden state (portal Q6–Q7). Name: forward propagation, linear RNN,
pre-activation. Watch out: mid-term Q20 (identical states → identical futures;
the hidden state is a lossy summary) and "no tanh in a linear RNN". Check:
0.8·h + x on 1, 1, 1 → 2.44.

**c04 Learning from a mistake.** Core: the gradient says which way and how
hard to nudge a weight to shrink the loss. Analogy: tuning a radio knob by
listening. Build: hₜ = w·x with x = 2, target 3, w = 1 → h = 2, L = 0.5; slope
dL/dw = (h − y)·x = −2 (two links multiplied); update with α = 0.1 →
w = 1.2, h = 2.4, L = 0.18. Name: gradient, learning rate, chain rule (her
"thumb rule" W_new = W_old − α·∂L/∂W). Check: the sign of the step.

**c05 BPTT.** Core: unroll, then send the blame backwards through every copy;
because the weight is shared, its gradient is a sum over steps. Build 1: her
"Python is a Programming ___" chain with O₁…O₄ and the chain ∂L/∂O₄ · ∂O₄/∂W.
Build 2: forward table for Sample B5 (1, 2.5, 4.25; L = 0.03125). Build 3: the
recursive table ∂hₜ/∂w = hₜ₋₁ + w·∂hₜ₋₁/∂w → 0, 1, 3. Build 4: dL/dw = 0.25 × 3
= 0.75, checked by unrolling 2w·x₁ + x₂ = 3. Build 5: cutting a long text into
segments (memory carried forward, blame not). Name: backpropagation,
backpropagation through time, truncated BPTT. Watch out: product rule (2.5 vs 3)
and mid-term Q22 (carried state ≠ reset). Check: Q22 wording.

**c06 Vanishing and exploding.** Core: BPTT multiplies one factor per step;
many factors below 1 shrink to nothing, above 1 blow up. Build 1: her
0.1 × 0.2 × 0.3 × 0.1 = 0.0006, factor by factor. Build 2: the power table
(0.5⁴⁹, 0.25¹⁰, 1.5⁵⁰, 2⁵⁰). Build 3: "clouds are in the sky" vs "France …
French". Build 4: rescaling a too-long gradient to length 5: (12, 16) → (3, 4).
Name: vanishing gradient, exploding gradient, long-range dependency, gradient
clipping. Watch out: clipping by value (5, 5) changes direction; clipping never
enlarges a tiny gradient (mid-term Q21). Check: Q21.

**c07 The LSTM idea.** Core: a second memory, the cell state, runs along the
chain and is edited by adding, not rewritten; three valves decide what to erase,
write and show. Analogy: a conveyor belt with workers (her LSTM.pdf p. 4).
Build 1: the belt Cₜ₋₁ → × → + → Cₜ with slot-by-slot multiplying. Build 2: a
valve = sigmoid (0 to 1) times a value. Build 3: the gradient along the belt is
just the erase valve: 0.99⁵⁰ ≈ 0.61 vs 0.5⁵⁰ ≈ 8.9 × 10⁻¹⁶; 0.9⁵⁰ ≈ 0.005.
Name (two scenes): LSTM, cell state, gate, element-wise product; forget gate,
input gate, candidate, output gate. Watch out: mitigates, not eliminates
(Contest 2 Q2 options). Check: Contest 2 Q2.

**c08 The equations.** Core: four small layers read [hₜ₋₁, xₜ]; erase, then
add, then show. Build 1–4: each equation appears beside a 3-slot vector table
(Cₜ₋₁ = [0.8, 0.6, −0.5], f = [1, 0, 0.5], i = [0, 1, 0], C̃ = [0.3, −0.9,
0.2], o = [1, 0, 0] → Cₜ = [0.8, −0.9, −0.25], hₜ = [0.664, 0, 0]),
illustrative gate values. Build 5: "The cats, which …, were hungry", what each
gate does at "cats", "which …", "were". Name: the six lines as exam notation
(no new term). Watch out: sigmoid for gates, tanh for values; hₜ = o ⊙ tanh(Cₜ).
Check: what the gates do in the clause.

**c09 One step by hand.** Core: four pre-activations → four squashes → C → h.
Build: Contest 2 Q8 table at four decimals (0.8808, 0.5, 0.7616, 0.8176 → 1.2616 → 0.696; the contest's 3-decimal working 0.818 × 0.851 truncates tanh(1.262) = 0.8515, and rounding early to 0.852 would give 0.697, so the walk keeps four decimals); then
parameters 4 × (20 × 30 + 20) = 2,480 (Sample A11). Name: the step recipe.
Watch out: distractors 1.031 (no tanh), 0.578, 0.297; 2,400 (no biases).
Check: notes Example 6 (hₜ = 0.3635).

**c10 GRU.** Core: two gates and one state; a dial blends old memory and new.
Build: two dials; hₜ = (1 − z)·hₜ₋₁ + z·h̃ₜ; a numeric step (new example: x = 1,
hₜ₋₁ = 0.5 → z = 0.5, r = 0.1192, h̃ = 0.7855, hₜ = 0.6428). Name: GRU, update gate,
reset gate; then the RNN / LSTM / GRU table built row by row (620 / 2,480 /
1,860). Watch out: some books swap z and 1 − z. Check: which is lighter.

**c11 Seq2seq.** Core: one RNN reads the whole input, a second writes the
output word by word from the reader's last memory. Analogy: an interpreter who
listens to the whole sentence, then speaks. Build: encoder over "I love
Python", decoder writes "mujhe Python pasand hai" then an end mark; training
feeds the true previous word. Name: encoder, decoder, sequence-to-sequence,
`<eos>`, context vector, teacher forcing. Watch out: source reversal (mid-term
Q23). Check: what the decoder starts from.

**c12 Context vector and bottleneck** (gap item: taught fully). Core: however
long the input, the decoder gets only d numbers. Analogy: one postcard for a
whole holiday. Build 1: a 3-word and a 25-word sentence squeezed into the same
4-slot box. Build 2: counting 25 × 128 = 3,200 vs 128 (worksheet). Build 3:
which words suffer (the first ones: they pass through the most rewrites).
Build 4: the limitation → fix chain up to attention. Name: information
bottleneck, attention. Watch out: a bigger vector or reversal does not remove
it. Check: T = 40, d = 256 → 10,240 vs 256.

**c13 Faded worked example.** Round 1 fully worked: Sample B5 (0.75 and
0.5⁴⁹). Round 2 with blanks: notes Practice Q2 (x = (2, 0, 1), y = 1 → 1.5,
0.125, ∂ = 0, 2, 2, dL/dw = 1.0). Round 3 prompts only (new example: x =
(2, 2, 0), y = 2 → 2, 3, 1.5; L = 0.125; ∂ = 0, 2, 4; dL/dw = −2). Then the
theory long question (B6) as a six-line outline. Check: the 50-step factor
for w = 0.8.

**c14 Recap** and the exam card.

## 5. Try-it widgets

None. The engine's widgets are compiler widgets. RNN and LSTM numericals are
better as "your turn" reveals on paper, which is how the exam is written.

## 6. How the block ends

c13 takes the learner from the fully worked Sample B5 (every cell shown), to a
variant with blanks (each value asked before it is shown), to a fresh question
with only prompts and a negative gradient, then the B6 theory outline. c14
recaps and gives the exam card.

## 7. As built

109 scenes in 14 concepts: why 13, picture 4, build 37, name 16, watch out 10,
check 13 (11.9%), exam 14, recap 2. c02 and c07 each got two Name-it scenes to
stay within five marked spans per scene. The LSTM step table was split into two
tables (`slots`, `slots2`) so it fits at 24 px or more.

## 8. Phase D: cold self-review

Re-read only `walk.json` (dumped scene by scene as plain text), as a beginner
who saw nothing else. Fixed in `build_walk.mjs`:

- c11-build2: the decoder wrote `mujhe Python pasand <eos>` and dropped `hai`,
  while c11-why promised four output words. Added a fifth decoder step.
- c11-why: "source sentence" was used in c11-watch without being introduced.
  Now introduced in c11-why.
- c05-build1: her O₂ = f(w·x₁ + O₁·w′) used w′ with no reading. Added "w′ is the
  weight on the old note".
- c04-build: the table head `dL/dh` appeared with no reading. The text now says
  "Slope dL/dh = h − y".
- c12-build2: the label said x₁ while the stage shows the word `Dog`. Now
  "the first word: the most rewrites".
- c12-watch: `hᵢ` notation was never introduced in this block. Now "every
  encoder state".
- c05-check: the stage said h₃ = 2 for x = (1, 1, 1); it is 1.75 (the verifier
  caught it). The answer ∂h₃/∂w = 2 was unaffected.
- c09: the contest's 3-decimal working (0.851) is a truncation of 0.8515. The
  walk keeps four decimals and says why (early rounding gives 0.697).
- c06-check and c06-exam named LSTM, GRU and "gated" before the LSTM concept.
  Reworded to "a new cell design (next concept)".

Kept: c08's three-slot gate values are illustrative (said on screen); the GRU
step is a new example (said in the reason line). Both are verified.

Note for the notes owner: notes Example 5 shows tanh(1.262) = 0.851; it is
0.8515 (0.852 to three decimals). The final 0.696 is right only when the
intermediate values keep four decimals.
