window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'nlp-04-01', block: '04',
    topic: 'Limitations of the traditional Encoder–Decoder architecture',
    skill: 'explain', type: 'mcq',
    prompt: 'Early encoder–decoder translators squeezed the whole source sentence into one fixed-size vector. Reversing the source word order improved results, but quality still dropped for very long sentences. Which explanation fits both observations?',
    options: [
      'Reversal put the first source words closer to the first target words, easing early dependencies, but the single fixed vector still had to carry everything, so long inputs stayed hard',
      'Reversal removed the vanishing-gradient problem completely, so long sentences failed only because of limited training data',
      'Reversal reduced the amount of information to store, so the fixed vector became large enough for any length',
      'Reversal made the decoder ignore the encoder vector, so long sentences came from the decoder alone'
    ],
    answer: 0,
    why: 'Reversal shortens the distance between matching early words, but the information bottleneck (one fixed vector for the whole input) is untouched. Attention removed that bottleneck by letting the decoder look at all encoder states.',
    wrong: {
      1: 'Reversal changes some distances but does not remove vanishing gradients, and the long-sentence drop is caused by the fixed capacity of the vector.',
      2: 'The same information must still be stored; reversal changes the order, not the amount.',
      3: 'In this model the encoder vector is the decoder\'s only source information; reversal gives no reason to ignore it.'
    },
    source: 'adapted from Mid-term Q23'
  },
  {
    id: 'nlp-04-02', block: '04',
    topic: 'Introduction to Attention Mechanism',
    skill: 'recognize', type: 'mcq',
    prompt: 'In an attention-based encoder–decoder, how is the context vector used by the decoder produced?',
    options: [
      'Once, from the last encoder hidden state, and reused for every output word',
      'Afresh at every decoder step, as a weighted sum of all encoder hidden states with weights that depend on the current decoder state',
      'By concatenating all encoder hidden states into one long vector',
      'By choosing exactly one encoder hidden state, the one with the highest score'
    ],
    answer: 1,
    why: 'Attention keeps every encoder state and builds a new context cₜ = Σ αₜᵢ hᵢ at each decoder step. Changing the decoder state changes the scores, the weights and the context [Attention PDF p. 2].',
    wrong: {
      0: 'That is the old fixed-vector encoder–decoder, the bottleneck attention was built to remove.',
      2: 'Concatenation would give a vector whose size grows with the input; attention takes a weighted sum, so c has the size of one hidden state.',
      3: 'Attention is soft: every state gets some weight. Picking one state is hard attention, a different mechanism.'
    },
    source: 'Attention PDF pp. 1–2'
  },
  {
    id: 'nlp-04-03', block: '04',
    topic: 'Query, Key and Value (Q, K, V)',
    skill: 'recognize', type: 'mcq',
    prompt: 'In encoder–decoder (cross) attention, where do the query, keys and values come from?',
    options: [
      'Query, keys and values all come from the encoder',
      'Query from the encoder; keys and values from the decoder',
      'Query from the decoder state; keys and values from the encoder states',
      'Query, keys and values all come from the decoder'
    ],
    answer: 2,
    why: 'The decoder asks "which input words help me now?", so its state is the query. The encoder states are matched (keys) and averaged (values) [Attention PDF p. 2; Transformers Phase 1 p. 2].',
    wrong: {
      0: 'If everything came from the encoder, that would be self-attention inside the encoder, not encoder–decoder attention.',
      1: 'The roles are reversed. The decoder is the one asking, so it supplies the query.',
      3: 'All three from the decoder is (masked) self-attention inside the decoder.'
    },
    source: 'Attention PDF p. 2'
  },
  {
    id: 'nlp-04-04', block: '04',
    topic: 'Alignment scores',
    skill: 'produce', type: 'input',
    prompt: 'Luong dot scoring: decoder state <code>s = [0.8, 0.6]</code>, encoder states <code>h1 = [1, 0]</code>, <code>h2 = [0.5, 1]</code>, <code>h3 = [1, 1.5]</code>. Write the three alignment scores e1, e2, e3 separated by commas, e.g. <code>0.1, 0.2, 0.3</code>.',
    accept: ['0.8, 1.0, 1.7', '0.8,1,1.7', '.8,1,1.7', '0.8,1.0,1.7'],
    why: 'eᵢ = s·hᵢ: 0.8·1 + 0.6·0 = 0.8; 0.8·0.5 + 0.6·1 = 1.0; 0.8·1 + 0.6·1.5 = 1.7 [Attention PDF p. 1].',
    source: 'Attention PDF p. 1'
  },
  {
    id: 'nlp-04-05', block: '04',
    topic: 'Attention weights and Softmax',
    skill: 'produce', type: 'mcq',
    prompt: 'Alignment scores are <code>e = [1, 2, 3]</code>. Use exp(1) ≈ 2.718, exp(2) ≈ 7.389, exp(3) ≈ 20.086. What are the attention weights?',
    options: [
      '[0.167, 0.333, 0.500]',
      '[0.090, 0.245, 0.665]',
      '[0.333, 0.333, 0.333]',
      '[2.718, 7.389, 20.086]'
    ],
    answer: 1,
    why: 'Sum = 30.193. Divide each exponential by it: 2.718/30.193 = 0.090, 7.389/30.193 = 0.245, 20.086/30.193 = 0.665 [Attention PDF p. 1].',
    wrong: {
      0: 'This divides the raw scores by their sum (1/6, 2/6, 3/6). Softmax exponentiates first.',
      2: 'Equal weights would need equal scores; here 3 > 2 > 1.',
      3: 'These are the exponentials before dividing by the sum, so they do not add to 1.'
    },
    source: 'Attention PDF p. 1'
  },
  {
    id: 'nlp-04-06', block: '04',
    topic: 'Attention weights and Softmax',
    skill: 'explain', type: 'mcq',
    prompt: 'Attention weights for query i are <code>a_ij = softmax_j(q_i · k_j / √d_k)</code>. Let c be a fixed non-zero vector, the same for all positions and inputs. Which change leaves every weight unchanged for all inputs?',
    options: [
      'q → q + c for every query',
      'q → 2q for every query',
      'k → −k for every key',
      'k → k + c for every key'
    ],
    answer: 3,
    why: 'With k + c each logit gains qᵢ·c, which is the same for every j in row i. Softmax is shift-invariant, so the weights do not change.',
    wrong: {
      0: 'q + c adds c·kⱼ, which differs from key to key, so different logits shift by different amounts.',
      1: 'Doubling q doubles every logit, which sharpens the softmax.',
      2: 'Flipping every key flips every logit, so the largest becomes the smallest.'
    },
    source: 'adapted from Mid-term Q18'
  },
  {
    id: 'nlp-04-07', block: '04',
    topic: 'Attention weights and Softmax',
    skill: 'explain', type: 'mcq',
    prompt: 'Luong scores at one step are <code>e = [2, 1, 3]</code>, giving weights [0.245, 0.090, 0.665]. If every score is multiplied by 3 the weights become [0.047, 0.002, 0.950]. What does this show?',
    options: [
      'Multiplying scores changes which position has the largest weight',
      'Larger score magnitudes make softmax more peaked, so non-dominant positions get almost no weight and almost no gradient',
      'Softmax output no longer sums to 1 after scaling',
      'Scaling the scores has no effect because softmax is scale-invariant'
    ],
    answer: 1,
    why: 'Softmax is shift-invariant but not scale-invariant. Bigger logits push it towards one-hot; the small weights get tiny gradients. This is why Transformers divide by √dₖ.',
    wrong: {
      0: 'The ranking is kept (position 3 is still largest); only the sharpness changes.',
      2: '0.047 + 0.002 + 0.950 ≈ 1. Softmax always sums to 1.',
      3: 'Adding a constant does nothing; multiplying does change the distribution, as the numbers show.'
    },
    source: 'adapted from Worksheet Section B Q4(e)'
  },
  {
    id: 'nlp-04-08', block: '04',
    topic: 'Context vector calculation',
    skill: 'produce', type: 'mcq',
    prompt: 'Attention weights (0.5, 0.3, 0.2) are applied to encoder states <code>h1 = (2, 0)</code>, <code>h2 = (0, 5)</code> and <code>h3 = (10, 10)</code>. The context vector is:',
    options: ['(12, 15)', '(4, 5)', '(2, 5)', '(3, 3.5)'],
    answer: 3,
    why: 'c = 0.5(2, 0) + 0.3(0, 5) + 0.2(10, 10) = (1 + 0 + 2, 0 + 1.5 + 2) = (3, 3.5).',
    wrong: {
      0: '(12, 15) is the plain sum of the three vectors; the weights were not applied.',
      1: '(4, 5) is the unweighted average (sum ÷ 3), as if every weight were 1/3.',
      2: '(2, 5) mixes components from different states instead of taking a weighted sum.'
    },
    source: 'Sample Paper Section A Q12'
  },
  {
    id: 'nlp-04-09', block: '04',
    topic: 'Context vector calculation',
    skill: 'produce', type: 'input',
    prompt: 'Given <code>h1 = [1, 2]</code>, <code>h2 = [3, 4]</code>, <code>h3 = [5, 6]</code> and attention weights <code>[0.2, 0.3, 0.5]</code>, write the context vector as two numbers separated by a comma, e.g. <code>1.0, 2.0</code>.',
    accept: ['3.6, 4.6', '3.6,4.6', '3.60,4.60'],
    why: 'First dimension 0.2·1 + 0.3·3 + 0.5·5 = 0.2 + 0.9 + 2.5 = 3.6; second 0.2·2 + 0.3·4 + 0.5·6 = 0.4 + 1.2 + 3.0 = 4.6 [Attention PDF p. 2 practice].',
    source: 'Attention PDF p. 2'
  },
  {
    id: 'nlp-04-10', block: '04',
    topic: 'Context vector calculation',
    skill: 'produce', type: 'mcq',
    prompt: 'Scores for three source words are (0, 2, 2), and the encoder states are <code>h1 = (4, 0)</code>, <code>h2 = (2, 2)</code>, <code>h3 = (0, 6)</code>. Use e⁰ = 1 and e² = 7.39. What is the context vector (3 decimals)?',
    options: ['(2.000, 2.667)', '(1.190, 3.747)', '(0.937, 2.810)', '(1.000, 4.000)'],
    answer: 1,
    why: 'Sum = 15.78, weights = (0.063, 0.468, 0.468). c = 0.063(4, 0) + 0.468(2, 2) + 0.468(0, 6) = (0.254 + 0.937, 0.937 + 2.810) = (1.190, 3.747).',
    wrong: {
      0: '(2, 2.667) is the plain average of the three states; softmax weights were not used.',
      2: 'This keeps only part of the sum (h₂ in x, h₃ in y) and drops the other terms.',
      3: 'This uses the raw scores divided by their sum, (0, 0.5, 0.5), instead of softmax weights; h₁ then gets no weight at all.'
    },
    source: 'Sample Paper Section B Q7(a)'
  },
  {
    id: 'nlp-04-11', block: '04',
    topic: 'Bahdanau (Additive) Attention',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which formula is Bahdanau (additive) attention?',
    options: [
      '<code>e = sₜᵀ hᵢ</code>',
      '<code>e = sₜᵀ W hᵢ</code>',
      '<code>e = vᵀ tanh(Wₛ sₜ₋₁ + Wₕ hᵢ)</code>',
      '<code>e = qᵀk / √dₖ</code>'
    ],
    answer: 2,
    why: 'Bahdanau transforms the previous decoder state and the encoder state, adds them, applies tanh and projects with v [Attention PDF p. 2].',
    wrong: {
      0: 'That is Luong dot (multiplicative) attention.',
      1: 'That is Luong general attention: one bilinear matrix, no tanh, no v.',
      3: 'That is the Transformer\'s scaled dot-product score.'
    },
    source: 'Attention PDF p. 2'
  },
  {
    id: 'nlp-04-12', block: '04',
    topic: 'Bahdanau (Additive) Attention',
    skill: 'produce', type: 'mcq',
    prompt: 'Bahdanau score <code>vᵀ tanh(W₁s + W₂h)</code>: decoder state s has size 256, encoder state h has size 512, attention size 128 (v has 128 entries). How many parameters are in W₁, W₂ and v?',
    options: ['98,304', '32,896', '196,864', '98,432'],
    answer: 3,
    why: 'W₁ is 128 × 256 = 32,768; W₂ is 128 × 512 = 65,536; v is 128. Total 98,432.',
    wrong: {
      0: '98,304 = 32,768 + 65,536 forgets the 128 entries of v.',
      1: '32,896 = 32,768 + 128 forgets W₂ (the 512-wide encoder side).',
      2: '196,864 is exactly double the correct total, as if W₁, W₂ and v were each counted twice.'
    },
    source: 'Sample Paper Section A Q14'
  },
  {
    id: 'nlp-04-13', block: '04',
    topic: 'Luong (Multiplicative) Attention',
    skill: 'produce', type: 'mcq',
    prompt: 'Luong "general" score = <code>sᵀ W h</code>. For <code>s = (1, 2)</code>, <code>h = (3, 1)</code>, <code>W = [[1, 0], [0, 2]]</code>, the score is:',
    options: ['14', '7', '5', '10'],
    answer: 1,
    why: 'Wh = (1·3 + 0·1, 0·3 + 2·1) = (3, 2); sᵀ(Wh) = 1·3 + 2·2 = 7.',
    wrong: {
      0: '14 is double the correct score; W scales only the second component of h, not the whole product.',
      2: '5 is the plain dot product s·h = 3 + 2; W was ignored.',
      3: '10 multiplies s by 2 in both components before the dot product, instead of applying W to h.'
    },
    source: 'Sample Paper Section A Q13'
  },
  {
    id: 'nlp-04-14', block: '04',
    topic: 'Luong (Multiplicative) Attention',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which Luong scoring variant has <b>no</b> learned parameters and requires the decoder and encoder states to have the same size?',
    options: ['concat', 'general', 'dot', 'additive'],
    answer: 2,
    why: 'Dot = sᵀh: just a dot product, so the two vectors must have the same length and nothing is learned in the score.',
    wrong: {
      0: 'Concat learns Wₐ and vₐ: vₐᵀ tanh(Wₐ[s ; h]).',
      1: 'General learns W in sᵀWh, which also lets the sizes differ.',
      3: 'Additive is Bahdanau, not a Luong variant, and it learns Wₛ, Wₕ and v.'
    },
    source: 'Attention PDF p. 2'
  },
  {
    id: 'nlp-04-15', block: '04',
    topic: 'Bahdanau vs Luong Attention',
    skill: 'explain', type: 'mcq',
    prompt: 'Which statement correctly compares Bahdanau and Luong attention?',
    options: [
      'Bahdanau is multiplicative and uses the current decoder state; Luong is additive and uses the previous one',
      'Bahdanau scores with a small neural network (tanh) using the previous decoder state sₜ₋₁; Luong scores with a dot/bilinear product using the current state sₜ; both then apply softmax and a weighted sum',
      'Bahdanau does not use softmax; Luong does',
      'Luong needs more parameters than Bahdanau, so it is slower'
    ],
    answer: 1,
    why: 'This is the instructor\'s comparison table: additive vs multiplicative, sₜ₋₁ vs sₜ, and the same softmax → weights → context afterwards [Attention PDF p. 2].',
    wrong: {
      0: 'The names and states are swapped: Bahdanau is additive with sₜ₋₁, Luong multiplicative with sₜ.',
      2: 'Both turn scores into weights with softmax.',
      3: 'Luong dot has no parameters and general has one matrix; Bahdanau has Wₛ, Wₕ and v and is slower.'
    },
    source: 'Attention PDF p. 2'
  },
  {
    id: 'nlp-04-16', block: '04',
    topic: 'Attention-based Encoder–Decoder architecture',
    skill: 'explain', type: 'mcq',
    prompt: 'In a translation model with additive attention, the weight plots look like sharp, nearly diagonal alignments between source and target words, although no alignment labels were used in training. Which statement is most accurate?',
    options: [
      'They must match human alignments, because otherwise the translation loss could not decrease',
      'They come from a separate alignment module trained first and then frozen',
      'They are hard one-to-one links, which is why the plot is so sharp',
      'They appear as a by-product of minimising the translation loss, are soft, and may differ from linguistic alignments while still helping prediction'
    ],
    answer: 3,
    why: 'The weights are trained only through the translation loss. They form a probability distribution over the source (soft), and the model uses whatever pattern helps predict the next word.',
    wrong: {
      0: 'Useful attention patterns need not equal human alignments; the loss can fall with other patterns.',
      1: 'Attention is part of the same network and is trained jointly with the encoder and decoder.',
      2: 'A sharp plot is still a distribution over positions, not one selection; hard attention is a different mechanism.'
    },
    source: 'adapted from Contest 2 Q5'
  },
  {
    id: 'nlp-04-17', block: '04',
    topic: 'Attention-based Encoder–Decoder architecture',
    skill: 'explain', type: 'mcq',
    prompt: 'A sentiment model uses a bidirectional recurrent encoder followed by attention. Almost all weight falls on the word "terrible", and a researcher concludes that this one word alone caused the negative prediction. What is the strongest criticism?',
    options: [
      'Trained attention is always near uniform, so the peak must be a plotting error',
      'The encoder state at that word already mixes information from its neighbours, and a large weight does not measure influence, so interventions on the input are needed to claim causation',
      'The prediction depends only on the weights, so the conclusion is fully justified',
      'A heatmap is trustworthy only if identical across all random seeds'
    ],
    answer: 1,
    why: 'Each bidirectional state summarises its context, and the output depends on both the weights and the content weighted. Removing or replacing the word (ablation) tests the causal claim.',
    wrong: {
      0: 'Trained attention is often peaked; uniformity is not typical.',
      2: 'The weights are applied to encoder states, so their content matters too.',
      3: 'Different seeds can give different but equally good solutions; that does not decide causation.'
    },
    source: 'adapted from Contest 2 Q10'
  }
);
