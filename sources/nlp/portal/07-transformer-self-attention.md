# Transformer, Self-Attention, QKV, Multi-Head Attention - Revision

Source: https://my.newtonschool.co/course/v1os9nph20u7/assessment/p2v9fgmfjiv7
Date: 21 Sep 2026 (portal quiz list; the review page shows "Test Date Nov 30, 2026"). Questions: 5. Score shown: 7/14 XP.

Q1. In the Transformer, self-attention means that each word in a sentence does what? (1 mark)
A. Attends to every other word in the sequence simultaneously, building its meaning from the full context in one parallel step [correct]
B. Reads tokens one at a time in strict left-to-right order before passing the result to the next word
C. Attends only to the immediately preceding word, like a sliding window of size one
D. Attends to encoder outputs rather than to other words in the same input sequence
Explanation: Self-attention lets every word score every other word and blend their values in one parallel pass, which is the defining property the worksheet describes: 'every word looks at every other word at once'. Option B describes RNN sequential processing, the bottleneck self-attention was designed to eliminate. Option C describes a windowed approach that limits context, which self-attention does not do. Option D describes cross-attention between encoder and decoder, a different mechanism from self-attention within a single sequence.

Q2. Compared with an RNN encoder, what is the key processing difference in a Transformer encoder? (1 mark)
A. The Transformer reads tokens one by one in strict left-to-right order, like an RNN but with attention added at the end
B. The Transformer requires a separate recurrent pass to build hidden states before self-attention can be applied
C. The Transformer processes all words in parallel with no recurrence, allowing any word to directly reach any other without waiting in sequence [correct]
D. The Transformer is always smaller in parameter count than an RNN and therefore always faster to train
Explanation: The worksheet contrasts the two architectures directly: 'RNN reads word by word, in order; Transformer reads all words at once'. Parallelism and the elimination of recurrence are what make the Transformer fast on GPUs and immune to the fading-memory problem. Option A describes adding attention to an RNN, which is the L8 hybrid, not the Transformer. Option B invents a recurrent pre-pass that does not exist in the Transformer. Option D is false: Transformers are often larger than RNNs; the advantage is speed through parallelism, not model size.

Q3. What is the purpose of multi-head attention in the Transformer? (1 mark)
A. Running several independent attention views in parallel so different heads can capture different relational patterns, then combining their outputs for a richer representation [correct]
B. Repeating a single identical attention computation multiple times and averaging the results to reduce variance
C. Splitting the sequence into non-overlapping chunks and applying attention within each chunk independently to reduce cost
D. Stacking attention layers vertically so each layer attends only to the output of the immediately previous layer
Explanation: The worksheet's reviewer analogy captures the intent: each head has its own Q/K/V projection and may learn to track different relationships (for example, one head tracks entity-token co-membership, another tracks syntactic dependency). Combining them gives a richer read than any single view. Option B is wrong: the heads are not identical; each has different learned weights, so they are not variance-reduction replicas. Option C describes local or chunked attention, a distinct efficiency technique not present in the standard Transformer. Option D describes depth (stacking encoder layers), not multi-head breadth within one layer.

Q4. In the Q/K/V formulation of self-attention, what does the Query vector represent? (2 marks)
A. The final output vector produced after blending all Value vectors by attention weights
B. A vector representing what the current word is looking for in the rest of the sentence [correct]
C. A lookup table mapping each word in the vocabulary to a fixed dimensional position
D. A random initialisation vector that is reset at every self-attention step during inference
Explanation: The worksheet's library analogy is precise: the Query is 'what this word is looking for', matched against each word's Key to produce relevance scores. Option A describes the output of the blend step, which combines Values, not Queries. Option C confuses the Query with the embedding table, which is a different learned lookup. Option D invents a random reset that would break learning; Q, K, and V are learned projections of the input representations.

Q5. Why does the Transformer require positional encoding even though it already uses word embeddings? (2 marks)
A. GPUs require positional indices to batch variable-length sequences into fixed-size tensors efficiently
B. The softmax function requires sorted inputs, and positional encoding provides the sort key for the scores
C. Tokenisation strips position information from words and positional encoding restores it
D. Processing all words simultaneously discards word order, so a position tag is added to each word's vector so 'dog bites man' and 'man bites dog' are no longer identical [correct]
Explanation: The worksheet states the problem plainly: 'Reading everyone at once throws away word order. We add it back with positional encoding.' Without it, permuting the tokens would produce the same representations, making order-sensitive tasks impossible. Option A is a hardware batching concern unrelated to word order. Option B is wrong: softmax requires no sorted input and positional encoding is not a sort key. Option C is wrong: tokenisation does not remove positional information; it is the parallel attention step that makes position invisible.
