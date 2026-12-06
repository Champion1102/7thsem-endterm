# 09 · LLM alignment: RLHF and DPO

> Sources: LLM_Lecture_Notes pp. 5–6 (module 2: why preference alignment, preference data, the RLHF pipeline, reward model loss, KL penalty, PPO, DPO, RLHF vs DPO, limitations, checkpoint questions), Syllabus Unit 9 (Unit 10 repeats its PPO/KL/DPO lines by mistake), NLP Practice Sample Paper Section A Q30–Q32 and Section B Q14, Syllabus "Preparation Guidelines" (DPO named among the maths to study).
> Exam weight evidence: the sample paper has 3 MCQs (Bradley–Terry probability, effect of raising β, what DPO needs) and one long question (B Q14: reward-model loss with σ given, the three RLHF stages and the KL penalty, DPO vs RLHF with a limitation of each, reward hacking). No portal quiz covered this block. Final weights are unknown.

## Big picture

After pre-training (block 07) and SFT (block 08), a model can follow instructions, but it may still give answers that are unhelpful, unsafe, rude or confidently wrong. **Alignment** means shaping the model's behaviour toward what people actually prefer. It is often easier for a person to **compare two answers** ("B is better than A") than to write the perfect answer [LLM Notes p. 5]. So we collect **preference pairs** (chosen vs rejected). **RLHF** turns them into a **reward model** and then uses reinforcement learning (**PPO**) to make the model earn more reward, with a **KL penalty** that keeps it close to the original model. **DPO** gets the same effect with one simple loss on the pairs, with no reward model and no RL loop.

> **Analogy:** A cooking student (the SFT model). RLHF: judges taste pairs of dishes and say which is better; a "taste critic" (reward model) learns their preferences; the student practises to please the critic, but a teacher (KL penalty) stops them drifting into weird dishes that only fool the critic. DPO: skip the critic, learn directly from the judges' pairwise verdicts.

> **Yaad rakho:** RLHF = SFT → reward model → PPO (+KL). DPO = seedha pairs se, reward model nahi, PPO nahi, par reference model chahiye.

## Concepts

### Introduction to LLM Alignment

**Plain meaning.** Alignment = making a model's outputs match human intentions and values: **helpful** (does the task), **honest** (does not make things up) and **harmless** (avoids dangerous or offensive output). SFT teaches by showing desired answers; preference alignment goes further by using **comparisons** of which answer is better [LLM Notes p. 5].

**Why it is needed** [LLM Notes p. 5]: for one prompt many answers can be acceptable, but one may be clearer, safer, more relevant or better calibrated. Writing a perfect target for every prompt is hard; comparing two candidates is easier.

**Where it sits:** pre-training → SFT → **preference alignment (RLHF or DPO)** → evaluation and deployment. InstructGPT/ChatGPT used SFT + RLHF (block 07).

### Human Preference Data

**Plain meaning.** For a prompt x, the model (or several models) writes two or more answers. A human labeller picks which is better. The label is **relative**: "for this prompt, this answer beats that one" [LLM Notes p. 5].

**Why comparisons** [LLM Notes p. 6, checkpoint]: people agree more on "which is better" than on an absolute score; it is faster than writing an ideal answer; and it captures qualities that are hard to write down (tone, safety, clarity).

**Quality issues:** labellers may disagree or be inconsistent; instructions must define "better"; datasets can over-represent some styles or viewpoints [LLM Notes p. 6].

### Chosen and Rejected Responses

**Exam notation** [LLM Notes p. 5]: a preference record has the prompt **x**, the **chosen** (winning) response **y_w** and the **rejected** (losing) response **y_l**.

    {
      "prompt":   "Explain overfitting simply.",
      "chosen":   "Overfitting is when a model memorizes ...",
      "rejected": "Overfitting is when the model is always correct ..."
    }

The rejected answer here is not just worse style; it is wrong. Both RLHF (to train the reward model) and DPO (directly) use exactly this (x, y_w, y_l) format [LLM Notes p. 6].

### Reward Modelling

