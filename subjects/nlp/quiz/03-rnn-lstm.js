window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'nlp-03-01',
    block: '03',
    topic: 'Introduction to sequence modelling',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'What does "reading a sentence one word at a time, in order, with a running memory" add compared with averaging all the word vectors together?',
    options: [
      'A larger embedding dimension',
      'Sensitivity to the position and order of words',
      'Automatic translation between languages',
      'A fixed-size vocabulary'
    ],
    answer: 1,
    why: 'Averaging destroys order: "Dog bites man" and "Man bites dog" give the same average. A sequential reader\'s memory depends on WHERE each word appears, not just which words are present [Quiz 06 (16 Sep) Q1].',
    wrong: {
      0: 'The embedding size is chosen separately; reading in order does not change it.',
      2: 'Translation is one task a sequence model can be trained for, not what sequential reading itself adds.',
      3: 'The vocabulary is fixed by the tokenizer, whatever model reads the tokens.'
    },
    source: 'Quiz 06 (16 Sep) Q1'
  },
  {
    id: 'nlp-03-02',
    block: '03',
    topic: 'Recurrent Neural Networks (RNN)',
    skill: 'produce',
    type: 'mcq',
    prompt: 'An RNN has embedding_dim = 6 and hidden_dim = 4 and uses <pre>h_t = tanh(Wx @ x_t + Wh @ h_prev)</pre>What are the shapes of Wx and Wh?',
    options: ['(6, 4) and (4, 4)', '(4, 6) and (4, 4)', '(4, 4) and (4, 6)', '(4, 6) and (6, 6)'],
    answer: 1,
    why: 'Wx maps a 6-dim input to the 4-dim hidden space, so it is (hidden, input) = (4, 6). Wh maps hidden to hidden, so it is always (hidden, hidden) = (4, 4) [Quiz 06 (16 Sep) Q3].',
    wrong: {
      0: '(6, 4) @ x_t would need a 4-dim input and give a 6-dim output. With column vectors, the output size comes first: (4, 6).',
      2: 'This swaps the two matrices: Wh must be square (hidden × hidden).',
      3: 'Wh multiplies the 4-dim hidden state and returns a 4-dim state, so it is (4, 4), not (6, 6).'
    },
    source: 'Quiz 06 (16 Sep) Q3'
  },
  {
    id: 'nlp-03-03',
    block: '03',
    topic: 'Recurrent Neural Networks (RNN)',
    skill: 'explain',
    type: 'mcq',
    prompt: 'A vanilla RNN language model updates one fixed-size hidden state per word and predicts the next word from that state alone. Two different prefixes, of different lengths and meanings, end in exactly the same hidden state, and the next input word is the same. What is forced by the architecture itself?',
    options: [
      'The model must still give different predictions, because the state stores the prefix length implicitly',
      'The model has failed to train, because a trained network never maps two prefixes to one state',
      'From this step on, the model cannot behave differently for the two prefixes, since it reaches the past only through this shared state',
      'The output layer can still separate them, because it also sees the embeddings of earlier words'
    ],
    answer: 2,
    why: 'Each next state and output is a deterministic function of the current state and the current input, with the same weights every step. Same state + same input ⇒ identical futures. The hidden state is a lossy summary; everything remembered must pass through it [mid-term Q20].',
    wrong: {
      0: 'Nothing automatically records the length; the state holds only the features training made useful, and two different lengths can collide exactly.',
      1: 'A finite state must map many histories to the same vector; collisions are unavoidable and even desirable when the futures are the same.',
      3: 'The output layer is fed only by the hidden state; it has no separate access to earlier word embeddings.'
    },
    source: 'Mid-term Q20'
  },
  {
    id: 'nlp-03-04',
    block: '03',
    topic: 'Forward propagation in RNN',
    skill: 'produce',
    type: 'input',
    prompt: 'A linear RNN follows <code>h_t = 0.5·h_(t−1) + x_t</code> with <code>h_0 = 0</code>. For the inputs 2, 4, 2, what is h_3?',
    accept: ['4.5'],
    why: 'h_1 = 0.5(0) + 2 = 2; h_2 = 0.5(2) + 4 = 5; h_3 = 0.5(5) + 2 = 4.5. A linear RNN has no tanh, so do not squash. Verified by script.',
    source: 'Sample paper Section A Q9'
  },
  {
    id: 'nlp-03-05',
    block: '03',
    topic: 'Forward propagation in RNN',
    skill: 'produce',
    type: 'mcq',
    prompt: 'A one-unit tanh RNN uses <code>h_t = tanh(1·x_t + 0.5·h_(t−1))</code>, <code>h_0 = 0</code>. The inputs are x_1 = 1, x_2 = 0. What is h_2 (4 decimals)? (tanh(1) = 0.7616, tanh(0.3808) = 0.3634, tanh(1.3808) = 0.8811)',
    options: ['0.7616', '0.3808', '0.3634', '0.8811'],
    answer: 2,
    why: 'h_1 = tanh(1 + 0) = 0.7616. h_2 = tanh(0 + 0.5 × 0.7616) = tanh(0.3808) = 0.3634. Verified by script.',
    wrong: {
      0: '0.7616 is h_1. The question asks for h_2.',
      1: '0.3808 is the pre-activation of step 2; tanh has not been applied.',
      3: '0.8811 = tanh(1 + 0.3808) adds x_1 again at step 2; the step-2 input is x_2 = 0.'
    },
    source: 'new'
  },
  {
    id: 'nlp-03-06',
    block: '03',
    topic: 'Backpropagation Through Time (BPTT)',
    skill: 'produce',
    type: 'input',
    prompt: 'Linear RNN <code>h_t = w·h_(t−1) + x_t</code>, w = 0.5, h_0 = 0, inputs x = (1, 2, 3), loss <code>L = ½(h_3 − 4)²</code>. Using BPTT, what is dL/dw?',
    accept: ['0.75', '3/4', '.75'],
    why: 'Forward: h_1 = 1, h_2 = 2.5, h_3 = 4.25, L = 0.03125. dL/dh_3 = h_3 − 4 = 0.25. ∂h_t/∂w = h_(t−1) + w·∂h_(t−1)/∂w gives 0, 1, 2.5 + 0.5 × 1 = 3. dL/dw = 0.25 × 3 = 0.75. Check by unrolling: h_3 = w²x_1 + w x_2 + x_3, derivative 2w x_1 + x_2 = 3. Verified numerically.',
    source: 'Sample paper Section B Q5'
  },
  {
    id: 'nlp-03-07',
    block: '03',
    topic: 'Backpropagation Through Time (BPTT)',
    skill: 'explain',
    type: 'mcq',
    prompt: 'A recurrent LM is trained on a very long text split into consecutive segments. Each segment\'s final hidden state is passed on as the next segment\'s initial state, but gradients are back-propagated only inside the current segment. What does this allow the model to learn?',
    options: [
      'Only information inside the current segment, because carrying the state without its gradient equals resetting it to zeros',
      'Long-range dependencies, but only if segments are shuffled randomly',
      'It can use information from earlier segments at prediction time, but gets no direct learning signal that rewards storing information across the boundary',
      'Dependencies spanning many segments, because carrying the state forward makes the learning signal cross the boundary automatically'
    ],
    answer: 2,
    why: 'This is truncated BPTT. The forward pass carries real traces of earlier text, so the model can use them; but the backward pass is cut at the boundary, so nothing directly teaches it to keep information for later segments [mid-term Q22].',
    wrong: {
      0: 'A carried state is not a zero state: its values differ and the model can exploit them. Only the gradient is cut.',
      1: 'Shuffling would remove even the forward-pass information from earlier text and creates no long-range learning signal.',
      3: 'The state is carried forward only. Cutting the backward pass at the boundary is the whole point of truncation.'
    },
    source: 'Mid-term Q22'
  },
  {
    id: 'nlp-03-08',
    block: '03',
    topic: 'Vanishing and exploding gradient problems',
    skill: 'produce',
    type: 'mcq',
    prompt: 'A gradient vector g = (12, 16) is clipped by norm with threshold 5. What is the clipped gradient?',
    options: ['(12, 16)', '(5, 5)', '(3, 4)', '(0.6, 0.8)'],
    answer: 2,
    why: '‖g‖ = √(144 + 256) = 20 > 5, so g is rescaled by 5/20: (3, 4), which has norm 5 and the same direction. Verified by script.',
    wrong: {
      0: 'The norm 20 exceeds the threshold 5, so the gradient must be clipped.',
      1: '(5, 5) clips each component by value to [−5, 5]. That changes the direction; clipping by norm does not.',
      3: '(0.6, 0.8) is the unit vector (threshold 1). With threshold 5 the result has length 5.'
    },
    source: 'Sample paper Section A Q10'
  },
  {
    id: 'nlp-03-09',
    block: '03',
    topic: 'Vanishing and exploding gradient problems',
    skill: 'explain',
    type: 'mcq',
    prompt: 'An RNN must use one token at the very start of a long input. Loss plateaus; the gradient reaching the earliest steps is tiny while the last few steps have normal gradients. A colleague proposes gradient-norm clipping. What is the most accurate assessment?',
    options: [
      'Clipping will help if the threshold is set below the smallest observed gradient norm',
      'Clipping only limits gradients that are too large and cannot amplify tiny ones, so the credit-assignment failure remains; a structural change such as gating targets the real cause',
      'Clipping will help, because it rescales all gradient components to a healthy size',
      'Clipping is irrelevant because the hidden state is physically unable to carry the early token, so nothing can help'
    ],
    answer: 1,
    why: 'Clipping treats exploding gradients by shrinking a too-large gradient; it never enlarges a small one. This is a vanishing gradient: the signal fades through many multiplications. LSTM/GRU gating gives the signal a path with less shrinking [mid-term Q21].',
    wrong: {
      0: 'A very low threshold only shrinks the gradient everywhere; the early and late parts keep the same relative sizes.',
      2: 'Clipping scales the whole gradient down when its norm is big; it does not rebalance early vs late, and it cannot boost a signal.',
      3: 'Vanishing gradients are a learning problem, not a representation limit: suitable weights could carry the token forward, but training cannot find them. Gating helps.'
    },
    source: 'Mid-term Q21'
  },
  {
    id: 'nlp-03-10',
    block: '03',
    topic: 'Vanishing and exploding gradient problems',
    skill: 'produce',
    type: 'mcq',
    prompt: 'A linear RNN <code>h_t = 0.5·h_(t−1) + x_t</code> runs for 50 steps. By what factor is the contribution of the FIRST input scaled in h_50 (and so in the gradient)?',
    options: ['0.5 × 50 = 25', '0.5^49 ≈ 1.8 × 10⁻¹⁵', '0.5^50 ≈ 8.9 × 10⁻¹⁶ exactly, because there are 50 steps', '1, because the weights are shared'],
    answer: 1,
    why: 'Unrolled, h_50 = w^49·x_1 + w^48·x_2 + … + x_50. The first input passes through 49 multiplications by w = 0.5: 0.5^49 ≈ 1.8 × 10⁻¹⁵. The early signal vanishes, so the RNN cannot learn long-range dependencies. Verified by script.',
    wrong: {
      0: 'The factor multiplies at every step; it does not add. Repeated multiplication by 0.5 shrinks, it never grows to 25.',
      2: 'x_1 enters at step 1, so it is multiplied by w at steps 2 to 50: 49 times, not 50.',
      3: 'Sharing weights means the same w is applied at every step, which is exactly why its power, w^49, appears.'
    },
    source: 'adapted from Sample paper Section B Q5'
  },
  {
    id: 'nlp-03-11',
    block: '03',
    topic: 'Long Short-Term Memory (LSTM)',
    skill: 'explain',
    type: 'mcq',
    prompt: 'In an LSTM, <code>C_t = f_t ⊙ C_(t−1) + i_t ⊙ C̃_t</code> (C = cell state, f = forget gate). Which statement best explains why LSTMs mitigate the vanishing-gradient problem of a vanilla tanh RNN?',
    options: [
      'Because sigmoid gates are bounded in (0, 1), the gradient can never vanish',
      'Along the cell-state path ∂C_t/∂C_(t−1) = diag(f_t): the update is additive and element-wise, with no repeated multiplication by W_h and tanh′, so when f_t ≈ 1 the gradient flows almost unchanged',
      'Because the LSTM has four layers and more parameters, which exactly cancels the gradient decay',
      'Because the cell state passes through tanh at every step, whose derivative is exactly 1'
    ],
    answer: 1,
    why: 'The cell state is a conveyor belt. Over T steps the gradient along it is the product of the forget gates, which stays near 1 when they stay near 1 (0.99^50 ≈ 0.61 vs 0.5^50 ≈ 10⁻¹⁵). It is a mitigation: if f &lt; 1 it still decays [Contest 2 Q2].',
    wrong: {
      0: 'Bounded gates do not prevent vanishing: a product of many numbers below 1 can still go to 0.',
      2: 'Parameter count has nothing to do with gradient flow along the cell state.',
      3: 'The cell update itself has no tanh on the C_(t−1) path, and tanh′ ≤ 1 anyway, equal to 1 only at 0.'
    },
    source: 'Contest 2 Q2'
  },
  {
    id: 'nlp-03-12',
    block: '03',
    topic: 'LSTM architecture and gates: Forget gate, Input gate, Cell state, Output gate',
    skill: 'produce',
    type: 'mcq',
    prompt: 'A one-unit LSTM has x_t = 1, h_(t−1) = 0.5, C_(t−1) = 1, biases 0. Pre-activations: forget 1·x + 2·h, input −1·x + 2·h, candidate 2·x − 2·h, output 1·x + 1·h. Gates use sigmoid, the candidate uses tanh. What is h_t (3 decimals)? (σ(2) = 0.881, σ(0) = 0.5, tanh(1) = 0.762, σ(1.5) = 0.818, tanh(1.262) = 0.851)',
    options: ['1.031', '0.578', '0.297', '0.696'],
    answer: 3,
    why: 'f = σ(2) = 0.881, i = σ(0) = 0.5, C̃ = tanh(1) = 0.762, o = σ(1.5) = 0.818. C_t = 0.881 × 1 + 0.5 × 0.762 = 1.262. h_t = 0.818 × tanh(1.262) = 0.818 × 0.851 = 0.696. Verified by script.',
    wrong: {
      0: '1.031 = o × C_t: it skips the tanh. The formula is h_t = o_t ⊙ tanh(C_t).',
      1: '0.578 = o × tanh(f × C_(t−1)) ignores the input-gate update i × C̃.',
      2: '0.297 = o × tanh(i × C̃) ignores the forget path f × C_(t−1).'
    },
    source: 'Contest 2 Q8'
  },
  {
    id: 'nlp-03-13',
    block: '03',
    topic: 'LSTM architecture and gates: Forget gate, Input gate, Cell state, Output gate',
    skill: 'produce',
    type: 'input',
    prompt: 'An LSTM layer has input size 10 and hidden size 20. Counting the four sets of weights and biases (one bias vector per gate), how many trainable parameters are there?',
    accept: ['2480', '2,480'],
    why: 'Each gate: weights 20 × (20 + 10) = 600 plus bias 20 = 620. Four gates (forget, input, candidate, output): 4 × 620 = 2,480. Forgetting the biases gives 2,400; one gate alone (= a plain RNN) is 620. Verified by script.',
    source: 'Sample paper Section A Q11'
  },
  {
    id: 'nlp-03-14',
    block: '03',
    topic: 'LSTM architecture and gates: Forget gate, Input gate, Cell state, Output gate',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'In "The cats, which were sitting near the window all afternoon, were hungry", what should the LSTM gates do for the cell slot that stores "the subject is plural" while reading the clause "which were sitting near the window"?',
    options: [
      'Forget gate ≈ 0 and input gate ≈ 1, to replace the subject with "window"',
      'Forget gate ≈ 1 and input gate ≈ 0, to keep "plural" unchanged until the main verb',
      'Output gate ≈ 1 at every word, so the information is shown continuously',
      'All gates ≈ 0.5, so half the information is kept'
    ],
    answer: 1,
    why: 'Inside the clause the subject\'s number must be kept (forget ≈ 1) and not overwritten by the clause\'s own words (input ≈ 0). At "cats" the input gate wrote it; at the main verb "were" the output gate exposes it so the model predicts "were".',
    wrong: {
      0: 'Forgetting would erase the plural subject; "window" is not the subject of "were hungry".',
      2: 'The output gate can stay low during the clause; the information is needed only at the main verb. Showing it is not what keeps it.',
      3: 'Half-keeping at every step would shrink the stored value by 0.5 per word and lose it over the long clause.'
    },
    source: 'adapted from Sample paper Section B Q6'
  },
  {
    id: 'nlp-03-15',
    block: '03',
    topic: 'RNN vs LSTM',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Which comparison of a vanilla RNN and an LSTM of the same input and hidden size is correct?',
    options: [
      'The RNN rewrites its whole state every step; the LSTM edits a cell state additively through gates and has about 4 times the parameters',
      'The LSTM has fewer parameters because its gates share one weight matrix',
      'The LSTM processes all time steps in parallel, while the RNN is sequential',
      'The RNN handles long-range dependencies better because it has no gates to block information'
    ],
    answer: 0,
    why: 'RNN: h_t = tanh(W_x x_t + W_h h_(t−1) + b), a full rewrite. LSTM: C_t = f ⊙ C_(t−1) + i ⊙ C̃, an additive edit with four weight sets (input 10, hidden 20: 620 vs 2,480).',
    wrong: {
      1: 'Each of the four LSTM layers (f, i, C̃, o) has its own weights, so it has 4× the parameters of the RNN.',
      2: 'Both are sequential: step t needs step t − 1. Parallelism over time comes with the Transformer.',
      3: 'The opposite: the RNN\'s gradient vanishes over long gaps; LSTM gates are what let information and gradients survive.'
    },
    source: 'new'
  },
  {
    id: 'nlp-03-16',
    block: '03',
    topic: 'Sequence-to-sequence (Encoder–Decoder) architecture',
    skill: 'explain',
    type: 'mcq',
    prompt: 'In an early encoder–decoder translation model, the encoder compresses the source sentence into one fixed-size vector. Reversing the order of the source words (target unchanged) clearly improved results, but quality still dropped for very long sentences. Which explanation fits both observations?',
    options: [
      'Reversal put the first source words closer in time to the first target words, easing early dependencies, but the single fixed-size vector still had to carry everything',
      'Reversal removed the vanishing-gradient problem completely, so long sentences failed only from lack of data',
      'Reversal made the decoder ignore the encoder vector at later steps',
      'Reversal reduced the information the encoder must store, so the vector could in principle hold any length'
    ],
    answer: 0,
    why: 'For most language pairs the start of the source matches the start of the target; reversing shortens those distances and gives the optimiser easy short-range dependencies. It does not change the vector\'s fixed capacity, so long inputs stay hard [mid-term Q23].',
    wrong: {
      1: 'Reversal changes some distances but does not remove vanishing gradients, and the long-sentence drop is a capacity problem.',
      2: 'The decoder\'s only source information is the encoder vector; reversal gives it no reason to ignore it.',
      3: 'The same information must still be stored; reversal changes its order, not its amount.'
    },
    source: 'Mid-term Q23'
  },
  {
    id: 'nlp-03-17',
    block: '03',
    topic: 'Context vector and information bottleneck',
    skill: 'produce',
    type: 'input',
    prompt: 'A source sentence produces T = 25 encoder states, each of dimension d = 128. How many floating-point values are available if the decoder can access every encoder state, and how many times more is that than a single context vector of dimension 128? Answer as <code>total, ratio</code>, e.g. <code>1000, 8</code>.',
    accept: ['3200, 25', '3200,25'],
    why: 'All states: 25 × 128 = 3,200 values. One context vector: 128 values. 3,200 / 128 = 25 times more. That gap is the information bottleneck that attention removes by letting the decoder look at every encoder state [Worksheet Q4(g)].',
    source: 'adapted from NLP Practice Worksheet Q4(g)'
  }
);
