# 08 · GPT fine-tuning: SFT, LoRA and QLoRA

> Sources: LLM_Lecture_Notes pp. 1–4 (module 1: why fine-tune, SFT, full fine-tuning, PEFT, LoRA, QLoRA, workflow, common mistakes, checkpoint questions), Syllabus Unit 8, NLP Practice Sample Paper Section A Q27–Q29 and Section B Q13, Syllabus "Preparation Guidelines" (LoRA named among the maths to study).
> Exam weight evidence: the sample paper has 3 MCQs here (LoRA scaling α/r, 4-bit quantization level, instruction tuning) and one long question (B Q13: weight memory in 16-bit and 4-bit, LoRA trainable parameters and % of the model, full vs LoRA vs QLoRA, workflow). The instructor's guidelines single out "the maths of … LoRA". No portal quiz covered this block. Final weights are unknown.

## Big picture

A pre-trained GPT has read a huge amount of text and can continue any passage, but it does not automatically follow instructions, use a company's format, or speak a specialist's language [LLM Notes p. 2]. **Fine-tuning** means continuing training from the pre-trained weights on a **small, curated** dataset, so the model specialises instead of learning language from scratch. The problem: a model with billions of weights is too expensive to update fully. **PEFT** methods freeze the big model and train only a tiny add-on; **LoRA** is the main one. **Quantization** stores the frozen weights in fewer bits, and **QLoRA** combines both, so a large model can be adapted on a single GPU.

> **Analogy:** Pre-training is a general MBBS degree. Fine-tuning is a short specialisation course. Full fine-tuning re-teaches the doctor everything; LoRA gives the same doctor a thin pocket handbook for the new speciality; QLoRA also compresses the doctor's huge library into pocket editions so it fits in a small room.

> **Yaad rakho:** Pre-training = bhasha seekhna; fine-tuning = kaam seekhna. LoRA = chhota add-on train karo, bada model frozen.

## Concepts

### Pretraining vs Fine-Tuning

**Plain meaning.** *Pre-training* = learning general language from a giant unlabelled corpus by predicting the next token. *Fine-tuning* = continuing training from those weights on a smaller labelled or curated dataset to adapt **behaviour, task, domain or style** [LLM Notes p. 2].

| | Pre-training | Fine-tuning |
|---|---|---|
| Data | huge raw text (e.g. 40 GB WebText for GPT-2) | small curated task data (thousands of examples) |
| Labels | none (next token is the label) | target responses, instructions, task labels |
| Starts from | random weights | pre-trained weights |
| Cost | very high (weeks, many GPUs) | low to moderate |
| Learns | grammar, facts, general patterns | format, task, domain terms, instruction following |

**Why fine-tuning is cheaper than pre-training** [LLM Notes p. 4, checkpoint]: it starts from weights that already encode language, needs far less data and far fewer steps, and (with PEFT) updates only a small fraction of the parameters.

### Supervised Fine-Tuning (SFT)

**Plain meaning.** Show the model pairs of (input, ideal answer) and train it to produce the answer. A record looks like [LLM Notes p. 2]:

    {
      "instruction": "Explain overfitting in one paragraph.",
      "input": "",
      "output": "Overfitting occurs when a model learns ..."
    }

**Exam formula** [LLM Notes p. 2]:

    L_SFT(θ) = − Σₜ log P_θ(yₜ | x, y<t)

- x = the prompt; yₜ = the target token at position t; y<t = the earlier target tokens; θ = the model's weights.
- It is the same next-token cross-entropy as pre-training, but computed on curated answers.
- **Teacher forcing**: the correct prefix is given at each step.
- **Answer-only SFT**: the prompt positions are **masked out of the loss** (their labels are ignored), so the model is graded only on the answer tokens [LLM Notes p. 2].

**Dataset quality** [LLM Notes p. 2]: representative prompts and accurate answers; remove duplicates, malformed examples, data leakage and private information; include edge cases; keep held-out validation and test sets and do not tune against the test set.

### Instruction Tuning

**Plain meaning.** Instruction tuning is SFT where the data are **many different tasks written as instructions** ("Summarise…", "Translate…", "List…"), each with a good response. The goal is not one task but the general habit of **doing what the instruction says** [LLM Notes p. 2: "For an instruction model, a record commonly contains an instruction, optional context and an ideal assistant answer"].

