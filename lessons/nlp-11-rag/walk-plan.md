# NLP block 11 walkthrough v2: plan (RAG)

Phase A of `research/walkthrough-v2/block-brief.md`, adapted by
`research/nlp/walk-brief.md`. Written before any JSON. `build_walk.mjs`
generates `walk.json`; `verify_walk.mjs` validates it against
`web/lib/walk/schema.ts`, recomputes every number and lints the text.
There is no `lesson.js` and no film, so scenes carry no `legacyStep`.
The notes `subjects/nlp/notes/11-rag.md` are the content checklist; every
number below is the notes' number.

## 1. What the exam asks

| Source (file, page) | Question, quoted or summarised | Marks | Working expected |
|---|---|---|---|
| `sources/nlp/raw/Syllabus.pdf`, preparation guidelines | Numericals may come from "evaluation metrics"; "pay special attention to … RAG evaluation" | — | P@k, R@k, MRR, nDCG computed on a ranked list, cell by cell. |
| `NLP_Practice_Sample_Paper (1).pdf` Section A Q36 | "4,096-token context window … template and question use 300 tokens, 500 tokens are reserved for the answer, and each retrieved chunk has 350 tokens. The maximum number of chunks that fit is" (A 8, B 9, C 10, D 11) | MCQ | ⌊(4,096 − 300 − 500)/350⌋ = ⌊9.42⌋ = 9. |
| same, Q37 | "The retrieved chunks contain the correct passage, but the generated answer contradicts it. Which stage should be fixed first?" | MCQ | Prompt augmentation / generation. |
| same, Q38 | "'And what is its price?' after discussing a laptop model, and retrieval returns irrelevant chunks. The best fix is to" | MCQ | Rewrite the query with the conversation history into a standalone question. |
| same, Q39 | "returns 5 chunks, of which 2 are relevant; 4 relevant chunks exist … Precision@5 and Recall@5" | MCQ | 0.4 and 0.5 (option D). |
| same, Q42 | Source says "The Eiffel Tower is in Rome" and the answer repeats it | MCQ | Faithful to the source but not factual. |
| same, Section B Q16 | "(a) 2,000 tokens, chunk size 300, overlap 50 … How many chunks? (b) Diagnose the likely stage and give a fix for each symptom (i)–(iv). (c) Name two advanced RAG techniques and explain how they help." | long | 8 chunks; a symptom / stage / fix table; two techniques. |
| `LLM_Lecture_Notes_…pdf` pp. 11–14 §4.1–4.9 | Architecture figure, indexing steps 1–4, retrieval steps 1–4, grounded prompt, pseudocode, worked internship example, stage-by-stage evaluation table, seven failures, RAG vs fine-tuning, five checkpoint questions | — | Definitions and the instructor's wording. |
| same p. 21 Part A Q6–Q8, Part B Q4, Part C | "Compare dense, sparse and hybrid retrieval"; "Why do chunk size and overlap affect RAG quality?"; "Distinguish retrieval recall from answer faithfulness"; P@5 = 3/5 = 0.60, R@5 = 3/4 = 0.75; "Design a RAG system for a university handbook … at least five metrics" | — | Comparison table; trade-off sentence; the distinction; the numerical; the design list. |

No portal quiz or mid-term question covers RAG. Final weights are unknown.

## 2. The beginner's starting point

Known from blocks 01–10 (but re-explained in one plain line where used):
token (a word piece), LLM (predicts the next token), prompt, fine-tuning
(block 08), embedding vectors, cosine similarity, BM25 and dense vs sparse
(block 10). Not known: why an LLM needs looking up, any RAG stage, chunk
arithmetic, any ranking metric, faithfulness. "Hallucination" is block 12,
so it is named here from zero.

Rule for this block: words that are block-11 terms (chunk, query, overlap,
retrieval, citation, metadata …) are never used before their Name-it scene;
earlier scenes say "piece", "question", "shared tokens", "look up",
"source", "labels".

## 3. Concepts in teaching order

