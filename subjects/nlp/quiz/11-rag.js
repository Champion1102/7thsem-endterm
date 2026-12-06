window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'nlp-11-01', block: '11', topic: 'Limitations of LLMs and the need for RAG', skill: 'explain', type: 'mcq',
    prompt: 'A university updates its attendance policy every semester. Why is RAG preferred over fine-tuning to keep an assistant’s answers current?',
    options: [
      'RAG retrieves the current documents at question time, so an update only needs re-indexing, and answers can cite the source',
      'Fine-tuning cannot change a model’s behaviour at all',
      'RAG permanently writes the new policy into the model weights',
      'RAG removes the need for any evaluation'
    ],
    answer: 0,
    why: 'RAG keeps knowledge outside the model: update the document, re-index, and the next answer uses it with a citation. Fine-tuning would need another training run per change and has no built-in citations [LLM Notes p. 13 §4.9].',
    wrong: {
      1: 'Fine-tuning does change behaviour, format and style; it is just a poor way to keep frequently changing facts current.',
      2: 'RAG changes no weights. It supplies evidence in the prompt at inference time.',
      3: 'Every stage of a RAG system still has to be evaluated (Recall@k, faithfulness, and so on).'
    },
    source: 'LLM Notes p. 11 §4.1, p. 13 §4.9; checkpoint p. 14'
  },
  {
    id: 'nlp-11-02', block: '11', topic: 'Introduction to RAG', skill: 'recognize', type: 'mcq',
    prompt: 'Which sentence best states the difference between fine-tuning and RAG?',
    options: [
      'Fine-tuning supplies what the model should consult; RAG changes how it responds',
      'Fine-tuning changes how the model responds; RAG supplies what it should consult',
      'Both change the model parameters, but RAG uses fewer of them',
      'RAG is a kind of LoRA adapter'
    ],
    answer: 1,
    why: 'The instructor’s rule of thumb: fine-tuning changes parameters (behaviour, format, style); RAG adds external context at inference (current or private knowledge). They can be combined [LLM Notes p. 13].',
    wrong: {
      0: 'This swaps the two. Consulting documents at question time is RAG; changing response behaviour is fine-tuning.',
      2: 'RAG changes no parameters; only the prompt context changes.',
      3: 'LoRA is a parameter-efficient fine-tuning method. RAG adds retrieved text to the prompt.'
    },
    source: 'LLM Notes p. 13 §4.9'
  },
  {
    id: 'nlp-11-03', block: '11', topic: 'RAG Architecture', skill: 'recognize', type: 'mcq',
    prompt: 'Which sequence is the RAG <b>offline indexing</b> pipeline?',
    options: [
      'Question → retrieve top-k → rerank → LLM answer → citations',
      'Source files → parse and clean → chunk → embed → search index',
      'Chunk → generate → embed → parse',
      'Embed the question → fine-tune → deploy'
    ],
    answer: 1,
    why: 'Indexing prepares the documents once (and on every update): parse and clean, chunk, embed, store in the index [LLM Notes p. 11 §4.2].',
    wrong: {
      0: 'That is the online question-answering pipeline, run for every question.',
      2: 'Parsing must come first, and generation is not part of indexing.',
      3: 'RAG does not fine-tune; indexing works on the documents, not on the question.'
    },
    source: 'LLM Notes p. 11 §4.2'
  },
  {
    id: 'nlp-11-04', block: '11', topic: 'Document Ingestion and Preprocessing', skill: 'explain', type: 'mcq',
    prompt: 'A policy PDF is a scanned image and its fee table is flattened into a jumble of numbers. Retrieval for fee questions fails even with the best embedding model. Why?',
    options: [
      'The embedding dimension is too small',
      'Poor parsing produces poor retrieval regardless of embedding quality: the text and table structure never reached the index correctly',
      'The overlap is too large',
      'The LLM temperature is too high'
    ],
    answer: 1,
    why: 'If ingestion and parsing lose the text or the table structure, there is nothing correct to embed or retrieve [LLM Notes p. 11 §4.3]. Fix: OCR, structure-aware parsing that preserves tables.',
    wrong: {
      0: 'No embedding size can recover text that was never extracted.',
      2: 'Overlap affects boundaries between chunks, not whether the text was extracted.',
      3: 'Temperature affects generation; the failure here happens before retrieval.'
    },
    source: 'LLM Notes p. 11 §4.3'
  },
  {
    id: 'nlp-11-05', block: '11', topic: 'Chunk Size and Overlap', skill: 'produce', type: 'input',
    prompt: 'A document has 2,000 tokens. The chunk size is 300 tokens and the overlap is 50 tokens (the last chunk may be shorter). How many chunks are created?',
    accept: ['8'],
    why: 'Stride = 300 − 50 = 250. Chunks = ⌈(2,000 − 50)/250⌉ = ⌈7.8⌉ = 8. The starts are 0, 250, …, 1,750; the last chunk has 250 tokens.',
    source: 'Sample Paper Section B Q16(a)'
  },
  {
    id: 'nlp-11-06', block: '11', topic: 'Document Chunking Strategies', skill: 'recognize', type: 'mcq',
    prompt: 'A lab manual has numbered sections, step lists and fee tables. Fixed 300-token chunks often cut a table in half or separate a step list from its heading. Which chunking strategy fits best?',
    options: [
      'Fixed-size chunks with no overlap',
      'Structure-aware chunking that respects sections, tables and lists',
      'One chunk per whole manual',
      'Random splits, so every chunk has the same length'
    ],
    answer: 1,
    why: 'Structure-aware chunking respects sections, tables, code or page structure, which is what manuals and reports need [LLM Notes p. 11 §4.3].',
    wrong: {
      0: 'Fixed-size splitting is the simple baseline that is causing the problem: it ignores where tables and sections end.',
      2: 'One huge chunk dilutes relevance and does not fit the context window.',
      3: 'Random splits ignore meaning and structure, so evidence is cut at arbitrary points.'
    },
    source: 'LLM Notes p. 11 §4.3'
  },
  {
    id: 'nlp-11-07', block: '11', topic: 'Context Construction and Prompt Augmentation', skill: 'produce', type: 'mcq',
    prompt: 'An LLM has a 4,096-token context window. The prompt template and question use 300 tokens, 500 tokens are reserved for the answer, and each retrieved chunk has 350 tokens. What is the maximum number of chunks that fit?',
    options: ['8', '9', '10', '11'],
    answer: 1,
    why: 'Available = 4,096 − 300 − 500 = 3,296. ⌊3,296 / 350⌋ = ⌊9.42⌋ = 9. Always round down.',
    wrong: {
      0: '8 chunks use only 2,800 tokens; a 9th still fits (3,150 ≤ 3,296).',
      2: '10 chunks need 3,500 tokens, more than the 3,296 available. 9.42 rounds down.',
      3: '11 forgets to subtract the template and the answer reserve: 4,096/350 ≈ 11.7.'
    },
    source: 'Sample Paper Section A Q36'
  },
  {
    id: 'nlp-11-08', block: '11', topic: 'Query Processing', skill: 'recognize', type: 'mcq',
    prompt: 'In a multi-turn RAG chatbot the user asks “And what is its price?” after discussing a laptop model, and retrieval returns irrelevant chunks. What is the best fix?',
    options: [
      'Increase the chunk overlap',
      'Embed only the last message exactly as typed',
      'Lower the generation temperature',
      'Rewrite the query using the conversation history into a standalone question before retrieval'
    ],
    answer: 3,
    why: '“its” has no meaning without the history. Rewriting into “What is the price of (laptop model)?” gives the retriever a searchable query [LLM Notes p. 12 §4.4 Step 1].',
    wrong: {
      0: 'Overlap changes how documents are split; the problem is the vague query.',
      1: 'That is what is already failing: “And what is its price?” contains no product name.',
      2: 'Temperature acts after retrieval, on generation; irrelevant chunks stay irrelevant.'
    },
    source: 'Sample Paper Section A Q38'
  },
  {
    id: 'nlp-11-09', block: '11', topic: 'Grounded Response Generation', skill: 'recognize', type: 'mcq',
    prompt: 'The retrieved chunks contain the correct passage, but the generated answer contradicts it. Which stage should be fixed first?',
    options: [
      'ANN index: increase the number of probes',
      'Prompt augmentation / generation: instruct the model to answer only from the context and cite it',
      'Embedding model: increase the vector dimension',
      'Chunking: reduce the chunk size'
    ],
    answer: 1,
    why: 'Retrieval succeeded (the evidence is in the context), so the failure is in generation. Ground the prompt, require citations and verify claims [LLM Notes p. 18].',
    wrong: {
      0: 'More probes help find missed vectors; here the right passage was already retrieved.',
      2: 'The embedding model only affects retrieval, which already worked.',
      3: 'Chunking also affects retrieval; the passage reached the prompt intact.'
    },
    source: 'Sample Paper Section A Q37'
  },
  {
    id: 'nlp-11-10', block: '11', topic: 'RAG Evaluation', skill: 'produce', type: 'mcq',
    prompt: 'A retriever returns 5 chunks, of which 2 are relevant; 4 relevant chunks exist in the corpus. What are Precision@5 and Recall@5?',
    options: [
      'Precision@5 = 0.4 and Recall@5 = 1.0',
      'Precision@5 = 0.2 and Recall@5 = 0.5',
      'Precision@5 = 0.5 and Recall@5 = 0.4',
      'Precision@5 = 0.4 and Recall@5 = 0.5'
    ],
    answer: 3,
    why: 'Precision@5 = relevant retrieved / k = 2/5 = 0.4. Recall@5 = relevant retrieved / all relevant = 2/4 = 0.5.',
    wrong: {
      0: 'Recall 1.0 would need all 4 relevant chunks in the top 5; only 2 were found.',
      1: 'Precision divides the 2 hits by k = 5, giving 0.4, not 0.2.',
      2: 'This swaps the denominators: precision divides by k = 5, recall by the 4 relevant chunks.'
    },
    source: 'Sample Paper Section A Q39'
  },
  {
    id: 'nlp-11-11', block: '11', topic: 'Reranking', skill: 'produce', type: 'mcq',
    prompt: 'For two queries, the first relevant passage is at ranks 3 and 4 after first-stage retrieval. After a cross-encoder reranker it is at ranks 1 and 2. What is the MRR before and after reranking?',
    options: [
      'Before 0.292, after 0.750',
      'Before 3.5, after 1.5',
      'Before 0.583, after 1.500',
      'Before 0.250, after 0.500'
    ],
    answer: 0,
    why: 'Before: (1/3 + 1/4)/2 = 0.583/2 = 0.292. After: (1/1 + 1/2)/2 = 0.75. MRR (and nDCG) measure whether reranking moved useful passages up [LLM Notes p. 13 §4.7].',
    wrong: {
      1: 'These are average ranks. MRR averages the reciprocals 1/rank.',
      2: 'These are the sums of reciprocal ranks; divide by the 2 queries.',
      3: 'These use only the second query (1/4 and 1/2). MRR averages over both queries.'
    },
    source: 'new'
  },
  {
    id: 'nlp-11-12', block: '11', topic: 'RAG Evaluation', skill: 'produce', type: 'mcq',
    prompt: 'The top 5 results have graded relevance 3, 2, 3, 0, 1 (no other relevant chunks exist). Using DCG = Σ relᵢ / log₂(i + 1), what is nDCG@5? (log₂ values: 1, 1.585, 2, 2.322, 2.585.)',
    options: ['0.972', '0.737', '1.000', '6.149'],
    answer: 0,
    why: 'DCG = 3 + 2/1.585 + 3/2 + 0 + 1/2.585 = 3 + 1.262 + 1.5 + 0.387 = 6.149. Ideal order 3, 3, 2, 1, 0: IDCG = 3 + 1.893 + 1 + 0.431 = 6.323. nDCG = 6.149/6.323 = 0.972.',
    wrong: {
      1: '0.737 is the binary nDCG of a different list (R N R N R with 4 relevant). Use the graded values here.',
      2: 'nDCG = 1 only for the ideal order. Here the 3 at rank 3 should be above the 2 at rank 2.',
      3: '6.149 is the DCG itself. nDCG divides it by the ideal DCG, 6.323.'
    },
    source: 'new'
  },
  {
    id: 'nlp-11-13', block: '11', topic: 'RAG Evaluation', skill: 'explain', type: 'mcq',
    prompt: 'Retrieved policy: “Final project evaluation attendance is mandatory. Rescheduling requires written approval from the course coordinator.” Answer: “Attendance is mandatory, rescheduling needs written approval from the coordinator, and internship students are automatically exempt.” Splitting the answer into 4 claims, what is its faithfulness?',
    options: ['1.00', '0.75', '0.50', '0.25'],
    answer: 1,
    why: 'Claims: attendance mandatory ✓, written approval ✓, from the coordinator ✓, automatic internship exemption ✗. Faithfulness = supported / all = 3/4 = 0.75 [LLM Notes p. 16 §5.8].',
    wrong: {
      0: 'The internship exemption is not in the retrieved policy, so not every claim is supported.',
      2: 'Only one of the four claims is unsupported; three are in the context.',
      3: '0.25 is the unsupported-claim rate (1/4), not faithfulness.'
    },
    source: 'LLM Notes p. 16 §5.8 (adapted)'
  },
  {
    id: 'nlp-11-14', block: '11', topic: 'Embedding Generation and Vector Indexing', skill: 'explain', type: 'mcq',
    prompt: 'A team switches to a new, better embedding model for queries but keeps the chunk vectors made by the old model. Retrieval quality collapses. Why?',
    options: [
      'Vectors from different embedding models live in different spaces, so query and chunk vectors are not comparable; the corpus must be re-embedded',
      'The new model produces sparse vectors',
      'The chunk overlap is now too small',
      'Cosine similarity only works with the old model'
    ],
    answer: 0,
    why: 'Each chunk vector must come from the same (compatible) model as the query vector. Record the embedding model version, and regenerate the vectors whenever the model changes [LLM Notes p. 12 §4.3 Step 4].',
    wrong: {
      1: 'Both models produce dense vectors; the problem is that their coordinates mean different things.',
      2: 'Overlap did not change; the vectors did.',
      3: 'Cosine works with any model, but only between vectors of the same model.'
    },
    source: 'LLM Notes p. 12 §4.3 Step 4'
  },
  {
    id: 'nlp-11-15', block: '11', topic: 'RAG Limitations and Failure Analysis', skill: 'recognize', type: 'mcq',
    prompt: 'A RAG assistant gives a correct-sounding answer but cites last year’s fee policy, although this year’s version was published a month ago. Which failure is this, and what is the fix?',
    options: [
      'Context overload: retrieve fewer chunks',
      'Stale index: re-ingest updated sources, remove superseded versions and filter or rerank by date',
      'Permission leak: add access control',
      'Bad chunking: increase the overlap'
    ],
    answer: 1,
    why: 'The new document was never (re-)ingested or the old one was not removed, so retrieval can only find the outdated policy [LLM Notes p. 13 §4.8].',
    wrong: {
      0: 'Context overload buries good evidence among many chunks; here the right evidence is not in the index at all.',
      2: 'A permission leak shows restricted content to the wrong user; nothing restricted is involved here.',
      3: 'Overlap cannot retrieve a document that was never indexed.'
    },
    source: 'Sample Paper Section B Q16(b)(i)'
  },
  {
    id: 'nlp-11-16', block: '11', topic: 'Dense, Sparse and Hybrid Retrieval', skill: 'explain', type: 'mcq',
    prompt: 'Why must access control be applied during retrieval rather than after the answer is generated?',
    options: [
      'Because filtering after generation is slower',
      'Because once a restricted chunk is in the prompt, the LLM may reveal its content and no instruction can reliably stop it',
      'Because access control improves cosine similarity',
      'Because the LLM cannot read metadata'
    ],
    answer: 1,
    why: 'Retrieval decides what text the model sees. A restricted chunk in the context can leak into the answer, so permissions must filter candidates before they reach the prompt [LLM Notes p. 12 §4.4, p. 13 §4.8].',
    wrong: {
      0: 'Speed is not the reason; the risk is leaking restricted content.',
      2: 'Permissions filter results; they do not change similarity scores.',
      3: 'The point is not what the LLM can read but what it must never be shown.'
    },
    source: 'LLM Notes checkpoint p. 14'
  },
  {
    id: 'nlp-11-17', block: '11', topic: 'Advanced RAG Concepts', skill: 'recognize', type: 'mcq',
    prompt: 'Questions like “Which course coordinator approves rescheduling for the course taught by Dr Rao?” need one fact to find another. Which advanced RAG technique targets this?',
    options: [
      'Multi-hop (iterative) retrieval: retrieve, read, form a follow-up query, retrieve again',
      'Larger chunk overlap',
      'Removing the reranker',
      'Lowering top-k to 1'
    ],
    answer: 0,
    why: 'The first retrieval finds which course Dr Rao teaches; a second query uses that to find the coordinator. One-shot retrieval often misses the second fact.',
    wrong: {
      1: 'Overlap only helps facts cut at chunk boundaries, not facts in two different documents.',
      2: 'Removing the reranker lowers precision and does nothing for a two-step question.',
      3: 'Top-1 makes it even less likely that both facts are retrieved.'
    },
    source: 'new (related: Sample Paper Section B Q16(c))'
  },
  {
    id: 'nlp-11-18', block: '11', topic: 'RAG Implementation Workflow', skill: 'recognize', type: 'mcq',
    prompt: 'In the online answering code <pre>candidates = vector_store.search(embed(question), top_k=10)\nranked = rerank(question, candidates)\ncontext = select_context(ranked, token_budget=3000)\nprompt = build_grounded_prompt(question, context)\nresponse = llm.generate(prompt)\nreturn attach_citations(response, context)</pre>why is <code>context</code> passed to <code>attach_citations</code>?',
    options: [
      'Because the chunks in the context carry source and page metadata, which turn the answer’s claims into citations',
      'Because the LLM must be called a second time with the same context',
      'Because the context is used to re-embed the question',
      'Because citations are generated from the vector index, not from the chunks'
    ],
    answer: 0,
    why: 'During indexing every record stored text, source and page with its vector. The selected context keeps that metadata, so the answer can cite exactly the chunks it was given [LLM Notes p. 12 §4.5].',
    wrong: {
      1: 'There is one generation call; attaching citations uses the metadata already in the context.',
      2: 'The question was embedded once, at the search step.',
      3: 'Citations must point to the chunks actually given to the LLM, and those are in the context.'
    },
    source: 'LLM Notes p. 12 §4.5'
  }
);
