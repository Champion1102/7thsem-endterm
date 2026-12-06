# Natural Language Processing Contest 2

Source: https://my.newtonschool.co/course/v1os9nph20u7/assessment/wdwv6vci2nb3
Date: 9 Oct 2026 (portal contest list; the review page shows "Test Date Dec 7, 2026"). Questions: 10 (48 marks). Score shown: 0/48 XP; every question is marked NOT ATTEMPTED.

Q1. A Transformer layer is built WITHOUT any positional encoding. Which statement is correct? (1 mark)
A. Both un-masked and causally-masked self-attention are exactly permutation-equivariant, so no order information can ever be recovered without positional encoding.
B. Self-attention is permutation-invariant: the output matrix is identical for every ordering of the input tokens, which is why the FFN is needed to restore order.
C. Un-masked self-attention is permutation-equivariant (permuting the input tokens permutes the output rows in the same way), so it cannot tell "Dog bites man" from "Man bites dog"; a causally masked decoder is no longer equivariant, because token i only sees tokens 1..i, so it can recover some order information implicitly. [correct]
D. Residual connections and LayerNorm inject token-position information, so positional encoding is only an optional accuracy improvement.
Explanation: Q, K, V are position-wise linear maps and the scores QK^T treat tokens as an unordered set, so permuting rows of X permutes rows of the output (equivariance, not invariance). The causal mask breaks this symmetry: token i attends over a set of size i, so order can leak in. Residual/LayerNorm/FFN act per token and carry no position information.

Q2. In an LSTM, Ct = ft ⊙ Ct−1 + it ⊙ C̃t. Which statement best explains why LSTMs mitigate the vanishing-gradient problem of a vanilla tanh-RNN?
C - cell state, f - forget gate (1 mark)
A. Because sigmoid gates are bounded in (0, 1), the gradient can never vanish in an LSTM.
B. Along the cell-state path, ∂C_t/∂C_{t-1} = diag(f_t): the update is additive and element-wise, so there is no repeated multiplication by W_h and tanh′; when f_t ≈ 1 the gradient flows almost unchanged across many time steps. [correct]
C. Because the LSTM has four interacting layers and therefore more parameters, which exactly cancels the gradient decay and guarantees no vanishing or exploding gradients.
D. Because the cell state is passed through tanh at every step, which bounds its derivative to exactly 1.
Explanation: The cell state acts like a conveyor belt. Its direct Jacobian is diag(f_t), so the product over T steps is Π f_k, which stays close to 1 if the forget gates stay near 1 (hence the common forget-bias = 1 trick). It is only a mitigation: if f_k < 1 the gradient still decays. Sigmoid bounds do not prevent vanishing (A), parameter count is irrelevant (C), and tanh′ ≤ 1 is not equal to 1 (D).

Q3. A linear probe is trained on frozen BERT layer-8 embeddings for POS tagging and reaches 96% accuracy. As a sanity check, the same probe is trained on a control task, where every word type is given a fixed random tag (independent of context and of any linguistic property). It reaches 93% accuracy. What is the most valid conclusion? (2 marks)
A. The control task is invalid
B. The probe mostly memorises word types [correct]
C. POS is strongly encoded at layer 8
D. POS is absent from layer 8
Explanation: Selectivity (Hewitt & Liang) = task accuracy − control accuracy = 96 − 93 = 3 points only. The probe can reach 93% even on a task with no linguistic meaning, so most of the 96% can be explained by lexical identity that contextual embeddings still carry, not by genuine POS structure. Why C is tempting but wrong: a high raw accuracy alone does not prove the representation encodes POS; the probe itself may be too expressive. Why D is wrong: low selectivity does not show POS is absent, it only means this experiment cannot prove it is present. A lower-capacity probe or an information-theoretic (MDL) probe would be needed. Why A is wrong: a control task is exactly the standard tool for testing probe memorisation. Related concept: Tenney et al. ("BERT rediscovers the classical NLP pipeline") found that lower layers encode POS/syntax and higher layers encode semantics, coreference and SRL. Such layer-wise claims are reliable only when the probe is selective.

