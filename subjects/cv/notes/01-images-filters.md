# 01 · L1 · Images as numbers and filters

> Sources: Worksheet L1 "Images as Numbers, and the three filters that clean them" (Parts 1–2, DECIDE table, Practice P1–P3, Reflect R1–R3, Self-check S1–S5); L1 worksheet MCQ bank (15 MCQs); Mid-sem Q1, Q5, Q7 (all three reused word for word in Contest 1); revision quiz "L1 Classical / Filters" (2 questions) and the bilateral sigmaColor question from the L2 revision quiz.
> Exam weight evidence: three mid-sem MCQs (2 + 2 + 4 marks) came from this one worksheet: salt-and-pepper → median, the shape of `cv2.imread` output, and what the bilateral filter weighs. The revision quiz asked the Gaussian numerical (640 / 16 = 40) and the median of a patch with a spike. Expect one numerical (convolution, Gaussian or median on a 3×3 patch) and one "which filter for this noise" scenario.

## Big picture

A computer cannot see. It can only do arithmetic on numbers, so every picture is stored as a **grid of numbers**, one number per tiny square (pixel) for grey images and three numbers per pixel for colour. Once a picture is numbers, "cleaning" it means recomputing each pixel from its neighbours. Three filters do this in three different ways: the **Gaussian** takes a centre-heavy weighted average, the **median** sorts the neighbours and keeps the middle, and the **bilateral** averages only neighbours that are close *and* similar in brightness. The exam asks you to compute these by hand on a 3×3 patch and to pick the right one for a given kind of noise. Everything here comes back later: a CNN (convolutional neural network) filter is exactly the same sliding weighted sum, with learned weights [L1 "Carry this forward"].

> **Analogy:** A filter is like asking your neighbours when you are unsure of something. If one friend says something wildly different from everyone else, you trust the group, not the odd one out.

> **Yaad rakho:** Image = numbers ka grid. Filter = padosiyon se poochho.

## Concepts

### Images as arrays: grayscale H×W, colour H×W×3

**Plain meaning.** A picture is cut into tiny squares called **pixels**. In a grey (grayscale) picture each pixel holds one number, its brightness or **intensity**: **0 = black, 255 = white**, values in between are greys [L1 Part 1].

Why 0 to 255? One pixel is stored in **one byte** = 8 bits = 2⁸ = **256 levels**. That is fine enough that the eye sees no steps, and small enough to be cheap [L1 Part 1].

```text
0    0    255
0    255  255      a bright triangle on a dark background:
255  255  255      the diagonal of 255s is the edge
```

Position matters, so the numbers live in a **grid (matrix), not a list**.

**Colour.** A colour pixel needs three numbers: how much **R**ed, **G**reen and **B**lue (RGB). A colour image is three grids stacked, one per **channel**. Three because the human eye has three kinds of colour sensors [L1 Part 1].

```text
(255, 0, 0) red     (0, 255, 0) green
(0, 0, 255) blue    (255, 255, 0) yellow = red + green, no blue
```

**Shape (the exam word).**

| Image | NumPy / OpenCV shape | Example |
|---|---|---|
| Grayscale | H × W | 480 tall, 640 wide → `(480, 640)` |
| Colour | H × W × 3 | 1920 × 1080 photo → `(1080, 1920, 3)` |
| PyTorch tensor | 3 × H × W (channels first) | `(3, 1080, 1920)` |

- **Height comes first**, then width, then channels. A "1920×1080" photo is 1920 wide and 1080 tall, so `img.shape == (1080, 1920, 3)` [L1 Part 1].
- Number of values = H × W × 3. For 1920 × 1080: 2,073,600 pixels × 3 = **6,220,800** numbers [L1 R2].
- OpenCV (Open Source Computer Vision Library) loads colour in **BGR** order (blue, green, red), but the shape is the same.
- `img[0, 0]` reads the top-left pixel.

> **Exam tip:** Mid-sem Q5 gave a 1280×720 image read by `cv2.imread` and asked the shape: **(720, 1280, 3)**, holding 720 × 1280 × 3 = **2,764,800** values.

### Convolution and kernels

**Plain meaning.** Lay a small grid of weights over a pixel and its eight neighbours, multiply each pixel by the weight on top of it, add the nine products, and write the sum into the centre. Slide one pixel over and repeat across the whole image, so every pixel gets the same treatment [L1 Part 2].

