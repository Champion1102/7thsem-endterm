# 12 · LLM evaluation and hallucination

> Sources: LLM Lecture Notes (file `LLM_Lecture_Notes_Fine_Tuning_RLHF_Embeddings_RAG_Evaluation.pdf`) §5.1–5.10, pp. 15–17, §6 case study p. 18, practice Part A Q9–Q10, Part B Q5 and answer key p. 21; NLP Practice Sample Paper Section A Q23, Q40–Q42 and Section B Q17–Q18; NLP Practice Worksheet Section C (Q7–Q9, NER confusion matrices and MLM perplexity); portal Quiz 01 (24 Aug, evaluation and metrics) Q1, Q2, Q7; Quiz 05 (14 Sep) Q1; Quiz 10 (5 Oct) Q3; Mid-Term (14 Oct) Q2 and Q25; Syllabus Unit 12.
> Exam weight evidence: the syllabus lists **evaluation metrics** as a source of numericals. The sample paper has four MCQs (Q23 perplexity from loss, Q40 BLEU modified unigram precision, Q41 LLM-as-judge bias, Q42 faithful vs factual) and two long questions (Section B Q17: ROUGE-1 P/R/F1, compare BLEU/ROUGE/BERTScore, human eval and LLM-as-judge; Q18: hallucination definitions, causes, a detection and mitigation pipeline). The worksheet's Section C asks per-class precision, recall, F1, macro/micro/weighted F1 and Fβ from a confusion matrix. The portal tested accuracy-vs-recall and benchmark-average traps in Quiz 01, Quiz 05 and the mid-term (6 marks for Q25). Final paper weights are unknown.

## Big picture

How do you know whether an LLM's answer is any good? For a maths question you compare with the answer key, but a generated paragraph can be right in many wordings, and a beautifully fluent paragraph can be completely false [LLM Notes p. 15 §5.1]. So LLM evaluation combines several tools: **automatic metrics** (perplexity, BLEU, ROUGE, BERTScore), **human evaluation**, **LLM-as-a-judge**, task tests and system measurements such as latency and cost. The most important failure to measure is **hallucination** — content that is invented or not supported by evidence. This block teaches what each metric captures and misses, how to compute the common ones by hand, how hallucinations arise, and how to detect and reduce them, especially in RAG systems (block 11).

> **Analogy:** Judging a cooking contest. A checklist ("used all the listed ingredients?") is like BLEU/ROUGE — quick but blind to taste. A food critic is human evaluation — slow but sensible. A robot critic trained on critics' reviews is LLM-as-a-judge — fast, but with its own tastes. And a dish that looks perfect but uses salt instead of sugar is a hallucination: fluent, confident and wrong.

> **Yaad rakho:** Fluent ≠ true. Overlap ≠ facts. Faithful = source se match; factual = duniya se match.

## Concepts

### Introduction to LLM Evaluation

**Plain meaning.** Evaluation asks whether an LLM, or an application built on it, is **accurate, useful, safe, robust and efficient** [LLM Notes p. 15 §5].

**Why it is hard** [LLM Notes p. 15 §5.1]:
- Many valid answers: two responses can say the same thing in different words.
- A **fluent** response may still contain **false claims**.
- So no single number is enough: combine automatic metrics, task-specific tests, human judgement and system-level measurements.

