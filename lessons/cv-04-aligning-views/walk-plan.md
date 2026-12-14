# Walk plan: CV block 04, L4 · Aligning two views

## Phase A: what the exam asks
- Mid-sem Q16 (also Contest 1): Lowe ratio test, best 30, second 36, threshold 0.75 → 0.83 → reject.
- Mid-sem Q18 (also Contest 1): real-time mobile matching → ORB + Hamming.
- Revision quizzes: Hamming cost matrix (QA → D1, QB → D3), homography tripod vs walking camera, pipeline order, ratio vs fixed threshold, cost-matrix thread.
- Worksheet: affine by hand (rotation, scale, shear), DOF and point counts, SIFT vs ORB table, P1–P3, Reflects, S1–S7, DECIDE.

## Beginner start
Pixels keep brightness and only move; a rule from (x, y) to (x', y'). Everything built from that.

## Concepts (9) and how each is taught
| # | Concept | Analogy / animation | Traps | Check |
|---|---|---|---|---|
| c01 | Affine 2×3 matrix | row-by-row multiply (4,1)→(−1,4); P1 scale (6,4); translation column; shear table corner by corner | clockwise vs counter-clockwise, brightness never changes | MCQ 4.12 shear |
| c02 | Homography | slanted whiteboard; counting 9 − 1 = 8 unknowns, 4 pairs; affine vs homography table | parallax: planar or rotation only | portal L4 Q2 tripod vs walking |
| c03 | Keypoint + descriptor | faces in two class photos; corner vs wall vs edge | repeatable but not distinctive → ambiguous | – |
| c04 | SIFT vs ORB | FAST ring of 16 pixels, BRIEF bit comparisons; 512 vs 32 bytes; SIFT/ORB table | descriptor fixes the metric; ORB weaker to scale | Mid-sem Q18 |
| c05 | Hamming + cost matrix | bit columns compared one by one; P2 table filled cell by cell, row minima; brute force vs FLANN; cost-matrix thread | 1100 vs 0000 = 2; brute force on huge sets | portal L5–L8 Q2 |
| c06 | Lowe ratio test | two shopkeepers; P3 table; mid-sem 30/36 with 0.75·36 = 27 cross-check | fixed threshold, flipped inequality | Mid-sem Q16 |
| c07 | RANSAC | six matches, two crossing; random 4, vote, keep largest inlier set | ratio test vs RANSAC kill different failures | MCQ 4.5 |
| c08 | Pipeline | five steps with one OpenCV call each; hybrid front end | swapped order | portal L5–L8 Q1 |
| c09 | Recap | two recaps, DECIDE table, exam card | – | – |

## Ending
Recap names the three finish-screen PDFs; exam card lists Mid-sem Q16, Q18 and the revision-quiz patterns.

## Phase D: cold-review fixes applied
- XOR spelled out at first use (c04-check why).
- Hamming distance moved to its Name-it in c04 (it was used in c04 before c05's name scene); c05-name1 now refers back.
- AR (augmented reality) dropped from the DECIDE table to avoid an unexplained abbreviation.
- Check intros lengthened to the 8-word minimum; RANSAC spelled out where first named (Mid-sem Q16 option).
