# Walk plan · CV block 03 · L3 From pixels to shapes

## 1. What the exam asks

- **Mid-sem Q3** [2 marks, reused in Contest 1]: which Canny stage thins edges to 1 px → non-maximum suppression (`sources/cv/portal/CV_portal_questions.md` §A).
- **Mid-sem Q6** [4]: when does Otsu fail → strongly uneven lighting; use adaptive thresholding.
- **Mid-sem Q12** [4]: remove white specks and keep the object's size → opening (erode, then dilate).
- Contest 1 Q5, Q8, Q10 are these same questions (Contest 1 reused the mid-sem word for word).
- Portal option text is not available (only stems and keys), so those three checks use rebuilt options, marked "options rebuilt" in the source.
- Worksheet L3 (`sources/cv/worksheet-notes/L3.md`): Practice P1 (threshold a row), P2 (opening vs closing on a 5×5), P3 (contour area filter), Reflect R1–R7, Self-check S1–S7, the DECIDE table and the vehicle-counting lab project (written answer).
- 15 worksheet MCQs (`cv_lecture_3_mcqs.csv`); the instructor reuses questions.

## 2. Starting point

The learner knows (blocks 01–02): an image is a grid of 0–255, convolution with a 3×3 kernel, Gaussian blur, histograms, global equalization vs CLAHE. They have never seen a threshold, a mask, morphology, contours or an edge detector.

## 3. Concepts (teaching order, prerequisite)

1. c01 Thresholding → threshold, binary mask (needs pixels)
2. c02 Otsu's method, bimodal (needs histogram, c01)
3. c03 Adaptive thresholding, Otsu's failure (c02; link to CLAHE)
4. c04 Erosion and dilation, structuring element, morphology (c01)
5. c05 Opening (c04)
6. c06 Closing (c04)
7. c07 Both problems: open first, then close; P2 (c05, c06)
8. c08 Contours and the area filter (c07)
9. c09 Edge, gradient, Sobel (convolution from block 01)
10. c10 Canny begins: smoothing, then non-maximum suppression (c09)
11. c11 Hysteresis thresholding (c10)
12. c12 Canny: all four stages (c10, c11) + Mid-sem Q3
13. c13 DECIDE table and the lab project pipeline (all)
14. c14 Recap and exam card

## 4. Per concept: idea, analogy, build, traps, check

| Concept | Core idea | Analogy | Build (animated) | Trap | Check |
|---|---|---|---|---|---|
| c01 | ≥ T → 255, else 0; choosing T is the game | pass mark (40 → PASS) | the row 60,130,200,90,140,255,40 at T = 128 filled cell by cell; same row at T = 30 → all white (R1) | too low vs too high (S1) | L3 MCQ 1 = P1 |
| c02 | T where each group is tightest | — | histogram humps at 50 and 200, T chip flies into the valley ≈ 125 | — | L3 MCQ 2 |
| c03 | a local T per region | — | shadowed page (paper 80/ink 30 vs 200/150): T = 115 fails both halves; local 55 and 175 work | "two humps → Otsu is safe" (R2, S2) | Mid-sem Q6 |
| c04 | erosion ALL, dilation ANY | sanding vs painting a plank | 3×3 lone speck eroded → 0, dilated → 9; 7×7 block + speck eroded → centre only (R3) | ALL vs ANY swap; erosion alone shrinks | typed: dilate lone pixel → 9 |
| c05 | erode, then dilate | — | 7×7 block + corner speck: erode, dilate → speck gone, 3×3 kept | — | Mid-sem Q12 |
| c06 | dilate, then erode | — | 7×7 block with hole: dilate → 5×5 filled, erode → solid 3×3 | — | L3 MCQ 13 |
| c07 | open first, then close | — | P2 official grids side by side; a speck glued on by closing first (R4) | official P2 vs strict tiny-grid maths | L3 MCQ 6 |
| c08 | contours → count, area, filter | — | patches 950/1020/30 → 2; P3 six areas → 4 | regions not pixels (R5); "> 100" boundary | L3 MCQ 4 = P3 |
| c09 | edge = sharp change; gradient by Sobel | — | Sobel-x on [10 10 200]×3, products cell by cell → 800 − 40 = 760 | raw gradients thick and noisy | typed: 760 |
| c10 | smooth first; NMS keeps the peak | — | noise pixel 90 among 50s; gradient row 10,60,130,120,50,10 → only 130 survives | — | L3 MCQ 7 |
| c11 | strong kept, weak only if linked | — | chain 140,80,70,120 kept; isolated 75 and 30 dropped (t1 50, t2 100) | weak "always kept" / "if bright enough" | L3 MCQ 10 |
| c12 | smooth, gradient, thin, link | — | four-stage table row by row (S6) | NMS thins, hysteresis links; order | Mid-sem Q3 |
| c13 | goal → tool; chain into a pipeline | — | DECIDE table row by row; vehicle-counter chain (S7) | — | L3 MCQ 8 |

No "try it" widget: the engine has no morphology or threshold widget; every machine is animated on an `elements` stage instead.

## 5. How the block ends

Exam scenes build the written answers reveal by reveal: Self-check S4 (cleanup order), S6 (Canny stages and failures), S7 (lab project). The recap and exam card list the three mid-sem MCQs, the numericals and the written answers.

## 6. Notes on the sources

- **P2 official answer vs strict computation.** The worksheet's P2 grids are conceptual. A strict 3×3, zero-padded computation erases the thin 3-pixel block under opening (checked with OpenCV). The walk shows the official grids, says so in a Watch-out, and uses its own 7×7 examples (checked with OpenCV) for strict animations.
- **Order matters on tiny grids.** On a 7×7 grid with a holed 3×3 object, strict open-then-close also erases the object, while close-then-open happens to end clean. The walk therefore shows only the true part of R4 strictly (closing first glues a nearby speck onto the object) and states the worksheet's rule for real, thicker objects.
- **OpenCV THRESH_BINARY uses "> T"**, the worksheet "≥ T". The walk teaches the worksheet's rule (only matters for a pixel exactly at T).
- **Otsu ≈ 125**: OpenCV gives 124 for humps at 50 and 200 with spread 20; with perfectly separated humps the optimum is flat across the valley.

## 7. Phase D: cold self-review fixes

- Replaced "px", "HE" and an un-expanded CLAHE with plain words or full forms; every abbreviation is now spelled out at first use and linted.
- "Mask", "edge", "threshold" and the morphology words no longer appear before their Name-it scenes: early scenes say "two-value picture", "cutoff", "shrink rule", "grow rule", "outline".
- The close-first scene now says "on a real, thicker object" so it does not contradict what strict maths does on tiny grids.
- Moved the Mid-sem Q3 check after hysteresis is taught, so every option is a known word; the NMS concept checks with worksheet MCQ 7 instead.
- Trimmed the Sobel, hysteresis and pipeline builds to the 90-word budget; added one sentence of reason to short exam scenes.