**Plain meaning.** A **reward model** r_φ reads a prompt and a response and outputs **one number** (a scalar score) that predicts how much humans would like it. It is usually a copy of the SFT model with the next-token head replaced by a single-number head [LLM Notes p. 5].

**Bradley–Terry model.** The probability that the chosen answer beats the rejected one depends only on the **difference** of their scores:

    P(y_w ≻ y_l | x) = σ( r_φ(x, y_w) − r_φ(x, y_l) ) = e^(r_w) / (e^(r_w) + e^(r_l))

where σ(z) = 1 / (1 + e^(−z)) is the sigmoid (it squashes any number into 0–1; σ(0) = 0.5).

**Reward-model loss** [LLM Notes p. 5]:

    L_reward = − log σ( r_φ(x, y_w) − r_φ(x, y_l) )

Training pushes the chosen score **above** the rejected score. The loss is small when the gap is large and positive, ln 2 = 0.693 when the scores are equal, and large when the order is wrong.

**Lecture numbers** [LLM Notes p. 5]: chosen 2.0, rejected 0.5 → difference 1.5 → σ(1.5) ≈ 0.818 → loss = −ln 0.818 ≈ **0.201**. Reversing the scores gives σ(−1.5) = 0.182 → loss ≈ **1.701**, much larger.

> **Analogy:** A cricket umpire who only ever answers "which shot was better?". Over thousands of comparisons you can give every shot a rating, like Elo ratings in chess (also Bradley–Terry).

### Reinforcement Learning from Human Feedback (RLHF)

**Plain meaning.** Use human preferences as the "reward" in reinforcement learning. In RL language: the LLM is the **policy** π_θ; the prompt is the **state**; each generated token is an **action**; the reward model's score of the finished answer is the **reward** [LLM Notes pp. 5–6].

**The classic three-stage pipeline** [LLM Notes p. 5]:

```text
 Pretrained LM ──► Stage 1: SFT ──► Stage 2: reward model ──► Stage 3: PPO policy optimisation
                  (demonstrations)   (human comparisons:        (maximise reward − β·KL to the
                                      chosen vs rejected)        frozen SFT reference model)
```

1. **SFT:** fine-tune the pre-trained model on curated demonstrations; this is the **starting policy** and also the **reference policy** π_ref.
2. **Reward model:** collect chosen/rejected pairs; train r_φ with the Bradley–Terry loss.
3. **Policy optimisation:** the policy writes answers to prompts, the reward model scores them, PPO updates the policy to get higher reward, while a **KL penalty** keeps it near π_ref.

**Objective** [LLM Notes p. 5]:

    maximise  E[ r_φ(x, y) ] − β · KL( π_θ ‖ π_ref )

### Proximal Policy Optimization (PPO)

**Plain meaning.** PPO is a reinforcement-learning method that improves the policy in **small, safe steps**. It compares the new probability of an action with the old one and **clips** the change, so a single update cannot move the policy too far [LLM Notes p. 6].

**Exam formulas** [LLM Notes p. 6]:

    rₜ(θ) = π_θ(aₜ | sₜ) / π_old(aₜ | sₜ)                     (probability ratio)
    L_clip = E[ min( rₜ Aₜ , clip(rₜ, 1 − ε, 1 + ε) Aₜ ) ]

- **Aₜ (advantage)** = how much better this action did than a baseline (positive = better than expected) [LLM Notes p. 6].
- **clip(r, 1 − ε, 1 + ε)** keeps r inside [1 − ε, 1 + ε], typically ε = 0.2 → [0.8, 1.2].
- Taking the **min** means the policy gets no extra credit for moving the ratio beyond the clip range.
- PPO in RLHF needs extra machinery: a **value network** (to estimate the baseline for Aₜ), **online sampling** from the policy, the reward model and the reference model, all in memory.

> **Analogy:** A driving instructor who lets you correct the steering, but never more than 20% at a time, so you do not swerve off the road.

### KL Divergence and Reference Policy