Q4. Consider a transformer with fixed (constant) depth, log-precision arithmetic, and no chain-of-thought (the answer is produced directly). Such models can be simulated by uniform TC⁰ circuits. Assume the standard conjecture TC⁰ ≠ NC¹. For inputs of length n, which task can such a transformer NOT solve exactly? (2 marks)
A. Sorting n integers
B. Composing n permutations of S₅ [correct]
C. Majority of n bits
D. Adding two n-bit numbers
Explanation: Why B: the word problem for S₅ (multiply a sequence of n permutations of 5 elements) is NC¹-complete. If a constant-depth transformer could solve it, then NC¹ ⊆ TC⁰, contradicting the assumption. Why A, C, D are wrong: majority is a basic gate of TC⁰ (threshold circuits), and integer sorting and addition of n-bit numbers are all in TC⁰. Constant-depth attention plus feed-forward layers can do them. Concept (compositionality): S₅ multiplication is inherently sequential, an iterated composition. This is the same kind of limit as multi-hop function composition, where Peng et al. show a single layer needs a growing embedding dimension. A tempting wrong belief is that quadratic attention is enough for any task. The limit is one of depth and parallelism, not sequence length. Escape route: allowing chain-of-thought with a number of steps growing with n extends the computation depth and lets transformers go beyond TC⁰. Without it, the depth stays fixed.

Q5. In a translation model with additive attention, at each decoding step the model computes weights over all encoder positions and forms a weighted combination of the encoder states. When these weights are plotted for many sentence pairs, they often look like a sharp, nearly diagonal alignment between source words and target words. No word-alignment labels were ever used in training. Which statement about these learned alignments is most accurate? (3 marks)
A. They must closely match human alignments, since otherwise the translation loss could not have decreased, as attention implicitly receives alignment supervision
B. They are produced by a separate module trained first on alignment tools, and the decoder only reads them, so they stay fixed during translation training
C. They are hard one-to-one links, because the model selects exactly one source word per target word, which is why the plotted picture looks so sharp
D. They appear as a by-product of minimising the translation loss, are soft rather than hard, and may differ from linguistic alignments while still being useful for prediction [correct]
Explanation: Why D is correct: the attention weights are trained only through the translation loss, with no alignment labels. The weights form a probability distribution over the source, so alignment is soft and each target word can draw from several source words. The model will use whatever pattern helps predict the next word, which often resembles linguistic alignment but need not. Why C is wrong: a sharp plot is still a distribution over positions, not a single selection. Hard attention is a different mechanism. Why A is wrong: the loss can be reduced by attention patterns that are useful but not identical to human alignments, for example attending to a neighbouring word or to punctuation. Why B is wrong: the attention is a learned part of the same network and is trained together with the encoder and decoder from the translation loss. Concept: alignment in attention is a learned soft lookup; resemblance to human alignment is an emergent property, not a training target.

Q6. In a decoder, token 3 of a 4-token sequence has raw scores
```
QK^T = [4, 2, 6, 8]   against tokens 1–4,   d_k = 4
```
Token 1 is a padding token and is masked, and the causal mask applies.
The value vectors are
```
v1 = [1, 0]
v2 = [0, 2]
v3 = [2, 2]
v4 = [4, 1]
```
What is the attention output for token 3? (Round to 3 decimals.) (3 marks)
A. [1.575, 1.511]
B. [1.762, 2.000] [correct]
C. [1.964, 2.000]
D. [3.137, 1.182]
Explanation: Allowed keys: tokens 2 and 3 only (token 1 = padding, token 4 = future). Scaled scores = [2/2, 6/2] = [1, 3]. Softmax = [e¹, e³]/(e¹+e³) = [0.119, 0.881]. Output = 0.119·[0,2] + 0.881·[2,2] = [1.762, 2.000]. (A forgets the padding mask, C forgets the 1/√d_k scaling, D applies no mask.)

Q7. Three tokens (I, love, cats) have embeddings (one token per row):
```
X  = [[1, 0], [0, 1], [1, 1]]
```
The learned matrices are:
```
WQ = [[1, 2], [0, 1]]
WK = [[1, 0], [1, 1]]
WV = [[2, 0], [0, 1]]
dk = 2
```
Using scaled dot-product attention, softmax(QKᵀ/√dk)V, what is the output vector for the token "cats" (row 3)? (Round to 3 decimals.) (3 marks)
A. [1.469, 0.987]
B. [1.389, 0.926]
C. [2.000, 1.000]
D. [1.365, 0.962] [correct]
Explanation: Q = XW_Q = [[1,2],[0,1],[1,3]]; K = XW_K = [[1,0],[1,1],[2,1]]; V = XW_V = [[2,0],[0,1],[2,1]]. Row 3 of QK^T = [1·1+3·0, 1·1+3·1, 1·2+3·1] = [1, 4, 5] → divide by √2 = [0.707, 2.828, 3.536]. Softmax = [0.038, 0.318, 0.644]. Output = 0.038·[2,0] + 0.318·[0,1] + 0.644·[2,1] = [1.365, 0.962]. (A skips the √d_k scaling; B is row 1; C is V3 only.)

