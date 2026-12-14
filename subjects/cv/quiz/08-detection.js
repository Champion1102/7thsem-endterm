// Quiz bank for CV block 08 (L8 · Finding objects in images).
// Portal questions first (stems and keys from sources/cv/portal/CV_portal_questions.md; the export keeps
// only stem and answer, so distractors are rebuilt), then L8 worksheet MCQs, then typed numericals.
window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-08-01', block: '08', topic: 'Grid cells and anchor boxes', skill: 'produce', type: 'mcq',
    prompt: 'A YOLO detector uses a 13×13 grid with 3 anchor boxes per cell. How many raw boxes does it predict before any filtering?',
    options: ['169', '39', '507', '1521'],
    answer: 2,
    why: 'Raw boxes = grid × grid × boxes per cell = 13 × 13 × 3 = 507. A confidence threshold and then NMS shrink them to a handful.',
    wrong: { 0: '169 = 13 × 13 counts the cells but forgets the 3 anchors in each.', 1: '39 = 13 × 3 forgets that the grid is 13 by 13.', 3: '1521 = 13 × 13 × 9 uses 9 anchors per cell; the question says 3.' },
    source: 'Contest 1 (YOLO 13×13 grid, 3 anchors)'
  },
  {
    id: 'cv-08-02', block: '08', topic: 'Confidence threshold and non-maximum suppression', skill: 'explain', type: 'mcq',
    prompt: 'Every car in the output gets 2 boxes. The model and the confidence threshold are fine. What should you change?',
    options: ['Raise the NMS IoU threshold', 'Lower the NMS IoU threshold', 'Raise the confidence threshold', 'Retrain the detector with more car images'],
    answer: 1,
    why: 'NMS removes a box only when its IoU with a kept box is above the threshold. Two boxes on one car survive because their IoU is below a too-high threshold. Lowering it makes them count as duplicates.',
    wrong: { 0: 'Raising the threshold makes suppression harder, so even more duplicates survive.', 2: 'Both duplicate boxes are confident; a higher confidence cut would drop real cars first, and the question says it is fine.', 3: 'The model finds the cars correctly; the fault is in post-processing, so retraining is not needed.' },
    source: 'Contest 1 (two boxes on every car)'
  },
  {
    id: 'cv-08-03', block: '08', topic: 'One-stage (YOLO) vs two-stage (Faster R-CNN)', skill: 'recognize', type: 'mcq',
    prompt: 'You must detect small, crowded cells in microscope images. The job runs offline and accuracy matters most. Which detector family?',
    options: ['One-stage (YOLO), because it is the fastest', 'Two-stage (Faster R-CNN), because the region proposal step gives small, crowded objects a second, closer look', 'No detector: use image classification on each image', 'One-stage with a higher NMS threshold, because speed is the bottleneck'],
    answer: 1,
    why: 'Offline means speed hardly matters, and two-stage detectors are more accurate on small, dense objects: the region proposal network (RPN) picks promising regions and the second stage re-examines them at higher effective resolution.',
    wrong: { 0: 'Speed is the one-stage advantage, but the task is offline and accuracy-critical.', 2: 'Classification gives one label per image; counting cells needs a box for every cell.', 3: 'The scenario says accuracy, not speed, is what matters.' },
    source: 'Contest 1 (small crowded cells, offline)'
  },
  {
    id: 'cv-08-04', block: '08', topic: 'Detection output: box, class, confidence', skill: 'recognize', type: 'mcq',
    prompt: 'A classifier and an object detector are both run on an image containing two people and one car. What does each output?',
    options: ['Both output one label for the whole image', 'Classifier: one label for the whole image; detector: one bounding box, one class and one confidence score per detected object', 'Classifier: three labels; detector: three labels with no boxes', 'Detector: one box around all three objects with the label "scene"'],
    answer: 1,
    why: 'A detector does localization (where) and classification (what) for every object: here a list of three rows such as person 0.94, person 0.89, car 0.91, each with its own box.',
    wrong: { 0: 'One label for the whole image is classification only; a detector also says where each object is.', 2: 'A classifier gives one label, and a detector always gives a box per object.', 3: 'Detection outputs one box per object, not one box for the whole scene.' },
    source: 'L8 worksheet MCQ 1'
  },
  {
    id: 'cv-08-05', block: '08', topic: 'Grid cells and anchor boxes', skill: 'explain', type: 'mcq',
    prompt: 'A YOLO detector floods a 416×416 image with thousands of candidate boxes before any filtering. Why is this flooding necessary, and what problem does it immediately create?',
    options: ['It is needed to compute gradients for all regions; the problem is slow backpropagation', 'It covers every possible object location and scale; the problem is that several boxes fire on the same object and must be cleaned up', 'Anchors must tile the image; the problem is that anchors overlap the ground-truth boxes', 'Flooding is not needed for YOLO; only two-stage detectors make many candidates'],
    answer: 1,
    why: 'The model does not know how many objects there are or where, so every grid cell proposes a few boxes. The price is duplicates: many boxes on one object, which the confidence threshold and NMS clean up.',
    wrong: { 0: 'Flooding happens at prediction time; it is not about backpropagation speed.', 2: 'Anchors overlapping ground truth is what we want during training; the problem is duplicate detections.', 3: 'YOLO is one-stage and also floods the image from its grid and anchors.' },
    source: 'L8 worksheet MCQ 2'
  },
  {
    id: 'cv-08-06', block: '08', topic: 'Confidence threshold and non-maximum suppression', skill: 'explain', type: 'mcq',
    prompt: 'Two real objects genuinely overlap (two people hugging). Standard NMS with threshold 0.5 is applied. What goes wrong, and what is the fix?',
    options: ['NMS keeps both because it only removes boxes below the confidence threshold', 'NMS deletes the lower-confidence box as a duplicate even though it is a real second object; Soft-NMS fixes this by lowering that box\'s confidence instead of deleting it', 'NMS cannot compute IoU when ground-truth boxes overlap; use Dice instead', 'NMS keeps the lower-confidence box; reverse the sort order'],
    answer: 1,
    why: 'NMS treats any box whose IoU with a kept box is above the threshold as a duplicate. Two hugging people overlap a lot, so the second person is deleted. Soft-NMS only lowers its score (raising the threshold also helps).',
    wrong: { 0: 'NMS suppresses by IoU overlap; the confidence threshold is a separate earlier step.', 2: 'NMS compares two predicted boxes, not ground truth, and Dice is a mask metric.', 3: 'NMS always keeps the highest-confidence box first; the sort order is not the problem.' },
    source: 'L8 worksheet MCQ 4'
  },
  {
    id: 'cv-08-07', block: '08', topic: 'One-stage (YOLO) vs two-stage (Faster R-CNN)', skill: 'recognize', type: 'mcq',
    prompt: 'Team 1 must detect pedestrians on a live drone feed with a small onboard chip. Team 2 must count overlapping cells in offline microscopy images with maximum accuracy. Which family should each choose?',
    options: ['Drone: two-stage for reliability; microscopy: one-stage for speed', 'Both two-stage, because accuracy always matters more than speed', 'Both one-stage, because modern one-stage detectors have closed the gap', 'Drone: one-stage (YOLO) for real-time speed on limited hardware; microscopy: two-stage (Faster R-CNN) for small overlapping objects'],
    answer: 3,
    why: 'Real-time on a small chip needs one fast pass: one-stage. Offline, accuracy-critical, small and dense objects: two-stage, whose second stage re-examines proposed regions closely.',
    wrong: { 0: 'This reverses both choices.', 1: 'A two-stage detector is too slow for real time on a small onboard chip.', 2: 'The overall gap has narrowed, but two-stage still wins on small, crowded objects.' },
    source: 'L8 worksheet MCQ 5'
  },
  {
    id: 'cv-08-08', block: '08', topic: 'Confidence threshold and non-maximum suppression', skill: 'explain', type: 'mcq',
    prompt: 'The NMS IoU threshold is set to 0.9. A factory defect detector fires 12 overlapping boxes on one large scratch. What happens?',
    options: ['All 12 boxes are suppressed, because only perfect boxes pass 0.9', 'Only the top box is kept, whatever the threshold', 'Most of the 12 boxes survive as separate detections, because their pairwise IoU rarely exceeds 0.9', 'The confidence scores are recalibrated to the 0.9 threshold'],
    answer: 2,
    why: 'A box is removed only if its IoU with the kept box is above 0.9. Boxes on the same scratch may overlap at 0.7–0.8, so they survive and one scratch is counted many times. Too high a threshold keeps duplicates.',
    wrong: { 0: 'A high threshold makes suppression harder, so more boxes survive, not fewer.', 1: 'The threshold decides which neighbours are removed; it is not ignored.', 3: 'Standard NMS keeps or deletes boxes; it does not change scores (Soft-NMS lowers them).' },
    source: 'L8 worksheet MCQ 7'
  },
  {
    id: 'cv-08-09', block: '08', topic: 'Confidence threshold and non-maximum suppression', skill: 'recognize', type: 'mcq',
    prompt: 'IoU is used both inside mAP (L7) and inside NMS (L8). How do the two uses differ?',
    options: ['In mAP, IoU decides whether a predicted box is a TP or FP against the ground truth; in NMS, IoU decides whether two predicted boxes are duplicates', 'In mAP, IoU compares two predicted boxes; in NMS, it compares a prediction with the ground truth', 'They are the same calculation reported two ways', 'NMS uses Dice for detectors; mAP always uses IoU'],
    answer: 0,
    why: 'mAP compares each prediction with a ground-truth box to label it TP or FP. NMS compares two predictions with each other to find duplicates; no ground truth is involved.',
    wrong: { 1: 'This swaps the two uses.', 2: 'The formula is the same but the two boxes being compared are different, and so is the purpose.', 3: 'Dice is a segmentation mask metric; NMS uses IoU between boxes.' },
    source: 'L8 worksheet MCQ 15'
  },
  {
    id: 'cv-08-10', block: '08', topic: 'Grid cells and anchor boxes', skill: 'produce', type: 'input',
    prompt: 'The original YOLO splits the image into a 7×7 grid and predicts 2 boxes per cell. How many raw boxes is that?',
    accept: ['98'],
    why: '7 × 7 × 2 = 98 raw boxes. A confidence threshold (say 0.25) might leave 9, and NMS then collapses the duplicates among them.',
    source: 'L8 Part 2 worked example; S2'
  },
  {
    id: 'cv-08-11', block: '08', topic: 'Confidence threshold and non-maximum suppression', skill: 'produce', type: 'input',
    prompt: 'Run NMS at IoU threshold 0.5. Boxes: A (0.95), B (0.90), C (0.80), D (0.70). IoUs: A-B 0.80, A-C 0.10, A-D 0.15, B-C 0.12, C-D 0.75. Which boxes are kept? Write them as a comma-separated list, e.g. <code>A, B</code>.',
    accept: ['A,C'],
    set: true,
    why: 'Sort: A, B, C, D. Keep A; remove B (0.80 > 0.5); C (0.10) and D (0.15) stay. Keep C; remove D (0.75 > 0.5). Final: A and C, two objects.',
    source: 'L8 Part 3 worked example; MCQ 3'
  },
  {
    id: 'cv-08-12', block: '08', topic: 'Confidence threshold and non-maximum suppression', skill: 'produce', type: 'input',
    prompt: 'Run NMS at IoU threshold 0.5. Boxes: P (0.92), Q (0.85), R (0.78), S (0.60). IoUs: P-Q 0.70, P-R 0.05, P-S 0.08, Q-R 0.10, R-S 0.65. Which boxes are kept? Comma-separated, e.g. <code>P, Q</code>.',
    accept: ['P,R'],
    set: true,
    why: 'Keep P; remove Q (0.70 > 0.5). Next highest left is R: keep it; remove S (0.65 > 0.5). Final: P and R. Q-R = 0.10 is never used, because Q was already removed.',
    source: 'L8 Practice P1; MCQ 6'
  }
);
