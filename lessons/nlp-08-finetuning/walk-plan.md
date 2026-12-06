# NLP block 08 walkthrough v2: plan

Block: Unit 8, GPT fine-tuning: SFT, LoRA and QLoRA. Notes: `subjects/nlp/notes/08-finetuning.md`.
Quiz bank: `subjects/nlp/quiz/08-finetuning.js`. No film, no `lesson.js`, so no `legacyStep`.

## 1. What the exam asks

All from `sources/nlp/raw/`:

- **Syllabus, Preparation Guidelines:** "pay special attention to the maths of … **LoRA**". Unit 8 lists
  twelve lines: pretraining vs fine-tuning, SFT, instruction tuning, full fine-tuning, PEFT, LoRA, LoRA
  mathematical formulation, LoRA parameter-efficient training, quantization fundamentals, QLoRA, full
  vs LoRA vs QLoRA, fine-tuning workflow and applications.
- **LLM Lecture Notes pp. 2–4 (module 1, §1.1–1.7):** why fine-tune; the SFT record
  (instruction / input / output); `L_SFT(θ) = − Σ_t log P_θ(y_t | x, y_<t)`; the token-loss worked
  example 1.609 / 0.223 / 0.693 → 0.842 nats; dataset quality; full fine-tuning (weights, gradients,
  optimizer states; overfitting, catastrophic forgetting); PEFT; `W′ = W₀ + ΔW`, `ΔW = BA`, the shapes,
  `W′ = W₀ + (α/r)BA`; the 4,096 × 4,096, r = 8 → 65,536 (256×) count and "the frozen base model must
  still be loaded"; QLoRA (quantized frozen base, dequantized compute, trainable adapters); the
  three-row comparison table; the `LoraConfig` code; five common mistakes; five checkpoint questions
  (why cheaper; SFT objective; 3,072 × 3,072 at r = 4; why frozen; what QLoRA adds).
- **NLP Practice Sample Paper, Section A** (MCQs): Q27 α = 16, r = 4, BA entry 0.03 → 0.12; Q28 16
  equal 4-bit levels on [−1, 1], 0.5 → 0.467; Q29 a model that continues text but ignores instructions
  → instruction tuning on (instruction, response) pairs.
- **Sample Paper Section B Q13** (the long question): a 13 B model on one 24 GB GPU. (a) weight memory
  in 16-bit and 4-bit (26 GB, 6.5 GB); (b) LoRA r = 16 on four 5,120 × 5,120 attention matrices in 40
  layers → 26,214,400 trainable, ≈ 0.20 %; (c) compare full / LoRA / QLoRA and recommend (QLoRA);
  (d) workflow from pre-trained model to a deployed instruction-following model.
- No portal quiz or mid-term question covers this block, so no slide-vs-graded conflict exists.

Not in the lecture notes, but taught (and flagged in the scene text, as the notes do): the 16 bytes per
weight training rule of thumb, B = 0 initialisation, merging, absmax int8, NF4, double quantization and
paged optimizers.

Expected working: shapes first, then r(d_in + d_out) per matrix, × matrices × layers, then % of the
whole model; parameters × bytes for memory; step = range / (levels − 1) for uniform levels; a
comparison table and a recommendation backed by memory numbers; an 8-step workflow.

## 2. The beginner's starting point

They know (blocks 03–07): weights and weight matrices, gradients and gradient descent, the attention
projections W_Q, W_K, W_V, W_O, GPT as a next-token predictor, cross-entropy as −ln p, and the
sampling temperature. They have **not** met: training a second time on a small set, what a training
record looks like, masking the loss, memory per weight during training, rank, matrix shapes as a
counting tool, bits and bytes as model memory, rounding to a few levels. Bytes and bits are explained
in plain words when they first appear (c04).

## 3. Concepts, in order (prerequisite in brackets)

