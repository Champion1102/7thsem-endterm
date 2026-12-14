# 02 · L2 · Colour spaces and contrast

> Sources: Worksheet L2 "Colour Spaces and Contrast: preparing an image so a model can actually see it" (Parts 1–2, DECIDE table, interview scenario, Reflect R1–R7, Self-check S1–S6); L2 worksheet MCQ bank (15 MCQs); Mid-sem Q4, Q11, Q17 (reused in Contest 1); Contest 1 "YOLO misses people at night, no retraining"; revision quizzes "L2 Filtering / Colour spaces" and "L2–L3 Histogram eq / CLAHE".
> Exam weight evidence: three mid-sem MCQs (2 + 4 + 4 marks): which HSV channel to threshold, where to apply CLAHE, and what raising clipLimit does. Contest 1 added the night-time YOLO front end. Two revision quizzes asked five more questions from this worksheet. It is one of the most-asked worksheets.

## Big picture

A model "sees" only numbers, and the same object can give very different numbers when the light changes. This worksheet is about **preparing** an image so a model can see it. First, choose a **colour space** that separates *what colour* from *how bright*: HSV for colour detection that must survive lighting, LAB for brightening without changing colours. Second, fix **contrast**: a histogram shows how much of the 0–255 range an image uses; **histogram equalization** stretches it, and **CLAHE** does it tile by tile with a clip so it works under uneven light without blowing up noise. In the deep-learning weeks this becomes the classical front end that sits in front of a detector [L2 Carry this forward].

> **Analogy:** RGB is like a recipe that writes "how spicy" and "how salty" as one mixed number. You cannot reduce salt without changing the spice. HSV and LAB write them on separate lines.

> **Yaad rakho:** Rang pakadna ho → HSV ka H. Roshni badhani ho → LAB ka L.

## Concepts

### RGB/BGR and why it breaks under lighting changes

**Plain meaning.** In RGB (red, green, blue), **every channel changes when the lighting changes**. Colour ("what colour") and brightness ("how bright") are mixed into the same three numbers [L2 Part 1].

| Pixel | R | G | B | Rule: R > 200 and G < 50 and B < 50 | Matches? |
|---|---|---|---|---|---|
| Bright red ball | 255 | 0 | 0 | 255 > 200 ✓, 0 < 50 ✓, 0 < 50 ✓ | **YES** |
| Same ball in shade | 120 | 0 | 0 | 120 > 200 ✗ | **NO** |

Both are "red" to the eye, but the rule catches one and misses the other. Loosening it to R > 100 just moves the problem to the next shadow: the representation itself is the problem [L2 MCQ 1].

- OpenCV's `cv2.imread` loads images as **BGR** (blue, green, red: R and B swapped).

> **Exam tip:** "RGB entangles colour and brightness. Any task that must survive lighting changes is fighting the representation itself." [L2 Key insight]

### HSV and thresholding hue

**Plain meaning.** HSV splits a pixel into three separate ideas [L2 Part 1]:

- **H, Hue:** *which* colour, an angle around a colour wheel.
- **S, Saturation:** how vivid; 0 is grey.
- **V, Value:** how bright; 0 is black.

When the light changes, **mostly V changes while H stays put**.

| Pixel | H | S | V | Rule: H near 0 (red) | Matches? |
|---|---|---|---|---|---|
| Bright red | 0 | 255 | 255 | H = 0 ✓ | **YES** |
| Shaded red | 0 | 255 | 120 | H = 0 ✓ (V changed, H did not) | **YES** |

(Checked with `cv2.cvtColor`: BGR (0,0,255) → HSV (0,255,255); BGR (0,0,120) → (0,255,120).)

- So **threshold H** for colour detection, and ignore V (or bound it loosely). HSV is the default for colour-based segmentation.
- **OpenCV H runs 0 to 179, not 0 to 360** (the angle is halved to fit one byte). Red ≈ 0, yellow ≈ 30, green ≈ 60, blue ≈ 120 in OpenCV units.
- Code: `cv2.cvtColor(img, cv2.COLOR_BGR2HSV)`.