**Plain meaning.** **KL divergence** measures how different two probability distributions are. KL(P ‖ Q) = 0 when they are identical, and grows as they differ:

    KL(P ‖ Q) = Σᵢ P(i) · ln( P(i) / Q(i) )        (not symmetric: KL(P‖Q) ≠ KL(Q‖P))

The **reference policy** π_ref is a frozen copy of the SFT model. The KL penalty β·KL(π_θ ‖ π_ref) is subtracted from the reward, so the policy pays a price for drifting away from π_ref [LLM Notes p. 5].

**Why it is needed** [LLM Notes p. 5]:
- Without it, the policy can find strange outputs that score high with the (imperfect) reward model but are not actually good: **reward hacking**.
- It keeps the language fluent and preserves what SFT learned.
- **β controls the strength**: too little → reward hacking or large drift; too much → no useful adaptation.

**Effect of raising β** [Sample Paper A Q31]: from 0.01 to 1.0 → the policy stays **closer to the reference model**, with **less reward improvement and less drift**.

**Per-answer form used in practice** (standard RLHF practice): reward used for PPO = r_φ(x, y) − β·[ln π_θ(y|x) − ln π_ref(y|x)].

> **Yaad rakho:** KL = "kitna door gaye reference se". β bada → model reference ke paas; β chhota → reward hacking ka khatra.

### Direct Preference Optimization (DPO)

**Plain meaning.** DPO trains the language model **directly on the preference pairs** with a classification-style loss: raise the probability of the chosen answer and lower the rejected one, **relative to the reference model**. No separate reward model, no PPO, no online sampling [LLM Notes p. 6]. The reference policy **still appears** in the loss [LLM Notes p. 6].

**DPO loss** [LLM Notes p. 6]:

    L_DPO = − log σ( β [ log( π_θ(y_w|x) / π_ref(y_w|x) ) − log( π_θ(y_l|x) / π_ref(y_l|x) ) ] )

Read it in four pieces:
1. **Chosen log-ratio** = log π_θ(y_w|x) − log π_ref(y_w|x): how much more the current model likes the chosen answer than the reference does.
2. **Rejected log-ratio** = the same for the rejected answer.
3. **Margin** = chosen log-ratio − rejected log-ratio; multiply by β.
4. **Loss** = −log σ(β × margin): the same shape as the reward-model loss.

Training increases the margin: the model learns to prefer y_w over y_l **more than the reference does** [LLM Notes p. 6]. The quantity β·log(π_θ/π_ref) acts as an **implicit reward**; that is why no separate reward model is needed.

**Lecture numbers** [LLM Notes p. 6]: chosen log-ratio +0.4, rejected −0.2, β = 1 → margin 0.6 → σ(0.6) ≈ 0.646 → loss ≈ −ln 0.646 = **0.437**.

**At the start** θ = ref, so both log-ratios are 0, the margin is 0, and the loss is −ln σ(0) = ln 2 = **0.693** for every pair.

**What DPO needs** [Sample Paper A Q32]: a **frozen reference model** and **chosen/rejected preference pairs**; **no** separately trained reward model and no PPO rollouts.

### RLHF vs DPO

[LLM Notes p. 6]

| Dimension | Classic RLHF (PPO) | DPO |
|---|---|---|
| Preference data | chosen/rejected comparisons | chosen/rejected comparisons |
| Reward model | trained separately | not required |
| Optimisation | RL (PPO) with online sampling, value network | one direct supervised-style loss, offline |
| Models in memory | policy, reference, reward model, value network | policy and reference |
| Engineering | more components and tuning | often simpler and more stable |
| Caveats | reward hacking, instability, cost | depends on data quality, reference model and β; offline only |
| KL / reference | explicit KL penalty β | β inside the loss plays the same role |

> **Exam tip:** "Explain PPO-based RLHF versus DPO" is a checkpoint question [LLM Notes p. 6]. Name the data (same), the reward model (needed vs not), the optimiser (PPO vs direct loss) and one limitation of each.

### Alignment limitations and challenges

