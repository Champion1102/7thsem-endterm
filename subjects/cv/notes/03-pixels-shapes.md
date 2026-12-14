# 03 · L3 · From pixels to shapes

> Sources: Worksheet L3 "From Pixels to Shapes: thresholding, morphology, contours, and edges" (Parts 1–4, DECIDE table, lab-project scenario, Practice P1–P3 with official answers, Reflect R1–R7, Self-check S1–S7); L3 worksheet MCQ bank (15 MCQs); Mid-sem Q3, Q6, Q12 (reused in Contest 1).
> Exam weight evidence: three mid-sem MCQs (2 + 4 + 4 marks): which Canny stage thins edges (non-maximum suppression), when Otsu fails (strongly uneven lighting → adaptive), and how to remove white specks while keeping object size (opening). The worksheet's lab project (count vehicles with no deep learning) is a ready-made long answer.

## Big picture

After L1 and L2 the image is clean and well lit, but it is still 256 grey levels. To count coins or cars you need **shapes**. This worksheet turns pixels into shapes in four steps: **thresholding** makes a yes/no mask; **morphology** cleans the mask (remove specks, fill holes); **contours** turn each white blob into an object you can count and measure; and **Canny** finds thin, clean outlines. These are the classical tools behind any "count the objects, ignore the junk" task, and later they become the post-processing stage of a deep segmentation model [L3 Carry this forward].

> **Analogy:** Making a stencil. Threshold = cut the paper into "object" and "not object". Morphology = trim the stray bits and patch the holes. Contours = trace round each piece and count them. Canny = draw only the thin outlines.

> **Yaad rakho:** Threshold → saaf karo (morphology) → gin lo (contours). Edges chahiye to Canny.

## Concepts

### Thresholding: global, Otsu and adaptive

**Plain meaning.** Pick a cutoff value **T**. Every pixel **≥ T → 255** (foreground, white); every pixel **< T → 0** (background, black). The grey image becomes a **binary mask**: two values, object and not-object [L3 Part 1].

| Input | 60 | 130 | 200 | 90 | 140 | 255 | 40 |
|---|---|---|---|---|---|---|---|
| T = 128 | 0 | 255 | 255 | 0 | 255 | 255 | 0 |

- The operation is easy; **choosing T is the whole game**. A bad T merges the object into the background (T too low: everything turns white) or chops it up (T too high).
- Code: `cv2.threshold(img, 128, 255, cv2.THRESH_BINARY)`. (Small print: OpenCV's THRESH_BINARY uses "> T", the worksheet uses "≥ T"; it only matters for a pixel exactly equal to T. Use the worksheet's rule in the exam.)

**Otsu's method.** Chooses T automatically from the histogram: the cutoff that splits pixels into two groups (dark and bright) so that **each group is as tight as possible**. It works beautifully when the histogram has **two clear humps** (bimodal). Humps at about 50 and 200 → T lands in the valley, about **125** [L3 Part 1].
- Code: `cv2.threshold(img, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)` (the 0 is ignored; Otsu picks T).

**When Otsu fails.** Under **uneven lighting** (a shadow across part of the frame), one global T cannot fit the whole image; also when object and background brightness overlap (no clear two humps).

**Adaptive thresholding** uses a **different local T for each region**, so a shadowed corner gets its own lower T. This is the same global-versus-local tension as equalization vs CLAHE in L2 [L3 Part 1].

> **Exam tip:** Mid-sem Q6: "When does Otsu fail?" → **when lighting changes strongly across the image**; fix with adaptive thresholding.

### Morphology: erosion, dilation, opening, closing

**Plain meaning.** A fresh mask has tiny white specks in the background and small black holes in the object. Morphology reshapes a binary mask by sliding a small shape over it, the **structuring element** (often 3×3) [L3 Part 2].

- **Erosion:** a pixel **stays white only if every pixel under the element is white**. White regions **shrink**; small white specks vanish.
- **Dilation:** a pixel **becomes white if any pixel under the element is white**. White regions **grow**; small black holes fill in.