> **Analogy:** A red shirt in sunlight and in shadow is still "a red shirt". You named its hue, not its brightness. HSV lets the computer do the same.

### LAB and enhancing L

**Plain meaning.** LAB (the CIE L\*a\*b\* colour space) splits a pixel into [L2 Part 1]:

- **L, Lightness:** all the brightness.
- **a:** the green ↔ red axis.
- **b:** the blue ↔ yellow axis.

Key property: **L holds all the brightness; a and b hold all the colour.** Change only L and the brightness changes while the colour stays exactly the same.

- LAB is **perceptually uniform**: equal numeric steps look like equal changes to the eye, so distances in LAB match how different colours look.
- To brighten a dim photo with no colour shift: **BGR → LAB, enhance L only, LAB → BGR**. a and b are never touched, so no colour cast appears.
- Brightening R, G, B directly changes all three; unless they change in exact proportion, the colour ratio shifts and a tint appears [L2 R3].
- Code: `cv2.cvtColor(img, cv2.COLOR_BGR2LAB)`.

> **Exam tip:** "Contrast enhancement is done on L, not on R, G, B." (Mid-sem Q11.)

### Histograms and global histogram equalization

**Histogram.** A **histogram** counts how many pixels have each intensity from 0 to 255 [L2 Part 2].

- A well-lit, sharp image spreads across the whole 0–255 range.
- A **low-contrast** image bunches its pixels into a narrow band: a tall, narrow cluster with both ends empty. No true black, no true white, so it looks flat grey.

Worked 4×4 low-contrast patch [L2 Part 2]:

```text
110 120 105 115
100 130 110 120
115 105 125 100
120 110 115 130
```

Range **100 to 130 only**. Below 100: 0 pixels. Above 130: 0 pixels → flat grey.

**Contrast** = how much of the 0–255 range the image actually uses. Narrow histogram = low contrast.

**Histogram equalization.** Remap each intensity so the histogram spreads across the full range: the darkest pixels go toward 0, the brightest toward 255, and the ones in between are spaced by the **cumulative pixel count** (the CDF, cumulative distribution function) [L2 Part 2].

- It works **globally**: one mapping for the whole image.
- Code: `cv2.equalizeHist(gray)`, single-channel (grayscale) only.

**Its failure.** One global mapping mishandles **uneven lighting**: it over-brightens shadows, blows out highlights and **amplifies noise**, because it treats a dark corner and a bright sky with the same single rule. With half bright sky and half dark ground, the many sky pixels dominate the cumulative count, and the few dark pixels are stretched so hard that sensor noise becomes visible grain [L2 R5, S4].

> **Analogy:** Equalization is like a teacher who rescales marks so the lowest becomes 0 and the highest 100. Fair for one class; unfair if two very different classes are rescaled with one rule.

### CLAHE: clipLimit and tileGridSize

**CLAHE = Contrast Limited Adaptive Histogram Equalization.** Two ideas together [L2 Part 2]:

1. **Adaptive (local):** split the image into small **tiles** and equalize each tile on its own. A dark corner is enhanced from its own pixel range, not from the bright sky. → fixes global **over-brightening** under uneven light.
2. **Contrast limited:** before equalizing a tile, **clip the histogram peaks at clipLimit** (and spread the clipped excess across the other bins). Noise shows up as tall spikes; clipping them stops the noise being amplified. → fixes **noise amplification**.

The knobs:

| Knob | Raise it / make it smaller | Effect |
|---|---|---|
| **clipLimit** | higher (e.g. 2 → 8) | taller peaks allowed → **more contrast, more noise** |
| **tileGridSize** | smaller tiles, e.g. (4,4) instead of (8,8)… | **more local** enhancement (each tile uses fewer pixels) |