[LLM Notes p. 6]
- **Human preferences** are inconsistent, incomplete and context-dependent; labellers disagree.
- **Reward models can be exploited** (reward hacking): the policy finds outputs that score high without being better, e.g. longer, flattering or confident-sounding answers.
- **Bias:** preference datasets can over-represent certain styles or viewpoints.
- **DPO** simplifies the pipeline but does not remove the need for careful data and evaluation.
- **Alignment is not factual verification:** a polite, confident answer can still be false; an aligned model can still **hallucinate** [LLM Notes p. 6].
- Further (general, not in the lecture notes): over-refusal of harmless requests, cost of human labelling, and "sycophancy" (agreeing with the user to please them).

**Reducing reward hacking** [Sample Paper B Q14(d)]: a KL penalty to the reference (larger β); a better and larger reward model trained on more diverse comparisons and refreshed with new data; penalties for length or known exploits; ensembles of reward models; human spot-checks and evaluation on held-out prompts; early stopping when reward rises but human ratings do not.

## Worked examples

### Example 1 — Reward-model loss [LLM Notes p. 5; Sample Paper A Q30]

Chosen score r_w = 2.0, rejected r_l = 0.5.

| Step | Working | Value |
|---|---|---|
| Difference | 2.0 − 0.5 | 1.5 |
| Bradley–Terry probability | σ(1.5) = 1 / (1 + e^(−1.5)) = 1 / 1.2231 | 0.818 |
| Loss | −ln 0.818 | 0.201 |
| Reversed scores | σ(−1.5) = 0.182; −ln 0.182 | 1.701 |

Sample Paper A Q30 asks for σ(2.0 − 0.5) ≈ **0.82** (option A).

### Example 2 — The sample-paper long question [Sample Paper B Q14]

Chosen 1.2, rejected 0.4, σ(0.8) = 0.690 given.

**(a)** Loss = −ln σ(1.2 − 0.4) = −ln σ(0.8) = −ln 0.690 = **0.371**.

**(b)** Three stages: SFT on demonstrations (starting and reference policy) → reward model from chosen/rejected comparisons (Bradley–Terry loss) → PPO maximising E[r] − β·KL(π_θ ‖ π_ref). The KL penalty keeps the policy near the reference, prevents reward hacking and keeps fluency; β sets the strength.

**(c)** DPO uses the same (x, y_w, y_l) pairs in one loss, −log σ(β[(log π_θ(y_w) − log π_ref(y_w)) − (log π_θ(y_l) − log π_ref(y_l))]), with no reward model and no PPO. Limitation of RLHF: complex, unstable, costly, reward hacking. Limitation of DPO: offline (learns only from the fixed pairs), sensitive to data quality, the reference model and β.

**(d)** Reward hacking = the policy exploits flaws in the reward model to get a high score without truly better answers (e.g. very long or flattering replies). Reduce it with the KL penalty, better and refreshed reward models, length penalties and human evaluation.

### Example 3 — DPO loss from log-probabilities (new example)

| Quantity | Chosen y_w | Rejected y_l |
|---|---|---|
| log π_θ (current model) | −10.0 | −12.0 |
| log π_ref (reference model) | −10.5 | −11.6 |
| log-ratio = current − reference | +0.5 | −0.4 |

- Margin = 0.5 − (−0.4) = **0.9**.
- β = 0.1: β × margin = 0.09 → σ(0.09) = 0.5225 → loss = −ln 0.5225 = **0.649**.
- β = 1: σ(0.9) = 0.711 → loss = **0.341**.
- Implicit rewards at β = 0.1: chosen 0.1 × 0.5 = 0.05, rejected 0.1 × (−0.4) = −0.04.

Interpretation: the current model already favours the chosen answer more than the reference does (+0.5) and the rejected one less (−0.4), so the loss is below ln 2 = 0.693.

**Lecture version** [LLM Notes p. 6]: log-ratios +0.4 and −0.2, β = 1 → margin 0.6 → σ(0.6) = 0.646 → loss 0.437.

### Example 4 — KL divergence and the effect of β (new example)

