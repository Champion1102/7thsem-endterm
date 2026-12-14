# CV — All Portal Questions (Newton School) with Answers

Pulled on 2026-12-14 from the CV course (subject hash slccpqczzszc).
✅ marks the correct answer. Marks are shown in [brackets].
The contest review pages show the answers.

> **Pattern spotted:** Contest 1 reuses about 18 of the 20 Mid Sem questions word for word.
> Contest 2 covers L13–L20 (ViT, foundation models, CLIP, SAM, MLLM, diffusion).
> Expect the end-sem MCQs to look like these.

---

## A. MID SEM (Oct 13, 2026): 20 MCQs, 74 marks (2/4/6 marks each)

1. [2] Salt-and-pepper noise: which filter first? ✅ **Median 3×3**. A median throws out impulse outliers; mean and Gaussian smear them.
2. [2] False alarms are costly (good part rejected). Which metric? ✅ **Precision** = TP/(TP+FP).
3. [2] Which Canny stage thins edges to 1 px? ✅ **Non-maximum suppression**.
4. [2] Detect a red object under changing light in HSV. Which channel do you threshold? ✅ **H (Hue)**.
5. [2] 1280×720 image read by cv2.imread. What is the shape? ✅ **(720, 1280, 3), which holds 2,764,800 values**.
6. [4] When does Otsu fail? ✅ **When lighting changes strongly across the image**. Use adaptive thresholding.
7. [4] Bilateral filter: ✅ **a neighbour gets high weight only if it is near in position AND similar in brightness**, so edges are preserved.
8. [4] Train 99%: X has 90% val, Y has 70% val. ✅ **Deploy X**, because its gap is smaller and it generalizes better.
9. [4] IoU 0.25 → Dice? ✅ **0.40**. Dice = 2·IoU/(1+IoU).
10. [4] mAP@0.5:0.95 compared with mAP@0.5? ✅ **Lower**, because it also needs tightly aligned boxes.
11. [4] Where do you apply CLAHE without shifting colours? ✅ **On L after BGR→LAB**.
12. [4] Remove white specks and keep the object's size. ✅ **Opening** (erode, then dilate).
13. [4] 600 images in a domain unlike ImageNet. ✅ **Freeze early layers; fine-tune later layers + new head at a low LR**.
14. [4] w=0.5, x=4, y=6, loss (wx−y)², lr 0.01. ✅ **0.82** (grad = 2(2−6)(4) = −32).
15. [4] A 56-layer plain CNN has higher TRAIN error than a 20-layer one. ✅ **Degradation problem**, fixed by skip connections (ResNet).
16. [4] Lowe ratio: best 30, second 36, ratio 0.75. ✅ **Rejected**, because 0.83 > 0.75.
17. [4] Raise CLAHE clipLimit. ✅ **More contrast, more noise amplification**.
18. [4] Real-time matching on mobile. ✅ **ORB + Hamming distance**.
19. [6] Pneumonia model relies on a corner watermark. ✅ **Augmentation (random crops/shifts)**.
20. [6] Two 3×3 conv layers vs one 5×5. ✅ **18 vs 25 weights; same 5×5 receptive field**.

## B. CONTEST 1 (Sept 2026): 28 MCQs, 104 XP
Same questions as Mid Sem Q1–Q20, plus these new ones:
- YOLO grid 13×13 with 3 anchors. How many raw boxes? ✅ **507** (13·13·3).
- Separate masks for touching cells of the same type? ✅ **Instance segmentation (Mask R-CNN)**.
- Every car gets 2 boxes; the model and confidence threshold are fine. ✅ **Lower the NMS IoU threshold**.
- Small, crowded cells, offline, accuracy matters most. ✅ **Two-stage detector (Faster R-CNN)**.
- Augmentation that is NOT valid for chest X-ray? ✅ **Horizontal flip** (it changes laterality).
- Why RoIAlign instead of RoIPool? ✅ **RoIPool rounds (quantizes) the coordinates, so masks misalign**. RoIAlign uses bilinear interpolation.
- U-Net skip vs ResNet skip? ✅ **U-Net concatenates encoder maps onto the decoder; ResNet adds**.
- ByteTrack's key idea? ✅ **It keeps low-confidence boxes for a second matching pass**.
- Hungarian: IoUs T1D1 0.6, T1D2 0.3, T2D1 0.5, T2D2 0.1, cost = 1−IoU. ✅ **T1→D2, T2→D1, total 1.2** (straight assignment costs 1.3).
- YOLO misses people at night, with no retraining allowed. ✅ **Front-end: BGR→LAB, CLAHE on L, back to BGR**.