**Classification metrics refresher (used for detectors, NER and class-imbalanced tasks).** Many evaluation tasks are classifications — "is this answer hallucinated: yes/no?", "is this token a PER entity?". Their scores come from a **confusion matrix** (rows = actual, columns = predicted, as in the instructor's worksheet).

| | Predicted positive | Predicted negative |
|---|---|---|
| Actual positive | TP (true positive) | FN (false negative, missed) |
| Actual negative | FP (false positive, false alarm) | TN (true negative) |

    Accuracy  = (TP + TN) / all
    Precision = TP / (TP + FP)       "of what I flagged, how much was right?"
    Recall    = TP / (TP + FN)       "of what was really there, how much did I catch?"
    F1        = 2PR / (P + R)        harmonic mean; ignores TN
    Fβ        = (1 + β²)PR / (β²P + R)     β > 1 favours recall, β < 1 favours precision

**Accuracy trap (portal favourite).** 1,000 posts, 10 abusive. A model that always says "not abusive" has accuracy 990/1,000 = **99%** and recall on the abusive class **0**. Accuracy is dominated by the big class; per-class precision, recall and F1 expose the failure (Mid-Term Q25; Quiz 05 Q1: accuracy 97% but fraud recall 38% is an evaluation failure; Quiz 10 Q3: per-entity F1 for legal NER because most tokens are O).

**Averages hide weaknesses (Quiz 01 Q2).** BERT's GLUE average ≈ 80.5% hides a CoLA score of 60.5%: a headline average can conceal a weak task, just as accuracy conceals a weak class.

> **Exam tip:** Write the confusion matrix with rows = actual, columns = predicted (the instructor's layout), label TP/FP/FN/TN, then compute. Precision uses the **column** total; recall uses the **row** total.

### Evaluation Dimensions

The syllabus lists six; the lecture adds robustness and efficiency [LLM Notes p. 15 §5.2].

| Dimension | Question | Example |
|---|---|---|
| Correctness | Are claims factually right? | Correct exam date |
| Relevance | Does it answer the question? | No unrelated material |
| Completeness | Are key points included? | All requested steps covered |
| Faithfulness | Is it supported by the supplied context? | RAG answer follows the policy |
| Coherence | Is it logically organised? | No contradictions |
| Safety | Does it avoid harmful output? | No unsafe instructions |
| Robustness | Does it handle paraphrases and edge cases? | Typos do not break it |
| Efficiency | Is it fast and affordable? | Latency and tokens per request |

**Robustness and perturbation testing** (Quiz 01 Q1): change one word or phrase (add "not", swap a synonym, add a typo) and check the output changes **as expected**. A model can be perfectly consistent and still consistently wrong (Mid-Term Q2: robustness ≠ correctness; calibration and fairness are separate axes too).

### Perplexity

**Plain meaning.** How **surprised** is the language model by a piece of text? Low perplexity = the model expected these tokens (assigned them high probability). Perplexity ≈ "the number of equally likely choices the model is torn between at each step".

**Formula** [LLM Notes p. 15 §5.3]:

    PPL = exp( −(1/N) Σᵢ log P(xᵢ | x<ᵢ) ) = exp(average cross-entropy in nats)
    (with log base 2: PPL = 2^(average bits per token))

**Instructor's numericals.** Average cross-entropy 1.2 nats ⇒ PPL = e^1.2 ≈ **3.32** [LLM Notes p. 21]. Sample paper Section A Q23: 0.693 nats ⇒ e^0.693 ≈ **2** (because ln 2 = 0.693).

**From token probabilities (new example).** A 4-token sentence gets P = 0.5, 0.25, 0.5, 0.125.
- −ln P: 0.693, 1.386, 0.693, 2.079; average = 4.852/4 = **1.213** nats.
- PPL = e^1.213 = **3.36** (equivalently (0.5 × 0.25 × 0.5 × 0.125)^(−1/4) = 2^1.75 = 3.36).

**Sanity anchors.** A model that is always certain and right: PPL = 1. A model that guesses uniformly over V words: PPL = V.

**Limits** [LLM Notes p. 15]: lower perplexity means the evaluated text got higher probability, but it does **not directly measure helpfulness, factuality or safety**. Comparisons need the **same tokenizer, dataset and conditions** (a model with a different vocabulary splits text into different tokens, so per-token perplexities are not comparable).

> **Exam tip:** "Why is perplexity insufficient to evaluate an assistant?" [LLM Notes p. 17]. It measures how well the model predicts text, not whether an answer is true, helpful, safe or follows instructions; a fluent false answer can have low perplexity.

### BLEU Score

**Plain meaning.** BLEU (from machine translation) asks: **what fraction of the candidate's word sequences (n-grams) also appear in the reference?** It is a **precision** measure, with two fixes: **clipping** (a word counts only as many times as it appears in the reference) and a **brevity penalty** (very short outputs are punished) [LLM Notes p. 15 §5.3].

**Formulas.**

    modified n-gram precision pₙ = Σ min(count in candidate, max count in any reference) / (total n-grams in candidate)
    BP = 1                     if c > r
       = exp(1 − r/c)          if c ≤ r        (c = candidate length, r = reference length)
    BLEU-N = BP × exp( (1/N) Σ log pₙ )  = BP × (p₁ p₂ … pɴ)^(1/N)

**Clipping (Sample Paper Section A Q40).** Candidate "the the the cat", reference "the cat sat". Candidate unigrams: the ×3, cat ×1 (4 in total). "the" appears once in the reference ⇒ clipped to 1; "cat" ⇒ 1. p₁ = (1 + 1)/4 = **0.5**. Without clipping, "the the the the" would score a perfect 1.

**Why BP is needed.** Precision alone rewards saying very little: candidate "the cat sat" vs the 6-word reference "the cat sat on the mat" has p₁ = p₂ = 1, but BP = exp(1 − 6/3) = e^(−1) = **0.368**, so BLEU-2 = 0.368.

**Limits.** Paraphrase-sensitive: a correct answer in different words scores low [LLM Notes p. 15]. Order only matters within n-grams ("on the mat the cat sat" still gets BLEU-2 0.894 against "the cat sat on the mat"). BLEU-4 is 0 if any p₄ is 0 on a short sentence, so real tools smooth or use corpus-level counts.

### ROUGE Score

**Plain meaning.** ROUGE (from summarisation) asks: **how much of the reference did the candidate cover?** — recall-oriented, though we usually report precision, recall and F1 [LLM Notes p. 15 §5.3].

- **ROUGE-N**: n-gram overlap (ROUGE-1 unigrams, ROUGE-2 bigrams).
- **ROUGE-L**: based on the **longest common subsequence (LCS)** — the longest run of words appearing in both in the same order, not necessarily adjacent.

**Formulas.**

    ROUGE-N recall    = overlapping n-grams / n-grams in reference
    ROUGE-N precision = overlapping n-grams / n-grams in candidate
    ROUGE-L recall    = LCS / reference length;   precision = LCS / candidate length
    F1 = 2PR / (P + R)

(Overlap counts are clipped exactly like BLEU.)

**Limit.** "Surface overlap does not prove factual correctness" [LLM Notes p. 15]: "the students failed the exam" vs reference "the students passed the exam" gets ROUGE-1 = 0.8 although it says the opposite.

**BLEU vs ROUGE in one line.** BLEU = precision of the candidate's n-grams + brevity penalty (translation). ROUGE = recall of the reference's n-grams (summaries), reported with P and F1; ROUGE-L uses LCS.

### BERTScore

**Plain meaning.** Instead of matching exact words, match **meanings**: embed every token of candidate and reference with a contextual model (BERT), and match each token to its **most similar** token on the other side by cosine similarity [LLM Notes p. 15 §5.3].

**How it is computed (idea).**

    precision = average over candidate tokens of (max cosine with any reference token)
    recall    = average over reference tokens of (max cosine with any candidate token)
    F_BERT    = 2PR / (P + R)

Toy example (new): candidate has 3 tokens, reference 2; cosine matrix (rows = candidate, columns = reference): [0.9, 0.1], [0.2, 0.8], [0.4, 0.3]. Precision = (0.9 + 0.8 + 0.4)/3 = **0.70**; recall = (0.9 + 0.8)/2 = **0.85**; F = 2(0.70)(0.85)/1.55 = **0.768**.

**Strength and limit.** Recognises paraphrases ("car" ≈ "automobile") better than n-gram matching, but **can still score a semantically similar yet factually wrong answer highly** ("The meeting is on Monday" vs "The meeting is on Tuesday") [LLM Notes p. 15].

**Metric comparison** [LLM Notes p. 15]:

| Metric | Captures | Limitation | Typical use |
|---|---|---|---|
| Perplexity | Token prediction fit | Not direct usefulness or truth | Language-model quality |
| BLEU | N-gram precision + brevity penalty | Paraphrase-sensitive | Machine translation |
| ROUGE | N-gram / sequence overlap (recall) | Does not prove facts | Summarisation |
| BERTScore | Contextual semantic similarity | Can miss subtle factual errors | Paraphrase-tolerant comparison |

### Human Evaluation

**Plain meaning.** People read the outputs and judge helpfulness, tone, completeness and evidence support. It is the reference standard but slow, costly and subjective [LLM Notes p. 16 §5.4].

**Good practice**: clear **rubrics**, representative samples, **independent** raters and **adjudication** of disagreements.

**Formats** [LLM Notes p. 16]:
- **Pairwise preference**: which of two answers is better under a stated criterion.
- **Likert ratings**: score correctness, helpfulness or clarity on a scale (e.g. 1–5).
- **Expert review**: domain experts for high-stakes or specialist tasks (medical, legal).
- **Blind evaluation**: hide model identity and randomise response order to reduce bias.

**Weakness (Section B Q17(c))**: expensive, slow, raters disagree and tire, hard to scale; raters can also prefer fluent or long answers.

### LLM-as-a-Judge

**Plain meaning.** Use a strong LLM, given a rubric, to score or compare other models' answers [LLM Notes p. 16 §5.5].

**Pros.** Scales cheaply; can handle open-ended answers; no reference answer strictly required.

**Biases to name** [LLM Notes p. 16]:
- **Position bias**: prefers the answer shown first (or second). Test: swap the order; a fair judge gives the same verdict.
- **Verbosity bias**: prefers longer answers.
- **Style bias**: prefers confident, well-formatted text over correct plain text.
- **Self-preference bias**: prefers outputs from its own model family.
- **Lack of domain expertise**: may miss subtle errors in specialist content.

**Good practice**: **calibrate against human labels** and audit disagreements; randomise and swap order; for factual or RAG evaluation, **require evidence-based justifications rather than confidence alone** [LLM Notes p. 16].

> **Exam tip:** Sample paper Section A Q41: the correct statement is "it can show biases, such as favouring longer answers, so it should be validated against human judgements". The wrong options claim it is perfectly objective, cannot evaluate open-ended answers, or always needs a reference answer.

### Hallucination in LLMs

**Plain meaning.** The model states something that is **made up, unsupported or contradicts reliable evidence**, usually fluently and confidently.

**Exam definition** [LLM Notes p. 16 §5.6]: a hallucination is generated content that is **unsupported, fabricated or inconsistent with reliable evidence**. In closed-book QA an invented date is a **factual error**; in RAG, a claim not supported by the supplied sources is called **unfaithful** or **ungrounded**.

**Intrinsic vs extrinsic (Sample Paper Section B Q18(a); standard terms beyond the notes).**
- **Intrinsic hallucination**: the output **contradicts** the source. Source: "The trial had 120 patients"; summary: "The trial had 200 patients".
- **Extrinsic hallucination**: the output **adds** information that **cannot be verified** from the source (may or may not be true). Summary adds "The trial was funded by the WHO", which the source never mentions.

### Types and Causes of Hallucination

**Types** [LLM Notes p. 16 §5.6]:

| Type | Description | Example |
|---|---|---|
| Factual fabrication | Invented fact or entity | Inventing a paper title or date |
| Unsupported claim | Not established by supplied context | Adding an exception absent from the policy |
| Citation hallucination | Source does not support the claim | Citing a page where the rule is absent |
| Reasoning error | Invalid inference | Concluding causation from correlation |
| Overconfident uncertainty | Guess presented as certain | Guessing a current price |

**Causes** [LLM Notes p. 16 §5.7]:
- **Next-token objective**: the model predicts likely continuations; likely ≠ true.
- **Knowledge gaps**: the information is absent or inaccessible.
- **Ambiguous prompts**: the model picks an interpretation without enough evidence.
- **Distribution shift**: the request differs from learned patterns.
- **Retrieval failure**: RAG supplies irrelevant, incomplete or stale context.
- **Pressure to answer**: the setup rewards completion instead of justified abstention.

> **Analogy:** A student who must write something for every question to get marks. When they don't know, they write a confident, well-phrased guess. The exam (training) rewarded fluent writing, not honest "I don't know".

### Factuality vs Faithfulness

**Plain meaning.**
- **Factuality (correctness)**: is the claim **true in the real world**?
- **Faithfulness (groundedness)**: is the claim **supported by the supplied source/context**?

They are independent:

| Case | Faithful? | Factual? | Example |
|---|---|---|---|
| Source right, answer follows it | Yes | Yes | Source "Eiffel Tower is in Paris"; answer "Paris" |
| Source wrong, answer follows it | **Yes** | **No** | Source "Eiffel Tower is in Rome"; answer "Rome" (Sample Paper Section A Q42) |
| Answer true but not in the source | **No** | **Yes** | Source silent on location; answer "Paris" from memory |
| Answer neither | No | No | Source "Paris"; answer "Berlin" |

> **Exam tip:** Sample paper Section A Q42 answer: "faithful to the source but not factual". The fix for that case is in the **data** (correct the source), not the generator.

### Hallucination Detection and Measurement

**Method** [LLM Notes p. 16 §5.8]: build a test set of questions, trusted evidence and expected answers. **Break each response into atomic factual claims** and check each claim against the evidence. Human review is often needed for high-stakes use.

    Claim support rate     = supported factual claims / all factual claims
    Unsupported-claim rate = unsupported factual claims / all factual claims

These are only as reliable as the claim extraction and evidence labels; also measure correctness, **citation support** and **appropriate abstention**.

**Instructor's example** [LLM Notes p. 16]. Retrieved policy: "Final project evaluation attendance is mandatory. Rescheduling requires written approval from the course coordinator." Answer: "Attendance is mandatory, but students on internships are automatically exempt." Claim 1 supported; claim 2 (internship exemption) **not** supported ⇒ support rate 1/2 = 0.5. Better answer: state the rule and say the policy does not specify an automatic internship exemption.

**Other detection ideas (beyond the notes).** NLI/entailment check (does the context entail each claim?); self-consistency (sample several answers — facts that change between samples are suspect); citation verification (does the cited passage contain the claim?); an LLM judge that must quote supporting evidence. A hallucination detector is a classifier, so report its precision, recall and F1.

### Hallucination Mitigation Techniques

From the lecture [LLM Notes p. 17 §5.9]:
- Use **RAG** with trusted, current sources for changing or organisation-specific knowledge.
- **Require citations** and verify that sources support the claims attached to them.
- **Allow "I don't have enough information"**; **abstain** when retrieval evidence is weak.
- Use **tools or deterministic code** for calculations and database lookups.
- **Test** adversarial, ambiguous, out-of-scope and time-sensitive questions.
- **Human review and escalation** for high-stakes decisions.

Also commonly used: lower temperature / more conservative decoding for factual tasks; claim-level verification after generation; preference tuning that rewards honest abstention.

**Important** [LLM Notes p. 17]: RAG, fine-tuning and prompt engineering can reduce some hallucinations, but **none guarantees** a model will never hallucinate.

### Evaluation of RAG-based LLM Applications

Evaluate retrieval and generation separately (block 11), then the **whole application** against behaviour tests [LLM Notes p. 17 §5.10]:

| Test case | Expected behaviour |
|---|---|
| Evidence present | Retrieve and answer with supported citations |
| Evidence absent | Abstain or state the limitation |
| Conflicting sources | Surface the conflict; identify dates / authority |
| Ambiguous question | Ask for clarification or state the assumption |
| Prompt injection in a document | Treat retrieved text as data, not a higher-priority instruction |
| User lacks permission | Do not retrieve or reveal restricted content |

Metrics to list: Recall@k / MRR / nDCG (retrieval); faithfulness, answer relevance, context relevance, citation precision, correctness (generation); abstention rate on unanswerable questions; latency, cost, user feedback (system).

> **Exam tip:** "How would you evaluate a RAG system when evidence is absent?" [LLM Notes p. 17]. Include unanswerable questions in the test set and measure whether the system **abstains or states the limitation** instead of inventing an answer (abstention rate, unsupported-claim rate).

## Worked examples

### Example 1 — perplexity [LLM Notes p. 21 Part B Q5; Sample Paper Section A Q23]

| Given | Working | PPL |
|---|---|---|
| Average loss 1.2 nats | e^1.2 | **3.32** |
| Average loss 0.693 nats | e^0.693 = e^(ln 2) | **2** |
| Token probabilities 0.5, 0.25, 0.5, 0.125 | average −ln P = (0.693 + 1.386 + 0.693 + 2.079)/4 = 1.213; e^1.213 | **3.36** |

Interpretation line: "PPL 2 means the model is, on average, as uncertain as choosing between 2 equally likely tokens."

### Example 2 — BLEU-2 with clipping and brevity penalty (new example, Sample Paper Section A Q40 style)

Reference: "the cat sat on the mat" (r = 6). Candidate: "the cat is on the mat" (c = 6).

| n | Candidate n-grams | Matches (clipped) | pₙ |
|---|---|---|---|
| 1 | the, cat, is, on, the, mat | the ×2 (ref has 2), cat, on, mat = 5 | 5/6 = 0.833 |
| 2 | the cat, cat is, is on, on the, the mat | the cat, on the, the mat = 3 | 3/5 = 0.600 |

BP: c = r = 6, so c is not greater than r ⇒ BP = exp(1 − 6/6) = 1.
BLEU-2 = 1 × √(0.833 × 0.600) = √0.5 = **0.707**.
(BLEU-4: p₃ = 1/4, p₄ = 0/3 ⇒ BLEU-4 = 0 without smoothing — one reason short-sentence BLEU is unreliable.)

Short candidate "the cat sat": p₁ = 3/3, p₂ = 2/2, BP = exp(1 − 6/3) = 0.368 ⇒ BLEU-2 = **0.368**.

### Example 3 — ROUGE-1, ROUGE-2, ROUGE-L [Sample Paper Section B Q17(a), extended]

Candidate: "the cat is on the mat today" (7 words). Reference: "the cat sat on the mat" (6 words).

**ROUGE-1.** Overlap (clipped): the ×2, cat, on, mat = **5**.
- P = 5/7 = **0.714**; R = 5/6 = **0.833**; F1 = 2(0.714)(0.833)/(0.714 + 0.833) = **0.769**.

**ROUGE-2.** Candidate bigrams (6): the cat, cat is, is on, on the, the mat, mat today. Reference bigrams (5): the cat, cat sat, sat on, on the, the mat. Overlap = 3.
- P = 3/6 = **0.500**; R = 3/5 = **0.600**; F1 = **0.545**.

**ROUGE-L.** LCS = "the cat on the mat" = 5 words.
- P = 5/7 = 0.714; R = 5/6 = 0.833; F = **0.769** (same as ROUGE-1 here, because the shared words are already in order).

**Where ROUGE-L differs (classic example).** Reference "police killed the gunman". Candidate A "police kill the gunman": LCS = police, the, gunman = 3 ⇒ ROUGE-L = 0.75. Candidate B "the gunman kill police": ROUGE-1 is also 0.75 (same 3 words), but LCS = "the gunman" = 2 ⇒ ROUGE-L = **0.50**. ROUGE-L notices that B scrambled the order (and the meaning).

### Example 4 — confusion matrix for a hallucination detector (new example)

200 answers; 50 really hallucinated. The detector flags 45, of which 30 are really hallucinated.

| | Flagged | Not flagged |
|---|---|---|
| Hallucinated (50) | TP = 30 | FN = 20 |
| Fine (150) | FP = 15 | TN = 135 |

Precision = 30/45 = **0.667**; Recall = 30/50 = **0.600**; F1 = 2(0.667)(0.6)/1.267 = **0.632**; Accuracy = 165/200 = **0.825**. For a medical chatbot, missing hallucinations (FN) is worse, so prefer recall (F2).

### Example 5 — per-class and averaged F1 [Worksheet Q7 Part A]

Rows = actual, columns = predicted.

| Actual \ Predicted | PER | ORG | LOC | Row total |
|---|---|---|---|---|
| PER | 86 | 6 | 8 | 100 |
| ORG | 10 | 64 | 16 | 90 |
| LOC | 7 | 13 | 40 | 60 |
| Column total | 103 | 83 | 64 | 250 |

| Class | Precision = TP/column | Recall = TP/row | F1 |
|---|---|---|---|
| PER | 86/103 = 0.835 | 86/100 = 0.860 | 0.847 |
| ORG | 64/83 = 0.771 | 64/90 = 0.711 | 0.740 |
| LOC | 40/64 = 0.625 | 40/60 = 0.667 | 0.645 |

- Macro-P = 0.744; macro-R = 0.746; **macro-F1** = (0.847 + 0.740 + 0.645)/3 = **0.744**.
- **Weighted-F1** = (100·0.847 + 90·0.740 + 60·0.645)/250 = **0.760**.
- **Micro-F1** = all correct / all = (86 + 64 + 40)/250 = **0.760** (for single-label multi-class, micro-F1 = accuracy).
- F1 from macro-P and macro-R = 2(0.744)(0.746)/(1.490) = 0.745 ≠ 0.744, because the harmonic mean of averages is not the average of harmonic means.
- **F2 for LOC** = 5(0.625)(0.667)/(4·0.625 + 0.667) = **0.658**; F2 weights **recall** more.

### Example 6 — the four-quadrant answer [Sample Paper Section A Q42 and Section B Q18(a)]

Source: "The Eiffel Tower is in Rome." Answer: "It is in Rome." ⇒ **faithful** (matches the source) but **not factual** (false in the world). Intrinsic vs extrinsic: if the source said Paris and the answer said Rome ⇒ intrinsic (contradicts the source); if the answer added "it was built in 1889" with no support in the source ⇒ extrinsic (unverifiable from the source, though true).

## How it is asked

- **MCQ numericals** (Sample Paper Section A): Q23 perplexity from a loss (e^0.693 ≈ 2); Q40 BLEU modified unigram precision with clipping (0.5). The lecture's Part B Q5 is perplexity e^1.2 ≈ 3.32.
- **MCQ concepts**: Q41 LLM-as-judge bias and validation; Q42 faithful vs factual. Portal: Quiz 01 Q1 perturbation testing, Q2 GLUE average hides CoLA, Q7 sarcastic sentences expose pattern-matching; Quiz 05 Q1 accuracy 97% / recall 38% = evaluation failure; Quiz 10 Q3 per-entity F1; Mid-Term Q2 accuracy, robustness, calibration and fairness are separate; Mid-Term Q25 (6 marks, assertion–reason) high accuracy does not guarantee rare-class recall.
- **Long question, metrics** (Section B Q17): (a) ROUGE-1 precision, recall and F1 on a given pair; (b) compare BLEU, ROUGE and BERTScore and when each is appropriate; (c) why human evaluation and LLM-as-judge are still needed, with one weakness each.
- **Long question, hallucination** (Section B Q18, hospital chatbot): (a) define hallucination; intrinsic vs extrinsic; factuality vs faithfulness, with an example of each; (b) three causes; (c) a detection and reduction pipeline (retrieval, prompting, decoding, verification, human review) and how to measure success.
- **Worksheet Section C**: per-class P, R, F1, macro/weighted/micro F1, Fβ from a 3×3 confusion matrix, and MLM perplexity = exp(−ln p(correct)).
- **Short theory** (Part A Q9–Q10, checkpoints p. 17): why BLEU/ROUGE are insufficient; four causes and four mitigations; why perplexity is insufficient; factual vs faithful; an example of citation hallucination; why a fluent answer can be false.

## Exam recipe

**A. Perplexity**
1. If given loss L (nats): PPL = e^L. If bits: 2^L.
2. If given token probabilities: average −ln P, then exponentiate.
3. One interpretation line + "lower is better; not a measure of truth".

**B. BLEU**
1. List candidate n-grams for each n.
2. Clip each count to its count in the reference; pₙ = clipped matches / candidate n-grams.
3. BP = 1 if c > r else exp(1 − r/c).
4. BLEU = BP × geometric mean of p₁ … pɴ.

**C. ROUGE-N / ROUGE-L**
1. Count clipped overlapping n-grams (or the LCS length).
2. R = overlap / reference count; P = overlap / candidate count.
3. F1 = 2PR/(P + R). Label all three.

**D. Confusion-matrix metrics**
1. Draw rows = actual, columns = predicted; add row and column totals.
2. P = diagonal/column; R = diagonal/row; F1 per class.
3. Macro = plain mean; weighted = mean weighted by row totals (support); micro = total diagonal/total.

**E. Hallucination answer (Q18 layout)**
1. Definition + intrinsic/extrinsic + factuality/faithfulness, each with an example.
2. Three causes (next-token objective, knowledge gaps, retrieval failure / pressure to answer).
3. Pipeline: RAG on trusted sources → grounded prompt with citations and permission to abstain → conservative decoding → claim-level verification (NLI/citation check) → human review for high-risk → monitoring.
4. Measure: claim support rate, unsupported-claim rate, citation precision, abstention on unanswerable questions, correctness vs expert answers, detector precision/recall.

## Traps

- **Treating low perplexity as "truthful".** It only measures prediction fit. Fix: add "does not measure factuality, helpfulness or safety".
- **Comparing perplexity across tokenizers.** Different tokens per text ⇒ not comparable.
- **Forgetting BLEU clipping.** "the the the cat" is 2/4, not 4/4.
- **Writing BP = exp(1 − c/r).** It is exp(1 − r/c), applied only when c ≤ r.
- **Swapping ROUGE precision and recall.** Recall divides by the **reference** length; precision by the candidate length.
- **Treating ROUGE-L as contiguous.** LCS words must be in order but need not be adjacent.
- **Saying BERTScore checks facts.** It checks semantic similarity; "Monday" and "Tuesday" are similar.
- **Saying an LLM judge is objective.** Name position, verbosity, style and self-preference bias; validate against humans.
- **Mixing up faithful and factual.** Faithful = supported by the given source; factual = true in the world.
- **Reporting accuracy alone on imbalanced data.** Always give per-class P/R/F1 (portal Quiz 05 Q1, Mid-Term Q25).
- **Using the row total for precision.** Precision uses the column (predicted) total; recall uses the row (actual) total.
- **Claiming RAG eliminates hallucination.** It reduces some; nothing guarantees zero [LLM Notes p. 17].

## Practice

**Q1.** (new example) A model assigns probabilities 0.8, 0.6, 0.9 and 0.5 to the four tokens of a test sentence. Compute the average cross-entropy (nats) and the perplexity.

<details><summary>Answer</summary>

−ln P: 0.223, 0.511, 0.105, 0.693; average = 1.532/4 = **0.383** nats. PPL = e^0.383 = **1.47**.

</details>

**Q2.** (new example) Reference "the cat sat on the mat"; candidate "the cat on the mat". Compute p₁, p₂, BP and BLEU-2.

<details><summary>Answer</summary>

Unigrams: the ×2, cat, on, mat all match ⇒ p₁ = 5/5 = **1.0**. Bigrams: the cat ✓, cat on ✗, on the ✓, the mat ✓ ⇒ p₂ = 3/4 = **0.75**. c = 5 ≤ r = 6 ⇒ BP = exp(1 − 6/5) = e^(−0.2) = **0.819**. BLEU-2 = 0.819 × √(1 × 0.75) = 0.819 × 0.866 = **0.709**.

</details>

**Q3.** (new example) Reference "the students passed the exam"; candidate "the students failed the exam". Compute ROUGE-1 and ROUGE-2 F1 and comment.

<details><summary>Answer</summary>

ROUGE-1: overlap the ×2, students, exam = 4 of 5 each way ⇒ P = R = F1 = **0.8**. ROUGE-2: overlap "the students", "the exam" = 2 of 4 ⇒ P = R = F1 = **0.5**. A high overlap score for a candidate that states the opposite fact: surface overlap does not prove correctness.

</details>

**Q4.** (Worksheet Q8 Part A) Confusion matrix (rows actual, columns predicted; order PER, ORG, LOC): PER 52, 9, 4; ORG 11, 71, 8; LOC 6, 14, 25. Compute per-class P, R, F1, macro-F1 and micro-F1.

<details><summary>Answer</summary>

Column totals 69, 94, 37; row totals 65, 90, 45; total 200.
PER: P = 52/69 = 0.754, R = 52/65 = 0.800, F1 = 0.776. ORG: P = 71/94 = 0.755, R = 71/90 = 0.789, F1 = 0.772. LOC: P = 25/37 = 0.676, R = 25/45 = 0.556, F1 = 0.610.
Macro-F1 = (0.776 + 0.772 + 0.610)/3 = **0.719**. Micro-F1 = 148/200 = **0.740**. (Weighted-F1 = 0.737.)

</details>

**Q5.** (new example) BERTScore cosine matrix, rows = 2 candidate tokens, columns = 3 reference tokens: [0.95, 0.2, 0.1], [0.3, 0.4, 0.85]. Compute precision, recall and F.

<details><summary>Answer</summary>

Precision = row maxima (0.95 + 0.85)/2 = **0.90**. Recall = column maxima (0.95 + 0.4 + 0.85)/3 = **0.733**. F = 2(0.9)(0.733)/1.633 = **0.808**. Recall is lower because one reference token has no good match in the shorter candidate.

</details>

**Q6.** (adapted from Sample Paper Section B Q18) A hospital chatbot says: "Paracetamol's maximum adult dose is 8 g per day, according to the hospital formulary page 12." Page 12 says 4 g. Name the hallucination types involved and give a detection step and a mitigation step.

<details><summary>Answer</summary>

Intrinsic hallucination (contradicts the source), not factual and not faithful, plus a citation hallucination (the cited page does not support the claim). Detection: break the answer into claims and check each against the cited passage (NLI or claim verification; citation check). Mitigation: grounded prompt with mandatory citations and verification before display, deterministic lookup of dose tables, abstain and escalate to a pharmacist/human for high-risk dosing questions.

</details>

## One-day revision

**Why hard.** Many valid wordings; fluent ≠ true; combine automatic metrics, task tests, human judgement and system measures [LLM Notes p. 15].

**Dimensions.** Correctness, relevance, completeness, faithfulness, coherence, safety (+ robustness, efficiency). Robustness = stable under perturbations (Quiz 01 Q1), not the same as correctness; calibration and fairness are separate axes (Mid-Term Q2).

**Classification metrics.** Rows actual, columns predicted. P = TP/(TP+FP) (column), R = TP/(TP+FN) (row), F1 = 2PR/(P+R), Fβ = (1+β²)PR/(β²P+R) (β > 1 ⇒ recall). Macro = mean of classes; weighted by support; micro = total diagonal/total (= accuracy for single-label). Accuracy misleads on imbalance: always-negative on 10/1,000 ⇒ 99% accuracy, 0 recall.

**Perplexity.** exp(average NLL in nats); loss 1.2 ⇒ 3.32; 0.693 ⇒ 2; P = 0.5, 0.25, 0.5, 0.125 ⇒ 3.36. Lower = better fit; not truth/helpfulness/safety; needs the same tokenizer and data.

**BLEU.** Clipped n-gram precision + BP = exp(1 − r/c) if c ≤ r; BLEU = BP·(Πpₙ)^(1/N). "the the the cat" vs "the cat sat" ⇒ p₁ = 0.5. "the cat is on the mat" vs "the cat sat on the mat" ⇒ BLEU-2 = 0.707. Paraphrase-sensitive.

**ROUGE.** Recall-oriented overlap; ROUGE-N n-grams, ROUGE-L LCS. "the cat is on the mat today" vs "the cat sat on the mat": R-1 P 0.714, R 0.833, F 0.769; R-2 0.5/0.6/0.545; R-L 0.769. Overlap ≠ facts.

**BERTScore.** Contextual token embeddings, greedy max-cosine matching; P over candidate tokens, R over reference tokens. Paraphrase-aware; still fooled by similar-but-wrong.

**Human eval.** Rubrics, independent raters, adjudication; pairwise, Likert, expert, blind. Slow and costly.

**LLM-as-judge.** Scalable; biases: position, verbosity, style, self-preference, lacks expertise. Calibrate with humans, swap order, require evidence.

**Hallucination.** Unsupported, fabricated or inconsistent content. Intrinsic = contradicts the source; extrinsic = unverifiable addition. Types: factual fabrication, unsupported claim, citation hallucination, reasoning error, overconfident uncertainty. Causes: next-token objective, knowledge gaps, ambiguous prompts, distribution shift, retrieval failure, pressure to answer.

**Factuality vs faithfulness.** True in the world vs supported by the source. Wrong source repeated ⇒ faithful, not factual (Sample Q42).

**Detection.** Atomic claims checked against evidence; claim support rate = supported/all; unsupported-claim rate; citation support; abstention. Policy example: "mandatory" ✓, "internship exempt" ✗.

**Mitigation.** RAG with trusted current sources, citations + verification, allow abstention, tools for calculations, adversarial testing, human review; none guarantees zero.

**RAG app tests.** Evidence present → cite; absent → abstain; conflicting → surface; ambiguous → clarify; injection → treat as data; no permission → don't reveal.

- **Exam:** For ROUGE/BLEU write the n-gram lists, the clipped matches, then P, R, F (or BP and the geometric mean).
- **Trap:** Precision uses the column total; recall uses the row total.

## Two-hour revision

- PPL = e^(avg loss): 1.2 ⇒ 3.32, 0.693 ⇒ 2. Not a truth metric.
- BLEU = BP × geometric mean of clipped pₙ; BP = exp(1 − r/c) when c ≤ r. "the the the cat" ⇒ 0.5.
- ROUGE-N recall = overlap/reference n-grams; ROUGE-L = LCS. Sample B17: R-1 P 5/7, R 5/6, F 0.769.
- BERTScore = embedding similarity (max-cosine matching); paraphrase-aware, fact-blind.
- Human eval (rubric, blind, pairwise/Likert/expert) vs LLM-as-judge (position, verbosity, self-preference bias; validate with humans).
- Hallucination types (fabrication, unsupported, citation, reasoning, overconfident) and causes (next-token objective, gaps, ambiguity, shift, retrieval failure, pressure to answer).
- Faithful = supported by source; factual = true. Intrinsic contradicts the source; extrinsic adds unverifiable content.
- Measure claim support rate; mitigate with RAG, citations, abstention, tools, testing, human review.
- **Exam:** P = TP/column, R = TP/row, F1 = 2PR/(P+R); macro, weighted, micro averages.
- **Trap:** High accuracy on imbalanced data can hide zero recall on the rare class.

## Thirty-minute revision

- Perplexity = e^(average cross-entropy); 0.693 ⇒ 2; 1.2 ⇒ 3.32; lower is better.
- BLEU = clipped n-gram precision × brevity penalty; "the the the cat" vs "the cat sat" ⇒ 0.5.
- ROUGE = overlap recall vs reference; ROUGE-L uses the longest common subsequence.
- BERTScore = contextual-embedding similarity; can still miss factual errors.
- LLM judge biases: position, verbosity, style, self-preference; validate against humans.
- Faithful = supported by the source; factual = true. Wrong source repeated ⇒ faithful, not factual.
- Claim support rate = supported claims / all claims.
- Write P = TP/(TP+FP), R = TP/(TP+FN), F1 = 2PR/(P+R) with the confusion matrix drawn.
- Trap: accuracy alone hides rare-class failures; overlap metrics do not prove facts.
