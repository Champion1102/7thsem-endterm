window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'nlp-05-01', block: '05',
    topic: 'Limitations of RNN-based architectures',
    skill: 'explain', type: 'mcq',
    prompt: 'A student replaces the RNN in an attention-based encoder–decoder for long court-judgement summarisation with a fully self-attention model "to remove sequential dependency". Which assessment is correct?',
    options: [
      'Incorrect: a model built only from attention has no way to represent word order',
      'Incorrect: the real bottleneck is the softmax step, present in both models',
      'Correct: self-attention processes all positions in parallel, removing the sequential dependency, but its memory grows quadratically with length for very long inputs',
      'Correct: self-attention has linear memory cost, so it solves both speed and long documents'
    ],
    answer: 2,
    why: 'An RNN must compute hₜ = f(xₜ, hₜ₋₁) step by step; self-attention computes all positions with matrix products at once. The new constraint is the n × n score matrix [Transformers Phase 1 pp. 3, 21].',
    wrong: {
      0: 'Transformers add positional encodings to give order information.',
      1: 'The problem being removed is sequential processing, not softmax.',
      3: 'Self-attention is quadratic, not linear, in sequence length.'
    },
    source: 'adapted from Quiz 06 (16 Sep) Q4'
  },
  {
    id: 'nlp-05-02', block: '05',
    topic: 'Introduction to Transformers',
    skill: 'recognize', type: 'mcq',
    prompt: 'Compared with an RNN encoder, what is the key processing difference in a Transformer encoder?',
    options: [
      'It reads tokens one by one, like an RNN, with attention added at the end',
      'It needs a recurrent pass to build hidden states before self-attention',
      'It processes all words in parallel with no recurrence, so any word can reach any other word directly',
      'It always has fewer parameters than an RNN, so it always trains faster'
    ],
    answer: 2,
    why: 'The Transformer removes recurrence entirely: every token attends to every other token in one parallel step [Transformers Phase 1 p. 20].',
    wrong: {
      0: 'That describes an RNN with attention (block 04), not the Transformer.',
      1: 'There is no recurrent pre-pass in a Transformer.',
      3: 'Transformers are often larger; the advantage is parallelism, not size.'
    },
    source: 'Quiz 07 (21 Sep) Q2'
  },
  {
    id: 'nlp-05-03', block: '05',
    topic: 'Self-Attention Mechanism',
    skill: 'recognize', type: 'mcq',
    prompt: 'What does "self" in self-attention mean?',
    options: [
      'Each word attends only to itself',
      'The queries, keys and values all come from the same sequence, so every token can attend to every token of that sequence',
      'The query comes from the decoder and the keys and values from the encoder',
      'The model attends only to the immediately preceding word'
    ],
    answer: 1,
    why: 'Self-attention does not mean "only to itself"; it means Q, K and V originate from the same X. Every token can attend to all tokens unless a mask prevents it [Transformers Phase 1 p. 20].',
    wrong: {
      0: 'This is the misreading the instructor warns about: the name is confusing, but each word attends to all words.',
      2: 'That is cross-attention (encoder–decoder attention).',
      3: 'That is a window of size one, not self-attention.'
    },
    source: 'Transformers Phase 1 p. 20'
  },
  {
    id: 'nlp-05-04', block: '05',
    topic: 'Self-Attention Mechanism',
    skill: 'explain', type: 'mcq',
    prompt: 'A Transformer layer is built WITHOUT any positional encoding. Which statement is correct?',
    options: [
      'Self-attention is permutation-invariant: the output matrix is identical for every ordering, so the FFN must restore order',
      'Un-masked self-attention is permutation-equivariant (permuting the input rows permutes the output rows), so it cannot tell "Dog bites man" from "Man bites dog"; a causally masked decoder can recover some order because token i sees only tokens 1..i',
      'Residual connections and LayerNorm inject position information, so PE is optional',
      'Both masked and un-masked self-attention are exactly equivariant, so no order can ever be recovered'
    ],
    answer: 1,
    why: 'Q, K, V are per-token linear maps and QKᵀ treats tokens as a set, so permuting X permutes the output rows (equivariance). The causal mask breaks the symmetry.',
    wrong: {
      0: 'The output rows move with the input rows; they are not identical for every order (that would be invariance).',
      2: 'Residual, LayerNorm and FFN act per token and carry no position information.',
      3: 'The causal mask breaks equivariance: token i attends over a set of size i.'
    },
    source: 'Contest 2 Q1'
  },
  {
    id: 'nlp-05-05', block: '05',
    topic: 'Scaled Dot-Product Attention',
    skill: 'produce', type: 'mcq',
    prompt: 'Tokens (I, love, cats) have embeddings <code>X = [[1, 0], [0, 1], [1, 1]]</code> (one row each). <code>WQ = [[1, 2], [0, 1]]</code>, <code>WK = [[1, 0], [1, 1]]</code>, <code>WV = [[2, 0], [0, 1]]</code>, dₖ = 2. Using softmax(QKᵀ/√dₖ)V, what is the output for "cats" (row 3), to 3 decimals?',
    options: ['[1.469, 0.987]', '[1.389, 0.926]', '[2.000, 1.000]', '[1.365, 0.962]'],
    answer: 3,
    why: 'q_cats = [1, 3]; K = [[1,0],[1,1],[2,1]] → scores [1, 4, 5] → ÷√2 = [0.707, 2.828, 3.536] → softmax [0.038, 0.318, 0.644]; V = [[2,0],[0,1],[2,1]] → [1.365, 0.962].',
    wrong: {
      0: '[1.469, 0.987] skips the ÷√dₖ step, so the softmax is too peaked.',
      1: '[1.389, 0.926] is the output for row 1 (I), not row 3.',
      2: '[2, 1] is just V₃, as if cats attended only to itself.'
    },
    source: 'Contest 2 Q7'
  },
  {
    id: 'nlp-05-06', block: '05',
    topic: 'Scaled Dot-Product Attention',
    skill: 'produce', type: 'mcq',
    prompt: 'What does this code print?<pre>import numpy as np\nQ = K = np.eye(2)\nS = Q @ K.T / np.sqrt(2)\nW = np.exp(S) / np.exp(S).sum(axis=1, keepdims=True)\nprint(np.round(W, 2))</pre>',
    options: [
      '[[1. 0.] [0. 1.]]',
      '[[0.67 0.33] [0.33 0.67]]',
      '[[0.73 0.27] [0.27 0.73]]',
      '[[0.5 0.5] [0.5 0.5]]'
    ],
    answer: 1,
    why: 'S = [[0.707, 0], [0, 0.707]]. Row 1: e^0.707 = 2.028 and e⁰ = 1; 2.028/3.028 = 0.67, 1/3.028 = 0.33.',
    wrong: {
      0: 'Softmax never gives exact 0 for a finite score; e⁰ = 1 still gets weight.',
      2: '[0.73, 0.27] is softmax of [1, 0], i.e. without dividing by √2.',
      3: 'Equal weights would need equal scores, but the diagonal is 0.707 and the off-diagonal 0.'
    },
    source: 'Sample Paper Section A Q15'
  },
  {
    id: 'nlp-05-07', block: '05',
    topic: 'Scaled Dot-Product Attention',
    skill: 'explain', type: 'mcq',
    prompt: 'The components of a query q and key k (dimension dₖ = 64) are independent with mean 0 and variance 1. Why does attention use softmax(QKᵀ/√dₖ) rather than softmax(QKᵀ)?',
    options: [
      'Without scaling the rows would not sum to 1',
      'Var(q·k) = dₖ, so raw scores have standard deviation 8; this saturates softmax into near one-hot outputs with almost zero gradient, and dividing by √dₖ restores unit variance',
      'q·k has a large positive mean that grows with dₖ, and √dₖ re-centres it at zero',
      'Dividing by dₖ would be even better, making the distribution sharper'
    ],
    answer: 1,
    why: 'q·k is a sum of dₖ independent terms of variance 1, so Var = dₖ = 64 and std = 8. Large logits push softmax towards one-hot, where gradients vanish. Dividing by √dₖ gives variance 1.',
    wrong: {
      0: 'Softmax already makes every row sum to 1; scaling is about magnitude.',
      2: 'The mean is 0; the issue is the variance.',
      3: 'Dividing by dₖ gives variance 1/dₖ: scores become tiny and the softmax nearly uniform (flatter, not sharper).'
    },
    source: 'Contest 2 Q9'
  },
  {
    id: 'nlp-05-08', block: '05',
    topic: 'Scaled Dot-Product Attention',
    skill: 'produce', type: 'mcq',
    prompt: 'In one head, dₖ = 16. Query and key components are i.i.d. with mean 0 and <b>variance 4</b>. What are the variance of the raw logit q·k and of the scaled logit q·k/√dₖ?',
    options: ['256 and 1', '256 and 16', '64 and 16', '16 and 1'],
    answer: 1,
    why: 'Each product qᵢkᵢ has variance 4 × 4 = 16; 16 terms → 256. Dividing by √16 = 4 divides the variance by 16 → 16.',
    wrong: {
      0: '"Scaled variance = 1" holds only for unit-variance components; here it is σ⁴ = 16.',
      2: '64 uses σ² = 4 per term instead of σ⁴ = 16.',
      3: '16 forgets that each product term has variance 16, not 1.'
    },
    source: 'Mid-term Q15'
  },
  {
    id: 'nlp-05-09', block: '05',
    topic: 'Positional Encoding',
    skill: 'produce', type: 'mcq',
    prompt: 'Using PE(pos, 2i) = sin(pos / 10000^(2i/d)) and PE(pos, 2i+1) = cos(pos / 10000^(2i/d)) with d = 4, what is PE(1) (angles in radians, 4 decimals)?',
    options: [
      '[0.0175, 0.9998, 0.0002, 1.0000]',
      '[0, 1, 0, 1]',
      '[0.8415, 0.5403, 0.0100, 1.0000]',
      '[0.8415, 0.5403, 0.8415, 0.5403]'
    ],
    answer: 2,
    why: 'Pair i = 0: angle 1 → sin 1 = 0.8415, cos 1 = 0.5403. Pair i = 1: angle 1/10000^(2/4) = 0.01 → sin 0.01 = 0.0100, cos 0.01 ≈ 1.0000.',
    wrong: {
      0: 'This treats the angles as degrees (sin 1° = 0.0175). The formula uses radians.',
      1: '[0, 1, 0, 1] is PE(0), not PE(1).',
      3: 'This uses the same frequency for both pairs; the second pair is divided by 10000^(2/4) = 100.'
    },
    source: 'Sample Paper Section B Q10(a)'
  },
  {
    id: 'nlp-05-10', block: '05',
    topic: 'Positional Encoding',
    skill: 'explain', type: 'mcq',
    prompt: 'In sinusoidal PE each frequency ωᵢ contributes the pair (sin ωᵢp, cos ωᵢp). For a fixed offset k ≠ 0, the dot product PE(p)·PE(p + k) depends on:',
    options: ['Only k', 'Only p', 'Both p and k', 'Nothing (it is always 0)'],
    answer: 0,
    why: 'sin(ωp)sin(ω(p+k)) + cos(ωp)cos(ω(p+k)) = cos(ωk), so the sum is Σᵢ cos(ωᵢk): p cancels.',
    wrong: {
      1: 'p cancels completely by the cosine difference identity.',
      2: 'p cancels, so the similarity depends on the distance alone.',
      3: 'The sum equals d/2 at k = 0 and is non-zero in general.'
    },
    source: 'Mid-term Q16'
  },
  {
    id: 'nlp-05-11', block: '05',
    topic: 'Multi-Head Attention',
    skill: 'recognize', type: 'mcq',
    prompt: 'What is the purpose of multi-head attention?',
    options: [
      'Running several attention views in parallel, each with its own learned Q/K/V projections, so different heads capture different relations; their outputs are concatenated and projected by W_O',
      'Repeating one identical attention computation and averaging to reduce variance',
      'Splitting the sequence into chunks and attending within each chunk',
      'Stacking attention layers so each attends to the previous layer'
    ],
    answer: 0,
    why: 'Each head has its own W_Qⁱ, W_Kⁱ, W_Vⁱ, so one head may learn it → animal and another cross → road. Concat(head₁ … head_h)W_O combines them [Transformers Phase 1 pp. 15–16].',
    wrong: {
      1: 'Heads are not identical; they have different learned weights.',
      2: 'That is local/chunked attention, an efficiency technique.',
      3: 'That is depth (stacking layers), not multiple heads within one layer.'
    },
    source: 'Quiz 07 (21 Sep) Q3'
  },
  {
    id: 'nlp-05-12', block: '05',
    topic: 'Multi-Head Attention',
    skill: 'produce', type: 'input',
    prompt: 'A multi-head attention layer has d_model = 512 and h = 8 heads. Counting W_Q, W_K, W_V (all heads together) and W_O, <b>without biases</b>, how many weights does it have? Write the integer, e.g. <code>12345</code>.',
    accept: ['1048576', '1,048,576'],
    why: 'All heads together use three 512 × 512 projection blocks (8 heads × 512 × 64 each), plus W_O 512 × 512: 4 × 262,144 = 1,048,576. Each head has dₖ = 512/8 = 64.',
    source: 'new'
  },
  {
    id: 'nlp-05-13', block: '05',
    topic: 'Transformer Encoder architecture',
    skill: 'recognize', type: 'mcq',
    prompt: 'X is 4 × 8 (4 tokens, d_model = 8). It passes through one encoder layer with 2 heads. What is the shape of each head\'s output and of the layer\'s final output?',
    options: [
      'Each head 4 × 4; final output 4 × 8',
      'Each head 4 × 8; final output 4 × 16',
      'Each head 8 × 8; final output 8 × 8',
      'Each head 4 × 4; final output 4 × 4'
    ],
    answer: 0,
    why: 'dₖ = 8/2 = 4, so each head gives (4 × 4)(4 × 4) = 4 × 4. Concat → 4 × 8, × W_O (8 × 8) → 4 × 8. Shapes stay n × d_model so layers can be stacked [Transformers Phase 1 p. 17; Transformer Phase 2 p. 8].',
    wrong: {
      1: 'Heads split d_model; they do not each keep the full 8, and the output is projected back to 8.',
      2: 'The rows are tokens (4), not dimensions.',
      3: 'The concat of two 4-wide heads is 4 × 8, and W_O keeps it 4 × 8.'
    },
    source: 'Transformers Phase 1 p. 17'
  },
  {
    id: 'nlp-05-14', block: '05',
    topic: 'Residual Connections',
    skill: 'explain', type: 'mcq',
    prompt: 'X = [2, 3, 1, 4] and the attention sub-layer outputs [0.5, −1, 2, 0.5]. Which statement about the residual connection is correct?',
    options: [
      'The output is [0.5, −1, 2, 0.5]; the input is discarded',
      'The output is X + Attention(X) = [2.5, 2, 3, 4.5]; adding requires X and Attention(X) to have the same shape, which is why d_model stays fixed',
      'The output is X × Attention(X) element-wise = [1, −3, 2, 2]',
      'The residual is added only in the decoder'
    ],
    answer: 1,
    why: 'Y = X + F(X): the layer learns a change to the input, and gradients flow through the + path. Shapes must match [Transformer Phase 2 pp. 2–3].',
    wrong: {
      0: 'That is a plain layer without a residual; the residual keeps the original information.',
      2: 'A residual adds, it does not multiply.',
      3: 'Every sub-layer in both the encoder and the decoder has a residual connection.'
    },
    source: 'Transformer Phase 2 p. 2'
  },
  {
    id: 'nlp-05-15', block: '05',
    topic: 'Layer Normalization',
    skill: 'produce', type: 'mcq',
    prompt: 'Apply LayerNorm (γ = 1, β = 0, ignore ε, population variance) to the token vector x = [2, 4, 6, 8].',
    options: [
      '[0.2, 0.4, 0.6, 0.8]',
      '[−1.342, −0.447, 0.447, 1.342]',
      '[−1.162, −0.387, 0.387, 1.162]',
      '[−3, −1, 1, 3]'
    ],
    answer: 1,
    why: 'μ = 5; σ² = (9 + 1 + 1 + 9)/4 = 5; σ = 2.236; (x − 5)/2.236 = [−1.342, −0.447, 0.447, 1.342] [Transformer Phase 2 p. 3].',
    wrong: {
      0: 'This divides by the sum (20); LayerNorm subtracts the mean and divides by the standard deviation.',
      2: 'This uses the sample variance (÷ 3 → 6.67, σ = 2.582); LayerNorm divides by n.',
      3: 'This subtracts the mean but forgets to divide by σ.'
    },
    source: 'Transformer Phase 2 p. 3'
  },
  {
    id: 'nlp-05-16', block: '05',
    topic: 'Feed-Forward Neural Network',
    skill: 'produce', type: 'mcq',
    prompt: 'A Transformer feed-forward block uses d_model = 512 and d_ff = 2048, with biases in both linear layers. How many trainable parameters does it have?',
    options: ['1,048,576', '2,099,712', '2,097,152', '1,050,624'],
    answer: 1,
    why: '512 × 2048 + 2048 + 2048 × 512 + 512 = 1,048,576 + 2,048 + 1,048,576 + 512 = 2,099,712.',
    wrong: {
      0: '1,048,576 counts only one of the two weight matrices.',
      2: '2,097,152 counts both matrices but forgets the biases (2,048 + 512).',
      3: '1,050,624 is one matrix plus its bias, as if there were a single layer.'
    },
    source: 'Sample Paper Section A Q16'
  },
  {
    id: 'nlp-05-17', block: '05',
    topic: 'Encoder Block',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which order of steps is one original Transformer encoder block?',
    options: [
      'A = MHA(X); Z = LayerNorm(X + A); F = FFN(Z); Output = LayerNorm(Z + F)',
      'F = FFN(X); A = MHA(F); Output = LayerNorm(A)',
      'A = Masked MHA(X); C = Cross-attention(A); Output = FFN(C)',
      'Z = LayerNorm(X); Output = MHA(Z) × FFN(Z)'
    ],
    answer: 0,
    why: 'X → MHA → Add & Norm → FFN → Add & Norm, the four steps on the instructor\'s slide [Transformer Phase 2 p. 7].',
    wrong: {
      1: 'Attention comes first (communication), then the FFN (transformation), and both have residuals.',
      2: 'Masked self-attention and cross-attention belong to the decoder block.',
      3: 'Sub-layers are applied in sequence with residual additions, not multiplied together.'
    },
    source: 'Transformer Phase 2 p. 7'
  },
  {
    id: 'nlp-05-18', block: '05',
    topic: 'Masked Self-Attention',
    skill: 'produce', type: 'mcq',
    prompt: 'In a decoder, token 3 of a 4-token sequence has raw scores <code>QKᵀ = [4, 2, 6, 8]</code> against tokens 1–4, dₖ = 4. Token 1 is padding and is masked, and the causal mask applies. Values: <code>v1 = [1, 0]</code>, <code>v2 = [0, 2]</code>, <code>v3 = [2, 2]</code>, <code>v4 = [4, 1]</code>. Output for token 3 (3 decimals)?',
    options: ['[1.575, 1.511]', '[1.762, 2.000]', '[1.964, 2.000]', '[3.137, 1.182]'],
    answer: 1,
    why: 'Allowed keys: tokens 2 and 3. Scaled [2/2, 6/2] = [1, 3] → softmax [0.119, 0.881] → 0.119[0, 2] + 0.881[2, 2] = [1.762, 2.000].',
    wrong: {
      0: 'This forgets the padding mask and lets token 1 in.',
      2: 'This forgets ÷√dₖ = 2: softmax of [2, 6] is too peaked.',
      3: 'This applies no mask, so the future token 4 is attended to.'
    },
    source: 'Contest 2 Q6'
  },
  {
    id: 'nlp-05-19', block: '05',
    topic: 'Decoder Block',
    skill: 'recognize', type: 'mcq',
    prompt: 'What are the three sub-layers of an original Transformer decoder block, in order?',
    options: [
      'Self-attention, FFN, cross-attention',
      'Masked self-attention, cross-attention, FFN (each followed by Add & Norm)',
      'Cross-attention, masked self-attention, FFN',
      'Masked self-attention, FFN, linear + softmax'
    ],
    answer: 1,
    why: 'The decoder first looks at its own earlier tokens (masked), then at the encoder output (cross-attention), then transforms each token (FFN) [Transformer Phase 2 p. 11].',
    wrong: {
      0: 'Decoder self-attention must be masked, and cross-attention comes before the FFN.',
      2: 'The decoder first builds its own context with masked self-attention, then queries the encoder.',
      3: 'This drops cross-attention; linear + softmax sits after the whole decoder stack.'
    },
    source: 'Transformer Phase 2 p. 11'
  },
  {
    id: 'nlp-05-20', block: '05',
    topic: 'Cross-Attention',
    skill: 'recognize', type: 'mcq',
    prompt: 'In Transformer cross-attention, which is correct?',
    options: [
      'Q, K and V all come from the decoder',
      'Q comes from the decoder; K and V come from the encoder output; the score matrix is (target length) × (source length)',
      'Q comes from the encoder; K and V from the decoder',
      'Q, K and V all come from the encoder'
    ],
    answer: 1,
    why: 'Q = X_decoder W_Q, K = X_encoder W_K, V = X_encoder W_V: the decoder asks which source words matter for the word it is generating [Transformer Phase 2 p. 12].',
    wrong: {
      0: 'All from the decoder is masked self-attention.',
      2: 'The roles are reversed: the decoder is the one asking (query).',
      3: 'All from the encoder is encoder self-attention.'
    },
    source: 'Transformer Phase 2 p. 12'
  },
  {
    id: 'nlp-05-21', block: '05',
    topic: 'Linear Layer and Softmax',
    skill: 'produce', type: 'mcq',
    prompt: 'The decoder\'s final vector has size 512 and the vocabulary has 10,000 words. What is the shape of the output weight matrix and of the logits for one position?',
    options: [
      'W: 512 × 512; logits 1 × 512',
      'W: 512 × 10,000; logits 1 × 10,000',
      'W: 10,000 × 10,000; logits 1 × 10,000',
      'W: 512 × 1; logits 1 × 1'
    ],
    answer: 1,
    why: 'logits = hW + b with W ∈ ℝ^(512 × 10,000), giving one score per vocabulary word; softmax turns them into next-token probabilities [Transformer Phase 2 p. 14].',
    wrong: {
      0: 'A 512 × 512 matrix keeps the model dimension; it cannot score 10,000 words.',
      2: 'The input to the layer is the 512-dimensional decoder vector, not a 10,000-dimensional one.',
      3: 'One logit cannot give a distribution over 10,000 words.'
    },
    source: 'Transformer Phase 2 p. 14'
  },
  {
    id: 'nlp-05-22', block: '05',
    topic: 'Teacher Forcing',
    skill: 'explain', type: 'mcq',
    prompt: 'Why does teacher forcing allow a Transformer decoder to be trained in parallel while inference stays sequential?',
    options: [
      'In training the true target, shifted right, is the decoder input, so all positions are computed in one pass with a causal mask; at inference the next input is the model\'s own output, which does not exist until the previous step finishes',
      'Teacher forcing removes the causal mask during training',
      'Teacher forcing is used at inference to feed the reference translation',
      'Teacher forcing makes the encoder run once per output token'
    ],
    answer: 0,
    why: 'All true previous tokens are known in training, so every position\'s prediction is computed at once; the mask stops each position from seeing its own answer. At inference tokens must be produced one at a time.',
    wrong: {
      1: 'The causal mask is essential with teacher forcing; without it each position could copy its target.',
      2: 'At inference there is no reference; the model feeds back its own outputs.',
      3: 'The encoder runs once per source sentence, in both training and inference.'
    },
    source: 'adapted from Sample Paper Section B Q8'
  },
  {
    id: 'nlp-05-23', block: '05',
    topic: 'Autoregressive text generation',
    skill: 'recognize', type: 'mcq',
    prompt: 'A trained translation Transformer has produced "&lt;BOS&gt; J\' aime". What happens at the next step?',
    options: [
      'The decoder processes "&lt;BOS&gt; J\' aime", uses masked self-attention and cross-attention, and the softmax at the last position gives the next token (e.g. "les"), which is appended',
      'The decoder predicts all the remaining words at once',
      'The encoder re-reads the source with the decoder output appended',
      'Generation stops, because the decoder has seen two tokens'
    ],
    answer: 0,
    why: 'Autoregressive generation appends one token per step and feeds the sequence back until &lt;EOS&gt; [Transformer Phase 2 pp. 14–15].',
    wrong: {
      1: 'Each token depends on the previous ones, so tokens are produced one at a time.',
      2: 'The encoder output is computed once and reused by cross-attention.',
      3: 'Generation stops only when &lt;EOS&gt; (or a length limit) is produced.'
    },
    source: 'Transformer Phase 2 pp. 14–15'
  },
  {
    id: 'nlp-05-24', block: '05',
    topic: 'Computational complexity of Self-Attention',
    skill: 'produce', type: 'mcq',
    prompt: 'For n = 100 tokens and d = 512, self-attention costs about n²d operations per layer and a recurrent layer about nd². Which is cheaper?',
    options: [
      'Self-attention, about 5 times cheaper',
      'Both cost the same',
      'Self-attention, about 100 times cheaper',
      'The RNN, about 5 times cheaper'
    ],
    answer: 0,
    why: 'n²d = 10,000 × 512 = 5,120,000; nd² = 100 × 262,144 = 26,214,400; ratio 5.12. Self-attention is cheaper while n < d.',
    wrong: {
      1: 'They are equal only when n = d (512 tokens).',
      2: 'The ratio is d/n = 5.12, not 100.',
      3: 'The RNN term nd² is the larger one here.'
    },
    source: 'Sample Paper Section A Q17'
  },
  {
    id: 'nlp-05-25', block: '05',
    topic: 'Computational complexity of Self-Attention',
    skill: 'recognize', type: 'mcq',
    prompt: 'Attention entry counts are 256, 4,096 and 65,536 for sequence lengths 16, 64 and 256. When the length grows 16 times (16 → 256), by what factor do the entries grow?',
    options: ['16 times', '256 times', '64 times', '4 times'],
    answer: 1,
    why: 'Entries = n². 65,536 / 256 = 256 = 16². Multiplying the length by k multiplies the entries by k².',
    wrong: {
      0: '16 would be linear growth; attention scores every pair.',
      2: '64 assumes an exponent of 1.5, which has no basis.',
      3: '4 would hold only if each token linked to a fixed number of neighbours.'
    },
    source: 'Quiz 08 (23 Sep) Q1'
  },
  {
    id: 'nlp-05-26', block: '05',
    topic: 'Memory and long-sequence limitations',
    skill: 'produce', type: 'mcq',
    prompt: 'A layer has d_model = 1024, h = 16 heads (dₖ = 64) and processes n = 4,096 tokens in fp16 (2 bytes). A naive implementation stores the full QKᵀ score matrices of all heads for one layer. How much memory (1 MiB = 2²⁰ bytes)?',
    options: ['32 MiB', '256 MiB', '512 MiB', '1 GiB'],
    answer: 2,
    why: 'One head: 4,096² = 16,777,216 scores. 16 heads: 268,435,456 scores × 2 bytes = 536,870,912 bytes = 512 MiB. dₖ does not matter.',
    wrong: {
      0: '32 MiB counts only one head.',
      1: '256 MiB counts entries (256 Mi) and forgets the 2 bytes each.',
      3: '1 GiB uses 4 bytes per number (fp32).'
    },
    source: 'Mid-term Q17'
  },
  {
    id: 'nlp-05-27', block: '05',
    topic: 'Autoregressive generation limitations',
    skill: 'explain', type: 'mcq',
    prompt: 'Training a decoder-only Transformer is highly parallel. Why is generation still slow, and what is the standard fix for the repeated work?',
    options: [
      'Generation is sequential: token t needs tokens 1..t−1, so each token is a new forward pass; without caching, keys and values of earlier tokens are recomputed every step. The KV cache stores them.',
      'Generation is slow because softmax cannot run on GPUs; FlashAttention fixes this',
      'Generation is slow because positional encodings must be recomputed; RoPE fixes this',
      'Generation is slow because the encoder must be re-run for each token; teacher forcing fixes this'
    ],
    answer: 0,
    why: '"Token 2 depends on token 1 … generation cannot simply generate all future tokens independently. That leads to KV cache" [Limitations p. 3].',
    wrong: {
      1: 'Softmax runs fine on GPUs; the bottleneck is the token-by-token dependency.',
      2: 'RoPE changes how position enters the scores; it does not remove sequential generation.',
      3: 'Decoder-only models have no encoder, and teacher forcing is a training method.'
    },
    source: 'Limitations p. 3'
  },
  {
    id: 'nlp-05-28', block: '05',
    topic: 'Positional encoding limitations',
    skill: 'explain', type: 'mcq',
    prompt: 'With sinusoidal PE and W_Q = W_K = I, a query at position p gives keys at p − 2 and p + 2 exactly the same score. Why, and why is this a limitation?',
    options: [
      'Because PEₚ·PEₚ₊ₖ = Σ cos(ωᵢk) and cos(−k) = cos k: the score depends on the distance but not the direction, so the model cannot tell "2 before" from "2 after" from this term',
      'Because sinusoidal PE is learned and was trained on symmetric data',
      'Because softmax always gives equal weights to keys at equal distance',
      'Because positions beyond the training length all get the same encoding'
    ],
    answer: 0,
    why: 'Cosine is even, so left and right offsets of the same size score identically. Rotating the key projection (as in RoPE) gives a sin k term, which is odd, and breaks the tie.',
    wrong: {
      1: 'Sinusoidal PE is a fixed formula, not learned.',
      2: 'Softmax gives equal weights only when the scores are equal; the equality comes from cos being even.',
      3: 'Sinusoidal PE gives distinct vectors for every position; length extrapolation is a different limitation.'
    },
    source: 'adapted from Worksheet Section A Q1(e)'
  },
  {
    id: 'nlp-05-29', block: '05',
    topic: 'Efficient Attention',
    skill: 'explain', type: 'mcq',
    prompt: 'A team proposes for their long-document NER tagger: (i) add more annotated long judgements, (ii) replace standard attention with a linear-complexity variant, (iii) report F1 by document-length bucket. Which mapping to failure types (A = Architectural, D = Data-driven, E = Evaluation) is correct?',
    options: [
      '(i) D, (ii) A, (iii) E',
      '(i) A, (ii) E, (iii) A',
      'All three are A, because the root cause is the quadratic cost',
      '(ii) and (iii) are E; (i) is A'
    ],
    answer: 0,
    why: 'More data targets data gaps; changing the attention mechanism attacks the quadratic wall (architecture); refining the metric fixes an evaluation gap.',
    wrong: {
      1: 'More data does not change computational complexity, so (i) is not architectural.',
      2: 'The metric gap and data gaps are separate from the quadratic wall.',
      3: 'Replacing the attention mechanism is an architectural change, not a measurement change.'
    },
    source: 'Quiz 08 (23 Sep) Q4'
  },
  {
    id: 'nlp-05-30', block: '05',
    topic: 'Sparse and Local Attention',
    skill: 'produce', type: 'input',
    prompt: 'A sequence of n = 4,096 tokens uses local (sliding-window) attention with window w = 256 instead of full attention. How many times fewer scores are stored per head? Write the integer.',
    accept: ['16'],
    why: 'Full: 4,096 × 4,096 = 16,777,216. Local: 4,096 × 256 = 1,048,576. Ratio = n/w = 16.',
    source: 'Sample Paper Section B Q9(b)'
  },
  {
    id: 'nlp-05-31', block: '05',
    topic: 'Relative Positional Encoding',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which description fits relative positional encoding?',
    options: [
      'A learned or fixed term that depends on the offset j − i between query and key is added inside the attention score, so the same distance is treated the same anywhere in the sequence',
      'A vector for each absolute position is added to the token embedding at the input only',
      'Keys and values of earlier tokens are stored to avoid recomputation',
      'Every token attends only to a fixed window of neighbours'
    ],
    answer: 0,
    why: 'Relative schemes (Shaw et al., T5 bias, ALiBi −m|i − j|) put the distance into the score itself, which matches how language depends on distance and extrapolates better.',
    wrong: {
      1: 'That is absolute (sinusoidal or learned) positional encoding.',
      2: 'That is the KV cache.',
      3: 'That is local attention.'
    },
    source: 'Limitations p. 2'
  },
  {
    id: 'nlp-05-32', block: '05',
    topic: 'Rotary Positional Embeddings (RoPE)',
    skill: 'recognize', type: 'mcq',
    prompt: 'Why is Rotary Positional Embedding (RoPE) attractive for long contexts?',
    options: [
      'It stores keys and values of past tokens to avoid recomputation',
      'It removes the need for any positional information',
      'It rotates queries and keys by position-dependent angles, so the attention score depends on relative position',
      'It adds a learned vector to every token embedding, limited to the training length'
    ],
    answer: 2,
    why: '(R(mθ)q)·(R(nθ)k) = qᵀR((n − m)θ)k: only the offset n − m matters, no learned length-limited table is needed, and it is applied at every layer.',
    wrong: {
      0: 'That is the KV cache.',
      1: 'RoPE still encodes position; it does so by rotation instead of addition.',
      3: 'That is learned absolute position embedding, the kind RoPE improves on.'
    },
    source: 'Sample Paper Section A Q18'
  },
  {
    id: 'nlp-05-33', block: '05',
    topic: 'KV Cache',
    skill: 'produce', type: 'mcq',
    prompt: 'A decoder has 32 layers, 32 heads, head dimension 128, and stores keys and values in 16-bit (2-byte) format. The KV cache for one sequence of 2,048 tokens is approximately:',
    options: ['0.5 GB', '4 GB', '2 GB', '1 GB'],
    answer: 3,
    why: '2 (K and V) × 32 layers × 32 heads × 128 × 2,048 tokens × 2 bytes = 1,073,741,824 bytes = 1 GiB.',
    wrong: {
      0: '0.5 GB forgets the factor 2 for storing both K and V.',
      1: '4 GB uses 4 bytes per number and double-counts.',
      2: '2 GB uses fp32 (4 bytes) instead of 16-bit.'
    },
    source: 'Sample Paper Section A Q19'
  }
);
