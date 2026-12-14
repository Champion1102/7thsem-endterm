window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-11-01', block: '11', topic: 'Small data: transfer learning and domain-valid augmentation', skill: 'recognize', type: 'mcq',
    prompt: 'Which augmentation is <b>NOT</b> valid for a chest X-ray classifier?',
    options: ['Small random rotation (about ±10°)', 'Brightness and contrast jitter', 'Horizontal flip', 'Small random crop'],
    answer: 2,
    why: 'An augmentation is valid only if the label survives it. A horizontal flip swaps left and right anatomy (laterality): the heart moves to the wrong side, so the image no longer shows a real patient.',
    wrong: { 0: 'Patients are positioned slightly differently in real scans, so small rotations are a true invariance.', 1: 'Exposure varies between scans and machines; brightness and contrast jitter imitate that.', 3: 'Small crops change framing, not anatomy, so the label survives.' },
    source: 'Contest 1 (augmentation not valid for chest X-ray)'
  },
  {
    id: 'cv-11-02', block: '11', topic: 'Class imbalance: resampling, class weights, focal loss, threshold moving', skill: 'produce', type: 'mcq',
    prompt: 'A defect classifier has 800 normal and 200 defect images. Using balanced class weights <code>w = N / (K × n)</code>, what are the weights?',
    options: ['normal 0.625, defect 2.5 (ratio 4 : 1)', 'normal 0.8, defect 0.2', 'normal 2.5, defect 0.625', 'normal 1.0, defect 4.0'],
    answer: 0,
    why: 'N = 1000, K = 2. w(normal) = 1000 / (2 × 800) = 0.625; w(defect) = 1000 / (2 × 200) = 2.5. The ratio 4 : 1 is the inverse of the counts 800 : 200, so each class contributes equally to the loss.',
    wrong: { 1: 'These are the class frequencies, not weights; they would favour the majority even more.', 2: 'Swapped: the rare class must get the bigger weight.', 3: 'The ratio is right but the formula N / (K × n) gives 0.625 and 2.5, not 1 and 4.' },
    source: 'L12 checkpoint Q33'
  },
  {
    id: 'cv-11-03', block: '11', topic: 'Class imbalance: resampling, class weights, focal loss, threshold moving', skill: 'produce', type: 'mcq',
    prompt: 'Focal loss with γ = 2 is applied to an easy example (p<sub>t</sub> = 0.9) and a hard one (p<sub>t</sub> = 0.2). What fraction of its cross-entropy loss does each keep?',
    options: ['easy 0.81, hard 0.04', 'easy 0.45, hard 0.10', 'easy 0.01, hard 0.64', 'easy 0.01, hard 0.04'],
    answer: 2,
    why: 'The modulating factor is (1 − p<sub>t</sub>)<sup>γ</sup>, with p<sub>t</sub> the confidence on the true class. Easy: (0.1)² = 0.01 (1% kept). Hard: (0.8)² = 0.64 (64% kept). Easy examples almost vanish; hard ones dominate.',
    wrong: { 0: 'That squares p<sub>t</sub> instead of (1 − p<sub>t</sub>), which would silence the hard example: the opposite of focal loss.', 1: 'Dividing by γ is not the focal formula.', 3: 'For the hard example 1 − 0.2 = 0.8, so the factor is 0.64; p<sub>t</sub> is not flipped first.' },
    source: 'L11 worksheet MCQ 3'
  },
  {
    id: 'cv-11-04', block: '11', topic: 'Class imbalance: resampling, class weights, focal loss, threshold moving', skill: 'recognize', type: 'mcq',
    prompt: 'A pneumonia screening model uses a 0.5 threshold. The clinic wants to miss as few pneumonia cases as possible, even if some healthy patients get flagged. What change, and what is the trade-off?',
    options: ['Raise the threshold to 0.7; fewer misses', 'Lower the threshold to 0.3; precision rises, recall unchanged', 'Predict everyone positive; recall 1.0 with no trade-off', 'Lower the threshold to 0.3; recall rises, precision falls'],
    answer: 3,
    why: 'A lower threshold calls more cases positive. More true positives are caught (recall up), but more healthy patients are flagged (precision down). It is the free, first fix for a rare-but-critical class.',
    wrong: { 0: 'Raising the threshold predicts fewer positives, so more cases are missed.', 1: 'More positive predictions add false positives, so precision falls, and recall changes.', 2: 'Calling everyone positive makes precision collapse to the base rate; the model becomes useless.' },
    source: 'L11 worksheet MCQ 4'
  },
  {
    id: 'cv-11-05', block: '11', topic: 'Class imbalance: resampling, class weights, focal loss, threshold moving', skill: 'explain', type: 'mcq',
    prompt: 'A retinal classifier is 98.5% accurate on a test set that is 98% healthy. Recall on the disease class is 0.12. A colleague suggests a lower learning rate. What is the real villain and the first fix?',
    options: ['Small data; collect more diseased images first', 'Class imbalance; move the threshold down and report per-class recall or F1', 'Class imbalance; raise the learning rate', 'Distribution shift; get a test set from another hospital'],
    answer: 1,
    why: 'High accuracy with near-zero recall on the rare class is the imbalance signature: "always healthy" already scores 98%. The cheapest fix is free: lower the threshold, and stop reporting accuracy (use per-class recall, F1 or PR-AUC).',
    wrong: { 0: 'More data may help later, but the symptom points to imbalance, and the threshold costs nothing.', 2: 'The learning rate is a training-stability knob; it does not change class frequency.', 3: 'Nothing in the evidence shows a deployment mismatch; the test set itself is imbalanced.' },
    source: 'L11 worksheet MCQ 6'
  },
  {
    id: 'cv-11-06', block: '11', topic: 'Small data: transfer learning and domain-valid augmentation', skill: 'explain', type: 'mcq',
    prompt: 'A hospital has 400 labelled dermoscopy images. A team member proposes training ResNet-50 from random initialisation with heavy dropout. What is wrong, and what should they do?',
    options: ['Nothing: dropout is the main small-data defence', 'They should use k-fold validation before choosing an architecture', 'They should add horizontal flips and colour jitter before dropout', 'It ignores transfer learning: start from a pretrained backbone and fine-tune with a low learning rate and heavy regularization'],
    answer: 3,
    why: '400 images cannot teach good features from scratch; the model will overfit. Transfer learning is the first move: start from ImageNet weights, freeze more on smaller data, and fine-tune with low LR (learning rate) plus regularization.',
    wrong: { 0: 'Dropout helps, but on random weights with 400 images it cannot replace pretrained features.', 1: 'Cross-validation is good practice for small data but does not fix training from scratch.', 2: 'Heavy colour jitter is risky for skin lesions (colour is diagnostic), and it still leaves the from-scratch mistake.' },
    source: 'L11 worksheet MCQ 7'
  },
  {
    id: 'cv-11-07', block: '11', topic: 'Small data: transfer learning and domain-valid augmentation', skill: 'explain', type: 'mcq',
    prompt: 'A new team member applies random flips, brightness jitter and random crops to <b>both the training and the validation sets</b>, to "make evaluation more robust". What is wrong?',
    options: ['Nothing; it gives a more conservative score', 'It is fine for flips but not for crops', 'Augmenting validation leaks and inflates the metric; the validation images no longer represent real deployment data', 'It is only wrong if the test set is augmented too'],
    answer: 2,
    why: 'The rule is: augment train only. Validation must look like real deployment data, or the score stops measuring what the model will actually face, and it usually comes out inflated.',
    wrong: { 0: 'It makes the number unreliable and usually higher, not more conservative.', 1: 'The type of transform does not matter; validation is never augmented.', 3: 'Validation and test are both evaluation sets; neither is augmented.' },
    source: 'L11 worksheet MCQ 12'
  },
  {
    id: 'cv-11-08', block: '11', topic: 'Small data: transfer learning and domain-valid augmentation', skill: 'explain', type: 'mcq',
    prompt: 'A team has 500 labelled satellite images and one 80/20 split. Validation F1 swings by 0.12 between two runs that differ only in the random seed. What does this show?',
    options: ['A data-loader bug', 'The 100-image validation set is too small to be reliable; use k-fold cross-validation', 'The model underfits; add layers', 'The split is imbalanced; stratify it once and rerun'],
    answer: 1,
    why: 'With only 100 validation images, which images land in the split decides the score. k-fold cross-validation rotates the validation fold so every image is used once, and averages the k scores.',
    wrong: { 0: 'Different seeds legitimately give different results; that is not a bug.', 2: 'The swing comes from the split, not from model capacity.', 3: 'A stratified 100-image split is still only 100 images and still noisy.' },
    source: 'L11 worksheet MCQ 14'
  },
  {
    id: 'cv-11-09', block: '11', topic: 'Occlusion', skill: 'explain', type: 'mcq',
    prompt: 'A shelf detector trained on clean product images fails when products are partly hidden behind dividers. A colleague suggests lowering the confidence threshold. Is that the right fix?',
    options: ['No: it adds false positives without teaching partial objects; train with synthetic occlusion (random erasing / cutout) and tune NMS for overlaps', 'Yes: it is the cheapest lever and raises recall', 'No: the only fix is to retrain from scratch on new photos', 'Yes: the objects are visible, the cutoff is just too strict'],
    answer: 0,
    why: 'The model never learned what half-hidden products look like, so a lower cutoff mostly fires on background. Occlusion is fought with cutout-style augmentation, temporal tracking in video, and NMS tuning (or Soft-NMS) when real objects overlap.',
    wrong: { 1: 'Threshold moving fixes imbalance, not missing knowledge of partial objects.', 2: 'Fine-tuning a pretrained model with occluded examples works; from scratch is unnecessary.', 3: 'Partial visibility does not mean the score on that region is useful without training on partial objects.' },
    source: 'L11 worksheet MCQ 13'
  },
  {
    id: 'cv-11-10', block: '11', topic: 'Hybrid classical + deep pipelines', skill: 'recognize', type: 'mcq',
    prompt: 'A factory pipeline uses histogram equalization before a fine-tuned ResNet, and morphological opening on the predicted defect mask. Lighting changes through the day. Which principle is this, and which villain does the equalization target?',
    options: ['Cost-matrix thread; class imbalance', 'Lineage thread; missing batch normalization', 'Hybrid pipeline; class imbalance', 'Hybrid pipeline; distribution shift, by normalising illumination before the deep core'],
    answer: 3,
    why: 'Classical pre-processing (equalization) and post-processing (opening) wrapped around a learned core is the hybrid pipeline. Equalization evens out brightness, so day-to-night lighting changes (a distribution shift) matter less to the model.',
    wrong: { 0: 'The cost-matrix thread is about matching two sets; equalization changes pixel intensities, not class counts.', 1: 'Equalization is a classical image operation unrelated to batch normalization.', 2: 'Equalization works on pixel values; it cannot change how many defect images there are.' },
    source: 'L11 worksheet MCQ 8'
  },
  {
    id: 'cv-11-11', block: '11', topic: 'Class imbalance: resampling, class weights, focal loss, threshold moving', skill: 'explain', type: 'mcq',
    prompt: 'A fraud model on data with 0.5% fraud reports ROC-AUC = 0.96. A reviewer demands PR-AUC instead. Why is the reviewer right?',
    options: ['ROC-AUC rewards ranking the huge number of easy negatives; PR-AUC uses precision and recall, which track the rare positive class', 'ROC-AUC is harder to compute, so there may be an arithmetic error', 'PR-AUC is always higher under imbalance', 'ROC-AUC is defined only for multi-class problems'],
    answer: 0,
    why: 'ROC uses the false-positive rate, whose denominator is the huge count of true negatives, so many false alarms barely move it. Precision counts false alarms against predicted positives, so a weak rare-class model cannot hide.',
    wrong: { 1: 'Both are easy to compute; correctness is not the problem.', 2: 'PR-AUC is usually lower (more honest) under imbalance, not higher.', 3: 'ROC-AUC is the standard binary metric; fraud vs not fraud is binary.' },
    source: 'L11 worksheet MCQ 9'
  },
  {
    id: 'cv-11-12', block: '11', topic: 'Distribution shift', skill: 'explain', type: 'mcq',
    prompt: 'A model scores well on validation but fails in production. Which list gives the four most likely causes with a test for each?',
    options: ['Underfitting, wrong architecture, bad augmentation, hardware mismatch', 'Overfitting, distribution shift, class imbalance, low learning rate', 'Train/val leak (re-split by source); distribution shift (compare train vs production input statistics); wrong metric hiding the failure (recompute per-class recall / PR-AUC); overfitting a small val set (cross-validate, inspect with Grad-CAM)', 'Leak, shift, imbalance (reweight), low capacity (add layers)'],
    answer: 2,
    why: 'This is the L12 answer key A39. Each cause comes with a way to test it: re-split cleanly, compare input statistics, recompute an imbalance-honest metric, and cross-validate while inspecting failures.',
    wrong: { 0: 'Underfitting would show as poor validation too, and these are not the key\'s causes.', 1: 'A low learning rate shows up in training, not only in production.', 3: 'The last two are fixes, not diagnostic tests, and "add layers" is not one of the causes.' },
    source: 'L12 worksheet MCQ 9 (checkpoint Q39)'
  },
  {
    id: 'cv-11-13', block: '11', topic: 'Hybrid classical + deep pipelines', skill: 'explain', type: 'mcq',
    prompt: 'What does the hybrid-pipeline principle add that neither classical CV nor deep learning gives alone?',
    options: ['Formal accuracy guarantees that make the pipeline certifiable', 'Higher leaderboard scores than any pure deep model', 'Cheap classical pre-processing handles shift and normalisation before the deep core, and classical post-processing enforces structure (holes, duplicates) the network\'s loss does not; together they work within a real data and compute budget', 'Mainly lower latency, by moving work from the GPU to the CPU'],
    answer: 2,
    why: 'Classical stages are cheap, need no data, are interpretable and run on the edge; the learned core does the perception too complex to hand-code. Each stage does what it is best at.',
    wrong: { 0: 'Classical steps give no formal correctness guarantees.', 1: 'The point is robustness on real data, not leaderboard scores.', 3: 'Speed is a side benefit; deployment speed is the L19–L20 topic.' },
    source: 'L11 worksheet MCQ 15'
  },
  {
    id: 'cv-11-14', block: '11', topic: 'Class imbalance: resampling, class weights, focal loss, threshold moving', skill: 'produce', type: 'input',
    prompt: '900 normal images and 100 defect images (2 classes). Using <code>w = N / (K × n)</code>, what is the weight of the <b>defect</b> class?',
    accept: ['5', '5.0', '5.000'],
    why: 'N = 1000, K = 2, n = 100: w = 1000 / 200 = 5.000. The normal weight is 1000 / 1800 = 0.556, so the ratio is 9 : 1, the inverse of 900 : 100.',
    source: 'L11 Part 2 worked example'
  },
  {
    id: 'cv-11-15', block: '11', topic: 'Class imbalance: resampling, class weights, focal loss, threshold moving', skill: 'produce', type: 'input',
    prompt: 'Focal loss, γ = 2. An easy example has p<sub>t</sub> = 0.95. What is its modulating factor (1 − p<sub>t</sub>)<sup>γ</sup>?',
    accept: ['0.0025', '.0025', '2.5e-3'],
    why: '(1 − 0.95)² = 0.05² = 0.0025. A hard example with p<sub>t</sub> = 0.30 keeps (0.70)² = 0.49, about 196 times more.',
    source: 'L11 Practice P1(b)'
  },
  {
    id: 'cv-11-16', block: '11', topic: 'Class imbalance: resampling, class weights, focal loss, threshold moving', skill: 'produce', type: 'input',
    prompt: 'Scores: G = 0.88 (positive), H = 0.52 (positive), I = 0.49 (negative), J = 0.46 (positive), K = 0.31 (negative). Choose the highest threshold that reaches recall = 1.0. What is the <b>precision</b> at that threshold?',
    accept: ['0.75', '.75', '3/4', '75%'],
    why: 'The lowest positive is J = 0.46, so the threshold is 0.46. Predicted positive: G, H, I, J. TP = 3, FP = 1 (I). Precision = 3/4 = 0.75.',
    source: 'L11 Practice P1(c)'
  },
  {
    id: 'cv-11-17', block: '11', topic: 'Class imbalance: resampling, class weights, focal loss, threshold moving', skill: 'produce', type: 'input',
    prompt: 'Six samples ranked by score: A 0.92 (P), B 0.61 (P), C 0.48 (N), D 0.45 (P), E 0.30 (N), F 0.10 (N). What is the <b>recall</b> at threshold 0.50? (two decimals)',
    accept: ['0.67', '.67', '2/3', '0.667'],
    why: 'At 0.50 only A and B are predicted positive. Positives are A, B, D, so TP = 2 and FN = 1 (D). Recall = 2/3 = 0.67, precision = 2/2 = 1.00. Lowering to 0.44 gives recall 1.00 and precision 0.75.',
    source: 'L11 Part 2 threshold example'
  }
);
