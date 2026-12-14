# CV end-sem: watch paths for blocks 10–17

Exam: 2026-12-15 (60% theory from worksheets L1–L20, 40% PyTorch CNN coding). Blocks and topics: `subjects/cv/subject.js`.

App data for these blocks: [`blocks-10-17.json`](blocks-10-17.json), in the `subjects/<subject>/videos.json` shape (`subject: "cv"`, one entry per block with `paths`, `videos`, `gaps`). It passes `parseVideos()` from `web/lib/content/videos.ts` (checked with all 17 block ids). The lead merges it into `subjects/cv/videos.json`. `walkConcept` is left out; it comes from `lessons/cv-NN-*/gap-map.json`.

## How the paths were built (2026-12-14)

- Same method as `research/nlp/videos.md`: the shortest ordered set of clips that teaches each block topic once, in teaching order, without intros, outros, sponsor reads or recaps. Clip boundaries were read from YouTube auto-captions (`yt-dlp --write-auto-subs`) and checked against chapter marks; starts are at sentence starts, ends within a few seconds after the last sentence. A clip's `covers` lists only topics its caption text teaches. A clip with an empty `covers` adds detail to a topic another clip already credits.
- Every video id was checked with `youtube.com/oembed` (all returned 200). Titles and channel names come from oEmbed.
- yt-dlp hit HTTP 429 for about 35 videos; `youtube-transcript-api` was not available in this session. Videos without captions were not used. The one exception is DataMListic's DETR video (`-DTztxwUYjA`, block 10), listed under More videos on the strength of its creator chapter list (backbone, encoder, object queries, decoder, Hungarian matching). Good candidates that could not be checked: AI Bites on LLaVA (`GMOREHJTbR4`), Neural Breakdown on SAM (`OhxJkqD1vuE`), Animated AI on depthwise convolution (`vVaRhZXovbw`), Umar Jamil on quantization (`0VdNflU08yA`), Aladdin Persson and Patrick Loeber on transfer learning (`qaDe0qQZ5AQ`, `K0lWSB2QoIQ`), AI Bites on ControlNet (`WgrmCVa35ws`), and the CampusX PyTorch videos for a block 17 Hindi path (`hkiBZLRFvO4` CNN, `aPu6a5htRXM` transfer learning, `MKxEbbKpL5Q` training pipeline).
- Block 12's Hindi path reuses the CampusX clips already verified for NLP (`subjects/nlp/videos.json`, blocks 04–05): self-attention, scaling, multi-head attention and positional encoding are the same material. It covers 3 of the 6 topics (attention with Q, K, V and √d_k scaling, multi-head attention, positional encoding), not the conv-vs-attention contrast, patches, the CLS token or ViT vs CNN; no captioned Hindi ViT video was available (Code With Aarohi Hindi `uJhVLjZfmo8` hit 429).
- Gaps include parts of a topic the clip does not teach when the worksheet tests them (numbers, decision rules), with the course's answer in the note.

## Conflicts and cautions (video vs course)

- **U-Net vs ResNet skips (block 10).** The rupert ai U-Net video says right after the clip ends that U-Net "uses ideas similar to residual networks". The course (Contest 1 Q20) says U-Net **concatenates** and ResNet **adds**. The clip stops at 9:00, before that remark, and its text says "concatenate".
- **Latent size (block 15).** The diffusion explainer says the latent is "48 times smaller" (512×512×3 values vs 64×64×4). The worksheet counts spatial elements: 512×512 = 262,144 vs 64×64 = 4,096, so **64× fewer**. Use 64× in the exam.
- **CFG scale (block 15).** Some sources write guided = uncond + (1 + w)(cond − uncond). The course uses noise_uncond + w·(noise_cond − noise_uncond), where w = 1 is plain conditional. The path clip gives no formula.
- **MLLM stage 2 (block 14).** The Plaintensor clip says both encoder and LLM "are usually frozen" and then that "a second stage tunes it on visual questions". The course: stage 1 trains only the projector (encoder and LLM frozen); stage 2 instruction-tunes the projector **and the LLM** (often with LoRA), encoder frozen.
- **"Transformers replaced CNNs" (block 12).** Julia Turc's and AI Coffee Break's framing is about large-scale data. The course answer for limited data is a CNN or a **pretrained** ViT (ViT is data-hungry, Contest 2 Q19); the DeepFindr clip states exactly this.
- **Focal loss (block 11).** The Stats_With_Sakhala_ji clip reads values off the paper's graph loosely. Use the worksheet numbers: (1 − p_t)^γ at γ = 2 gives 0.01, 0.25 and 0.64 for p_t = 0.9, 0.5 and 0.2.
- **Quantization (block 16).** The IBM clip uses LLM examples (FP16 baseline, 70B parameters). The worksheet baseline is FP32 = 4 bytes per parameter (25M parameters → 100 MB; INT8 → 25 MB, 4× smaller).


## Summary

