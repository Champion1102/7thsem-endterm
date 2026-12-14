# 04 · L4 · Aligning two views

> Sources: Worksheet L4 "Aligning Two Views" (Parts 1–4, DECIDE table, P1–P3, Reflect, Self-check S1–S7); L4 worksheet MCQs 4.1–4.15; portal revision quiz "L4 Aligning views / SIFT vs ORB"; revision quiz "L5–L8 feature-matching pipeline".
> Exam weight evidence: Mid-sem Q16 [4 marks] (Lowe ratio 30/36 → rejected), Mid-sem Q18 [4 marks] (real-time mobile matching → ORB + Hamming), both reused word for word in Contest 1. Revision quizzes: Hamming distances 1100 vs 1110/0000/0011, homography on a rotating tripod vs a walking camera, pipeline order, why a ratio and not a fixed threshold.

## Big picture

Two photos of the same thing never line up by themselves: the camera moved, tilted or zoomed. This block is about **lining them up**. First, the maths of moving pixels: an **affine transform** (a 2×3 matrix: shift, rotate, scale, shear) and a **homography** (a 3×3 matrix that also handles perspective). Second, how a computer finds the *same point* in both photos automatically: detect **keypoints**, describe each with a **descriptor** (SIFT or ORB), match descriptors by nearest distance, throw out ambiguous matches with **Lowe's ratio test**, throw out geometrically impossible ones with **RANSAC**, and warp with the verified homography. That pipeline powers document scanning apps, panorama stitching and AR (augmented reality) stickers on a table.

> **Analogy:** Matching two holiday photos is like finding the same people in two class photos. You first spot faces (keypoints), describe each face (descriptor), pair each face with its most similar face in the other photo (nearest neighbour), skip pairs where two people look equally similar (ratio test), and finally drop pairs that make no sense for how the camera moved (RANSAC).

## Concepts

### Geometric transforms: affine and homography

**Plain meaning.** A geometric transform moves each pixel to a new position by a rule. **Pixel brightness does not change; only positions change.** [L4 Part 1]

