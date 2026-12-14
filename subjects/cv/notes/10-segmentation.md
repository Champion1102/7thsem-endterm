# 10 · L10 · Labelling every pixel

> Sources: Worksheet L10 (Labelling Every Pixel: semantic, instance and panoptic segmentation, U-Net, Mask R-CNN, Dice), L12 checkpoint Q19, Q27–Q30, L10 worksheet MCQs.
> Exam weight evidence: Contest 1 asked three questions from this block (touching cells → instance segmentation; why RoIAlign; U-Net skip vs ResNet skip). Mid-sem Q9 (Dice from IoU, 4 marks) belongs to the metrics block but the same formula is taught here with masks. Expect one scenario MCQ on the type of segmentation, one on U-Net or RoIAlign, and a Dice/IoU numerical.

## Big picture

A classifier answers "what is in the image?" with a few numbers. Segmentation answers "which pixels belong to what?" by giving a class score at **every pixel**. That is harder, because a normal CNN (convolutional neural network) pools away the "where" information on purpose, and a segmenter must keep it all the way to the output. This block teaches the three kinds of segmentation, the two workhorse models (U-Net for semantic, Mask R-CNN for instance), the trick that makes masks line up (RoIAlign), and how to score a mask (Dice and IoU, never pixel accuracy).

> **Analogy:** a classifier is a doctor saying "there is a tumour". A segmenter is the surgeon's map, colouring exactly which pixels to cut.

> **Yaad rakho:** classify = ek label poori image ko; segment = har pixel ko label.

## Concepts

### Semantic, instance and panoptic segmentation

**Plain meaning.** Segmentation = "classify every pixel". For a 256 × 256 image and 4 classes, a classifier outputs **4 numbers**, but a segmenter outputs a **256 × 256 × 4** map: 4 class scores at each of the 65,536 pixels. You read the highest-scoring class at each pixel [L10 Part 1].

There are three kinds. They differ in one question: do you care about classes, individual objects, or both?

| Kind | What each pixel gets | Two touching cells | Background ("stuff") |
|---|---|---|---|
| **Semantic** | a class | merge into **one blob** | labelled |
| **Instance** | an object ID (only for "things") | **two separate masks** | ignored |
| **Panoptic** | a class **and** an instance ID for things | separate | labelled |

- **Things** = countable objects (cells, cars, people). **Stuff** = shapeless background (road, sky, the glass slide).
- Semantic labels both things and stuff; instance handles only things; panoptic = the union of the two.

> **Analogy:** semantic is painting every person in a crowd photo the same red. Instance is giving each person their own numbered sticker. Panoptic is both, plus painting the road grey and the sky blue.

**Exam tip (classic trap):** semantic segmentation **cannot separate two touching objects of the same class**. To count objects or mask them one by one, you need **instance** segmentation [L10 Part 1 Key insight; Contest 1].

### U-Net: encoder, decoder and skip connections

**The problem.** A CNN shrinks 256 → 128 → 64 → a tiny grid. The tiny grid knows "a tumour is present" but has lost the sharp boundary. You cannot invent detail that was thrown away.

**Two jobs pulling in opposite directions:**

- **What** is this region? Needs big context → downsample. This is the **encoder** (contracting path): convolve, downsample, repeat. Resolution falls, channels rise. Its base is the **bottleneck**: rich "what", tiny size, no "where".
- **Where** is the boundary? Needs full resolution → upsample. This is the **decoder** (expanding path): **upsample** (with a **transposed convolution**, or bilinear upsampling then a convolution) back to full size.

**The fix: skip connections.** Before each downsampling, the encoder saves its high-resolution map. On the way up, that map is **concatenated** onto the decoder stage of the **same size**. The decoder now has "what" (from below) and the original "where" (across the skip), so the mask boundary is sharp. The skips across the "U" give it its name.