(The worksheet's wording for tileGridSize is "smaller tiles = more local". Note: in OpenCV `tileGridSize=(8,8)` is the *number* of tiles across and down; the worksheet MCQ treats (4,4) as "smaller tiles". Answer with the worksheet's rule.)

**The standard pipeline** for low-light or medical images [L2 Part 2]:

```text
1. BGR → LAB                      cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
2. split into L, a, b             L, a, b = cv2.split(lab)
3. clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8))
4. L2 = clahe.apply(L)
5. merge L2, a, b → LAB → BGR    cv2.cvtColor(cv2.merge([L2, a, b]), cv2.COLOR_LAB2BGR)
```

Result: dark regions gain contrast locally; colour channels unchanged. A grayscale image needs no LAB step: apply CLAHE to it directly [L2 MCQ 15].

> **Yaad rakho:** CLAHE = tukdon mein equalize + peaks ko clip. Aur hamesha L par.

**The DECIDE table** [L2 Part 4]:

| Problem | Reach for | Because |
|---|---|---|
| Colour detection that must survive lighting changes | **HSV**, threshold H | Colour identity lives in H; lighting changes V, which you ignore |
| Brighten or boost contrast with no colour shift | **LAB**, enhance L | Brightness is isolated in L; a and b untouched |
| Low contrast, even lighting throughout | **Global equalization** | One mapping is enough when lighting is uniform |
| Low light, uneven lighting, or medical images | **CLAHE on L** | Local + clipped: no over-brightening, no noise blow-up, colour safe |

## Worked examples

### Example 1 · Why the RGB rule fails [L2 Part 1]

Rule "R > 200 and G < 50 and B < 50".
- Bright red (255, 0, 0): 255 > 200 ✓, 0 < 50 ✓, 0 < 50 ✓ → **match**.
- Shaded red (120, 0, 0): 120 > 200 ✗ → **no match**, though it is the same red ball.
- In HSV both have H = 0, so "H near 0" matches both; only V changed (255 → 120).

### Example 2 · Reading a histogram [L2 Part 2]

For the 4×4 patch: count each value.

| Value | 100 | 105 | 110 | 115 | 120 | 125 | 130 |
|---|---|---|---|---|---|---|---|
| Count | 2 | 2 | 3 | 3 | 3 | 1 | 2 |

16 pixels, all within 100–130: a narrow histogram → low contrast, flat grey.

### Example 3 · Equalizing the 4×4 patch (new example, standard formula)

The worksheet describes the mapping in words ("100 toward 0, 130 toward 255, in between by cumulative count"). Here are the numbers with the standard formula, the one `cv2.equalizeHist` uses:

```text
new value = round( (CDF(v) − CDF_min) ÷ (N − CDF_min) × 255 )
```

- CDF(v) = how many pixels are ≤ v; N = 16 pixels; CDF_min = 2 (the count at the darkest value).

| v | 100 | 105 | 110 | 115 | 120 | 125 | 130 |
|---|---|---|---|---|---|---|---|
| CDF | 2 | 4 | 7 | 10 | 13 | 14 | 16 |
| (CDF − 2) ÷ 14 × 255 | 0 | 36.4 | 91.1 | 145.7 | 200.4 | 218.6 | 255 |
| new value | **0** | **36** | **91** | **146** | **200** | **219** | **255** |

The band 100–130 (30 levels wide) now fills 0–255. Checked with `cv2.equalizeHist`. Exam answers need only the words: "darkest → near 0, brightest → near 255, stretched by the CDF".

### Example 4 · Foggy photo, 140–180 [L2 R4; revision quiz]

All pixels between 140 and 180 → the dark end (0–139) and bright end (181–255) are empty → washed-out, flat light grey. Global equalization stretches it: 140 → near 0, 180 → near 255, via the CDF.

### Example 5 · Night-time YOLO front end [L2 Part 4 scenario; Contest 1]