**Sample-paper scenario** [Sample Paper A Q29]: a pre-trained model keeps continuing text but ignores "Summarise this paragraph" → the fix is **instruction tuning on (instruction, response) pairs**, not higher temperature, quantization or more raw web text.

**How the terms relate** (a common confusion):
- **SFT** = the training method (supervised next-token loss on target answers).
- **Instruction tuning** = SFT whose data are diverse instructions → general instruction following.
- **Full fine-tuning vs PEFT** = a *different* question: **which parameters** are updated. You can do SFT/instruction tuning with full fine-tuning or with LoRA.

> **Analogy:** SFT is "practise with model answers". Instruction tuning is practising model answers to many different kinds of question, so you learn to read the question first.

### Full Fine-Tuning

**Plain meaning.** Update **all** (or most) weights of the model [LLM Notes p. 3].

**Pros:** most flexible; can reach the best quality for big changes.
**Cons** [LLM Notes p. 3]:
- Needs memory for the **weights, gradients and optimizer states** (Adam keeps two extra numbers per weight).
- Risk of **overfitting** on a small dataset.
- Risk of **catastrophic forgetting**: the model loses useful pre-trained abilities.
- One full copy of the model per task.

**Memory rule of thumb** (standard estimate, not in the lecture notes): mixed-precision training with Adam needs about **16 bytes per parameter** (2 weights + 2 gradients + 4 fp32 master copy + 8 Adam moments). A 7 B model → about 112 GB, far more than one GPU.

### Parameter-Efficient Fine-Tuning (PEFT)

**Plain meaning.** **Freeze** most pre-trained weights and train only a **small subset** or a **small number of new parameters** [LLM Notes p. 3].

**Why:** far less memory for gradients and optimizer states, faster training, less forgetting (the base is unchanged), and one small adapter file per task instead of a full model copy.