Resolution trace [L10 Part 2]:

    Encoder (down)        skip carries across     Decoder (up)
    256×256  save 256     ───────────────────→    256×256 (output mask)
    128×128  save 128     ───────────────────→    128×128
     64×64   save 64      ───────────────────→     64×64
     32×32   save 32      ───────────────────→     32×32
     16×16 = bottleneck (rich "what", no "where")

The shallowest skip (256) carries the finest detail; the deepest (32) carries the least, because it has survived the most halvings.

**U-Net skip vs ResNet skip (asked on the portal):**

| | ResNet skip (L6) | U-Net skip (L10) |
|---|---|---|
| Operation | **add** the input back: F(x) + x | **concatenate** feature maps |
| Connects | same resolution, inside one block | encoder stage → matching decoder stage |
| Purpose | gradient flow; fixes degradation; train deeper | recover fine spatial detail; sharp mask |

A full answer names **add vs concatenate** and **gradient flow vs detail recovery**. "Skip connections help training" alone loses marks [L10 Part 2].

> **Analogy:** the encoder is reading a map zoomed out (you see the whole city, not the streets). The decoder zooms back in. The skips are sticky notes of the street names you wrote down on the way out, stuck back on as you zoom in.

In code: `smp.Unet(encoder_name="resnet34", classes=N)` puts a pretrained ResNet encoder under a U-Net decoder.

### Mask R-CNN and RoIAlign

**Mask R-CNN = Faster R-CNN + a mask head.** Recall Faster R-CNN (region-based CNN, L8): an **RPN** (region proposal network) proposes regions, then a head **classifies** each region and **refines its box**. Mask R-CNN keeps all that and adds **one more head, in parallel**, that predicts a small binary mask inside each region. So there are **three heads per region: class, box, mask** [L10 Part 3].

- This gives instance segmentation almost for free: two touching cells = two detections = two masks.
- It predicts **one binary mask per class**, and the classification head picks which one to read. The mask head never competes across classes; it only answers "is this pixel part of this class's object?"

**RoIAlign (always asked).** RoI = region of interest. To predict a mask, each region's features are cropped onto a small fixed grid (say 7 × 7). The true region edges almost never fall on whole feature-grid lines.