| # | Concept | Syllabus line(s) | Needs |
|---|---|---|---|
| c01 | Why an LLM must look things up (RAG) | 1 Introduction; 2 Limitations of LLMs and the need for RAG | — |
| c02 | Two pipelines | 3 RAG Architecture | c01 |
| c03 | Ingestion and cleaning | 4 Document Ingestion and Preprocessing (gap) | c02 |
| c04 | Chunking strategies | 5 Document Chunking Strategies | c02 |
| c05 | Chunk size, overlap and the chunk count | 6 Chunk Size and Overlap | c04 |
| c06 | Embedding, indexing and the query | 7 Embedding Generation and Vector Indexing; 8 Query Processing | c02, c05 |
| c07 | Dense, sparse, hybrid retrieval and reranking | 9 Dense, Sparse and Hybrid Retrieval; 10 Reranking | c06 |
| c08 | Context, the prompt and grounded answers | 11 Context Construction and Prompt Augmentation (gap); 12 Grounded Response Generation | c07 |
| c09 | Precision@k and Recall@k | 15 RAG Evaluation: Precision@k, Recall@k | c07 |
| c10 | MRR | 15 MRR | c09 |
| c11 | nDCG | 15 nDCG | c09, c10 |
| c12 | Faithfulness, answer and context relevance | 15 Faithfulness, Answer Relevance, Context Relevance | c08, c09 |
| c13 | Failures, diagnosis and advanced RAG | 16 RAG Limitations and Failure Analysis (gap); 14 Advanced RAG Concepts (gap) | all |
| c14 | Recap, the workflow in code, the long question | 13 RAG Implementation Workflow (gap); faded example | all |

## 4. Each concept

### c01 Why look things up
- **Core idea:** an LLM answers from what it memorised; RAG first fetches the right pages from your own files and makes it answer from them, with sources.
- **Analogies:** closed-book vs open-book exam; a doctor checking the patient's file; a lawyer citing a statute. **Chosen:** open-book exam, because "write the page number" maps onto citations.
- **Build 1:** the LLM box with five problem chips appearing (old facts, no private files, makes things up, no source, costly to retrain).
- **Build 2:** a row question → look up (policy files feed in) → best passages → LLM → answer + page, arrows drawn in order.
- **Name:** RAG, retrieval, hallucination, parametric / non-parametric knowledge; boxes relabelled Retrieve / Augment / Generate.
- **Watch out (the comparison the paper asks):** RAG vs fine-tuning, a 4-row table; rule of thumb "fine-tuning changes how a model responds; RAG supplies what it should consult".
- **Traps:** RAG changes the weights; fine-tuning is the way to keep facts current.
- **Check:** why RAG suits a policy that changes every semester (checkpoint p. 14).

### c02 Two pipelines
- **Core idea:** slow preparation happens once, before questions (offline); fast answering happens per question (online).
- **Analogies:** librarian cataloguing vs fetching; cooking prep vs serving; **chosen:** librarian.
- **Build 1/2:** two rows of five boxes, drawn with plain labels ("Clean", "Cut", "To numbers", "Shelf"; "Fetch best", "Sort + pack", "Sources"), arrows traced; the shelf feeds the fetch box.
- **Name 1/2:** offline pipeline, parsing, chunk, embedding, search index; online pipeline, top-k, reranker, citation. Each `set` turns a plain label into the instructor's label from p. 11.
- **Check:** which step is online (reranking), not chunking or embedding every chunk.

### c03 Ingestion and cleaning (gap item)
- **Core idea:** retrieval can only find text that was extracted cleanly and labelled.
- **Build 1:** a policy PDF and its saved record: title, URL, page, section, date, who may see it.
- **Build 2:** raw page with a repeated header (trap, then hidden), messy spacing (set to clean), and a fee table kept as rows.
- **Name:** ingestion, metadata; her key sentence "Poor parsing produces poor retrieval regardless of embedding quality".
- **Check:** the flattened fee table fails even with the best embedding model: why.

### c04 Chunking strategies
- **Core idea:** one vector per whole file blurs every topic; cut into focused pieces, and choose where to cut.
- **Build:** one handbook drawn as six blocks (§1 heading, two rule paragraphs, fee table, §2 heading, hostel text); for each strategy the scissors (✂) move to its cut points, a wrong cut through the table in rose.
- **Name:** fixed-size, recursive, structure-aware, semantic chunking: her table (how it splits, useful for) row by row.
- **Check:** a lab manual whose fixed cuts split tables and step lists → structure-aware.

### c05 Chunk size, overlap, the count (numerical)
- **Core idea:** size trades lost context against diluted relevance; a small overlap keeps boundary sentences whole; count chunks with the stride.
- **Analogy:** photocopying a long scroll on overlapping A4 sheets (in the Why scene text, no separate Picture to save scenes).
- **Build 1:** tiny, huge and medium pieces of the same policy, side by side.
- **Build 2:** chunk 1 = 0–300 and chunk 2 = 250–550 on a strip, the shared 50 marked.
- **Build 3:** 2,000 tokens, size 300, overlap 50: eight boxes appear on a to-scale strip (two rows so the overlaps show), start labels 0 … 1,750, the last box shorter (250).
- **Name:** chunk size, overlap, stride; ⌈(N − overlap)/stride⌉ = ⌈1,950/250⌉ = ⌈7.8⌉ = 8.
- **Watch out:** 2,000 ÷ 300 ≈ 7 ignores the overlap.
- **Check:** 1,000 tokens, size 200, overlap 50 → 7 (wrong 5 = N/size, 6 = rounded down).