- The small grid of weights is the **kernel** (also called a filter or mask).
- The whole slide-multiply-add process is **convolution**.
- At the image border the kernel hangs off the edge, so we add extra border values (often zeros) called **padding** so the kernel always has neighbours.

```text
new centre = Σ (pixel_i × weight_i)   over the 3×3 window
```

**Why filtering works.** In a real image a pixel is almost always similar to the ones touching it. A value that disagrees with all its neighbours is probably **noise** (a wrong, random value, usually from the camera sensor), not detail [L1 Part 2].

```text
clean patch          noisy patch
50 52 51             50 52  51
49 50 50             49 240 50     ← 240 disagrees with everything:
51 49 52             51 49  52       the signature of noise
```

**Box (averaging) kernel.** All nine weights are 1/9, so the result is the plain mean.

> **Analogy:** A stencil with numbers printed on it. You slide it across the page; at each stop you multiply, add, and write one answer.

> **Exam tip:** "Convolution = a sliding weighted sum." The worksheet says a CNN filter is exactly this, but with weights learned from data [L1 Carry this forward].

### Gaussian blur

**Plain meaning.** A kernel that gives the **centre the most weight** and less to farther neighbours, falling off in a bell shape [L1 Part 2].

```text
         1 2 1
1/16  ×  2 4 2      weights add up to 16, so divide by 16
         1 2 1
```

- Averaging cancels random noise, and centre-weighting keeps the result natural instead of blocky.
- **Catch: it blurs edges**, because it averages across a boundary, mixing dark and bright into grey.
- Code: `cv2.GaussianBlur(img, (3,3), 0)`.

> **Exam tip:** Gaussian = centre-heavy weighted average. It smooths noise but softens edges, the exact problem the bilateral filter fixes.

### Median filter and salt-and-pepper noise

**Plain meaning.** Take the nine neighbourhood values, **sort them, keep the middle one** (the 5th of 9) [L1 Part 2].

- **Salt-and-pepper noise** (also called impulse noise): random pixels that are pure white (255, "salt") or pure black (0, "pepper").
- An extreme value sits at the far end of the sorted list and **never reaches the middle**, so it is ignored. An average is dragged toward it.
- A Gaussian smears salt-and-pepper dots into grey blobs.
- **The median is not a convolution**: no weights, no multiplication, just sorting (ranking) [L1 S5].
- Code: `cv2.medianBlur(img, 3)`.

> **Analogy:** Nine friends guess your height; one jokes "10 feet". Line the guesses up and take the middle one: the joke is at the end of the line and changes nothing. The average would be ruined by it.

> **Yaad rakho:** Median = sort karo, beech wala lo. Outlier kabhi beech mein nahi aata.

### Bilateral filter and edge preservation

**Plain meaning.** Like a Gaussian, but a neighbour gets a real vote only if it is **both close in position AND similar in brightness**. Two checks instead of one [L1 Part 2].

```text
30 30 | 200 200       a pixel on the dark side (30):
30 30 | 200 200       its bright neighbours (200) are far away in brightness,
                      so they get almost zero weight; 30 averages only with 30s.
```

- Pixels on opposite sides of an edge never blend, so **the edge stays crisp** while flat regions are smoothed.
- **Price: slower.** The weights depend on the pixel values, so a new set of weights must be computed at every pixel instead of reusing one fixed kernel [L1 R3].
- Code: `cv2.bilateralFilter(img, 9, 75, 75)`: 9 is the neighbourhood diameter, then **sigmaColor** (how different in brightness a neighbour may be and still count) and **sigmaSpace** (how far away it may be).
- If sigmaColor is tiny (say 5), almost no neighbour is "similar enough", so the filter **barely denoises** [L1 worksheet MCQ 9; L2 revision quiz].

> **Exam tip:** Mid-sem Q7's answer: "a neighbour gets high weight only if it is near in position AND similar in brightness". Not "near OR similar", and not "brightness only".

### Choosing a filter for the noise

The worksheet's DECIDE table [L1 Part 4]:

| Situation | Use | Because |
|---|---|---|
| General smoothing, edges not critical | **Gaussian** | Fast, simple centre-weighted average |
| Random black / white dots (salt and pepper) | **Median** | Ranking ignores the extreme dots |
| Remove noise but keep edges sharp | **Bilateral** | Brightness check protects edges |

