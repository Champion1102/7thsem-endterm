# 11 · Retrieval-Augmented Generation (RAG)

> Sources: LLM Lecture Notes (file `LLM_Lecture_Notes_Fine_Tuning_RLHF_Embeddings_RAG_Evaluation.pdf`) §4.1–4.9, pp. 11–14, §6 case study p. 18, practice Part A Q7–Q8, Part B Q4, Part C and answer key p. 21; NLP Practice Sample Paper Section A Q36–Q39 and Section B Q16; Syllabus Unit 11 and the instructor's recommendation ("RAG evaluation").
> Exam weight evidence: the instructor names **RAG evaluation** among the topics "especially suitable for conceptual and numerical assessment". The sample paper has four MCQs (Q36 chunks that fit a context window, Q37 which stage to fix, Q38 query rewriting, Q39 Precision@5 and Recall@5) and one long question (Section B Q16: chunk count with overlap, diagnose four failures, two advanced RAG techniques). The lecture's Part C asks for a full RAG design with at least five metrics. No portal quiz or mid-term question covers RAG. Final paper weights are unknown.

## Big picture

A large language model (LLM) answers from what it memorised during training. It does not know your college's new policy, it cannot cite where a fact came from, and when it does not know it may confidently make something up. **Retrieval-Augmented Generation (RAG)** fixes this by adding an open-book step: before answering, the system **retrieves** relevant passages from your own documents (block 10's semantic search) and pastes them into the prompt, and the LLM **generates** an answer from that evidence, with citations [LLM Notes p. 11 §4]. Nothing in the model's weights changes; to update knowledge, you update the documents. Because a RAG system has many stages, it can fail at many stages, so it must be **evaluated stage by stage**: retrieval with Precision@k, Recall@k, MRR and nDCG; generation with faithfulness, answer relevance and context relevance.

> **Analogy:** A closed-book exam versus an open-book exam. Plain LLM = a student answering from memory (may misremember). RAG = the same student allowed to look up the official textbook first and write the page number next to each answer.

> **Yaad rakho:** RAG = pehle dhoondo (retrieve), phir likho (generate), aur source batao (cite).

## Concepts

### Introduction to RAG

**Plain meaning.** RAG = **R**etrieve relevant passages + **A**ugment the prompt with them + **G**enerate the answer from them.

**Exam definition** [LLM Notes p. 11 §4; glossary p. 20]: RAG combines retrieval with language generation. Instead of relying only on information encoded in model parameters (*parametric knowledge*), it retrieves external evidence (*non-parametric knowledge*) and supplies that evidence as context to the LLM at inference time.

**RAG vs fine-tuning** [LLM Notes p. 13 §4.9]:

| Question | Fine-tuning | RAG |
|---|---|---|
| What changes? | Model parameters / adapters | External context at inference |
| Best for | Behaviour, format, style, task patterns | Current or private knowledge |
| Knowledge update | May need another training run | Update / re-index documents |
| Citations | Not inherent | Can retain source metadata |

Rule of thumb: **fine-tuning changes how a model responds; RAG supplies what it should consult.** They can be combined.

### Limitations of LLMs and the need for RAG

**Plain meaning.** Why not just ask the LLM?
- **Knowledge cut-off / staleness**: the model only knows its training data; a policy updated last week is unknown.
- **Private data**: internal handbooks were never in the training set.
- **Hallucination**: when knowledge is missing, the next-token objective still produces a fluent guess (block 12).
- **No provenance**: the model cannot say *where* a fact came from.
- **Updating by fine-tuning is costly** and not reliable for keeping changing facts current [LLM Notes p. 11 §4.1].

**How RAG answers each.** Re-index the new document (freshness); index private files (coverage); ground the answer in retrieved text and allow "not found" (fewer hallucinations); keep source metadata (citations); no weight update (cheap).

> **Exam tip:** "Why is RAG preferable for frequently changing policies?" [LLM Notes p. 14]. Answer: knowledge sits outside the model, so updating the policy means re-indexing a document, not retraining; answers can cite the current version; fine-tuning would need a new training run for every change and still cannot cite.

### RAG Architecture

**Two pipelines** [LLM Notes p. 11 §4.2]:

```text
OFFLINE (indexing, done once and on every document update)
Source files → Parse and clean → Chunk → Embed → Search index

ONLINE (for every question)
Question → Retrieve top-k → Rerank and assemble context → LLM answer → Citations
```

> **Analogy:** Offline = a librarian cataloguing every new book and putting it on the right shelf. Online = a reader asking a question, the librarian fetching the best few pages, and the reader writing an answer from them.

### Document Ingestion and Preprocessing

**Step 1 — ingestion** [LLM Notes p. 11 §4.3]: load PDFs, Word files, HTML, database records or other **authorized** sources. Preserve **metadata**: title, URL, page, section, date and **access permissions**.