Reference π_ref = (0.5, 0.3, 0.2); policy A π_θ = (0.7, 0.2, 0.1).

| i | P = π_θ | Q = π_ref | P · ln(P/Q) |
|---|---|---|---|
| 1 | 0.7 | 0.5 | 0.7 × ln 1.4 = 0.2355 |
| 2 | 0.2 | 0.3 | 0.2 × ln 0.667 = −0.0811 |
| 3 | 0.1 | 0.2 | 0.1 × ln 0.5 = −0.0693 |
| KL | | | **0.0851** |

Policy B drifts more: (0.95, 0.04, 0.01), KL = 0.499. Suppose A's reward is 2.0 and B's is 2.3.

| β | A: 2.0 − β × 0.0851 | B: 2.3 − β × 0.499 | Preferred |
|---|---|---|---|
| 0.01 | 1.999 | 2.295 | B (drift barely punished) |
| 0.1 | 1.991 | 2.250 | B |
| 1.0 | 1.915 | 1.801 | A (drift now costs too much) |

A larger β makes the objective prefer the policy that stays near the reference [Sample Paper A Q31].

### Example 5 — PPO clipping (new example)

ε = 0.2, so the ratio is clipped to [0.8, 1.2].

| Old p | New p | r | A | r·A | clip(r)·A | min = L_clip |
|---|---|---|---|---|---|---|
| 0.6 | 0.9 | 1.5 | +2 | 3.0 | 1.2 × 2 = 2.4 | **2.4** (gain capped) |
| 0.6 | 0.66 | 1.1 | +2 | 2.2 | 2.2 | **2.2** (inside range) |
| 0.6 | 0.3 | 0.5 | −1 | −0.5 | 0.8 × (−1) = −0.8 | **−0.8** |

Row 1: the good action became much more likely, but PPO only counts the increase up to 1.2×, so it has no reason to push further in one update.

## How it is asked

- **Sample Paper A Q30** (MCQ): Bradley–Terry probability σ(r_w − r_l) for given scores.
- **Sample Paper A Q31** (MCQ): effect of increasing the KL coefficient β.
- **Sample Paper A Q32** (MCQ): what DPO needs (reference model + preference pairs, no reward model).
- **Sample Paper B Q14** (long, the likely format): (a) reward-model loss with σ given, (b) three RLHF stages and the KL penalty, (c) DPO vs RLHF with one limitation each, (d) reward hacking and how to reduce it.
- **Lecture checkpoint questions** [LLM Notes p. 6]: why comparisons are easier to collect than ideal answers; what a reward model predicts; the purpose of the KL penalty; PPO-based RLHF vs DPO; why an aligned model can still hallucinate.
- The instructor's guidelines name **DPO** maths explicitly: expect "compute the DPO loss" from given log-ratios or log-probabilities.

## Exam recipe

**A. Reward-model (Bradley–Terry) loss**
1. Difference d = r_w − r_l.
2. P = σ(d) = 1 / (1 + e^(−d)).
3. Loss = −ln P.
4. Comment: larger positive d → smaller loss.

**B. DPO loss**
1. Chosen log-ratio = log π_θ(y_w) − log π_ref(y_w).
2. Rejected log-ratio = log π_θ(y_l) − log π_ref(y_l).
3. Margin = chosen − rejected; multiply by β.
4. Loss = −ln σ(β × margin). Check: margin 0 → 0.693.

**C. KL divergence**
1. Table of P, Q, P·ln(P/Q). 2. Add the column. 3. Objective = reward − β × KL.

**D. PPO clip**
1. r = new p / old p. 2. clip r to [1 − ε, 1 + ε]. 3. Compute r·A and clip(r)·A. 4. Take the min.

**E. RLHF pipeline (theory)**
SFT → reward model (pairs, Bradley–Terry) → PPO with KL to the frozen SFT reference. Name β's role and reward hacking.

**F. RLHF vs DPO (theory)**
Same data; reward model yes/no; PPO vs direct loss; components; one limitation each.

## Traps