### c06 Embedding, indexing, the query
- **Core idea:** each chunk is stored as one vector with its text and metadata; the question must go through the same model; fix the question before searching.
- **Build 1:** chunk → record (vector, text, source, page, model version).
- **Build 2:** question → same model → vector → three nearest records lit in order.
- **Build 3:** chat "And what is its price?" → standalone question; CGPA expansion; three variants.
- **Name:** query, query rewriting, multi-query; caution: rewriting may change the meaning.
- **Watch out:** new model for questions, old chunk vectors → nonsense; re-embed everything.
- **Check:** Sample Paper A Q38 (four options as printed).

### c07 Retrieval and reranking
- **Core idea:** meaning search finds paraphrases, word search finds exact codes, use both; keep only allowed chunks; re-score the top few carefully.
- **Build 1:** a 2 × 2 table (skip the exam / AC-204 × meaning search / word search) filled cell by cell.
- **Build 2:** two ranked lists fused into one.
- **Build 3:** candidates with labels; the staff-only one turns rose and disappears.
- **Build 4:** five candidates fly into reranked slots; official policy rises from 3rd to 1st.
- **Name:** dense, sparse, hybrid retrieval and metadata filter, with her comparison table (Part A Q6).
- **Watch out:** permissions applied after generation leak (checkpoint p. 14).
- **Check:** a course code question plus a paraphrase question → hybrid.

### c08 Context, prompt, grounded answer (gap: context construction)
- **Core idea:** pick, de-duplicate and label the best chunks within a token budget, wrap them in a grounded prompt, and answer only from them, saying so when the evidence is missing.
- **Build 1:** reranked list; a near-duplicate (from overlap) hidden; source labels kept.
- **Build 2:** the 4,096 bar to scale: 300 template, 500 reserve, nine 350-token chunks fit, a tenth (rose) does not: 3,296 ÷ 350 = 9.42 → 9.
- **Build 3:** her grounded prompt (p. 12), line by line.
- **Build 4:** her internship example (p. 12–13): two cited claims, then "the policy does not specify an internship exception".
- **Name 1/2:** context window, context budget, context construction, prompt augmentation; grounded generation, abstain.
- **Watch out:** rounding 9.42 up; "a prompt instruction helps but does not guarantee grounded output".
- **Check:** 8,192 / 500 / 1,000 / 400 → 16.

### c09 Precision@k and Recall@k (numerical)
- **Core idea:** of what I showed, how much is useful; of all that is useful, how much did I show.
- **Analogy:** fishing net (fish vs boots; fish in the lake). Chosen over "exam answer marking" because both denominators are visible.
- **Build 1:** table, rows k = 1…5; results R N R N R appear, then running hits 1, 1, 2, 2, 3.
- **Build 2:** hits ÷ k cell by cell (1.00, 0.50, 0.67, 0.50, 0.60), then hits ÷ 4 (0.25, 0.25, 0.50, 0.50, 0.75).
- **Name:** Precision@k, Recall@k; row 5 is her Part B Q4 (0.60, 0.75).
- **Watch out:** the two denominators; Recall@k never falls as k grows.
- **Check:** Sample Paper A Q39 (0.4, 0.5).

### c10 MRR (numerical)
- **Core idea:** reward putting the first useful chunk high; average over questions.
- **Why:** R N N N N and N N N N R have the same P@5 = 0.2.
- **Build 1–2:** table Q1–Q4 (R N N N N; N N R N R; N R N N N; N N N N N): first hit at 1, 3, 2, none → 1, 0.333, 0.5, 0; reason line (1 + 0.333 + 0.5)/3 = 0.611, then with Q4: 0.458.
- **Name:** reciprocal rank, MRR; reranker example ranks 3, 4 → 1, 2: MRR 0.292 → 0.75.
- **Watch out:** only the first hit counts; no hit scores 0, not skipped.
- **Check:** ranks 2, 4, 1 → 0.583 (wrong 0.429 = 1 ÷ average rank).

