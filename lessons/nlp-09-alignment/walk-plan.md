# NLP block 09 walkthrough v2: plan

Block: Unit 9, LLM alignment (RLHF and DPO). Notes: `subjects/nlp/notes/09-alignment.md`.
Quiz bank: `subjects/nlp/quiz/09-alignment.js`. No film, no `lesson.js`, so no `legacyStep`.
`subjects/nlp/videos.json` lists no gaps for block 09, so `gap-map.json` is `{}`. The curated
videos show only reward hacking under "limitations", so the walk teaches every limitation with its
own Build (lead's instruction), and adds Constitutional AI / RLAIF (lead's instruction; it is not in
the lecture notes, so its scenes say so in the footnote).

## 1. What the exam asks

All from `sources/nlp/raw/`:

- **Syllabus Unit 9:** introduction to alignment; human preference data; chosen and rejected
  responses; reward modelling; RLHF; PPO; KL divergence and reference policy; DPO; RLHF vs DPO;
  alignment limitations and challenges. Preparation Guidelines name **DPO** among the maths to study.
- **LLM Lecture Notes pp. 5–6 (§2.1–2.7):** why preference alignment; the `(prompt, chosen,
  rejected)` JSON for "Explain overfitting simply."; the three-stage recipe; `L_reward = − log σ(r_φ(x,
  y_w) − r_φ(x, y_l))` with 2.0 / 0.5 → σ(1.5) ≈ 0.818 → 0.201 (reversing makes it larger); objective
  `E[r_φ] − β·KL(π_θ ‖ π_ref)`, β too small → reward hacking, too large → no adaptation; PPO ratio and
  `L_clip`; the DPO loss with +0.4 / −0.2, β = 1 → 0.437; the RLHF vs DPO table; five limitations;
  checkpoint questions (why comparisons, what an RM predicts, purpose of KL, PPO-RLHF vs DPO, why an
  aligned model still hallucinates). p. 20 Part A Q1, Q4, Q5 and Part B Q2 (1.8 / 0.3).
- **Sample Paper Section A:** Q30 σ(2.0 − 0.5) ≈ 0.82; Q31 β 0.01 → 1.0 = closer to the reference,
  less reward gain and drift; Q32 DPO needs a frozen reference + chosen/rejected pairs, no RM.
- **Sample Paper Section B Q14 (the long question):** chosen 1.2, rejected 0.4, σ(0.8) = 0.690:
  (a) the loss (0.371); (b) three RLHF stages and the KL penalty; (c) DPO with the same data, one
  limitation of each; (d) reward hacking and how to reduce it.
- No portal quiz or mid-term question covered this block.

Expected working: d → σ(d) → −ln in three lines; the three stages as a labelled pipeline; a
comparison table; named limitations with a fix each.

## 2. The beginner's starting point

