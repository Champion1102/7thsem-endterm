window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'nlp-09-01',
    block: '09',
    topic: 'Introduction to LLM Alignment',
    skill: 'explain',
    type: 'mcq',
    prompt: 'Why do RLHF and DPO learn from comparisons between two answers instead of only from ideal answers?',
    options: [
      'Comparisons need no human input',
      'For many prompts several answers are acceptable, and it is easier for people to judge which of two answers is clearer, safer or more relevant than to write a perfect answer',
      'Ideal answers cannot be tokenized',
      'Comparisons let the model skip pre-training'
    ],
    answer: 1,
    why: '“It may be easier to compare two candidate responses than to write a perfect target answer for every possible prompt” [LLM Notes p. 5]. A comparison also captures qualities that are hard to write down, such as tone, safety and clarity.',
    wrong: {
      0: 'Human preference labels are the whole input. RLHF stands for reinforcement learning from human feedback.',
      2: 'SFT already trains on tokenized ideal answers. Tokenization is not the issue.',
      3: 'Alignment comes after pre-training and SFT. It does not replace them.'
    },
    source: 'LLM Notes pp. 5–6 (checkpoint)'
  },
  {
    id: 'nlp-09-02',
    block: '09',
    topic: 'Chosen and Rejected Responses',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'A preference record is written as (x, y_w, y_l). What do y_w and y_l mean?',
    options: [
      'y_w = the response the human preferred (chosen); y_l = the less preferred response (rejected), for the same prompt x',
      'y_w = the reference model’s answer; y_l = the policy’s answer',
      'y_w = the answer’s words; y_l = its length',
      'y_w and y_l are two different prompts'
    ],
    answer: 0,
    why: 'w = winner (chosen), l = loser (rejected). The label is relative: for this prompt, one response is preferred over the other [LLM Notes p. 5].',
    wrong: {
      1: 'Chosen and rejected say which answer the human preferred. They do not say which model wrote it.',
      2: 'The subscripts mean winner and loser.',
      3: 'Both responses answer the same prompt x. A comparison only makes sense for the same prompt.'
    },
    source: 'LLM Notes p. 5'
  },
  {
    id: 'nlp-09-03',
    block: '09',
    topic: 'Human Preference Data',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Which of these is a limitation of human preference data named in the lecture notes?',
    options: [
      'It cannot be stored as JSON',
      'Preferences can be inconsistent, incomplete and context-dependent, and datasets can over-represent certain styles or viewpoints',
      'It always contains the ideal answer',
      'It only works for translation'
    ],
    answer: 1,
    why: 'The limitations section lists inconsistent, incomplete and context-dependent preferences, and datasets that over-represent styles or viewpoints [LLM Notes p. 6].',
    wrong: {
      0: 'The lecture shows a preference record stored as JSON (prompt, chosen, rejected).',
      2: 'Preference data holds a better and a worse answer. Neither has to be ideal.',
      3: 'Preference data is used for general assistant behaviour, not only for translation.'
    },
    source: 'LLM Notes pp. 5–6'
  },
  {
    id: 'nlp-09-04',
    block: '09',
    topic: 'Reward Modelling',
    skill: 'produce',
    type: 'mcq',
    prompt: 'A reward model gives scores 2.0 (chosen) and 0.5 (rejected). With the Bradley–Terry model, the probability that the chosen response is preferred, σ(2.0 − 0.5), is approximately:',
    options: [
      '0.82',
      '0.95',
      '0.50',
      '0.60'
    ],
    answer: 0,
    why: 'σ(1.5) = 1 / (1 + e^(−1.5)) = 1 / 1.223 = 0.818. The matching loss is −ln 0.818 = 0.201 [LLM Notes p. 5].',
    wrong: {
      1: '0.95 = σ(2.94) or so, a much larger score gap than 1.5.',
      2: '0.50 = σ(0), which happens only when the two scores are equal.',
      3: '0.60 ≈ σ(0.4). The gap here is 1.5.'
    },
    source: 'Sample Paper Section A Q30'
  },
  {
    id: 'nlp-09-05',
    block: '09',
    topic: 'Reward Modelling',
    skill: 'produce',
    type: 'input',
    prompt: 'A reward model scores the chosen response 1.2 and the rejected response 0.4. Given σ(0.8) = 0.690, compute the reward-model loss −ln σ(r_c − r_r). (3 decimals)',
    accept: ['0.371', '0.37'],
    why: 'r_c − r_r = 0.8, σ(0.8) = 0.690, and −ln 0.690 = 0.371.',
    source: 'Sample Paper Section B Q14(a)'
  },
  {
    id: 'nlp-09-06',
    block: '09',
    topic: 'Reward Modelling',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'A reward model gives the chosen answer the same score as the rejected answer. What is its loss −ln σ(r_w − r_l) on this pair?',
    options: [
      '0',
      'ln 2 ≈ 0.693',
      '1',
      'It cannot be computed'
    ],
    answer: 1,
    why: 'The difference is 0, σ(0) = 0.5 and −ln 0.5 = ln 2 = 0.693. The model is at chance on this pair.',
    wrong: {
      0: 'A loss of 0 needs σ = 1, which means the chosen score is infinitely higher.',
      2: '1 would need σ = e^(−1) = 0.368, which happens when the chosen score is lower.',
      3: 'Equal scores give σ(0) = 0.5, which is perfectly defined.'
    },
    source: 'new'
  },
  {
    id: 'nlp-09-07',
    block: '09',
    topic: 'Reinforcement Learning from Human Feedback (RLHF)',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'What is the correct order of the classic RLHF pipeline?',
    options: [
      'Reward model → pre-training → PPO → SFT',
      'Pre-trained LM → SFT on demonstrations → reward model trained on chosen/rejected comparisons → PPO optimisation with a KL penalty to a reference model',
      'PPO → SFT → reward model',
      'Pre-trained LM → DPO → reward model → PPO'
    ],
    answer: 1,
    why: 'There are three stages after pre-training: (1) SFT, (2) a reward model from human comparisons, (3) policy optimisation for higher reward while limiting drift from a reference model [LLM Notes p. 5].',
    wrong: {
      0: 'The reward model is trained on outputs of the SFT model, so SFT must come first.',
      2: 'PPO needs a reward model to score its outputs, so it comes last.',
      3: 'DPO replaces the reward model and PPO. It is not one of the RLHF stages.'
    },
    source: 'LLM Notes p. 5'
  },
  {
    id: 'nlp-09-08',
    block: '09',
    topic: 'Proximal Policy Optimization (PPO)',
    skill: 'produce',
    type: 'input',
    prompt: 'PPO with ε = 0.2. An action’s probability rises from 0.6 (old policy) to 0.9 (new policy), and its advantage is A = 2. Compute <code>min(r·A, clip(r, 0.8, 1.2)·A)</code>.',
    accept: ['2.4'],
    why: 'r = 0.9 / 0.6 = 1.5, so r·A = 3.0. Clipping r to 1.2 gives 1.2 × 2 = 2.4. The min is 2.4: PPO gives no extra credit for moving the ratio beyond 1.2 in one update.',
    source: 'new'
  },
  {
    id: 'nlp-09-09',
    block: '09',
    topic: 'Proximal Policy Optimization (PPO)',
    skill: 'explain',
    type: 'mcq',
    prompt: 'What is the purpose of the clip in PPO’s objective <code>E[min(r_t A_t, clip(r_t, 1−ε, 1+ε) A_t)]</code>?',
    options: [
      'It limits how far the new action probability can move relative to the old policy in one update, so updates stay controlled',
      'It clips the reward model’s scores to [0, 1]',
      'It removes the need for an advantage estimate',
      'It clips the KL divergence to zero'
    ],
    answer: 0,
    why: '“The clipping limits how far the new action probability can move relative to the old policy during an update” [LLM Notes p. 6]. Here r_t = π_θ / π_old, and A_t is the advantage.',
    wrong: {
      1: 'The clip acts on the probability ratio r_t, not on the rewards.',
      2: 'A_t is still part of the objective. The clip multiplies it.',
      3: 'The KL penalty is a separate term. PPO’s clip constrains the ratio.'
    },
    source: 'LLM Notes p. 6'
  },
  {
    id: 'nlp-09-10',
    block: '09',
    topic: 'KL Divergence and Reference Policy',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'In RLHF, the KL penalty coefficient β is increased from 0.01 to 1.0. The expected effect is:',
    options: [
      'The reward model is retrained with more preference data',
      'The reference model is updated at every step',
      'The policy stays closer to the reference model, with less reward improvement and less drift',
      'The policy ignores the reference model and maximises reward freely'
    ],
    answer: 2,
    why: 'The objective is E[r] − β·KL(π_θ ‖ π_ref). A larger β makes drifting from π_ref cost more, so the policy changes less: less reward hacking, but also less adaptation [LLM Notes p. 5].',
    wrong: {
      0: 'β only changes the policy objective. The reward model is fixed during this stage.',
      1: 'π_ref is a frozen copy of the SFT model. β does not update it.',
      3: 'This is what happens when β is near 0, the opposite of a large β.'
    },
    source: 'Sample Paper Section A Q31'
  },
  {
    id: 'nlp-09-11',
    block: '09',
    topic: 'KL Divergence and Reference Policy',
    skill: 'produce',
    type: 'input',
    prompt: 'The reference policy is π_ref = (0.5, 0.3, 0.2) and the current policy is π_θ = (0.7, 0.2, 0.1). Compute <code>KL(π_θ ‖ π_ref) = Σ π_θ ln(π_θ / π_ref)</code>. (2 decimals)',
    accept: ['0.09', '0.085', '0.0851'],
    why: 'The terms are 0.7 ln 1.4 = 0.2355, 0.2 ln(2/3) = −0.0811 and 0.1 ln 0.5 = −0.0693. The sum is 0.0851 ≈ 0.09.',
    source: 'new'
  },
  {
    id: 'nlp-09-12',
    block: '09',
    topic: 'Direct Preference Optimization (DPO)',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'What does DPO need for training?',
    options: [
      'A value network and online sampling from the policy',
      'A separately trained reward model and PPO rollouts',
      'A frozen reference model and chosen/rejected preference pairs, with no separate reward model',
      'Only a reward model, with no preference pairs'
    ],
    answer: 2,
    why: 'DPO optimises the policy directly on the pairs, “without first training a separate reward model and then running the classic online RL loop. A reference policy still appears in the objective” [LLM Notes p. 6].',
    wrong: {
      0: 'A value network and online sampling are PPO machinery, which DPO avoids.',
      1: 'DPO’s whole point is to skip the reward model and PPO.',
      3: 'DPO learns from the preference pairs themselves. A reward model alone is not its input.'
    },
    source: 'Sample Paper Section A Q32'
  },
  {
    id: 'nlp-09-13',
    block: '09',
    topic: 'Direct Preference Optimization (DPO)',
    skill: 'produce',
    type: 'input',
    prompt: 'In DPO, the current-minus-reference log-probability is +0.4 for the chosen answer and −0.2 for the rejected answer. With β = 1, compute <code>−ln σ(β × margin)</code>. (3 decimals; σ(0.6) = 0.646)',
    accept: ['0.437', '0.44', '0.438'],
    why: 'The margin is 0.4 − (−0.2) = 0.6. β × margin = 0.6, σ(0.6) = 0.646 and −ln 0.646 = 0.437 [LLM Notes p. 6].',
    source: 'LLM Notes p. 6'
  },
  {
    id: 'nlp-09-14',
    block: '09',
    topic: 'Direct Preference Optimization (DPO)',
    skill: 'produce',
    type: 'mcq',
    prompt: 'For one pair: log π_θ(y_w) = −10.0, log π_ref(y_w) = −10.5, log π_θ(y_l) = −12.0 and log π_ref(y_l) = −11.6. With β = 0.1, what is the DPO loss?',
    options: [
      '0.649',
      '0.693',
      '0.341',
      '0.739'
    ],
    answer: 0,
    why: 'Chosen log-ratio = −10.0 + 10.5 = +0.5. Rejected log-ratio = −12.0 + 11.6 = −0.4. Margin = 0.9, and β × margin = 0.09. σ(0.09) = 0.5225, so the loss is −ln 0.5225 = 0.649.',
    wrong: {
      1: '0.693 = ln 2 is the loss when the margin is 0 (for example θ = ref). Here the margin is 0.9.',
      2: '0.341 uses β = 1 (σ(0.9) = 0.711). The question says β = 0.1.',
      3: '0.739 gets the sign wrong, using rejected − chosen = −0.9: −ln σ(−0.09) = 0.739.'
    },
    source: 'new'
  },
  {
    id: 'nlp-09-15',
    block: '09',
    topic: 'RLHF vs DPO',
    skill: 'explain',
    type: 'mcq',
    prompt: 'Which comparison of classic RLHF and DPO is correct?',
    options: [
      'RLHF uses preference pairs; DPO uses only ideal answers',
      'Both use chosen/rejected pairs; RLHF trains a reward model and runs PPO (more components, risk of reward hacking and instability), while DPO uses one direct offline loss against a reference model (simpler, but it depends on data quality, the reference and β)',
      'DPO needs more models in memory than RLHF',
      'RLHF needs no reference model, while DPO does'
    ],
    answer: 1,
    why: 'This matches the lecture’s RLHF vs DPO table: same preference data; a reward model is needed versus not required; PPO versus a direct preference objective; more engineering versus simpler offline training; different caveats [LLM Notes p. 6].',
    wrong: {
      0: 'DPO is trained on chosen/rejected pairs, exactly like RLHF’s reward model.',
      2: 'RLHF holds the policy, reference, reward model and value network. DPO needs only the policy and the reference.',
      3: 'RLHF also uses a reference policy, in its KL penalty.'
    },
    source: 'LLM Notes p. 6; Sample Paper Section B Q14(c) (related)'
  },
  {
    id: 'nlp-09-16',
    block: '09',
    topic: 'Alignment limitations and challenges',
    skill: 'explain',
    type: 'mcq',
    prompt: 'During RLHF the reward keeps rising, but human raters say the answers are only getting longer and more flattering, not better. What is happening, and which fix helps?',
    options: [
      'Overfitting of the tokenizer; use a bigger vocabulary',
      'Reward hacking: the policy exploits flaws in the reward model; increase the KL penalty β, improve or refresh the reward model (add a length penalty), and check with human evaluation',
      'Catastrophic forgetting; lower the learning rate of the reward model only',
      'The model is hallucinating facts; add RAG'
    ],
    answer: 1,
    why: '“Reward models can be exploited without genuine improvement in answer quality” [LLM Notes p. 6]. A stronger KL penalty limits drift, and a better reward model plus human checks remove the exploit.',
    wrong: {
      0: 'The tokenizer is fixed and unrelated to reward scores.',
      2: 'The reward model is frozen during PPO. The policy is the part exploiting it.',
      3: 'The symptom is length and flattery chasing reward, not invented facts. RAG grounds facts but does not fix the reward signal.'
    },
    source: 'LLM Notes p. 6; Sample Paper Section B Q14(d) (related)'
  },
  {
    id: 'nlp-09-17',
    block: '09',
    topic: 'Alignment limitations and challenges',
    skill: 'recognize',
    type: 'mcq',
    prompt: 'Why can a model aligned with RLHF or DPO still hallucinate?',
    options: [
      'Alignment optimises human preference (helpful, polite, safe-sounding), not factual verification; a polite, confident answer can still be false',
      'Alignment deletes the model’s knowledge',
      'Aligned models never hallucinate',
      'DPO adds random noise to answers'
    ],
    answer: 0,
    why: '“Alignment is not factual verification: a polite, confident answer can still be false” [LLM Notes p. 6]. Labellers may even prefer confident answers they cannot check.',
    wrong: {
      1: 'The KL penalty and the reference model keep most of the pre-trained knowledge.',
      2: 'The lecture states the opposite.',
      3: 'DPO is a deterministic loss on preference pairs. It adds no noise.'
    },
    source: 'LLM Notes p. 6 (checkpoint)'
  }
);
