// Quiz bank for CV block 07 (L7 · Measuring whether it works).
// Portal questions first (stems and keys from sources/cv/portal/CV_portal_questions.md; the portal
// export keeps only the stem and the right answer, so the distractors are rebuilt), then L7 worksheet
// MCQs, then typed numericals. Every number recomputed in the scratchpad.
window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-07-01', block: '07', topic: 'Confusion matrix: precision, recall, F1, specificity', skill: 'recognize', type: 'mcq',
    prompt: 'A factory inspection model rejects parts it thinks are defective. False alarms are costly: every false alarm throws away a good part. Which metric should you focus on?',
    options: ['Recall = TP/(TP+FN)', 'Precision = TP/(TP+FP)', 'Accuracy = (TP+TN)/total', 'Specificity = TN/(TN+FP)'],
    answer: 1,
    why: 'A false alarm is a false positive (FP). Precision = TP/(TP+FP) asks "of the parts I rejected, how many were really defective?", so it is the metric that punishes false alarms.',
    wrong: { 0: 'Recall punishes misses (FN): defective parts that slipped through. The question says the costly error is the false alarm.', 2: 'Accuracy mixes all errors together and is inflated by the many good parts on imbalanced factory data.', 3: 'Specificity is about clearing good parts in general; the worksheet\'s rule for "false alarms are costly" is precision, which measures how trustworthy each rejection is.' },
    source: 'Mid-sem Q2 (reused in Contest 1)'
  },
  {
    id: 'cv-07-02', block: '07', topic: 'Dice vs IoU', skill: 'produce', type: 'mcq',
    prompt: 'A segmentation mask has IoU = 0.25 with the ground truth. What is its Dice score?',
    options: ['0.25', '0.50', '0.40', '0.125'],
    answer: 2,
    why: 'Dice = 2·IoU/(1 + IoU) = 0.50/1.25 = 0.40. Dice is always at least IoU for the same overlap, because it doubles the intersection and does not subtract it in the denominator.',
    wrong: { 0: 'Dice equals IoU only at 0 and 1; in between Dice is higher.', 1: 'Just doubling IoU forgets the (1 + IoU) in the denominator.', 3: 'Halving goes the wrong way: Dice is larger than IoU, not smaller.' },
    source: 'Mid-sem Q9 (reused in Contest 1)'
  },
  {
    id: 'cv-07-03', block: '07', topic: 'Precision-recall curve, AP and mAP', skill: 'explain', type: 'mcq',
    prompt: 'How does a detector\'s <code>mAP@0.5:0.95</code> compare with its <code>mAP@0.5</code>?',
    options: ['Higher, because it averages over more thresholds', 'Equal, because the same boxes are scored', 'Lower, because the stricter IoU thresholds also demand tightly aligned boxes', 'It cannot be compared, because they use different classes'],
    answer: 2,
    why: 'mAP@0.5:0.95 averages mAP over IoU thresholds 0.5, 0.55, … 0.95. A box with IoU 0.6 is a true positive at 0.5 but a false positive at 0.75 and above, so the average can only be lower or equal.',
    wrong: { 0: 'Averaging over more thresholds adds stricter ones, which can only remove true positives.', 1: 'The boxes are the same, but what counts as a true positive changes with the IoU threshold.', 3: 'Both average over the same classes; only the IoU thresholds differ.' },
    source: 'Mid-sem Q10 (reused in Contest 1)'
  },
  {
    id: 'cv-07-04', block: '07', topic: 'Accuracy and class imbalance', skill: 'explain', type: 'mcq',
    prompt: 'A cancer-screening model scores 99% accuracy on a dataset with 990 healthy and 10 cancer scans. A model that predicts \'healthy\' for every scan also scores 99%. What does this reveal about accuracy on imbalanced data?',
    options: ['Accuracy is reliable here because 99% is very high regardless of class balance', 'Accuracy hides the errors that matter: the lazy model catches zero cancers yet scores identically to a useful model', 'The dataset needs more cancer scans before any metric is trustworthy', 'Accuracy misleads only when classes are exactly 50/50; extreme imbalance actually makes it more reliable'],
    answer: 1,
    why: 'Always saying "healthy" gets 990 of 1000 right = 99% and catches 0 of 10 cancers. Accuracy collapses every error into one number, so on imbalanced data it cannot tell a useful model from a lazy majority guesser.',
    wrong: { 0: 'A high number means nothing until you know whether the rare class is ever caught: here recall on cancer is 0.', 2: 'More data helps training but does not fix the metric\'s blindness to rare-class errors.', 3: 'It is the other way round: the more imbalanced the data, the higher the lazy baseline and the worse accuracy misleads.' },
    source: 'L7 worksheet MCQ 1'
  },
  {
    id: 'cv-07-05', block: '07', topic: 'Choosing the metric for the task', skill: 'recognize', type: 'mcq',
    prompt: 'A tumour-screening model and a spam filter each have precision = 0.70 and recall = 0.50. Which metric should each team prioritise, and why?',
    options: ['Both should optimise precision: false alarms waste doctor and user time equally', 'Both should optimise F1 because it always balances both errors equally well', 'Tumour team: precision (false alarms cause unnecessary biopsies); spam team: recall (missing spam is annoying)', 'Tumour team: recall (a missed tumour is fatal); spam team: precision (a deleted real email is the expensive error)'],
    answer: 3,
    why: 'Pick the metric whose error is costlier. A missed tumour can kill, so the tumour team optimises recall. A spam filter that deletes real mail costs the user dearly, so the spam team optimises precision.',
    wrong: { 0: 'The cost of a false alarm is very different in the two settings, so one rule for both is wrong.', 1: 'F1 fits when both errors matter about equally; here each team has one clearly worse error.', 2: 'This reverses both: a missed tumour is far worse than a biopsy, and deleting real mail is worse than letting some spam through.' },
    source: 'L7 worksheet MCQ 3'
  },
  {
    id: 'cv-07-06', block: '07', topic: 'Confusion matrix: precision, recall, F1, specificity', skill: 'explain', type: 'mcq',
    prompt: 'A chest X-ray pneumonia classifier reports precision = 0.95 and recall = 0.40. A radiologist asks: "What is this model actually doing?" Which plain-language description is correct?',
    options: ['The model flags most pneumonia cases and almost never raises a false alarm', 'When the model raises an alarm it is almost always right, but it misses 60% of real pneumonia cases', 'The model is wrong 5% of the time on healthy patients and 60% of the time on sick ones', 'The model has good overall accuracy because 0.95 and 0.40 average to 0.675'],
    answer: 1,
    why: 'Precision 0.95: 95% of its alarms are real pneumonia. Recall 0.40: it catches only 40% of real cases, so 60% are missed. A cautious model: few false alarms, many misses.',
    wrong: { 0: '"Flags most cases" would need high recall; recall here is only 0.40.', 2: '1 − precision is the share of alarms that are wrong, not the error rate on healthy patients.', 3: 'Averaging precision and recall does not give accuracy; even their proper combination, F1, is only about 0.56.' },
    source: 'L7 worksheet MCQ 7'
  },
  {
    id: 'cv-07-07', block: '07', topic: 'Precision-recall curve, AP and mAP', skill: 'explain', type: 'mcq',
    prompt: 'A pedestrian detector scores 0.72 mAP@0.5 but only 0.41 mAP@0.5:0.95. What does this gap reveal about the detector?',
    options: ['It localises objects well enough to clear the loose 0.5 IoU threshold, but its boxes are not tight enough for the stricter thresholds', 'The model overfits: the gap shows high train accuracy and low validation accuracy', 'It does worse on rare pedestrian classes because mAP@0.5:0.95 averages over more classes', 'The gap is normal and means nothing; all detectors score lower at mAP@0.5:0.95 by definition'],
    answer: 0,
    why: 'mAP@0.5:0.95 averages over IoU thresholds up to 0.95. A big drop means many boxes pass at IoU 0.5 but fail at 0.75–0.95: the detector finds pedestrians but draws loose boxes.',
    wrong: { 1: 'Overfitting is a train-vs-validation gap (L5). This gap is between two IoU thresholds on the same data.', 2: 'Both versions average over the same classes; only the IoU thresholds differ.', 3: 'It is always lower, but the size of the gap tells you about box tightness, so it is not meaningless.' },
    source: 'L7 worksheet MCQ 8'
  },
  {
    id: 'cv-07-08', block: '07', topic: 'IoU', skill: 'explain', type: 'mcq',
    prompt: 'What does raising the IoU threshold from 0.5 to 0.75 do to mAP, and why?',
    options: ['mAP rises because stricter thresholds reward only high-quality detections', 'mAP falls because detections that counted as TP are reclassified as FP, lowering precision and recall at every confidence level', 'mAP is unaffected because mAP averages over confidence thresholds, not IoU thresholds', 'mAP falls only for small objects; large objects are unaffected'],
    answer: 1,
    why: 'A box with IoU 0.6 was a true positive at 0.5 and becomes a false positive at 0.75 (and its object becomes a miss). Fewer TPs and more FPs push the whole PR curve down, so AP per class and mAP fall.',
    wrong: { 0: 'A stricter threshold only relabels the same boxes; it cannot make the model draw better ones.', 2: 'The IoU threshold decides TP vs FP before the confidence sweep, so changing it changes mAP.', 3: 'Every box with IoU between 0.5 and 0.75 is affected, whatever its size.' },
    source: 'L7 worksheet MCQ 12'
  },
  {
    id: 'cv-07-09', block: '07', topic: 'Precision-recall curve, AP and mAP', skill: 'recognize', type: 'mcq',
    prompt: 'In the correct order, how is mAP computed from a detector\'s confidence scores?',
    options: ['Sort boxes by confidence, pick the top-K, label TP or FP by IoU, compute precision at K, average over K', 'Compute IoU for every predicted box, average all IoU values per class, then average across classes', 'Fix an IoU threshold, label each box TP or FP, sweep the confidence threshold to build a PR curve, take AP as the area under it, average AP over classes', 'Label each box TP or FP at confidence 0.5, build a confusion matrix, compute F1 per class, average the F1 scores'],
    answer: 2,
    why: 'The chain is: IoU threshold → TP/FP → sweep confidence → precision-recall curve → area under it = AP for one class → average over classes = mAP.',
    wrong: { 0: 'Precision-at-K is a retrieval metric; mAP uses the whole curve, not one cut at K.', 1: 'Averaging raw IoU ignores the confidence ranking and the precision-recall trade-off.', 3: 'One confidence threshold gives one point; mAP integrates over all thresholds.' },
    source: 'L7 worksheet MCQ 14'
  },
  {
    id: 'cv-07-10', block: '07', topic: 'Choosing the metric for the task', skill: 'recognize', type: 'mcq',
    prompt: 'You have not yet chosen an operating threshold for a classifier and want one number for how well it ranks positives above negatives. What do you report?',
    options: ['F1 at threshold 0.5', 'ROC-AUC', 'Accuracy', 'Dice'],
    answer: 1,
    why: 'ROC-AUC (area under the receiver operating characteristic curve) is threshold-free: it is the chance that a random positive is scored above a random negative. Once a threshold is fixed, report precision, recall and F1 there.',
    wrong: { 0: 'F1 is computed at one threshold, which you have not chosen yet.', 2: 'Accuracy also needs a threshold and misleads on imbalanced data.', 3: 'Dice scores mask overlap in segmentation, not ranking quality.' },
    source: 'L7 worksheet MCQ 11 (adapted)'
  },
  {
    id: 'cv-07-11', block: '07', topic: 'Confusion matrix: precision, recall, F1, specificity', skill: 'produce', type: 'input',
    prompt: 'A defect detector gives TP = 45, FP = 5, FN = 15, TN = 935. Compute its F1 score to 2 decimals.',
    accept: ['0.82'],
    why: 'Precision = 45/50 = 0.90, recall = 45/60 = 0.75, F1 = 2·0.90·0.75/(0.90 + 0.75) = 1.35/1.65 ≈ 0.82. A miss ships a broken product, so recall (0.75) is the metric to improve.',
    source: 'L7 Practice P1'
  },
  {
    id: 'cv-07-12', block: '07', topic: 'Confusion matrix: precision, recall, F1, specificity', skill: 'produce', type: 'input',
    prompt: 'A cancer model has TP = 8, FN = 2, FP = 30, TN = 960. What is its precision, to 2 decimals?',
    accept: ['0.21'],
    why: 'Precision = TP/(TP + FP) = 8/38 ≈ 0.21. Recall is 8/10 = 0.80 and accuracy is 968/1000 = 96.8%, which still hides that most alarms are false.',
    source: 'L7 Part 2 worked example'
  },
  {
    id: 'cv-07-13', block: '07', topic: 'IoU', skill: 'produce', type: 'input',
    prompt: 'A ground-truth box is 6×4 (area 24). A predicted box is 6×6 (area 36). They overlap in a 3×4 region. What is the IoU (2 decimals)? Does it count as a TP at 0.5?',
    accept: ['0.25'],
    why: 'Intersection = 3×4 = 12. Union = 24 + 36 − 12 = 48. IoU = 12/48 = 0.25, below 0.5, so it is a false positive, not a correct detection.',
    source: 'L7 Practice P2'
  },
  {
    id: 'cv-07-14', block: '07', topic: 'IoU', skill: 'produce', type: 'input',
    prompt: 'Two 4×4 boxes (area 16 each) overlap in a 2×4 region. What is their IoU, to 2 decimals?',
    accept: ['0.33'],
    why: 'Intersection = 8. Union = 16 + 16 − 8 = 24. IoU = 8/24 ≈ 0.33. A common slip is 8/32 = 0.25, which forgets to subtract the intersection from the union.',
    source: 'L7 Part 3 worked example'
  },
  {
    id: 'cv-07-15', block: '07', topic: 'Dice vs IoU', skill: 'produce', type: 'input',
    prompt: 'A predicted mask has 200 pixels, the ground-truth mask 150 pixels, and they overlap in 120 pixels. What is the Dice coefficient, to 2 decimals?',
    accept: ['0.69'],
    why: 'Dice = 2·120/(200 + 150) = 240/350 ≈ 0.69. IoU is 120/(200 + 150 − 120) = 120/230 ≈ 0.52. Dice is always at least IoU for the same overlap.',
    source: 'L7 Practice P3'
  },
  {
    id: 'cv-07-16', block: '07', topic: 'Precision-recall curve, AP and mAP', skill: 'produce', type: 'input',
    prompt: 'One class has 4 real objects. A detector\'s boxes, sorted by confidence and labelled by IoU, are: TP, TP, FP, TP, FP. Using interpolated precision, AP = Σ (recall step × best precision at that recall or beyond). What is AP, to 2 decimals?',
    accept: ['0.69'],
    why: 'Recall rises in steps of 0.25 at boxes 1, 2 and 4. Best precision from there on: 1.00, 1.00, 0.75 (3 of 4). AP = 0.25·1 + 0.25·1 + 0.25·0.75 = 0.6875 ≈ 0.69. Recall stops at 0.75 because one object is never found.',
    source: 'new (L7 Part 3 PR-curve idea)'
  }
);