From blocks 07–08 they know: a GPT model predicts the next token; it is pre-trained on huge text;
SFT fine-tunes it on (instruction, answer) records with a next-token loss; −ln of a probability is a
loss (block 08's 0.842 example). They have **not** met: reinforcement learning, a reward, a policy,
the sigmoid, KL divergence, logs of whole-answer probabilities, or any of the alignment vocabulary.
The walk re-explains −ln p ("small when p is near 1") and builds σ from a table of values.

## 3. Concepts, in order (prerequisite in brackets)

| id | Concept | Builds on |
|---|---|---|
| c01 | Why a pre-trained model needs alignment: helpful, honest, harmless | block 07 |
| c02 | SFT, step 1, and what it cannot teach | c01, block 08 |
| c03 | Human preference data: chosen and rejected responses | c02 |
| c04 | The reward model: sigmoid, Bradley–Terry and the pairwise loss (numerical) | c03 |
| c05 | RLHF: the three-stage pipeline in RL words | c02–c04 |
| c06 | PPO: small, clipped steps (numerical) | c05 |
| c07 | KL divergence and the reference policy; β (numerical) | c05 |
| c08 | DPO: learn from the pairs directly (numerical) | c04, c07 |
| c09 | RLHF vs DPO | c05–c08 |
| c10 | Reward hacking and how to reduce it | c07 |
| c11 | More limits: noisy labels, sycophancy, distribution shift, over-refusal, not a fact-checker | c10 |
| c12 | Constitutional AI and RLAIF | c11 |
| c13 | One full question: Sample Paper B Q14 (faded) | all |
| c14 | Recap and exam card | all |

## 4. Each concept

**c01 Why alignment.** Core: a pre-trained model only continues text; we want it to behave like a
good assistant. Analogies: a parrot that read the whole library; a brilliant new intern who has read
everything but never worked with customers; a dog that needs house training. Chosen: **the intern**
(it fits all three stages later: shown examples, then judged, then coached). Build: the prompt
"Explain overfitting simply." → the base model continues with more exam questions; then three bad
assistant answers (confident wrong, rude, unsafe) mapped onto three goals. Name: alignment, base
model, HHH. Trap: alignment ≠ more knowledge. Check: which goal a made-up citation breaks (honest).

**c02 SFT.** Core: show it good answers to copy. Build: (instruction, ideal answer) record → next
token loss on the answer (0.20, 0.80, 0.50 → 0.842, block 08's numbers); then the limitation: two
fine answers, one better, and SFT has no way to say "B beats A"; writing ideal answers is slow.
Name: SFT, demonstration. Limitation → fix: comparisons (c03). Check: what SFT cannot express.

**c03 Preference data.** Core: show two answers, a person picks the better one. Analogy: an eye
test, "better with lens 1 or lens 2?" (easy to compare, hard to describe the perfect lens).
Build: the instructor's overfitting JSON assembled field by field, chosen vs rejected; then ranking
4 answers gives 4·3/2 = 6 pairs; then quality problems (disagreement, unclear "better", biased
styles). Name: preference data, preference pair, chosen response, rejected response (y_w, y_l).
Watch out: the label is relative, not "good/bad". Check: why comparisons are easier (checkpoint).

**c04 Reward model and its loss.** Core: a model that gives one number to an answer, trained so
chosen beats rejected. Analogy: a taste critic who learns from the judges. Build 1: SFT copy with
the word-prediction head swapped for a one-number head; scores 2.0 and 0.5. Build 2: σ as a table
(−2 → 0.119, 0 → 0.5, 1.5 → 0.818, 2 → 0.881) and Bradley–Terry = e^2/(e^2+e^0.5) = σ(1.5).
Build 3: the loss table cell by cell: right order 0.201, equal 0.693, reversed 1.701. Name: reward
model, sigmoid, Bradley–Terry, reward-model loss. Watch out: σ(d) is not the loss; chosen minus
rejected. Check: 3.0 vs 1.0 → 0.127. Exam: Q30 and Part B Q2 (1.8/0.3 → same 0.201).

**c05 RLHF pipeline.** Core: let the model practise, score each try with the reward model, nudge it
toward higher scores. Analogy: a video game with a points counter. Build: the RL loop (state =
prompt, action = next token, policy = the LLM, reward = RM score at the end); then the three stages
built box by box with the lecture's labels. Name: reinforcement learning, policy, RLHF. Check:
order of the stages.

**c06 PPO.** Core: change the policy a little each step; never trust one big jump. Analogy: a
driving instructor who allows only small steering corrections. Build: probability ratio 0.9/0.6 =
1.5; advantage +2; clip to [0.8, 1.2]; min(3.0, 2.4) = 2.4; then the table of three rows (2.4, 2.2,
−0.8). Name: PPO, probability ratio, advantage, clipping, value network. Watch out: min not max;
clip r, not A. Check: 0.5 → 0.3, A = +1 → 0.6.

**c07 KL and the reference.** Core: a penalty for drifting from the SFT model. Why: plain-words
reward hacking ("thank you thank you"). Build: KL table 0.2355 − 0.0811 − 0.0693 = 0.0851; policy B
KL 0.499; β table (0.01, 0.1, 1.0) → B, B, A. Name: KL divergence, reference policy, KL penalty, β,
reward hacking. Watch out: KL not symmetric; raising β ≠ more reward. Check: Q31.

**c08 DPO.** Core: skip the critic; push the model's own probabilities so chosen rises and rejected
falls, compared with the frozen reference. Analogy: learn straight from the judges' verdicts. Build 1:
RLHF's four models in memory vs DPO's two. Build 2: log-probabilities in a table (−10.0 / −12.0 vs
−10.5 / −11.6) → log-ratios +0.5, −0.4 → margin 0.9. Build 3: the lecture's +0.4, −0.2, β = 1 →
0.6 → 0.646 → 0.437; then β = 0.1 on the table's pair → 0.649; at the start 0.693. Name: DPO,
log-probability, log-ratio, margin, implicit reward. Watch out: DPO still needs π_ref; β multiplies
the whole margin. Check: notes Q2 → 0.513.

**c09 RLHF vs DPO.** Build: the comparison table row by row (same data; RM yes/no; PPO vs one loss;
online vs offline; models in memory; caveats; where β sits). Name: online, offline. Check: Q32.

**c10 Reward hacking.** Build: an illustrative training log where the RM score keeps rising while
human ratings fall (answers get longer, more flattering); then the six fixes as a table. Name:
length penalty, early stopping. Check: the quiz-style "longer and flattering" scenario.

**c11 More limits.** Build 1: noisy and biased labels (three labellers split 2–1; one style
over-represented). Build 2: sycophancy (user insists 2 + 2 = 5). Build 3: distribution shift (the RM
was trained on SFT answers; the policy wanders off that map; new prompts at deployment). Build 4:
over-refusal ("How do I kill a Python process?"). Build 5: polite ≠ true (hallucination). Name:
sycophancy, distribution shift, over-refusal, hallucination. Check: label a symptom.

**c12 Constitutional AI and RLAIF.** Core: replace most human labels with an AI that judges using a
short written list of principles. Analogy: a school rulebook and a student who checks their essay
against it. Build 1: critique → revision → fine-tune. Build 2: two answers → AI judge with a
principle → AI preference pairs → reward model → RL. Name: Constitutional AI, constitution, RLAIF,
critique and revision. Watch out: humans still write the principles; the judge's biases are copied.
Check: what RLAIF replaces.

**c13 Faded B Q14.** Worked: (a) with 1.2 / 0.4 → 0.371 and (b) as three lines. Blank: chosen 0.9,
rejected 1.6 (reversed order) → d = −0.7 → σ = 0.332 → 1.103, line by line. Support: (c) and (d)
skeletons with blanks filled on Continue. Check: chosen 1.0, rejected 0.0 → 0.313.

**c14 Recap and exam card.** Two recap screens and one exam card.

## 5. Try-it widgets

None. The engine's widgets (tokenizer, regex, dfa, grammar) do not fit. Wished-for widget: a
sigmoid slider (drag the score gap d and watch σ(d) and −ln σ(d) move) and a β slider for the KL
trade-off.

## 6. How the block ends

c13 builds up to Section B Q14 end to end on paper (worked → blank → with support); c14's card lists
the three numericals (RM loss, DPO loss, KL / β) and the four theory answers.

## Final structure (as built)

The plan above was refined while writing: the reward model was split into two concepts (c04 the
score, sigmoid and Bradley–Terry; c05 the pairwise loss), because the sigmoid must be named before
the loss table uses σ. To stay at 14 concepts, reward hacking and the other limits became one
concept (c11, six Build scenes), and c09 RLHF vs DPO, c10 limits and c12 CAI moved to: c09 DPO, c10
RLHF vs DPO, c11 limits, c12 Constitutional AI / RLAIF (CAI answers the label-cost and over-refusal
limits, so it follows them). The β trade-off table is the KL Watch-out (Sample Paper A Q31's trap),
and the PPO three-row table is the PPO Watch-out, so both can use the named symbols. "Early stopping"
is taught in plain words, not as a glossary term (it kept c11-name under five marks).

## Phase D: cold self-review fixes

I re-read only `walk.json`, in order, as a beginner who has seen nothing else. Fixed:

- c06-build1 said "the critic from the last concept" when the critic was built two concepts back;
  now "the critic we trained".
- c11-name showed "longer answers, same quality" (the symptom) beside the text naming the length
  penalty (the fix): the picture contradicted the text. The stage now says "points off for padding".
- "RM" appeared as an abbreviation on four stages (c10-exam, c13-name, c14-recap2, c14-exam)
  without ever being taught; now written out as "reward model" / "reward loss".
- c07-exam listed "a reference model" before the reference policy is named (lint); reworded.
- c08-name used β before bolding it; the sentence was reordered so β is named first.
- c11-build2's fix table had row heads "length penalty" and "early stopping" before c11-name (lint);
  they now read "penalise padding" and "stop at the peak".
- c05-watch, c06-build2, c09-build3, c12-why and c12-picture had overlapping or off-stage elements;
  re-laid out. c02-build2 was 91 words; tightened.
- c06-exam and c12-exam had 33–38-word sentences; split.

Left as is: about ten 26–30-word sentences (verify warnings) in exam and recap scenes, where the
sentence is a list the learner copies into an answer. The reward-hacking training log (c11-build1)
uses illustrative numbers and says so on the stage. Constitutional AI is beyond the lecture notes;
each of its scenes says so in the footnote, and its exam line says to use it as an extra point.
