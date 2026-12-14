# CV block 15 (L18 · Making images from noise) walkthrough v2: plan

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and `research/cv/walk-brief.md`.
Source of truth: `sources/cv/worksheet-notes/L18.md` (worksheet internally "Worksheet 17"). Every number is
recomputed in `verify_walk.mjs`. Lead's rule: every concept, KEY INSIGHT, worked example, DECIDE row, trap,
Reflect and Self-check idea is taught, even past the size guide.

## 1. What the exam asks

- Contest 2 (`sources/cv/portal/CV_portal_questions.md`, section C), 4 of 25 questions:
  - Q8 [1] forward process → a fixed schedule that adds Gaussian noise; nothing is learned.
  - Q13 [2] training objective → predict the added noise; MSE against the true noise.
  - Q24 [3] CFG: uncond 0.3, cond 0.5, w = 5 → 1.3.
  - Q25 [3] 40 real cracks + 5,000 synthetic → evaluate only on held-out REAL images.
  - The portal stores no options for Contest 2: the walk uses the real stems and answers with reconstructed
    distractors, labelled as such in `source`.
- Worksheet MCQs (`cv_lecture_18_mcqs.csv`): generative vs discriminative, free training pairs, x_t = 1.1,
  DDPM vs DDIM at 30 ms, CFG w = 8 → 1.9, remove-a-car (inpainting + SAM), synthetic validation trap,
  latent 384 → 48 = 64×, cross-attention roles, diffusion-sharpened X-ray as evidence.
- Written: Self-check S1–S8, Practice P1–P4, Reflect (Parts 1–4, 6).

## 2. Starting point

Knows (blocks 10, 12–14): U-Net, attention Q/K/V, CLIP's text encoder, SAM masks, augmentation and
distribution shift. Has never seen a generative model. Weak spots expected: "forward process is learned",
square roots forgotten in x_t, 8 vs 64 for the latent, CFG multiplied from cond, "large w = more diverse",
validating on synthetic data, treating generated detail as evidence.

## 3. Concepts (teaching order)

| # | Concept | Prerequisite | Animation | Check |
|---|---|---|---|---|
| c01 | Recognition vs generation; many small steps | L1–L17 | arrow reversed; static → steps → photo | MCQ 1 |
| c02 | Forward process, Gaussian noise, timestep, schedule | c01 | 3×3 plus-sign grid noised over 5 reveals, signal/noise weights set per step | Contest 2 Q8 |
| c03 | Closed form x_t, ᾱ_t | c02 | formula built piece by piece ("keep" before the symbol), 0.8/0.36/0.5 → 0.88, three slips | MCQ 3 typed 1.1 |
| c04 | Reverse process, noise-prediction objective, MSE, U-Net; GAN contrast | c03 | training step: image + t + noise → x_t → U-Net → predicted vs true → loss | Contest 2 Q13 |
| c05 | Sampling loop, DDPM vs DDIM, steps = cost | c04 | trace x_T → x_0 with a pass counter; 25 s vs 1.25 s bars | MCQ 4 typed 1.5 |
| c06 | Autoencoder, latent, latent diffusion | c05 | squeeze → loop → expand; 262,144 vs 4,096 bars | MCQ 8 typed 64 |
| c07 | Conditioning, CLIP text encoder, cross-attention | c04, L13, L15 | prompt → encoder → vectors; image features ask | MCQ 9 |
| c08 | CFG and the guidance weight | c07 | number line 0.2 → 0.5 → 1.1, arrow stretched ×3; w = 1 lands on 0.5 | Contest 2 Q24 typed 1.3 |
| c09 | Inpainting, img2img, ControlNet | c07, L17 | three control modes appear | MCQ 6 |
| c10 | Uses, hallucination, synthetic-data trap, FID | c09 | uses vs failures columns; X-ray upscaler trap | MCQ 10 |
| c11 | Trust boundary; Scenarios A and B; DECIDE table | c10 | scenario A pipeline to a REAL held-out set; DECIDE table row by row | Contest 2 Q25 |
| c12 | Recap (2) and exam card | all | | |

Analogy (c01): a sculptor removing one small chip at a time. Hinglish cue once per concept.
Faded worked examples: c03 (0.88 shown → P1 with a pause → S3), c08 (1.1 shown → P3 in the exam scene → Q24 typed).
No try-it widget: the engine has none for arithmetic; typed checks do that job.

## 4. Coverage map (worksheet → scene)

Part 1 → c01 (Reflect P1 in c01-watch, S1 in c01-exam). Part 2 → c02, c03 (Reflect P2 in c03-why; S2, S3, P1 in
c03-exam). Part 3 → c04, c05, c06 (Reflect P3 in c04-watch; S4, S5; P2 a–c). Part 4 → c07, c08, c09 (Reflect P4 in
c08-name; S6; P3 a–c). Part 5 → c10 (S7, FID, bias/memorisation/copyright). Part 6 → c11 (Scenarios A, B; Reflect
P6; P4 a–d; S8). DECIDE (9 rows) → c11-build3. Carry-forward (distilled / few-step models) → c05-exam.

## 5. Phase D: cold self-review (fixes made)

- c04-build1 showed "U-Net" before the U-Net scene: added the full form and "you meet it properly next".
- c01-exam used "sampling" before it was named: reworded to "one image needs many steps".
- c10-check named the trust boundary before c11: reworded.
- c02-build and c02-name were over budget and over-marked: shortened, dropped decorative highlights.
- Labels longer than 32 characters became code lines (c03-build2, c06-name, c10-name); the c09 car chip no
  longer sits on top of its photo box; Scenario A chips moved inside the stage.
- c11-build1 now names ControlNet as the geometry keeper (Reflect P6 asks for SAM, ControlNet and the real set).
- c06-check `why` was one word short of the minimum: added what 64× means per U-Net step.
