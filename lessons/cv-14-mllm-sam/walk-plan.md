# Walk plan · CV block 14 · L16–L17 · Multimodal LLMs and SAM

## 1. What the exam asks (sources/cv/portal/CV_portal_questions.md, Contest 2)

| Q | Marks | Asked | Answer |
|---|---|---|---|
| Q2 | 1 | Which SAM part runs once per image (cached)? | the image encoder |
| Q6 | 1 | What does SAM return? | a class-agnostic mask, no class name |
| Q7 | 1 | What maps patch embeddings into the LLM token space? | the projector |
| Q15 | 2 | MLLM Stage 1? | train only the projector on image–caption pairs; encoder + LLM frozen |
| Q16 | 2 | Named masks for an open vocabulary, no training? | SAM + CLIP |
| Q17 | 2 | 448 → 2×2 tiles of 224 + thumbnail, patch 14: tokens? | 1280 |
| Q18 | 3 | MLLM invents a receipt total | language prior hallucinated it; tile + OCR |
| Q21 | 3 | Why backprop only the best of several SAM masks? | covers every valid reading without penalty |

The Contest 2 review page gives stems and answers only, so the walk's MCQ checks quote the stem and answer and use
reconstructed distractors (marked in `source`). Worksheet MCQs (L16 MCQ 1, 7, 9, 10; L17 MCQ 4, 9) fill the other checks.
Written answers come from the worksheets' Self-check S1–S8 and Reflect questions.

## 2. Starting point

The learner knows the ViT (patches → tokens, block 12), CLIP's shared space and zero-shot (block 13), attention cost
∝ sequence², U-Net / Mask R-CNN segmentation (block 10), Dice and focal loss (blocks 7, 10, 11). New: putting image
tokens inside a language model; promptable, class-agnostic segmentation; encode-once economics.

## 3. Concepts (teaching order, prerequisite)