## C. CONTEST 2 (Nov 27, 2026): 25 MCQs, 100 XP (L13–L20)
1. [1] What defines a vision foundation model? ✅ **Scale + broad self-supervised data + adaptability to many tasks**.
2. [1] Which SAM part runs once per image (and is cached)? ✅ **The image encoder** (heavy ViT). The prompt encoder and mask decoder re-run for every prompt.
3. [1] Pretext task for zero-shot recognition from text? ✅ **Contrastive image–text (CLIP)**. MAE and DINO give dense features.
4. [1] In attention, V is ✅ **the content a token contributes once it is matched**. Q = what it looks for, K = what it offers.
5. [1] Where does CLIP's supervision come from? ✅ **The pairing of each image with its caption** (the diagonal of the N×N matrix).
6. [1] What does SAM return? ✅ **A class-agnostic mask, with no class name**.
7. [1] In an MLLM, what maps patch embeddings into the LLM token space? ✅ **The projector** (a linear layer or MLP).
8. [1] Diffusion forward process? ✅ **A fixed schedule that adds Gaussian noise; nothing is learned**.
9. [2] Why divide by √dk? ✅ **Large dot products saturate softmax toward one-hot and shrink the gradients**.
10. [2] Trivial solution in SSL? ✅ **Collapse (every image maps to one vector)**. Negatives push different images apart.
11. [2] ViT with a 256×256 image and 16×16 patches: sequence length with CLS? ✅ **257**.
12. [2] Why "a photo of a {class}"? ✅ **CLIP's text encoder was trained on captions, so a bare word is out of distribution**.
13. [2] Diffusion training objective? ✅ **Predict the added noise; MSE loss against the true noise**.
14. [2] Cosine of [2,1,2] and [1,2,2]? ✅ **0.889** (8/9).
15. [2] MLLM Stage 1? ✅ **Train only the projector on image–caption pairs; encoder and LLM frozen**. Stage 2 also trains the LLM on instruction data.
16. [2] Named masks for an open vocabulary with no training? ✅ **SAM + CLIP**.
17. [2] 448 image → 2×2 tiles of 224 + 1 thumbnail, 14×14 patches. Total tokens? ✅ **1280** (5×256).
18. [3] MLLM invents a receipt total. ✅ **The language prior hallucinated it; tile at higher resolution and check with OCR**.
19. [3] ViT-L from scratch on 3k images fails because ✅ **ViT has weak inductive bias (no built-in locality prior) and is data-hungry**.
20. [3] CLIP zero-shot for 99%-recall safety certification? ✅ **CLIP is weak at fine-grained distinctions; a fine-tuned model wins once labels exist**.
21. [3] Why does SAM backprop only through the best of its multiple masks? ✅ **So it covers every valid reading (part/object/group) without being penalized for the others**.
22. [3] Attention: q=[0,2,0,0], k1=[0,2,0,0], k2=[0,0,0,2], k3=[2,1,0,0], v=[1,0],[0,1],[1,1]. ✅ **[0.910, 0.335]**. Scores [4,0,2]/2 = [2,0,1] → softmax [.665,.090,.245].
23. [3] Why mask 75% in MAE? ✅ **With few patches hidden, the model can just interpolate neighbours without understanding**.
24. [3] CFG: uncond 0.3, cond 0.5, w=5. ✅ **1.3** = 0.3 + 5(0.2).
25. [3] 40 real cracks + 5000 synthetic ones. ✅ **Evaluate only on held-out REAL images**.

## D. Revision quizzes
**L1 Classical / Filters**
- Gaussian [1 2 1;2 4 2;1 2 1]/16 on a patch with border 20 and centre 100 → ✅ **40** (640/16).
- A 240 spike among values of 49–52 → ✅ **Median → ≈50**.

**L2 Filtering / Colour spaces**
- Brighten a fundus image with no colour cast → ✅ **LAB, CLAHE on L only**.
- Green traffic light at dawn and at midday → ✅ **HSV, threshold H**.
- Bilateral sigmaColor = 5 → ✅ **Almost no neighbours qualify, so it barely denoises**.

**L2–L3 Histogram eq / CLAHE**
- YOLO at night, no retraining → ✅ **BGR→LAB → CLAHE(L) → BGR → YOLO**.
- clipLimit 2→8 → ✅ **Taller peaks allowed, so more contrast and more noise**.
- Pixels in 140–180, global HE → ✅ **The range is stretched toward 0–255 via the CDF**.

**L4 Aligning views / SIFT vs ORB** (not attempted; answers are mine)
- Hamming distance from QA=1100 to D1=1110, D2=0000, D3=0011 → distances 1, 2, 4 → ✅ **D1 (distance 1)**.
- Rotating tripod on a flat mural vs walking past a 3D room → ✅ **Homography works for rotation or a planar scene; it fails with translation in 3D (parallax)**.

**L5–L8 DL for vision / feature-matching pipeline** (not attempted; answers are mine)
- Order of the pipeline → ✅ **Detect keypoints → cost matrix (NN) → ratio test → RANSAC → warp with the verified homography**.
- What else uses nearest neighbour in some space? ✅ **Shredder-strip matching, ByteTrack association, DETR Hungarian loss**.
- Why a ratio test instead of a fixed threshold? ✅ **It separates a unique match (clear winner) from an ambiguous one (near-tie)**.
