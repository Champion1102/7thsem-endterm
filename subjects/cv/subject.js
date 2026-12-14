// Subject manifest for Computer Vision (CV), end-semester exam 2026-12-15.
// Same shape as subjects/sd/subject.js; see subjects/AUTHORING.md and research/cv/brief.md.
// Blocks follow the instructor's 20 lecture worksheets (L1–L20). L12 is the mid-sem
// integration checkpoint (a question bank, used as past-paper practice), so it has no block.
// Block 17 is the coding section: the instructor's "CNN Practice Codes" Colab.
window.registerSubject({
  id: 'cv',
  title: 'Computer Vision',
  long: 'Computer Vision (classical CV to foundation models)',
  mark: '◉',
  goal: 'Score high: 60% theory (worksheets L1–L20) and 40% coding (the instructor\'s CNN practice codes).',
  motto: 'Every MCQ is a scenario: pick the filter, colour space, metric, detector, fix or model the worksheet\'s DECIDE table points to, and do the arithmetic by hand.',
  quizPrefix: 'cv',
  // Instructor: "40% Coding Weightage, 60% Theory. For coding questions I have collected all the
  // important codes at one place. For theory completely prepare all the worksheets L1 to L20."
  examDate: '2026-12-15',
  finalWalks: [],
  recommendedOrder: [
    { block: '17', film: '', why: 'The 40% coding section: the instructor\'s 10 CNN practice programs (conv blocks, shape tracing, freeze and swap head, training loop, Sobel as a conv).', needs: [] },
    { block: '01', film: '', why: 'Filters: mid-sem Q1, Q7; contest 1 Q1, Q23; convolution, Gaussian and median numericals.', needs: [] },
    { block: '02', film: '', why: 'HSV hue and CLAHE on L: mid-sem Q4, Q11, Q17; contest 1 Q28; 3 revision quizzes.', needs: ['01'] },
    { block: '03', film: '', why: 'Canny NMS, Otsu vs adaptive, opening: mid-sem Q3, Q6, Q12.', needs: ['01'] },
    { block: '06', film: '', why: 'Transfer learning, degradation, two 3×3 vs one 5×5: mid-sem Q13, Q15, Q20, and the whole coding section.', needs: ['05'] },
    { block: '07', film: '', why: 'Precision, Dice from IoU, mAP@0.5:0.95: mid-sem Q2, Q9, Q10.', needs: [] },
    { block: '05', film: '', why: 'Gradient step, train vs val gap, augmentation vs shortcut: mid-sem Q8, Q14, Q19.', needs: [] },
    { block: '04', film: '', why: 'Ratio test, ORB + Hamming, homography vs affine: mid-sem Q16, Q18.', needs: ['01'] },
    { block: '08', film: '', why: 'Grid × anchors, NMS threshold, one-stage vs two-stage: contest 1 Q2, Q13, Q15.', needs: ['07'] },
    { block: '10', film: '', why: 'Instance vs semantic, U-Net vs ResNet skips, RoIAlign: contest 1 Q6, Q17, Q20.', needs: ['08'] },
    { block: '09', film: '', why: 'Hungarian on 1 − IoU, ByteTrack: contest 1 Q22, Q25.', needs: ['08'] },
    { block: '12', film: '', why: 'Attention by hand, √dk, ViT token count, inductive bias: contest 2 Q4, Q9, Q11, Q19, Q22.', needs: ['06'] },
    { block: '13', film: '', why: 'Foundation models, SSL, collapse, CLIP: contest 2 Q1, Q3, Q5, Q10, Q12, Q14, Q20, Q23.', needs: ['12'] },
    { block: '14', film: '', why: 'MLLM projector and stages, visual tokens, hallucination, SAM: contest 2 Q2, Q6, Q7, Q15–Q18, Q21.', needs: ['13'] },
    { block: '15', film: '', why: 'Diffusion forward/reverse, noise-prediction loss, CFG: contest 2 Q8, Q13, Q24, Q25.', needs: ['10'] },
    { block: '11', film: '', why: 'Imbalance, small data, occlusion, distribution shift: contest 1 Q16 and the hybrid pipeline.', needs: ['07'] },
    { block: '16', film: '', why: 'Quantization, pruning, distillation, depthwise-separable convs, serving and monitoring.', needs: ['06'] },
  ],
  blocks: [
    {
      id: '01', slug: '01-images-filters', title: 'L1 · Images as numbers and filters', priority: 'top',
      evidence: 'Mid-sem Q1 (salt-and-pepper → median), Q5 (img.shape), Q7 (bilateral); contest 1 Q1, Q3, Q23; revision quiz (Gaussian 640/16 = 40, median spike).',
      lessons: [],
      topics: [
        'Images as arrays: grayscale H×W, colour H×W×3', 'Convolution and kernels', 'Gaussian blur',
        'Median filter and salt-and-pepper noise', 'Bilateral filter and edge preservation', 'Choosing a filter for the noise',
      ],
    },
    {
      id: '02', slug: '02-colour-contrast', title: 'L2 · Colour spaces and contrast', priority: 'top',
      evidence: 'Mid-sem Q4 (HSV hue), Q11 (CLAHE on L), Q17 (clipLimit); contest 1 Q28 (CLAHE front-end for YOLO); 2 revision quizzes.',
      lessons: [],
      topics: [
        'RGB/BGR and why it breaks under lighting changes', 'HSV and thresholding hue', 'LAB and enhancing L',
        'Histograms and global histogram equalization', 'CLAHE: clipLimit and tileGridSize',
      ],
    },
    {
      id: '03', slug: '03-pixels-shapes', title: 'L3 · From pixels to shapes', priority: 'high',
      evidence: 'Mid-sem Q3 (Canny NMS), Q6 (Otsu fails under uneven light), Q12 (opening removes specks); contest 1 Q5, Q8, Q10.',
      lessons: [],
      topics: [
        'Thresholding: global, Otsu and adaptive', 'Morphology: erosion, dilation, opening, closing',
        'Contours and counting objects', 'Canny edge detection: smoothing, gradient, non-maximum suppression, hysteresis',
      ],
    },
    {
      id: '04', slug: '04-aligning-views', title: 'L4 · Aligning two views', priority: 'high',
      evidence: 'Mid-sem Q16 (ratio test 30/36), Q18 (ORB + Hamming); contest 1 Q19; revision quiz (Hamming distance, homography vs translation).',
      lessons: [],
      topics: [
        'Geometric transforms: affine and homography', 'Keypoints and descriptors: SIFT vs ORB',
        'Matching: cost matrix, brute force and FLANN, Hamming vs L2', 'Lowe ratio test', 'RANSAC and the verified homography',
      ],
    },
    {
      id: '05', slug: '05-training', title: 'L5 · Watching a model learn', priority: 'high',
      evidence: 'Mid-sem Q8 (train-val gap), Q14 (one gradient step → 0.82), Q19 (augmentation breaks a watermark shortcut); contest 1 Q24, Q26.',
      lessons: [],
      topics: [
        'The training loop: forward, loss, backward, update', 'Reading training and validation curves',
        'Overfitting, underfitting and divergence', 'Regularization: augmentation, dropout, weight decay, early stopping',
      ],
    },
    {
      id: '06', slug: '06-cnn-transfer', title: 'L6 · Deeper networks and transfer learning', priority: 'top',
      evidence: 'Mid-sem Q13 (freeze early, fine-tune later, low LR), Q15 (degradation → skip connections), Q20 (two 3×3 vs one 5×5); contest 1 Q11, Q21, Q27; the whole coding section.',
      lessons: [],
      topics: [
        'CNN building blocks: conv, pooling, receptive field and parameter counts', 'LeNet, AlexNet, VGG and ResNet',
        'Skip connections and the degradation problem', 'Batch normalization', 'Transfer learning: freeze vs fine-tune',
        'Learning-rate schedules and warmup',
      ],
    },
    {
      id: '07', slug: '07-metrics', title: 'L7 · Measuring whether it works', priority: 'top',
      evidence: 'Mid-sem Q2 (precision for false alarms), Q9 (Dice from IoU), Q10 (mAP@0.5:0.95 lower); contest 1 Q7, Q9, Q14.',
      lessons: [],
      topics: [
        'Accuracy and class imbalance', 'Confusion matrix: precision, recall, F1, specificity', 'IoU',
        'Precision-recall curve, AP and mAP', 'Dice vs IoU', 'Choosing the metric for the task',
      ],
    },
    {
      id: '08', slug: '08-detection', title: 'L8 · Finding objects in images', priority: 'high',
      evidence: 'Contest 1 Q2 (13×13×3 = 507 boxes), Q13 (lower the NMS IoU threshold), Q15 (two-stage for small crowded objects).',
      lessons: [],
      topics: [
        'Detection output: box, class, confidence', 'Grid cells and anchor boxes', 'Confidence threshold and non-maximum suppression',
        'One-stage (YOLO) vs two-stage (Faster R-CNN)',
      ],
    },
    {
      id: '09', slug: '09-tracking', title: 'L9 · Following objects across frames', priority: 'core',
      evidence: 'Contest 1 Q22 (ByteTrack keeps low-confidence boxes), Q25 (Hungarian on 1 − IoU, total 1.2).',
      lessons: [],
      topics: [
        'Tracking by detection and persistent IDs', 'Cost matrix and the Hungarian algorithm', 'Kalman filter: predict, match, update',
        'SORT, DeepSORT and ByteTrack', 'Tracking metrics: MOTA and ID switches',
      ],
    },
    {
      id: '10', slug: '10-segmentation', title: 'L10 · Labelling every pixel', priority: 'high',
      evidence: 'Contest 1 Q6 (instance segmentation for touching cells), Q17 (RoIAlign), Q20 (U-Net concatenates, ResNet adds); mid-sem Q9 (Dice).',
      lessons: [],
      topics: [
        'Semantic, instance and panoptic segmentation', 'U-Net: encoder, decoder and skip connections',
        'Mask R-CNN and RoIAlign', 'Scoring masks: Dice, IoU and mIoU', 'DETR and set prediction',
      ],
    },
    {
      id: '11', slug: '11-real-data', title: 'L11 · Surviving real data', priority: 'core',
      evidence: 'Contest 1 Q16 (horizontal flip invalid for X-rays); worksheet L11 and the L12 checkpoint questions on imbalance and shift.',
      lessons: [],
      topics: [
        'Class imbalance: resampling, class weights, focal loss, threshold moving', 'Small data: transfer learning and domain-valid augmentation',
        'Occlusion', 'Distribution shift', 'Hybrid classical + deep pipelines',
      ],
    },
    {
      id: '12', slug: '12-attention-vit', title: 'L13 · Attention and the Vision Transformer', priority: 'top',
      evidence: 'Contest 2 Q4 (what V is), Q9 (why √dk), Q11 (256/16 → 257 tokens), Q19 (ViT is data-hungry), Q22 (attention by hand).',
      lessons: [],
      topics: [
        'Why convolution is local and attention is global', 'Scaled dot-product attention: Q, K, V', 'Multi-head attention',
        'Positional encoding', 'Vision Transformer: patches, CLS token and token count', 'ViT vs CNN: inductive bias and data',
      ],
    },
    {
      id: '13', slug: '13-foundation-clip', title: 'L14–L15 · Foundation models and CLIP', priority: 'top',
      evidence: 'Contest 2 Q1, Q3, Q5, Q10, Q12, Q14, Q20, Q23 (foundation-model properties, pretext tasks, collapse, CLIP supervision, prompts, cosine, MAE masking).',
      lessons: [],
      topics: [
        'What makes a vision foundation model', 'Self-supervised pretext tasks: MAE, CLIP, DINO', 'Representation collapse',
        'Adaptation: zero-shot, linear probe, LoRA, full fine-tuning', 'CLIP: two encoders and contrastive training',
        'Zero-shot classification and prompt engineering', 'CLIP limitations',
      ],
    },
    {
      id: '14', slug: '14-mllm-sam', title: 'L16–L17 · Multimodal LLMs and SAM', priority: 'top',
      evidence: 'Contest 2 Q2, Q6, Q7, Q15, Q16, Q17, Q18, Q21 (SAM encoder runs once, class-agnostic masks, projector, stage 1, visual tokens, hallucination, best-mask loss).',
      lessons: [],
      topics: [
        'Multimodal LLM: vision encoder, projector, LLM', 'Two-stage training: alignment then instruction tuning',
        'Visual token budget and tiling', 'Hallucination and evaluation', 'SAM: promptable class-agnostic segmentation',
        'SAM architecture: encode once, decode per prompt', 'Composing SAM with CLIP or a detector',
      ],
    },
    {
      id: '15', slug: '15-diffusion', title: 'L18 · Making images from noise', priority: 'high',
      evidence: 'Contest 2 Q8 (fixed forward process), Q13 (noise-prediction MSE), Q24 (CFG = 1.3), Q25 (evaluate synthetic-trained models on real data).',
      lessons: [],
      topics: [
        'Forward process: adding noise', 'Reverse process and noise prediction', 'DDPM vs DDIM sampling',
        'Latent diffusion', 'Classifier-free guidance', 'Editing (inpainting, img2img, ControlNet) and synthetic-data risks',
      ],
    },
    {
      id: '16', slug: '16-deployment', title: 'L19–L20 · Making models shippable and shipping them', priority: 'core',
      evidence: 'Worksheets L19–L20 and the deployment notebooks (quantization size, depthwise-separable counts, cost per inference).',
      lessons: [],
      topics: [
        'Accuracy, latency and size trade-offs', 'Latency vs throughput and batching', 'Quantization', 'Pruning and knowledge distillation',
        'Efficient architectures: depthwise-separable convolution', 'Runtimes, serving and cost', 'Edge vs cloud and monitoring',
      ],
    },
    {
      id: '17', slug: '17-cnn-coding', title: 'Coding · The instructor\'s CNN practice codes', priority: 'top',
      evidence: 'Instructor: 40% coding, "all the important codes at one place" = the CNN_Practice_Codes Colab (10 programs, verified outputs in sources/cv/code/).',
      lessons: [],
      topics: [
        'Conv–BatchNorm–ReLU–MaxPool blocks and parameter counts', 'Shape tracing and the output-size formula',
        'Freezing a backbone and replacing the head', 'Partial fine-tuning with two learning rates',
        'Finding the head in torchvision models and model size', 'The training loop and BatchNorm in eval mode', 'Sobel as a frozen conv layer',
      ],
    },
  ],
});