**Two kinds of noise at once** (random grain + salt spikes): **median first** to remove the spikes, then Gaussian or bilateral for the grain. Gaussian first would smear each spike into a grey blob the median can no longer remove cleanly [L1 worksheet MCQ 5].

**The worksheet's scenario.** A night CCTV (closed-circuit television) frame has sensor speckle, and the next step is edge detection. → **Bilateral**: the speckle is random noise spread over the frame (not pure black/white dots), and the edges must survive for the next step. A Gaussian would soften the very edges you want to detect. (If the specks were pure black/white dots, median.) [L1 Part 4]

## Worked examples

### Example 1 · Box (averaging) kernel [L1 Part 2]

Patch `[10 20 30 / 40 50 60 / 70 80 90]`, kernel all 1/9.

1. **Formula:** new centre = (sum of the nine pixels) ÷ 9. Each pixel × 1/9, then add, is the same thing.
2. **Sum:** 10 + 20 + 30 + 40 + 50 + 60 + 70 + 80 + 90 = **450**.
3. **Divide:** 450 ÷ 9 = **50**.
4. **Why:** a flat kernel trusts every neighbour equally.
5. **Common slip:** writing 450 (forgetting to divide by 9).

### Example 2 · Practice P1 [L1 P1]

Patch `[12 18 24 / 30 36 42 / 48 54 60]`, 1/9 kernel.

- Sum = 12 + 18 + 24 + 30 + 36 + 42 + 48 + 54 + 60 = **324**.
- 324 ÷ 9 = **36**.

### Example 3 · Gaussian on a bright centre [L1 Part 2]

Kernel `[1 2 1 / 2 4 2 / 1 2 1] ÷ 16`, patch `[10 10 10 / 10 90 10 / 10 10 10]`.

1. **Group by weight.** There are 4 corners (weight 1), 4 edge-neighbours (weight 2: up, down, left, right) and 1 centre (weight 4).
2. **Corners:** 1 × 10 × 4 = **40**.
3. **Edges:** 2 × 10 × 4 = **80**.
4. **Centre:** 4 × 90 = **360**.
5. **Total:** 40 + 80 + 360 = **480**; ÷ 16 = **30**.
6. **Compare:** the flat 1/9 average is (90 + 8 × 10) ÷ 9 = 170 ÷ 9 = **18.9**. The Gaussian (30) stays closer to the centre value, because the centre carries 4/16 = 25% of the weight instead of 1/9 ≈ 11%.
7. **Common slip:** dividing by 9 instead of 16 (the weights add to 16).

### Example 4 · Practice P2 (also the revision-quiz question) [L1 P2]

Same kernel, patch: border pixels all 20, centre 100.

- Corners 1 × 20 × 4 = **80**; edges 2 × 20 × 4 = **160**; centre 4 × 100 = **400**.
- Total 80 + 160 + 400 = **640**; 640 ÷ 16 = **40**.
- OpenCV agrees: `cv2.GaussianBlur` with a 3×3 kernel and sigma 0 uses exactly these weights (checked: centre = 40).

### Example 5 · Median with a salt pixel [L1 Part 2]

Patch `[48 52 50 / 51 255 49 / 50 47 53]`.

1. **List all nine:** 48, 52, 50, 51, 255, 49, 50, 47, 53.
2. **Sort:** 47, 48, 49, 50, **50**, 51, 52, 53, 255.
3. **Middle = 5th value = 50.** The 255 is last and never reaches the middle.
4. **Compare with the mean:** sum 655 ÷ 9 = **72.8**, dragged toward the spike.
5. **Common slip:** taking the 4th or 6th value, or forgetting to include the centre pixel itself in the list.

### Example 6 · Practice P3, a pepper pixel [L1 P3]

Patch `[60 62 61 / 59 0 63 / 58 64 60]`.

- Sorted: 0, 58, 59, 60, **60**, 61, 62, 63, 64 → **median = 60**. The 0 goes first and is ignored.

### Example 7 · The 240 spike (revision quiz) [L1 Part 2]

Patch `[50 52 51 / 49 240 50 / 51 49 52]`.

