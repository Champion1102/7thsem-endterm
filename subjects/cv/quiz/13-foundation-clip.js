window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-13-01', block: '13', topic: 'What makes a vision foundation model',
    skill: 'recognize', type: 'mcq',
    prompt: 'What defines a vision foundation model?',
    options: [
      'Supervised training on ImageNet\'s 1,000 classes, then fine-tuning from scratch for each new task',
      'Scale, plus broad self-supervised data, plus adaptability to many downstream tasks',
      'More than one billion parameters and a self-attention backbone',
      'A model that needs no adaptation at all for any task'
    ],
    answer: 1,
    why: 'The L14 worksheet gives three properties: scale (large model, data and compute), broad data learned through self-supervision (mostly unlabelled images), and adaptability (one model reused for classification, segmentation, retrieval and more). Miss any one and it is not foundational.',
    wrong: {
      0: 'That is the old one-task-one-model pattern that foundation models replace; a fixed supervised label set cannot cover broad data.',
      2: 'Size and architecture alone are not the definition. A huge model trained on one narrow labelled task is still a specialist.',
      3: 'Foundation models are adapted (zero-shot, linear probe, LoRA or full fine-tune); "adaptability" is one of the three properties.'
    },
    source: 'Contest 2 Q1'
  },
  {
    id: 'cv-13-02', block: '13', topic: 'Self-supervised pretext tasks: MAE, CLIP, DINO',
    skill: 'recognize', type: 'mcq',
    prompt: 'You want a foundation model that can recognise categories from text descriptions with no task training (zero-shot). Which pretext-task family should it be pretrained with?',
    options: [
      'Masked image modelling (MAE)',
      'Self-distillation (DINO)',
      'Contrastive image–text matching (CLIP)',
      'Supervised classification on a fixed label set'
    ],
    answer: 2,
    why: 'Contrastive image–text training puts images and captions into one shared space, so a class name typed as text can be matched to an image. That is exactly zero-shot recognition from text. MAE and DINO give strong dense features instead.',
    wrong: {
      0: 'MAE hides about 75% of patches and reconstructs them: strong dense features for segmentation, but no link to text.',
      1: 'DINO makes two augmented views agree through a teacher–student setup: dense features, but no language space.',
      3: 'A fixed label set is exactly what zero-shot escapes; it also needs human labels, so it is not self-supervised.'
    },
    source: 'Contest 2 Q3'
  },
  {
    id: 'cv-13-03', block: '13', topic: 'CLIP: two encoders and contrastive training',
    skill: 'recognize', type: 'mcq',
    prompt: 'CLIP is trained on hundreds of millions of web images with no manual annotation. Where does its supervision come from?',
    options: [
      'Human annotators label each image with an ImageNet class',
      'The pairing of each image with its own caption: the diagonal of the N × N similarity matrix',
      'Clustering the images and using the cluster ids as labels',
      'Reconstructing masked patches of each image'
    ],
    answer: 1,
    why: 'In a batch of N image–caption pairs, image i belongs with caption i. The loss pushes these N diagonal cells up and the N² − N off-diagonal cells down. The pairing itself is the label, which is why CLIP scales to web data.',
    wrong: {
      0: 'No hand labels are used; that is the bottleneck CLIP avoids.',
      2: 'CLIP never clusters; its targets are the known image–caption pairs.',
      3: 'Patch reconstruction is the MAE pretext task, not CLIP.'
    },
    source: 'Contest 2 Q5'
  },
  {
    id: 'cv-13-04', block: '13', topic: 'Representation collapse',
    skill: 'explain', type: 'mcq',
    prompt: 'A self-supervised objective only rewards making two augmented views of the same image similar. What trivial solution can the model find, and what stops it in contrastive methods?',
    options: [
      'Overfitting to the training images; stopped by dropout',
      'Collapse: every image maps to the same vector; negative pairs push different images apart',
      'Vanishing gradients; stopped by residual connections',
      'Distribution shift; stopped by more augmentation'
    ],
    answer: 1,
    why: 'If the loss only says "be similar", outputting one constant vector for every image wins it perfectly while learning nothing. Contrastive methods add negatives, so an embedding must also differ from other images; self-distillation instead uses a teacher–student with stop-gradient and an EMA teacher.',
    wrong: {
      0: 'Overfitting means memorising training data; collapse is a constant output that is useless even on training data.',
      2: 'Vanishing gradients are a deep-network training problem, unrelated to an agreement-only objective.',
      3: 'Distribution shift is a train/test mismatch; the problem here is a degenerate solution of the objective itself.'
    },
    source: 'Contest 2 Q10'
  },
  {
    id: 'cv-13-05', block: '13', topic: 'Zero-shot classification and prompt engineering',
    skill: 'explain', type: 'mcq',
    prompt: 'For CLIP zero-shot classification, why do we write the prompt "a photo of a {class}" instead of the bare class word?',
    options: [
      'CLIP cannot tokenise a single word',
      'The text and image vectors would have different lengths for short inputs',
      'CLIP\'s text encoder was trained on natural captions, so a bare word is out of distribution',
      'Longer prompts always give higher cosine similarity'
    ],
    answer: 2,
    why: 'The text encoder learned from web captions such as "a photo of my dog on the beach". A bare noun does not look like that, so its embedding is less reliable. Caption-style prompts match training and measurably improve accuracy (worksheet figure: "cat" 0.20 vs "a photo of a cat" 0.72).',
    wrong: {
      0: 'Single words tokenise fine; the issue is distribution mismatch, not tokenisation.',
      1: 'Both encoders always output vectors of the same dimension D through their projection layers.',
      3: 'Length is not the point; a long but unnatural prompt can still score badly. Matching caption style is.'
    },
    source: 'Contest 2 Q12'
  },
  {
    id: 'cv-13-06', block: '13', topic: 'CLIP: two encoders and contrastive training',
    skill: 'produce', type: 'input',
    prompt: 'Compute the cosine similarity between <code>[2, 1, 2]</code> and <code>[1, 2, 2]</code>. Give 3 decimal places.',
    accept: ['0.889', '8/9', '.889'],
    why: 'Dot product = 2·1 + 1·2 + 2·2 = 8. Both norms = √(4 + 1 + 4) = 3. cos = 8 / (3 × 3) = 8/9 = 0.889.',
    source: 'Contest 2 Q14'
  },
  {
    id: 'cv-13-07', block: '13', topic: 'CLIP limitations',
    skill: 'explain', type: 'mcq',
    prompt: 'A factory wants to use CLIP zero-shot to certify solder-joint defects at 99% recall for a safety report. Labelled examples can be collected. What is the right judgement?',
    options: [
      'Use CLIP zero-shot: it needs no labels, so it is the safest choice',
      'Use CLIP with a lower temperature so it becomes more confident',
      'Do not rely on CLIP zero-shot: it is weak at fine-grained distinctions, and a fine-tuned model wins once labels exist',
      'Use CLIP but with the bare word "defect" as the prompt'
    ],
    answer: 2,
    why: 'Defect types are fine-grained, a named CLIP weakness, and a safety certificate needs peak, auditable recall. Zero-shot is the baseline, not the ceiling: collect labels and fine-tune, then report recall on the critical class.',
    wrong: {
      0: 'Needing no labels makes it fast, not accurate; zero-shot is a baseline, never a safety sign-off.',
      1: 'Temperature only sharpens the softmax; it does not add fine-grained knowledge the model lacks.',
      3: 'Bare words are out of distribution and score worse, and prompt wording cannot fix the fine-grained weakness.'
    },
    source: 'Contest 2 Q20'
  },
  {
    id: 'cv-13-08', block: '13', topic: 'Self-supervised pretext tasks: MAE, CLIP, DINO',
    skill: 'explain', type: 'mcq',
    prompt: 'MAE hides 75% of an image\'s patches. A colleague says hiding only 10% would give more context and better features. Why is 75% better?',
    options: [
      'With only a few patches hidden, the model can interpolate from visible neighbours without understanding the scene',
      'Hiding 75% cuts compute by 75%, which is the only reason',
      '75% is just the paper\'s default; any ratio works equally well',
      'Hiding more patches makes the model collapse less'
    ],
    answer: 0,
    why: 'A good pretext task must be hard enough to force understanding. With 10% hidden, each gap is surrounded by visible patches and simple texture copying fills it. With 75% hidden (49 of 196 visible) the model must infer objects and context, which yields strong, transferable features.',
    wrong: {
      1: 'A shorter encoder input is a side benefit, but the worksheet\'s reason is difficulty.',
      2: 'The ratio matters; the difficulty criterion is why it was chosen.',
      3: 'Collapse is a problem of agreement-only objectives and is fixed by negatives or a teacher–student, not by the mask ratio.'
    },
    source: 'Contest 2 Q23'
  },
  {
    id: 'cv-13-09', block: '13', topic: 'Adaptation: zero-shot, linear probe, LoRA, full fine-tuning',
    skill: 'recognize', type: 'mcq',
    prompt: 'Match each case to an adaptation method. (a) Tag shelf photos against a changing text catalogue tonight, no labels. (b) Quick baseline on 500 labelled X-rays with a frozen backbone. (c) Near-best accuracy on a moderate defect set without full fine-tuning cost. (d) Top accuracy for a critical task with ample labels and compute.',
    options: [
      '(a) linear probe; (b) zero-shot; (c) full fine-tune; (d) LoRA',
      '(a) zero-shot; (b) LoRA; (c) linear probe; (d) full fine-tune',
      '(a) zero-shot; (b) linear probe; (c) LoRA; (d) full fine-tune',
      '(a) full fine-tune; (b) linear probe; (c) zero-shot; (d) LoRA'
    ],
    answer: 2,
    why: 'Cheapest to dearest: zero-shot trains nothing (no labels), a linear probe trains only a head on frozen features (quick baseline), LoRA trains a few added parameters (near full accuracy), full fine-tuning trains everything (top accuracy, most data and compute).',
    wrong: {
      0: 'A linear probe needs labels, which (a) does not have; and (d) has ample data, so full fine-tuning, not LoRA, gives the top accuracy.',
      1: 'LoRA and linear probe are swapped: the quick cheap baseline is the probe; the near-best-accuracy middle option is LoRA.',
      3: 'Full fine-tuning with zero labels in (a) is impossible.'
    },
    source: 'L14 worksheet MCQ 6'
  },
  {
    id: 'cv-13-10', block: '13', topic: 'What makes a vision foundation model',
    skill: 'produce', type: 'input',
    prompt: 'Labelling one image takes 10 seconds. Roughly how many years would one person need to label 5 billion images non-stop? (1 year = 31,536,000 s; round to the nearest 100 years.)',
    accept: ['1600', '1,600'],
    why: '5 × 10⁹ × 10 = 5 × 10¹⁰ s. 5 × 10¹⁰ ÷ 31,536,000 ≈ 1,585 ≈ 1,600 years. Hand labelling is impossible at this scale, so supervision must come from the data: self-supervised learning.',
    source: 'L14 worksheet MCQ 1 (worked example, Part 3)'
  },
  {
    id: 'cv-13-11', block: '13', topic: 'Self-supervised pretext tasks: MAE, CLIP, DINO',
    skill: 'produce', type: 'input',
    prompt: 'A 224 × 224 image is cut into 16 × 16 patches and MAE masks 75% of them. How many patches does the encoder actually see (visible patches)?',
    accept: ['49'],
    why: '224 / 16 = 14 per side, so 14 × 14 = 196 patches. Hidden = 0.75 × 196 = 147. Visible = 196 − 147 = 49.',
    source: 'L14 worksheet P2(a)'
  },
  {
    id: 'cv-13-12', block: '13', topic: 'Adaptation: zero-shot, linear probe, LoRA, full fine-tuning',
    skill: 'produce', type: 'input',
    prompt: 'A linear probe maps 768-dimensional frozen features to 20 classes (weights plus one bias per class). How many trainable parameters does it have?',
    accept: ['15380', '15,380'],
    why: '768 × 20 + 20 = 15,380. Against an 86,000,000-parameter ViT-Base backbone that is about 0.018%, which is why probing is so cheap: the backbone stays frozen.',
    source: 'L14 worksheet P5 / MCQ 7'
  },
  {
    id: 'cv-13-13', block: '13', topic: 'Representation collapse',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which pairing correctly states how each family prevents representation collapse?',
    options: [
      'Contrastive: a momentum (EMA) teacher; self-distillation: negative pairs',
      'Contrastive: negative pairs; self-distillation: a teacher–student with stop-gradient and an EMA-updated teacher',
      'Both: a larger projection head',
      'Contrastive: very large batches only; self-distillation: training for more epochs'
    ],
    answer: 1,
    why: 'Negatives make an all-same embedding violate the objective (CLIP, SimCLR). DINO and BYOL instead chase a slowly moving EMA teacher behind a stop-gradient, so the target cannot collapse.',
    wrong: {
      0: 'The mechanisms are swapped.',
      2: 'Projection heads exist in both but are not the anti-collapse mechanism.',
      3: 'Large batches only supply more negatives; the negatives themselves are the mechanism. Training longer does not prevent collapse.'
    },
    source: 'L14 worksheet MCQ 5'
  },
  {
    id: 'cv-13-14', block: '13', topic: 'CLIP: two encoders and contrastive training',
    skill: 'produce', type: 'mcq',
    prompt: 'One image\'s cosine similarities to three captions are [0.9, 0.2, 0.1]; the first is the true match. With τ = 0.5 and e^1.8 = 6.05, e^0.4 = 1.49, e^0.2 = 1.22, what are the softmax probability of the true pair and the loss?',
    options: [
      'Scaled [0.45, 0.10, 0.05]; p = 0.75; loss 0.29',
      'Scaled [1.8, 0.4, 0.2]; p = 0.69; loss = −ln(0.31) = 1.17',
      'Scaled [1.8, 0.4, 0.2]; p = 6.05 / 8.76 = 0.69; loss = −ln(0.69) = 0.37',
      'No scaling; p = 0.9 / 1.2 = 0.75; loss 0.29'
    ],
    answer: 2,
    why: 'Divide by τ = 0.5 (doubles the scores): [1.8, 0.4, 0.2]. Exponentials sum to 8.76, so p = 6.05 / 8.76 = 0.69. The loss is −ln(p of the correct pair) = 0.37: small because p is high.',
    wrong: {
      0: 'Dividing by 0.5 doubles the scores; this halved them and skipped the exponentials.',
      1: 'The loss uses the probability of the correct pair, not its complement.',
      3: 'Skips both the temperature and the exponential; softmax is not a plain ratio of cosines.'
    },
    source: 'L15 worksheet MCQ 5'
  },
  {
    id: 'cv-13-15', block: '13', topic: 'Zero-shot classification and prompt engineering',
    skill: 'produce', type: 'input',
    prompt: 'Zero-shot cosines: "a photo of a cat" 0.10, "a photo of a dog" 0.25, "a photo of a bird" 0.05. With τ = 0.1 (e¹ = 2.72, e^2.5 = 12.18, e^0.5 = 1.65), what probability does the winning class get? Two decimals.',
    accept: ['0.74', '.74'],
    why: 'Scaled scores [1.0, 2.5, 0.5]; exponentials 2.72 + 12.18 + 1.65 = 16.55. p(dog) = 12.18 / 16.55 = 0.74 (cat 0.16, bird 0.10). Prediction: dog.',
    source: 'L15 worksheet Part 3 worked example'
  },
  {
    id: 'cv-13-16', block: '13', topic: 'CLIP: two encoders and contrastive training',
    skill: 'produce', type: 'input',
    prompt: 'A CLIP training batch has N = 6 image–caption pairs. How many off-diagonal (incorrect) pairs does the 6 × 6 similarity matrix contain?',
    accept: ['30'],
    why: 'N² − N = 36 − 6 = 30 incorrect pairs, pushed down by the loss; the 6 diagonal pairs are pulled up.',
    source: 'L15 worksheet P1(b)'
  },
  {
    id: 'cv-13-17', block: '13', topic: 'CLIP limitations',
    skill: 'recognize', type: 'mcq',
    prompt: 'For retail-shelf tagging with no labels, the L15 worksheet recommends "detect-then-match". What are the two stages?',
    options: [
      'CLIP embeds the whole shelf, then a U-Net masks each product',
      'A detector proposes product crops, then CLIP zero-shot names each crop from the catalogue text',
      'CLIP classifies the whole shelf, then ByteTrack assigns IDs',
      'CLAHE enhances the image, then CLIP classifies the whole image'
    ],
    answer: 1,
    why: 'CLIP scores whole images and cannot localise, so a detector first finds each product; CLIP then names each crop by nearest text prompt. This is how open-vocabulary detection works. Watch per-class precision and recall and fine-grained SKU confusions.',
    wrong: {
      0: 'CLIP on the whole shelf cannot tell which product is where.',
      2: 'Tracking is for video identities, not naming products on a still shelf.',
      3: 'Whole-image CLIP still cannot separate individual products.'
    },
    source: 'L15 worksheet MCQ 9'
  },
  {
    id: 'cv-13-18', block: '13', topic: 'Adaptation: zero-shot, linear probe, LoRA, full fine-tuning',
    skill: 'explain', type: 'mcq',
    prompt: 'The L14 worksheet defines "alignment" in two senses. Which sense makes CLIP zero-shot classification possible?',
    options: [
      'Alignment to human intent and values, because the user types the class names',
      'Representational alignment: images and text brought into one shared space so related things land near each other',
      'Weight alignment with an EMA teacher',
      'Label alignment: matching predictions to human-provided labels'
    ],
    answer: 1,
    why: 'Representational alignment puts a cat photo near "a photo of a cat". Zero-shot classification is just picking the nearest text embedding in that shared space.',
    wrong: {
      0: 'Alignment to human intent (from language models) is about following what people want, not about a shared embedding space.',
      2: 'The EMA teacher belongs to self-distillation (DINO), not to alignment.',
      3: 'CLIP uses no human labels; that is not one of the worksheet\'s two senses.'
    },
    source: 'L14 worksheet MCQ 9'
  }
);
