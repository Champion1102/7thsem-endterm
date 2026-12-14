# Walk plan · CV block 01 · L1 Images as numbers and filters

## 1. What the exam asks (sources/cv/portal/CV_portal_questions.md)

- Mid-sem Q1 [2]: salt-and-pepper → **median 3×3** (reused in Contest 1).
- Mid-sem Q5 [2]: 1280×720 via `cv2.imread` → **(720, 1280, 3)**, 2,764,800 values.
- Mid-sem Q7 [4]: bilateral → a neighbour weighs high only if **near AND similar in brightness**.
- L1 revision quiz: Gaussian on border 20 / centre 100 → **640 ÷ 16 = 40**; a 240 spike among 49–52 → **median ≈ 50**.
- L2 revision quiz: bilateral sigmaColor = 5 → **barely denoises**.
- Worksheet: P1 (324 ÷ 9 = 36), P2 (40), P3 (median 60), Reflect R1–R3, Self-check S1–S5, DECIDE table, night-CCTV scenario.
- Portal option texts were not available; the three mid-sem checks use rebuilt options (source says so).

## 2. Starting point

First block of the course. Learners know Python/NumPy arrays and a little PyTorch, but no image processing. Every word (pixel, intensity, channel, kernel, convolution, padding, noise, filter, Gaussian, median, salt-and-pepper, bilateral, sigmaColor) is new.

## 3. Concepts (teaching order, prerequisite)

1. c01 A picture is a grid of numbers (none): pixel, intensity, 0–255 from one byte, grid not list.
2. c02 Colour and shape (c01): channel, RGB, BGR/OpenCV, H×W×3, height first, counting values; Mid-sem Q5.
3. c03 Noise and filters (c01): noise, filter = recompute from neighbours; clean vs noisy patch.
4. c04 Convolution (c03): kernel, convolution, padding; box 450 ÷ 9 = 50 cell by cell; sliding over a 5×5 ramp; zero padding at a corner (120 ÷ 9 ≈ 13.3); P1 typed; CNN carry-forward.
5. c05 Gaussian blur (c04): bell weights, 480 ÷ 16 = 30 vs flat 18.9; edge blur 57.5 (S1); P2 = revision quiz typed check.
6. c06 Median: sort and take the middle (c03): sorted stack, 50 vs mean 72.8; 240 spike → 51; P3 typed.
7. c07 Salt-and-pepper: why the median wins (c05, c06): Gaussian smears to ≈ 101, median 50; not a convolution (S5); Mid-sem Q1.
8. c08 Bilateral (c05): 30 beside 200s → Gaussian 72.5 vs bilateral ≈ 30; brightness ✓/✗ grid; slower (R3); sigmaColor = 5 trap; Mid-sem Q7.
9. c09 Choosing a filter (c05–c08): DECIDE table (table stage), S2–S4, mixed noise (median first), CCTV scenario model answer.
10. c10 Recap ×2 and the exam card.

## 4. Per concept: idea, analogy, animation, traps, check

| Concept | Core idea | Analogy (chosen) | Animation | Trap | Check |
|---|---|---|---|---|---|
| c01 | a picture must become numbers | floor mosaic (vs graph paper, pointillism) | 3×3 "?" grid fills with 0/255, diagonal traced | 0 = white; list loses neighbours | none (worksheet MCQ 1 is in the quiz) |
| c02 | 3 numbers per pixel; shape H×W×3 | torches mixing on a wall | colour chips; three stacked grids; count 2,073,600 × 3 | (1280,720,3) and (3,H,W) | Mid-sem Q5 |
| c03 | trust the neighbours | ask your friends | clean patch, centre set to 240, traced round its 8 neighbours | — | none |
| c04 | sliding weighted sum | number stencil | rows summed 60/150/240 → 450 ÷ 9 = 50; window tones sliding on a 5×5; zero ring appears | forgetting ÷ 9 (324) | P1 typed 36 |
| c05 | centre-heavy average | (bell curve) | products grid filled corners → edges → centre; 57.5 on an edge | blurs edges | revision-quiz P2 typed 40 |
| c06 | sort, keep the 5th | height guesses with a joke | values pushed into a sorted stack, 5th marked | 4th/6th, centre left out, mean | P3 typed 60 |
| c07 | ranking ignores spikes | — | Gaussian 1619 ÷ 16 ≈ 101 vs median 50 | edge-keeping filter keeps the speck | Mid-sem Q1 |
| c08 | near AND similar | (two tests) | Gaussian 72.5, then ✓/✗ grid and the 200s dimmed | slower; tiny sigmaColor | Mid-sem Q7 |
| c09 | noise type + do edges matter | — | DECIDE rows appear; arrows from cases to filters | CCTV speckle is not salt-and-pepper | worksheet MCQ 5 |

## 5. Try-it widgets

None: the engine's widgets (tokenizer, regex, DFA, grammar) do not fit image filtering. Wished-for: a "patch calculator" widget (type a 3×3 patch, pick box/Gaussian/median, watch the cells multiply or sort).

## 6. How the block ends

The learner can do each numerical (box, Gaussian, median) on paper: worked in a build scene, then a typed check with the worksheet's own practice patch. Written answers are built line by line in exam scenes (R1, S5, bilateral four-step, CCTV scenario). The exam card lists the three mid-sem questions and the revision-quiz numerical.

## 7. Phase D: cold self-review fixes

- "noisy patch" in a scene title used the word before "noise" was named → "spoilt patch".
- The R1 exam scene used "CNNs (convolutional neural networks)", which contains "convolution" before it is named → moved the CNN carry-forward to c04-watch, after convolution is named.
- Stage text "median → 50" before the median was named → "middle → 50".
- "salt patch" before salt-and-pepper was named → "the 255 patch", "the speck patch".
- Long stage labels (> 32 characters) shortened; long sum lines replaced by "420 + 460 + 40 = 920" form so they fit beside the grids.
- 5×5 grids widened (chip w 72) so three-digit values fit; the height analogy cut to five friends so "the middle guess" is unambiguous.
- DECIDE table cells shortened so the table renders at ≥ 24 px.