- **σ(d) is not the loss.** Loss = −ln σ(d). For d = 1.5: P = 0.818, loss = 0.201.
- **Subtracting in the wrong order.** Always chosen − rejected; reversing flips σ(d) to 1 − σ(d).
- **"DPO needs no reference model."** False: π_ref appears in the loss [LLM Notes p. 6]. It needs no **reward model** and no **PPO**.
- **Forgetting β** in DPO, or applying β to only one log-ratio. β multiplies the whole margin.
- **Raising β → "more reward".** No: larger β keeps the policy closer to the reference (less drift, less reward gain) [Sample Paper A Q31].
- **Writing KL as symmetric**, or using π_ref as the weights. KL(π_θ ‖ π_ref) weights by π_θ.
- **PPO: taking the max instead of the min**, or clipping A instead of r.
- **"Aligned = factual."** Alignment shapes style and safety; it does not verify facts [LLM Notes p. 6].
- **Mixing up the reward model and the policy.** The reward model outputs one number; the policy generates text.

## Practice

**Q1.** (new example) A reward model scores the chosen answer 3.0 and the rejected answer 1.0. Find P(chosen ≻ rejected) and the loss. What is the loss if both get 1.0?

<details><summary>Answer</summary>

d = 2.0; σ(2.0) = 1 / (1 + e^(−2)) = 1 / 1.1353 = 0.881; loss = −ln 0.881 = **0.127**. Equal scores: σ(0) = 0.5, loss = ln 2 = **0.693**.

</details>

**Q2.** (new example) For one pair: log π_θ(y_w) = −8.0, log π_ref(y_w) = −8.6, log π_θ(y_l) = −9.0, log π_ref(y_l) = −8.8, β = 0.5. Compute the DPO loss.

<details><summary>Answer</summary>

Chosen log-ratio = −8.0 − (−8.6) = 0.6. Rejected log-ratio = −9.0 − (−8.8) = −0.2. Margin = 0.8. β × margin = 0.4. σ(0.4) = 0.599. Loss = −ln 0.599 = **0.513**.

</details>

**Q3.** (adapted from LLM Notes p. 6 checkpoints) What is the purpose of the KL penalty, and what happens if β is too small or too large?

<details><summary>Answer</summary>

It subtracts β·KL(π_θ ‖ π_ref) from the reward so the policy stays near the frozen SFT reference. Too small β: the policy drifts, exploits reward-model flaws (reward hacking), and may lose fluency. Too large β: the policy barely changes, so little useful alignment happens.

</details>

**Q4.** (adapted from Sample Paper B Q14(c)) Compare PPO-based RLHF and DPO, and give one limitation of each.

<details><summary>Answer</summary>

Both use chosen/rejected pairs. RLHF trains a separate reward model, then runs PPO with online sampling, a value network and a KL penalty to a reference model; it is powerful but complex, costly, unstable and open to reward hacking. DPO skips the reward model and RL: it minimises −log σ(β × margin of log-ratios against a frozen reference) directly on the pairs; it is simpler and more stable but offline (it cannot explore new answers) and depends heavily on data quality, the reference model and β.

</details>

**Q5.** (new example) PPO with ε = 0.2: an action's probability falls from 0.5 to 0.3 and its advantage is +1. Compute L_clip for this action. What if the advantage were −1?

<details><summary>Answer</summary>

r = 0.3 / 0.5 = 0.6; clip(0.6) = 0.8. A = +1: min(0.6, 0.8) = **0.6** (the unclipped, more pessimistic value is kept). A = −1: min(−0.6, −0.8) = **−0.8** (the clip stops the policy from gaining extra credit by lowering the bad action further).

</details>

**Q6.** (adapted from LLM Notes p. 6 checkpoints) Why can an aligned model still hallucinate?

<details><summary>Answer</summary>

Alignment optimises human preference (helpful, polite, safe-sounding), not factual verification. Labellers may prefer confident, fluent answers they cannot fact-check, so the reward can even favour confident errors. The underlying next-token objective still produces likely-sounding text, and knowledge gaps remain. Grounding (RAG) and evaluation are needed for facts.

