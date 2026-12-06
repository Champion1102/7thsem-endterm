# RNNs, Negation, Coreference, Sarcasm, A/D/E, Sequence Modeling, Hidden State, Ch ... - Revision

Source: https://my.newtonschool.co/course/v1os9nph20u7/assessment/5tawpgx49gho
Date: 16 Sep 2026 (portal quiz list; the review page shows "Test Date Nov 30, 2026"). Questions: 9. Score shown: 17/34 XP.
(The portal truncates the title with "Ch ...".)

Q1. Which of these best describes what 'reading a sentence one word at a time, in order' adds compared to averaging all word vectors together? (1 mark)
A. A larger embedding dimension
B. Sensitivity to the position and sequence of words [correct]
C. Automatic translation between languages
D. A fixed-size vocabulary
Explanation: Averaging destroys order entirely; sequential reading with a running memory makes the model's representation depend on WHERE each word appears, not just which words are present.

Q2. In the failure-analysis table, the complaint "Card dispute on international transaction" has predicted label General Complaint, true label Card Dispute, and is classified as failure type D (Data-driven) rather than A (Architectural) or E (Evaluation). Which justification correctly supports labeling this a D failure? (1 mark)
A. The router likely saw too few training examples resembling this complaint's phrasing/context to learn to separate "Card Dispute" from "General Complaint"; the true label itself looks correct, ruling out E, and the issue is training coverage, not model design, ruling out A [correct]
B. The RNN's hidden_dim = 4 is too small to represent card-related terms, which is a model-capacity limitation
C. "Card Dispute" is likely a mislabeled ground-truth category and should be corrected
D. The 8-word sentence used in the earlier hidden-state demo shows this is a vanishing-memory problem
Explanation: Option B describes an Architectural (A) cause; Option C describes an Evaluation (E) cause; Option D imports unrelated evidence from a different experiment. Only A correctly reasons through the A/D/E elimination the table sets up.

Q3. In an RNN-from-scratch implementation, word vectors have embedding_dim = 6 and the hidden state size is hidden_dim = 4. The weight matrices are initialized as
```
Wx = np.random.randn(hidden_dim, embedding_dim)
Wh = np.random.randn(hidden_dim, hidden_dim)
```
and used in the recurrence
```
h_t = tanh(Wx @x_t + Wh @h_prev)
```
What are the correct shapes of Wx and Wh respectively? (2 marks)
A. (6, 4) and (4, 4)
B. (4, 6) and (4, 4) [correct]
C. (4, 4) and (4, 6)
D. (4, 6) and (6, 6)
Explanation: Wx must map a 6-dim input to a 4-dim hidden space, so its shape is (hidden_dim, embedding_dim) = (4,6). Wh maps hidden-to-hidden, so it is always (hidden_dim, hidden_dim) = (4,4).

Q4. A student proposes replacing the RNN in an attention-based encoder-decoder for long court judgement summarisation with a fully self-attention model to remove sequential dependency. Which assessment is correct? (2 marks)
A. Incorrect: a model built entirely from attention has no mechanism for word order, since position is never encoded
B. Incorrect: the root bottleneck is the softmax step, which is present in both the RNN-attention and the fully attentive architecture
C. Correct: a self-attention model processes all positions in parallel, removing sequential dependency, but memory cost grows quadratically with sequence length at very long inputs [correct]
D. Correct: replacing the RNN with self-attention gives linear memory cost, solving both the speed and long-document problems simultaneously
Explanation: Transformer-style models add positional encodings to give the model order information, so Option A is wrong. The bottleneck being addressed is sequential processing, not the softmax computation, so Option B misidentifies the problem. Option D is wrong: self-attention is quadratic in sequence length, not linear; for very long court judgements this becomes the binding constraint. Option C is accurate: parallelism is gained (the key win), but quadratic memory is the new constraint the student's proposal does not escape.

