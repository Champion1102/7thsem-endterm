# Walk plan: L10 · Labelling every pixel

Sources: sources/cv/worksheet-notes/L10.md, sources/cv/portal/CV_portal_questions.md, the lecture MCQ bank. Coverage before scene count (lead instruction): every concept, KEY INSIGHT, worked example, DECIDE row, trap, practice item and self-check from the worksheet is taught.

## Phase A: concepts

- c01 Classify every pixel: why, build, name, check (L10 worksheet MCQ 1), exam
  Exam line: A segmenter outputs H × W × C scores (256 × 256 × 4 for 4 classes), not C numbers: it must carry "where" all the way to the output.
- c02 Semantic, instance and panoptic segmentation: why, picture, build, name, watchout, check (Contest 1 (touching cells)), exam
  Exam line: Semantic = class per pixel (touching same-class objects merge); instance = separate mask per object (things only); panoptic = both, stuff included. Touching cells → instance (Contest 1).
- c03 U-Net: encoder, decoder and bottleneck: why, build, name, exam
  Exam line: Encoder: convolve and downsample (what); bottleneck: rich what, no where; decoder: upsample with transposed convolution or bilinear + conv (where).
- c04 Skip connections: getting the detail back: why, build, name, watchout, check (L10 worksheet MCQ 6), exam
  Exam line: Before each downsampling, save the map; on the way up, concatenate it onto the same-size decoder stage. Shallow skips carry the finest detail. Remove them → blurry boundaries.
- c05 U-Net skip vs ResNet skip: why, build, watchout, check (Contest 1 (U-Net skip vs ResNet skip)), exam
  Exam line: ResNet adds (F(x) + x, same size, gradient flow); U-Net concatenates (encoder → decoder, detail recovery). Name both the operation and the purpose (Contest 1).
- c06 Mask R-CNN: detection plus a mask head: why, build, name, watchout, check (L10 worksheet MCQ 4), exam
  Exam line: Mask R-CNN = Faster R-CNN + a parallel mask head: class, box and mask per region; one binary mask per class, the class head picks which to read.
- c07 RoIAlign vs RoIPool: why, build, name, watchout, check (Contest 1 (why RoIAlign)), exam
  Exam line: RoIPool rounds region coordinates to the feature grid (shift up to a cell, e.g. 16 px at stride 16), fine for boxes, fatal for masks; RoIAlign samples exact positions with bilinear interpolation (Contest 1).
- c08 From probabilities to a mask, and why pixel accuracy lies: why, build, name, check (L10 worksheet MCQ 5), exam
  Exam line: Threshold the probability map at 0.5 (0.20, 0.70, 0.55, 0.40, 0.90 → 0, 1, 1, 0, 1). On a 1% foreground, "all background" is 99% pixel-accurate and finds nothing.
- c09 IoU and Dice by hand: why, build, build, name, watchout, build, check (L10 Practice P2), exam
  Exam line: IoU = |G ∩ P| / (|G| + |P| − |G ∩ P|); Dice = 2|G ∩ P| / (|G| + |P|) = 2·IoU/(1 + IoU). Worked: 6/10 = 0.60 and 12/16 = 0.75. Dice ≥ IoU, same ranking.
- c10 Choosing the mask metric: mIoU, Dice, PQ: why, build, name, check (Mid-sem Q9), exam
  Exam line: mIoU for semantic benchmarks, Dice for medical masks, PQ for panoptic; Dice from IoU: 0.25 → 0.40 (Mid-sem Q9), 0.80 → 0.889.
- c11 Cleaning the mask: morphological closing: why, build, name, exam
  Exam line: Raw masks have holes and ragged edges; closing (dilate then erode, L3) fills them: classical post-processing on a deep model's output.
- c12 DETR and set prediction: why, build, name, watchout, check (L10 worksheet MCQ 14), exam
  Exam line: DETR: a transformer encoder-decoder outputs a fixed set of predictions directly; no anchors, no NMS; Hungarian matching inside the loss (the cost matrix's fourth appearance).
- c13 Decide: type, model and metric: why, build, build, exam
  Exam line: The DECIDE table and practice P3: count cells → instance, Mask R-CNN, Dice; road → semantic, U-Net, mIoU; street scene → panoptic, PQ.
- c14 Recap and the exam card: recap, exam
  Exam line: Contest 1 took three questions from L10 (touching cells, RoIAlign, U-Net vs ResNet skip); mid-sem Q9 tests Dice from IoU.

## Numbers (recomputed in verify_walk.mjs from the drawn stages)

- 256 × 256 × 4 → 65,536 pixel labels; L10 MCQ 1 key 256 × 256 × 3.
- Thresholds 0.20, 0.70, 0.55, 0.40, 0.90 at 0.5 → 0, 1, 1, 0, 1.
- Worked 4 × 4 grids: |G| = |P| = 8, overlap 6, union 10, IoU 0.60, Dice 0.75; wrong union 16 → 0.375.
- P2: |G| = |P| = 5, overlap 4, union 6, IoU 0.667, Dice 0.80 (typed check). S6: Dice 12/18 = 0.667, IoU 0.50.
- Dice = 2·IoU/(1 + IoU): 0.25 → 0.40 (Mid-sem Q9), 0.80 → 0.889.
- RoIAlign example (new numbers, not in the worksheet): sample at (3.4, 5.7), weights 0.18, 0.12, 0.42, 0.28, values 10/20/30/40 → 28.0; RoIPool snap 0.4 cell × stride 16 = 6.4 px.
- Closing on a 7 × 7 grid (new example): dilate fills the centre hole, erode returns the solid 3 × 3 (matches cv2 MORPH_CLOSE).

## Phase D: cold-review fixes

- Terms before their Name-it scene removed: "Mask R-CNN" and "U-Net" in c02, "bilinear" in c03 (now "simple resizing"), "skip" in c03/c04 build (table column renamed "across"), RoIAlign/RoIPool in c06-exam, Dice/IoU in c08-exam, mIoU/PQ in the c10 table (now "mean IoU", "panoptic score").
- Chip/box spacing fixed in c02 and c06; grid labels in c09 moved below the grids; closing caption widened.
- c10-exam lengthened past 40 words.