**Step 2 — parsing and cleaning**: extract readable text; remove repeated headers and footers; normalise whitespace; **preserve tables or structure** when they carry meaning.

**Key sentence (quote it):** "Poor parsing produces poor retrieval regardless of embedding quality" [LLM Notes p. 11]. A scanned page with no OCR, or a table flattened into a jumble of numbers, can never be retrieved correctly.

### Document Chunking Strategies

**Plain meaning.** A long document is cut into smaller passages (**chunks**), and each chunk becomes one searchable unit with its own vector.

**Why chunk at all?** One vector for a 50-page document blurs all topics together; the LLM context window cannot hold whole documents; small, focused chunks are retrieved more precisely.

**Strategies** [LLM Notes p. 11 §4.3]:

| Strategy | How it works | Useful for |
|---|---|---|
| Fixed-size | Split by token count, optionally overlap | Simple baseline |
| Recursive | Split by headings, paragraphs, then smaller separators | General documents |
| Structure-aware | Respect sections, tables, code or page structure | Manuals and reports |
| Semantic | Split where topic or meaning changes | Variable-topic documents |

### Chunk Size and Overlap

**Plain meaning.**
- **Chunk size** = tokens per chunk. **Tiny chunks lose context** (a sentence without its heading); **very large chunks dilute relevance** (one useful line among many unrelated ones) and **consume the context window** [LLM Notes p. 11].
- **Overlap** = tokens repeated at the start of the next chunk, so a sentence cut at a boundary still appears whole in one chunk. Overlap **improves boundary recall** but **increases index size and may produce duplicate results** [LLM Notes p. 11].

**Chunk-count arithmetic.** Stride (step between chunk starts) = size − overlap.

    number of chunks = ⌈ (N − overlap) / (size − overlap) ⌉        (N > size; last chunk may be shorter)
    equivalently      = ⌈ (N − size) / (size − overlap) ⌉ + 1

| N (tokens) | Size | Overlap | Stride | Chunks | Start positions |
|---|---|---|---|---|---|
| 2,000 | 300 | 50 | 250 | ⌈1950/250⌉ = ⌈7.8⌉ = **8** | 0, 250, …, 1750 (last one 250 tokens) |
| 10,000 | 500 | 50 | 450 | ⌈9950/450⌉ = ⌈22.1⌉ = **23** | 0, 450, …, 9900 (last one 100 tokens) |
| 1,000 | 200 | 0 | 200 | **5** | 0, 200, 400, 600, 800 |
| 1,000 | 200 | 50 | 150 | ⌈950/150⌉ = ⌈6.33⌉ = **7** | 0, 150, …, 900 |

The 10,000-token row uses the instructor's 500/50 setting [LLM Notes p. 11]: the 23 chunks store 11,100 tokens in total, so overlap costs about 11% extra index size.

> **Analogy:** Photocopying a long scroll on A4 sheets. If you overlap each sheet a little with the previous one, no line is ever cut in half — but you use a few extra sheets.

> **Exam tip:** "What trade-off does chunk overlap create?" [LLM Notes p. 14] — "better continuity/boundary recall versus a larger index, more embedding cost and duplicate retrieved passages."

### Embedding Generation and Vector Indexing

**Step 4 — embedding and indexing** [LLM Notes p. 12 §4.3]: generate **one vector per chunk**; store it with the **text and metadata** (source, page, section, date, permissions). **Record the embedding model version and preprocessing configuration.** If the embedding model changes, **vectors must be regenerated** (old and new vectors are not comparable). Index with an ANN index (HNSW, IVF — block 10).

### Query Processing

**Plain meaning.** Turn what the user typed into a good search query **before** retrieval [LLM Notes p. 12 §4.4 Step 1]:
- **Rewrite a conversational question into a standalone query**: "And what is its price?" → "What is the price of the Dell XPS 13 laptop?" (uses the chat history).
- **Expand acronyms**: "CGPA rules" → "cumulative grade point average rules".
- **Generate multiple search queries** and merge the results (multi-query).

Caution: rewriting may improve recall but **can alter the user's intended meaning** [LLM Notes p. 12].

> **Exam tip:** Sample paper Section A Q38 (multi-turn chatbot, "And what is its price?" returns irrelevant chunks) — the fix is "rewrite the query using the conversation history into a standalone question before retrieval", not larger overlap or lower temperature.

### Dense, Sparse and Hybrid Retrieval

**Step 2 — retrieve** [LLM Notes p. 12 §4.4]: use dense, sparse or hybrid search to get the **top-k** candidate chunks, and apply **metadata filters** (document type, date, customer, **access permissions**).

