# NLP instructor: how she asks

Evidence (all private, in `sources/nlp/`): the Syllabus "Preparation
Guidelines", `NLP_Practice_Sample_Paper (1).pdf` (42 MCQs + 18 long),
`NLP_Practice_Worksheet (2).pdf` (12 multi-part problems), the portal
mid-term (25 MCQs, 94 marks) and Contest 2 (10 MCQs), and the ten portal
revision quizzes (37 MCQs). Every question is solved in
`subjects/nlp/notes/past-papers.md`. Contest 1 was not captured (the portal
shows 0 questions).

## What is known about the end-semester paper

- Pen and paper, 2026-12-10, 10:00–13:00 (3 hours).
- **No marks or blueprint have been published.** The sample paper prints no
  marks for any question. It says "Attempt Section A first, then Section B"
  and, for Section B, "Answer in detail. Show all steps in numerical parts.
  Calculators may be used; values of exponentials are given where needed."
- So the likely shape is the sample paper's: **Section A, MCQs** (42 in the
  practice paper) and **Section B, long theory questions with numerical
  parts** (18 in the practice paper; the real paper probably asks for a
  subset). Treat the counts as format evidence, not weights.
- Calculators are allowed (unlike Compiler Design), and the needed values of
  e^x are printed in the question (e^2 = 7.39, e^3 = 20.09, σ(0.8) = 0.690).
  Practise with the printed values so the rounding matches hers.

### Marks per section, from the evidence we have

| Assessment | Section | Count | Marks each | Total |
| --- | --- | --- | --- | --- |
| Sample paper | A, MCQ | 42 | not printed | not printed |
| Sample paper | B, long | 18 | not printed | not printed |
| Worksheet | 4 sections of 3 problems | 12 | not printed | not printed |
| Portal mid-term | concept MCQs (statements, A–R) | Q1–Q10 | 2 | 20 |
| Portal mid-term | numerical and harder concept MCQs | Q11–Q18 | 4 | 32 |
| Portal mid-term | scenario / reasoning MCQs | Q19–Q25 | 6 | 42 |
| Portal Contest 2 | concept | Q1–Q2 | 1 | 2 |
| Portal Contest 2 | concept (probing, TC⁰) | Q3–Q4 | 2 | 4 |
| Portal Contest 2 | alignment, 3 calculations, √d_k, explanation | Q5–Q10 | 3 | 18 |

The portal shows Contest 2 as 48 marks although the printed per-question
marks add up to 24. On the portal, the hardest marks sit on **scenario
reasoning** (6 marks) and **numericals with a trap in every option**
(3–4 marks), not on definitions.

## Her stated priorities (Syllabus.pdf, Preparation Guidelines)

- Numericals "may be asked from Attention Mechanism, Transformers, Word
  Embeddings, Similarity Measures, Evaluation Metrics and other relevant
  topics."
- "Compare architectures, explain their limitations and discuss how those
  limitations are addressed."
- "Focus on both conceptual understanding and step-by-step calculations."
- Her recommendation: "Pay attention to the mathematical workings of
  Word2Vec, Attention, Transformer, LoRA, DPO, cosine similarity and RAG
  evaluation."
- "Prepare all the units listed above, including the foundational NLP
  topics and the advanced LLM concepts."

## How she words questions

**Section A / portal MCQs.**

1. **Code output.** A few lines of Python (`re.findall(r"\w+", ...)`, NumPy
   softmax of `Q @ K.T / np.sqrt(2)`, top-k renormalisation) and "what does
   it print?" Distractors are the classic slips: keeping punctuation,
   forgetting the √d_k, forgetting to renormalise.
2. **One-line numerical** with four numbers, each distractor a named slip:
   one matrix instead of two (Word2Vec 2Vd), no biases (LSTM, FFN), one head
   instead of h (score memory), no factor 2 for K and V (KV cache), fp32
   instead of fp16, the wrong mask (padding vs causal), rounding up instead of
   down (chunks that fit).
3. **Assertion–Reason** in the standard four options, often with **several
   reasons** (R1, R2, R3: "which reasons correctly explain A?"). Her traps:
   R true but unrelated to A (Naive Bayes "counting" vs order-blindness);
   R true but supporting the *opposite* of A (accuracy on a rare class);
   R false because of one word ("in both cases the label stays the same").
4. **Numbered statements**: "Statement I / II / III (/ IV): which are
   correct?" One statement usually hinges on a single trap word ("a new
   *test* set is Data-driven because it introduces new data").
5. **Scenario, best-supported conclusion** (6 marks on the mid-term): a
   described experiment (char-RNN brackets, identical hidden states,
   truncated BPTT, source reversal, attention heatmaps, probing with a
   control task) and four interpretations, one of which overclaims, one
   reverses cause and effect, one contradicts itself.

**Section B, long questions.** Almost every one has the same skeleton:

