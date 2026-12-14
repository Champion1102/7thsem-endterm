window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-10-01', block: '10', topic: 'Semantic, instance and panoptic segmentation', skill: 'recognize', type: 'mcq',
    prompt: 'A pathology lab needs a <b>separate mask for each cell</b>, and many cells of the same type touch each other. Which approach fits?',
    options: ['Semantic segmentation with a U-Net', 'Instance segmentation (Mask R-CNN)', 'Image classification with a ResNet', 'Global histogram equalization, then thresholding'],
    answer: 1,
    why: 'Instance segmentation gives every object its own mask, so two touching cells of the same class become two masks (Mask R-CNN detects each cell, then masks it). Semantic segmentation only labels the class of each pixel, so touching cells merge into one blob.',
    wrong: { 0: 'Semantic segmentation labels every cell pixel "cell", so touching cells merge into one region and cannot be counted.', 2: 'A classifier gives one label for the whole image, not any pixels.', 3: 'Equalization and a threshold give one foreground region; touching cells still merge, and nothing separates instances.' },
    source: 'Contest 1 (touching cells → instance segmentation)'
  },
  {
    id: 'cv-10-02', block: '10', topic: 'Mask R-CNN and RoIAlign', skill: 'explain', type: 'mcq',
    prompt: 'Why does Mask R-CNN use <code>RoIAlign</code> instead of <code>RoIPool</code>?',
    options: ['RoIAlign is faster because it skips the region proposal network', 'RoIPool rounds (quantizes) the region coordinates, so masks misalign; RoIAlign samples exact positions with bilinear interpolation', 'RoIAlign adds more anchor boxes at each location', 'RoIPool cannot handle more than one object class'],
    answer: 1,
    why: 'RoIPool rounds the region (and its bins) to whole feature cells, shifting the crop by up to a cell, which is several image pixels. A box barely notices, but a per-pixel mask lands off the object. RoIAlign does no rounding: it reads features at exact fractional positions by bilinear interpolation.',
    wrong: { 0: 'Mask R-CNN keeps the RPN (region proposal network) from Faster R-CNN; RoIAlign only changes how each region is cropped.', 2: 'Anchors belong to the proposal stage; RoIAlign has nothing to do with them.', 3: 'RoIPool works for any number of classes; its problem is rounding, not classes.' },
    source: 'Contest 1 (why RoIAlign)'
  },
  {
    id: 'cv-10-03', block: '10', topic: 'U-Net: encoder, decoder and skip connections', skill: 'recognize', type: 'mcq',
    prompt: 'How does a U-Net skip connection differ from a ResNet skip connection?',
    options: ['Both add the input element-wise; only the network depth differs', 'U-Net concatenates encoder maps onto the decoder; ResNet adds the input back', 'U-Net adds to fix vanishing gradients; ResNet concatenates to recover detail', 'U-Net has only one skip, from the bottleneck to the output'],
    answer: 1,
    why: 'U-Net concatenates the saved high-resolution encoder map onto the same-size decoder stage to recover spatial detail (sharp boundaries). ResNet adds the input back, F(x) + x, at the same resolution to keep gradients flowing so deeper nets train.',
    wrong: { 0: 'Only ResNet adds; U-Net concatenates.', 2: 'This swaps the two: it is ResNet that adds for gradients and U-Net that concatenates for detail.', 3: 'U-Net has a skip at every encoder–decoder level (256, 128, 64, 32 in the worksheet trace).' },
    source: 'Contest 1 (U-Net skip vs ResNet skip)'
  },
  {
    id: 'cv-10-04', block: '10', topic: 'Scoring masks: Dice, IoU and mIoU', skill: 'produce', type: 'mcq',
    prompt: 'A predicted mask has IoU = 0.25 with the ground truth. What is its Dice score?',
    options: ['0.25', '0.40', '0.50', '0.20'],
    answer: 1,
    why: 'Dice = 2·IoU / (1 + IoU) = 0.50 / 1.25 = 0.40. Dice counts the intersection twice, so it is always at least IoU.',
    wrong: { 0: 'Dice equals IoU only at 0 or 1; for partial overlap Dice is higher.', 2: 'That is 2 × IoU, forgetting to divide by (1 + IoU).', 3: 'Dice is never lower than IoU.' },
    source: 'Mid-sem Q9'
  },
  {
    id: 'cv-10-05', block: '10', topic: 'Semantic, instance and panoptic segmentation', skill: 'recognize', type: 'mcq',
    prompt: 'A segmentation network gets a 256 × 256 chest X-ray and must label every pixel as lung, heart or background. What is the correct output shape?',
    options: ['256 × 256 × 3, one score per class at every pixel', '256 × 256 × 1, one probability map for the dominant class', '3 numbers, one score per class', '256 × 256 with no channels, a label per pixel'],
    answer: 0,
    why: 'Segmentation classifies every pixel, so the network outputs C scores at each pixel: H × W × C = 256 × 256 × 3. The label map comes later by taking the highest score at each pixel.',
    wrong: { 1: 'One channel works only for a single foreground-vs-background task, not three classes.', 2: 'Three numbers is a classifier\'s output; it has thrown away where things are.', 3: 'That is the decoded argmax mask, not the raw network output the loss needs.' },
    source: 'L10 worksheet MCQ 1'
  },
  {
    id: 'cv-10-06', block: '10', topic: 'Semantic, instance and panoptic segmentation', skill: 'recognize', type: 'mcq',
    prompt: 'A street scene must have every pixel labelled (road, building, sky, pedestrian, car), each pedestrian kept separate (pedestrian 1, 2, …), and the road labelled as one region. Which segmentation is needed?',
    options: ['Panoptic segmentation', 'Instance segmentation', 'Semantic segmentation with connected components', 'Semantic segmentation'],
    answer: 0,
    why: 'Panoptic gives every pixel a class (stuff like road and sky too) and gives each countable "thing" its own instance ID. It is semantic and instance together.',
    wrong: { 1: 'Instance segmentation handles only things; it leaves the road and sky unlabelled.', 2: 'Connected components split blobs, but touching pedestrians still merge; this is a fragile hack, not per-instance IDs.', 3: 'Semantic cannot tell pedestrian 1 from pedestrian 2.' },
    source: 'L10 worksheet MCQ 9'
  },
  {
    id: 'cv-10-07', block: '10', topic: 'U-Net: encoder, decoder and skip connections', skill: 'explain', type: 'mcq',
    prompt: 'A U-Net for retinal vessels gives masks with the right overall coverage but <b>blurry, imprecise boundaries</b>. The skip connections were removed in an ablation. Why does that cause this failure?',
    options: ['Without skips no gradient reaches the encoder, so the whole model underfits', 'The decoder must rebuild fine boundaries from the downsampled bottleneck alone; pooling threw that detail away', 'Without skips the bottleneck is too large for GPU memory', 'Without skips global average pooling takes over and the model becomes a classifier'],
    answer: 1,
    why: 'The bottleneck keeps rich "what" but little "where". The skips hand the decoder the encoder\'s saved high-resolution maps. Without them the decoder places the rough region correctly but cannot redraw sharp edges, so boundaries melt.',
    wrong: { 0: 'Gradients still flow through the decoder path; coverage is right, only the boundaries suffer.', 2: 'Removing skips uses less memory, not more.', 3: 'The decoder still upsamples to full size; it is a weaker segmenter, not a classifier.' },
    source: 'L10 worksheet MCQ 6'
  },
  {
    id: 'cv-10-08', block: '10', topic: 'Mask R-CNN and RoIAlign', skill: 'recognize', type: 'mcq',
    prompt: 'Mask R-CNN extends Faster R-CNN by adding one component. What is it?',
    options: ['A second region proposal network for small objects', 'A panoptic head that labels the background', 'A depth head that predicts distance per pixel', 'A mask head that predicts a small binary mask inside each region, in parallel with the class and box heads'],
    answer: 3,
    why: 'Mask R-CNN keeps the RPN, the class head and the box head, and adds a parallel mask head. So each region gets three outputs: class, box and mask. Each detected object already has its own region, so it gets its own mask: instance segmentation.',
    wrong: { 0: 'The RPN is inherited unchanged from Faster R-CNN.', 1: 'Labelling background stuff is panoptic segmentation, not Mask R-CNN.', 2: 'Depth estimation is a different task altogether.' },
    source: 'L10 worksheet MCQ 4'
  },
  {
    id: 'cv-10-09', block: '10', topic: 'Mask R-CNN and RoIAlign', skill: 'explain', type: 'mcq',
    prompt: 'Faster R-CNN already draws tight boxes around factory defects. The team now needs pixel-accurate outlines to measure defect area. A colleague says <code>RoIPool</code> is enough because the boxes are accurate. Who is right?',
    options: ['The colleague: one feature cell of error is negligible', 'Neither: only a U-Net can give accurate outlines', 'The engineer who wants Mask R-CNN: RoIPool rounds coordinates, shifting the crop by up to a feature cell and misaligning the mask even when the box is accurate', 'The colleague: the mask head\'s own convolutions correct any shift'],
    answer: 2,
    why: 'At stride 16, one feature cell is 16 image pixels. A box is scored as a whole rectangle, so that slop is invisible, but a mask must match every boundary pixel. RoIAlign samples exact fractional positions with bilinear interpolation, so the outline lines up.',
    wrong: { 0: 'One cell can be 16 pixels of boundary error, which matters a lot for area.', 1: 'Mask R-CNN does give pixel-accurate instance masks once it uses RoIAlign.', 3: 'The mask head works on features that are already shifted; it cannot undo a misalignment made before it.' },
    source: 'L10 worksheet MCQ 7'
  },
  {
    id: 'cv-10-10', block: '10', topic: 'Scoring masks: Dice, IoU and mIoU', skill: 'explain', type: 'mcq',
    prompt: 'A tumour segmenter reports <b>99.2% pixel accuracy</b>. The tumour covers about 1% of each image. Why is the number almost meaningless?',
    options: ['A model that predicts all pixels as background gets about the same accuracy while finding no tumour', 'Pixel accuracy changes from batch to batch', 'Pixel accuracy ignores the confidence scores', 'The value is rounded to one decimal place'],
    answer: 0,
    why: 'With 99% background, "all background" scores 99% while missing every tumour pixel. Overlap metrics (Dice, IoU) look only at how the predicted foreground overlaps the true foreground, so they expose this.',
    wrong: { 1: 'Pixel accuracy is a fixed ratio for a given set of masks; variance is not the issue.', 2: 'Calibration is a separate topic; the failure here is the class imbalance.', 3: 'Rounding is irrelevant; even exact, 99.2% says nothing about the tumour.' },
    source: 'L10 worksheet MCQ 5'
  },
  {
    id: 'cv-10-11', block: '10', topic: 'Scoring masks: Dice, IoU and mIoU', skill: 'recognize', type: 'mcq',
    prompt: 'Two colleagues argue: one wants to report mean IoU, the other mean Dice, on the same masks. Which statement is correct?',
    options: ['Dice is higher and ranks the models differently', 'Dice is always at least IoU, but both rank the models identically', 'IoU is always higher than Dice', 'Dice equals IoU whenever the predicted mask has the same size as the ground truth'],
    answer: 1,
    why: 'Dice = 2·IoU / (1 + IoU) is an increasing function of IoU, so the order of models never changes; only the reported number does. Dice ≥ IoU, with equality only at 0 and 1.',
    wrong: { 0: 'An increasing function keeps the ranking, so the best model is the same under both.', 2: 'It is the other way round: Dice counts the intersection twice and is higher.', 3: 'Equal sizes do not make them equal; e.g. |G| = |P| = 8 with overlap 6 gives IoU 0.60 and Dice 0.75.' },
    source: 'L10 worksheet MCQ 10'
  },
  {
    id: 'cv-10-12', block: '10', topic: 'DETR and set prediction', skill: 'recognize', type: 'mcq',
    prompt: 'DETR is the fourth appearance of the course\'s cost-matrix idea, using Hungarian matching inside its training loss. What were the first three, in lecture order?',
    options: ['SIFT matching (L4), ByteTrack (L9), NMS (L8)', 'Global average pooling (L5), anchor matching (L8), ByteTrack (L9)', 'Hamming distance (L4), RoIPool (L10), ByteTrack (L9)', 'Shredder strip matching (L1), SIFT descriptor matching (L4), ByteTrack track association (L9)'],
    answer: 3,
    why: 'The thread is "find the best match between two sets by minimising a cost": shredder strips (L1), keypoint descriptors (L4), tracks to detections with cost 1 − IoU (L9), and predictions to ground-truth objects in DETR\'s loss (L10). DETR therefore needs no anchors and no NMS.',
    wrong: { 0: 'NMS is greedy box suppression, not an assignment between two sets, and the order is wrong.', 1: 'Pooling and anchor IoU are not cost-matrix assignments.', 2: 'RoIPool is a cropping operation, and Hamming is only a distance, not the whole assignment.' },
    source: 'L10 worksheet MCQ 14'
  },
  {
    id: 'cv-10-13', block: '10', topic: 'Mask R-CNN and RoIAlign', skill: 'explain', type: 'mcq',
    prompt: 'Mask R-CNN predicts <b>one binary mask per class</b> for each region, not a single multi-class mask. Why?',
    options: ['It uses fewer parameters', 'Softmax would clash with the box regression loss', 'It handles two classes overlapping in one region', 'The mask head never competes across classes: the class head picks the class, and only that class\'s mask is read'],
    answer: 3,
    why: 'Class and mask are decoupled. The class head decides what the object is; each binary mask simply answers "is this pixel part of this class\'s object?". With no softmax competition between classes, masks come out better.',
    wrong: { 0: 'K masks need more outputs than one mask, not fewer.', 1: 'The mask loss and the box loss are separate; there is no clash to avoid.', 2: 'Overlap handling is not the reason; avoiding inter-class competition is.' },
    source: 'L10 worksheet MCQ 12'
  },
  {
    id: 'cv-10-14', block: '10', topic: 'Scoring masks: Dice, IoU and mIoU', skill: 'produce', type: 'input',
    prompt: 'Ground truth G (4×4): top two rows all 1, bottom two rows 0. Prediction P: row 1 = <code>0 0 1 1</code>, row 2 = <code>1 1 1 1</code>, row 3 = <code>1 1 0 0</code>, row 4 = <code>0 0 0 0</code>. Compute the <b>IoU</b> (two decimals).',
    accept: ['0.60', '0.6', '.6', '6/10', '3/5'],
    why: '|G| = 8, |P| = 2 + 4 + 2 = 8, overlap = 2 (row 1) + 4 (row 2) = 6. Union = 8 + 8 − 6 = 10. IoU = 6/10 = 0.60. (Dice = 12/16 = 0.75.)',
    source: 'L10 Part 4 worked example'
  },
  {
    id: 'cv-10-15', block: '10', topic: 'Scoring masks: Dice, IoU and mIoU', skill: 'produce', type: 'input',
    prompt: 'G (4×4): row 1 = <code>1 1 1 0</code>, row 2 = <code>1 1 0 0</code>, rows 3–4 all 0. P: row 1 = <code>1 1 0 0</code>, row 2 = <code>1 1 1 0</code>, rows 3–4 all 0. Compute the <b>Dice</b> score (two decimals).',
    accept: ['0.80', '0.8', '.8', '8/10', '4/5'],
    why: '|G| = 5, |P| = 5, overlap = 4 (two cells in each of rows 1 and 2). Dice = 2 × 4 / (5 + 5) = 8/10 = 0.80. IoU = 4 / (5 + 5 − 4) = 4/6 = 0.667.',
    source: 'L10 Practice P2'
  },
  {
    id: 'cv-10-16', block: '10', topic: 'Scoring masks: Dice, IoU and mIoU', skill: 'produce', type: 'input',
    prompt: 'A colleague reports <b>IoU = 0.80</b> for a mask. What Dice score does that mask have? (three decimals)',
    accept: ['0.889', '.889', '0.89', '8/9'],
    why: 'Dice = 2·IoU / (1 + IoU) = 1.60 / 1.80 = 0.889.',
    source: 'L10 Practice P2(d)'
  },
  {
    id: 'cv-10-17', block: '10', topic: 'Scoring masks: Dice, IoU and mIoU', skill: 'produce', type: 'input',
    prompt: 'A mask has intersection 6 with the ground truth; |G| = 10 and |P| = 8. Compute the <b>IoU</b> (two decimals).',
    accept: ['0.50', '0.5', '.5', '1/2', '6/12'],
    why: 'Union = 10 + 8 − 6 = 12, so IoU = 6/12 = 0.50. Dice = 12/18 = 0.667, and the check 2 × 0.5 / 1.5 = 0.667 agrees.',
    source: 'L10 Self-check S6'
  }
);
