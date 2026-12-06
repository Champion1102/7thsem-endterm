# NLP subject build: shared brief

The exam is NLP (CSA01C4302), **pen and paper, 2026-12-10, 10:00–13:00**, the
day after Compiler Design. The learner starts near zero. They want to pass
safely first, then score more.

## Sources (private; never deploy `sources/`)

- `sources/nlp/raw/`: the instructor's PDFs.
  - `Syllabus.pdf`: 12 units, plus "Preparation Guidelines".
  - Lecture PDFs: WordEmbeddings, Glove and ELMO, L1–L3 worksheets, Sequence
    Models, LSTM, Attention Mechanism, Transformers Phase 1 and 2, Limitations
    of Transformer, BERT, GPT, and LLM_Lecture_Notes (fine-tuning, RLHF,
    embeddings, RAG, evaluation).
  - `NLP_Practice_Sample_Paper (1).pdf` and `NLP_Practice_Worksheet (2).pdf`:
    **the best evidence of the exam format.**
  - `nlp-lstm-simulator.html`.
  - Read the PDFs with `pdftotext -layout`, and render a page to PNG
    (`pdftoppm -r 80 -f N -l N`) when it is a figure.
- `sources/nlp/portal/`: the portal's quizzes 01–10, Contest 2 and the
  mid-term (82 questions with the instructor's explanations). See its README.
- `subjects/nlp/videos.json` (being written): the curated YouTube videos per
  block, with "gaps".

## The instructor's guidance (Syllabus.pdf)

Numericals may come from:
- Attention;
- Transformers;
- word embeddings;
- similarity measures;
- evaluation metrics.

Students should compare architectures, and explain limitations and how they
are addressed. Pay special attention to the maths of Word2Vec, Attention, the
Transformer, LoRA, DPO, cosine similarity and RAG evaluation.

**Learner rule:** teach the exam THEORY as well as numericals: definitions,
how each architecture works, why it was needed, limitations and fixes, and
comparisons. Each needs a written answer a marker accepts.

## Blocks: ids, slugs and syllabus units

| Block | Slug | Unit |
|---|---|---|
| 01 | preprocessing | Unit 1 NLP fundamentals and text preprocessing |
| 02 | word-embeddings | Unit 2 word embeddings and representation learning |
| 03 | rnn-lstm | Unit 3 RNN and sequence modelling |
| 04 | attention | Unit 4 attention mechanism |
| 05 | transformer | Unit 5 Transformer architecture (parts A, B, C) |
| 06 | bert | Unit 6 BERT |
| 07 | gpt | Unit 7 GPT |
| 08 | finetuning | Unit 8 GPT fine-tuning: SFT, LoRA, QLoRA |
| 09 | alignment | Unit 9 LLM alignment: RLHF and DPO |
| 10 | semantic-search | Unit 10 embeddings and semantic search |
| 11 | rag | Unit 11 RAG |
| 12 | llm-evaluation | Unit 12 LLM evaluation and hallucination |

Use the syllabus line wording as topic names. The syllabus PDF repeats some
lines by mistake: Unit 5 part C repeats part B, and Unit 10 repeats Unit 9's
PPO/KL/DPO lines. Ignore the duplicates. Unit 1 also includes the
instructor's L1/L2 worksheet themes (three paradigms that failed, measuring
understanding: GLUE, perturbations, negation, sarcasm, coreference). These
come up in the quizzes, so cover them in block 01 or 02 as the worksheets
place them.

## Formats

Follow `subjects/AUTHORING.md` exactly, including the 2026-12-07 formatting
rules. Use quiz id prefix `nlp-NN-..`. Notes go in
`subjects/nlp/notes/NN-slug.md`. Quizzes go in `subjects/nlp/quiz/NN-slug.js`,
12–18 questions each, including adapted portal questions (source
`Quiz 03 (31 Aug) Q2` and so on) and sample-paper-style numericals.

Recompute every numerical with a throwaway Python or Node script in your
scratchpad: TF-IDF, n-gram probabilities, parameter counts, attention and
softmax, cosine, LoRA parameters, BLEU/ROUGE, P@k/MRR/nDCG, perplexity, and so
on. Notation is plain Unicode, with no LaTeX.