- Dense: paraphrases ("skip the exam" ≈ "absence from evaluation").
- Sparse (BM25): exact policy IDs, course codes, names.
- Hybrid: both, fused with RRF (block 10). The case study chooses dense for paraphrased queries and BM25/hybrid for exact policy IDs [LLM Notes p. 18].

**Access control at retrieval time.** Filter by the user's permissions **during retrieval**, not after generation: once a restricted chunk is in the prompt, the LLM may reveal it, and no instruction can reliably stop that. Missing this is a **permission leak** [LLM Notes p. 13 §4.8].

### Reranking

**Plain meaning.** The first retrieval is fast but rough. A **reranker** (usually a cross-encoder) re-scores the top candidates, e.g. 10–50, and reorders them so the best evidence comes first [LLM Notes p. 12 §4.4 Step 3]. In the instructor's worked example, the reranker promotes **official policy passages above loosely related material** [LLM Notes p. 12 §4.6]. Measured with MRR and nDCG ("did useful passages move up?") [LLM Notes p. 13].

### Context Construction and Prompt Augmentation

**Plain meaning.** Decide which retrieved chunks go into the prompt and how.

**Rules** [LLM Notes p. 12 §4.4 Step 3]:
- Fit a **context budget** inside the model's input limit (leave room for the answer).
- **Remove duplicates** (overlap makes near-duplicates).
- **Keep source metadata** next to each chunk for citations.
- Do not overload: **too many chunks bury useful evidence** ("context overload") [LLM Notes p. 13].

**Context budget arithmetic** (Sample Paper Section A Q36):

    chunks that fit = ⌊ (context window − prompt template and question − reserved answer tokens) / tokens per chunk ⌋
    = ⌊ (4,096 − 300 − 500) / 350 ⌋ = ⌊ 3,296 / 350 ⌋ = ⌊ 9.42 ⌋ = 9

Always round **down**: a 10th chunk would overflow the window.

### Grounded Response Generation

**Plain meaning.** Make the LLM answer **only** from the supplied context, cite it, and admit when the context is not enough.

**Instructor's grounded prompt** [LLM Notes p. 12 §4.4 Step 4]:

```text
SYSTEM:
Answer using the supplied context.
If evidence is insufficient, say so.
Do not invent facts or citations.
Cite source identifiers for factual claims.

CONTEXT:
[Source A, page 4] ...
[Source B, section 2] ...

QUESTION:
...
```

Key caution: **"A prompt instruction helps but does not guarantee grounded output"** — you still evaluate whether the retrieved evidence is relevant and whether each claim is supported [LLM Notes p. 12].