</details>

## One-day revision

**Alignment.** Make outputs helpful, honest, harmless. Comparisons are easier than writing ideal answers [LLM Notes p. 5].

**Preference data.** (x, y_w chosen, y_l rejected); the label is relative [LLM Notes p. 5].

**Reward model.** r_φ(x, y) → one number. Bradley–Terry P(y_w ≻ y_l) = σ(r_w − r_l). Loss = −log σ(r_w − r_l). 2.0 vs 0.5 → σ(1.5) = 0.818 → loss 0.201; reversed → 1.701. 1.2 vs 0.4 → σ(0.8) = 0.690 → 0.371.

**RLHF.** (1) SFT → (2) reward model from comparisons → (3) PPO: maximise E[r] − β·KL(π_θ ‖ π_ref). Policy = LLM, action = token, reward = r_φ.

**PPO.** r = π_θ/π_old; L = E[min(rA, clip(r, 1−ε, 1+ε)A)]; A = advantage; small controlled updates. r = 1.5, A = 2, ε = 0.2 → 2.4.

**KL + reference.** KL(P‖Q) = Σ P ln(P/Q); π_ref = frozen SFT copy. β up → closer to reference, less drift, less reward gain; β too small → reward hacking.

**DPO.** L = −log σ(β[(log π_θ(y_w) − log π_ref(y_w)) − (log π_θ(y_l) − log π_ref(y_l))]). +0.4 and −0.2, β = 1 → margin 0.6 → σ = 0.646 → loss 0.437. Start (θ = ref) → 0.693. Needs reference + pairs; no reward model, no PPO.

**RLHF vs DPO.** Same data. RLHF: reward model + PPO, more components, reward hacking, unstable, costly. DPO: one offline loss, simpler; depends on data, reference and β.

**Limitations.** Inconsistent preferences, reward hacking, dataset bias, DPO still needs good data, alignment ≠ factuality (can still hallucinate) [LLM Notes p. 6].

- **Exam:** B Q14 layout: loss (σ given) → three stages + KL → DPO vs RLHF + limitations → reward hacking + fixes.
- **Exam:** DPO numerical: table of current and reference log-probs, two log-ratios, margin, β, σ, −ln.
- **Trap:** DPO still uses a frozen reference model.
- **Trap:** Loss = −ln σ(d), not σ(d).

## Two-hour revision

- Preference pair = (prompt, chosen y_w, rejected y_l).
- Reward loss = −ln σ(r_w − r_l); 2.0/0.5 → 0.201.
- RLHF = SFT → reward model → PPO with −β·KL(π_θ ‖ π_ref).
- PPO clips the ratio π_θ/π_old to [1−ε, 1+ε]; take the min.
- β larger → closer to the reference, less reward hacking, less improvement.
- DPO loss = −ln σ(β × [chosen log-ratio − rejected log-ratio]); +0.4/−0.2, β = 1 → 0.437.
- DPO: no reward model, no PPO, but needs the reference model.
- Aligned models can still hallucinate.
- **Exam:** Always say what β does and name reward hacking.
- **Trap:** Chosen minus rejected, never the other way round.

## Thirty-minute revision

- Alignment: helpful, honest, harmless; learned from chosen vs rejected comparisons.
- Bradley–Terry: P = σ(r_w − r_l); loss = −ln P. σ(1.5) = 0.818 → 0.201.
- RLHF: SFT → reward model → PPO, objective E[r] − β·KL(π_θ ‖ π_ref).
- KL keeps the policy near the frozen SFT reference; stops reward hacking.
- PPO: ratio clipped to [0.8, 1.2] for ε = 0.2; min of clipped and unclipped.
- DPO: −ln σ(β[(log-ratio chosen) − (log-ratio rejected)]); needs reference + pairs only.
- RLHF complex and unstable; DPO simpler and offline; both need good data.
- **Exam:** Equal scores or θ = ref → loss ln 2 = 0.693.
- **Trap:** Bigger β = less drift, not more reward.
