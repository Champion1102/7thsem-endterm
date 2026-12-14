# Computer Vision crash course: one evening, about 2 hours

For tonight (exam 2026-12-15). Four full videos, about **2 h 5 min** at 1x (about 1 h 35 min at 1.25x).
Watch them in this order. They give the deep-learning half of the syllabus a single storyline:
pixels → convolution → CNN (convolutional neural network) → detection and segmentation →
ViT (Vision Transformer) → CLIP (Contrastive Language-Image Pre-training) → diffusion → MLLM
(multimodal large language model). The classical half (blocks 01–04), metrics, tracking and
deployment have no good single crash-course video; use the per-block watch paths and the
walkthroughs for those (see "What no crash course covers" below).

All four ids were checked with YouTube oEmbed (200, embeddable). Contents were read from the
captions or chapter lists, not the titles.

| # | Video | Channel | Length | Blocks | What you get |
|---|---|---|---|---|---|
| 1 | [MIT 6.S191 (2025): Convolutional Neural Networks](https://www.youtube.com/watch?v=oGpzWAlP5p0) | Alexander Amini (MIT) | 61 min | 01 (images as arrays, convolution with a kernel, hand-made edge filters), 06 (feature maps, ReLU, pooling, receptive field, conv → pool → classifier), 08 (detection: box + class, why sliding random boxes is too slow, R-CNN with a region proposal network), 10 (semantic segmentation by down-sampling then up-sampling) | The whole CNN story from pixels to applications. Skip 56:10–59:00 (self-driving demo) if short on time. |
| 2 | [Vision Transformer Quick Guide - Theory and Code in (almost) 15 min](https://www.youtube.com/watch?v=j3VNqtJUoz0) | DeepFindr | 17 min | 12 (patches, patch embedding, CLS token, positional embeddings, multi-head attention, encoder, CNN vs ViT inductive bias) | ViT end to end, with the token-count idea (image split into P×P patches, plus one CLS token). Code parts are optional. |
| 3 | [But how do AI images and videos actually work? (guest video by Welch Labs)](https://www.youtube.com/watch?v=iv-5mZ_9CPY) | 3Blue1Brown | 37 min | 13 (CLIP: two encoders, shared embedding space, cosine similarity), 15 (diffusion: forward noising, DDPM (denoising diffusion probabilistic models), learning to predict the noise, DDIM (denoising diffusion implicit models) for fewer steps, text conditioning, classifier-free guidance, negative prompts) | The best visual explanation of CLIP and diffusion. Chapters: CLIP 3:37, Diffusion and DDPM 8:16, DDIM 22:00, Conditioning 26:37, Guidance 30:02. Stop at 34:27. |
| 4 | [What Are Vision Language Models? How AI Sees & Understands Images](https://www.youtube.com/watch?v=lOD_EE96jhM) | IBM Technology | 10 min | 14 (MLLM: vision encoder → projector → image tokens + text tokens → LLM; many visual tokens cost memory; hallucination; data bias) | The MLLM pipeline the L16 worksheet draws, in 10 minutes. |

Total: 61 + 17 + 37 + 10 = 125 min.

## Optional add-on for the classical blocks (if there is time after the four above)

[OpenCV Course - Full Tutorial with Python](https://www.youtube.com/watch?v=oXlwWbU8l2o) (freeCodeCamp,
oEmbed 200), chapters only: Contour Detection 57:06, Color Spaces 1:12:53, Blurring 1:31:03,
Histogram Computation 2:01:43, Thresholding 2:15:22, Edge Detection 2:26:27–2:35:25. About 1 h 40 min
of code-along for blocks 01–03 (BGR vs RGB vs HSV vs LAB, average/Gaussian/median/bilateral blur,
histograms, simple and adaptive thresholds, Laplacian/Sobel/Canny, contours). It shows the OpenCV
calls but does not teach CLAHE (contrast-limited adaptive histogram equalization), Otsu's method
or morphology; the block 02 and 03 paths do.

## What no crash course covers (use the block paths and walkthroughs)

- **Block 02:** CLAHE (clipLimit, tileGridSize), global histogram equalization, why CLAHE runs on the L channel of LAB.
- **Block 03:** Otsu vs adaptive thresholding, morphology (erosion, dilation, opening, closing), Canny's non-maximum suppression and hysteresis steps.
- **Block 04:** affine vs homography, SIFT (scale-invariant feature transform) vs ORB (Oriented FAST and Rotated BRIEF), Hamming vs L2 matching, Lowe's ratio test, RANSAC (random sample consensus).
- **Block 05:** reading training and validation curves, overfitting vs underfitting vs divergence, regularization.
- **Block 06 (partly):** batch normalization, skip connections and the degradation problem, transfer learning (freeze vs fine-tune), learning-rate warmup. The MIT lecture covers the CNN basics only.
- **Block 07:** precision, recall, F1, IoU (intersection over union), Dice, AP and mAP (mean average precision).
- **Block 08 (partly):** grid cells and anchor boxes, NMS (non-maximum suppression), YOLO (You Only Look Once) as a one-stage detector.
- **Block 09:** tracking (Hungarian algorithm, Kalman filter, SORT, DeepSORT, ByteTrack, MOTA (multiple object tracking accuracy)).
- **Block 10 (partly):** U-Net skip connections, instance segmentation (Mask R-CNN, RoIAlign), Dice and mIoU, DETR (detection transformer).
- **Block 11:** class imbalance, focal loss, domain-valid augmentation, distribution shift, hybrid pipelines.
- **Block 12 (partly):** scaled dot-product attention arithmetic and why divide by √dk.
- **Block 13 (partly):** self-supervised learning, pretext tasks, collapse, MAE (masked autoencoder), DINO (self-distillation with no labels).
- **Block 14 (partly):** SAM (Segment Anything Model) and its prompts.
- **Block 16:** deployment (quantization, pruning, distillation, depthwise-separable convolutions, ONNX (Open Neural Network Exchange), serving, monitoring): no crash-course video.
- **Block 17:** the PyTorch coding section: practise the instructor's 10 programs instead of watching.

## Cautions (where a video's wording differs from the course)

- MIT calls its detector "R-CNN" while describing a learned region proposal network in one
  forward pass; that is **Faster R-CNN**, the course's two-stage detector. The original R-CNN
  ran the CNN on about 2,000 external proposals. For the exam use the worksheet's terms.
- Welch Labs explains diffusion as learning a vector field (score) as well as predicting the noise;
  the course's (L18) loss is the noise-prediction mean squared error. Both describe the same model.