| Block | English path | Hindi path | More videos | Gaps |
|---|---|---|---|---|
| 10 | 7 clips, 23.1 min, 5/5 | none | 4 | 1 |
| 11 | 5 clips, 26.7 min, 4/5 | none | 2 | 2 |
| 12 | 6 clips, 25.6 min, 6/6 | 5 clips, 57.0 min, 3/6 | 2 | 1 |
| 13 | 6 clips, 20.1 min, 7/7 | none | 4 | 2 |
| 14 | 4 clips, 13.3 min, 7/7 | none | 2 | 2 |
| 15 | 3 clips, 9.6 min, 6/6 | none | 4 | 2 |
| 16 | 7 clips, 33.6 min, 6/7 | none | 1 | 2 |
| 17 | 5 clips, 30.9 min, 5/7 | none | 3 | 3 |

## Block 10: L10 · Labelling every pixel

### English path (7 clips, 23.1 min, 5 of 5 topics)

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Image Segmentation Explained: Semantic vs Instance vs Panoptic / Deep Learning Ep 11 | Dr. Ashish Katyal | [0:26–1:42](https://www.youtube.com/watch?v=-JqXuLiJZ6E&t=26s) | 1.3 | Three vision tasks, then semantic vs instance vs panoptic, and why semantic merges touching people into one blob | Semantic, instance and panoptic segmentation |
| 2 | The U-Net (actually) explained in 10 minutes | rupert ai | [3:35–9:00](https://www.youtube.com/watch?v=NhdzGfB1q74&t=215s) | 5.4 | U-Net: encoder (3×3 conv + 2×2 max-pool, channels double), decoder (upsample), bottleneck, and skip paths that concatenate encoder features onto the decoder | U-Net: encoder, decoder and skip connections |
| 3 | Object Detection Part 4: Mask RCNN, Mask Prediction Branch and Region of Interest Align (ROIAlign) | DataMListic | [0:42–4:40](https://www.youtube.com/watch?v=jvLaKF0LSCY&t=42s) | 4.0 | Mask R-CNN = Faster R-CNN plus a third mask branch (one mask per class, decoupled from the class head); RoIPool rounding vs RoIAlign bilinear sampling | Mask R-CNN and RoIAlign |
| 4 | Intersection Over Union (IoU) in Object Detection &  Segmentation | LearnOpenCV | [1:13–1:50](https://www.youtube.com/watch?v=RgQbweTwrkU&t=73s) | 0.6 | IoU = overlap area / union area, from 0 (no overlap) to 1 (perfect match) | Scoring masks: Dice, IoU and mIoU |
| 5 | Metrics:  Dice Coefficient and F1 Score | Daniel Wolf | [1:13–5:18](https://www.youtube.com/watch?v=u8fkxo6vYzI&t=73s) | 4.1 | Why pixel accuracy lies on a tiny lesion (all-black mask = 99%), and the Dice coefficient computed pixel by pixel | Scoring masks: Dice, IoU and mIoU |
| 6 | DETR - Explained! | CodeEmporium | [1:48–3:08](https://www.youtube.com/watch?v=r3lDNWYDGF4&t=108s) | 1.3 | Why Faster R-CNN is awkward: hand-designed anchors and NMS thresholds; DETR as a transformer detector | (detail for a topic already credited) |
| 7 | DETR - Explained! | CodeEmporium | [6:05–12:28](https://www.youtube.com/watch?v=r3lDNWYDGF4&t=365s) | 6.4 | DETR: transformer encoder, 100 learned object queries, class + box heads with a "no object" class, Hungarian matching to the ground truth, and the loss | DETR and set prediction |

### More videos

- [Image Segmentation, Semantic Segmentation, Instance Segmentation, and Panoptic Segmentation](https://www.youtube.com/watch?v=5QUmlXBb0MY) (LearnOpenCV, en, alternative): Semantic, instance and panoptic segmentation
- [Object Detection Part 7: Detection Transformers (DETR), Object Queries](https://www.youtube.com/watch?v=-DTztxwUYjA) (DataMListic, en, alternative): DETR and set prediction
- [U-Net clearly explained | Image Segmentation with AI](https://www.youtube.com/watch?v=oxcgx75k6yU) (TileStats, en, deeper): U-Net: encoder, decoder and skip connections
- [Mask R-CNN - Explained!](https://www.youtube.com/watch?v=oxTpAhTVSBU) (CodeEmporium, en, deeper): Mask R-CNN and RoIAlign

### Not covered by the English path

- **mIoU and the Dice–IoU relationship**: mIoU (mean intersection over union) averages the IoU of each class and is the standard semantic-segmentation benchmark (Cityscapes, Pascal VOC). Dice = 2|G∩P| / (|G| + |P|) and Dice = 2·IoU / (1 + IoU), so Dice is always at least IoU and both rank models the same way (worksheet example: IoU 0.60, Dice 0.75). Dice is the medical-imaging default because the foreground is tiny. The clips teach IoU and Dice separately but not mIoU or the conversion.

## Block 11: L11 · Surviving real data

### English path (5 clips, 26.7 min, 4 of 5 topics)

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Machine Learning Interview Must-Know #13 / Imbalanced Data: SMOTE, Class Weights and Thresholds | MoonSay | [0:19–4:48](https://www.youtube.com/watch?v=3v3o4sNS61s&t=19s) | 4.5 | Imbalanced fraud data: why recall collapses, undersampling vs oversampling vs SMOTE, class weights (a weight of 514 = 514 copies), then moving the threshold from costs | Class imbalance: resampling, class weights, focal loss, threshold moving |
| 2 | Focal Loss: A better alternative for Cross-Entropy | Stats_With_Sakhala_ji | [1:53–5:40](https://www.youtube.com/watch?v=AqqbZmuPu60&t=113s) | 3.8 | Focal loss: the gamma term down-weights easy, confident examples (gamma = 0 is plain cross-entropy) so training focuses on hard, rare ones | Class imbalance: resampling, class weights, focal loss, threshold moving |
| 3 | Training large networks with little data: transfer learning and data augmentation (DL 14) | Professor Bryce | [1:00–11:55](https://www.youtube.com/watch?v=_5UNc1q6KE8&t=60s) | 10.9 | Small data: transfer learning (replace the output layer, optionally freeze early layers), then augmentation that keeps the meaning (rotate, zoom, noise, blur) and why it is no substitute for real data | Small data: transfer learning and domain-valid augmentation |
| 4 | Occlusion Techniques in Computer Vision | Roboflow | [1:35–5:08](https://www.youtube.com/watch?v=r-QBawf9Eoc&t=95s) | 3.5 | Occlusion techniques: hide parts of training images (random erasing, cutout, hide-and-seek, grid mask, cutmix, mosaic) so the model still recognises partly hidden objects | Occlusion |
| 5 | Data Distribution Shifts in ML: How to Monitor & Adapt Your Models for Real-World Changes 🔄 | Shanoj | [0:04–4:02](https://www.youtube.com/watch?v=c9bXfQnxcVk&t=4s) | 4.0 | Distribution shift: covariate shift, label shift and concept drift, and why deployed models need monitoring | Distribution shift |

### More videos

- [Imbalanced Data Classification: SMOTE, Class Weights, AUPRC & Threshold Tuning](https://www.youtube.com/watch?v=yPI5kKtI5_Q) (Engineering Insider, en, alternative): Class imbalance: resampling, class weights, focal loss, threshold moving
- [Machine Learning Model Drift - Concept Drift & Data Drift in ML - Explanation](https://www.youtube.com/watch?v=QJTRNxUxmuc) (1littlecoder, en, alternative): Distribution shift

### Not covered by the English path

- **Hybrid classical + deep pipelines**: The course thesis (worksheet L11): you rarely fix real-data problems with a bigger network. A real system is a chain: raw image → classical pre-processing (colour space, CLAHE = contrast-limited adaptive histogram equalization, denoise) → deep core (detect or segment) → classical post-processing (morphology, NMS = non-maximum suppression) → tracking → decision. Classical stages are cheap, need no data, are interpretable and run on the edge. To defend a pipeline: name the failure each stage fixes, use the cheapest fix that works, name the metric, and name the failure no setting fixes. No video teaches this framing.
- **Imbalance numbers from the worksheet (class weights and focal factor)**: Balanced class weight w = N / (K · n): with 900 normal and 100 defect images, w_normal = 1000/(2×900) = 0.556 and w_defect = 1000/(2×100) = 5.0 (ratio 9 : 1). Focal factor (1 − p_t)^γ at γ = 2: p_t = 0.9 → 0.01, p_t = 0.5 → 0.25, p_t = 0.2 → 0.64. Order of levers, cheapest first: move the threshold, reweight or resample, change the metric (recall, F1, PR-AUC), and only rarely the architecture.

## Block 12: L13 · Attention and the Vision Transformer

### English path (6 clips, 25.6 min, 6 of 6 topics)

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Why are Transformers replacing CNNs? | Julia Turc | [5:04–10:39](https://www.youtube.com/watch?v=KnCRTP11p5U&t=304s) | 5.6 | CNN inductive bias (locality, translation invariance, hierarchy); self-attention as soft retrieval where any pixel looks at any other pixel in one step, vs convolution's local receptive field | Why convolution is local and attention is global; ViT vs CNN: inductive bias and data |
| 2 | Attention in transformers, step-by-step / Deep Learning Chapter 6 | 3Blue1Brown | [4:30–11:04](https://www.youtube.com/watch?v=eMlx5fFNoYc&t=270s) | 6.6 | Queries and keys: dot products give an attention pattern, softmax normalises each column, and the scores are divided by √(key dimension) for stability: softmax(QKᵀ/√d_k) | Scaled dot-product attention: Q, K, V |
| 3 | Attention in transformers, step-by-step / Deep Learning Chapter 6 | 3Blue1Brown | [13:09–15:46](https://www.youtube.com/watch?v=eMlx5fFNoYc&t=789s) | 2.6 | Values: each token adds a weighted sum of value vectors, which is one head of attention | Scaled dot-product attention: Q, K, V |
| 4 | Attention in transformers, step-by-step / Deep Learning Chapter 6 | 3Blue1Brown | [19:18–22:16](https://www.youtube.com/watch?v=eMlx5fFNoYc&t=1158s) | 3.0 | Multi-head attention: many heads in parallel, each with its own query, key and value maps | Multi-head attention |
| 5 | Vision Transformer Quick Guide - Theory and Code in (almost) 15 min | DeepFindr | [1:39–8:09](https://www.youtube.com/watch?v=j3VNqtJUoz0&t=99s) | 6.5 | ViT input: cut the image into 16×16 patches (16·16·3 = 768 values), linearly embed each, prepend a learnable CLS token, add positional embeddings because attention ignores order | Positional encoding; Vision Transformer: patches, CLS token and token count |
| 6 | Vision Transformer Quick Guide - Theory and Code in (almost) 15 min | DeepFindr | [13:13–14:38](https://www.youtube.com/watch?v=j3VNqtJUoz0&t=793s) | 1.4 | CNN vs ViT: CNNs have built-in bias and need less data; ViTs must learn that structure, so use them with millions of images | ViT vs CNN: inductive bias and data |

### Hindi path (5 clips, 57.0 min, 3 of 6 topics)

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | What is Self Attention / Transformers Part 2 / CampusX | CampusX | [1:50–11:45](https://www.youtube.com/watch?v=XnGGmvpDLA0&t=110s) | 9.9 | Hindi: what self-attention is, turning static embeddings into contextual ones | Scaled dot-product attention: Q, K, V |
| 2 | Scaled Dot Product Attention / Why do we scale Self Attention? | CampusX | [5:00–7:25](https://www.youtube.com/watch?v=r7mAt0iVqwo&t=300s) | 2.4 | Hindi: why the dot products need scaling | (detail for a topic already credited) |
| 3 | Scaled Dot Product Attention / Why do we scale Self Attention? | CampusX | [42:30–49:50](https://www.youtube.com/watch?v=r7mAt0iVqwo&t=2550s) | 7.3 | Hindi: summary: divide by √d_k to keep the variance stable before softmax | (detail for a topic already credited) |
| 4 | What is Multi-head Attention in Transformers / Multi-head Attention v Self Attention / Deep Learning | CampusX | [11:20–27:40](https://www.youtube.com/watch?v=bX2QwpjsmuA&t=680s) | 16.3 | Hindi: how multi-head attention works | Multi-head attention |
| 5 | Positional Encoding in Transformers / Deep Learning / CampusX | CampusX | [34:25–55:25](https://www.youtube.com/watch?v=GeoQBNNqIbM&t=2065s) | 21.0 | Hindi: the sine–cosine positional encoding | Positional encoding |

### More videos

- [An image is worth 16x16 words: ViT | Vision Transformer explained](https://www.youtube.com/watch?v=DVoHvmww2lQ) (AI Coffee Break with Letitia, en, alternative): Vision Transformer: patches, CLS token and token count; ViT vs CNN: inductive bias and data
- [Vision Transformers - Explained!](https://www.youtube.com/watch?v=Hnsrm1ezI3g) (CodeEmporium, en, deeper): Vision Transformer: patches, CLS token and token count

### Not covered by the English path

- **ViT token-count arithmetic**: Patches = (image side / patch side)², tokens = patches + 1 for CLS. 224×224 with 16×16 patches → 14² = 196 patches → 197 tokens; 256×256 with 16×16 → 16² = 256 → 257 tokens (Contest 2 Q11). Each RGB patch flattens to 16·16·3 = 768 numbers before the linear projection. The ViT clip shows patching and CLS but not this count.

## Block 13: L14–L15 · Foundation models and CLIP

### English path (6 clips, 20.1 min, 7 of 7 topics)

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Segment Anything Model (SAM) from Meta AI: model architecture, data engine, results and limitations | AI Bites | [0:02–2:01](https://www.youtube.com/watch?v=qa3uK3Ewd9Q&t=2s) | 2.0 | Foundation models: trained once on data available at scale with no labels, then reused for new tasks by prompting (zero-shot); why vision lagged (no masks or boxes on web images) | What makes a vision foundation model |
| 2 | Masked Autoencoders Are Scalable Vision Learners – Paper explained and animated! | AI Coffee Break with Letitia | [7:03–12:37](https://www.youtube.com/watch?v=Dp6iICL2dVI&t=423s) | 5.6 | MAE (masked autoencoder): remove 75% of the patches, encode only the visible ones with a ViT, a light decoder rebuilds the pixels; keep the encoder for downstream tasks | Self-supervised pretext tasks: MAE, CLIP, DINO |
| 3 | How DINO learns to see the world - Paper Explained | Boris Meinardus | [1:48–4:39](https://www.youtube.com/watch?v=wO3-FMNugS4&t=108s) | 2.9 | DINO (self-distillation with no labels): student and teacher see different augmented views, the teacher is an exponential moving average of the student, and centering plus sharpening stop collapse to a constant output | Self-supervised pretext tasks: MAE, CLIP, DINO; Representation collapse |
| 4 | OpenAI CLIP model explained | Machine Learning Studio | [4:01–7:02](https://www.youtube.com/watch?v=jXD6O93Ptks&t=241s) | 3.0 | CLIP training: image and text encoders in parallel, cosine similarity matrix over a batch of N pairs, contrastive cross-entropy pulls the N matches together and pushes the N² − N mismatches apart | CLIP: two encoders and contrastive training; Self-supervised pretext tasks: MAE, CLIP, DINO |
| 5 | OpenAI CLIP model explained | Machine Learning Studio | [8:01–11:04](https://www.youtube.com/watch?v=jXD6O93Ptks&t=481s) | 3.0 | Zero-shot classification by matching the image to class-name prompts ("a photo of a {label}"), prompt ensembling, weak spots on satellite and medical data, and the linear-probe evaluation | Zero-shot classification and prompt engineering; CLIP limitations; Adaptation: zero-shot, linear probe, LoRA, full fine-tuning |
| 6 | What is Low-Rank Adaptation (LoRA) / explained by the inventor | Edward Hu | [1:31–5:06](https://www.youtube.com/watch?v=DhRoTONcyZE&t=91s) | 3.6 | LoRA (low-rank adaptation) explained by its inventor: train a small low-rank update instead of all weights; full fine-tuning is the full-rank special case | Adaptation: zero-shot, linear probe, LoRA, full fine-tuning |

### More videos

- [How AI 'Understands' Images (CLIP) - Computerphile](https://www.youtube.com/watch?v=KcSXcpluDe4) (Computerphile, en, alternative): CLIP: two encoders and contrastive training; Zero-shot classification and prompt engineering
- [DINO: Emerging Properties in Self-Supervised Vision Transformers (paper illustrated)](https://www.youtube.com/watch?v=yDXdIR7XUxI) (AI Bites, en, alternative): Self-supervised pretext tasks: MAE, CLIP, DINO; Representation collapse
- [What is LoRA? Low-Rank Adaptation for finetuning LLMs EXPLAINED](https://www.youtube.com/watch?v=KEv-F5UkhxU) (AI Coffee Break with Letitia, en, alternative): Adaptation: zero-shot, linear probe, LoRA, full fine-tuning
- [OpenAI CLIP: ConnectingText and Images (Paper Explained)](https://www.youtube.com/watch?v=T9XSU0pKX2E) (Yannic Kilcher, en, deeper): CLIP: two encoders and contrastive training; Zero-shot classification and prompt engineering; CLIP limitations

### Not covered by the English path

- **Choosing the cheapest adaptation (worksheet L14)**: Order of cost: zero-shot (no training) → linear probe (freeze the backbone, train only a linear head) → LoRA / adapters (train a few low-rank matrices) → full fine-tuning (update everything; needs the most labels and compute). Worksheet example: an 86M-parameter backbone with a 768 × 20 + 20 = 15,380-parameter head trains about 0.018% of the weights in a linear probe. Pick the cheapest one that meets the accuracy bar.
- **CLIP limitations as the course lists them**: CLIP matches whole images to text, so it is weak at counting, exact localisation, fine-grained classes, specialised domains (medical, satellite), and it inherits web-data bias; it is also sensitive to prompt wording. Use a fine-tuned model when you have labels and need accuracy, localisation or counting. The clip names only the domain weakness.

## Block 14: L16–L17 · Multimodal LLMs and SAM

### English path (4 clips, 13.3 min, 7 of 7 topics)

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | How Vision Language Models Work: Your Image Becomes Tokens | Plaintensor | [0:08–5:09](https://www.youtube.com/watch?v=RV9QDQpGbjY&t=8s) | 5.0 | How a vision-language model reads an image: patches → vision encoder → a small projector into the LLM's embedding space → visual tokens placed before the text; stage 1 trains only the projector, stage 2 tunes on visual questions; 256 tokens per image, tiling for high resolution, quadratic attention cost, and why counting and small text fail | Multimodal LLM: vision encoder, projector, LLM; Two-stage training: alignment then instruction tuning; Visual token budget and tiling |
| 2 | What Are Vision Language Models? How AI Sees & Understands Images | IBM Technology | [7:17–9:20](https://www.youtube.com/watch?v=lOD_EE96jhM&t=437s) | 2.0 | Limits of VLMs: many tokens per image, hallucinations that sound plausible, weak transfer to medical images and charts, and training-data bias | Hallucination and evaluation |
| 3 | Segment Anything Model (SAM) from Meta AI: model architecture, data engine, results and limitations | AI Bites | [2:01–6:15](https://www.youtube.com/watch?v=qa3uK3Ewd9Q&t=121s) | 4.2 | SAM (Segment Anything Model): prompts as points, boxes or rough masks; heavy image encoder (MAE-pretrained ViT) run once, light prompt encoder and mask decoder per prompt; three masks for an ambiguous click; focal + Dice loss | SAM: promptable class-agnostic segmentation; SAM architecture: encode once, decode per prompt |
| 4 | Segment Anything Model (SAM) from Meta AI: model architecture, data engine, results and limitations | AI Bites | [13:13–15:16](https://www.youtube.com/watch?v=qa3uK3Ewd9Q&t=793s) | 2.0 | Composing SAM: a detector's boxes as prompts give instance segmentation, and CLIP embeddings let text pick the object | Composing SAM with CLIP or a detector |

### More videos

- [LLAVA Architecture Explained in 3 minutes!](https://www.youtube.com/watch?v=yP2emViy5lk) (Kavishka Abeywardana, en, alternative): Multimodal LLM: vision encoder, projector, LLM; Two-stage training: alignment then instruction tuning
- [Object Detection Part 8: Grounding DINO, Open-Set Object Detection](https://www.youtube.com/watch?v=o1t8s5innZ8) (DataMListic, en, deeper): Composing SAM with CLIP or a detector

### Not covered by the English path

- **Evaluating an MLLM (multimodal large language model)**: Measure with task-appropriate, hallucination-aware evaluation: ask yes/no questions about objects that are and are not in the image (POPE-style probing), check grounding against the image, and verify counting, localisation and safety-critical answers with a specialist model or a human. Trust MLLMs for open reasoning and reading; verify them for counting and localisation. The clip names hallucination but not how to evaluate it.
- **SAM is class-agnostic**: SAM returns masks with no class names: it segments whatever the prompt points to and names nothing. To label the masks, compose it with CLIP (score each mask crop against text prompts) or put a detector in front (boxes become prompts). For a fixed set of classes with plenty of labels and a tight deployment budget, a trained segmenter (block 10) is still the better choice.

## Block 15: L18 · Making images from noise

### English path (3 clips, 9.6 min, 6 of 6 topics)

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Diffusion models explained in 12 minutes | Kind of Burgundy | [2:02–9:03](https://www.youtube.com/watch?v=0BIG-x3I6X8&t=122s) | 7.0 | Forward process (add Gaussian noise for 1000 steps, no learning), training the network to predict the added noise, sampling step by step from pure noise, text via cross-attention, classifier-free guidance, and latent diffusion (Stable Diffusion) | Forward process: adding noise; Reverse process and noise prediction; Classifier-free guidance; Latent diffusion |
| 2 | Diffusion Models (DDPM & DDIM) - Easily explained! | Soroush Mehraban | [16:21–18:14](https://www.youtube.com/watch?v=r4V0vLhYZIQ&t=981s) | 1.9 | DDIM: train exactly like DDPM (1000 steps) but sample in about 50 big jumps by predicting x₀ and re-noising to an earlier step | DDPM vs DDIM sampling |
| 3 | What are Diffusion Models? | Ari Seff | [13:02–13:44](https://www.youtube.com/watch?v=fbLgFrlTnGU&t=782s) | 0.7 | Inpainting with diffusion: replace the known region each step, or fine-tune the model to fill masked areas | Editing (inpainting, img2img, ControlNet) and synthetic-data risks |

### More videos

- [What is Classifier-Free Guidance?](https://www.youtube.com/watch?v=Sy3Qe337T6s) (Standarity, en, alternative): Classifier-free guidance
- [How does Stable Diffusion work? – Latent Diffusion Models EXPLAINED](https://www.youtube.com/watch?v=J87hffSMB60) (AI Coffee Break with Letitia, en, alternative): Latent diffusion
- [But how do AI images and videos actually work? | Guest video by Welch Labs](https://www.youtube.com/watch?v=iv-5mZ_9CPY) (3Blue1Brown, en, deeper): Forward process: adding noise; Reverse process and noise prediction; Classifier-free guidance
- [What are Diffusion Models?](https://www.youtube.com/watch?v=fbLgFrlTnGU) (Ari Seff, en, deeper): Forward process: adding noise; Reverse process and noise prediction

### Not covered by the English path

- **Closed-form forward step and the course's CFG formula**: x_t = √(ᾱ_t)·x₀ + √(1 − ᾱ_t)·ε: with x₀ = 0.8, ᾱ_t = 0.36 and ε = 0.5, x_t = 0.6×0.8 + 0.8×0.5 = 0.88. Classifier-free guidance in the course: ε_guided = ε_uncond + w·(ε_cond − ε_uncond); with ε_uncond = 0.2, ε_cond = 0.5, w = 3 → 1.1. w = 1 is plain conditional; larger w follows the prompt more but is less diverse. Some videos write the scale as (1 + w); use the course form in the exam.
- **img2img, ControlNet and synthetic-data risks**: img2img starts from a real image with some noise added (not pure noise), so structure is kept and style or detail changes. ControlNet conditions on a structural map (edges, depth, pose, a segmentation map) so the output follows that layout. Synthetic data helps rare classes, but generated images can carry artefacts and bias and must never stand as ground truth: always evaluate a synthetic-trained model on real data (Contest 2 Q25). DDPM uses about 1000 steps and DDIM 20–50, so at 25 ms per step DDPM takes 25 s and DDIM (50 steps) 1.25 s.

## Block 16: L19–L20 · Making models shippable and shipping them

### English path (7 clips, 33.6 min, 6 of 7 topics)

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Latency vs Throughput in LLM Inference, Explained | Hitesh C. | [0:00–2:45](https://www.youtube.com/watch?v=6pvJ4K3Co-0&t=0s) | 2.8 | Latency (per request) vs throughput (per system), batching as the link, static vs dynamic vs continuous batching, and choosing the batch from a latency target | Latency vs throughput and batching |
| 2 | What Is Quantization? How AI Models Get Smaller & Faster | IBM Technology | [0:41–7:40](https://www.youtube.com/watch?v=mmns33BsBcY&t=41s) | 7.0 | Quantization: bytes per parameter (FP16 = 2, INT8 = 1, INT4 = 0.5), the memory arithmetic, scale-and-round mapping, accuracy risk, and PTQ (post-training quantization) vs QAT (quantization-aware training) | Quantization |
| 3 | Quantization vs Pruning vs Distillation: Optimizing NNs for Inference | Efficient NLP | [6:00–13:00](https://www.youtube.com/watch?v=UcwDgsMgTu4&t=360s) | 7.0 | Magnitude pruning, why zeros only help with sparse kernels, structured vs unstructured pruning; knowledge distillation from a teacher's soft outputs into a smaller student | Pruning and knowledge distillation |
| 4 | Depthwise Separable Convolution - A FASTER CONVOLUTION! | CodeEmporium | [1:31–9:06](https://www.youtube.com/watch?v=T7o3xvJLuHk&t=91s) | 7.6 | Depthwise-separable convolution: cost of a standard convolution, then depthwise (one filter per channel) plus pointwise (1×1) and how many times cheaper it is | Efficient architectures: depthwise-separable convolution |
| 5 | Quantization vs Pruning vs Distillation: Optimizing NNs for Inference | Efficient NLP | [13:01–17:14](https://www.youtube.com/watch?v=UcwDgsMgTu4&t=781s) | 4.2 | Engineering for inference: hardware-aware kernels, fused operations and flash attention, and inference runtimes (ONNX Runtime, TensorFlow Lite) separate from the training framework | Runtimes, serving and cost |
| 6 | Edge AI vs. Cloud AI | Esper | [0:00–3:02](https://www.youtube.com/watch?v=yqeNuOdVd5A&t=0s) | 3.0 | Edge AI vs cloud AI: latency, privacy and cost on the device vs scale in the cloud, and hybrid deployments | Edge vs cloud and monitoring |
| 7 | Machine Learning Model Drift - Concept Drift & Data Drift in ML - Explanation | 1littlecoder | [7:02–9:05](https://www.youtube.com/watch?v=QJTRNxUxmuc&t=422s) | 2.0 | Model monitoring: watch production data and accuracy for drift, then retrain | Edge vs cloud and monitoring |

### More videos

- [Quantization vs Pruning vs Distillation: Optimizing NNs for Inference](https://www.youtube.com/watch?v=UcwDgsMgTu4) (Efficient NLP, en, alternative): Quantization; Pruning and knowledge distillation; Runtimes, serving and cost

### Not covered by the English path

- **Accuracy, latency and size trade-offs**: "Shippable" means inside a budget on accuracy, latency, memory and cost (worksheet L19). Fix the product's hard constraints first, then optimise the rest: the worksheet's detector is 100 MB and 80 ms but the edge box allows under 50 MB and under 30 ms, so it is a great model and a useless product. Report latency, throughput and memory separately, on named hardware, for the whole pipeline. Model size = parameters × bytes per parameter: 25M parameters is 100 MB in FP32 (4 bytes), 50 MB in FP16, 25 MB in INT8 and 12.5 MB in INT4. No video teaches this budget framing.
- **Serving cost and safe roll-out**: Serve behind a model server with dynamic batching and autoscaling; throughput is cost, so cost per inference = instance price / throughput (worksheet: $3.00 per hour at 200 images/s = 720,000 images/hour → $0.0000042 per image, about $4.17 per million). The latency budget is a sum: pre-processing 5 ms + inference 20 ms + post-processing 6 ms = 31 ms fits a 33 ms (30 fps) budget. Ship updates safely with canary or A/B releases, versioning and rollback, and send low-confidence cases to a human. The runtime clip covers runtimes only.

## Block 17: Coding · The instructor's CNN practice codes

### English path (5 clips, 30.9 min, 5 of 7 topics)

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | PyTorch Tutorial 14 - Convolutional Neural Network (CNN) | Patrick Loeber | [6:49–20:06](https://www.youtube.com/watch?v=pDdP0TFzsoQ&t=409s) | 13.3 | A CNN class in PyTorch: nn.Conv2d(3, 6, 5), nn.MaxPool2d(2, 2), a second conv, then Linear layers; printing shapes after each layer (4×3×32×32 → 4×6×28×28 → 4×6×14×14 → 4×16×10×10 → 4×16×5×5), the output-size formula (W − F + 2P)/S + 1, flattening to 16·5·5, and the forward pass | Conv–BatchNorm–ReLU–MaxPool blocks and parameter counts; Shape tracing and the output-size formula |
| 2 | How to Calculate Trainable Parameters in CNNs (Conv & Dense Layers) | Protorials By Saif | [1:33–11:04](https://www.youtube.com/watch?v=i5CjuVc7kNs&t=93s) | 9.5 | Counting trainable parameters: dense = inputs × neurons + biases; conv = k × k × input depth × filters + filters (3×3×64×32 + 32 = 18,464); pooling and flatten have none; a LeNet-style CNN totals 61,706, and × 4 bytes ÷ 1024 = 241.04 KB | Conv–BatchNorm–ReLU–MaxPool blocks and parameter counts |
| 3 | Transfer Learning Explained: Freeze a Pretrained Backbone, Train a New Head / Deep Learning Ep 9 | NeuraLearn AI | [0:00–1:56](https://www.youtube.com/watch?v=wV3fGzUCNDc&t=0s) | 1.9 | Feature extraction: freeze every parameter of a pretrained ResNet-18 and swap the final layer (1,539 trainable numbers vs about 11.2 million frozen); fine-tuning: unfreeze a few top layers with a 10× smaller learning rate | Freezing a backbone and replacing the head; Partial fine-tuning with two learning rates |
| 4 | PyTorch Tutorial 14 - Convolutional Neural Network (CNN) | Patrick Loeber | [4:35–6:49](https://www.youtube.com/watch?v=pDdP0TFzsoQ&t=275s) | 2.2 | The training loop: loss and optimizer, loop over epochs and batches, forward, loss, zero_grad, backward, step; evaluate inside torch.no_grad() | The training loop and BatchNorm in eval mode |
| 5 | Batch Norm Part 2 and Dropout, Explained Simply (Running Averages, Train vs Inference) | UNet Learning | [0:38–4:33](https://www.youtube.com/watch?v=Q1C9CHa1xEI&t=38s) | 3.9 | BatchNorm at test time: running mean and variance updated with momentum 0.1 during training, used at inference; call model.train() before training and model.eval() before inference | The training loop and BatchNorm in eval mode |

### More videos

- [Pytorch CNN example (Convolutional Neural Network)](https://www.youtube.com/watch?v=wnK3uWv_WkU) (Aladdin Persson, en, alternative): Conv–BatchNorm–ReLU–MaxPool blocks and parameter counts; Shape tracing and the output-size formula
- [CNN Output Size Formula Explained: Convolution, Stride, and Padding](https://www.youtube.com/watch?v=Txoi-Rv-Djg) (InsidiousScare, en, alternative): Shape tracing and the output-size formula
- [Batch Normalization (“batch norm”) explained](https://www.youtube.com/watch?v=dXB-KQYkzNU) (deeplizard, en, alternative): Conv–BatchNorm–ReLU–MaxPool blocks and parameter counts

### Not covered by the English path

- **Finding the head in torchvision models and model size**: Where each torchvision model keeps its last Linear layer: resnet18/34/50 → model.fc; alexnet, vgg16, vgg11_bn → model.classifier[6]; efficientnet_b0 and mobilenet_v2 → model.classifier[1]; densenet121 → model.classifier (one Linear, no index). in_features: resnet18/34 = 512, resnet50 = 2048, alexnet/vgg = 4096, efficientnet_b0/mobilenet_v2 = 1280, densenet121 = 1024. Replace by assigning to the attribute or index (model.fc = nn.Linear(512, 10)), not to a variable. FP32 size in MB = parameters × 4 / 1024² (instructor program 8: mobilenet_v2 8.5 MB, densenet121 26.5 MB, resnet34 81.2 MB, vgg11_bn 491.3 MB).
- **Sobel as a frozen conv layer**: Instructor program 10: nn.Conv2d(1, 2, kernel_size=3, padding=0, bias=False); inside torch.no_grad() set weight[0, 0] = Gx = [[-1,0,1],[-2,0,2],[-1,0,1]] and weight[1, 0] = Gxᵀ (Gy); then weight.requires_grad = False. Weight shape is (out_ch, in_ch, k, k) = (2, 1, 3, 3). A 32×32 image with padding 0 gives a 30×30 output; for a vertical edge, max |Gx| = 1 + 2 + 1 = 4 and Gy = 0. A conv layer is a filter whose weights you can set by hand.
- **BatchNorm parameters and the instructor's conv-block count**: The counting clip uses Keras and has no BatchNorm. In PyTorch: Conv2d parameters = C_out·C_in·k·k + C_out (bias); BatchNorm2d = 2·C (γ and β; the running mean and variance are buffers, not parameters); ReLU and MaxPool have none; Linear = in·out + out. Instructor program 1: conv_block(3, 64, 3) on a 1×3×224×224 input → conv 64·3·3·3 + 64 = 1,792, BN 128, total 1,920; output 1×64×112×112 (the conv keeps 224 with padding 1, the pool halves it). Count trainable parameters with sum(p.numel() for p in model.parameters() if p.requires_grad).