```text
lone speck        erode          dilate
0 0 0             0 0 0          1 1 1
0 1 0     →       0 0 0          1 1 1
0 0 0             0 0 0          1 1 1
```

Erosion and dilation are the two atoms; everything else is built from them.

**Opening and closing** chain the two so the size change cancels:

| | Order | Net effect |
|---|---|---|
| **Opening** | erode, then dilate | removes background specks; object size kept |
| **Closing** | dilate, then erode | fills holes inside the object; object size kept |

- **Order matters:** opening-then-closing ≠ closing-then-opening. For a mask with both problems, run **opening first** (clear the background), **then closing** (fill the interior). Closing first would grow the stray specks, maybe merge them into the object, and keep them [L3 R4].
- Erosion alone removes specks but **shrinks the real object too** (thin parts may break). That is why we open, not just erode [L3 R3].
- Code: `cv2.erode(mask, kernel)`, `cv2.dilate(mask, kernel)`, `cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel)`, `cv2.MORPH_CLOSE`.

> **Analogy:** Erosion is sanding wood: thin splinters disappear, the plank gets a little smaller. Dilation is painting a thick coat: small cracks fill, the plank gets a little bigger. Sand then paint (opening) or paint then sand (closing) and the plank ends at its old size.

### Contours and counting objects

**Plain meaning.** A **contour** is the outline of one connected white region. Contour detection walks round each separate blob and returns its boundary as a list of points [L3 Part 3].

From each contour you can measure: **area** (pixels inside), **perimeter**, **bounding box**, and shape descriptors such as **aspect ratio**. Then filter: keep contours above a minimum area, drop tiny ones as noise. **Number of kept contours = number of objects.**

- Areas {950, 1020, 30}, keep area > 100 → kept 950, 1020 → **count = 2** [L3 Part 3].
- It works on whole regions, not pixels, so a tiny junk blob is removed without touching the real objects [L3 R5].
- Code: `contours, _ = cv2.findContours(mask, ...)`, then `cv2.contourArea(c)` per contour.

### Canny edge detection: smoothing, gradient, non-maximum suppression, hysteresis

**Plain meaning.** An **edge** is a place where brightness changes sharply. How fast it changes is the **gradient**, computed with **Sobel** kernels in the x and y directions. Raw gradients are **thick and noisy**, so the **Canny** detector cleans them in four stages [L3 Part 4]:

| # | Stage | What it does | Failure it fixes |
|---|---|---|---|
| 1 | **Smooth** (Gaussian) | removes noise before the gradient | noise mistaken for edges |
| 2 | **Gradient** (Sobel) | magnitude and direction at every pixel | finds where intensity changes |
| 3 | **Non-maximum suppression** (NMS) | keeps only the local maximum across the edge → 1-pixel-wide line | thick, blurry edges |
| 4 | **Hysteresis thresholding** (t1 low, t2 high) | keep strong edges (above t2); keep weak ones (between t1 and t2) **only if connected to a strong one**; drop the rest | broken or spurious edges |

- Why smooth first: random noise looks exactly like tiny sharp changes, so Sobel would report it as edges [L3 R6].
- Memory line: **smooth, gradient, thin, link**.
- Code: `cv2.Sobel(img, ...)` for raw gradients; `cv2.Canny(img, t1, t2)` for the whole pipeline.

> **Exam tip:** Mid-sem Q3: "Which Canny stage thins edges to 1 pixel?" → **non-maximum suppression**. Hysteresis links; Gaussian smooths; Sobel finds the gradient.

**The DECIDE table** [L3 Part 4]:

| Goal | Reach for | Because |
|---|---|---|
| Split object from background into a mask | **Thresholding** (Otsu if bimodal) | 256 levels → a clean yes or no |
| Uneven lighting breaks one global cutoff | **Adaptive thresholding** | a different local T per region |
| Remove stray white specks in the background | **Opening** | erode kills specks, dilate restores size |
| Fill small black holes inside the object | **Closing** | dilate fills holes, erode restores size |
| Count objects and drop tiny junk blobs | **Contours + area filter** | works on whole regions, not pixels |
| Find object outlines or boundaries | **Canny** | clean, thin, connected edges in four stages |