**Affine transform.** Translation (shift), rotation, scaling and shear are all affine. Every affine transform is one **2×3 matrix** M applied to each point written as **[x, y, 1]**:

    [x']   [a  b  tx] [x]
    [y'] = [c  d  ty] [y]
                      [1]

- Why the extra 1 (the **homogeneous coordinate**)? It lets the third column hold the **translation**. M = [[1,0,tx],[0,1,ty]] gives (x + tx, y + ty). Without the 1, translation would need separate addition code and the four operations could not be one multiply. [L4 Part 1, R2]
- Affine keeps **straight lines straight** and **parallel lines parallel**. Angles and lengths may change (a square can become a parallelogram).
- **6 degrees of freedom (DOF)** (six numbers a, b, c, d, tx, ty) → **3 point correspondences** fix it (each pair gives 2 equations).
- Positive angle in `cv2.getRotationMatrix2D` = **counter-clockwise**.

**Homography (projective transform).** Maps one **flat plane** onto another flat plane. It is a **3×3 matrix with 8 DOF** (9 entries, but overall scale does not matter) → needs **4 point correspondences, no 3 of them collinear** (4 pairs × 2 equations = 8 equations). It keeps straight lines straight but **does not keep parallel lines parallel**, so it models **perspective / keystone** (railway tracks meeting in the distance). [L4 Part 2]

| Property | Affine (2×3) | Homography (3×3) |
|---|---|---|
| Degrees of freedom | 6 | 8 |
| Point pairs needed | 3 | 4 (no 3 collinear) |
| Keeps parallel lines | Yes | No |
| Keeps straight lines | Yes | Yes |
| Models perspective | No | Yes |
| Typical use | rotate, resize, small deskew | document rectification, panorama, AR on a plane |
| Breaks when | you need perspective | the scene is not planar AND the camera translates |

**When a homography fails.** It is exact only for **a flat scene, or a camera that only rotates** (tripod pan). A 3D room photographed while you **walk sideways** shows **parallax**: near objects shift more than far ones, so no single 3×3 matrix can map one view to the other. [L4 Part 2 R2]

> **Analogy:** Affine is like sliding and stretching a photo printed on rubber, keeping the grid lines parallel. A homography is like looking at a poster on the wall from the side: the rectangle looks like a trapezoid.

> **Yaad rakho:** Affine = 2×3, 6 DOF, 3 points, parallel safe. Homography = 3×3, 8 DOF, 4 points, perspective, sirf flat ya sirf rotate.

**Exam tip.** In code: `cv2.warpAffine(img, M, (w, h))` for affine; `H, mask = cv2.findHomography(src, dst, cv2.RANSAC)` then `cv2.warpPerspective(img, H, (w, h))` for a homography. The solving maths (SVD, singular value decomposition / DLT, direct linear transform) is out of scope.

### Keypoints and descriptors: SIFT vs ORB

**Plain meaning.** To compute a homography automatically you need points that are the same physical spot in both images. A **feature** = a **keypoint** (where: a corner or blob with strong local contrast) + a **descriptor** (a vector that fingerprints the patch around it). A good feature is **repeatable** (found again after rotation, zoom, lighting change) and **distinctive** (its descriptor is unlike other patches, so it matches uniquely). [L4 Part 3]

- **SIFT = Scale-Invariant Feature Transform.** Keypoints from a **DoG (Difference of Gaussians)** scale space; descriptor = a **128-dimensional float vector** of gradient histograms; compared with **L2 / SSD (sum of squared differences)**. Accurate, strong to scale, rotation and lighting; slower and heavier. Free now (patent expired).
- **ORB = Oriented FAST and Rotated BRIEF.** Keypoints from **FAST (Features from Accelerated Segment Test)**: a ring of 16 pixels around a candidate; it fires when enough are all brighter or all darker than the centre. Descriptor = **BRIEF (Binary Robust Independent Elementary Features)**: compare pairs of pixel brightnesses, 1 bit per comparison → a **256-bit binary string (32 bytes)**; compared with **Hamming distance**. Fast, light, free and open source, good for real time; weaker to large scale changes.

| Property | SIFT | ORB |
|---|---|---|
| Detector | DoG scale space | FAST corners (with orientation) |
| Descriptor | 128-D float (gradient histograms) | 256-bit binary (BRIEF) |
| Distance | L2 / SSD | Hamming |
| Speed | slower, heavier | fast, lightweight |
| Robust to | scale, rotation, illumination | rotation; weaker to big scale change |
| Use when | accuracy matters, offline | real time, edge device, mobile |

**Key rule: the descriptor type sets the distance metric.** Float vector → SSD; binary string → Hamming. Hamming is fast because it is **XOR then count the 1-bits (popcount)**, a single hardware instruction, while SSD needs many float subtractions, squares and additions. Size also differs: 128 floats × 4 bytes = 512 bytes vs 32 bytes. [L4 Part 3 R1]

> **Analogy:** SIFT is a detailed police sketch (accurate, slow to compare); ORB is a yes/no checklist of 256 questions (compare two checklists by counting different answers, very fast).

### Matching: cost matrix, brute force and FLANN, Hamming vs L2

**Plain meaning.** With 500 descriptors in image A and 500 in image B, lay out a **cost matrix**: row = a descriptor of A, column = a descriptor of B, cell = their distance (SSD for SIFT, Hamming for ORB). Each A-descriptor is matched to its **nearest neighbour** = **the minimum of its row**. [L4 Part 4]

- **Brute-force matcher**: computes every cell exactly. Exact, fine for hundreds to a few thousand descriptors; cost grows with N × M.
- **FLANN (Fast Library for Approximate Nearest Neighbors)**: approximate nearest neighbour, much faster for tens of thousands of descriptors. Trades a little exactness for big speed.
- **The cost-matrix thread of the course:** shredder opener (edge SSD between paper strips) → descriptor matching here → **L9 ByteTrack** (detections across video frames) → **L10 DETR** Hungarian matching loss.

**Hamming distance** = the number of bit positions where two binary strings differ. 1011 vs 1001 → 1 (only bit 3 differs).

In code: `bf = cv2.BFMatcher(cv2.NORM_HAMMING)` for ORB, then `matches = bf.knnMatch(desA, desB, k=2)` (k = 2 returns the best and second-best, needed for the ratio test).

> **Yaad rakho:** Matching = har row ka minimum. Binary → Hamming, float → SSD.

### Lowe ratio test

**Plain meaning.** Nearest-neighbour matching always returns *some* winner, even when two candidates are almost equally close (ambiguous). **Lowe's ratio test** keeps a match only when the best is clearly better than the runner-up:

    keep if  best distance ÷ second-best distance < 0.75      (in code: m.distance < 0.75 * n.distance)

- best = distance to the nearest neighbour, second-best = distance to the next one, 0.75 = threshold (about 0.7–0.8 in practice).
- A **small ratio** = one clear winner = **accept**. A ratio **near 1** = near-tie = **reject**.
- Why not a fixed distance threshold? A fixed threshold only checks "close enough"; it cannot tell a unique match (5 vs 50, ratio 0.10) from a near-tie (5 vs 6, ratio 0.83). The ratio measures the **margin**. [L4 Part 4 R1, S4]

> **Analogy:** Asking two shopkeepers for directions. If one says "200 m" and the other "2 km", you trust the first. If they say "200 m" and "220 m", you are not sure which is right, so you skip it.

### RANSAC and the verified homography

**Plain meaning.** Some matches pass the ratio test (great, unambiguous descriptor distance) but are **geometrically impossible**: a point on the left of A maps to the right of B while every other match says the camera moved the other way. **RANSAC = Random Sample Consensus** removes them: [L4 Part 4]

1. Pick **4 random matches** (the minimum for a homography).
2. Fit a homography to them.
3. Count how many of the other matches agree with it (land within a few pixels): the **inliers**.
4. Repeat many times; keep the homography with the **largest inlier set**. Everything else is an **outlier** and is dropped.

**Two filters, two failure modes:** the ratio test kills **ambiguous** matches; RANSAC kills **geometrically impossible** ones. You need both. [L4 S6]

**The full pipeline (memorise the order):**

1. Detect keypoints and compute descriptors (SIFT or ORB): `kp, des = detector.detectAndCompute(img, None)`.
2. Build the cost matrix; nearest neighbour per descriptor (`knnMatch`, k = 2).
3. Ratio test: keep m if `m.distance < 0.75 * n.distance`.
4. RANSAC: `H, mask = cv2.findHomography(pts_A, pts_B, cv2.RANSAC)`; `mask` marks the inliers.
5. Warp: `cv2.warpPerspective(img, H, (w, h))`.

**Hybrid front end.** Rectifying a document or number plate with a homography before a deep model improves accuracy with no retraining. [L4 Carry forward]

> **Yaad rakho:** Ratio test = confusion hatao (near-tie). RANSAC = jhooth hatao (geometry se impossible). Dono chahiye.

## Worked examples

### 1. Rotate (4, 1) by 90° counter-clockwise [L4 Part 1]

Formula: x' = a·x + b·y + tx, y' = c·x + d·y + ty, with R = [[0, −1, 0], [1, 0, 0]] (cos 90° = 0, sin 90° = 1).

    x' = 0·4 + (−1)·1 + 0 = −1
    y' = 1·4 +   0·1  + 0 =  4
    (4, 1) → (−1, 4)

Why: a quarter turn counter-clockwise sends the +x axis to +y. Slip: writing the clockwise matrix [[0,1],[−1,0]] gives (1, −4). The point lands at negative x, so in practice you add a translation to recentre the image.

### 2. Uniform scale by 2 of (3, 2) [L4 P1(a)]

M = [[2, 0, 0], [0, 2, 0]], point [3, 2, 1].

    x' = 2·3 + 0·2 + 0 = 6
    y' = 0·3 + 2·2 + 0 = 4      → (6, 4)

Slip: forgetting to scale y gives (6, 2).

### 3. Shear a square [L4 P1(b)]

M = [[1, 1, 0], [0, 1, 0]], so x' = x + y and y' = y.

| Corner | (x, y) | x' = x + y | y' = y | Output |
|---|---|---|---|---|
| Bottom-left | (0, 0) | 0 | 0 | (0, 0) |
| Bottom-right | (2, 0) | 2 | 0 | (2, 0) |
| Top-right | (2, 2) | 4 | 2 | (4, 2) |
| Top-left | (0, 2) | 2 | 2 | (2, 2) |

Shape: **parallelogram**. The bottom corners do not move (y = 0); the top corners slide right by 2. Parallel sides stay parallel (affine); the right angles are lost.

### 4. Translation (new example)

M = [[1, 0, 5], [0, 1, −2]] on (3, 2): x' = 3 + 5 = 8, y' = 2 − 2 = 0 → (8, 0). The translation lives in the third column and works only because of the appended 1.

### 5. Hamming toy descriptors [L4 Part 4]

    Q  = 1 0 1 1
    B1 = 1 0 0 1   differs at bit 3          → Hamming 1
    B2 = 0 1 1 0   differs at bits 1, 2, 4   → Hamming 3
    Nearest neighbour of Q: B1

Method: write the strings one above the other and count the columns that differ (that is XOR then popcount).

### 6. Hamming cost matrix [L4 P2] (also a revision-quiz question)

QA = 1100, QB = 0011; D1 = 1110, D2 = 0000, D3 = 0011.

| Query | D1 = 1110 | D2 = 0000 | D3 = 0011 |
|---|---|---|---|
| QA = 1100 | **1** | 2 | 4 |
| QB = 0011 | 3 | 2 | **0** |

QA → D1 (distance 1); QB → D3 (distance 0, identical). Working: QA vs D1 differ only at bit 3; QA vs D2 differ at bits 1, 2; QA vs D3 differ everywhere (4). QB vs D1 differ at bits 1, 2, 4 (3); QB vs D2 at bits 3, 4 (2).

### 7. Ratio test at 0.75 [L4 P3]

| Keypoint | Best | Second | Ratio | < 0.75? |
|---|---|---|---|---|
| KP1 | 1 | 2 | 0.50 | Accept |
| KP2 | 7 | 8 | 0.875 | **Reject** (near-tie) |
| KP3 | 2 | 9 | 0.22 | Accept |

### 8. Mid-sem Q16 [4 marks]

Best 30, second-best 36, threshold 0.75: 30 ÷ 36 = **0.833**. 0.833 > 0.75 → **rejected** (ambiguous). Slip: dividing the other way (36 ÷ 30 = 1.2) or comparing 30 with 0.75 × 36 = 27 and forgetting which side wins (30 is not < 27, so reject: same answer, good cross-check).

## How it is asked

**Pattern 1: ratio-test numerical.** Given best and second-best distances, accept or reject. Other forms: "which keypoints pass" (P3 table), "why compare with the second-best instead of a fixed threshold".
Real question [Mid-sem Q16, 4 marks; also Contest 1]: *"Lowe's ratio test with threshold 0.75: the best match distance is 30 and the second-best is 36. Is the match kept?"* Answer: **rejected, because 30/36 = 0.83 > 0.75**. Wrong options and why: "accepted because 30 is small" (the test looks at the ratio, not the raw distance); "accepted because 0.83 > 0.75" (the rule is *below* 0.75 to accept); "needs RANSAC first" (RANSAC comes after the ratio test).

**Pattern 2: choose the detector and metric for a constraint.** Real time / mobile / edge → ORB + Hamming. Accuracy, offline, big scale change → SIFT + SSD.
Real question [Mid-sem Q18, 4 marks; also Contest 1]: *"Real-time feature matching on a mobile phone. Which detector and distance?"* Answer: **ORB + Hamming distance.** Wrong options: SIFT + Hamming (SIFT descriptors are floats, Hamming needs bits); SIFT + L2 (accurate but too heavy for real time); ORB + L2 (L2 on bits ignores what makes ORB fast).

**Pattern 3: Hamming distance by hand / nearest neighbour.** [Revision quiz L4: QA = 1100 vs D1, D2, D3 → D1 at distance 1.]

**Pattern 4: affine vs homography.** DOF, number of point pairs, parallel lines, planar/rotation-only condition. [Revision quiz L4: rotating tripod on a mural works; walking past a 3D room fails because of parallax.]

**Pattern 5: pipeline order and the job of each filter.** [Revision quiz L5–L8: detect → cost matrix (nearest neighbour) → ratio test → RANSAC → warp.] "What does RANSAC remove that the ratio test cannot?" → geometrically impossible matches.

**Written (Section B style):** outline the whiteboard rectification pipeline (S7); explain why a homography needs 4 points and fails with a translating camera (S2); SIFT vs ORB table (S3).

## Exam recipe

**Apply an affine matrix:**
1. Write the point as [x, y, 1].
2. x' = row 1 · [x, y, 1]; y' = row 2 · [x, y, 1].
3. For a shape, transform every corner and name the result (shear → parallelogram).

**Ratio test:**
1. ratio = best ÷ second-best (smaller over larger).
2. ratio < 0.75 → accept; otherwise reject (ambiguous).

**Hamming distance:** write the strings aligned, count differing positions; nearest neighbour = minimum in the row.

**Choose detector:** real time / mobile → ORB + Hamming (`NORM_HAMMING`); accuracy / offline / big zoom changes → SIFT + SSD (`NORM_L2`).

**Pipeline (5 steps):** detectAndCompute → knnMatch(k = 2) → ratio test 0.75 → findHomography(RANSAC) → warpPerspective.

**Affine or homography?** Parallel lines must stay parallel / only rotate-scale-shift → affine (3 pairs). Slanted flat surface, panorama from one spot, AR on a plane → homography (4 pairs). Non-planar scene + moving camera → neither; one homography cannot fix parallax.

## Traps

- **Accepting when the ratio is above 0.75.** Accept only when the ratio is *below* the threshold. 30/36 = 0.83 → reject.
- **Hamming for SIFT or SSD for ORB.** The descriptor decides the metric: float → SSD/L2, binary → Hamming.
- **"A homography needs 3 points."** That is affine. Homography: 4 pairs, no 3 collinear.
- **"A homography keeps parallel lines."** It keeps straight lines only; affine keeps parallels.
- **"Homography works for any stitching."** Only a planar scene or a rotating camera. Walking sideways past a 3D room causes parallax.
- **Putting RANSAC before the ratio test**, or thinking RANSAC removes near-ties. Ratio test = ambiguous; RANSAC = geometrically impossible.
- **"Brute force is always better because it is exact."** For tens of thousands of descriptors use FLANN.
- **Thinking a geometric transform changes brightness.** It only moves pixels.
- **Clockwise vs counter-clockwise.** Positive angle = counter-clockwise; (4, 1) → (−1, 4).

## Practice

1. Apply M = [[1, 0, 3], [0, 1, 4]] to (2, 5). Which transform is it?

<details><summary>Answer</summary>

x' = 2 + 3 = 5, y' = 5 + 4 = 9 → (5, 9). A translation by (3, 4); it lives in the third column, which works only because the point is written [x, y, 1].

</details>

2. Hamming distance between 10110010 and 10011011? Which is the nearest neighbour of 10110010 among A = 10011011, B = 10110000?

<details><summary>Answer</summary>

10110010 vs 10011011: differ at bits 3, 5, 8 → 3. vs 10110000: differ at bit 7 only → 1. Nearest neighbour: B (distance 1).

</details>

3. Keypoint with best distance 18 and second-best 30. Accept at 0.75? What about best 18, second 22?

<details><summary>Answer</summary>

18/30 = 0.60 < 0.75 → accept. 18/22 = 0.818 > 0.75 → reject (near-tie).

</details>

4. A drone flies forward over a city of tall buildings. Can one homography stitch its frames? Why?

<details><summary>Answer</summary>

No. The scene is not planar (tall buildings) and the camera translates, so near rooftops and far streets shift by different amounts (parallax). One 3×3 homography only maps a single plane, or views from a camera that only rotates.

</details>

5. Write the five-step pipeline to turn an angled whiteboard photo into a flat scan, with one OpenCV call per step.

<details><summary>Answer</summary>

(1) `detectAndCompute` with SIFT or ORB; (2) `BFMatcher(...).knnMatch(desA, desB, k=2)`; (3) keep m if `m.distance < 0.75 * n.distance`; (4) `H, mask = cv2.findHomography(ptsA, ptsB, cv2.RANSAC)` (needs ≥ 4 non-collinear matches; valid because the board is flat); (5) `cv2.warpPerspective(img, H, (w, h))`.

</details>

## One-day revision

- **Geometric transform:** moves pixels, never changes brightness.
- **Affine:** 2×3 matrix on [x, y, 1]; translation in column 3; keeps straight and parallel lines; 6 DOF → 3 point pairs. Rotation 90° CCW: (4, 1) → (−1, 4). Scale ×2: (3, 2) → (6, 4). Shear x' = x + y: square → parallelogram (0,0),(2,0),(4,2),(2,2).
- **Homography:** 3×3, 8 DOF (scale irrelevant) → 4 pairs, no 3 collinear. Keeps straight lines, not parallels → perspective. Uses: deskew document, panorama, AR. Valid only for a planar scene or pure camera rotation; fails with parallax (3D + translation).
- **Feature** = keypoint (where) + descriptor (fingerprint). Must be repeatable and distinctive.
- **SIFT:** DoG keypoints, 128-D float, SSD/L2, accurate, scale-robust, slower; offline.
- **ORB:** FAST + BRIEF, 256-bit (32 bytes), Hamming (XOR + popcount), fast, free; real time/mobile; weaker to big scale.
- **Cost matrix:** distances A × B; nearest neighbour = row minimum. Brute force (exact, small sets) vs FLANN (approximate, large sets). Thread: shredder → here → ByteTrack (L9) → DETR Hungarian (L10).
- **Hamming:** count differing bits. QA = 1100 → D1 1, D2 2, D3 4 → D1.
- **Lowe ratio test:** accept if best/second < 0.75. KP1 0.50 ✓, KP2 0.875 ✗, KP3 0.22 ✓; mid-sem 30/36 = 0.83 ✗. Beats a fixed threshold because it measures uniqueness.
- **RANSAC:** 4 random matches → fit H → count inliers → repeat → keep the largest consensus. Removes geometrically impossible matches.
- **Pipeline:** detect + describe → knnMatch k = 2 → ratio 0.75 → findHomography RANSAC → warpPerspective.

## Two-hour revision

- Affine 2×3, 6 DOF, 3 pairs, parallels kept. Homography 3×3, 8 DOF, 4 pairs, perspective; planar or rotation-only.
- Apply a matrix to [x, y, 1] row by row; translation = column 3.
- ORB + Hamming for real time/mobile (Mid-sem Q18). SIFT + SSD for accuracy.
- Ratio test: best/second < 0.75 → keep. 30/36 = 0.83 → reject (Mid-sem Q16).
- Ratio test kills ambiguous; RANSAC kills geometrically impossible.
- Pipeline order: detect → match (NN) → ratio → RANSAC → warp.

## Thirty-minute revision

- Affine = 2×3, 3 points, parallel lines stay parallel.
- Homography = 3×3, 8 DOF, 4 points, perspective; fails with a walking camera in 3D (parallax).
- SIFT = 128-D float + SSD, accurate; ORB = 256-bit binary + Hamming, fast, mobile.
- Hamming = count differing bits; nearest neighbour = row minimum.
- Ratio test: accept if best/second < 0.75 (30/36 = 0.83 → reject).
- RANSAC: 4 random pairs, keep the biggest inlier set.
- Order: detect → match → ratio → RANSAC → warp.