Q8. A one-unit LSTM has the following inputs:
```
xt   = 1
ht−1 = 0.5
Ct−1 = 1
```
The pre-activations are Wx·xt + Wh·ht−1, with bias = 0:
```
Forget gate:  1·x + 2·h
Input gate:  −1·x + 2·h
Candidate:    2·x − 2·h
Output gate:  1·x + 1·h
```
The gates use the sigmoid function and the candidate uses tanh. What is ht? (Round to 3 decimals.) (3 marks)
A. 1.031
B. 0.578
C. 0.297
D. 0.696 [correct]
Explanation: f = σ(2) = 0.881; i = σ(0) = 0.5; C̃ = tanh(1) = 0.762; o = σ(1.5) = 0.818. C_t = f·C_{t-1} + i·C̃ = 0.881 + 0.381 = 1.262. h_t = o·tanh(C_t) = 0.818 × 0.851 = 0.696. (A uses o·C_t, skipping tanh; B ignores the input-gate update; C ignores the forget path.)

Q9. Assume the components of a query q and key k (each of dimension d_k = 64) are independent with mean 0 and variance 1. Which statement correctly explains why attention uses softmax(QKᵀ/√d_k) rather than softmax(QKᵀ) (3 marks)
A. Without scaling, the attention weights in each row would not sum to 1, because softmax alone only ranks the scores; dividing by √d_k is the step that normalizes every row into a valid probability distribution.
B. Var(q·k) = d_k, so raw scores have standard deviation √d_k = 8; this saturates softmax into a near one-hot output with almost zero gradient, and dividing by √d_k restores unit variance. [correct]
C. The dot product q·k has a large positive mean that grows linearly with d_k, so dividing by √d_k re-centres the scores around zero and prevents every attention weight from collapsing onto the same token.
D. Dividing by d_k rather than √d_k would be even better, since it shrinks the variance to 1/d_k, keeps the logits in a tiny range, and therefore makes the attention distribution sharper and more selective.
Explanation: q·k = Σ q_i k_i is a sum of d_k independent terms, each with mean 0 and variance 1, so E[q·k] = 0 and Var(q·k) = d_k (std = √d_k = 8). Large-magnitude logits make softmax nearly one-hot, and its Jacobian diag(p) − pp^T → 0, so gradients vanish and training stalls. Dividing by √d_k gives variance 1. (A) softmax already makes rows sum to 1; (C) the mean is 0, not large and positive — the issue is variance; (D) dividing by d_k gives variance 1/d_k, making scores too small and the distribution nearly uniform (flatter, not sharper).

Q10. A researcher plots attention heatmaps for a sentiment classifier that uses a bidirectional recurrent encoder followed by attention. For many reviews, almost all attention weight falls on one single word, such as "terrible". The researcher concludes that this one word alone caused the model's negative prediction. Which criticism of this conclusion is the strongest? (3 marks)
A. Attention weights are always close to uniform in trained models, so a strong concentration on one word must be a plotting error rather than a real pattern
B. The prediction is decided only by the attention weights, and the encoder states carry no information of their own, so the conclusion is in fact fully justified
C. The encoder state at that word already mixes information from neighbouring words, and a large weight alone does not measure influence, so interventions on the input are needed to claim causation [correct]
D. A heatmap is trustworthy only if it is identical for every random initialisation, and any difference between runs proves that attention is unrelated to the predictions
Explanation: Why C is correct: in a bidirectional encoder each position's state already summarises its context, so the vector at "terrible" may carry information about surrounding words. In addition, the output depends on the weights and on the content being weighted, so a high weight does not by itself show that removing that word would change the prediction. Ablation, counterfactual inputs, or comparing with alternative attention distributions are needed to test the causal claim. Why A is wrong: trained attention is often quite peaked; being uniform is not typical. Why B is wrong: it contradicts itself: the weights are applied to the encoder states, so the content of those states matters to the output. Why D is wrong: different runs can give different but equally good solutions. Variation across seeds is a reason for care, but it does not prove that attention has no relation to the prediction. Concept: heatmaps are useful for inspection and hypotheses. Treating them as explanations of the model's decision needs additional evidence.
