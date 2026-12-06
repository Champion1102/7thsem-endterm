# Positional Encoding, Transformer Limits, Quadratic Wall, Compositionality - Revision

Source: https://my.newtonschool.co/course/v1os9nph20u7/assessment/0lgs0q13p0di
Date: 23 Sep 2026 (portal quiz list; the review page shows "Test Date Nov 30, 2026"). Questions: 4. Score shown: 11/22 XP.

Q1. The worksheet shows sequence lengths 16, 64, and 256 tokens with attention entry counts 256, 4096, and 65536. When sequence length grows 16 times (from 16 to 256 tokens), by what factor do attention entries grow? (2 marks)
A. 16 times, because entries grow linearly with sequence length
B. 256 times, because entries grow as length squared and 16 squared equals 256 [correct]
C. 64 times, because entries grow as length to the power of 1.5 in standard self-attention
D. 4 times, because each doubling of length only doubles the number of new attention links added
Explanation: Entries equal n squared. At n equal to 16, entries equal 256. At n equal to 256, entries equal 65536. The ratio is 65536 divided by 256 which equals 256, confirming the quadratic relationship: multiplying length by k multiplies entries by k squared. The worksheet states this directly: '16x the length is 256x the entries.' Option A assumes linear growth, which would give 16 times, not 256. Option C invents a 1.5 exponent that has no basis in the all-pairs formulation. Option D would hold only for a linear chain where each new token links only to its neighbour.

Q2. A 5-page court judgement is fed to the Transformer Legal NER tagger. The key party entity appears only on page 1, but after truncation the model never sees that page and misses the entity entirely. The worksheet classifies this as which failure type, and why? (3 marks)
A. Architectural and Data-driven combined: the context cap is architectural because the quadratic wall forces a length limit, but chunking or retrieval is a data-pipeline choice that can partially compensate by fetching the relevant section [correct]
B. Evaluation alone: the F1 metric does not break down errors by entity position in the document, so the truncation problem is invisible to the team
C. Data-driven alone: fine-tuning on longer annotated judgements would teach the model not to truncate early entities
D. Architectural alone: no retrieval or chunking strategy can recover a dropped entity once the document has been truncated
Explanation: The worksheet's failure table labels the context cap as 'A / D: wall caps length (A); chunking/retrieval can help (D)'. The quadratic wall forcing the length limit is an immovable Architectural constraint, but the choice of how to segment or retrieve relevant document sections is a Data-pipeline decision that can partially compensate. Option B is wrong: the Evaluation gap exists but is not the cause of the dropped entity. Option C is wrong: more training data does not change the context window imposed by quadratic cost. Option D overstates the Architectural label; the worksheet explicitly notes that retrieval is a partial fix.

Q3. The Legal NER tagger consistently mis-tags the phrase 'IPC Section 302 read with Article 21', joining two statutes in a pattern rarely seen in training. The worksheet classifies this as which failure type? (3 marks)
A. Data-driven alone: adding more joined-statute examples to the training set fully resolves the mis-tag
B. Evaluation: the metric reports one accuracy number across all entity types, masking failure on joined statutes
C. Architectural (compositionality gap): the model memorises statute patterns it has seen rather than composing a rule for any novel join; more data only partially helps because the core failure is pattern-matching, not rule-learning [correct]
D. Evaluation and Data-driven combined: reporting per-class F1 and adding joined-statute examples together fully resolve the issue
Explanation: The worksheet's failure table classifies this as Architectural (compositionality gap): 'memorises combinations, not the rule'. It also notes 'more data helps a bit (cover more combinations), but the core is architectural'. Option A overstates the data fix: covering every possible statute join in training data is practically impossible, and the model would still fail on unseen joins. Option B is a separate, valid concern about metric design but is not the root cause of the mis-tag. Option D inherits Option A's error; the metric fix is good practice but the data fix is only partial.

Q4. A team proposes three remedies for their Legal NER tagger's failures on long judgements: (i) annotate and add more long judgements to training, (ii) replace standard attention with a linear-complexity variant, (iii) report F1 broken down by judgement-length bucket. Which assignment of fix to failure type is correct? (3 marks)
A. Fix (i) addresses Data-driven gaps such as rare entity types; fix (ii) addresses the Architectural quadratic wall; fix (iii) addresses the Evaluation gap where a single aggregate metric hides length-dependent failures [correct]
B. Fix (i) addresses the Architectural wall because more data teaches the model to be more efficient at long lengths; fix (ii) is an Evaluation change; fix (iii) is an Architectural fix
C. All three fixes address the same Architectural failure because the root cause of every failure in long documents is the quadratic cost
D. Fixes (ii) and (iii) both address Evaluation issues because they change how the model is assessed; fix (i) is the only true Architectural fix because it changes the input distribution
Explanation: The A/D/E framework maps each fix to its failure type: adding annotated data targets Data-driven gaps (rare or unseen patterns), changing the architecture to linear complexity targets the Architectural quadratic wall, and refining the metric targets the Evaluation gap. Option B misclassifies fix (i) as Architectural; data volume does not change computational complexity. Option C wrongly collapses all failures to the quadratic wall; the metric gap and data gaps are distinct. Option D mislabels fix (ii) as Evaluation; replacing the attention mechanism is an Architectural decision, not a measurement decision.