- a **realistic scenario** ("A product-review start-up…", "A hospital
  plans…", "A company wants to adapt a 13-billion-parameter model on a
  single 24 GB GPU"),
- **(a)/(b) a numerical** with given values and printed exponentials,
- **(c)/(d) explain, compare, diagnose or design**: "compare additive and
  multiplicative attention", "compare full fine-tuning, LoRA and QLoRA and
  recommend one", "diagnose the likely stage and give a fix for each
  symptom", "design a pipeline… and explain how you would measure its
  success", "give two limitations".

**Worksheet.** Long chains in a fixed setting: compute → prove a short
identity (PE_pᵀPE_(p+k) = cos k + cos 0.01k; ∂c/∂e_k = a_k(h_k − c);
Var(qᵀk) = d_k; J = Σ a_k(h_k − c)h_kᵀ) → verify numerically → explain what
the result means (symmetry means no direction; scaling saturates softmax and
kills gradients). Three near-identical versions per section, so expect the
same pattern with new numbers.

## Topics that recur

| Topic | Where it appears |
| --- | --- |
| Softmax → attention weights → context vector | Sample A12, A15, B7; Worksheet Q4–Q6, Q10, Q12; Contest 2 Q6, Q7 |
| √d_k scaling and Var(q·k) = d_k | Worksheet Q4(f–g), Q5, Q6, Q11(e); Mid-term Q15; Contest 2 Q9 |
| Sinusoidal PE, relative position, RoPE | Sample A18, B10; Worksheet Q1–Q3, Q10; Mid-term Q16; Contest 2 Q1 |
| Parameter counts | Word2Vec (A5), LSTM (A11), Bahdanau (A14), FFN (A16), BERT embedding (A20), task heads (Mid-term Q13), LoRA (B13) |
| Memory counts | KV cache (A19), score matrices (B9, Mid-term Q17), 16-bit vs 4-bit weights (B13) |
| BERT MLM 15 / 80 / 10 / 10 | Worksheet Q7–Q9, Q11, Q12; Mid-term Q12 |
| Precision, recall, F1, F-β, macro/micro/weighted | Worksheet Q7–Q9, Q12; Mid-term Q25; portal quiz 01 |
| Retrieval metrics | P@k, R@k (A39); chunks and context budget (A36, B16); IVF counts (A34, B15) |
| Generation metrics | BLEU clipping (A40), ROUGE-1 (B17), perplexity (A23, worksheet MLM parts) |
| Decoding | temperature (A25, B12), top-k (A24), top-p (B12) |
| Preference learning | Bradley–Terry σ(r_c − r_r) (A30), reward loss (B14), β and KL (A31), DPO needs (A32) |
| RNN maths | linear RNN (A9, B5), BPTT and vanishing factor w^(T−1) (B5), clipping (A10, Mid-term Q21), one LSTM step (Contest 2 Q8) |
| Static vs contextual embeddings, ELMo | A8, B4; Mid-term Q3, Q8, Q9; portal quizzes 04–05 |
| A/D/E failure diagnosis, perturbations, accuracy vs recall | Mid-term Q1, Q2, Q6, Q24, Q25; portal quizzes 01, 05, 06, 08 (from worksheets L01/L02) |
| Diagnose the failing RAG stage | A37, A38, B16 |
| Transformer limits | n²d vs nd² (A17), quadratic memory (B9), TC⁰ (Contest 2 Q4), permutation equivariance (Contest 2 Q1) |

## Numerical types to drill

1. TF-IDF with log2; bigram MLE and add-one (V in the denominator).
2. Word2Vec parameters 2Vd; negative-sampling updates k + 1.
3. Analogy vector + cosine table; ‖a − b‖² = 2 − 2cos for unit vectors.
4. Linear RNN forward values; BPTT dL/dw by the recursion
   dh_t/dw = h_(t−1) + w·dh_(t−1)/dw; vanishing factor w^(T−1).
5. Clip by norm: g × threshold/‖g‖.
6. LSTM parameters 4(h·x + h·h + h); one LSTM step with σ and tanh.
7. Softmax with printed e^x → weights → context vector; masked rows (padding
   and causal); scaled dot-product from X, W_Q, W_K, W_V.
8. Luong general sᵀWh; Bahdanau parameters W₁ + W₂ + v.
9. Sinusoidal PE of a position (radians, 10000^(2i/d)).
10. FFN parameters with biases; attention score memory h·n²·bytes; local
    window n·w; KV cache 2·L·H·d_head·n·bytes.
11. BERT embedding table V × d; task heads d × classes + classes; MLM counts
    and conditional probabilities; MLM loss −ln p and perplexity 1/p.
12. Extractive QA best span (start ≤ end).
13. Temperature softmax z/T; top-k and top-p sets; perplexity e^loss.
14. LoRA ΔW scale α/r; LoRA parameters r(d + k) per matrix; 4-bit levels
    (2/15 steps); model memory 2 B or 0.5 B per parameter.
15. Bradley–Terry σ(Δr) and loss −ln σ(Δr).
16. IVF cost nlist + nprobe × N/nlist; chunks ⌈(L − overlap)/(size −
    overlap)⌉; chunks that fit ⌊(window − template − answer)/chunk⌋.
17. Precision@k, Recall@k (and MRR, nDCG from the syllabus, not yet asked).
18. BLEU modified (clipped) precision; ROUGE-1 P, R, F1.
19. Confusion-matrix P (column), R (row), F1, F-β, macro, weighted, micro.

## Implications for teaching

- Every block needs both a numerical drill and a written theory answer
  (definition, how it works, why it was needed, limitation and fix,
  comparison table). Section B rewards the comparison tables.
- Practise MCQs with her trap patterns: name the slip each distractor
  represents.
- Learner's mid-term misses (58/94) cluster on: A/D/E role of data (Q1),
  static-embedding failure points (Q3), ELMo layers (Q8), sinusoidal PE
  depends only on k (Q16), multi-head memory (Q17), softmax shift-invariance
  (Q18), RNN state bottleneck (Q20), truncated BPTT (Q22), invariance versus
  directional perturbation tests (Q24). Revisit these first in blocks 01, 02,
  03 and 05.
