window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-05-01', block: '05', topic: 'Reading training and validation curves', skill: 'explain', type: 'mcq',
    prompt: 'Two image classifiers both reach 99% training accuracy. Model X gets 90% on the validation set; model Y gets 70%. Which should you deploy?',
    options: [
      'Y, because it must have trained harder',
      'X, because its train-to-validation gap is smaller, so it generalizes better to new images',
      'Either, because their training accuracy is the same',
      'Neither, because both are overfitting'
    ],
    answer: 1,
    why: 'Validation accuracy estimates performance on unseen images. The gap is 99 − 90 = 9 points for X and 99 − 70 = 29 for Y. Y has memorized training-specific cues; X generalizes, so deploy X.',
    wrong: {
      0: 'Both have the same training accuracy; Y\'s low validation score shows memorization, not better training.',
      2: 'Training accuracy can be high purely through memorization; it cannot tell them apart.',
      3: 'A 9-point gap is acceptable, and the question asks which is better: X clearly is.'
    },
    source: 'Mid-sem Q8 (also Contest 1)'
  },
  {
    id: 'cv-05-02', block: '05', topic: 'The training loop: forward, loss, backward, update', skill: 'produce', type: 'mcq',
    prompt: 'A single weight w = 0.5 sees input x = 4 with target y = 6. Loss = (wx − y)², learning rate 0.01. What is w after one gradient-descent step?',
    options: ['0.18', '0.66', '0.82', '0.50'],
    answer: 2,
    why: 'pred = 0.5 · 4 = 2. Gradient = 2 · (2 − 6) · 4 = −32. Update: w = 0.5 − 0.01 · (−32) = 0.5 + 0.32 = 0.82. The prediction was too low, so the weight goes up.',
    wrong: {
      0: '0.18 = 0.5 − 0.32: the step was added the wrong way. Subtracting a negative gradient raises w.',
      1: '0.66 comes from dropping the factor 2 (gradient −16). dL/dw = 2(pred − y)x.',
      3: 'The gradient is not zero (the prediction 2 is far from 6), so w must change.'
    },
    source: 'Mid-sem Q14 (also Contest 1)'
  },
  {
    id: 'cv-05-03', block: '05', topic: 'Regularization: augmentation, dropout, weight decay, early stopping', skill: 'explain', type: 'mcq',
    prompt: 'A pneumonia classifier scores very well on its training X-rays, but you find it relies on a hospital watermark in the image corner. Which fix attacks this most directly?',
    options: [
      'Train for more epochs',
      'Image augmentation such as random crops and shifts, so the watermark moves or disappears and stops predicting the label',
      'Raise the learning rate',
      'Use a deeper network'
    ],
    answer: 1,
    why: 'The model learned an incidental cue that happens to go with the label in training. Augmentation randomly crops and shifts each image every epoch, so the watermark is no longer in a fixed place and cannot be memorized; the disease pattern stays, so the model must learn it.',
    wrong: {
      0: 'More epochs let the model memorize the watermark even harder.',
      2: 'The learning rate sets step size; it does nothing to the cue and may make training diverge.',
      3: 'A deeper network has more capacity to memorize the shortcut.'
    },
    source: 'Mid-sem Q19 (also Contest 1)'
  },
  {
    id: 'cv-05-04', block: '05', topic: 'The training loop: forward, loss, backward, update', skill: 'recognize', type: 'mcq',
    prompt: 'What is the correct order of the four moves in one training step?',
    options: ['Backward, Forward, Loss, Update', 'Forward, Backward, Loss, Update', 'Loss, Forward, Update, Backward', 'Forward, Loss, Backward, Update'],
    answer: 3,
    why: 'You must predict (forward) before you can measure the error (loss); backpropagation (backward) needs that loss to compute the gradient; the update uses the gradient.',
    wrong: {
      0: 'Backward needs a loss, which needs a prediction, so it cannot come first.',
      1: 'Backward needs the loss value, so loss must come before backward.',
      2: 'The loss needs a prediction, and the update needs a gradient from backward.'
    },
    source: 'L5 worksheet MCQ 1'
  },
  {
    id: 'cv-05-05', block: '05', topic: 'Overfitting, underfitting and divergence', skill: 'recognize', type: 'mcq',
    prompt: 'A CIFAR-10 run: train loss falls to 0.08 while validation loss falls to 0.40 and then climbs steadily to 0.75 over the next 30 epochs. Which signature is this?',
    options: ['Diverge', 'Stagnate', 'Overfit', 'Healthy'],
    answer: 2,
    why: 'Train keeps improving while validation turns and worsens: the gap widens. That is the textbook overfitting signature. Fix with augmentation, dropout, weight decay or early stopping.',
    wrong: {
      0: 'Divergence is the loss exploding upward (often to NaN) within a few steps; here train loss keeps falling.',
      1: 'Stagnation is both curves flat from the start; here both moved a lot.',
      3: 'Healthy runs keep the two curves close; a rising validation loss is not healthy.'
    },
    source: 'L5 worksheet MCQ 3'
  },
  {
    id: 'cv-05-06', block: '05', topic: 'Overfitting, underfitting and divergence', skill: 'explain', type: 'mcq',
    prompt: 'A 10-class CIFAR-10 model logs train loss 2.30 and validation loss 2.29 for 20 epochs with no movement (ln 10 = 2.30). What is happening and what is the best first fix?',
    options: [
      'Overfit: add weight decay',
      'Stagnate: the model guesses uniformly; raise the learning rate or check that data, labels and normalization are right',
      'Diverge: lower the learning rate',
      'Healthy: train longer'
    ],
    answer: 1,
    why: 'A loss of ln(number of classes) is exactly what uniform guessing gives. Flat from the start means the weights are not learning: usually the learning rate is too low, or the data/labels/normalization are broken.',
    wrong: {
      0: 'Overfitting needs train to improve while validation worsens; here nothing moves.',
      2: 'Divergence shows a loss shooting upward, not a flat one.',
      3: 'Sitting at the random-guess loss for 20 epochs is not progress.'
    },
    source: 'L5 worksheet MCQ 7'
  },
  {
    id: 'cv-05-07', block: '05', topic: 'Regularization: augmentation, dropout, weight decay, early stopping', skill: 'explain', type: 'mcq',
    prompt: 'A defect detector reaches 97% train and 78% validation accuracy on 800 images. Proposed: (1) horizontal-flip augmentation, (2) dropout p = 0.4 before the last layer, (3) lower lr 0.01 → 0.0001, (4) 100 more epochs. Which fixes match the failure mode?',
    options: ['3 and 4 only', '4 only', 'All four', '1 and 2 only'],
    answer: 3,
    why: 'A 19-point gap is overfitting. Augmentation (on the data) and dropout (on the network) are regularizers that fight memorization. Lowering the LR treats divergence, and more epochs make overfitting worse.',
    wrong: {
      0: 'A much lower LR targets divergence, which is not the problem; more epochs deepen memorization.',
      1: 'Training longer on an overfitting model widens the gap.',
      2: 'Fixes 3 and 4 do not address overfitting, and fix 4 makes it worse.'
    },
    source: 'L5 worksheet MCQ 8'
  },
  {
    id: 'cv-05-08', block: '05', topic: 'Regularization: augmentation, dropout, weight decay, early stopping', skill: 'explain', type: 'mcq',
    prompt: 'Early stopping raised validation accuracy to 81% without changing the model or the images. How?',
    options: [
      'It adds a penalty on large weights',
      'It lowers the learning rate',
      'It keeps the checkpoint from the epoch where validation accuracy peaked, before later epochs overfit',
      'It removes hard training images'
    ],
    answer: 2,
    why: 'Early stopping changes when you stop, not what you train. It watches the validation curve and keeps the weights from its best point, instead of the later overfitted ones.',
    wrong: {
      0: 'A penalty on large weights is weight decay, a different regularizer.',
      1: 'Changing the learning rate is a schedule (L6), not early stopping.',
      3: 'Early stopping never removes data.'
    },
    source: 'L5 worksheet MCQ 10'
  },
  {
    id: 'cv-05-09', block: '05', topic: 'Regularization: augmentation, dropout, weight decay, early stopping', skill: 'recognize', type: 'mcq',
    prompt: 'What does dropout with p = 0.3 mean during training?',
    options: [
      '30% of training images are skipped each epoch',
      'The learning rate falls by 30% after each batch',
      'Each neuron\'s output is set to zero with probability 0.3 on each forward pass',
      'Weights smaller than 0.3 are set to zero'
    ],
    answer: 2,
    why: 'Dropout randomly switches off neurons, a different random set each step, so the network cannot lean on any single feature detector and must spread the work. At test time all neurons are used.',
    wrong: {
      0: 'Dropout acts on neurons inside the network, not on images.',
      1: 'That would be a learning-rate schedule.',
      3: 'Zeroing small weights is pruning (L19), not dropout.'
    },
    source: 'L5 worksheet MCQ 11'
  },
  {
    id: 'cv-05-10', block: '05', topic: 'Reading training and validation curves', skill: 'produce', type: 'mcq',
    prompt: 'Train accuracy is 70, 88, 98 at epochs 5, 15, 30; validation accuracy is 68, 80, 79. Where should early stopping have kept the model?',
    options: [
      'Epoch 5, because the gap is smallest there',
      'Epoch 30, because training accuracy is highest',
      'Epoch 15, because validation accuracy peaks there before falling',
      'Never; train to 100% training accuracy'
    ],
    answer: 2,
    why: 'Gaps are 2, 8 and 19: widening, so the model is overfitting. Validation peaks at 80 at epoch 15 and then drops to 79. Early stopping keeps the validation peak.',
    wrong: {
      0: 'A small gap is good, but validation accuracy is only 68 there; the model was still learning.',
      1: 'High training accuracy with falling validation accuracy is memorization.',
      3: '100% training accuracy would mean even more memorization.'
    },
    source: 'L5 worksheet MCQ 12'
  },
  {
    id: 'cv-05-11', block: '05', topic: 'Overfitting, underfitting and divergence', skill: 'explain', type: 'mcq',
    prompt: 'A 3-class skin-lesion ResNet has loss 1.07 after 5 epochs (ln 3 = 1.10 is the random-guess loss). What does this say?',
    options: [
      'LR too high: cut it by 10×',
      'LR too low: the model has barely moved from random guessing',
      'Healthy: 1.07 is below the baseline',
      'Overfitting: add dropout'
    ],
    answer: 1,
    why: 'After 5 epochs the loss is almost exactly the uniform-guess value ln 3 = 1.10. The weights are barely moving: the stagnation signature, usually an LR that is too low (or broken data).',
    wrong: {
      0: 'A too-high LR makes the loss explode (NaN), not sit still.',
      2: 'Being 0.03 below the random baseline after 5 epochs is not real learning.',
      3: 'Overfitting needs train to improve while validation worsens; nothing has improved.'
    },
    source: 'L5 worksheet MCQ 14'
  },
  {
    id: 'cv-05-12', block: '05', topic: 'Regularization: augmentation, dropout, weight decay, early stopping', skill: 'explain', type: 'mcq',
    prompt: 'Why use both horizontal-flip augmentation and dropout on the same overfitting X-ray model?',
    options: [
      'Two regularizers always double the gain',
      'Augmentation blocks memorization through the input data; dropout blocks it inside the network; they target different paths',
      'Dropout is required whenever augmentation is used',
      'Together they remove the need for a validation set'
    ],
    answer: 1,
    why: 'Augmentation removes incidental cues in the images (position, crop, colour), while dropout stops the network relying on any single detector. Different mechanisms, so combining them is stronger on a small dataset.',
    wrong: {
      0: 'Gains do not simply add up; the reason is that they act on different things.',
      2: 'Augmentation does not require dropout; each is optional.',
      3: 'You still need validation data to see whether either works.'
    },
    source: 'L5 worksheet MCQ 15'
  },
  {
    id: 'cv-05-13', block: '05', topic: 'Regularization: augmentation, dropout, weight decay, early stopping', skill: 'recognize', type: 'mcq',
    prompt: 'How does weight decay reduce overfitting?',
    options: [
      'It deletes filters that stopped updating',
      'It adds a penalty for large weights, nudging the model toward simpler filters unless the data strongly justify large ones',
      'It raises the learning rate for small weights',
      'It replaces cross-entropy with mean squared error'
    ],
    answer: 1,
    why: 'The penalty grows with the size of the weights, so weights stay small unless the gradient keeps pushing them up. Simpler filters fit rare quirks less and generalize better. It is the gentle default.',
    wrong: {
      0: 'Removing filters is pruning, not weight decay.',
      2: 'Weight decay does not change the learning rate.',
      3: 'Weight decay adds a term to the loss; it does not swap the loss function.'
    },
    source: 'L5 worksheet MCQ 13'
  },
  {
    id: 'cv-05-14', block: '05', topic: 'The training loop: forward, loss, backward, update', skill: 'produce', type: 'input',
    prompt: 'One training step: w = 1, x = 2, y = 8, learning rate 0.1, pred = w·x, loss (pred − y)², gradient 2(pred − y)x. Type w after the step.',
    accept: ['3.4'],
    why: 'pred = 2; loss = 36; gradient = 2·(2 − 8)·2 = −24; w = 1 − 0.1·(−24) = 3.4. New prediction 6.8, closer to 8.',
    source: 'L5 Practice P1'
  },
  {
    id: 'cv-05-15', block: '05', topic: 'The training loop: forward, loss, backward, update', skill: 'produce', type: 'input',
    prompt: 'Worked example: w = 2, x = 3, y = 10, learning rate 0.01, squared loss. Type the new weight after one step.',
    accept: ['2.24'],
    why: 'pred = 6; loss = 16; gradient = 2·(6 − 10)·3 = −24; w = 2 − 0.01·(−24) = 2.24. New response 6.72, closer to 10.',
    source: 'L5 worked example (Part 1)'
  },
  {
    id: 'cv-05-16', block: '05', topic: 'Overfitting, underfitting and divergence', skill: 'produce', type: 'input',
    prompt: 'A model that guesses uniformly among 10 classes has cross-entropy loss ln 10. Type its value to 2 decimals.',
    accept: ['2.30', '2.3'],
    why: 'ln 10 ≈ 2.30. A loss stuck there from the start means the model is guessing at random: stagnation (LR too low or broken data).',
    source: 'L5 Part 3 and P2(b)'
  }
);