**Worked example (instructor's)** [LLM Notes pp. 12–13 §4.6]: "Can I miss the final project evaluation because I am doing an internship?" A robust system indexes the official evaluation policy with page and section metadata; retrieves passages on mandatory attendance, rescheduling and internship exceptions; reranks official passages first; answers only with supported claims and cites them; and **if no internship exception is stated, says the policy does not specify one rather than inventing an exemption.**

### RAG Implementation Workflow

**End-to-end pseudocode** [LLM Notes p. 12 §4.5]:

```text
# OFFLINE INDEXING
docs = load_documents(paths)
for doc in docs:
    clean  = parse_and_clean(doc)
    chunks = chunk_text(clean, size=500, overlap=50)
    for chunk in chunks:
        records.append({vector: embed(chunk.text), text: chunk.text,
                        source: doc.source, page: chunk.page})
vector_store.upsert(records)

# ONLINE ANSWERING
def answer(question):
    candidates = vector_store.search(embed(question), top_k=10)
    ranked     = rerank(question, candidates)
    context    = select_context(ranked, token_budget=3000)
    prompt     = build_grounded_prompt(question, context)
    response   = llm.generate(prompt)
    return attach_citations(response, context)
```

**Workflow in words (write this as a numbered list in the exam):** 1 ingest with metadata → 2 parse and clean → 3 chunk (size, overlap) → 4 embed and index (record model version) → 5 rewrite query → 6 retrieve top-k with filters → 7 rerank → 8 build context within budget → 9 grounded prompt → 10 generate with citations → 11 evaluate and monitor.

**Instructor's mini-project** [LLM Notes pp. 18–19]: 10–20 policy documents; compare keyword, dense and hybrid retrieval; at least 30 questions with supporting passages, including unanswerable and paraphrased ones; record top-5 passages per query; evaluate Recall@5, correctness, faithfulness, citation precision, latency and cost; compare chunk sizes and overlaps; write an error analysis separating parsing, retrieval and generation failures.

### Advanced RAG Concepts

The lecture notes mention query rewriting, multiple queries, reranking and hybrid retrieval. The rest of this list is standard practice beyond the notes (the sample paper asks for "two advanced RAG techniques", Section B Q16(c)).

| Technique | Idea | Helps with |
|---|---|---|
| Query rewriting / multi-query | Rewrite into a standalone query or several variants; merge results | Vague or conversational questions; recall |
| HyDE (hypothetical document embeddings) | LLM writes a fake answer; embed it and search with it | Short queries that look nothing like documents |
| Hybrid retrieval + reranking | BM25 + dense, fused; cross-encoder rerank | Exact IDs and paraphrases; precision at the top |
| Small-to-big / parent-document retrieval | Search small chunks, give the LLM the larger parent section | Precise matching without losing context |
| Multi-hop / iterative retrieval | Retrieve, read, form a follow-up query, retrieve again | Questions needing facts from two documents |
| Self-checking (corrective / self-RAG) | Grade retrieved chunks; re-retrieve or abstain if weak; verify claims | Weak evidence; unsupported synthesis |
| Metadata filtering and re-ranking by date/authority | Prefer newest, official sources | Stale or conflicting sources |
| Graph RAG | Retrieve over a knowledge graph of entities and relations | Questions about relationships |

### RAG Evaluation

**Plain meaning.** Check **every stage separately**, because a single end-to-end score cannot tell you whether parsing, chunking, retrieval, reranking, the prompt or generation failed [LLM Notes p. 13 §4.7].

| Stage | Diagnostic question | Measures / checks |
|---|---|---|
| Indexing | Were the right documents parsed and indexed? | Coverage, parse errors, metadata validation |
| Retrieval | Did relevant evidence appear in candidates? | Recall@k, Precision@k, MRR, nDCG |
| Reranking | Did useful passages move up? | MRR, nDCG, pairwise relevance |
| Generation | Is the answer correct and supported? | Correctness, faithfulness, citation precision |
| System | Is it useful and efficient? | Latency, cost, abstention, user feedback |

#### Precision@k

**Plain meaning.** Of the top k results shown, what fraction were relevant? ("How much of what I retrieved is useful?")

    Precision@k = (relevant items in top k) / k

#### Recall@k

**Plain meaning.** Of **all** the relevant items that exist, what fraction appear in the top k? ("How much of the useful material did I find?")

    Recall@k = (relevant items in top k) / (all relevant items)

Instructor's numerical [LLM Notes p. 21]: 4 relevant chunks exist; 5 retrieved, 3 relevant ⇒ Precision@5 = 3/5 = **0.60**; Recall@5 = 3/4 = **0.75**.

> **Analogy:** Fishing with a net. Precision = what fraction of your catch is fish (not boots). Recall = what fraction of all the fish in the lake you caught.

#### Mean Reciprocal Rank (MRR)

**Plain meaning.** How high is the **first** relevant result? Rank 1 → 1, rank 2 → 1/2, rank 3 → 1/3, none → 0. Average over queries.

    RR = 1 / (rank of the first relevant result)        MRR = average of RR over all queries

#### Normalized Discounted Cumulative Gain (nDCG)

**Plain meaning.** Give points for every relevant result, but **discount** points the lower it sits, then divide by the best possible score so the answer is between 0 and 1. It supports **graded** relevance (0 = irrelevant, 1 = partly, 2 = good, 3 = perfect) [LLM Notes p. 13].

    DCG@k  = Σ (i = 1..k) relᵢ / log₂(i + 1)
    IDCG@k = DCG of the ideal ordering (all relevant items, best first)
    nDCG@k = DCG@k / IDCG@k

Discounts: log₂2 = 1, log₂3 = 1.585, log₂4 = 2, log₂5 = 2.322, log₂6 = 2.585. (Some texts use gain 2^rel − 1 instead of rel; state which you use. With binary relevance both are the same.)

#### Faithfulness

**Plain meaning.** Is **every claim in the answer supported by the retrieved context**? [LLM Notes p. 13]

    Faithfulness = (answer claims supported by the context) / (all claims in the answer)

#### Answer Relevance

**Plain meaning.** Does the answer actually **address the question asked** (not padding, not a different question)? [LLM Notes p. 13] One common automatic method (RAGAS, cited in the notes' references): generate the questions the answer would answer, embed them, and average their cosine similarity with the real question.

#### Context Relevance

**Plain meaning.** Is the **retrieved context** about the question, or full of noise? A rough score is the fraction of retrieved chunks (or sentences) that are relevant — the generation-side cousin of Precision@k. Low context relevance means the LLM has to dig through noise, which invites unsupported synthesis.

Other generation checks from the notes: **correctness** (matches a trusted reference), **citation precision** (each citation really supports its claim), **completeness** [LLM Notes p. 13].

> **Exam tip:** "Distinguish retrieval recall from answer faithfulness" (Part A Q8). Recall@k asks whether the evidence **was found**; faithfulness asks whether the answer **stuck to** the evidence it was given. High recall + low faithfulness ⇒ generation problem; low recall + high faithfulness ⇒ the answer faithfully says "not found" or repeats weak evidence.

### RAG Limitations and Failure Analysis

**Common failures** [LLM Notes p. 13 §4.8]:
- **Bad parsing**: tables, footnotes or scanned text missing or garbled.
- **Bad chunking**: question and evidence split across boundaries.
- **Retrieval miss**: relevant passage absent from top-k.
- **Context overload**: too many chunks bury useful evidence.
- **Stale index**: source updates not re-ingested.
- **Permission leak**: retrieval ignores access controls.
- **Unsupported synthesis**: the model combines facts into a conclusion the evidence does not justify.

**Debug the pipeline before changing the model** [LLM Notes p. 18]:

```text
Weak / wrong answer
   └─ Was the evidence retrieved?
        ├─ No  → fix parsing, chunking, query rewriting, retrieval (hybrid, k, reranker)
        └─ Yes → Was the answer supported by it?
                   ├─ No  → fix context assembly, prompt, generation (grounding, citations)
                   └─ Yes, but badly phrased → response-format tuning (SFT) may help
```

"If the relevant source is missing, fine-tuning the model is unlikely to fix retrieval" [LLM Notes p. 18].

**Retrieval failure vs generation failure** (checkpoint p. 14): retrieval failure = the right chunk never reached the prompt (missed, mis-chunked, stale, filtered out); generation failure = the right chunk was in the prompt but the answer ignored, contradicted or went beyond it.

## Worked examples

### Example 1 — chunk count with overlap [Sample Paper Section B Q16(a)]

A document has 2,000 tokens; chunk size 300; overlap 50; the last chunk may be shorter.

| Step | Working |
|---|---|
| Stride | 300 − 50 = 250 |
| Formula | ⌈(2,000 − 50)/250⌉ = ⌈7.8⌉ = **8** |
| Check by listing | starts 0, 250, 500, 750, 1000, 1250, 1500, 1750 |
| Last chunk | 1750–2000 = 250 tokens (shorter) |
| Answer | **8 chunks** |

Why not 2,000/300 = 6.67 → 7? That ignores the overlap: each new chunk advances only 250 tokens.

### Example 2 — how many chunks fit the prompt [Sample Paper Section A Q36]

Window 4,096; template + question 300; answer reserve 500; chunk 350.
Available = 4,096 − 300 − 500 = 3,296. Chunks = ⌊3,296/350⌋ = ⌊9.42⌋ = **9** (option B). Ten chunks need 3,500 tokens and overflow.

### Example 3 — Precision@k and Recall@k on a ranked list (new example)

The corpus has **4** relevant chunks. The top 5 retrieved are R, N, R, N, R (R = relevant, N = not).

| k | Relevant in top k | Precision@k | Recall@k |
|---|---|---|---|
| 1 | 1 | 1/1 = 1.00 | 1/4 = 0.25 |
| 2 | 1 | 1/2 = 0.50 | 1/4 = 0.25 |
| 3 | 2 | 2/3 = 0.67 | 2/4 = 0.50 |
| 4 | 2 | 2/4 = 0.50 | 2/4 = 0.50 |
| 5 | 3 | 3/5 = 0.60 | 3/4 = 0.75 |

Notice: **Recall@k never decreases** as k grows; Precision@k can go up or down. RR for this query = 1/1 = 1 (first result is relevant).

### Example 4 — MRR over three queries (new example)

| Query | Ranked results | First relevant at | RR |
|---|---|---|---|
| Q1 | R N N N N | 1 | 1 |
| Q2 | N N R N R | 3 | 1/3 = 0.333 |
| Q3 | N R N N N | 2 | 1/2 = 0.500 |

MRR = (1 + 0.333 + 0.5)/3 = **0.611**. If a fourth query had no relevant result in the list, its RR = 0 and MRR = (1 + 0.333 + 0.5 + 0)/4 = 0.458.

### Example 5 — nDCG@5 with graded relevance (new example)

Relevance of the top 5 (0–3 scale): 3, 2, 3, 0, 1. Assume these are the only relevant chunks in the corpus.

| Rank i | relᵢ | log₂(i+1) | relᵢ / log₂(i+1) | Ideal relᵢ | Ideal term |
|---|---|---|---|---|---|
| 1 | 3 | 1.000 | 3.000 | 3 | 3.000 |
| 2 | 2 | 1.585 | 1.262 | 3 | 1.893 |
| 3 | 3 | 2.000 | 1.500 | 2 | 1.000 |
| 4 | 0 | 2.322 | 0.000 | 1 | 0.431 |
| 5 | 1 | 2.585 | 0.387 | 0 | 0.000 |
| Sum | | | DCG = **6.149** | | IDCG = **6.323** |

nDCG@5 = 6.149 / 6.323 = **0.972**. Nearly ideal: only the "3" at rank 3 should have swapped with the "2" at rank 2.

Binary version (Example 3's list R N R N R, 4 relevant in the corpus): DCG = 1 + 1/2 + 1/2.585 = 1.887; ideal R R R R N gives IDCG = 1 + 0.631 + 0.5 + 0.431 = 2.562; nDCG@5 = **0.737**.

### Example 6 — faithfulness and context relevance (new example, built on the instructor's policy case [LLM Notes p. 16 §5.8])

Retrieved 4 chunks; 2 are about final-project attendance, 2 are about hostel fees. The answer makes 4 claims: (1) attendance is mandatory ✓ supported; (2) rescheduling needs written approval ✓; (3) approval comes from the course coordinator ✓; (4) internship students are automatically exempt ✗ not in context.

- Faithfulness = 3/4 = **0.75** (claim 4 is unsupported synthesis).
- Context relevance ≈ 2/4 = **0.50** (half the retrieved chunks are noise).
- Fix: rerank or filter to cut the hostel chunks; strengthen the grounded prompt ("if no exception is stated, say so"); verify claims before display.

### Example 7 — diagnose four symptoms [Sample Paper Section B Q16(b)]

| Symptom | Likely stage | Fix |
|---|---|---|
| (i) Correct answer but cites an outdated policy | Ingestion/indexing — **stale index**; no date metadata | Re-ingest on every update, delete superseded versions, store dates, filter or rerank by recency/authority |
| (ii) Correct policy in the corpus but never retrieved for paraphrased queries | **Retrieval** — sparse-only or weak embeddings | Dense or hybrid retrieval, query rewriting / multi-query, better embedding model, check chunking |
| (iii) Context is correct but the answer adds unsupported details | **Generation** — unfaithful / unsupported synthesis | Grounded prompt ("answer only from context, say if insufficient"), require citations, claim verification, lower temperature, abstain on weak evidence |
| (iv) Answers cut off because the prompt exceeds the window | **Context construction** — budget exceeded | Compute the token budget, fewer or smaller chunks, deduplicate, rerank and keep the top few, reserve answer tokens |

## How it is asked

- **MCQ numericals** (Sample Paper Section A): Q36 chunks fitting a context window (round down); Q39 Precision@5 and Recall@5 (2 of 5 retrieved relevant, 4 exist ⇒ 0.4 and 0.5). The lecture's own Part B Q4 is the same pattern (0.60, 0.75).
- **MCQ diagnosis**: Q37 retrieved chunks correct but answer contradicts them ⇒ fix prompt augmentation/generation; Q38 follow-up question ⇒ standalone query rewriting.
- **Long question** (Sample Paper Section B Q16): (a) chunk count with overlap; (b) diagnose four symptoms with a stage and a fix each (write a 3-column table: symptom, stage, fix); (c) two advanced RAG techniques.
- **Design question** (LLM Notes Part C, p. 21): design a RAG system for a university handbook — ingestion, chunking, embeddings, retrieval, reranking, prompt constraints, citations, evaluation set and **at least five metrics**. Use the workflow list and the evaluation table.
- **Short theory** (Part A Q7–Q8, checkpoints p. 14): why chunk size and overlap matter; Recall@k vs Precision@k; retrieval vs generation failures; why access control belongs in retrieval; why RAG suits changing policies.
- Expect computed MRR and nDCG on a ranked list: the syllabus lists them by name and the instructor stresses "RAG evaluation" for numericals.

## Exam recipe

**A. Number of chunks**
1. Stride = size − overlap.
2. Chunks = ⌈(N − overlap)/stride⌉ (N > size).
3. Check by listing start positions; say how long the last chunk is.

**B. Chunks that fit the context**
1. Available = window − template/question − answer reserve.
2. ⌊available / chunk size⌋ — always round down.

**C. Retrieval metrics on a ranked list**
1. Mark each position R/N (or graded 0–3).
2. P@k = relevant in top k / k. R@k = relevant in top k / total relevant.
3. RR = 1/rank of first R (0 if none); MRR = mean over queries.
4. nDCG: table rank | rel | log₂(i+1) | rel/log₂(i+1); sum = DCG; sort relevances (all relevant items) for IDCG; divide.

**D. Generation metrics**
1. Split the answer into atomic claims.
2. Mark each claim supported / unsupported by the context.
3. Faithfulness = supported / all claims; context relevance = relevant chunks / retrieved chunks.

**E. Failure diagnosis**
1. Was the evidence in the index? (parsing, staleness)
2. Was it retrieved in top-k? (chunking, query, retrieval, filters)
3. Did it reach the prompt? (rerank, budget, overload)
4. Was the answer supported? (prompt, generation)
5. Name the stage, then a concrete fix.

**F. RAG design answer (Part C)**
Ingestion with metadata and permissions → structure-aware chunking (e.g. 500/50) → embedding model with version recorded → hybrid retrieval with permission filters → cross-encoder rerank → grounded prompt with citations and abstention → evaluation set (answerable, unanswerable, paraphrased, conflicting) → metrics: Recall@5, MRR/nDCG, faithfulness, answer relevance, citation precision, correctness, latency, cost.

## Traps

- **Chunk count = N / size.** Ignores overlap. Fix: divide by the stride (size − overlap) and use the ⌈ ⌉ formula.
- **Rounding the context-budget answer up.** 9.42 chunks means 9. Fix: always floor.
- **Mixing up Precision@k and Recall@k denominators.** Precision divides by k; Recall divides by all relevant items in the corpus.
- **MRR uses all relevant results.** No: only the first relevant one per query. A query with no relevant result scores 0, not skipped.
- **nDCG ideal list built from the retrieved list only** when the corpus has more relevant items. Fix: IDCG uses all known relevant items, best first.
- **Faithful = correct.** Faithful means supported by the context; if the source is wrong, a faithful answer is still wrong (block 12).
- **Fine-tuning to fix a retrieval miss.** If the source is missing from the context, fine-tuning will not fetch it. Fix: debug retrieval first [LLM Notes p. 18].
- **Applying permissions after generation.** Once restricted text is in the prompt, it can leak. Fix: filter during retrieval.
- **Changing the embedding model without re-embedding** the corpus. Old and new vectors are incomparable.
- **Saying the grounding prompt guarantees faithfulness.** It helps but does not guarantee it; evaluate claims [LLM Notes p. 12].

## Practice

**Q1.** (adapted from Sample Paper Section B Q16(a)) A 3,000-token handbook section is chunked with size 400 and overlap 100. How many chunks, and how long is the last one?

<details><summary>Answer</summary>

Stride = 300. Chunks = ⌈(3,000 − 100)/300⌉ = ⌈9.67⌉ = **10**. Starts 0, 300, …, 2,700; the last chunk is 2,700–3,000 = **300 tokens**.

</details>

**Q2.** (adapted from Sample Paper Section A Q36) Window 8,192 tokens; template and question 500; answer reserve 1,000; chunks of 400 tokens. How many chunks fit?

<details><summary>Answer</summary>

Available = 8,192 − 500 − 1,000 = 6,692. ⌊6,692/400⌋ = ⌊16.73⌋ = **16**.

</details>

**Q3.** (new example) A query has exactly 3 relevant chunks in the corpus. The top 6 are N, R, R, N, N, R. Compute P@3, R@3, RR and binary nDCG@6.

<details><summary>Answer</summary>

P@3 = 2/3 = **0.667**; R@3 = 2/3 = **0.667**; RR = 1/2 = **0.5** (first R at rank 2).
DCG = 1/log₂3 + 1/log₂4 + 1/log₂7 = 0.631 + 0.5 + 0.356 = 1.487. IDCG (R R R N N N) = 1 + 0.631 + 0.5 = 2.131. nDCG@6 = 1.487/2.131 = **0.698**.

</details>

**Q4.** (new example) Three queries have their first relevant result at ranks 2, 4 and 1. Compute MRR.

<details><summary>Answer</summary>

MRR = (1/2 + 1/4 + 1)/3 = 1.75/3 = **0.583**.

</details>

**Q5.** (new example) Graded relevance of the top 4: 2, 0, 3, 1 (no other relevant chunks). Compute nDCG@4.

<details><summary>Answer</summary>

DCG = 2/1 + 0/1.585 + 3/2 + 1/2.322 = 2 + 0 + 1.5 + 0.431 = 3.931. Ideal order 3, 2, 1, 0: IDCG = 3 + 2/1.585 + 1/2 + 0 = 3 + 1.262 + 0.5 = 4.762. nDCG@4 = 3.931/4.762 = **0.825**.

</details>

**Q6.** (Sample Paper Section A Q37 and Q38, explained) (a) The retrieved chunks contain the correct passage, but the answer contradicts it. Which stage do you fix first? (b) A user asks "And what is its price?" after discussing a laptop, and retrieval returns irrelevant chunks. What is the fix?

<details><summary>Answer</summary>

(a) **Prompt augmentation / generation**: retrieval worked, so changing the ANN probes, embedding size or chunking will not help. Instruct the model to answer only from the context and cite it; check context order and size; verify claims.
(b) **Query rewriting**: turn the follow-up into a standalone question using the conversation history ("What is the price of the (laptop model)?") before retrieval.

</details>

## One-day revision

**What and why.** RAG = retrieve external evidence, add it to the prompt, generate a grounded answer with citations; no weight update [LLM Notes p. 11]. Needed because LLMs have stale and missing (private) knowledge, hallucinate, cannot cite, and fine-tuning is a poor way to keep facts current. Fine-tuning = how to respond; RAG = what to consult; combine them.

**Architecture.** Offline: files → parse/clean → chunk → embed → index. Online: question → (rewrite) → retrieve top-k with filters → rerank → assemble context → grounded LLM answer → citations.

**Ingestion.** Load authorized sources; keep title, URL, page, section, date, permissions. "Poor parsing produces poor retrieval regardless of embedding quality."

**Chunking.** Fixed-size, recursive, structure-aware, semantic. Small chunks lose context; large ones dilute relevance and fill the window. Overlap keeps boundary sentences whole but enlarges the index and duplicates results. Chunks = ⌈(N − overlap)/(size − overlap)⌉: 2,000/300/50 ⇒ 8; 10,000/500/50 ⇒ 23.

**Indexing.** One vector per chunk + text + metadata; record the embedding model version; re-embed if the model changes.

**Query processing.** Standalone rewrite of follow-ups, acronym expansion, multi-query; may change meaning.

**Retrieval.** Dense (paraphrase), sparse (IDs), hybrid (both). Apply permission filters during retrieval.

**Rerank and context.** Cross-encoder on top candidates; dedupe; keep metadata; respect budget: ⌊(4,096 − 300 − 500)/350⌋ = 9.

**Grounded generation.** "Answer using the supplied context; if evidence is insufficient, say so; do not invent facts or citations; cite sources." Helps, does not guarantee.

**Evaluation (stage by stage).** Indexing (coverage), retrieval (P@k, R@k, MRR, nDCG), reranking (MRR, nDCG), generation (correctness, faithfulness, citation precision), system (latency, cost, abstention).
- P@k = rel in top k / k; R@k = rel in top k / all rel. 3 of 5 relevant, 4 exist ⇒ 0.6, 0.75.
- RR = 1/rank of first relevant; MRR = mean (ranks 1, 3, 2 ⇒ 0.611).
- nDCG = DCG/IDCG, DCG = Σ rel/log₂(i+1) (3,2,3,0,1 ⇒ 0.972).
- Faithfulness = supported claims / claims (3/4 = 0.75); answer relevance = addresses the question; context relevance = relevant share of retrieved context.

**Failures.** Bad parsing, bad chunking, retrieval miss, context overload, stale index, permission leak, unsupported synthesis. Debug: evidence retrieved? No → fix parse/chunk/retrieval. Yes → supported? No → fix context/prompt/generation.

**Advanced.** Query rewriting/multi-query, HyDE, hybrid + rerank, small-to-big, multi-hop, corrective/self-RAG, recency filters, graph RAG.

- **Exam:** For a diagnosis question write a table: symptom | stage | fix.
- **Trap:** Chunk count uses the stride (size − overlap), not the size.

## Two-hour revision

- RAG = retrieve + augment + generate; knowledge outside weights; update by re-indexing; citations.
- Pipelines: offline parse → chunk → embed → index; online rewrite → retrieve → rerank → context → grounded answer.
- Chunks = ⌈(N − overlap)/(size − overlap)⌉ (2,000/300/50 ⇒ 8). Context chunks = ⌊budget/chunk⌋ (4,096 − 300 − 500 over 350 ⇒ 9).
- P@k = hits/k; R@k = hits/all relevant; RR = 1/first-hit rank; nDCG = DCG/IDCG with log₂(i+1) discounts.
- Faithfulness = supported claims/claims; answer relevance; context relevance.
- Failures: parsing, chunking, retrieval miss, overload, stale index, permission leak, unsupported synthesis.
- **Exam:** Correct chunk retrieved but answer contradicts it ⇒ fix the prompt/generation; follow-up question ⇒ standalone query rewrite.
- **Trap:** Fine-tuning does not fix a retrieval miss; permissions go in retrieval, not after generation.

## Thirty-minute revision

- RAG = open-book LLM: retrieve, add to prompt, answer with citations.
- Fine-tuning changes behaviour; RAG supplies knowledge.
- Chunks = ⌈(N − overlap)/(size − overlap)⌉; 2,000/300/50 ⇒ 8.
- Chunks that fit = ⌊(window − prompt − answer)/chunk⌋; round down.
- P@k = hits/k; R@k = hits/total relevant; 2 of 5, 4 exist ⇒ 0.4, 0.5.
- MRR = mean of 1/first relevant rank; nDCG = DCG/IDCG.
- Faithfulness = claims supported by context / all claims.
- Write: symptom | stage | fix for every diagnosis part.
- Trap: a grounding prompt helps but does not guarantee a faithful answer.