## Worked examples

### Example 1 · Practice P1, threshold at T = 120 [L3 P1, official]

Rule: pixel ≥ 120 → 255, else 0.

| Input | 70 | 200 | 110 | 255 | 40 | 150 |
|---|---|---|---|---|---|---|
| Output | 0 | 255 | 0 | 255 | 0 | 255 |

70, 110 and 40 are below 120 → 0; the rest → 255. Slip: 110 is close to 120 but still below it.

### Example 2 · T too low [L3 R1]

Same row as the worked example (60, 130, 200, 90, 140, 255, 40) at T = 30: every value is ≥ 30, so the mask is **all white**. Object and background merge.

### Example 3 · Otsu on two humps [L3 Part 1]

Humps around 50 (object) and 200 (background) → Otsu places T in the valley, ≈ **125**. (Checked: two Gaussian humps at 50 and 200 with spread 20 give OpenCV's Otsu T = 124.)

### Example 4 · Erosion and dilation of a lone pixel [L3 Part 2]

3×3 grid with one 1 in the centre. Erosion: the centre's neighbours are not all white → 0; every pixel becomes 0, the speck vanishes. Dilation: every pixel has the centre within its 3×3 window → all nine become 1.

### Example 5 · Practice P2, opening vs closing [L3 P2, official]

```text
original        after opening     after closing
1 0 0 0 0       0 0 0 0 0         1 0 0 0 0
0 0 1 1 1       0 0 1 1 1         0 0 1 1 1
0 0 1 0 1       0 0 1 0 1         0 0 1 1 1
0 0 1 1 1       0 0 1 1 1         0 0 1 1 1
0 0 0 0 0       0 0 0 0 0         0 0 0 0 0
```

Opening removes the top-left speck but leaves the hole; closing fills the hole but leaves the speck. **Neither alone fixes both**, so run opening first, then closing.

Study note: these are the worksheet's *conceptual* answers. A strict pixel-by-pixel computation with a full 3×3 element and zero padding on this tiny grid would also erode the thin 3-pixel block (checked with OpenCV: strict opening gives an empty grid). In the exam, write the official grids and the reason.

### Example 6 · Opening and closing done strictly (new example, checked with OpenCV)

Opening on a 7×7 mask with a 3×3 block and a speck at the top-left corner:
- Erode: the speck dies; the block shrinks to its single centre pixel.
- Dilate: the centre grows back to the full 3×3 block. Speck gone, block size kept.

Closing on a 7×7 mask with a 3×3 block whose centre is a hole:
- Dilate: the block grows to 5×5 and the hole fills.
- Erode: the 5×5 shrinks back to a solid 3×3. Hole gone, size kept.

### Example 7 · Practice P3, contour area filter [L3 P3, official]

Areas {920, 1050, 25, 980, 12, 1100}, keep area > 100.
- Kept: 920, 1050, 980, 1100. Dropped: 25, 12.
- **Count = 4.**

### Example 8 · Sobel on a vertical edge (new example)

Sobel-x kernel `[−1 0 1 / −2 0 2 / −1 0 1]` on the patch `[10 10 200 / 10 10 200 / 10 10 200]`:
- Left column × (−1, −2, −1): −10 − 20 − 10 = −40. Right column × (1, 2, 1): 200 + 400 + 200 = 800. Middle × 0 = 0.
- gx = 800 − 40 = **760**: a large gradient, so an edge. On a flat patch all 10s, gx = 0.
- It is the same sliding weighted sum as L1's convolution, with weights that subtract left from right.

### Example 9 · Non-maximum suppression on one row (new example)

Smoothed row across an edge: 20, 20, 30, 80, 160, 200, 210, 210. Gradient = right neighbour − left neighbour:

| position | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|
| gradient | 10 | 60 | **130** | 120 | 50 | 10 |

The edge is 4 pixels thick (60, 130, 120, 50 are all large). NMS keeps only the local maximum, **130**, and sets the others to 0: a 1-pixel line.

### Example 10 · Hysteresis (new example)

t1 = 50, t2 = 100. A boundary chain has magnitudes 140, 80, 70, 120 (connected); elsewhere an isolated pixel has 75, and another has 30.
- 140 and 120 are **strong** (> t2): kept.
- 80 and 70 are **weak** (between t1 and t2) and connected to strong pixels: kept.
- 75 is weak but **isolated**: dropped. 30 is below t1: dropped.

## How it is asked

**Pattern 1 · Name the Canny stage** (Mid-sem Q3, 2 marks; S6; MCQs 5, 7, 10, 12). Thin to 1 px → NMS; link weak to strong → hysteresis; remove noise first → Gaussian; magnitude and direction → Sobel. Also "put the four stages in order".

> Mid-sem Q3 [2 marks]: *Which stage of the Canny edge detector thins edges to one pixel wide?* Key: **non-maximum suppression**. Gaussian smoothing removes noise (it makes edges wider, not thinner); the Sobel gradient produces the thick band; hysteresis decides which edge pixels survive, it does not thin them.

**Pattern 2 · Otsu vs adaptive** (Mid-sem Q6, 4 marks; S2; R2; MCQs 2, 9, 15). Otsu needs a bimodal histogram and even light; uneven light → adaptive thresholding.

**Pattern 3 · Which morphology operation** (Mid-sem Q12, 4 marks; S3, S4; MCQs 3, 6, 13). Specks, keep size → opening. Holes → closing. Both → opening then closing. Erosion alone shrinks the object.

**Pattern 4 · Numericals on rows and lists** (P1, P3; MCQs 1, 4, 11). Threshold a row; count kept contours.

**Pattern 5 · Design the classical pipeline** (the lab project; S7; MCQ 8). CLAHE → threshold → opening + closing → contours + area filter → count.

## Exam recipe

**Threshold a row:** for each value, ≥ T → 255, else 0. Watch values just below T.

**Pick a threshold method:** bimodal + even light → Otsu; uneven light → adaptive; known fixed scene → manual T.

**Clean a mask:** specks → opening (erode → dilate); holes → closing (dilate → erode); both → opening, then closing.

**Count objects:** `findContours` → `contourArea` → keep area > minimum → count.

**Canny from memory:** 1 Gaussian smooth (noise) → 2 Sobel gradient (magnitude + direction) → 3 NMS (thin) → 4 hysteresis t1, t2 (link / drop).

**Lab project (count vehicles at night, no deep learning)** [L3 Part 4]:
1. Grayscale + contrast enhancement (CLAHE on L) so headlight blobs stand out.
2. Threshold to a mask: Otsu if bimodal (dark road vs bright lights), adaptive if lighting is uneven.
3. Opening (remove specks and reflections), then closing (fill holes in blobs).
4. `findContours` + `contourArea` filter to drop junk.
5. Count per frame (a pair of headlights ≈ one vehicle), tally over frames for vehicles per minute.

## Traps

- **Erosion vs opening:** erosion removes specks but shrinks the object; the question "keep the object's size" wants **opening**.
- **Opening vs closing order:** opening = erode **then** dilate. Closing = dilate **then** erode.
- **Order for both problems:** opening first, then closing.
- **NMS thins; hysteresis links.** Don't swap them.
- **Canny order:** smooth before gradient. Gradient first reports noise as edges.
- **Weak edges** (between t1 and t2) are kept only if **connected** to a strong edge, not "always" and not "if bright enough".
- **Otsu fails with uneven lighting**, not with "too many pixels" or "values below 255".
- **Area filter uses ">":** 100 itself is not "> 100".
- **T too low** → too much becomes white; **T too high** → the object breaks up (for a bright object).

## Practice

1. Threshold `[90, 150, 120, 30, 200]` at T = 120.

<details><summary>Answer</summary>

90 → 0, 150 → 255, 120 → **255** (equal counts as ≥ T), 30 → 0, 200 → 255. Output `[0, 255, 255, 0, 255]`.

</details>

2. A document is photographed with a shadow across one corner. Otsu loses the text in the shadow. Why, and what fixes it?

<details><summary>Answer</summary>

Otsu picks **one global T** from the whole histogram. In the shadow, the paper and text are both darker, so the text and even the paper fall below T. **Adaptive thresholding** computes a separate local T per region, so the shadowed corner gets its own lower cutoff.

</details>

3. A U-Net mask has speckle in the background and holes inside the object. Which operations, in what order, and why?

<details><summary>Answer</summary>

**Opening** (erode, then dilate) to remove the speckle, **then closing** (dilate, then erode) to fill the holes. Opening first, so the closing's dilation cannot grow the specks or merge them into the object. Each pair cancels its size change, so the object keeps its size.

</details>

4. List the four Canny stages and the failure each fixes.

<details><summary>Answer</summary>

(1) Gaussian smoothing: noise mistaken for edges. (2) Sobel gradient: finds where and how fast intensity changes (magnitude and direction). (3) Non-maximum suppression: thick, blurry edges → 1-pixel lines. (4) Hysteresis with t1, t2: broken or spurious edges; strong kept, weak kept only if connected to strong.

</details>

5. Contour areas are {500, 40, 101, 100, 2000}, filter area > 100. How many objects?

<details><summary>Answer</summary>

Kept: 500, 101, 2000 (100 is not > 100; 40 is dropped). **Count = 3.**

</details>

## One-day revision

- **Thresholding:** ≥ T → 255, else 0 → binary mask. Choosing T is the hard part. T = 128 on (60,130,200,90,140,255,40) → (0,255,255,0,255,255,0). P1 at 120 → (0,255,0,255,0,255). T = 30 → all white.
- **Otsu:** automatic T from a bimodal histogram (each group as tight as possible); humps 50 and 200 → T ≈ 125. Fails under uneven lighting or overlapping brightness → **adaptive** thresholding (local T per region).
- **Structuring element:** small shape (3×3) slid over the mask.
- **Erosion:** white only if all under the element are white → shrinks, kills specks. **Dilation:** white if any is white → grows, fills holes.
- **Opening** = erode → dilate: removes background specks, keeps size. **Closing** = dilate → erode: fills holes, keeps size. Both problems: opening first. P2: opening kills the speck, closing fills the hole, neither alone fixes both.
- **Contour:** outline of one connected white region → count, area, perimeter, bounding box, aspect ratio. Area filter: {950, 1020, 30} > 100 → 2; P3 → 4.
- **Edge / gradient / Sobel:** sharp brightness change; gradient magnitude + direction via Sobel.
- **Canny:** smooth (noise) → gradient → NMS (thin to 1 px) → hysteresis (t1, t2; weak kept only if linked to strong).
- **Code:** `cv2.threshold(..., cv2.THRESH_BINARY + cv2.THRESH_OTSU)`, `cv2.morphologyEx(mask, cv2.MORPH_OPEN, k)`, `cv2.findContours`, `cv2.contourArea`, `cv2.Canny(img, t1, t2)`.
- **Lab project:** CLAHE → threshold → open + close → contours + area filter → count.

## Two-hour revision

- Otsu = automatic T for two humps; uneven light → adaptive.
- Specks + keep size → opening (erode, dilate); holes → closing (dilate, erode); both → opening first.
- Contours + area filter count objects.
- Canny: smooth, gradient, **NMS thins**, **hysteresis links**.

## Thirty-minute revision

- NMS = the 1-pixel thinning stage.
- Otsu fails under strongly uneven lighting → adaptive thresholding.
- Opening removes white specks and keeps size.
- Opening = erode then dilate; closing = dilate then erode.
- Weak edge survives only if connected to a strong edge.