### c11 nDCG (numerical)
- **Core idea:** every result earns its grade, divided by log₂(rank + 1); compare with the best possible order.
- **Build 1:** table rank 1–5: grade 3, 2, 3, 0, 1; discount 1, 1.585, 2, 2.322, 2.585; terms 3, 1.262, 1.5, 0, 0.387; Σ = 6.149.
- **Build 2:** the ideal order 3, 3, 2, 1, 0: terms 3, 1.893, 1, 0.431, 0; Σ = 6.323; reason line 6.149 ÷ 6.323 = 0.972.
- **Name:** graded relevance, DCG, IDCG, nDCG; formula; gain 2^rel − 1 variant.
- **Watch out:** IDCG from all relevant chunks in the collection: R N R N R with 4 relevant → 1.887 ÷ 2.562 = 0.737, not ÷ 2.131 = 0.885.
- **Check:** binary 0, 1, 1 with 2 relevant → 1.131 ÷ 1.631 = 0.693.

### c12 Generation metrics
- **Core idea:** judge the answer too: supported claims, on-topic context, an answer to the question asked.
- **Build 1:** her policy case: four claims checked against four chunks: ✓ ✓ ✓ ✗ → 3/4 = 0.75.
- **Build 2:** two hostel-fee chunks turn rose → context relevance 2/4 = 0.50.
- **Build 3:** an on-topic answer vs a true but off-topic answer.
- **Name 1:** faithfulness, answer relevance, context relevance; plus correctness, citation precision, completeness.
- **Name 2:** her stage-by-stage table (p. 13), row by row.
- **Watch out:** faithful ≠ factual (Sample Paper A Q42); recall vs faithfulness (Part A Q8).
- **Check:** Recall@5 = 1.0 but faithfulness 0.5 → fix generation.

### c13 Failures, diagnosis, advanced RAG (gap items)
- **Core idea:** ask "was the evidence retrieved?" then "was the answer supported?", name the stage, then the fix; advanced RAG upgrades a weak stage.
- **Build 1:** the debug tree (p. 18), branch by branch.
- **Build 2:** Sample Paper B16(b) table, symptom | stage | fix, row by row.
- **Build 3:** four advanced techniques shown as problem → upgrade.
- **Name 1/2:** stale index, retrieval miss, context overload, permission leak, unsupported synthesis (+ bad parsing, bad chunking); retrieval failure, generation failure, HyDE, small-to-big retrieval, multi-hop retrieval.
- **Watch out:** fine-tuning will not fix a retrieval miss (p. 18).
- **Check:** paraphrased questions never retrieve the policy → hybrid + query rewriting.

### c14 Recap and the long question
- Recap 1 (what and why, the pipelines), recap 2 (every formula with its anchor number).
- Build 1–2: her pseudocode (p. 12) line by line, each line tagged with its workflow step number (gap item: RAG Implementation Workflow).
- Faded example on Sample Paper B16: Build 3 fully worked (a) and (c); Build 4 the same type (3,000 / 400 / 100) with the last step left blank for paper; Check with support: P@3 and RR on N, R, R, N, N, R.
- Exam: the Part C design answer as a numbered list with at least five metrics.

## 5. Where a "try it" widget earns its place

None. The four widgets (tokenizer, regex, dfa, grammar) do not fit RAG, and
the brief makes Try-its optional for NLP. Practice numericals live in the
quiz bank.

## 6. How the block ends

The learner can answer Sample Paper Section B Q16 end to end on paper:
chunk count with overlap, the four-row diagnosis table, two advanced
techniques; and compute P@k, R@k, MRR and nDCG on a ranked list with a
table. c05, c08–c11 work each numerical in full on the stage; c13 fills the
diagnosis table; c14 fades it (worked → one blank → supported check).

## 7. Cold self-review (Phase D)

Re-read only `walk.json` (all 110 scenes, reveals, checks), as a beginner.
Fixed in `build_walk.mjs`:

- c01-name: "context" was used from c01-exam onward (and in her labels
  "assemble context") without a plain reading → now "enlarged with those
  passages, called the context".
- c01-name / c01-watch: "weights" appeared with no reading → "stored in its
  weights, the numbers it learned".
- c01-exam said "stale knowledge" before "stale index" is named (lint) →
  "out-of-date knowledge".
- c09-check quotes Sample Paper Q39 verbatim with "corpus" → c09-build1 now
  says "the whole collection (the corpus)".
- c11-build1: log₂ had no plain reading → "the power of 2 that gives
  rank + 1"; c11-name: Σ read as "add them all up".
- c13-build1: "SFT" → "supervised fine-tuning (SFT)".
- c07-build2: the stage showed the mixed question but the text never said it
  → the question is now in the first reveal.
- c07-check / c12-check: the right option was the longest → wrong options
  lengthened. c06-check keeps the paper's printed options (the right one is
  longest there too; left as printed).
- Tables `strat`, `stages`, `diag` only fitted at 18 px → `\n` breaks; all
  tables now render at 24 px or more.

Left: a few exam-line sentences run to 26–31 words because they quote the
instructor's pipeline or definition in one breath; the verifier warns on them.