1. c01 From matching to reasoning (CLIP's three ceilings; MLLM idea) — block 13 CLIP
2. c02 Three boxes: vision encoder → projector → LLM; visual tokens + text tokens — c01, ViT
3. c03 Two-stage training: feature alignment, visual instruction tuning, LoRA, generated data — c02
4. c04 Visual-token budget: tokens = patches; 256 / 576 / 1024; context window; doubling resolution — c02
5. c05 Tiling (2880, 5120) and token reduction (pooling, resampler / Q-Former) — c04
6. c06 Task family and hallucination (language prior, lossy tokens; mitigations; other failures) — c05
7. c07 Evaluating free-text answers (VQA accuracy, human, model-graded, benchmark hides hallucination) — c06
8. c08 Choosing MLLM vs CLIP vs a specialist (comparison table, DECIDE table, scenarios A/B, shelf query P4) — c07
9. c09 Promptable, class-agnostic segmentation (SAM; where vs what; trained vs promptable) — block 10
10. c10 SAM's three parts and encode-once-decode-many (450/5 ms counter) — c09, ViT
11. c11 SAM cost by hand (P1, S3, Reflect 500 objects, MCQ traps) — c10
12. c12 Prompts and ambiguity (point fg/bg, box, mask, text; multi-mask part/object/group 0.72/0.94/0.65) — c10
13. c13 Data engine and training (3 stages, SA-1B, focal + Dice + IoU head, best-mask backprop) — c12
14. c14 Composing SAM (SAM+CLIP, detector+SAM, MLLM+SAM; DECIDE; SAM vs trained segmenter; scenarios; MobileSAM) — c13
15. c15 Recap and exam card

## 4. Per concept: core idea, analogy, animation, traps, check

- c01: CLIP outputs a number against your prompts; an LLM writes but is blind. Analogy: a brilliant blind writer and a
  friend who describes the photo. Stage: photo + prompt → "sim = 0.8"; question → "?"; three ceilings appear. Trap:
  "better prompts let CLIP count". Check: L16 MCQ 1.
- c02: encoder makes patch vectors, projector translates them, LLM reads them before the question. Stage: image box →
  ViT → patch chips fly through the projector → visual-token chips; text chips append; LLM box → answer. Traps:
  "encoder maps into LLM space", "LLM knows they are image tokens". Check: Contest 2 Q7. Exam: S2 model answer.
- c03: freeze the giants, teach the translator first, then teach behaviour. Stage: three boxes recoloured by `tone`
  (muted = frozen, look = trained) for stage 1 then stage 2. Traps: skipping stage 1; stage 1 alone = captioner.
  Check: Contest 2 Q15. Exam: S4.
- c04: every patch is a token. Stage: 336 ÷ 14 = 24 → 576 built line by line; 448 → 1024; 224 → 256; doubling
  resolution 576 → 2304 (4×), attention 16×. Check: L16 MCQ 9.
- c05: tiles multiply tokens; reduction trades detail. Stage: four crop boxes + thumbnail, running sum → 2880; then
  896 → 5120; resampler box squeezing chips. Traps: forgetting the thumbnail (4096); "resampler loses nothing".
  Check: Contest 2 Q17 (typed 1280).
- c06: language prior overrides weak pixels. Stage: empty desk, question, invented answer, prior arrow. Mitigations
  list. Check: Contest 2 Q18. Exam: S7.
- c07: short answers by match, open text by humans or a judge model. Check: L16 MCQ 10.
- c08: comparison table and DECIDE table filled row by row; scenarios as pipelines. Check: L16 MCQ 7. Exam: S8.
- c09: "segment whatever I point at"; SAM gives where, not what. Analogy: a tracer who never names. Stage: click on
  coral → mask, label "no name". Check: Contest 2 Q6. Exam: S1.
- c10: heavy ViT once, light decoder per click; running ms counter 455 → 550 vs naive 9100. Check: Contest 2 Q2. Exam: S2.
- c11: E + kD vs k(E + D). Stage: two worked sets plus 500 objects. Check: L17 MCQ 4 (typed 550).
- c12: one click, three valid masks with scores; refine with clicks. Check: L17 MCQ 9. Exam: S4.
- c13: assisted → semi → fully automatic; co-evolution; best-mask backprop. Check: Contest 2 Q21.
- c14: SAM is a component. Pipelines built as chips and arrows; DECIDE and comparison tables. Check: Contest 2 Q16.

## 5. Try-it widgets

None: the engine's widgets are compiler widgets. Checks are typed numericals instead.

## 6. Ending

Each numerical goes worked example → second example with new numbers → typed check. Recap screens then the exam card.

## Phase D: cold self-review (fixes made)

Read walk.json cold, as a beginner, after verify passed:

- Layout: seven stages had boxes too narrow for their labels or chips running off the stage (c06-why, c06-build2,
  c08-build4, c10-build1, c12-build1, c14-build2, c14-build5); widened or moved.
- c02-build3: the question chips overlapped; spaced out.
- c10-build2 first said "encode once" before that term was named; reworded to "heavy part once".
- Abbreviations a beginner would trip on: "IDs" now spelled out (identity numbers); "GPU" removed from a check option;
  "SKU" replaced by "look-alike products"; "halluc." expanded.
- c06 had no Hinglish cue; added one to the hallucination-fix scene.
- c04-watch and c12-check were under the word budget; expanded with plain explanation.
- Grammar: "Reading fine print cost" → "costs".
- Checked that every number on screen (256, 576, 1024, 2304, 2880, 4096, 5120, 1280, 455, 550, 9100, 308, 380, 3080,
  406, 490, 6090, 2950, 227500, 596, 4096, 6.9) is recomputed by verify_walk.mjs.

Source note: Contest 2's review page lists only stems and answers, so MCQ checks built on Contest 2 questions use
reconstructed distractors; their `source` says so.