A YOLO (You Only Look Once) detector misses people in a dark, foggy CCTV (closed-circuit television) feed, and you cannot retrain.
1. **BGR → LAB**, so all brightness is in L and you can boost contrast without shifting colours.
2. **CLAHE on L only** (`clipLimit=2.0, tileGridSize=(8,8)`): tiles brighten dark regions from their own range; the clip stops fog and noise spikes being amplified.
3. **Merge** enhanced L with the untouched a, b; **LAB → BGR**.
4. **Feed** the result to the unchanged YOLO detector.

## How it is asked

**Pattern 1 · Which channel for colour under changing light?** (Mid-sem Q4, 2 marks; R2; revision quiz "green traffic light at dawn and midday"; worksheet MCQs 2, 9, 14.) Answer: **HSV, threshold H**, ignore V. Distractors: V ("lights are bright"), S, the a channel of LAB, the G channel of BGR.

> Mid-sem Q4 [2 marks]: *You want to detect a red object under changing light using HSV. Which channel do you threshold?* Key: **H (Hue)**. S is vividness and also drops in some shadows; V is the very thing lighting changes; thresholding all three in RGB is the problem we started with.

**Pattern 2 · Where to apply CLAHE without colour shift** (Mid-sem Q11, 4 marks; revision quiz "fundus image, no colour cast"; MCQ 6, 15). Answer: **on L after BGR → LAB**. Wrong: on each of R, G, B (shifts colours); on V of HSV (not the worksheet's pipeline); global equalization.

**Pattern 3 · Knobs** (Mid-sem Q17, 4 marks; revision quiz "clipLimit 2 → 8"; MCQs 8, 13). Higher clipLimit → taller peaks allowed → **more contrast, more noise amplification**. Smaller tiles → more local.

**Pattern 4 · Design a front end** (Contest 1; the worksheet's interview scenario; S6; MCQ 7). BGR → LAB → CLAHE(L) → merge → BGR → detector, no retraining.

**Pattern 5 · Histogram reading and equalization** (revision quiz "140–180"; R4, R5, S3, S4; MCQs 3, 4, 10). Narrow = low contrast; equalization stretches to 0–255 via the CDF; global equalization fails under uneven lighting.

**Pattern 6 · Definitions** (MCQs 11, 12): OpenCV H is 0–179; perceptually uniform means equal numeric steps look equally different.

## Exam recipe

**Colour detection under lighting changes**
1. `cv2.cvtColor(img, cv2.COLOR_BGR2HSV)`.
2. Threshold H around the colour (OpenCV 0–179 scale).
3. Ignore V (or bound it loosely); keep S above a minimum so greys are excluded.

**Brighten / boost contrast without colour shift**
1. BGR → LAB. 2. Split L, a, b. 3. CLAHE on L (clipLimit 2.0, tiles 8×8). 4. Merge, LAB → BGR.

**Pick an enhancement**
1. Even lighting, just low contrast → global equalization.
2. Uneven lighting, low light, medical → CLAHE on L.

**Explain CLAHE (written answer)**
1. Definition (full form). 2. Idea 1: tiles → solves global over-brightening. 3. Idea 2: clip at clipLimit → solves noise amplification. 4. Applied on L. 5. Knobs and trade-off.

## Traps

- **Thresholding V for colour:** V is exactly what lighting changes. Threshold **H**.
- **OpenCV hue is 0–179**, not 0–360. A "red < 20°" rule is H < 10 in OpenCV.
- **OpenCV loads BGR**, not RGB. Use `COLOR_BGR2HSV`, not `COLOR_RGB2HSV`.
- **CLAHE on R, G, B separately** shifts colours. Apply it on L.
- **Adding the same number to R, G, B** is not colour-safe "brightening" in the worksheet's sense; enhance L.
- **Raising clipLimit** gives more contrast **and** more noise. It is not "safer".
- **Global equalization under uneven light** over-brightens shadows, blows out highlights and amplifies noise.
- **`cv2.equalizeHist` takes one channel only.**
- **Narrow histogram = low contrast**, not "overexposed".

## Practice

1. A detector must find yellow labels under flickering fluorescent lights. Which colour space and channel? Why?

<details><summary>Answer</summary>

**HSV, threshold H** around yellow (≈ 30 on OpenCV's 0–179 scale). The flicker changes brightness, which lands in V; the hue of yellow stays the same, so an H rule is stable.

</details>

2. A dark retinal fundus image must be brightened with no colour cast. Write the pipeline.

<details><summary>Answer</summary>

BGR → LAB; split L, a, b; `clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8))`; `L2 = clahe.apply(L)`; merge L2, a, b; LAB → BGR. Only L changes, so colour (a, b) is untouched.

</details>

3. A photo is half bright sky, half dark ground. Why does global equalization make the ground grainy, and what fixes it?

<details><summary>Answer</summary>

One mapping is built from the whole image's cumulative count, dominated by the many sky pixels. The few dark ground pixels are stretched over a wide output range, so small noise differences become visible grain. **CLAHE** fixes it: each tile is equalized from its own range, and the clip limit caps noise amplification.

</details>

4. What does raising clipLimit from 2 to 8 do?

<details><summary>Answer</summary>

Taller histogram peaks are allowed through before equalizing, so each tile gets **more contrast**, but tall peaks are often noise, so **noise is amplified more**. Lower clipLimit is milder and safer.

</details>

5. A 4×4 patch has values only in 100–130. Describe its histogram and what equalization does to 100 and 130.

<details><summary>Answer</summary>

A narrow cluster between 100 and 130, empty at both ends: low contrast, flat grey. Equalization maps 100 → 0 and 130 → 255 and spreads the values in between by their cumulative count (with the standard formula: 105 → 36, 110 → 91, 115 → 146, 120 → 200, 125 → 219).

</details>

## One-day revision

- **RGB problem:** colour and brightness mixed; a shadow lowers all three channels. Bright red (255,0,0) matches "R > 200"; shaded (120,0,0) does not. OpenCV loads **BGR**.
- **HSV:** H = which colour (angle; OpenCV 0–179), S = how vivid, V = how bright. Lighting changes V; H stays. Bright red H0 S255 V255, shaded H0 S255 V120. → threshold H.
- **LAB:** L = all brightness; a = green↔red; b = blue↔yellow. Enhance L only → no colour shift. Perceptually uniform.
- **Histogram:** count per intensity 0–255. Narrow = low contrast (4×4 patch 100–130; fog 140–180).
- **Global equalization:** stretch to 0–255 via the CDF; one mapping; fails under uneven light (over-brightens shadows, blows highlights, amplifies noise). `cv2.equalizeHist(gray)`.
- **CLAHE:** tiles (local → no global over-brightening) + clip at clipLimit (→ no noise blow-up); on L. clipLimit ↑ → more contrast, more noise. Smaller tiles → more local.
- **Pipeline:** BGR → LAB → CLAHE(L) → merge → BGR → detector (no retraining).
- **DECIDE:** colour under lighting → HSV H; brighten without colour shift → LAB L; even light → global HE; low/uneven light or medical → CLAHE on L.

## Two-hour revision

- Colour under changing light → **HSV, threshold H**.
- Brighten without colour cast → **LAB, enhance L**.
- Narrow histogram → low contrast; equalization stretches via CDF; global fails under uneven light.
- CLAHE = local tiles + clip; on L; clipLimit ↑ = more contrast + more noise.
- Night YOLO, no retraining → BGR → LAB → CLAHE(L) → BGR → YOLO.

## Thirty-minute revision

- HSV: threshold **H**; OpenCV H is 0–179.
- CLAHE goes on **L** after BGR → LAB.
- clipLimit up → more contrast, more noise.
- Tiles fix uneven light; clip fixes noise.
- Global equalization: one mapping, fails with uneven light.
