# 03 · RNN, LSTM and sequence modelling

> Sources: "Sequence Models .pdf" p. 1 (the instructor's handwritten RNN, forward and backward propagation, vanishing and exploding gradients), LSTM.pdf (her copy of "Understanding LSTM Networks": long-term dependencies, cell state, the three gates, GRU), nlp-lstm-simulator.html, portal quiz 06 (16 Sep), Contest 2 Q2 and Q8, mid-term Q19–Q23, NLP Practice Sample Paper Section A Q9–Q11 and Section B Q5–Q6, NLP Practice Worksheet Q4(g) (context-vector counting).
> Exam weight evidence: the practice sample paper gives this block 3 of its 42 MCQs (linear RNN by hand, gradient clipping, LSTM parameter count) and 2 of its 18 long questions (BPTT on a linear RNN; LSTM gates on a long-range agreement sentence). The mid-term's five 6-mark questions Q19–Q23 (30 of 94 marks) are all this block: char-RNN memory, hidden-state bottleneck, clipping vs vanishing gradients, truncated BPTT, seq2seq source reversal. Contest 2 asked the LSTM cell-state gradient (Q2) and one LSTM step by hand (Q8). Final paper weights are unknown. Seq2seq and the bottleneck have no lecture notes of their own; they come from the mid-term (Q20, Q23) and the worksheet.

## Big picture

BoW and averaged word vectors throw away word order: "Dog bites man" = "Man bites dog". A **Recurrent Neural Network (RNN)** reads a sentence **one word at a time, in order**, and keeps a running memory called the **hidden state**, so its output depends on *where* each word appears [portal Quiz 06 (16 Sep) Q1]. It is trained with **Backpropagation Through Time (BPTT)**, and the long chain of multiplications in BPTT makes gradients **vanish** (shrink to nothing) or **explode** (blow up) [Lecture Sequence Models p. 1]. Clipping fixes exploding gradients; the **LSTM** (Long Short-Term Memory) fixes vanishing ones with a gated **cell state** that information can flow along almost unchanged. Two RNNs back to back make a **sequence-to-sequence (encoder–decoder)** model for translation, but squeezing the whole source sentence into one fixed **context vector** is a bottleneck; that limitation leads straight to attention (block 04).

> **Analogy:** Reading a story aloud to a friend who can keep only one small notebook page of notes. After each sentence she rewrites the page (the hidden state). Recent events are clear; things from page one fade, unless she has a special "keep this" box (the LSTM cell state).

> **Yaad rakho:** RNN = ek ek word padho, memory update karo. LSTM = memory ke liye gates: bhoolo (forget), likho (input), batao (output).

## Concepts

### Introduction to sequence modelling

**Plain meaning.** A *sequence* is data whose order matters: words in a sentence, characters in code, frames in a video, prices over days. *Sequence modelling* is building models whose output depends on that order.

**Why ordinary networks fail.** A feed-forward network takes one fixed-size input and has no memory of the previous input; it cannot use "France" from earlier in a paragraph to predict "French" later [Lecture LSTM p. 1]. Averaging word vectors gives a fixed size but destroys order.

**Task shapes** (name them in answers):

| Shape | Example |
|---|---|
| Many-to-one | Sentiment of a review, complaint routing (use the **last** hidden state) |
| One-to-many | Image captioning |
| Many-to-many (same length) | Part-of-speech tagging, NER (one output per word) |
| Many-to-many (different lengths) | Translation (seq2seq) |

> **Exam tip:** Portal Quiz 01 Q8 and Quiz 03 Q1 ("Dog bites man") use word order to motivate this block. Say: BoW/averaging is order-blind by design (Architectural); a sequential reader with memory is the architectural fix.

### Recurrent Neural Networks (RNN)

**Plain meaning.** An RNN is one small network applied at every time step, with a loop that feeds its previous output (the hidden state) back in. "Unrolled", it is a chain of copies of the **same** network, each passing a message to the next [Lecture LSTM p. 1].

**The recurrence (exam notation):**

```text
h_t = tanh( W_x · x_t + W_h · h_(t−1) + b )        hidden state at time t
y_t = softmax( W_y · h_t + c )                       output (if needed at step t)
h_0 = 0 (a zero vector)
```

- x_t = input at step t (the word's embedding, size d_x); h_t = hidden state (size d_h).
- **The same weights W_x, W_h, W_y are shared across all time steps.** That is what lets the RNN handle any length.
- Shapes: W_x is **d_h × d_x**, W_h is **d_h × d_h**, b is d_h. With embedding_dim = 6 and hidden_dim = 4: W_x = (4, 6), W_h = (4, 4) [portal Quiz 06 (16 Sep) Q3].

**Parameter count** of one RNN layer: d_h·d_x + d_h·d_h + d_h = d_h(d_x + d_h + 1). Input 10, hidden 20 → 20 × (10 + 20 + 1) = **620** (verified).

**Instructor's picture** [Lecture Sequence Models p. 1]: "Python is a Programming ___". Each word x_t enters with weight w; the previous output O_(t−1) enters with weight w′; O_1 = f(w·x_0), O_2 = f(w·x_1 + O_1·w′), …; the final output goes to a softmax to give ŷ, and the loss is L = ŷ − y.

**The hidden state is a lossy summary.** Everything the model remembers must pass through h_t. If two different prefixes reach exactly the same h_t, the model can never treat them differently afterwards, because each later state depends only on the current state and the current input [mid-term Q20]. A char-RNN on source code learns real long-lived features (a unit that stays on inside quotes) but tracks deep bracket nesting only approximately, because an unbounded counter does not fit in a bounded, squashed state [mid-term Q19].

### Forward propagation in RNN

**Plain meaning.** *Forward propagation* = start with h_0 = 0, feed the inputs one by one, compute each h_t from the previous one, and finally compute the output and the loss.

**Linear RNN by hand** (the sample paper's favourite): h_t = w·h_(t−1) + x_t. With w = 0.5, h_0 = 0 and inputs 2, 4, 2 [Sample paper Section A Q9]:

| t | x_t | h_t = 0.5·h_(t−1) + x_t |
|---|---|---|
| 1 | 2 | 0.5·0 + 2 = 2 |
| 2 | 4 | 0.5·2 + 4 = 5 |
| 3 | 2 | 0.5·5 + 2 = **4.5** |

Unrolled, h_3 = w²x_1 + w·x_2 + x_3: an input k steps back is multiplied by w^k. That one line already shows why old inputs fade when |w| < 1.

**tanh RNN by hand** (new example): h_t = tanh(1·x_t + 0.5·h_(t−1)), h_0 = 0, inputs 1, 0, −1:

| t | x_t | pre-activation | h_t |
|---|---|---|---|
| 1 | 1 | 1 + 0 = 1 | tanh(1) = 0.7616 |
| 2 | 0 | 0 + 0.5·0.7616 = 0.3808 | tanh(0.3808) = 0.3634 |
| 3 | −1 | −1 + 0.5·0.3634 = −0.8183 | tanh(−0.8183) = −0.6741 |

(Verified by script.) For classification, the router uses only the **last** hidden state, because it summarises the whole sequence in a fixed size [portal Quiz 06 (16 Sep) Q6–Q7].

### Backpropagation Through Time (BPTT)

**Plain meaning.** To train, we need the gradient of the loss with respect to the shared weights. **BPTT** = unroll the RNN over all time steps, then run ordinary backpropagation backwards through the unrolled chain. Because the same weight is used at every step, its gradient is the **sum** of its contributions from every step [Lecture Sequence Models p. 1].

**Update rule** (her "thumb rule"): W_new = W_old − α · ∂L/∂W_old, α = learning rate [Lecture Sequence Models p. 1].

**The chain rule** for the instructor's last step: ∂L/∂W_(t=3) = ∂L/∂O_4 · ∂O_4/∂W_(t=3) [Lecture Sequence Models p. 1]. In general, for the effect of step k on step t:

```text
∂L/∂W = Σ_t ∂L_t/∂W
∂h_t/∂h_k = ∂h_t/∂h_(t−1) · ∂h_(t−1)/∂h_(t−2) · … · ∂h_(k+1)/∂h_k      (t − k factors)
for a tanh RNN each factor is  W_hᵀ · diag( tanh′ ),   with 0 < tanh′ ≤ 1
```

**Linear RNN, by hand** [Sample paper Section B Q5]: h_t = w·h_(t−1) + x_t, so ∂h_t/∂w = h_(t−1) + w·∂h_(t−1)/∂w (product rule: w appears directly and inside h_(t−1)). See Worked example 2.

**Truncated BPTT.** For very long texts, cut the sequence into segments, carry the **hidden state** forward across the boundary, but back-propagate only inside each segment. Saves memory and compute. The model can *use* earlier information at prediction time (it is in the carried state), but it gets **no learning signal** that rewards storing information across a boundary [mid-term Q22].

### Vanishing and exploding gradient problems

**Plain meaning.** BPTT multiplies one factor per time step. Multiply many numbers **smaller than 1** and the product shrinks towards 0 (**vanishing gradient**): early time steps get almost no learning signal, so the RNN cannot learn long-range dependencies. Multiply many numbers **larger than 1** and the product blows up (**exploding gradient**): weights jump wildly, loss becomes NaN [Lecture Sequence Models p. 1].

**Instructor's numbers** [Lecture Sequence Models p. 1]: 0.1 × 0.2 × 0.3 × 0.1 = **0.0006**. Four small derivatives already shrink the gradient to almost nothing.

**More numbers to quote** (verified by script):

| Factor per step | Steps | Product |
|---|---|---|
| 0.5 (linear RNN, w = 0.5) | 49 | 0.5^49 ≈ 1.8 × 10⁻¹⁵ |
| 0.25 (maximum of sigmoid′) | 10 | 0.25^10 ≈ 9.5 × 10⁻⁷ |
| 1.5 | 50 | 1.5^50 ≈ 6.4 × 10⁸ |
| 2 | 50 | 2^50 ≈ 1.1 × 10¹⁵ |

**Example of the problem** [Lecture LSTM p. 2]: "the clouds are in the **sky**" needs only nearby context (RNNs manage). "I grew up in France … I speak fluent **French**" needs "France" from far back; as the gap grows, RNNs become unable to learn the connection. The portal demo: the difference ‖h_A − h_B‖ caused by a different first word ("NOT" vs "YES") shrinks as more tokens follow (fading memory, not instant total loss) [portal Quiz 06 (16 Sep) Q8].

**Fixes:**

| Problem | Fix | Why it works |
|---|---|---|
| Exploding | **Gradient clipping** | Caps the size of the gradient before the update |
| Exploding / vanishing | Careful initialisation, smaller learning rate | Keeps the factors near 1 at the start |
| Vanishing | **LSTM / GRU** (gating) | An additive cell-state path whose gradient factor is the forget gate, ≈ 1 when needed |
| Vanishing | Truncated BPTT, ReLU, skip connections; later **attention** | Shorter paths for the gradient |

**Gradient clipping by norm.** If ‖g‖ > threshold τ, rescale g ← g · τ/‖g‖ (same direction, length τ); otherwise leave it.

```text
g = (12, 16), τ = 5:  ‖g‖ = √(144 + 256) = 20 > 5
g_clipped = (12, 16) · 5/20 = (3, 4)           ‖(3, 4)‖ = 5      [Sample paper Section A Q10]
```

(Clipping **by value** to [−5, 5] would give (5, 5) and change the direction; that is the distractor.)

> **Exam tip:** Clipping only ever **shrinks** a large gradient; it never enlarges a tiny one. It treats exploding gradients, **not** vanishing ones. For a task where the label depends on the first token and the early gradient is tiny, clipping does not help; a structural change such as gating does [mid-term Q21].

### Long Short-Term Memory (LSTM)

**Plain meaning.** An LSTM (Hochreiter and Schmidhuber, 1997) is a special RNN built to remember information for long periods: "remembering information for long periods of time is practically their default behaviour" [Lecture LSTM p. 3]. Besides the hidden state h_t it keeps a second vector, the **cell state** C_t, and three **gates** that decide what to erase, what to write and what to show.

> **Analogy:** The cell state is a **conveyor belt** running down the whole chain with only minor linear interactions; information can ride along it unchanged [Lecture LSTM p. 4]. Gates are workers beside the belt who can remove items, add items, or decide which items to show the customer.

**Gate** = a sigmoid layer followed by element-wise multiplication. The sigmoid outputs a number between 0 ("let nothing through") and 1 ("let everything through") for each component [Lecture LSTM p. 4].

**Why it fixes vanishing gradients** [Contest 2 Q2]: along the cell state, C_t = f_t ⊙ C_(t−1) + i_t ⊙ C̃_t, so ∂C_t/∂C_(t−1) = diag(f_t). The update is **additive and element-wise**: no repeated multiplication by W_h and tanh′. When f_t ≈ 1 the gradient flows almost unchanged across many steps (0.99^50 ≈ 0.61, compared with 0.5^50 ≈ 8.9 × 10⁻¹⁶). It is a mitigation, not a guarantee: if the forget gates are well below 1 the gradient still decays (0.9^50 ≈ 0.005). That is why the forget-gate bias is often initialised to 1.

### LSTM architecture and gates: Forget gate, Input gate, Cell state, Output gate

All four layers read the same input: the previous hidden state and the current input, joined: [h_(t−1), x_t] [Lecture LSTM p. 4].

```text
Forget gate:     f_t = σ( W_f · [h_(t−1), x_t] + b_f )        what to erase from C
Input gate:      i_t = σ( W_i · [h_(t−1), x_t] + b_i )        which slots to write
Candidate:       C̃_t = tanh( W_C · [h_(t−1), x_t] + b_C )     what new values to write
Cell state:      C_t = f_t ⊙ C_(t−1) + i_t ⊙ C̃_t              erase, then add
Output gate:     o_t = σ( W_o · [h_(t−1), x_t] + b_o )        which parts to show
Hidden state:    h_t = o_t ⊙ tanh( C_t )
⊙ = element-wise product, σ = sigmoid
```

**What each gate does** (her language-model example) [Lecture LSTM pp. 4–5]:
- **Forget gate**: when a new subject appears, forget the old subject's gender (1 = completely keep, 0 = completely get rid of).
- **Input gate + candidate**: write the new subject's gender into the cell state.
- **Cell state update**: drop the old information, add the new.
- **Output gate**: having just seen a subject, output what a verb will need next, e.g. whether the subject is **singular or plural**.

**Why sigmoid for gates and tanh for the candidate** [Sample paper Section B Q6]: a gate is a soft switch, so it needs values in (0, 1) to scale "how much"; the candidate and the output squashing need values in (−1, 1) so the cell can be both increased and decreased, centred at 0, and kept bounded.

**Parameter count.** Each of the four layers (f, i, C̃, o) has a weight matrix d_h × (d_h + d_x) and a bias d_h:

```text
LSTM parameters = 4 · [ d_h·(d_h + d_x) + d_h ]
input 10, hidden 20:  4 × [ 20 × 30 + 20 ] = 4 × 620 = 2,480        [Sample paper Section A Q11]
```

(PyTorch's `nn.LSTM` stores two bias vectors per gate, giving 4 × (600 + 40) = 2,560; the sample paper counts one, "four sets of weights and biases".) A plain RNN of the same size has 620; a GRU has 3 × 620 = 1,860.

**Variants** [Lecture LSTM p. 6]: peephole connections (gates also look at the cell state); coupled forget and input gates (forget only when writing something new); the **GRU** (Gated Recurrent Unit, Cho et al. 2014) merges forget and input gates into one **update gate** and merges the cell and hidden states, so it is simpler with similar results.

### RNN vs LSTM

| | Vanilla RNN | LSTM |
|---|---|---|
| State | Hidden state h_t only | Hidden state h_t + cell state C_t |
| Update | h_t = tanh(W_x x_t + W_h h_(t−1) + b): the state is **rewritten** every step | C_t = f ⊙ C_(t−1) + i ⊙ C̃: the cell is **edited additively** |
| Gradient path | Product of W_hᵀ·diag(tanh′) factors → vanishes or explodes | Cell path factor = f_t, ≈ 1 when needed → much less vanishing |
| Long-range dependencies | Fails beyond roughly 10–20 steps in practice | Learns gaps of hundreds of steps |
| Parameters (input d_x, hidden d_h) | d_h(d_x + d_h + 1) | 4 × that |
| Speed | Faster, smaller | About 4× the computation per step |
| Shared weakness | Both are sequential (no parallelism across time) and squeeze the past into a fixed-size state | Same |

> **Exam tip:** Sample paper Section B Q6 ("The cats, which were sitting near the window all afternoon, were hungry"): at "cats" the input gate writes "plural subject" into the cell; through the clause "which were sitting…" the forget gate stays near 1 for that slot and the input gate near 0 (do not overwrite); at the main verb "were" the output gate exposes the plural information so the model predicts "were" (not "was"). A plain RNN rewrites its whole state at every word, so by the verb the subject's number has faded.

### Sequence-to-sequence (Encoder–Decoder) architecture

**Plain meaning.** For tasks where input and output are sequences of **different lengths** (translation, summarisation), use two RNNs (usually LSTMs):
1. The **encoder** reads the source sentence word by word. Its final hidden (and cell) state is the **context vector** c, a fixed-size summary of the whole input.
2. The **decoder** starts from c and generates the output one token at a time; each generated token is fed back as the next input, until it outputs `<eos>` (end of sentence).

```text
Encoder:  x1 → x2 → x3 → [ h_T = c ]
Decoder:              c → y1 → y2 → y3 → <eos>        (each yi is fed back as the next input)
```

During training the decoder is usually given the **true** previous token instead of its own guess (**teacher forcing**; block 05 covers it in detail).

**Source reversal trick** (early seq2seq, Sutskever et al. 2014): reversing the source words (target unchanged) improved results, because the first source words end up close in time to the first target words, giving the optimiser easy short-range dependencies to learn first. It did **not** fix long sentences, because the single fixed-size vector still had to carry everything [mid-term Q23].

### Context vector and information bottleneck

**Plain meaning.** The **context vector** is the one fixed-size vector (the encoder's last hidden state) that the decoder gets as its only information about the source. The **information bottleneck**: however long the input, it must be squeezed into those d numbers. Long sentences lose detail, especially from the beginning, and quality drops as length grows [mid-term Q23].

**Counting the bottleneck** (worksheet style) [NLP Practice Worksheet Q4(g)]: a source sentence of T = 25 encoder states of dimension d = 128 has 25 × 128 = **3,200** numbers available if the decoder could look at every state (as attention allows), but only **128** in a single context vector: 25 times fewer (verified).

**Limitation → fix chain** (the instructor asks for these):

| Limitation | Fix |
|---|---|
| BoW / averaging ignores word order | RNN reads in order with a hidden state |
| RNN gradients vanish over long gaps | LSTM / GRU gates and the additive cell state |
| RNN gradients explode | Gradient clipping by norm |
| Long sequences make full BPTT too expensive | Truncated BPTT (cost: no training signal across segments) |
| Seq2seq squeezes the whole source into one fixed vector | **Attention**: the decoder looks at all encoder states at every step (block 04) |
| RNNs are sequential, cannot be parallelised over time | **Transformer**: self-attention over all positions at once (block 05) |

## Worked examples

### Example 1 — linear RNN forward pass [Sample paper Section A Q9]

h_t = 0.5·h_(t−1) + x_t, h_0 = 0, inputs 2, 4, 2.

```text
h_1 = 0.5(0) + 2 = 2
h_2 = 0.5(2) + 4 = 5
h_3 = 0.5(5) + 2 = 4.5        → option (B)
```

### Example 2 — BPTT on a linear RNN [Sample paper Section B Q5]

h_t = w·h_(t−1) + x_t, w = 0.5, h_0 = 0, x = (1, 2, 3), L = ½(h_3 − 4)².

**(a) Forward pass.**

| t | x_t | h_t |
|---|---|---|
| 1 | 1 | 0.5(0) + 1 = 1 |
| 2 | 2 | 0.5(1) + 2 = 2.5 |
| 3 | 3 | 0.5(2.5) + 3 = 4.25 |

L = ½(4.25 − 4)² = ½(0.0625) = **0.03125**.

**(b) BPTT.** dL/dh_3 = h_3 − 4 = 0.25. Product rule: ∂h_t/∂w = h_(t−1) + w·∂h_(t−1)/∂w.

| t | ∂h_t/∂w = h_(t−1) + w·∂h_(t−1)/∂w |
|---|---|
| 1 | h_0 + 0.5(0) = 0 |
| 2 | h_1 + 0.5(0) = 1 |
| 3 | h_2 + 0.5(1) = 2.5 + 0.5 = 3 |

dL/dw = (h_3 − 4) · ∂h_3/∂w = 0.25 × 3 = **0.75**.

Check by unrolling: h_3 = w²x_1 + w·x_2 + x_3, so ∂h_3/∂w = 2w·x_1 + x_2 = 2(0.5)(1) + 2 = 3. ✓ (Also checked numerically: 0.75.)

**(c) 50 steps.** The first input reaches h_50 as w^49·x_1, so its contribution to the gradient is scaled by 0.5^49 ≈ **1.8 × 10⁻¹⁵**. The gradient from early inputs **vanishes**: the RNN gets almost no signal to learn long-range dependencies. (With |w| > 1 the same power would explode.)

### Example 3 — gradient clipping [Sample paper Section A Q10]

g = (12, 16), clip by norm with threshold 5.

```text
‖g‖ = √(12² + 16²) = √400 = 20      20 > 5, so clip
g′ = g × 5/20 = (3, 4)               ‖g′‖ = 5, direction unchanged      → option (C)
```

Distractors: (5, 5) = clip each component by value; (0.6, 0.8) = the unit vector (threshold 1); (12, 16) = no clipping.

### Example 4 — LSTM parameter count [Sample paper Section A Q11]

Input size 10, hidden size 20.

```text
one gate: weights 20 × (20 + 10) = 600, bias 20 → 620
four gates (f, i, C̃, o): 4 × 620 = 2,480          → option (C)
```

Distractors: 2,400 forgets the biases; 1,240 counts two gates; 620 is one gate (= a plain RNN).

### Example 5 — one LSTM step by hand [Contest 2 Q8]

One unit; x_t = 1, h_(t−1) = 0.5, C_(t−1) = 1, biases 0. Pre-activations: forget 1·x + 2·h, input −1·x + 2·h, candidate 2·x − 2·h, output 1·x + 1·h.

| Quantity | Pre-activation | Value |
|---|---|---|
| f_t | 1 + 1 = 2 | σ(2) = 0.881 |
| i_t | −1 + 1 = 0 | σ(0) = 0.5 |
| C̃_t | 2 − 1 = 1 | tanh(1) = 0.762 |
| o_t | 1 + 0.5 = 1.5 | σ(1.5) = 0.818 |
| C_t | | 0.881 × 1 + 0.5 × 0.762 = 1.262 |
| h_t | | 0.818 × tanh(1.262) = 0.818 × 0.8515 = **0.696** (rounding tanh to 0.852 first gives 0.697; both are fine) |

(Verified by script: 0.6962.) Wrong options come from skipping tanh on C_t (1.031), ignoring the input gate (0.578), or ignoring the forget path (0.297).

### Example 6 — another LSTM step (new example)

One unit; x_t = 2, h_(t−1) = 0, C_(t−1) = 0.5, biases 0. Pre-activations: forget 0.5x, input x − 1, candidate 0.5x, output 0.

| Quantity | Value |
|---|---|
| f_t = σ(1) | 0.7311 |
| i_t = σ(1) | 0.7311 |
| C̃_t = tanh(1) | 0.7616 |
| o_t = σ(0) | 0.5 |
| C_t = 0.7311 × 0.5 + 0.7311 × 0.7616 | 0.3655 + 0.5568 = 0.9223 |
| h_t = 0.5 × tanh(0.9223) | 0.5 × 0.7270 = **0.3635** |

(Verified by script.)

### Example 7 — the instructor's vanishing product [Lecture Sequence Models p. 1]

Backward through four steps with local derivatives 0.1, 0.2, 0.3, 0.1:

```text
∂L/∂W(early) ∝ 0.1 × 0.2 × 0.3 × 0.1 = 0.0006
W_new = W_old − α × 0.0006  →  the early weight barely changes
```

## How it is asked

- **Sample paper Section A Q9–Q11 (MCQ):** linear RNN h_3 by hand; clip a gradient by norm; LSTM parameter count with "four sets of weights and biases".
- **Sample paper Section B Q5 (long, numerical):** forward pass, loss, dL/dw by BPTT, and the 50-step scaling factor with what it shows (vanishing gradient).
- **Sample paper Section B Q6 (long, theory):** LSTM on "The cats, which were…, were hungry": what forget/input/output gates do at specific words, why sigmoid and tanh, why a plain RNN struggles.
- **Mid-term Q19–Q23 (6 marks each, MCQ with long explanations):** char-RNN units and nesting depth; identical hidden states from different prefixes; clipping cannot fix vanishing gradients; truncated BPTT; source reversal and the fixed-vector bottleneck.
- **Contest 2:** LSTM cell-state Jacobian diag(f_t) (Q2, 1 mark); one LSTM step (Q8, 3 marks).
- **Portal quiz 06:** RNN weight shapes; last hidden state for classification; fading memory of the first token; A/D/E for RNN failures (abbreviations → Data-driven).
- **Worksheet Q4(g)–Q6(g):** count the floats in all encoder states vs one context vector.

## Exam recipe

**RNN forward pass.**
1. Write the recurrence with the given numbers; h_0 = 0.
2. Table: t | x_t | pre-activation | h_t. One row per step.
3. Apply tanh only if the question says so (a "linear RNN" has none).

**BPTT on h_t = w·h_(t−1) + x_t.**
1. Forward pass table; compute L.
2. dL/dh_T from the loss (for ½(h_T − y)²: h_T − y).
3. Recursive table ∂h_t/∂w = h_(t−1) + w·∂h_(t−1)/∂w, starting from ∂h_1/∂w = h_0.
4. dL/dw = dL/dh_T × ∂h_T/∂w. Check by unrolling.
5. For "T steps": first input scaled by w^(T−1); |w| < 1 → vanishes, |w| > 1 → explodes.

**Clipping by norm.** ‖g‖ = √(Σ g²); if ‖g‖ > τ, g × τ/‖g‖; state the new norm = τ.

**LSTM step.** f, i, C̃, o from their pre-activations → C_t = f·C_(t−1) + i·C̃ → h_t = o·tanh(C_t). Keep 3–4 decimals.

**Parameter counts.** RNN: d_h(d_x + d_h + 1). LSTM: 4 × that. GRU: 3 × that. Add an output layer d_h × V + V only if asked.

**Long answer on LSTM vs RNN.** State the problem (vanishing gradient, rewritten state) → cell state as conveyor belt → three gates with equations → additive update, ∂C_t/∂C_(t−1) = f_t → sigmoid vs tanh → example sentence → limitation left (sequential, fixed-size state → attention).

## Traps

- **Linear RNN has no tanh.** Do not squash unless the formula says tanh.
- **Shapes**: W_x is (hidden, input), W_h is (hidden, hidden). Not (input, hidden).
- **BPTT product rule**: ∂h_t/∂w has two terms, h_(t−1) **and** w·∂h_(t−1)/∂w. Forgetting the second gives 2.5 instead of 3 in Example 2.
- **Clipping by norm keeps the direction**: (12, 16) → (3, 4), not (5, 5).
- **Clipping does not fix vanishing gradients.** It only shrinks large gradients.
- **LSTM count is 4 gates × (weights + bias)**: forgetting biases gives 2,400 instead of 2,480. A plain RNN of the same size has 620.
- **h_t = o_t ⊙ tanh(C_t)**, not o_t ⊙ C_t.
- **Truncated BPTT** carries the state forward but not the gradient; it is not the same as resetting to zero.
- **Source reversal** shortens early dependencies; it does not shrink the information the vector must hold.
- **LSTM mitigates, not eliminates**, vanishing gradients: Π f_t still decays if f_t < 1.

## Practice

**Q1.** (new example) A linear RNN h_t = 0.8·h_(t−1) + x_t, h_0 = 0, inputs 1, 1, 1. Find h_3. By what factor does x_1 enter h_3?

<details><summary>Answer</summary>

h_1 = 1, h_2 = 0.8 + 1 = 1.8, h_3 = 1.44 + 1 = **2.44**. x_1 enters as w² = 0.8² = **0.64**.

</details>

**Q2.** (adapted from Sample paper Section B Q5) h_t = w·h_(t−1) + x_t, w = 0.5, h_0 = 0, x = (2, 0, 1), L = ½(h_3 − 1)². Compute h_1..h_3, L and dL/dw.

<details><summary>Answer</summary>

h_1 = 2, h_2 = 1, h_3 = 0.5 + 1 = 1.5. L = ½(0.5)² = **0.125**.
∂h_1/∂w = h_0 = 0; ∂h_2/∂w = h_1 + 0.5·0 = 2; ∂h_3/∂w = h_2 + 0.5·2 = 1 + 1 = 2.
dL/dw = (h_3 − 1) × 2 = 0.5 × 2 = **1.0**. Check: h_3 = w²·2 + w·0 + 1, derivative 4w = 2 ✓. (Verified by script.)

</details>

**Q3.** (new example) Clip g = (6, 8, 0) by norm with threshold 5. Then clip g = (3, 4) with threshold 10.

<details><summary>Answer</summary>

‖(6, 8, 0)‖ = 10 > 5 → (6, 8, 0) × 0.5 = **(3, 4, 0)**. ‖(3, 4)‖ = 5 ≤ 10 → **unchanged** (3, 4).

</details>

**Q4.** (new example) An LSTM has input size 300 and hidden size 256. How many parameters (one bias per gate)? How many for a plain RNN and a GRU of the same size?

<details><summary>Answer</summary>

One gate: 256 × (256 + 300) + 256 = 142,336 + 256 = 142,592. LSTM: 4 × 142,592 = **570,368**. Plain RNN: **142,592**. GRU: 3 × 142,592 = **427,776**. (Verified by script.)

</details>

**Q5.** (adapted from mid-term Q21) A label depends only on the first token of a long input. The gradient at early steps is tiny; loss plateaus. A colleague adds gradient clipping. Will it help? What will?

<details><summary>Answer</summary>

No. Clipping rescales a gradient only when its norm is **too large**; it never amplifies a tiny gradient, and it keeps the ratio between early and late contributions. The problem is a **vanishing** gradient (credit cannot reach the first token through many multiplications). Fix it structurally: use an LSTM/GRU, whose additive cell state carries the gradient with factor f_t ≈ 1, or attention, which gives a direct path to the first token.

</details>

**Q6.** (adapted from Sample paper Section B Q6) Explain how an LSTM carries "the subject is plural" in "The cats, which were sitting near the window all afternoon, were hungry."

<details><summary>Answer</summary>

At **"cats"**: the input gate opens (≈ 1) for a "number" slot and the candidate writes "plural" into the cell state; the forget gate erases any older subject information. At **"which"** and through the relative clause: the forget gate stays ≈ 1 for the number slot (keep it), and the input gate stays ≈ 0 for it (the clause's own verb "were sitting" should not overwrite the main subject); the output gate can hide it because it is not needed yet. At the main verb **"were"**: the output gate opens for the number slot, so h_t exposes "plural" and the model predicts "were" rather than "was". Gates use **sigmoid** because they are soft switches in (0, 1) that scale how much passes; the candidate and the output squashing use **tanh** so values lie in (−1, 1), centred at 0, letting the cell move up or down while staying bounded. A **plain RNN** rewrites its entire state every word (h_t = tanh(W_x x_t + W_h h_(t−1))); after about ten words the subject's number has faded, and its gradient vanishes, so it never learns this long-range agreement reliably.

</details>

## One-day revision

- **Sequence modelling**: order matters. Shapes: many-to-one (sentiment, last hidden state), many-to-many (tagging), seq2seq (translation).
- **RNN**: h_t = tanh(W_x x_t + W_h h_(t−1) + b), y_t = softmax(W_y h_t); same weights every step; W_x is d_h × d_x, W_h is d_h × d_h; parameters d_h(d_x + d_h + 1) (10 → 20: 620). Hidden state = lossy fixed-size summary; identical states → identical futures.
- **Forward pass** by table. Linear RNN 0.5h + x with 2, 4, 2 → 2, 5, 4.5. Input k steps back is scaled by w^k.
- **BPTT**: unroll, backpropagate, sum the shared weight's gradients over steps. ∂h_t/∂w = h_(t−1) + w·∂h_(t−1)/∂w. x = (1, 2, 3), w = 0.5: h = 1, 2.5, 4.25; L = 0.03125; dL/dw = 0.25 × 3 = 0.75. Truncated BPTT: state crosses segments, gradient doesn't.
- **Vanishing / exploding**: product of per-step factors; 0.1 × 0.2 × 0.3 × 0.1 = 0.0006; 0.5^49 ≈ 1.8 × 10⁻¹⁵. Exploding → **clip by norm** g × τ/‖g‖: (12, 16), τ = 5 → (3, 4). Clipping never fixes vanishing.
- **LSTM**: cell state (conveyor belt) + gates. f = σ(W_f[h, x] + b_f), i = σ(…), C̃ = tanh(…), C_t = f ⊙ C_(t−1) + i ⊙ C̃, o = σ(…), h_t = o ⊙ tanh(C_t). ∂C_t/∂C_(t−1) = f_t → gradient survives when f ≈ 1. Sigmoid = soft switch (0, 1); tanh = bounded ±1 values.
- **LSTM parameters** = 4[d_h(d_h + d_x) + d_h]: 10 → 20 gives 2,480. GRU = 3×; update gate merges forget + input.
- **LSTM step** (Contest 2): f = 0.881, i = 0.5, C̃ = 0.762, o = 0.818 → C = 1.262 → h = 0.696.
- **RNN vs LSTM**: rewritten vs additively edited state; vanishing vs mitigated; 1× vs 4× parameters; both sequential.
- **Seq2seq**: encoder RNN → context vector (last hidden state) → decoder RNN generates tokens, feeding each back; teacher forcing in training. Source reversal helps early words, not long sentences.
- **Bottleneck**: whole source in d numbers (25 × 128 = 3,200 vs 128). Fix → attention (block 04); sequential cost → Transformer (block 05).

## Two-hour revision

- **Exam:** linear RNN by table; tanh only if given. h_3 for 0.5h + x with 2, 4, 2 = 4.5.
- **Exam:** BPTT: ∂h_t/∂w = h_(t−1) + w·∂h_(t−1)/∂w; dL/dw = (h_T − y)·∂h_T/∂w; T steps → w^(T−1).
- Vanishing: product of small factors; exploding: product of large ones. Clipping by norm keeps direction: (12, 16) → (3, 4).
- LSTM equations (six lines) and the conveyor-belt cell; ∂C_t/∂C_(t−1) = f_t.
- LSTM parameters 4[d_h(d_h + d_x) + d_h] = 2,480 for 10 → 20; RNN 620.
- Seq2seq encoder → context vector → decoder; fixed vector = bottleneck → attention.
- **Trap:** clipping does not help vanishing gradients.
- **Trap:** h_t = o ⊙ tanh(C_t); forgetting tanh gives 1.031 instead of 0.696.

## Thirty-minute revision

- RNN: h_t = tanh(W_x x_t + W_h h_(t−1) + b); shared weights; W_x is (hidden, input).
- Linear RNN 0.5h + x, inputs 2, 4, 2 → 4.5.
- BPTT sums gradients over time; long products vanish (< 1) or explode (> 1).
- Clip by norm: g × τ/‖g‖; (12, 16), τ = 5 → (3, 4).
- LSTM: C_t = f·C_(t−1) + i·C̃; h_t = o·tanh(C_t); gates sigmoid, candidate tanh.
- LSTM parameters = 4 × [d_h(d_h + d_x) + d_h] (10 → 20: 2,480).
- Seq2seq: encoder → one context vector → decoder; bottleneck for long inputs → attention.
- Clipping cannot rescue vanishing gradients; gating (LSTM/GRU) does.
