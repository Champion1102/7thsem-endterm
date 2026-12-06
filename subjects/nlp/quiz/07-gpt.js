window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'nlp-07-01',
    block: '07',
    topic: 'Decoder-only Transformer architecture',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Which description fits one GPT-2 block?',
    options: [
      'Bidirectional self-attention → feed-forward, with segment embeddings at the input',
      'Masked (causal) self-attention → feed-forward, with no cross-attention layer',
      'Masked self-attention → cross-attention over encoder states → feed-forward',
      'An LSTM layer followed by an attention layer'
    ],
    answer: 1,
    why: 'GPT keeps only the decoder stack and drops the encoder, so the decoder block loses its cross-attention layer. What remains is masked self-attention and a feed-forward network [GPT pp. 6–7].',
    wrong: {
      0: 'Bidirectional attention and segment embeddings describe BERT, an encoder-only model.',
      2: 'Cross-attention needs encoder states. GPT has no encoder, so this layer is removed.',
      3: 'GPT is a Transformer with no recurrence at all.'
    },
    source: 'GPT pp. 6–7'
  },
  {
    id: 'nlp-07-02',
    block: '07',
    topic: 'Introduction to GPT',
    skill: 'explain',
    type: 'mcq',
    prompt: 'A student says BERT must be better than GPT at writing stories because BERT uses context on both sides. What is the strongest counter-argument?',
    options: [
      'GPT is bigger, so size makes up for directionality',
      'Both use the same attention, so direction does not matter',
      'In generation the next token does not exist yet, so a model pre-trained to see both sides has a train–inference mismatch; GPT’s causal mask matches left-to-right generation',
      'BERT can decode a full story from its [CLS] vector'
    ],
    answer: 2,
    why: 'At step t the future tokens have not been produced, so they cannot be attended to. BERT learned with all positions present. GPT’s causal mask behaves the same in training and in generation, so it suits generation.',
    wrong: {
      0: 'The argument is about what the architecture can see, not about scale.',
      1: 'The attention pattern differs: BERT is bidirectional and GPT is causal. That difference is the point.',
      3: '[CLS] is a single summary vector for classification. BERT has no mechanism for decoding a sentence from it.'
    },
    source: 'Portal Quiz 09 Q1 (adapted)'
  },
  {
    id: 'nlp-07-03',
    block: '07',
    topic: 'Causal Masked Self-Attention',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'How does GPT stop position 3 from using information from positions 4, 5, …?',
    options: [
      'It replaces future tokens in the input with [MASK]',
      'It adds −∞ (a very large negative number) to the scores above the diagonal before softmax, so those weights become 0',
      'It sets the attention weights of future tokens to 0 after softmax and leaves the other weights unchanged',
      'It deletes the future tokens from the training data'
    ],
    answer: 1,
    why: 'The mask works inside the attention calculation. Scores for keys to the right are set to −∞ (about −1 billion in GPT-2) and then the row is softmaxed. e^(−∞) = 0, and the remaining weights still add up to 1 [GPT pp. 6, 18].',
    wrong: {
      0: 'That is BERT’s masked-LM input corruption. GPT “interferes in the self-attention calculation” instead [GPT p. 6].',
      2: 'Zeroing after softmax leaves a row whose weights do not add up to 1. The mask is applied before softmax.',
      3: 'The future tokens are still in the sequence, because they are the targets at later positions. Only attention to them is blocked.'
    },
    source: 'GPT pp. 6, 18'
  },
  {
    id: 'nlp-07-04',
    block: '07',
    topic: 'Causal Masked Self-Attention',
    skill: 'produce',
    type: 'mcq',
    prompt: 'For token 3, the raw scores q·k against tokens 1–4 are <code>[4, 2, 6, 8]</code>, with d_k = 4. Token 1 is padding and is masked, and the causal mask applies. The values are v1 = [1, 0], v2 = [0, 2], v3 = [2, 2] and v4 = [4, 1]. What is the attention output for token 3?',
    options: [
      '[1.575, 1.511]',
      '[1.762, 2.000]',
      '[1.964, 2.000]',
      '[3.137, 1.182]'
    ],
    answer: 1,
    why: 'Only keys 2 and 3 are allowed (1 is padding, 4 is in the future). Scaled scores (2/2, 6/2) = (1, 3). Softmax gives (0.119, 0.881). Output = 0.119·[0, 2] + 0.881·[2, 2] = [1.762, 2.000].',
    wrong: {
      0: 'This keeps token 1 in the softmax. The question says the padding token is masked.',
      2: 'This forgets to divide by √d_k = 2. Unscaled (2, 6) gives a sharper softmax (0.018, 0.982).',
      3: 'This applies no mask, so token 4 from the future is attended to.'
    },
    source: 'Contest 2 Q6'
  },
  {
    id: 'nlp-07-05',
    block: '07',
    topic: 'Autoregressive Language Modelling',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'What does “autoregressive” mean for GPT?',
    options: [
      'Each generated token is appended to the input, and the longer sequence is fed back to predict the next token',
      'The model predicts randomly masked tokens using both sides',
      'The model regresses a real number for each token',
      'The encoder output is fed to the decoder once'
    ],
    answer: 0,
    why: '“After each token is produced, that token is added to the sequence of inputs. And that new sequence becomes the input to the model in its next step” [GPT p. 4]. In probability terms, P(x1…xn) = Π P(xt | x<t).',
    wrong: {
      1: 'That is masked language modelling (BERT), which is not autoregressive.',
      2: '“Regressive” here means feeding outputs back as inputs. It has nothing to do with predicting real numbers.',
      3: 'GPT has no encoder. This describes a single encoder–decoder pass.'
    },
    source: 'GPT p. 4'
  },
  {
    id: 'nlp-07-06',
    block: '07',
    topic: 'GPT input representation',
    skill: 'produce',
    type: 'input',
    prompt: 'GPT-2 Small has a vocabulary of 50,257 tokens and an embedding size of 768. How many parameters does its token-embedding matrix have? (digits only, no commas)',
    accept: ['38597376', '38,597,376'],
    why: '50,257 × 768 = 38,597,376, one 768-number row per token. The positional matrix adds 1,024 × 768 = 786,432 more [GPT p. 26].',
    source: 'GPT pp. 9, 26'
  },
  {
    id: 'nlp-07-07',
    block: '07',
    topic: 'Softmax and Cross-Entropy Loss',
    skill: 'produce',
    type: 'input',
    prompt: 'During training, the model gives the correct next tokens the probabilities 0.20, 0.80 and 0.50. What is the mean cross-entropy loss in nats? (3 decimals)',
    accept: ['0.842', '0.84'],
    why: 'The losses are −ln 0.20 = 1.609, −ln 0.80 = 0.223 and −ln 0.50 = 0.693. Their mean is 2.525 / 3 = 0.842 nats [LLM Notes p. 2].',
    source: 'LLM Notes p. 2'
  },
  {
    id: 'nlp-07-08',
    block: '07',
    topic: 'Perplexity',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'A language model has an average cross-entropy loss of 0.693 nats per token on a test set. Its perplexity is approximately:',
    options: [
      '0.693',
      '4',
      '1.386',
      '2'
    ],
    answer: 3,
    why: 'PPL = exp(average loss) = e^0.693 = 2. The model is as unsure as a fair choice between 2 tokens.',
    wrong: {
      0: 'That is the loss itself. Perplexity is e raised to the loss.',
      1: '4 = e^1.386, which would need a loss twice as large.',
      2: '1.386 is 2 × 0.693, which doubles the loss without exponentiating it.'
    },
    source: 'Sample Paper Section A Q23'
  },
  {
    id: 'nlp-07-09',
    block: '07',
    topic: 'Perplexity',
    skill: 'produce',
    type: 'input',
    prompt: 'A model gives the correct tokens the probabilities 0.5, 0.25 and 0.125. What is its perplexity on these three tokens?',
    accept: ['4', '4.0', '4.00'],
    why: 'The losses are 0.693, 1.386 and 2.079, with mean 1.386 = ln 4, so PPL = e^1.386 = 4. Check: 1 / (0.5 × 0.25 × 0.125)^(1/3) = 1 / 0.25 = 4.',
    source: 'new'
  },
  {
    id: 'nlp-07-10',
    block: '07',
    topic: 'Text generation strategies: Greedy Decoding, Temperature Sampling, Top-k Sampling, Top-p (Nucleus) Sampling',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Which statement about the sampling temperature T is correct?',
    options: [
      'As T → 0 sampling approaches greedy decoding; as T → ∞ the distribution approaches uniform',
      'As T → 0 the distribution becomes uniform; as T → ∞ it approaches greedy decoding',
      'T > 1 makes the distribution sharper than T = 1',
      'T changes only the training loss, not the sampling distribution'
    ],
    answer: 0,
    why: 'p_i = e^(z_i/T) / Σ e^(z_j/T). Dividing by a small T stretches the gaps between logits, so the top token takes almost all the probability. A large T shrinks the gaps towards 0, so all tokens become nearly equal.',
    wrong: {
      1: 'This is backwards. Small T means sharper, large T means flatter.',
      2: 'T > 1 divides the logits by a number above 1, which shrinks the gaps, so the distribution gets flatter.',
      3: 'Temperature is a decoding setting applied at generation time. Training is unchanged.'
    },
    source: 'Sample Paper Section A Q25'
  },
  {
    id: 'nlp-07-11',
    block: '07',
    topic: 'Text generation strategies: Greedy Decoding, Temperature Sampling, Top-k Sampling, Top-p (Nucleus) Sampling',
    skill: 'produce',
    type: 'mcq',
    prompt: 'What does this code print?<pre>import numpy as np\np = np.array([0.4, 0.3, 0.2, 0.1])\nk = 2\ntop = np.argsort(p)[::-1][:k]\nq = np.zeros_like(p)\nq[top] = p[top]\nq = q / q.sum()\nprint(np.round(q, 3))</pre>',
    options: [
      '[0.4 0.3 0.2 0.1]',
      '[0.571 0.429 0. 0.]',
      '[0.4 0.3 0. 0.]',
      '[0.5 0.5 0. 0.]'
    ],
    answer: 1,
    why: 'This is top-k with k = 2. It keeps 0.4 and 0.3 (total 0.7), sets the rest to 0, and renormalises: 0.4/0.7 = 0.571 and 0.3/0.7 = 0.429.',
    wrong: {
      0: 'Nothing is filtered here, but the code keeps only the top 2.',
      2: 'This skips the line <code>q = q / q.sum()</code>, so the kept values would add up to 0.7, not 1.',
      3: 'Renormalising keeps the ratio 4 : 3. It does not make the kept tokens equally likely.'
    },
    source: 'Sample Paper Section A Q24'
  },
  {
    id: 'nlp-07-12',
    block: '07',
    topic: 'Text generation strategies: Greedy Decoding, Temperature Sampling, Top-k Sampling, Top-p (Nucleus) Sampling',
    skill: 'produce',
    type: 'mcq',
    prompt: 'A GPT model outputs logits <code>(3, 1, 0, −1)</code> for tokens A, B, C, D. At T = 1 the probabilities are (0.831, 0.112, 0.041, 0.015). At T = 0.5 they are (0.979, 0.018, 0.002, 0.0003). Which tokens does top-p sampling with p = 0.9 keep at T = 1 and at T = 0.5?',
    options: [
      'T = 1: {A}; T = 0.5: {A}',
      'T = 1: {A, B}; T = 0.5: {A}',
      'T = 1: {A, B, C}; T = 0.5: {A, B}',
      'T = 1: {A, B}; T = 0.5: {A, B}'
    ],
    answer: 1,
    why: 'Add up the sorted probabilities until the total reaches 0.9. At T = 1: 0.831 < 0.9, then 0.943 ≥ 0.9, so keep A and B. At T = 0.5: 0.979 ≥ 0.9 already, so keep A only. The kept set adapts to how confident the model is.',
    wrong: {
      0: 'At T = 1, A alone reaches only 0.831, which is below 0.9, so B must be added.',
      2: 'A + B = 0.943 already reaches 0.9. Top-p stops at the first total ≥ p, so C is not added.',
      3: 'At T = 0.5, A alone is 0.979 ≥ 0.9, so B is not needed.'
    },
    source: 'Sample Paper Section B Q12 (adapted to MCQ)'
  },
  {
    id: 'nlp-07-13',
    block: '07',
    topic: 'GPT training objective',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'What is GPT’s pre-training objective?',
    options: [
      'Minimise <code>− Σ_t log P_θ(x_t | x_1 … x_(t−1))</code>: at every position, make the true next token of raw text as likely as possible, with teacher forcing',
      'Predict randomly masked tokens from both sides',
      'Predict whether sentence B follows sentence A',
      'Maximise a human reward score with PPO'
    ],
    answer: 0,
    why: 'GPT is trained by causal language modelling. The label at each position is simply the next token of the text, so no human labels are needed (self-supervised). The true previous tokens are fed in (teacher forcing), and the causal mask lets all positions train in parallel.',
    wrong: {
      1: 'That is BERT’s masked LM, which uses context on both sides.',
      2: 'That is BERT’s next sentence prediction task.',
      3: 'Reward maximisation with PPO is RLHF (block 09), a later stage, not pre-training.'
    },
    source: 'GPT p. 3; LLM Notes p. 2 (same loss form for SFT)'
  },
  {
    id: 'nlp-07-14',
    block: '07',
    topic: 'Training vs Inference',
    skill: 'explain',
    type: 'mcq',
    prompt: 'Why can a GPT model be trained on all positions of a sentence at once, but must generate text one token at a time?',
    options: [
      'Training uses a bigger GPU',
      'In training the whole true sequence is known (teacher forcing) and the causal mask keeps each prediction honest; in generation, token t+1 needs token t, which must be chosen first',
      'Inference uses bidirectional attention, which is slower',
      'Training does not use attention'
    ],
    answer: 1,
    why: 'Teacher forcing plus the causal mask gives every position its prediction in one parallel pass. At generation time the next input is the model’s own previous output, so the steps are sequential [GPT p. 14; Sample Paper Section B Q8].',
    wrong: {
      0: 'Hardware is not the reason. The dependency between steps is.',
      2: 'GPT uses causal attention in both training and inference.',
      3: 'Training uses the same masked self-attention.'
    },
    source: 'GPT p. 14; Sample Paper Section B Q8 (related)'
  },
  {
    id: 'nlp-07-15',
    block: '07',
    topic: 'KV Cache and efficient generation',
    skill: 'produce',
    type: 'mcq',
    prompt: 'A decoder has 32 layers, 32 heads and head dimension 128, and it stores keys and values in 16-bit (2-byte) format. The KV cache for one sequence of 2,048 tokens is approximately:',
    options: [
      '0.5 GB',
      '4 GB',
      '2 GB',
      '1 GB'
    ],
    answer: 3,
    why: '2 (K and V) × 32 layers × 32 heads × 128 × 2,048 tokens × 2 bytes = 1,073,741,824 bytes = 1 GiB ≈ 1 GB.',
    wrong: {
      0: '0.5 GB drops the factor 2 for storing both keys and values.',
      1: '4 GB counts 4 bytes per number (fp32), but the cache is 16-bit.',
      2: '2 GB double-counts, for example by multiplying by 2 for K/V twice.'
    },
    source: 'Sample Paper Section A Q19'
  },
  {
    id: 'nlp-07-16',
    block: '07',
    topic: 'KV Cache and efficient generation',
    skill: 'explain',
    type: 'mcq',
    prompt: 'Why does caching keys and values speed up GPT generation?',
    options: [
      'Past tokens’ keys and values do not change in a causal model, so each step computes Q, K and V only for the new token and reuses the stored ones',
      'It stores the queries of all past tokens, so attention is no longer needed',
      'It compresses the weights to 4 bits',
      'It lets the model see future tokens'
    ],
    answer: 0,
    why: 'GPT-2 “does not re-interpret the first token in light of the second” [GPT p. 8], so earlier K and V vectors stay valid. “Every self-attention layer holds on to its respective key and value vectors” [GPT p. 19]. The cost is memory, which grows with sequence length.',
    wrong: {
      1: 'Only the current token’s query is needed. Past queries are not reused, and attention is still computed over the cached keys.',
      2: 'That is quantization (block 08), a different technique.',
      3: 'The causal mask still applies. The cache only stores the past.'
    },
    source: 'GPT pp. 8, 19'
  },
  {
    id: 'nlp-07-17',
    block: '07',
    topic: 'Evolution of GPT models',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'GPT-3 showed that a large pre-trained model can do a new task from a few examples written in the prompt, with no gradient updates. This ability is called:',
    options: [
      'In-context (few-shot) learning',
      'Reward modelling',
      'Parameter-efficient fine-tuning with LoRA',
      'Next sentence prediction'
    ],
    answer: 0,
    why: 'The examples sit in the context window and the weights do not change. That is in-context (few-shot) learning, the headline result of GPT-3 (175 B parameters).',
    wrong: {
      1: 'Reward modelling scores responses for RLHF (block 09). It involves training.',
      2: 'LoRA updates small adapter weights with gradients. The question says there are no gradient updates.',
      3: 'NSP is one of BERT’s pre-training tasks.'
    },
    source: 'Sample Paper Section A Q26'
  },
  {
    id: 'nlp-07-18',
    block: '07',
    topic: 'Next-Token Prediction',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'How does GPT-2 turn the top block’s output vector into next-token probabilities?',
    options: [
      'It uses the [CLS] vector and a 2-way classifier',
      'It multiplies the vector by the token embedding matrix to get one score per vocabulary word, then applies softmax',
      'It looks up the nearest word with cosine similarity and outputs it with probability 1',
      'It averages the vectors of all positions'
    ],
    answer: 1,
    why: 'The output vector × embedding matrix gives one score (logit) for each of the ~50,000 vocabulary tokens. Softmax turns the scores into probabilities, and a decoding strategy then picks a token [GPT p. 13].',
    wrong: {
      0: '[CLS] and a classifier head belong to BERT fine-tuning.',
      2: 'GPT produces a full probability distribution, which is what makes sampling possible.',
      3: 'Only the last position’s vector is used to predict the next token.'
    },
    source: 'GPT p. 13'
  }
);
