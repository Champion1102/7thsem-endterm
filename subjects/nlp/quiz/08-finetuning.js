window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'nlp-08-01',
    block: '08',
    topic: 'Pretraining vs Fine-Tuning',
    skill: 'explain',
    type: 'mcq',
    prompt: 'Why is fine-tuning a GPT model much cheaper than pre-training it?',
    options: [
      'Fine-tuning uses a different architecture with fewer layers',
      'It starts from weights that already encode language, so it needs a small curated dataset and few steps (and PEFT trains only a small fraction of the weights)',
      'Fine-tuning skips the loss function',
      'Fine-tuning works only on the embedding layer'
    ],
    answer: 1,
    why: 'Fine-tuning “continues training from pretrained parameters using a smaller, curated dataset” [LLM Notes p. 2]. The model does not relearn language from random weights.',
    wrong: {
      0: 'The architecture stays the same. Only the weights, or small adapters, change.',
      2: 'Fine-tuning still minimises a loss, for example the SFT cross-entropy.',
      3: 'Full fine-tuning updates all layers, and LoRA usually targets the attention projections. Neither is limited to the embedding layer.'
    },
    source: 'LLM Notes pp. 2, 4 (checkpoint)'
  },
  {
    id: 'nlp-08-02',
    block: '08',
    topic: 'Supervised Fine-Tuning (SFT)',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'In <code>L_SFT(θ) = − Σ_t log P_θ(y_t | x, y_&lt;t)</code> for answer-only SFT, which tokens contribute to the loss?',
    options: [
      'Only the prompt tokens x',
      'Only the target answer tokens y_t; the prompt positions are masked out of the loss',
      'Prompt and answer tokens equally, always',
      'Only the last token of the answer'
    ],
    answer: 1,
    why: 'x is the prompt, which is given as context. The sum runs over the target tokens y_t, each predicted from the prompt and the earlier answer tokens (teacher forcing). In answer-only SFT the prompt labels are masked [LLM Notes p. 2].',
    wrong: {
      0: 'The prompt is the condition, not the target. Grading the model on it is a listed mistake [LLM Notes p. 4].',
      2: 'Putting the loss on prompt tokens is listed as a common mistake when answer-only SFT is intended.',
      3: 'Σ_t sums over every answer position, not only the last one.'
    },
    source: 'LLM Notes pp. 2, 4'
  },
  {
    id: 'nlp-08-03',
    block: '08',
    topic: 'Instruction Tuning',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'A pre-trained model keeps continuing text but does not follow instructions such as “Summarise this paragraph”. Which step is most appropriate?',
    options: [
      'Instruction tuning on (instruction, response) pairs',
      'Increase the sampling temperature',
      'Quantize the model to 4 bits',
      'Continue pre-training on more raw web text'
    ],
    answer: 0,
    why: 'Instruction tuning is SFT on many tasks written as instructions, each with a good response. It teaches the general habit of doing what the instruction says.',
    wrong: {
      1: 'Temperature only reshapes the output probabilities at decoding time. It cannot teach a new behaviour.',
      2: 'Quantization saves memory. It does not change what the model has learned to do.',
      3: 'More raw text strengthens plain continuation, which is the very behaviour causing the problem.'
    },
    source: 'Sample Paper Section A Q29'
  },
  {
    id: 'nlp-08-04',
    block: '08',
    topic: 'Full Fine-Tuning',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Which pair lists two risks of full fine-tuning named in the lecture notes?',
    options: [
      'Higher inference latency and loss of the tokenizer',
      'High memory for weights, gradients and optimizer states, and catastrophic forgetting or overfitting with a poor recipe',
      'It cannot change the attention weights, and it needs a reward model',
      'It works only with 4-bit weights'
    ],
    answer: 1,
    why: '“A multi-billion-parameter model requires substantial memory for weights, gradients and optimizer states … it also risks overfitting or catastrophic forgetting if the data and training recipe are poor” [LLM Notes p. 3].',
    wrong: {
      0: 'The fine-tuned model has the same size and speed, and the tokenizer is untouched.',
      2: 'Full fine-tuning updates all weights, attention included. Reward models belong to RLHF.',
      3: 'Full fine-tuning usually runs in mixed precision. 4-bit storage is QLoRA’s idea.'
    },
    source: 'LLM Notes p. 3'
  },
  {
    id: 'nlp-08-05',
    block: '08',
    topic: 'Parameter-Efficient Fine-Tuning (PEFT)',
    skill: 'explain',
    type: 'mcq',
    prompt: 'A team trains LoRA adapters that are 256 times smaller than the matrices they adapt. They conclude that the model they deploy is 256 times smaller. Why is this wrong?',
    options: [
      'LoRA adapters are bigger than the base model',
      'Only the trainable part shrinks; the frozen base model must still be loaded to run the model',
      'LoRA deletes the base model after training',
      'PEFT only works for BERT'
    ],
    answer: 1,
    why: '“This does not mean the entire model is 256 times smaller: the frozen base model must still be loaded” [LLM Notes p. 3]. PEFT saves on gradients, optimizer state and storage per task.',
    wrong: {
      0: 'The adapters are tiny, for example 65,536 parameters against 16,777,216 for one matrix.',
      2: 'The base is frozen and still needed. The output is W₀x plus the adapter term.',
      3: 'The lecture applies PEFT to causal GPT models (<code>TaskType.CAUSAL_LM</code>).'
    },
    source: 'LLM Notes pp. 3–4'
  },
  {
    id: 'nlp-08-06',
    block: '08',
    topic: 'LoRA mathematical formulation',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'In LoRA, <code>W′ = W₀ + BA</code> where W₀ is d_out × d_in. What are the shapes of A and B?',
    options: [
      'A: d_in × r, B: r × d_out',
      'A: r × d_in, B: d_out × r',
      'A: d_out × d_in, B: d_out × d_in',
      'A: r × r, B: r × r'
    ],
    answer: 1,
    why: 'BA must have the same shape as W₀. B (d_out × r) times A (r × d_in) gives d_out × d_in, with r much smaller than both [LLM Notes p. 3].',
    wrong: {
      0: 'With these shapes, B·A = (r × d_out)(d_in × r) cannot be multiplied unless d_out = d_in, and it would not give d_out × d_in.',
      2: 'Full-size matrices would save nothing. The point is two thin rank-r matrices.',
      3: 'r × r matrices cannot produce a d_out × d_in update.'
    },
    source: 'LLM Notes p. 3'
  },
  {
    id: 'nlp-08-07',
    block: '08',
    topic: 'LoRA mathematical formulation',
    skill: 'produce',
    type: 'mcq',
    prompt: 'LoRA adds <code>ΔW = (α / r)·B·A</code> with α = 16 and r = 4. If an entry of B·A is 0.03, its contribution to the weight is:',
    options: [
      '0.48',
      '0.12',
      '0.0075',
      '0.03'
    ],
    answer: 1,
    why: 'α / r = 16 / 4 = 4, and 4 × 0.03 = 0.12.',
    wrong: {
      0: '0.48 multiplies by α = 16 and forgets to divide by r.',
      2: '0.0075 multiplies by r / α = 1/4, which inverts the scale.',
      3: '0.03 ignores the α / r scaling.'
    },
    source: 'Sample Paper Section A Q27'
  },
  {
    id: 'nlp-08-08',
    block: '08',
    topic: 'LoRA parameter-efficient training',
    skill: 'produce',
    type: 'input',
    prompt: 'A 3,072 × 3,072 projection is adapted with LoRA at rank r = 4. How many trainable parameters does LoRA add for this matrix? (digits only)',
    accept: ['24576', '24,576'],
    why: 'r × d_in + d_out × r = 4 × 3,072 + 3,072 × 4 = 24,576. Full training would update 9,437,184, which is 384 times more [LLM Notes p. 4 checkpoint].',
    source: 'LLM Notes p. 4 (checkpoint question)'
  },
  {
    id: 'nlp-08-09',
    block: '08',
    topic: 'LoRA parameter-efficient training',
    skill: 'produce',
    type: 'input',
    prompt: 'For a 4,096 × 4,096 projection, LoRA at rank 8 trains 65,536 parameters. How many times fewer is that than full training of the matrix? (number only)',
    accept: ['256', '256x', '256×'],
    why: 'Full = 4,096 × 4,096 = 16,777,216, and 16,777,216 / 65,536 = 256. That is 0.39% of the matrix [LLM Notes p. 3].',
    source: 'LLM Notes p. 3'
  },
  {
    id: 'nlp-08-10',
    block: '08',
    topic: 'LoRA parameter-efficient training',
    skill: 'produce',
    type: 'mcq',
    prompt: 'A 13 B-parameter model uses LoRA of rank 16 on the four attention matrices (each 5,120 × 5,120) in each of its 40 layers. How many trainable parameters is that, and what % of the model?',
    options: [
      '163,840 (0.0013%)',
      '26,214,400 (≈ 0.20%)',
      '6,553,600 (≈ 0.05%)',
      '1,048,576,000 (≈ 8%)'
    ],
    answer: 1,
    why: 'Per matrix: 16 × (5,120 + 5,120) = 163,840. × 4 matrices × 40 layers = 26,214,400. 26,214,400 / 13 × 10⁹ ≈ 0.20%.',
    wrong: {
      0: '163,840 is one matrix only. Multiply by 4 matrices and 40 layers.',
      2: '6,553,600 = 163,840 × 40 counts one matrix per layer instead of four.',
      3: 'This counts full 5,120 × 5,120 matrices (26,214,400 each) × 40, which is full fine-tuning of those matrices, not LoRA.'
    },
    source: 'Sample Paper Section B Q13(b) (adapted to MCQ)'
  },
  {
    id: 'nlp-08-11',
    block: '08',
    topic: 'Quantization fundamentals',
    skill: 'produce',
    type: 'mcq',
    prompt: 'Weights in [−1, 1] are quantized to 4 bits using 16 equally spaced levels (including −1 and 1). The weight 0.5 is stored as the nearest level, which is approximately:',
    options: [
      '0.600',
      '0.467',
      '0.333',
      '0.500'
    ],
    answer: 1,
    why: 'The step is 2 / 15 = 0.1333, so the levels are −1 + k × 0.1333. For 0.5: k = 1.5 / 0.1333 = 11.25, so k = 11 gives 0.467. That is 0.033 away, while 0.600 is 0.1 away.',
    wrong: {
      0: '0.600 is level 12. It is 0.100 from 0.5, farther than 0.467.',
      2: '0.333 is level 10, two steps away.',
      3: '0.5 is not a level. 16 points spaced 2/15 apart over [−1, 1] skip it.'
    },
    source: 'Sample Paper Section A Q28'
  },
  {
    id: 'nlp-08-12',
    block: '08',
    topic: 'Quantization fundamentals',
    skill: 'produce',
    type: 'input',
    prompt: 'Estimate the memory (in GB, using 1 GB = 10⁹ bytes) to store only the weights of a 13-billion-parameter model in 4-bit format.',
    accept: ['6.5', '6.5gb'],
    why: '4 bits = 0.5 byte per parameter, so 13 × 10⁹ × 0.5 = 6.5 × 10⁹ bytes = 6.5 GB. In 16-bit it would be 26 GB.',
    source: 'Sample Paper Section B Q13(a) (adapted)'
  },
  {
    id: 'nlp-08-13',
    block: '08',
    topic: 'Quantized LoRA (QLoRA)',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Which statement about QLoRA is correct?',
    options: [
      'It trains the 4-bit base weights directly',
      'The base model is stored frozen in 4-bit and dequantized for computation, while only the LoRA adapters are trained',
      'It removes LoRA and only quantizes',
      'It always matches full fine-tuning quality exactly'
    ],
    answer: 1,
    why: '“QLoRA combines a quantized frozen base model with trainable LoRA adapters … Computation may use a higher-precision compute dtype after dequantization” [LLM Notes p. 3].',
    wrong: {
      0: 'The base weights stay frozen. Gradients flow only into the adapters.',
      2: 'The adapters are the trainable part. Quantization alone does no fine-tuning.',
      3: 'The notes list “assuming QLoRA always matches full fine-tuning quality exactly” as a common mistake [LLM Notes p. 4].'
    },
    source: 'LLM Notes pp. 3–4'
  },
  {
    id: 'nlp-08-14',
    block: '08',
    topic: 'Quantization fundamentals',
    skill: 'explain',
    type: 'mcq',
    prompt: 'Why does the NF4 (4-bit NormalFloat) format used in QLoRA place its 16 levels unevenly?',
    options: [
      'Pre-trained weights are roughly normally distributed, so placing levels at normal quantiles puts more levels near 0, where most weights are, and reduces rounding error',
      'Uneven levels make the model run faster on CPUs',
      'NF4 stores only positive weights',
      'Uneven levels let NF4 use 8 bits'
    ],
    answer: 0,
    why: 'Most weights sit near 0 and only a few are large. Levels at the quantiles of a normal distribution are each used about equally often, so less precision is wasted than with evenly spaced int4.',
    wrong: {
      1: 'The aim is accuracy at a fixed 4 bits. Speed is not the reason.',
      2: 'NF4 covers negative and positive values, symmetric around 0.',
      3: 'NF4 is a 4-bit format by definition.'
    },
    source: 'new (QLoRA paper idea; not in the lecture notes)'
  },
  {
    id: 'nlp-08-15',
    block: '08',
    topic: 'Full Fine-Tuning vs LoRA vs QLoRA',
    skill: 'explain',
    type: 'mcq',
    prompt: 'A team has one 24 GB GPU and wants to adapt a 13 B model. Weights take 26 GB in 16-bit and 6.5 GB in 4-bit. Which method should they choose?',
    options: [
      'Full fine-tuning, because it gives the most flexibility',
      'LoRA on the 16-bit base',
      'QLoRA: 4-bit frozen base (6.5 GB) plus small LoRA adapters fits, at the cost of a small possible quality loss',
      'None of these: a 13 B model cannot be adapted on one GPU'
    ],
    answer: 2,
    why: 'Only QLoRA fits. The 4-bit base takes 6.5 GB, and 26.2 M adapter parameters with their gradients and Adam states take about 0.4 GB, leaving room for activations.',
    wrong: {
      0: 'Full fine-tuning needs about 16 bytes per parameter (≈ 208 GB) for weights, gradients and optimizer states.',
      1: 'The 16-bit frozen weights alone are 26 GB, more than 24 GB.',
      3: 'QLoRA was designed for exactly this case.'
    },
    source: 'Sample Paper Section B Q13(c) (adapted to MCQ)'
  },
  {
    id: 'nlp-08-16',
    block: '08',
    topic: 'Fine-Tuning workflow and applications',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Which is the correct order for a LoRA fine-tuning workflow?',
    options: [
      'Train → collect data → choose base model → evaluate',
      'Choose base model → prepare and clean data (train/val/test split) → tokenize and mask prompt labels → configure LoRA (r, α, dropout, target modules) → train → evaluate on held-out prompts → merge or deploy',
      'Quantize → deploy → collect data → train',
      'Evaluate on the test set repeatedly while tuning, then train'
    ],
    answer: 1,
    why: 'This follows the lecture’s PEFT setup and its advice: mask prompt labels if needed, train, then evaluate on held-out prompts rather than training loss alone [LLM Notes pp. 2–4].',
    wrong: {
      0: 'Training cannot come before the data and the base model exist.',
      2: 'Deploying before training gives an unadapted model.',
      3: '“Do not repeatedly tune against the test set” [LLM Notes p. 2].'
    },
    source: 'LLM Notes pp. 2–4'
  },
  {
    id: 'nlp-08-17',
    block: '08',
    topic: 'Low-Rank Adaptation (LoRA)',
    skill: 'explain',
    type: 'mcq',
    prompt: 'What idea makes LoRA work?',
    options: [
      'The weight change needed for a new task is simple (low-rank), so it can be written as the product BA of two thin matrices; W₀ stays frozen and only A and B are trained',
      'Every weight matrix is replaced by a smaller matrix, so the model itself becomes smaller',
      'Only the bias vectors are trained',
      'The model is retrained from scratch with fewer layers'
    ],
    answer: 0,
    why: 'LoRA writes the update as ΔW = BA with rank r much smaller than the matrix size, keeps W₀ frozen and trains only A and B [LLM Notes p. 3]. B starts at 0, so training begins exactly at the pre-trained model.',
    wrong: {
      1: 'W₀ is kept at full size and frozen. Only the update is low-rank.',
      2: 'Training only the biases is a different PEFT method (BitFit).',
      3: 'LoRA starts from the pre-trained weights and keeps every layer.'
    },
    source: 'LLM Notes p. 3'
  }
);