- **RoIPool** (old, from detection) **rounds** the region coordinates to the grid, then rounds the cell boundaries again. Each rounding can shift the crop by up to one feature cell, which is several image pixels (at stride 16, one cell = 16 pixels). Fine for a box, ruins a per-pixel mask.
- **RoIAlign** (Mask R-CNN's fix) does **not** round. It samples features at the exact fractional positions using **bilinear interpolation** (a weighted blend of the four nearest cells). No quantization, so the mask lines up with the object.

Why boxes don't care but masks do: a box is scored by the overlap of a whole rectangle, so a few pixels of shift barely changes it. A mask must match every boundary pixel [L10 Part 3 Reflect 2].

> **Analogy:** RoIPool is measuring a room with a ruler that only shows whole metres, so you round 3.4 m to 3 m. RoIAlign reads the centimetres.

In code: `maskrcnn_resnet50_fpn(weights=...)`, a pretrained Mask R-CNN on a ResNet-50 with an FPN (feature pyramid network).

### Scoring masks: Dice, IoU and mIoU

**Step 1 — soft to hard.** The network outputs a probability per pixel. **Threshold at 0.5** to get a binary mask. Probabilities 0.20, 0.70, 0.55, 0.40, 0.90 → 0, 1, 1, 0, 1.

**Step 2 — why pixel accuracy lies.** If the tumour is 1% of the pixels, a model that says "all background" is **99% pixel-accurate and finds nothing** (the L7 imbalance trap). Use **overlap** metrics that ignore the easy background.

**Step 3 — the formulas.** G = ground-truth foreground pixels, P = predicted foreground pixels, |·| = count.

    IoU  (Jaccard) = |G ∩ P| / |G ∪ P|        where |G ∪ P| = |G| + |P| − |G ∩ P|
    Dice           = 2 × |G ∩ P| / (|G| + |P|)
    Dice           = 2 × IoU / (1 + IoU)       (memorise: converts one into the other)

- **Dice ≥ IoU always** (equal only at 0 or 1), because Dice counts the intersection twice.
- They **rank models identically** (one is a monotone function of the other); they differ only in the number reported.

**Step 4 — which metric where.**

- **mIoU** (mean IoU over classes) = the standard semantic-segmentation benchmark (Cityscapes, Pascal VOC).
- **Dice** = the medical-imaging default (tiny foreground; more forgiving and more stable to train against; Dice loss = 1 − soft Dice).
- Panoptic uses **PQ** (Panoptic Quality).

**Step 5 — clean the mask (hybrid pipeline).** Raw masks have small holes and ragged edges. Apply **morphological closing** (L3: dilate then erode) to fill holes and smooth the boundary. Classical CV as the post-processor of a deep model.

In code: `dice = 2*(P&G).sum() / (P.sum()+G.sum())`; closing: `cv2.morphologyEx(mask, cv2.MORPH_CLOSE, k)`.

### DETR and set prediction

**DETR** (DEtection TRansformer) treats detection as direct **set prediction**: a transformer encoder-decoder outputs a fixed-size set of predictions in one go. There are **no anchors and no NMS** (non-maximum suppression). During training, each prediction is matched one-to-one with a ground-truth object by **Hungarian matching** inside the loss.

This is the course's recurring **cost-matrix** idea, its fourth appearance: shredder strips (L1) → SIFT descriptor matching (L4) → ByteTrack track association (L9) → DETR's matching loss (L10). The transformer mechanics come in L13 [L10 Carry forward; S7].

> **Yaad rakho:** DETR = no anchors, no NMS, Hungarian matching in the loss.

## Worked examples

### Example 1 — Dice and IoU on two 4×4 masks [L10 Part 4]

    G (truth)        P (prediction)
    1 1 1 1          0 0 1 1
    1 1 1 1          1 1 1 1
    0 0 0 0          1 1 0 0
    0 0 0 0          0 0 0 0

1. Count each mask: |G| = 8 (two full rows), |P| = 2 + 4 + 2 = 8.
2. Overlap = cells that are 1 in both: row 1 gives 2 (the last two), row 2 gives 4. |G ∩ P| = 6.
3. Union = |G| + |P| − |G ∩ P| = 8 + 8 − 6 = 10. (Subtract the overlap, or you count it twice.)
4. IoU = 6 / 10 = **0.60**.
5. Dice = 2 × 6 / (8 + 8) = 12 / 16 = **0.75**.
6. Check with the relationship: 2 × 0.60 / (1 + 0.60) = 1.20 / 1.60 = 0.75 ✓. Dice ≥ IoU ✓.

**Common slip:** writing union = 8 + 8 = 16 (forgetting to subtract the overlap) gives IoU 0.375.

### Example 2 — Practice P2 [L10 P2]

G: row 1 = 1 1 1 0, row 2 = 1 1 0 0, rows 3–4 = 0. P: row 1 = 1 1 0 0, row 2 = 1 1 1 0, rows 3–4 = 0.

1. |G| = 3 + 2 = 5. |P| = 2 + 3 = 5.
2. Overlap: row 1 has 1s in both at columns 1, 2 (2 cells); row 2 at columns 1, 2 (2 cells). |G ∩ P| = 4.
3. (a) Union = 5 + 5 − 4 = **6**.
4. (b) IoU = 4 / 6 = **0.667**.
5. (c) Dice = 2 × 4 / (5 + 5) = 8 / 10 = **0.80**.
6. (d) A colleague reports IoU = 0.80 on another mask. Dice = 2 × 0.80 / (1 + 0.80) = 1.60 / 1.80 = **0.889**.

### Example 3 — Self-check S6 [L10 S6]

Intersection 6, |G| = 10, |P| = 8.

- Dice = 2 × 6 / (10 + 8) = 12 / 18 = **0.667**.
- Union = 10 + 8 − 6 = 12, so IoU = 6 / 12 = **0.50**.
- Check: 2 × 0.5 / 1.5 = 0.667 ✓.

### Example 4 — Dice from IoU only [Mid-sem Q9; L10 MCQ 13]

- IoU = 0.25 → Dice = 2 × 0.25 / 1.25 = 0.5 / 1.25 = **0.40** (mid-sem answer).
- IoU = 0.72 → Dice = 1.44 / 1.72 = **0.837 ≈ 0.84**.

**Why it works:** let I = |G ∩ P| and U = |G ∪ P|. Then |G| + |P| = U + I, so Dice = 2I / (U + I). Divide top and bottom by U: Dice = 2·IoU / (1 + IoU).

### Example 5 — Thresholding a probability map [L10 Part 4]

Probabilities 0.20, 0.70, 0.55, 0.40, 0.90 with threshold 0.5 → **0, 1, 1, 0, 1**. Anything ≥ 0.5 becomes foreground.

### Example 6 — The U-Net decoder stage at 64×64 [L10 P1]

(a) It receives two inputs: the map **upsampled from below** (the 32 × 32 decoder stage doubled to 64 × 64) and the **saved 64 × 64 encoder map** across its skip. They are **concatenated**. (b) A skip carries the encoder's high-resolution spatial detail. (c) Delete all skips → blurry mask with imprecise boundaries, because the decoder has only the bottleneck's coarse "what". (d) Not the same as ResNet: ResNet adds at the same resolution for gradient flow; U-Net concatenates for detail.

### Example 7 — Name the task, architecture and metric [L10 P3]

| Task | Type | Model | Metric |
|---|---|---|---|
| Count overlapping cells in microscopy | Instance | Mask R-CNN | Dice (or mask AP) |
| Mark the drivable road for a robot | Semantic (road is "stuff") | U-Net | mIoU |
| Full street scene, each pedestrian separate | Panoptic | panoptic model | PQ |

## How it is asked

The portal export kept each Contest 1 stem and its correct answer, not the wrong options. The wrong options below are rebuilt from the worksheet's own traps.

**Pattern 1 — Pick the segmentation type from the scenario.** The stem describes touching or overlapping objects of the same class and asks for separate masks or a count. Other forms: "how many regions does a semantic segmenter give for three touching cells?" (one), "label the road as one region but each pedestrian separately" (panoptic).

Real question [Contest 1]: *You need separate masks for touching cells of the same type. Which approach?*

- Semantic segmentation with a U-Net
- **Instance segmentation (Mask R-CNN)** ✅
- Image classification with a ResNet
- Panoptic segmentation of the background only

Why: instance segmentation gives each object its own mask, so two touching cells become two masks. Semantic gives every cell pixel the same label, so they merge into one blob. Classification gives one label for the whole image, no pixels. The last option is nonsense: background "stuff" is not what we want to separate.

**Pattern 2 — Why RoIAlign?** Other forms: "who is right, the engineer who wants Mask R-CNN or the colleague who says RoIPool is fine because the boxes are accurate?"

Real question [Contest 1]: *Why does Mask R-CNN use RoIAlign instead of RoIPool?*

- RoIAlign is faster because it skips the region proposal network
- **RoIPool rounds (quantizes) the coordinates, so masks misalign; RoIAlign uses bilinear interpolation at exact positions** ✅
- RoIAlign adds more anchor boxes per location
- RoIPool cannot handle more than one class

Why: rounding shifts the crop by up to a feature cell (several pixels), invisible for a box but fatal for a pixel mask. The others are invented: RoIAlign does not skip the RPN, has nothing to do with anchors, and RoIPool works for any number of classes.

**Pattern 3 — U-Net skip vs ResNet skip.**

Real question [Contest 1]: *How does a U-Net skip connection differ from a ResNet skip connection?*

- Both add the input element-wise; only the depth differs
- **U-Net concatenates encoder maps onto the decoder; ResNet adds the input back** ✅
- U-Net adds to fix vanishing gradients; ResNet concatenates to recover detail
- U-Net skips connect the bottleneck to the output only

Why: concatenate vs add, and detail recovery vs gradient flow. The third option swaps them (the classic trap). U-Net has a skip at every encoder–decoder level, not just one.

**Pattern 4 — Dice/IoU numericals.** Given IoU, find Dice (mid-sem Q9: 0.25 → 0.40); given two grids or counts, find both. Always show: counts → intersection → union → IoU → Dice → check with 2·IoU/(1+IoU).

**Pattern 5 — Metric choice.** "99% pixel accuracy on a 1% tumour" → meaningless; report Dice/IoU. "mIoU vs Dice: which ranks models differently?" → neither; they rank identically.

**Written (L12 Q27–Q30):** name the three types and the model for each; what encoder, decoder and skips do; Mask R-CNN vs Faster R-CNN and RoIAlign; soft mask → binary mask → metric → closing.

## Exam recipe

**Choose the segmentation type**
1. Need only "which class is each pixel"? → semantic (U-Net / FCN = fully convolutional network / DeepLab).
2. Need to count or separate objects of the same class? → instance (Mask R-CNN).
3. Need every pixel classed and each thing separated? → panoptic.

**Dice and IoU by hand**
1. Count |G|, |P| and the overlap |G ∩ P|.
2. Union = |G| + |P| − overlap.
3. IoU = overlap / union.
4. Dice = 2 × overlap / (|G| + |P|).
5. Check: Dice = 2·IoU / (1 + IoU), and Dice ≥ IoU.

**U-Net vs ResNet skip, four words:** add / concatenate, gradient / detail.

**Mask R-CNN in one line:** Faster R-CNN + parallel mask head (class, box, mask), RoIAlign replaces RoIPool.

**Mask pipeline:** probability → threshold 0.5 → score with Dice/IoU → closing.

## Traps

- **Semantic for counting.** Semantic merges touching same-class objects. Counting needs instance.
- **"U-Net skips add, like ResNet."** No: U-Net concatenates; ResNet adds. Different purpose too.
- **Union without subtracting the overlap.** Union = |G| + |P| − |G ∩ P|.
- **Dice formula with one factor of the intersection.** Dice has 2 × |G ∩ P| on top.
- **"Dice and IoU rank models differently."** They rank identically; only the reported number differs.
- **Pixel accuracy on a tiny foreground.** "All background" scores 99%. Report Dice or IoU.
- **"RoIPool is fine because the boxes are accurate."** The mask still shifts by up to a feature cell; use RoIAlign.
- **"Instance segmentation labels the road."** Instance handles things only; panoptic labels stuff too.
- **DETR "uses NMS".** DETR has no anchors and no NMS; Hungarian matching is inside the loss.

## Practice

**Q1.** A ground-truth mask has 12 pixels, the prediction has 9, and they share 6. Compute IoU and Dice.

<details><summary>Answer</summary>

Union = 12 + 9 − 6 = 15. IoU = 6 / 15 = **0.40**. Dice = 2 × 6 / (12 + 9) = 12 / 21 = **0.571**. Check: 2 × 0.4 / 1.4 = 0.571 ✓.

</details>

**Q2.** A team reports IoU = 0.50. What Dice will they report for the same mask?

<details><summary>Answer</summary>

Dice = 2 × 0.50 / (1 + 0.50) = 1.0 / 1.5 = **0.667**.

</details>

**Q3.** A U-Net's masks cover the right area but have blurry edges after an ablation. What was most likely removed, and why does it cause this?

<details><summary>Answer</summary>

The **skip connections**. Without them the decoder must rebuild the boundary from the bottleneck alone, which kept only coarse "what" information. Pooling threw the fine detail away, so the edges melt.

</details>

**Q4.** Explain in four lines why Mask R-CNN replaced RoIPool with RoIAlign.

<details><summary>Answer</summary>

RoIPool rounds region coordinates (and then bin boundaries) to the feature grid. Each rounding can shift the crop by up to a feature cell, several image pixels. A box barely notices, but a per-pixel mask shifts off the object. RoIAlign samples exact fractional positions with bilinear interpolation, so no rounding and the mask lines up.

</details>

**Q5.** Street-scene parsing: every pixel labelled (road, sky, building) and each pedestrian separated. Which segmentation type and which metric?

<details><summary>Answer</summary>

**Panoptic** segmentation (per-pixel class plus an instance ID for each "thing"), scored with **PQ** (Panoptic Quality).

</details>

## One-day revision

- **Segmentation** = classify every pixel. 256 × 256 image, 4 classes → 256 × 256 × 4 output (65,536 pixels × 4 scores), not 4 numbers.
- **Semantic**: class per pixel; touching same-class objects merge. **Instance**: separate mask per object (things only). **Panoptic**: both, stuff included. Things = countable; stuff = background.
- **U-Net**: encoder (downsample, "what") → bottleneck → decoder (upsample by transposed conv or bilinear + conv, "where"). **Skips concatenate** saved encoder maps onto the same-size decoder stage → sharp boundaries. Shallow skip = finest detail.
- **ResNet skip** adds (F(x) + x), same resolution, gradient flow. **U-Net skip** concatenates, across the U, detail recovery.
- **Mask R-CNN** = Faster R-CNN + parallel mask head → class, box, mask per region; one binary mask per class, classifier picks.
- **RoIPool** rounds → misaligns masks. **RoIAlign** = bilinear at exact positions, no rounding.
- **Threshold 0.5**: 0.20, 0.70, 0.55, 0.40, 0.90 → 0, 1, 1, 0, 1.
- **IoU** = I / (|G| + |P| − I). **Dice** = 2I / (|G| + |P|) = 2·IoU / (1 + IoU). Dice ≥ IoU; same ranking. 4×4 example: 6/10 = 0.60, 12/16 = 0.75. IoU 0.25 → Dice 0.40.
- **mIoU** = semantic benchmark; **Dice** = medical default; **PQ** = panoptic.
- Pixel accuracy lies on tiny foregrounds. Clean masks with **closing** (dilate then erode).
- **DETR**: transformer set prediction, no anchors, no NMS, Hungarian matching loss (4th cost-matrix appearance).

## Two-hour revision

- Touching same-class objects, need a count → **instance (Mask R-CNN)**. Road surface → **semantic (U-Net)**, mIoU. Everything + each person → **panoptic**, PQ.
- U-Net **concatenates** (detail); ResNet **adds** (gradients).
- RoIAlign fixes RoIPool's **rounding** with **bilinear interpolation**; matters for masks, not boxes.
- Dice = 2·IoU/(1+IoU): 0.25 → 0.40, 0.60 → 0.75, 0.80 → 0.889. Union subtracts the overlap.
- Blurry boundaries → skips missing. Misaligned masks → RoIAlign. 99% pixel accuracy on 1% tumour → use Dice.

## Thirty-minute revision

- Semantic merges, instance separates, panoptic does both.
- U-Net = concat skips for detail; ResNet = add skips for gradients.
- Mask R-CNN = Faster R-CNN + mask head; RoIAlign = no rounding, bilinear.
- IoU = I/U; Dice = 2I/(|G|+|P|) = 2·IoU/(1+IoU); IoU 0.25 → Dice 0.40.
- Dice ≥ IoU, same ranking. Never pixel accuracy on tiny foregrounds.
- DETR: no anchors, no NMS, Hungarian loss.
