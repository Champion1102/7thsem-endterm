window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-06-01', block: '06', topic: 'Transfer learning: freeze vs fine-tune', skill: 'explain', type: 'mcq',
    prompt: 'You have only 600 labelled images from a domain very unlike ImageNet (for example factory defects). How should you use an ImageNet-pretrained CNN?',
    options: [
      'Freeze the whole backbone and train only a new head',
      'Freeze the early layers; fine-tune the later layers and a new head at a low learning rate',
      'Fine-tune every layer at the same high learning rate used from scratch',
      'Throw away the pretrained weights and train from scratch'
    ],
    answer: 1,
    why: 'Small + different data. Early layers hold general edges and textures that still help, so keep them frozen. The later layers are ImageNet-specific and the domain is different, so they must adapt, gently (low LR), together with a new head.',
    wrong: {
      0: 'That suits small data SIMILAR to ImageNet; here the later, task-specific features do not fit the new domain.',
      2: '600 images cannot safely constrain every weight, and a high LR wrecks the pretrained filters.',
      3: '600 images are far too few to learn good filters from zero.'
    },
    source: 'Mid-sem Q13 (also Contest 1)'
  },
  {
    id: 'cv-06-02', block: '06', topic: 'Skip connections and the degradation problem', skill: 'explain', type: 'mcq',
    prompt: 'A 56-layer plain CNN has HIGHER training error than a 20-layer plain CNN on the same data. What is this, and what fixes it?',
    options: [
      'Overfitting; add dropout and weight decay',
      'The degradation problem; add skip (residual) connections as in ResNet',
      'Too little data; collect more images',
      'The learning rate is too low; raise it'
    ],
    answer: 1,
    why: 'The deeper net is worse on the training data itself, so it is an optimization failure, not memorization: gradients vanish through many layers. Skip connections (output = F(x) + x) give the gradient a clean path and let extra layers do nothing if that is best.',
    wrong: {
      0: 'Overfitting means LOW training error with a gap to validation; here training error itself is higher.',
      2: 'More data does not fix an optimizer that cannot fit the data it already has.',
      3: 'The 20-layer net trains fine with the same setup; the problem is depth.'
    },
    source: 'Mid-sem Q15 (also Contest 1)'
  },
  {
    id: 'cv-06-03', block: '06', topic: 'CNN building blocks: conv, pooling, receptive field and parameter counts', skill: 'produce', type: 'mcq',
    prompt: 'Compare two stacked 3×3 convolution layers with one 5×5 layer (weights per input–output channel pair, no bias).',
    options: [
      '18 vs 25 weights; both have a 5×5 receptive field',
      '18 vs 25 weights; the 3×3 stack sees only 3×3',
      '25 vs 18 weights; same 5×5 receptive field',
      'Same weights; the 3×3 stack sees 6×6'
    ],
    answer: 0,
    why: 'Two layers × 3 × 3 = 18 weights; one 5 × 5 = 25. Each output of the second 3×3 looks at 3×3 outputs of the first, each of which saw 3×3, so it covers 3 + 2 = 5 pixels across: a 5×5 field. You also gain an extra ReLU.',
    wrong: {
      1: 'Stacking grows the receptive field; the second layer sees through the first.',
      2: 'The counts are swapped: the 3×3 stack is the cheaper one.',
      3: 'The counts differ (18 vs 25) and the field is 5×5, not 6×6.'
    },
    source: 'Mid-sem Q20 (also Contest 1)'
  },
  {
    id: 'cv-06-04', block: '06', topic: 'Transfer learning: freeze vs fine-tune', skill: 'explain', type: 'mcq',
    prompt: 'A pretrained ResNet backbone is frozen and only a new head is trained on 300 cat-vs-dog images (both classes are in ImageNet). Why is freezing right here?',
    options: [
      'The domain is similar and the dataset is tiny, so every unfrozen weight is one more thing to overfit',
      'Frozen weights use less GPU memory',
      'Freezing stops the learning rate from decaying',
      'ImageNet weights may not legally be modified'
    ],
    answer: 0,
    why: 'Small + similar: the ImageNet features already separate cats and dogs, and 300 images cannot safely constrain millions of weights. Training only the head (feature extraction) is enough and safe.',
    wrong: {
      1: 'Memory is a side effect, not the reason the worksheet gives.',
      2: 'Freezing has nothing to do with the LR schedule.',
      3: 'There is no such rule; you can fine-tune pretrained weights.'
    },
    source: 'L6 worksheet MCQ 2'
  },
  {
    id: 'cv-06-05', block: '06', topic: 'Batch normalization', skill: 'explain', type: 'mcq',
    prompt: 'A network with batch normalization is used for prediction without calling model.eval(). What goes wrong?',
    options: [
      'It runs faster but slightly less accurately',
      'Gradients are computed, wasting memory only',
      'Skip connections switch off',
      'BN keeps using the current batch\'s mean and variance instead of the stored running averages, so predictions change with the batch'
    ],
    answer: 3,
    why: 'In training mode BN normalizes with live mini-batch statistics; in eval mode it uses the running averages stored during training. Without model.eval(), the same image can get different outputs depending on the other images in its batch.',
    wrong: {
      0: 'Speed is not the issue; the outputs become batch-dependent.',
      1: 'Gradient tracking is controlled by torch.no_grad(); the BN mode is what changes predictions.',
      2: 'Skip connections do not depend on train/eval mode.'
    },
    source: 'L6 worksheet MCQ 4'
  },
  {
    id: 'cv-06-06', block: '06', topic: 'Learning-rate schedules and warmup', skill: 'recognize', type: 'mcq',
    prompt: 'A ResNet run is healthy but plateaus at epoch 40; more epochs at the same learning rate do not help. What should you add?',
    options: [
      'Warmup, to escape the plateau',
      'A higher constant learning rate',
      'A switch to Adam with LR 0.1',
      'Step decay or cosine annealing, so the LR falls and the model settles into the minimum'
    ],
    answer: 3,
    why: 'A high constant LR keeps bouncing around the minimum. Lowering it late (cut by 10× at milestones, or a smooth cosine) lets the model take finer steps and gain the last few percent, with no new data.',
    wrong: {
      0: 'Warmup ramps the LR UP at the start of training; it does not help a late plateau.',
      1: 'A higher LR bounces even more.',
      2: 'A large fixed LR on a new optimizer does not settle into the minimum either.'
    },
    source: 'L6 worksheet MCQ 5'
  },
  {
    id: 'cv-06-07', block: '06', topic: 'Learning-rate schedules and warmup', skill: 'explain', type: 'mcq',
    prompt: 'You fine-tune a pretrained ResNet on 800 chest X-rays and the loss spikes in the first epochs. Which schedule helps and why?',
    options: [
      'Step decay at epoch 30',
      'Warmup: ramp the LR up slowly from near zero so the first unstable steps do not blow away the pretrained weights',
      'Cosine annealing from epoch 1 removes all early instability',
      'No schedule; early spikes mean the wrong architecture'
    ],
    answer: 1,
    why: 'The first steps of fine-tuning (fresh head, new data) are unstable. Warmup starts with tiny steps and ramps up, and a low LR overall protects the inherited filters.',
    wrong: {
      0: 'A cut at epoch 30 comes far too late for a spike in the first epochs.',
      2: 'Cosine starts at its highest LR, which is exactly what causes the early spike.',
      3: 'Early spikes during fine-tuning are a step-size problem, not an architecture problem.'
    },
    source: 'L6 worksheet MCQ 6'
  },
  {
    id: 'cv-06-08', block: '06', topic: 'Transfer learning: freeze vs fine-tune', skill: 'explain', type: 'mcq',
    prompt: 'A team fine-tunes a ResNet on a small satellite dataset, unfreezing all layers at the from-scratch learning rate. Validation gets worse than the frozen baseline. Which two mistakes?',
    options: [
      'Too many layers unfrozen for the data size, and an LR high enough to overwrite pretrained features',
      'Too many epochs and no dropout',
      'No warmup and the head was not replaced',
      'Step decay instead of cosine'
    ],
    answer: 0,
    why: 'Less data → freeze more; small data cannot constrain every weight. And fine-tuning must use a low LR: big steps destroy the useful pretrained filters in the first updates.',
    wrong: {
      1: 'Nothing in the story points at epochs or dropout; the setup itself is wrong.',
      2: 'Warmup could help a little, but the core errors are unfreezing everything and the high LR.',
      3: 'The schedule shape is a minor detail compared with the LR level and freezing.'
    },
    source: 'L6 worksheet MCQ 7'
  },
  {
    id: 'cv-06-09', block: '06', topic: 'Batch normalization', skill: 'explain', type: 'mcq',
    prompt: 'While fine-tuning on a small medical dataset, a practitioner also freezes the batch-norm running statistics. Why?',
    options: [
      'So the LR is not applied to BN',
      'To double the effective batch size',
      'A few batches from a small, odd dataset can shift the running mean and variance away from the good ImageNet values and hurt accuracy',
      'BN statistics must always be frozen when skip connections are used'
    ],
    answer: 2,
    why: 'Running statistics are updated by every training batch. On small, unusual data a few odd batches can drag them, so the layers see badly normalized inputs at test time. In PyTorch, model.eval() keeps them fixed.',
    wrong: {
      0: 'Running statistics are not learned by the optimizer at all; they are updated by forward passes.',
      1: 'Freezing statistics does not change batch size.',
      3: 'There is no such conflict; ResNets use both.'
    },
    source: 'L6 worksheet MCQ 9'
  },
  {
    id: 'cv-06-10', block: '06', topic: 'LeNet, AlexNet, VGG and ResNet', skill: 'recognize', type: 'mcq',
    prompt: 'What did AlexNet make practical?',
    options: [
      'Training deep nets on big data, using ReLU, dropout, data augmentation and GPUs',
      'Skip connections for 100+ layers',
      'Depthwise-separable convolutions',
      'Batch normalization'
    ],
    answer: 0,
    why: 'AlexNet\'s lesson is its regularizers and training tricks: ReLU, dropout, data augmentation and GPU (graphics processing unit) training. These are the same regularizers as L5.',
    wrong: {
      1: 'Skip connections are ResNet\'s lesson (2015).',
      2: 'Depthwise-separable convolutions come from efficient networks such as MobileNet (L19).',
      3: 'Batch normalization came after AlexNet.'
    },
    source: 'L6 worksheet MCQ 11'
  },
  {
    id: 'cv-06-11', block: '06', topic: 'Batch normalization', skill: 'recognize', type: 'mcq',
    prompt: 'Which two training benefits does the worksheet credit to batch normalization?',
    options: [
      'It removes the need for dropout and fixes degradation',
      'It keeps each layer\'s input distribution stable (allowing higher learning rates) and acts as mild regularization',
      'It replaces skip connections and doubles gradients',
      'It reduces the number of parameters'
    ],
    answer: 1,
    why: 'BN normalizes activations per mini-batch to mean 0 and variance 1 and then applies a learned scale and shift. Layers stop chasing a moving target, so higher LRs are safe, and the batch noise gives slight regularization.',
    wrong: {
      0: 'Degradation is fixed by skip connections; BN helps training but is not the fix.',
      2: 'BN complements skip connections; it does not replace them.',
      3: 'BN adds 2 parameters per channel; it does not reduce the count.'
    },
    source: 'L6 worksheet MCQ 12'
  },
  {
    id: 'cv-06-12', block: '06', topic: 'Skip connections and the degradation problem', skill: 'explain', type: 'mcq',
    prompt: 'Why is the identity mapping easy to learn with a skip connection but hard for a plain block?',
    options: [
      'A residual block just learns F(x) = 0, because the skip adds x automatically; a plain block must build the identity from scratch',
      'A plain block gets a stronger gradient',
      'Skip connections multiply x by a learnable scalar',
      'ReLU makes the identity impossible for plain blocks'
    ],
    answer: 0,
    why: 'Output = F(x) + x. Pushing the block\'s weights toward zero gives F(x) = 0 and output x. So extra residual layers can at worst do nothing, and depth stops hurting.',
    wrong: {
      1: 'The plain block\'s gradient is the one that vanishes.',
      2: 'In ResNet the skip adds x unchanged (or through a 1×1 conv when channels differ).',
      3: 'Plain blocks can represent it in principle; it is just hard to optimize.'
    },
    source: 'L6 worksheet MCQ 14'
  },
  {
    id: 'cv-06-13', block: '06', topic: 'Transfer learning: freeze vs fine-tune', skill: 'recognize', type: 'mcq',
    prompt: 'You have 50,000 food-dish photos, similar to ImageNet categories. Which strategy?',
    options: [
      'Freeze early layers, fine-tune the later ones',
      'Freeze the whole backbone, train only a new head',
      'Train from scratch',
      'Fine-tune all layers at a low learning rate'
    ],
    answer: 3,
    why: 'Large + similar: there is enough data to adjust every layer safely, and the pretrained weights are a great starting point, so fine-tune everything gently (low LR).',
    wrong: {
      0: 'Freezing early layers is the small + different recipe.',
      1: 'Freezing everything wastes 50,000 images that could improve the backbone.',
      2: 'Pretrained weights are a much better start than random ones for photo-like data.'
    },
    source: 'L6 worksheet MCQ 13'
  },
  {
    id: 'cv-06-14', block: '06', topic: 'Transfer learning: freeze vs fine-tune', skill: 'explain', type: 'mcq',
    prompt: 'Find the bug:<pre>model = models.resnet18(weights="DEFAULT")\nmodel.fc = nn.Linear(512, 7)\nfor p in model.parameters():\n    p.requires_grad = False</pre>How many parameters are trainable?',
    options: ['3,591 (only the new head)', '0, because the loop also froze the new head', '11,180,103 (everything)', '512'],
    answer: 1,
    why: 'The head was swapped BEFORE the freeze loop, so the loop froze it too. Nothing is trainable and the optimizer has nothing to update. Freeze first, then create the new head (it is trainable by default): 512·7 + 7 = 3,591.',
    wrong: {
      0: '3,591 is what you get with the correct order: freeze, then swap.',
      2: 'The loop set requires_grad = False on every parameter, including the head.',
      3: '512 is the head\'s input size, not a parameter count.'
    },
    source: 'Instructor coding program 5 (practice variation 6)'
  },
  {
    id: 'cv-06-15', block: '06', topic: 'Skip connections and the degradation problem', skill: 'produce', type: 'input',
    prompt: 'Each layer shrinks the gradient by a factor 0.5. In a 10-layer residual network each factor becomes 0.5 + 1. Type 1.5<sup>10</sup> rounded to the nearest whole number.',
    accept: ['58'],
    why: '1.5^10 = 57.67 ≈ 58, so the gradient stays alive. A plain 10-layer net gives 0.5^10 ≈ 0.001, which has vanished. The +1 from the skip path is the gradient highway.',
    source: 'L6 Part 3 worked example'
  },
  {
    id: 'cv-06-16', block: '06', topic: 'CNN building blocks: conv, pooling, receptive field and parameter counts', skill: 'produce', type: 'input',
    prompt: 'How many parameters does <code>nn.Conv2d(3, 64, kernel_size=3)</code> have (with bias)?',
    accept: ['1792', '1,792'],
    why: 'C_out · C_in · k · k + C_out = 64 · 3 · 3 · 3 + 64 = 1,728 + 64 = 1,792. Adding BatchNorm2d(64) (2 · 64 = 128) gives the 1,920 of the instructor\'s conv_block.',
    source: 'Instructor coding program 1'
  },
  {
    id: 'cv-06-17', block: '06', topic: 'Transfer learning: freeze vs fine-tune', skill: 'produce', type: 'input',
    prompt: 'A frozen ResNet18 (head input 512 features) gets a new 10-class Linear head. How many trainable parameters?',
    accept: ['5130', '5,130'],
    why: 'Only the new head trains: 512 · 10 weights + 10 biases = 5,130.',
    source: 'Instructor coding practice variation 4'
  }
);