| id | Concept | Builds on |
|---|---|---|
| c01 | Pre-training vs fine-tuning (why fine-tune, why cheaper) | block 07 |
| c02 | Supervised fine-tuning: the record, the loss, masking, data quality | c01, block 07 loss |
| c03 | Instruction tuning (and how it relates to SFT) | c02 |
| c04 | Full fine-tuning → PEFT (memory per weight, risks, freeze, adapters) | c02 |
| c05 | The LoRA idea: low rank (a grid from a column and a row) | c04, block 05 W_Q… |
| c06 | LoRA maths: shapes, α/r, B = 0 start, a hand update, merging | c05 |
| c07 | LoRA parameter counts and % saved | c06 |
| c08 | Bits, bytes and model memory (formats, 2^b values) | c04 |
| c09 | Rounding to fewer levels: uniform 4-bit, absmax int8, outliers, NF4 | c08 |
| c10 | QLoRA (4-bit frozen base + adapters; double quantization; paged optimizers) | c06, c09 |
| c11 | Full vs LoRA vs QLoRA: table and how to recommend | c04, c07, c10 |
| c12 | Fine-tuning workflow and applications (gap item; when to use RAG instead) | all |
| c13 | One full question: Sample Paper B Q13 (faded) | all |
| c14 | Recap and exam card | all |

## 4. Each concept

**c01 Pre-training vs fine-tuning.** Core: first learn language from a huge pile of raw text, then
teach the job on a small, carefully chosen set, starting from the learned weights. Analogies: an MBBS
degree then a specialisation (chosen, matches the notes); a new employee's induction; a general cook
learning one restaurant's menu. Build: a two-column table filled row by row (data, labels, starts
from, cost, learns) with the columns called "stage 1" and "stage 2" until the Name-it scene. Traps:
thinking fine-tuning teaches language from zero; thinking it needs as much data. Check: the
checkpoint "why is fine-tuning cheaper than pre-training?".

**c02 SFT.** Core: show (prompt, ideal answer) pairs and train the model to produce the answer, with
the same next-token loss as block 07. Analogy: practising with model answers. Build: the instructor's
JSON record; the prompt and answer token rows with the prompt greyed out (no grade) and the answer
graded; the instructor's loss table 1.609 / 0.223 / 0.693 → 0.842 cell by cell. Name: SFT, teacher
forcing, loss masking; the formula with x, yₜ, y<t, θ labelled. Watch out: data quality (duplicates,
wrong answers, private data, test questions leaking into training; keep a held-out test set). Check:
which tokens add to the loss in answer-only SFT.