- Sorted: 49, 49, 50, 50, **51**, 51, 52, 52, 240 → median **51**, i.e. "about 50" (the quiz's answer).
- Mean = 644 ÷ 9 = 71.6. Gaussian = 1564 ÷ 16 = 97.75. Both are pulled toward 240; the median is not.

### Example 8 · Counting values [L1 R2; Mid-sem Q5]

- 1920 × 1080 colour: H = 1080, W = 1920 → shape (1080, 1920, 3); 1080 × 1920 × 3 = **6,220,800**.
- 1280 × 720 colour: shape (720, 1280, 3); 720 × 1280 × 3 = **2,764,800**.

## How it is asked

**Pattern 1 · Which filter for this noise?** (Mid-sem Q1, 2 marks; Self-check S2–S4; worksheet MCQs 5, 8, 10.) Read the noise type, then use the DECIDE table: pure black/white dots → median; grain everywhere and edges not critical → Gaussian; noise + edges must stay → bilateral. Other forms: "dead pixels as white dots", "scanned document with black and white specks", "fundus image with a sharp optic-disc boundary", "two noise types: which first?".

> Mid-sem Q1 [2 marks]: *An image is corrupted by salt-and-pepper noise. Which filter should you apply first?* Key: **median 3×3**. Mean and Gaussian are wrong because they average the 0/255 dots into grey blobs; bilateral is wrong because a 255 among 50s is "different in brightness", so it is treated like an edge and kept.

**Pattern 2 · Shape of an image array** (Mid-sem Q5, 2 marks; worksheet MCQs 1, 11). Height first. Grayscale has no third axis. Channels-first (3, H, W) is PyTorch, not OpenCV.

**Pattern 3 · What the bilateral filter weighs** (Mid-sem Q7, 4 marks; worksheet MCQ 9; L2 revision quiz). "Near in position AND similar in brightness." Follow-ups: why it is slower; what a tiny sigmaColor does (barely denoises).

**Pattern 4 · Numericals on a 3×3 patch** (revision quiz; worksheet MCQs 2, 3, 6, 7, 14). Box: sum ÷ 9. Gaussian: corners × 1 + edges × 2 + centre × 4, ÷ 16. Median: sort, 5th value.

**Pattern 5 · Theory one-liners** (Self-check S1, S5; Reflect R1, R3). Why an average blurs an edge; median vs Gaussian machinery; why a computer needs numbers; why bilateral is slower.

## Exam recipe

**Box / any kernel on a 3×3 patch**
1. Write the kernel next to the patch.
2. Multiply cell by cell; add the nine products.
3. Divide by the kernel's total (9 for box, 16 for the Gaussian).

**Gaussian 1-2-1 shortcut**
1. Corners sum × 1, edge-neighbours sum × 2, centre × 4.
2. Add; ÷ 16.

**Median**
1. List all nine values (include the centre).
2. Sort ascending.
3. Take the 5th.

**Pick a filter**
1. Name the noise: impulse (pure 0/255 dots) or random grain.
2. Do edges matter for the next step?
3. Impulse → median. Grain, edges don't matter → Gaussian. Edges matter → bilateral. Both noises → median first.

## Traps

- **Shape order:** (H, W, 3), height first. "1280×720" means width 1280, so the shape is (720, 1280, 3). (3, H, W) is PyTorch.
- **Grayscale has no channel axis:** (480, 640), not (480, 640, 1) or (480, 640, 3).
- **0 is black**, 255 is white.
- **Gaussian divides by 16**, not 9.
- **Median is not a convolution**: no weights, no multiplication. Don't call it "a kernel that sums to 9".
- **Bilateral uses AND**, not OR: near in position and similar in brightness.
- **Bilateral is not for salt-and-pepper:** a spike looks like a strong edge, so the bilateral keeps it.
- **Gaussian before median** smears spikes; with mixed noise do the median first.
- **Tiny sigmaColor** does not make a bilateral "more precise"; it barely smooths at all.

## Practice

1. A 3×3 patch is `[30 30 30 / 30 150 30 / 30 30 30]`. Find the new centre with (a) the 1/9 box kernel, (b) the Gaussian 1-2-1 kernel ÷ 16, (c) the median.

<details><summary>Answer</summary>

(a) Sum = 8 × 30 + 150 = 390; 390 ÷ 9 = **43.3**.
(b) Corners 1 × 30 × 4 = 120; edges 2 × 30 × 4 = 240; centre 4 × 150 = 600; total 960 ÷ 16 = **60**.
(c) Sorted: 30, 30, 30, 30, **30**, 30, 30, 30, 150 → **30**. The median removes the bright spike completely.

</details>

2. A 640 × 480 colour image is read with `cv2.imread`. Give its shape and its number of values.

<details><summary>Answer</summary>

640 wide, 480 tall → shape **(480, 640, 3)**; 480 × 640 × 3 = **921,600** values.

</details>

3. A scanned page has random black and white specks. A student applies a Gaussian blur. Explain what goes wrong and what to use instead.

<details><summary>Answer</summary>

The specks are salt-and-pepper (impulse) noise. A Gaussian averages each 0 or 255 into its neighbours, so the dots become grey blobs instead of disappearing. Use a **median filter**: after sorting, the 0 or 255 sits at an end of the list and never becomes the middle value, so it vanishes.

</details>

4. In one sentence each: why is the bilateral filter slower than a Gaussian, and why does it keep edges?

<details><summary>Answer</summary>

It is slower because its weights depend on pixel brightness, so new weights must be computed at every pixel instead of reusing one fixed kernel. It keeps edges because a neighbour only counts if it is close **and** similar in brightness, so pixels across an edge get almost zero weight and never blend.

</details>

5. A night CCTV frame has sensor speckle, and the next step is edge detection. Which filter, and why?

<details><summary>Answer</summary>

**Bilateral.** The speckle is random noise spread across the frame, so it needs smoothing, but the edges must survive for edge detection. A Gaussian would soften them; the bilateral's brightness check stops pixels on opposite sides of an edge from blending. (Pure black/white dots would call for a median instead.) [L1 Part 4]

</details>

## One-day revision

- **Pixel:** smallest square of an image. **Intensity:** its brightness, 0 (black) to 255 (white); 256 levels because one byte = 8 bits.
- **Shapes:** grayscale H × W; colour H × W × 3; PyTorch 3 × H × W. Height first. 1920×1080 colour = (1080, 1920, 3) = 6,220,800 values; 1280×720 = (720, 1280, 3) = 2,764,800.
- **Channel:** one colour grid (R, G, B). OpenCV loads BGR.
- **Noise:** pixels holding a wrong, random value. A filter recomputes each pixel from its neighbours.
- **Kernel:** a small grid of weights. **Convolution:** slide it, multiply, add, write to the centre. **Padding:** border values so the kernel always has neighbours.
- **Box 1/9:** `[10..90]` → 450 ÷ 9 = 50; P1 → 324 ÷ 9 = 36.
- **Gaussian 1-2-1 ÷ 16:** centre-heavy; smooths but blurs edges. Centre 90, others 10 → 480 ÷ 16 = 30 (flat 18.9). Border 20, centre 100 → 640 ÷ 16 = 40.
- **Median:** sort, take the 5th. 255 among ~50s → 50 (mean 72.8). P3 → 60. Best for salt-and-pepper. Not a convolution.
- **Bilateral:** weight only if near AND similar in brightness; keeps edges; slower. Tiny sigmaColor → barely denoises.
- **DECIDE:** grain + edges don't matter → Gaussian; black/white dots → median; keep edges → bilateral; both noises → median first.
- **Code:** `cv2.filter2D(img, -1, kernel)`, `cv2.GaussianBlur(img, (3,3), 0)`, `cv2.medianBlur(img, 3)`, `cv2.bilateralFilter(img, 9, 75, 75)`.

## Two-hour revision

- Shape = (H, W, 3), height first; values = H × W × 3.
- Convolution = sliding weighted sum. Box ÷ 9, Gaussian 1-2-1 ÷ 16 (corners × 1, edges × 2, centre × 4).
- Median: sort nine, take the 5th; kills salt-and-pepper; not a convolution.
- Bilateral: near AND similar; keeps edges; slower.
- Trap: Gaussian on salt-and-pepper makes grey blobs; bilateral keeps spikes.

## Thirty-minute revision

- `(720, 1280, 3)` for a 1280×720 image; 2,764,800 values.
- Gaussian 640 ÷ 16 = 40; 480 ÷ 16 = 30.
- Median of a patch with a spike ≈ its neighbours (50); the mean is dragged up (72.8).
- Salt-and-pepper → median. Keep edges → bilateral. General grain → Gaussian.
- Bilateral weight: near in position AND similar in brightness.