**Family members** (names for recognition): LoRA (low-rank updates, the lecture's focus), adapters (small layers inserted in each block), prefix/prompt tuning (trainable vectors added to the input), BitFit (train biases only).

> **Exam tip:** The lecture warns: PEFT reduces **trainable** parameters, not the size of the model you load. "The frozen base model must still be loaded" [LLM Notes p. 3].

### Low-Rank Adaptation (LoRA)

**Plain meaning.** Fine-tuning changes a big weight matrix W₀ by some update ΔW. LoRA's bet: this change is **simple** (low-rank), so it can be written as the product of two thin matrices B and A. Train only B and A; keep W₀ frozen [LLM Notes p. 3].

> **Analogy:** Instead of repainting a whole 4096 × 4096 wall pixel by pixel, you describe the change with a few stencils (r of them). r = 8 stencils are enough to describe the typical adjustment.

**Rank in plain words.** The rank of a matrix = how many independent "directions" (patterns) it contains. A rank-r matrix of size d × k can always be written as (d × r) times (r × k).

**Where LoRA is applied** [LLM Notes p. 4]: usually the attention projections, e.g. `target_modules = ["q_proj", "v_proj"]`. Names differ across model families, so inspect the architecture.

### LoRA mathematical formulation

**Exam formula** [LLM Notes p. 3]:

    W′ = W₀ + ΔW,   ΔW = B A
    W₀ ∈ ℝ^(d_out × d_in)  (frozen)
    A  ∈ ℝ^(r × d_in)      (trainable)
    B  ∈ ℝ^(d_out × r)     (trainable)
    r ≪ min(d_out, d_in)

    Scaled form:  W′ = W₀ + (α / r) · B A

- BA has the same shape as W₀ (d_out × r times r × d_in = d_out × d_in).
- **α** (lora_alpha) is a scaling hyperparameter; the update is multiplied by α / r [LLM Notes p. 3].
- Forward pass: h = W₀x + (α/r)·B(Ax). Compute Ax first (only r numbers), so it is cheap.
- **Initialisation** (LoRA paper, not in the lecture notes): A random, **B = 0**, so ΔW = 0 at the start and training begins exactly at the pre-trained model.
- **Merging** (LoRA paper): after training, add (α/r)BA into W₀ once, so inference has **no extra latency**. Or keep adapters separate and swap them per task.

**Sample-paper scaling** [Sample Paper A Q27]: α = 16, r = 4 → α/r = 4. An entry of BA equal to 0.03 contributes 4 × 0.03 = **0.12**.

### LoRA parameter-efficient training

**Parameter count for one matrix:**

    full fine-tuning:   d_out × d_in
    LoRA:               r × d_in + d_out × r = r (d_in + d_out)
    saving factor:      (d_out × d_in) / (r (d_in + d_out))
    % trained:          100 × r (d_in + d_out) / (d_out × d_in)

**Lecture example** [LLM Notes p. 3]: 4,096 × 4,096 at r = 8:
- Full: 4,096 × 4,096 = **16,777,216**.
- LoRA: 8 × 4,096 + 4,096 × 8 = **65,536**.
- **256 times fewer** trainable parameters (0.39%) for this matrix.

**Checkpoint question** [LLM Notes p. 4]: 3,072 × 3,072 at r = 4 → LoRA = 4 × 3,072 + 3,072 × 4 = **24,576** vs 9,437,184 full → **384×** fewer (0.26%).

**For a whole model:** multiply by the number of adapted matrices per layer and the number of layers, then compare with the **total** model size.

### Quantization fundamentals

**Plain meaning.** Store each number with **fewer bits**. Fewer bits = fewer possible values, so each weight is **rounded** to the nearest allowed level. Memory shrinks; a small rounding error is added [LLM Notes p. 3].

**Bytes per parameter** (memory for weights alone = parameters × bytes):

| Format | Bits | Bytes/param | 7 B model | 13 B model |
|---|---|---|---|---|
| fp32 | 32 | 4 | 28 GB | 52 GB |
| fp16 / bf16 | 16 | 2 | 14 GB | 26 GB |
| int8 | 8 | 1 | 7 GB | 13 GB |
| 4-bit (int4 / NF4) | 4 | 0.5 | 3.5 GB | 6.5 GB |

**Levels.** b bits give 2^b levels: 8 bits → 256, 4 bits → 16.

**Uniform 4-bit quantization in [−1, 1]** [Sample Paper A Q28]: 16 equally spaced levels including −1 and 1, so the step is 2/15 = 0.1333. Levels: −1, −0.867, …, 0.333, **0.467**, 0.600, …, 1. The weight 0.5 is stored as **0.467** (distance 0.033; 0.600 is 0.1 away).

**Absmax (scale) quantization to int8** (new example): x = (0.5, −1.2, 0.3, 2.4).
1. Scale = 127 / max|x| = 127 / 2.4 = 52.92.
2. q = round(x × scale) = (26, −64, 16, 127).
3. Dequantize: q / scale = (0.491, −1.209, 0.302, 2.400). Errors ≈ 0.01 or less.

One large value (an **outlier**) stretches the scale and makes small weights coarse, which is why real methods quantize in small **blocks**, each with its own scale.

**NF4 idea** (QLoRA paper, not in the lecture notes): pre-trained weights are roughly **normally distributed** (most near 0, few large). NF4 ("4-bit NormalFloat") places its 16 levels at the **quantiles of a normal distribution**, so each level is used about equally often. More levels near 0, where most weights are, means less rounding error than evenly spaced int4.

### Quantized LoRA (QLoRA)

**Plain meaning.** QLoRA = **quantized frozen base** (commonly 4-bit) + **trainable LoRA adapters** [LLM Notes p. 3]. The base weights stay frozen in 4-bit; during the forward pass they are **dequantized** to a higher-precision compute type (e.g. bf16) for the multiplication; gradients flow only into the LoRA adapters [LLM Notes p. 3].

    forward:  h = dequant(W₀⁴ᵇⁱᵗ) x + (α/r) B A x
    trained:  A, B only (kept in 16-bit)

**Extra techniques** (QLoRA paper, not in the lecture notes): NF4 data type, **double quantization** (quantize the scale constants too) and **paged optimizers** (move optimizer state to CPU memory when the GPU is full).

**Checkpoint answer** [LLM Notes p. 4]: "What additional technique does QLoRA use compared with LoRA?" → **quantization of the frozen base model** (4-bit).

**Caveat** [LLM Notes p. 4]: do not assume QLoRA always matches full fine-tuning quality exactly.

### Full Fine-Tuning vs LoRA vs QLoRA

[LLM Notes p. 3]

| Method | Base weights | Trainable parameters | Memory | Trade-off |
|---|---|---|---|---|
| Full fine-tuning | updated (usually mixed precision) | most/all weights | highest: weights + gradients + optimizer states for every weight | most flexible; risk of forgetting; one full copy per task |
| LoRA | frozen (16-bit) | low-rank adapters A, B | base weights + small adapter state | small trainable state; base must still be loaded |
| QLoRA | frozen **and quantized** (4-bit) | low-rank adapters A, B | lowest | fits big models on one GPU; small quantization quality loss; slower due to dequantization |

> **Yaad rakho:** Full = sab update. LoRA = base frozen, BA train. QLoRA = base frozen + 4-bit, BA train.

### Fine-Tuning workflow and applications

**Workflow** [LLM Notes pp. 2–4; Sample Paper B Q13(d)]:
1. **Choose** a pre-trained base model (size fits the hardware; licence).
2. **Collect and clean** data: (instruction, input, output) records; remove duplicates, leakage and private data; split train / validation / test.
3. **Tokenize** with the model's tokenizer; apply the chat/prompt template; **mask prompt labels** for answer-only SFT.
4. **Configure PEFT**: e.g. `LoraConfig(task_type=CAUSAL_LM, r=8, lora_alpha=16, lora_dropout=0.05, target_modules=["q_proj","v_proj"])`; for QLoRA load the base in 4-bit first.
5. **Train** with a modest learning rate; watch the validation loss.
6. **Evaluate** on held-out prompts (not just training loss), plus task metrics and human checks.
7. Optionally **align** with preference data (RLHF or DPO, block 09).
8. **Deploy**: merge the adapter into W₀ or serve base + adapter; monitor.

**Common mistakes** [LLM Notes p. 4]: loss on prompt tokens when answer-only SFT was intended; too high a learning rate (damages pre-trained behaviour); judging only by training loss; assuming adapters remove the need to load the base; assuming QLoRA always equals full fine-tuning.

**Applications:** domain assistants (legal, medical, customer support), a fixed output format (JSON, reports), a house style or tone, classification or extraction, code in a company's own libraries, low-resource languages.

**When not to fine-tune** (link to block 11): for frequently changing facts, use RAG; "fine-tuning changes how a model responds; RAG supplies what it should consult" [LLM Notes p. 12].

## Worked examples

### Example 1 — LoRA parameters for one matrix [LLM Notes p. 3]

W₀ is 4,096 × 4,096, r = 8.

| Item | Working | Value |
|---|---|---|
| Full update | 4,096 × 4,096 | 16,777,216 |
| A (r × d_in) | 8 × 4,096 | 32,768 |
| B (d_out × r) | 4,096 × 8 | 32,768 |
| LoRA total | 32,768 + 32,768 | 65,536 |
| Saving | 16,777,216 / 65,536 | 256× fewer |
| % trained | 65,536 / 16,777,216 × 100 | 0.39% |

"This does not mean the entire model is 256 times smaller: the frozen base model must still be loaded" [LLM Notes p. 3].

### Example 2 — The sample-paper 13 B question [Sample Paper B Q13]

A 13-billion-parameter model on one 24 GB GPU; LoRA r = 16 on the 4 attention matrices (each 5,120 × 5,120) in each of 40 layers.

**(a) Weight memory.**
- 16-bit: 13 × 10⁹ × 2 bytes = **26 GB** (does not fit in 24 GB).
- 4-bit: 13 × 10⁹ × 0.5 bytes = **6.5 GB**.

**(b) LoRA trainable parameters.**

| Step | Working | Value |
|---|---|---|
| Per matrix | 16 × (5,120 + 5,120) | 163,840 |
| Per layer (4 matrices) | 4 × 163,840 | 655,360 |
| 40 layers | 40 × 655,360 | **26,214,400** (≈ 26.2 M) |
| % of model | 26,214,400 / 13 × 10⁹ × 100 | **≈ 0.20%** |

(For comparison, full training of one 5,120 × 5,120 matrix is 26,214,400 weights: the whole LoRA budget equals one matrix.)

**(c) Compare and recommend.**
- Full fine-tuning: needs ≈ 16 bytes/param ≈ 208 GB (weights, gradients, Adam states) → impossible on 24 GB.
- LoRA (16-bit base): 26 GB for the frozen weights alone → does not fit.
- QLoRA: 6.5 GB base + adapters (26.2 M × ~16 bytes ≈ 0.42 GB with gradients and Adam) + activations → **fits**. **Recommend QLoRA**, accepting a small possible quality loss from 4-bit rounding.

**(d) Workflow:** base model → curated instruction data (clean, split) → tokenize, mask prompts → load base in 4-bit, add LoRA (r = 16, α, dropout, target q/k/v/o) → train → evaluate on held-out prompts → optional DPO/RLHF → merge or serve adapter → monitor.

### Example 3 — Checkpoint question: 3,072 × 3,072 at rank 4 [LLM Notes p. 4]

- LoRA = 4 × 3,072 + 3,072 × 4 = 12,288 + 12,288 = **24,576**.
- Full = 3,072² = 9,437,184.
- 9,437,184 / 24,576 = **384×** fewer; 0.26% trained.

### Example 4 — LoRA update by hand (new example)

W₀ = I (2 × 2 identity), r = 1, α = 2, B = (1, 2)ᵀ (2 × 1), A = (0.5, −1) (1 × 2).

    BA = [1] [0.5  −1]  =  [0.5  −1]
         [2]               [1.0  −2]
    α/r = 2/1 = 2
    W′ = W₀ + 2·BA = [1 0] + [1  −2]  =  [2  −2]
                     [0 1]   [2  −4]     [2  −3]

For x = (2, 1): Ax = 0.5·2 − 1·1 = 0; so W′x = W₀x + 2·B·0 = (2, 1). (Check: (2·2 − 2·1, 2·2 − 3·1) = (2, 1) ✓.) A 2 × 2 full update has 4 numbers; LoRA here has 2 + 2 = 4 (no saving at this tiny size; savings appear when d ≫ r).

### Example 5 — Quantization levels [Sample Paper A Q28]

16 levels on [−1, 1] including both ends: level k = −1 + k × (2/15), k = 0 … 15. For w = 0.5: k = (0.5 + 1) × 15/2 = 11.25 → nearest k = 11 → −1 + 22/15 = **0.467**. Rounding error 0.033.

## How it is asked

- **Sample Paper A Q27** (MCQ): compute (α/r) × an entry of BA.
- **Sample Paper A Q28** (MCQ): find the nearest uniform 4-bit level.
- **Sample Paper A Q29** (MCQ, scenario): which fix makes a base model follow instructions → instruction tuning.
- **Sample Paper B Q13** (long, likely the main format): (a) weight memory at 16-bit and 4-bit, (b) LoRA trainable count and % of the model, (c) compare full / LoRA / QLoRA and recommend with reasons, (d) outline the workflow.
- **Lecture checkpoint questions** [LLM Notes p. 4] are likely short-answer prompts: why fine-tuning is cheaper than pre-training; write the SFT objective and explain its terms; LoRA parameters for 3,072 × 3,072 at r = 4; why base weights are frozen; what QLoRA adds.

## Exam recipe

**A. LoRA parameter count**
1. Write shapes: W₀ (d_out × d_in), A (r × d_in), B (d_out × r).
2. Per matrix: r × (d_in + d_out).
3. × matrices per layer × layers.
4. Full = d_out × d_in per matrix (or the whole model size).
5. Ratio = full / LoRA; % = LoRA / full × 100.

**B. LoRA scaling**
1. Scale = α / r. 2. ΔW entry = scale × (BA entry). 3. W′ = W₀ + ΔW.

**C. Weight memory**
1. Parameters × bytes (fp32 4, fp16 2, int8 1, 4-bit 0.5). 2. Divide by 10⁹ for GB. 3. Compare with GPU memory.

**D. Uniform quantization**
1. Step = range / (levels − 1). 2. Index = (w − min) / step, round. 3. Level = min + index × step.

**E. Recommend a method**
1. Check memory: full (≈16 B/param), LoRA (2 B/param base), QLoRA (0.5 B/param base).
2. Pick the cheapest that fits and meets quality. 3. Name the trade-off.

**F. SFT objective**
Write `L_SFT = − Σₜ log P_θ(yₜ | x, y<t)`, define x, yₜ, y<t, θ, and say prompt tokens are masked for answer-only SFT.

## Traps

- **Swapping A and B shapes.** A is r × d_in, B is d_out × r, so BA is d_out × d_in. Fix: write the shapes first.
- **Counting LoRA as r × d.** It is r × (d_in + d_out): two thin matrices.
- **"LoRA makes the model 256× smaller."** Only the trainable part shrinks; the frozen base is still loaded [LLM Notes p. 3].
- **Forgetting α/r.** With α = 16, r = 4, the BA entry is multiplied by 4, not 16 and not 1/4.
- **Mixing bits and bytes.** 4-bit = 0.5 byte per parameter; 13 B × 0.5 = 6.5 GB.
- **Using % of one matrix when asked for % of the full model.** Divide the total LoRA count by the whole model's parameter count.
- **"QLoRA trains 4-bit weights."** The 4-bit base is frozen; only the 16-bit adapters train.
- **Treating SFT and full fine-tuning as alternatives.** SFT is the objective; full vs LoRA is which weights move.
- **Raising temperature to fix instruction following.** Decoding cannot teach a skill; instruction tuning does [Sample Paper A Q29].
- **Loss on prompt tokens** when answer-only SFT is intended [LLM Notes p. 4].

## Practice

**Q1.** (new example) A 7 B model has 32 layers with d = 4,096. LoRA (r = 8) is applied to q_proj and v_proj (each 4,096 × 4,096) in every layer. Find the trainable parameters and the % of the model.

<details><summary>Answer</summary>

Per matrix: 8 × (4,096 + 4,096) = 65,536. Per layer: 2 × 65,536 = 131,072. 32 layers: 4,194,304 (≈ 4.19 M). % = 4,194,304 / 7 × 10⁹ × 100 ≈ **0.06%**.

</details>

**Q2.** (new example) A LoRA adapter is placed on a 4,096 × 11,008 feed-forward matrix with r = 8. Count the LoRA parameters, the full parameters and the saving.

<details><summary>Answer</summary>

LoRA = 8 × (4,096 + 11,008) = 8 × 15,104 = 120,832. Full = 4,096 × 11,008 = 45,088,768. Saving ≈ 373×; 0.27% trained.

</details>

**Q3.** (adapted from Sample Paper B Q13(a)) Estimate the memory for the weights of a 7 B model in fp32, fp16, int8 and 4-bit. Which formats fit on a 16 GB GPU (weights only)?

<details><summary>Answer</summary>

fp32 28 GB, fp16 14 GB, int8 7 GB, 4-bit 3.5 GB. fp16, int8 and 4-bit fit (fp16 barely, leaving 2 GB for activations); fp32 does not.

</details>

**Q4.** (new example) Quantize x = (0.5, −1.2, 0.3, 2.4) to int8 with absmax scaling and dequantize. Why does one outlier hurt?

<details><summary>Answer</summary>

Scale = 127/2.4 = 52.92. q = (26, −64, 16, 127). Dequantized = (0.491, −1.209, 0.302, 2.400). The largest |x| sets the scale; a big outlier makes the step large (1/52.92 ≈ 0.019 here), so small weights lose precision. Block-wise scales or NF4 reduce this.

</details>

**Q5.** (adapted from LLM Notes p. 4 checkpoints) Why are base weights frozen in LoRA and QLoRA? What does QLoRA add?

<details><summary>Answer</summary>

Frozen base weights need no gradients or optimizer states, which saves most of the memory; they keep the pre-trained knowledge (less catastrophic forgetting); and one base can serve many small task adapters. QLoRA adds 4-bit quantization of the frozen base (NF4, double quantization, paged optimizers), dequantized for computation, while the LoRA adapters train in higher precision.

</details>

**Q6.** (new example) With α = 32 and r = 8, an entry of BA is −0.05 and the matching entry of W₀ is 0.40. What is the entry of W′?

<details><summary>Answer</summary>

α/r = 4. ΔW = 4 × (−0.05) = −0.20. W′ = 0.40 − 0.20 = **0.20**.

</details>

## One-day revision

**Pre-training vs fine-tuning.** Pre-training: huge raw text, next-token loss, from random weights, very costly. Fine-tuning: continue from pre-trained weights on small curated data to adapt behaviour, task, domain or style [LLM Notes p. 2].

**SFT.** (instruction, input, output) records; `L_SFT = − Σₜ log P_θ(yₜ | x, y<t)`; teacher forcing; mask prompt tokens for answer-only SFT. Mini: probs 0.20, 0.80, 0.50 → mean loss 0.842 nats [LLM Notes p. 2]. Data: representative, clean, no leakage, held-out test.

**Instruction tuning.** SFT on many tasks phrased as instructions → general instruction following. Fixes a base model that only continues text [Sample Paper A Q29].

**Full fine-tuning.** All weights move; needs weights + gradients + optimizer states (≈16 B/param with Adam); risks overfitting and catastrophic forgetting [LLM Notes p. 3].

**PEFT.** Freeze most weights, train a small subset or new small parameters; base still loaded [LLM Notes p. 3].

**LoRA.** `W′ = W₀ + (α/r)·BA`; A: r × d_in, B: d_out × r; W₀ frozen; B = 0 at start; merge after training. Count = r(d_in + d_out). 4,096², r = 8 → 65,536 vs 16,777,216 = 256× fewer. 3,072², r = 4 → 24,576 (384×). α = 16, r = 4, BA entry 0.03 → 0.12.

**Quantization.** Fewer bits per weight; b bits = 2^b levels. fp32 4 B, fp16 2 B, int8 1 B, 4-bit 0.5 B. 16 levels on [−1, 1]: step 2/15; 0.5 → 0.467. Absmax int8: scale = 127/max|x|. NF4: levels at normal quantiles.

**QLoRA.** 4-bit frozen base + 16-bit LoRA adapters; dequantize for compute; plus double quantization and paged optimizers. Lowest memory, small quality trade-off.

**13 B on 24 GB** [Sample Paper B Q13]: 16-bit 26 GB, 4-bit 6.5 GB; LoRA r = 16, 4 × 5,120² × 40 layers → 26,214,400 = 0.20% → choose QLoRA.

**Workflow.** Base → data → tokenize/mask → LoRA config → train → evaluate held-out → (align) → merge/deploy.

- **Exam:** LoRA count: show A and B shapes, per-matrix count, × matrices × layers, then % of the whole model.
- **Exam:** Recommend with memory numbers: full ≈16 B/param, LoRA 2 B/param base, QLoRA 0.5 B/param base.
- **Trap:** LoRA does not shrink the loaded model; QLoRA does not train the 4-bit weights.
- **Trap:** Scale is α/r (16/4 = 4).

## Two-hour revision

- Fine-tuning = continue training a pre-trained model on small curated data.
- SFT loss = − Σ log P(yₜ | x, y<t); mask prompt tokens; instruction tuning = SFT on diverse instructions.
- Full FT: all weights, huge memory, forgetting risk. PEFT: freeze base, train a little.
- LoRA: W′ = W₀ + (α/r)BA, A r × d_in, B d_out × r; count r(d_in + d_out).
- 4,096², r = 8 → 65,536 (256× fewer).
- Memory: params × bytes; 4-bit = 0.5 byte; 13 B → 26 GB (fp16), 6.5 GB (4-bit).
- QLoRA = 4-bit frozen base (NF4) + LoRA adapters.
- **Exam:** Sample B Q13 answer: 26 GB / 6.5 GB; 26,214,400 trainable (0.20%); QLoRA.
- **Trap:** Divide by the whole model when asked for "% of the full model".

## Thirty-minute revision

- Pre-train = learn language; fine-tune = learn the job on small curated data.
- SFT: − Σ log P(yₜ | x, y<t), prompt tokens masked. Instruction tuning fixes "doesn't follow instructions".
- LoRA: W′ = W₀ + (α/r)·B A; trainable = r(d_in + d_out); 4,096², r = 8 → 65,536 = 256× fewer.
- α/r scales the update: 16/4 = 4 → 0.03 becomes 0.12.
- Bytes/param: 4, 2, 1, 0.5 for fp32, fp16, int8, 4-bit.
- QLoRA = 4-bit frozen base + trainable LoRA; best for one small GPU.
- Full vs LoRA vs QLoRA: all weights / adapters on 16-bit base / adapters on 4-bit base.
- **Exam:** 16 uniform 4-bit levels on [−1, 1]: step 2/15; 0.5 → 0.467.
- **Trap:** The frozen base must still be loaded.