Q5. The worksheet code computes scores as `Q @ K.T / sqrt(8)`. Why is the result divided by sqrt(d)? (2 marks)
A. To ensure the scores sum to 1 before softmax, replacing the need for the softmax normalisation step
B. To prevent dot products from growing large in high dimensions, which would push softmax into saturation regions with very small gradients [correct]
C. To reshape the score matrix from 4 x 4 to 4 x 8 for the subsequent value blending step
D. To match the scale of the sinusoidal positional encoding vectors, which are initialised with amplitude 1/sqrt(d)
Explanation: When Q and K have dimension d, their dot product has variance proportional to d. Dividing by sqrt(d) keeps the variance at 1 regardless of dimension, preventing the scores from becoming so large that softmax produces near-one-hot distributions where gradients vanish. This is the scaled dot-product attention from Vaswani et al. (2017). Option A is wrong: the scores do not sum to 1 after division; softmax still handles that normalisation. Option C is wrong: scalar division does not change the matrix shape. Option D is wrong: sinusoidal positional encodings have amplitude 1 not 1/sqrt(d), and their scale is independent of the attention score scaling.

Q6. In the hand-traced 'mood memory' example (I / did / not / pay), why does the memory value AFTER 'pay' matter more for routing than the value after 'did'? (2 marks)
A. Because 'pay' is alphabetically later in the dictionary
B. Because only the LAST hidden state is typically used to make the final routing decision [correct]
C. Because 'did' is a stopword and is ignored by the model
D. Because earlier hidden states are deleted from memory immediately
Explanation: Since the router (and most simple RNN classifiers) reads off the final hidden state to make its decision, the memory state after the LAST word carries the most direct influence on the outcome, even though it was shaped by every word before it.

Q7. In RNNRouter (Embedding -> nn.RNN -> Linear -> Softmax) trained on the CFPB complaint data with sequences padded/truncated to MAX_LEN = 50, only the RNN's final hidden state -- not the full sequence of outputs -- is passed to the Linear classifier. Why? (2 marks)
A. It accumulates a summary of the entire processed sequence through repeated recurrent updates, giving a fixed-length representation of a variable-length complaint [correct]
B. nn.RNN does not return per-timestep outputs, only the final state
C. Using all timesteps would make the embedding layer untrainable
D. It guarantees the padding tokens are excluded from the representation
Explanation: nn.RNN does return outputs at every step, but the design here treats h_T as the sentence summary; padding is not automatically excluded, it is absorbed into that summary like any other token.

Q8. Sentence pairs
```
A = ["NOT"] + ["token"]*(L-1)
B = ["YES"] + ["token"]*(L-1)
```
are run through run_rnn_sequence, and ||h_A - h_B|| is recorded for L = 5, 15, 30 using the same fixed Wx, Wh. The shift shrinks as L grows. What does this demonstrate? (2 marks)
A. Each recurrent update through tanh(Wx x_t + Wh h_prev) progressively overwrites earlier information, so the first token's influence on the final hidden state fades as more tokens are processed afterward [correct]
B. Wx and Wh are re-randomized for each sentence length, weakening the signal
C. The RNN completely loses all information about the first word regardless of sequence length
D. This is a bug, since identical weights should preserve information indefinitely
Explanation: The shift shrinks but does not vanish to exactly zero at L=30 -- it is a fading trend (evidence of vanishing memory), not total, instant, or weight-related loss.

Q9. A router trained only on typed-out complaints fails specifically on complaints containing abbreviations like 'pls refund asap'. Why is this NOT best classified as an architectural failure, even though the RNN's sequential mechanism is involved? (3 marks)
A. Because RNNs cannot process abbreviations under any circumstances
B. Because the failure would likely disappear if abbreviated examples were added to training data, indicating the recurrence mechanism itself is not the bottleneck [correct]
C. Because abbreviations are always tokenised identically to full words
D. Because evaluation metrics cannot detect abbreviation-related errors
Explanation: The diagnostic test for Architectural vs Data-driven is whether more/better data would plausibly fix it. Since the RNN's recurrence mechanism has no inherent restriction against abbreviations, and the gap is one of unseen vocabulary/style, this points to a Data-driven cause.
