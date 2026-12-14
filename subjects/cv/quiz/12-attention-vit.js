window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-12-01', block: '12', topic: 'Scaled dot-product attention: Q, K, V', skill: 'recognize', type: 'mcq',
    prompt: 'In attention, each token makes a query Q, a key K and a value V. What is <b>V</b>?',
    options: ['What the token is looking for', 'What the token offers for matching against queries', 'The content the token contributes once it is matched', 'The softmax weight given to the token'],
    answer: 2,
    why: 'V is the payload: after the query is scored against every key and the scores become weights, the output is the weighted blend of the values. Q = what a token looks for, K = what it offers for matching, V = what it hands over.',
    wrong: { 0: 'That is the query Q.', 1: 'That is the key K, which is dotted with the query.', 3: 'The weight comes out of softmax(QKᵀ/√dₖ); it is not a vector the token makes.' },
    source: 'Contest 2 Q4'
  },
  {
    id: 'cv-12-02', block: '12', topic: 'Scaled dot-product attention: Q, K, V', skill: 'explain', type: 'mcq',
    prompt: 'Why does scaled dot-product attention divide the scores by <code>√dₖ</code> before the softmax?',
    options: ['So that the weights add up to 1', 'Large dot products saturate the softmax toward one-hot and shrink the gradients', 'To turn the dot product into a cosine similarity', 'To reduce the number of parameters in each head'],
    answer: 1,
    why: 'A dot product sums dₖ products, so scores grow with dₖ. Big scores push softmax to a near one-hot spike (raw [16, 0, 8] → [0.9997, 0, 0.0003]), which gives almost no gradient. Dividing by √64 = 8 brings them back to [2, 0, 1] → [0.665, 0.090, 0.245].',
    wrong: { 0: 'Softmax makes the weights sum to 1, with or without the scaling.', 2: 'Cosine divides by the vector lengths; √dₖ is a fixed constant.', 3: 'The scaling has no parameters and removes none.' },
    source: 'Contest 2 Q9'
  },
  {
    id: 'cv-12-03', block: '12', topic: 'Vision Transformer: patches, CLS token and token count', skill: 'produce', type: 'mcq',
    prompt: 'A ViT gets a <b>256 × 256</b> image cut into <b>16 × 16</b> patches. What is the sequence length fed to the encoder, including the CLS token?',
    options: ['256', '257', '196', '197'],
    answer: 1,
    why: '256 / 16 = 16 patches per side, 16 × 16 = 256 patches, plus 1 CLS token = 257.',
    wrong: { 0: 'That forgets the CLS token prepended to the patches.', 2: '196 is the patch count for a 224 × 224 image (14 × 14).', 3: '197 is the 224 × 224 answer, not 256 × 256.' },
    source: 'Contest 2 Q11'
  },
  {
    id: 'cv-12-04', block: '12', topic: 'ViT vs CNN: inductive bias and data', skill: 'explain', type: 'mcq',
    prompt: 'A team trains <b>ViT-L from scratch on 3,000 images</b>, and it does worse than a ResNet. Why?',
    options: ['Attention cannot process images with fine detail', 'ViT has weak inductive bias (no built-in locality prior) and is data-hungry', 'ViT-L has too few parameters for the task', 'The CLS token overfits to the background'],
    answer: 1,
    why: 'A CNN builds in locality and translation equivariance, correct priors that make it data-efficient. A ViT has almost none, so it must learn image structure from data, and 3,000 images is far too few. Fine-tune a pretrained ViT or use a CNN.',
    wrong: { 0: 'ViTs handle images well given enough data or pretraining.', 2: 'ViT-L is huge; too many parameters for 3,000 images is closer to the truth.', 3: 'The CLS token is not the cause; the missing priors are.' },
    source: 'Contest 2 Q19'
  },
  {
    id: 'cv-12-05', block: '12', topic: 'Scaled dot-product attention: Q, K, V', skill: 'produce', type: 'mcq',
    prompt: 'Attention with d<sub>k</sub> = 4: q = [0,2,0,0]; k1 = [0,2,0,0], k2 = [0,0,0,2], k3 = [2,1,0,0]; v1 = [1,0], v2 = [0,1], v3 = [1,1]. What is the output?',
    options: ['[0.910, 0.335]', '[0.665, 0.335]', '[0.755, 0.335]', '[0.984, 0.133]'],
    answer: 0,
    why: 'Scores [4, 0, 2] → ÷√4 = 2 → [2, 0, 1] → softmax: 7.389, 1, 2.718 over 11.107 = [0.665, 0.090, 0.245]. Output = 0.665[1,0] + 0.090[0,1] + 0.245[1,1] = [0.910, 0.335].',
    wrong: { 1: 'That uses only v1 in the first column and forgets that v3 = [1,1] also adds 0.245 to it.', 2: 'This attaches 0.090 to v3 and 0.245 to v2 (the worksheet\'s P1 order); here k3 scores 2, so v3 gets 0.245.', 3: 'This skips the √dₖ scaling: softmax of the raw [4, 0, 2] is much sharper.' },
    source: 'Contest 2 Q22'
  },
  {
    id: 'cv-12-06', block: '12', topic: 'Why convolution is local and attention is global', skill: 'explain', type: 'mcq',
    prompt: 'A CNN uses 3×3 convolutions throughout. Roughly how many layers before a pixel can influence another pixel 20 positions away, and why does one attention layer not have this limit?',
    options: ['About 10: each 3×3 layer adds about 2 pixels of reach; in attention every token relates to every other directly in one layer', 'About 20: each layer adds 1 pixel; attention uses depthwise convolutions', 'About 7: each layer triples the field; attention uses a lookup table', 'About 10; attention has the same limit but uses bigger kernels'],
    answer: 0,
    why: 'A 3×3 layer grows the receptive field by 1 pixel on each side, about 2 in total, so 20 pixels needs about 20 / 2 = 10 layers. Attention scores every token against every other (QKᵀ) in a single layer, so it is global from layer 1.',
    wrong: { 1: 'Reach grows by about 2 per layer (1 per side), and attention has no convolutions.', 2: 'The field grows additively, not by tripling; attention has no lookup table.', 3: 'Attention has no kernels and no locality limit.' },
    source: 'L13 worksheet MCQ 1'
  },
  {
    id: 'cv-12-07', block: '12', topic: 'Vision Transformer: patches, CLS token and token count', skill: 'produce', type: 'mcq',
    prompt: 'A 224×224 RGB image goes into a ViT with 16×16 patches. Number of patches, flattened patch length, and sequence length?',
    options: ['196; 768; 197', '196; 256; 196', '224; 768; 225', '196; 768; 196 (CLS replaces a patch)'],
    answer: 0,
    why: '224 / 16 = 14 per side, 14 × 14 = 196 patches. Each patch is 16 × 16 × 3 = 768 numbers. Add one CLS token: 197.',
    wrong: { 1: '16 × 16 forgets the 3 colour channels, and the CLS token is missing.', 2: '224 is the image side, not the patch count.', 3: 'The CLS token is added in front; it does not replace a patch.' },
    source: 'L13 worksheet MCQ 4'
  },
  {
    id: 'cv-12-08', block: '12', topic: 'Positional encoding', skill: 'explain', type: 'mcq',
    prompt: 'A ViT is given its patch tokens in a random order and <b>no positional encodings</b>. Does the class prediction change?',
    options: ['Yes: the patch-embedding layer depends on where a patch sits in the sequence', 'No: attention is order-blind, so the CLS token gets the same blend whatever the order', 'No: the CLS token keeps its own position information', 'Yes: LayerNorm statistics depend on the input order'],
    answer: 1,
    why: 'Attention is permutation-equivariant: shuffle the tokens and the outputs shuffle the same way, and the CLS summary is unchanged. That is exactly why positional encodings are added to each token.',
    wrong: { 0: 'The same shared linear layer embeds every patch, wherever it is.', 2: 'With no positional encodings, nothing carries position, CLS included.', 3: 'LayerNorm normalizes each token on its own features; order does not enter.' },
    source: 'L13 worksheet MCQ 7'
  },
  {
    id: 'cv-12-09', block: '12', topic: 'Multi-head attention', skill: 'recognize', type: 'mcq',
    prompt: 'A transformer uses <b>8 heads</b> with model dimension <b>D = 512</b>. What is dₖ per head, and what do multiple heads give?',
    options: ['dₖ = 64; each head learns a different relationship, and the outputs are concatenated and projected', 'dₖ = 512; heads run on separate GPU cores but learn the same thing', 'dₖ = 64; heads mainly reduce overfitting', 'dₖ = 64; each head learns the same relationship from a different random start'],
    answer: 0,
    why: 'dₖ = D / h = 512 / 8 = 64. Each head has its own Q, K, V projections, so one head can track colour, another position, another texture; their outputs are concatenated and projected back to D.',
    wrong: { 1: 'Each head works in D / h dimensions, not the full D, and the heads learn different things.', 2: 'The point is several relationship types at once, not regularization.', 3: 'Heads are not an ensemble of copies; they specialise.' },
    source: 'L13 worksheet MCQ 8'
  },
  {
    id: 'cv-12-10', block: '12', topic: 'ViT vs CNN: inductive bias and data', skill: 'explain', type: 'mcq',
    prompt: 'Team A has 500,000 labelled pathology slides; Team B has 2,000. Which architecture should each prefer?',
    options: ['Both CNN; ViT does not work on medical images', 'A: CNN; B: ViT', 'A: ViT, which can learn better structure at scale; B: CNN or a fine-tuned pretrained ViT, because CNN priors work with little data', 'Both ViT; CNN bias is always a handicap'],
    answer: 2,
    why: 'The architecture question is a data-budget question. With huge data the ViT learns structure a CNN\'s locality would forbid and overtakes it. With 2,000 slides the CNN\'s built-in priors win, unless the ViT comes pretrained.',
    wrong: { 0: 'ViTs work on medical images given data or pretraining.', 1: 'This is backwards: the data-hungry model belongs with the big dataset.', 3: 'On small data, the CNN\'s correct priors are an advantage.' },
    source: 'L13 worksheet MCQ 9'
  },
  {
    id: 'cv-12-11', block: '12', topic: 'Vision Transformer: patches, CLS token and token count', skill: 'explain', type: 'mcq',
    prompt: 'A ViT on 384×384 images switches from 16×16 to 8×8 patches. How do the token count and attention cost change?',
    options: ['Tokens double (576 → 1152); cost doubles', 'Tokens ×4 (576 → 2304, plus CLS); attention cost about ×16, since it grows with the square of the token count', 'Tokens ×4; cost ×4', 'Tokens double; cost ×4'],
    answer: 1,
    why: 'Halving the patch side doubles the patches per side (24 → 48), so the count goes 24² = 576 → 48² = 2304, four times. Attention builds an n × n matrix, so cost grows with n²: 4² = 16 times.',
    wrong: { 0: 'Both directions halve, so the count quadruples, and cost is not linear.', 2: 'The count is right, but attention cost is quadratic in tokens.', 3: 'The patch count quadruples, not doubles.' },
    source: 'L13 worksheet MCQ 10'
  },
  {
    id: 'cv-12-12', block: '12', topic: 'Vision Transformer: patches, CLS token and token count', skill: 'recognize', type: 'mcq',
    prompt: 'What is the role of the [CLS] token in a Vision Transformer?',
    options: ['A fixed all-zeros vector that suppresses noisy patches', 'The patch with the highest attention after the last layer', 'A random token appended at the end to collect leftovers', 'One extra learnable token prepended to the sequence; it attends to every patch at every layer, and its final state is read by the MLP head'],
    answer: 3,
    why: 'The CLS (classification) token is learned and placed first. Through attention it gathers a summary of the whole image, and the small MLP (multi-layer perceptron) head reads its final vector to give the class.',
    wrong: { 0: 'CLS is learned, not fixed zeros.', 1: 'CLS is an extra token, not one of the patches.', 2: 'It is learnable and prepended, and it is the main read-out, not leftovers.' },
    source: 'L13 worksheet MCQ 11'
  },
  {
    id: 'cv-12-13', block: '12', topic: 'Multi-head attention', skill: 'recognize', type: 'mcq',
    prompt: 'Which option describes a transformer encoder block correctly?',
    options: ['Multi-head self-attention with residual add and LayerNorm, then a feed-forward MLP with residual add and LayerNorm; LayerNorm works per token, so it does not depend on batch size', 'Self-attention, feed-forward, BatchNorm and dropout', 'Attention, positional encoding at every block, feed-forward, softmax output', 'Self-attention, cross-attention to CLS, feed-forward, LayerNorm'],
    answer: 0,
    why: 'Each block has two sublayers, each wrapped in a residual add (the ResNet skip) and a LayerNorm. LayerNorm normalizes across each token\'s features, so it works for any batch size, unlike BatchNorm.',
    wrong: { 1: 'Transformers use LayerNorm, not BatchNorm.', 2: 'Positional encodings are added once, before the encoder.', 3: 'An encoder block has no cross-attention to CLS; CLS is just another token in self-attention.' },
    source: 'L13 worksheet MCQ 12'
  },
  {
    id: 'cv-12-14', block: '12', topic: 'Scaled dot-product attention: Q, K, V', skill: 'explain', type: 'mcq',
    prompt: 'How does attention\'s soft matching differ from the Hungarian matching used in ByteTrack?',
    options: ['They are identical: both return a one-to-one mapping', 'Hungarian uses cosine and attention uses L2 distance', 'Hungarian picks one winner per query and has no useful gradient; attention takes a softmax-weighted blend of all values and is differentiable', 'Attention equals Hungarian at zero temperature'],
    answer: 2,
    why: 'Hungarian is a hard assignment (one winner). Attention keeps every candidate with a weight from softmax, so the output is a blend, e.g. [0.813, 0.493] instead of v1 = [1, 0]. Softness makes it trainable end to end.',
    wrong: { 0: 'Attention returns a weighted blend, not a one-to-one mapping.', 1: 'Attention scores by dot product, and Hungarian does not blend.', 3: 'Zero temperature gives argmax per query, which is still not a one-to-one assignment across all queries.' },
    source: 'L13 worksheet MCQ 13'
  },
  {
    id: 'cv-12-15', block: '12', topic: 'Vision Transformer: patches, CLS token and token count', skill: 'recognize', type: 'mcq',
    prompt: 'A colleague summarises ViT as "flatten patches, run convolutional layers, global average pool, read the pooled vector". What is the correct pipeline?',
    options: ['Patchify → flatten and linearly embed each patch → prepend CLS → add positional encodings → L encoder blocks → CLS → MLP head', 'Flatten patches → CNN → max pooling → MLP head', 'Patchify → embed → CLS as the average of patches → positions → encoder → head', 'Greyscale → windows → window attention → centre window'],
    answer: 0,
    why: 'ViT has no convolutional stack and no pooling read-out. The six steps are patchify, linear patch embedding, CLS token, position embeddings, the transformer encoder, and the MLP head on the final CLS vector.',
    wrong: { 1: 'There is no CNN and no pooling in the standard ViT.', 2: 'CLS is a learnable token, not an average of patches.', 3: 'This is invented; ViT keeps colour and uses global attention.' },
    source: 'L13 worksheet MCQ 15'
  },
  {
    id: 'cv-12-16', block: '12', topic: 'Scaled dot-product attention: Q, K, V', skill: 'produce', type: 'input',
    prompt: 'd<sub>k</sub> = 4. q = [1,0,1,0]; k1 = [1,0,1,0], k2 = [0,1,0,1], k3 = [1,0,0,0]; v1 = [1,0], v2 = [0,1], v3 = [1,1]. Write the output vector, three decimals, as <code>[a, b]</code>.',
    accept: ['[0.813, 0.493]', '[0.813,0.493]', '0.813,0.493', '(0.813,0.493)', '[0.814,0.494]', '[0.814,0.493]'],
    why: 'Scores [2, 0, 1] → ÷2 → [1, 0, 0.5] → exps 2.718, 1, 1.649, sum 5.367 → weights [0.506, 0.186, 0.307] → output [0.506 + 0.307, 0.186 + 0.307] = [0.813, 0.493].',
    source: 'L13 Part 2 worked example'
  },
  {
    id: 'cv-12-17', block: '12', topic: 'Vision Transformer: patches, CLS token and token count', skill: 'produce', type: 'input',
    prompt: 'A 384 × 384 RGB image is cut into 32 × 32 patches. What is the sequence length including the CLS token?',
    accept: ['145'],
    why: '384 / 32 = 12 per side, 12 × 12 = 144 patches, + 1 CLS = 145. Each flattened patch has 32 × 32 × 3 = 3072 values.',
    source: 'L13 Practice P3'
  },
  {
    id: 'cv-12-18', block: '12', topic: 'Scaled dot-product attention: Q, K, V', skill: 'produce', type: 'input',
    prompt: 'Scaled scores are [2, 1, 0]. Using e² = 7.39, e¹ = 2.72, e⁰ = 1, what softmax weight does the <b>first</b> score get? (three decimals)',
    accept: ['0.665', '.665'],
    why: 'Sum = 7.39 + 2.72 + 1 = 11.11. Weights = 7.39/11.11 = 0.665, 2.72/11.11 = 0.245, 1/11.11 = 0.090; they add to 1.',
    source: 'L13 Self-check S3'
  }
);