**c03 Instruction tuning.** Core: SFT on many different tasks phrased as instructions, so the model
learns the habit of doing what an instruction says. Analogy: practising model answers to many kinds of
question so you learn to read the question first. Build: the Q29 base model continuing "Summarise
this paragraph…"; four varied (instruction, response) examples; a new unseen instruction followed.
Name: instruction tuning, plus the three-box relation (SFT = how we train; instruction tuning = what
data; which weights move = next concept). Watch out: temperature, compression or more raw text do not
teach a skill (Q29's distractors). Check: SFT vs instruction tuning vs full/LoRA statement.

**c04 Full fine-tuning → PEFT.** Core: updating every weight costs ≈ 16 bytes per weight in training
memory and risks forgetting; lock the big model and train a small add-on instead. Build: a table of
bytes per trained weight (2 + 2 + 4 + 8 = 16, flagged as a rule of thumb not in the notes); 7 B × 16 =
112 GB vs a 24 GB GPU; the three risks; the fix: 14 GB locked + 4 M × 16 B = 0.064 GB trained. Name
(two scenes): full fine-tuning, optimizer state, catastrophic forgetting; freeze, PEFT, adapter, with
the PEFT family for recognition. Watch out: the frozen base must still be loaded (lecture quote).
Check: why freezing saves most of the memory (checkpoint "why are base weights frozen").

**c05 The LoRA idea.** Core: the change a task needs is simple, so describe it with two thin matrices
instead of a full grid. Analogies: stencils on a wall; a times table (chosen: 100 cells rebuilt from a
row and a column, very concrete); a recipe "double everything". Build: a 3 × 3 grid from the column
(1, 2, 3) and the row (2, 0, 1), cell by cell (9 numbers from 6); then B (4,096 × r) times A (r × 4,096)
and 65,536 vs 16,777,216 numbers. Name: rank, LoRA; where it is applied (q_proj, v_proj). Check: why
LoRA can describe a 4,096 × 4,096 change with 65,536 numbers.

**c06 LoRA maths.** Core: W′ = W₀ + (α/r)·BA with A r × d_in, B d_out × r. Build: shapes (inner r's
meet, BA has W₀'s shape); the dial α/r with Q27's numbers (0.03 → 0.12); B = 0 at the start so W′ = W₀
(and why not both zero); a 2 × 2 update by hand (W₀ = I, B = (1, 2)ᵀ, A = (0.5, −1), α = 2, r = 1 →
W′ = [2 −2; 2 −3]); two paths for x = (1, 1) giving the same (0, −1), which is why merging costs
nothing at inference. Name: scaling factor, merging, the full formula with ℝ^(m×n) read aloud. Watch
out: Q27's distractors (0.48 uses α, 0.0075 uses r/α, 0.03 forgets the scale); swapped A/B shapes.
Check: α = 32, r = 8, BA entry −0.05, W₀ entry 0.40 → 0.20 (notes Practice Q6).

**c07 LoRA parameter counts.** Core: per matrix r(d_in + d_out); then × matrices × layers; compare
with the full count. Build: the lecture's 4,096², r = 8 table row by row (32,768 + 32,768 = 65,536;
16,777,216; 256×; 0.39 %); the shortcut and the checkpoint 3,072², r = 4 (24,576; 384×; 0.26 %); a
whole model (7 B, 32 layers, q and v, r = 8 → 4,194,304 = 0.06 %). Name: saving factor, % trained.
Watch out: r × d instead of r(d_in + d_out); % of one matrix vs % of the model; "the model is 256×
smaller". Check: 4,096 × 11,008 at r = 8 → 120,832 (non-square, Practice Q2).

**c08 Bits, bytes and memory.** Core: memory for weights = parameters × bytes per parameter; fewer
bits means fewer possible values. Analogy: a ruler marked every centimetre instead of every
millimetre. Build: the formats table (32/16/8/4 bits → 4/2/1/0.5 bytes → 7 B and 13 B columns, cell by
cell, 26 GB and 6.5 GB marked); 2^b values (2, 4, 16, 256). Name: quantization, quantization level,
fp32, fp16/bf16, int8. Check: 70 B in 4-bit → 35 GB.

**c09 Rounding to fewer levels.** Core: pick the allowed values, then round each weight to the nearest.
Build: 16 even levels on [−1, 1] drawn as dots (step 2/15), 0.5 → 0.467 (Q28); absmax int8 table for
(0.5, −1.2, 0.3, 2.4) → (26, −64, 16, 127) → (0.491, −1.209, 0.302, 2.400), errors ≤ 0.009; the bell
shape of weights and the NF4 levels drawn from normal quantiles next to the even ones. Name: absmax,
dequantize, NF4, outlier. Watch out: change 2.4 to 24 and every small weight's error grows to ≈ 0.07
(fix: small blocks with their own scale). Check: 0.25 → 0.200 (dividing by 16 instead of 15 is the
trap).

**c10 QLoRA.** Core: 4-bit frozen base + 16-bit LoRA adapters; the base is dequantized for each
multiply; gradients reach only A and B. Build: the lecture's QLoRA pipeline figure box by box with the
backward arrow; the 13 B memory table (LoRA 26 + 0.42 GB ✗ vs QLoRA 6.5 + 0.42 GB ✓); the three
QLoRA-paper tricks. Name: QLoRA, double quantization, paged optimizer. Watch out: QLoRA does not train
4-bit weights; small quality loss; slower. Check: the checkpoint "what does QLoRA add to LoRA?".

**c11 Full vs LoRA vs QLoRA.** Core: same task, three memory budgets. Build: the lecture's comparison
table row by row with bytes per parameter; a decision table (7 B on 24 GB → LoRA; 70 B on 48 GB →
QLoRA) with the rule "pick the method with the least compromise that fits". Name: the answer layout.
Check: 30 B on 24 GB → QLoRA.

**c12 Workflow and applications (gap item, full builds).** Core: eight steps from base model to a
monitored deployment. Build: steps 1–4 and 5–8 as boxes, one per Continue; the instructor's
`LoraConfig` lines mapped back to r, α (α/r = 2), dropout and target modules; applications and "when
not to fine-tune" (changing facts → RAG, lecture quote p. 12). Name: RAG. Watch out: the lecture's five
common mistakes. Check: deploying because training loss fell.

**c13 One full question (faded).** Worked: B Q13 (a)–(d) with the paper's numbers. Blanks: a 7 B model
on 12 GB, r = 8 on four 4,096² matrices in 32 layers → 14 GB / 3.5 GB; 65,536 → 262,144 → 8,388,608 →
0.12 %; QLoRA. Support: (c) and (d) as fill-in skeletons. Check: 1.3 B model, r = 4 on two 2,048²
matrices in 24 layers → 786,432.

**c14 Recap and exam card.** Two recap screens and an exam card.

## 5. Try-it widgets

None. The engine's widgets (tokenizer, regex, dfa, grammar) do not fit matrices or memory sums.
Wished-for widget: a LoRA calculator (d_in, d_out, r, matrices, layers, model size → count and %), and
a quantization slider (bits, range, weight → nearest level).

## 6. How the block ends

c13 builds up to Sample Paper B Q13 end to end on paper (worked → blank → with support → a fresh
check), and c14 collects the recipes for Q27 (α/r), Q28 (levels) and Q29 (instruction tuning).

## Phase D: cold self-review fixes

I re-read only `walk.json` in order, as a beginner who has seen nothing else. Fixed:

- c05-build2 used W′ with no reading; it now says "the new grid W′ (say 'W prime')".
- c05-name used "d_out × d_in" before c06 explains it; it now says "d_out rows and d_in columns".
- c06-build5 used h with no meaning; it now says "the layer's output is h = …".
- c06-build4 wrote matrices as [1 −2; 2 −4] with the semicolon explained only on the stage; the text
  now says "written row by row with ; between rows".
- c02-build2 said the prompt's "labels are switched off" without saying what a label is; it now
  defines a label as the token the model should predict at that position.
- c10-build2 and c11-build2 used "activations" with no gloss; c10-build2 now defines them (the
  in-between outputs each layer keeps for the backward pass).
- c12-build1 used "chat template" with no gloss; it is now explained in brackets. c12-build2 says
  "loss on the validation set" (the split taught in c02-watch) instead of "validation loss".
- c13-build2 pointed to "concept 12", which the learner never sees numbered; it now says "the eight
  workflow steps".
- Caught by the lint before the read: "QLoRA" appeared before its Name-it scene in c09-name (NF4's
  source), c10-build2 (table columns) and c10-build3; reworded to "a 2023 paper on 4-bit
  fine-tuning", "16-bit base + LoRA / 4-bit base + LoRA" and "the paper behind this method". "NF4"
  appeared in c08-name before c09 names it; removed. Eight scenes over 90 words were tightened, and
  four layout overlaps were moved apart.

Left as is: twelve 26–38-word sentences in exam, recap and support scenes, where the sentence is a
list or chain the learner copies (the workflow chain, the Q13 answers); splitting them would break
up one answer. The int8 example keeps the notes' −63.5 → −64 tie (Practice Q4) and says halves
round away from zero, so the walkthrough and the notes give the same numbers.
