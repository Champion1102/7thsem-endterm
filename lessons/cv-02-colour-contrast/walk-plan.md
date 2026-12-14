# CV block 02 (L2 · Colour spaces and contrast) walkthrough v2: plan

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/cv/walk-brief.md`. Source of truth: `sources/cv/worksheet-notes/L2.md` (Parts 1–2,
DECIDE table, interview scenario, Reflect R1–R7, Self-check S1–S6). Every number is recomputed
in `verify_walk.mjs`. No lesson.js and no film, so no `legacyStep`.

## 1. What the exam asks

From `sources/cv/portal/CV_portal_questions.md`:

- Mid-sem Q4 [2]: red object under changing light, HSV → threshold **H**.
- Mid-sem Q11 [4]: apply CLAHE without shifting colours → **on L after BGR → LAB**.
- Mid-sem Q17 [4]: raise clipLimit → **more contrast, more noise amplification**.
- Contest 1 (new question): YOLO misses people at night, no retraining → **BGR → LAB, CLAHE on L, back to BGR**.
- Revision quiz "L2 Filtering / Colour spaces": fundus image with no colour cast → LAB, CLAHE on L; green traffic light at dawn and midday → HSV, threshold H.
- Revision quiz "L2–L3 Histogram eq / CLAHE": YOLO at night; clipLimit 2 → 8; pixels in 140–180 → stretched via the CDF.

The portal file has stems and keys but not the option text. Mid-sem / Contest checks use rebuilt
options ("options rebuilt" in the source). Revision-quiz checks use the matching L2 worksheet MCQ
(MCQs 6, 7, 9, 10), whose wording matches the quiz items. Written answers: S5 (two ideas of CLAHE)
and S6 / the interview scenario (night pipeline).

## 2. The beginner's starting point

Knows from block 01: a pixel is numbers, a colour pixel is three numbers (R, G, B), shape H × W × 3,
0 = black, 255 = white, filters recompute pixels from neighbours. Does not know: why RGB breaks under
lighting, any other colour space, histograms, equalization, CLAHE. Expected weak spots: thresholding V
("lights are bright"); hue in 0–360 instead of OpenCV's 0–179; CLAHE on R, G, B; thinking a higher
clipLimit is "safer"; thinking global equalization is fine for uneven light.

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | RGB mixes colour and brightness; colour space; OpenCV loads BGR | block 01 pixels |
| c02 | HSV: which colour, how vivid, how bright; hue as an angle | c01 |
| c03 | Colour rules that survive light: threshold H; OpenCV 0–179 | c02 |
| c04 | LAB: brightness alone in L; perceptually uniform; RGB tint trap | c01 |
| c05 | Histogram: counting intensities; narrow = low contrast | block 01 intensity |
| c06 | Histogram equalization: stretch to 0–255 (global) | c05 |
| c07 | Equalization by hand: the CDF formula (numerical) | c06 |
| c08 | Why one global mapping fails under uneven light | c06 |
| c09 | Idea 1: equalize tile by tile (adaptive) | c08 |
| c10 | Idea 2: clip the peaks; CLAHE named | c09 |
| c11 | The knobs: clipLimit and tileGridSize | c10 |
| c12 | The pipeline in code: BGR → LAB → CLAHE(L) → BGR | c04, c10 |
| c13 | The DECIDE table | all |
| c14 | Night-time detector front end (the interview question) | c12, c13 |
| c15 | Recap and exam card | all |

## 4. Per concept (core idea · analogy · build · trap · check)

- **c01.** RGB stores which colour and how bright in the same three numbers. Analogy: a recipe that
  writes salt and spice as one number. Build: the worksheet's rule table, bright red YES, shaded red NO;
  all three channels drop in shade (R1 leaf). Trap: "just loosen to R > 100". Check: L2 worksheet MCQ 1.
- **c02.** Split a pixel into which colour / how vivid / how bright. Analogy: a coloured bulb with a
  dimmer (also considered: a paint name vs the room's light; a song vs its volume). Build: the red ball
  in sun and shade as three numbers, the brightness number = largest of R, G, B drops 255 → 120 while the
  colour angle stays 0; then the colour angle wheel. Name HSV. Check: Mid-sem Q4.
- **c03.** Threshold H, ignore V. Build: table with red sun/shade and a green light at dawn/noon (H 60 both).
  OpenCV halves the angle → 0–179; red 0, yellow 30, green 60, blue 120 (R2 blue sign). Trap: 0–360
  thresholds, `COLOR_RGB2HSV` on a BGR image. Check: L2 worksheet MCQ 9 (green traffic light, revision quiz).
- **c04.** L holds all brightness, a and b all colour. Analogy: one dial for brightness, two for colour.
  Build: +60 on R, G, B turns (200, 120, 60) into (255, 180, 120): R clips, the ratio R:G changes from 1.67
  to 1.42, so the colour shifts (R3); then BGR → LAB → change only L → back. Name LAB, perceptually
  uniform. Check: L2 worksheet MCQ 12.
- **c05.** A histogram counts pixels per intensity. Build: the 4×4 patch counted into bars 100–130; empty
  below 100 and above 130. Trap: narrow is not "overexposed"; fog 140–180 (R4). No check (asked via c06).
- **c06.** Stretch the band so darkest → near 0, brightest → near 255, one mapping for the whole image.
  Analogy: rescaling class marks. Build: 140–180 stretched; S3 (90–120). Check: L2 worksheet MCQ 10 (revision quiz).
- **c07.** Numerical: counts → running total (CDF) → (CDF − 2) ÷ 14 × 255 → 0, 36, 91, 146, 200, 219, 255,
  cell by cell; then 110 → 91 step by step. Typed check: 115 → 146.
- **c08.** Half sky, half ground (R5, S4): the sky dominates the running total, the few dark pixels are
  over-stretched, noise turns into grain; shadows over-brightened, highlights blown. Check: L2 worksheet MCQ 4.
- **c09.** Split into tiles; each tile equalized from its own range. Analogy: each class rescaled by its own
  teacher. Name tile, adaptive. No check.
- **c10.** Noise = tall spikes; clip the bars at a cap, spread the excess: [1, 8, 2, 1] at cap 4 → excess 4
  → +1 each → [2, 5, 3, 2] (new example). Name clipLimit and CLAHE. Check: L2 worksheet MCQ 5 (S5).
- **c11.** clipLimit up → more contrast, more noise (R6); smaller tiles → more local (R7, the worksheet's
  rule). Check: Mid-sem Q17.
- **c12.** Code pipeline, five lines, built line by line; a and b never touched; grayscale images skip LAB
  (MCQ 15); `equalizeHist` single channel. Check: Mid-sem Q11.
- **c13.** DECIDE table, four rows appearing. Check: L2 worksheet MCQ 6 (fundus, revision quiz).
- **c14.** Night CCTV, YOLO, no retraining; chips fly through four stages; carry-forward (classical front
  end). Exam scene builds the model answer reveal by reveal (S6). Check: Contest 1 (wording of MCQ 7).
- **c15.** Two recap screens and the exam card.

## 5. Try-it widgets

None. The engine's widgets (tokenizer, regex, dfa, grammar) do not fit colour spaces or histograms;
every machine is animated on `elements` and `table` stages instead.

## 6. How the block ends

The numerical (c07) goes worked table → worked single value → learner types 115 → 146. The written
answer (c14) is built in four reveals, after the learner has seen each step separately (c04, c09–c12).

## 7. Phase D: cold self-review fixes

(filled after the review; see below)

Cold read of `walk.json` only (as a beginner who has seen nothing else). Fixed:

1. c07-build2 said "about 36% of the other pixels sit below 110"; only 4 of 16 do. Reworded to the
   share actually used, (7 − 2) ÷ 14 ≈ 36%, on the stage and in the text.
2. c06-exam used "CDF" before its Name-it scene (c07); reworded to "cumulative count".
3. c11-why showed `tileGridSize` on the stage before it is named; replaced with "tiles: an (8,8) grid".
4. "MCQ" and "CV" appeared without full forms; spelt out at first use and added to the glossary.
5. c13 DECIDE table cells shortened so the table renders at ≥ 24 px (it fitted only at 20 px).
6. c07-check showed an empty table (moves do not carry across scenes); replaced with the counts as text.
7. The LAB fundus and Mid-sem Q11 checks mention CLAHE, so they were moved after c10 (where CLAHE is
   named); c04's check is the perceptually-uniform MCQ instead.
8. tileGridSize: the worksheet says "smaller tiles = more local". OpenCV's (8, 8) is the number of
   tiles, so (4, 4) would be fewer, bigger tiles. The walk states only the worksheet's rule in terms of
   tile size and never says "(4, 4) is smaller", so it contradicts neither.
