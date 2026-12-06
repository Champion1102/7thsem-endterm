# Evaluation, Accuracy Limits, Classification Metrics, Confusion Matrix, Precision ... - Revision

Source: https://my.newtonschool.co/course/v1os9nph20u7/assessment/nsotz7qu2zju
Date: 24 Aug 2026 (portal quiz list; the review page shows "Test Date Nov 30, 2026"). Questions: 8. Score shown: 12/30 XP.
(The portal truncates the title with "Precision ...".)

Q1. What is perturbation testing in NLP? (1 mark)
A. Retraining a model on a larger dataset to improve accuracy
B. Changing one word or phrase in an input to check whether the model's output changes as expected [correct]
C. Measuring how long a model takes to respond to each query
D. Adding noise to the training labels to prevent overfitting
Explanation: Perturbation testing deliberately alters a single element of the input (e.g., adding "not", swapping a synonym) to probe whether the model genuinely understands meaning or is just pattern-matching.

Q2. BERT's overall GLUE score is approximately 80.5%, yet its score on the CoLA task (grammatical correctness) is only 60.5%. What does this tell us? (1 mark)
A. BERT performs uniformly well across all language tasks
B. The overall GLUE average hides large variation in task-specific performance [correct]
C. CoLA is easier than SST-2 and BERT is over-fitted on it
D. A model's GLUE score is always higher than its individual task scores
Explanation: An average aggregates very different scores. BERT scores 93.5% on sentiment but only 60.5% on grammar. The headline number hides where the model is weak — the same way accuracy hides dangerous error types.

Q3. Which GLUE task tests whether a pronoun in a sentence refers to the correct noun — e.g., "The trophy didn't fit in the bag because it was too big. What is 'it'? (1 mark)
A. SST-2
B. CoLA
C. WNLI [correct]
D. QQP
Explanation: WNLI (Winograd NLI) tests pronoun resolution — understanding which entity a pronoun refers to. It is one of the hardest GLUE tasks at 65.1% for BERT

Q4. The router struggles on a rare regional complaint type it seldom saw during pretraining. Which failure category is this, and what is the fix? (2 marks)
A. An evaluation failure: switch the metric to per-class F1
B. An emergence failure: wait for the ability to appear at larger scale
C. A data-driven failure: the type was under-represented in pretraining, so add examples or domain data [correct]
D. An architectural failure: shorten the input to fit the context window
Explanation: Poor performance on something rarely seen in pretraining is a data-coverage gap, fixed by adding examples or domain data. A swaps the cause for a metric issue. B leans on emergence as an excuse to do nothing. D blames input length, which is the architectural failure, not a coverage problem.

Q5. A model scores 4/5 on simple negation ("not wonderful") but only 2/5 on twist-ending sentences. What conclusion is most justified? (2 marks)
A. The model fully understands language; twist endings are unfair test cases
B. The model has learned surface-level patterns for "not" but cannot compose meaning across a full sentence [correct]
C. The model's architecture is fundamentally broken and must be rebuilt
D. Adding more training data with the word "not" will fix the twist-ending failures
Explanation: Handling simple "not" suggests pattern recognition from training data, not genuine understanding. Twist endings require compositional reasoning across the whole sentence — a deeper capability the model lacks.

Q6. A sentiment model is trained almost entirely on English movie reviews. When tested on code-mixed Hindi-English text like "Movie toh bahut bakwaas thi but acting was fine", it predicts POSITIVE. How should this failure be classified? (2 marks)
A. Architectural (A) — transformer models cannot process non-English tokens
B. Data-driven (D) — the model was never trained on code-mixed Hindi-English data [correct]
C. Evaluation-based (E) — the test set used the wrong metric
D. Data-driven (D) — the training labels for English reviews were incorrect
Explanation: The architecture is capable of handling such text if trained on it. The failure is a data gap — the model never saw enough Hindi-English code-mixed examples. More such training data would fix it.

Q7. If 10% of the SST-2 benchmark's 872 sentences were replaced with sarcastic twist-ending sentences, and BERT currently gets 93% on the original set, what would most likely happen to BERT's SST-2 score and what does this reveal? (3 marks; scored 0/3, marked INCORRECT)
A. The score would remain at ~93% because BERT already understands sarcasm implicitly
B. The score would improve slightly because sarcasm is a simple linguistic pattern
C. The score would drop significantly, revealing that 93% reflects pattern-matching on easy inputs, not general language understaning [correct]
D. The score would drop, but this only shows that the model needs a larger context window [learner's answer, incorrect]
Explanation: Introducing sarcastic sentences exposes the model's reliance on easy surface patterns. The high benchmark score is an artefact of what the benchmark contains, not evidence of language understanding — the core lesson of Evaluation-based failures.

Q8. A bag-of-words classifier labels "not good" and "good" identically because it only counts word frequency. Even with 10× more training data, it would still fail. This is best classified as which failure type, and why? (3 marks)
A. Data-driven (D) — because more diverse data could overcome the word-order blindness
B. Evaluation-based (E) — because accuracy is the wrong metric for this task
C. Architectural (A) — because the model design has no mechanism to encode word order or position [correct]
D. Data-driven (D) — because the training set lacked negation examples
Explanation: A bag-of-words model discards word order by design. No amount of additional data can compensate — the architecture has no slot for positional information. This is a fundamental design limit, i.e., an Architectural failure.
