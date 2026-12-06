# Negation, Coreference, Sarcasm, A/D/E - Revision

Source: https://my.newtonschool.co/course/v1os9nph20u7/assessment/gpfa4pcikwvo
Date: 14 Sep 2026 (portal quiz list; the review page shows "Test Date Nov 30, 2026"). Questions: 5. Score shown: 12/24 XP.

Q1. A model achieves:
Accuracy = 97%
Fraud Recall = 38%
Which failure type is most likely being overlooked? (2 marks)
A. Architectural
B. Evaluation [correct]
C. Data-Driven
D. Optimization
Explanation: Overall accuracy hides poor performance on fraud complaints. The issue lies in evaluation metrics, not necessarily in the model itself.

Q2. Which complaint is MOST likely to expose a Coreference limitation? (2 marks)
A. "I did not receive my refund."
B. "Excellent service, my account is frozen again."
C. "The bank said it would reverse it, but it never did." [correct]
D. "My UPI transaction failed."
Explanation: There are multiple occurrences of "it", and understanding what each pronoun refers to requires tracking entities throughout the sentence.

Q3. A model sees these sentences as highly similar:
"The account credited the card."
"The card credited the account."
What important information has been lost? (2 marks)
A. Sentiment
B. Negation
C. Entity recognition
D. Word order [correct]
Explanation: The same words appear in both sentences, but the subject and object are swapped. Ignoring word order causes the model to miss the difference.

Q4. Which statement BEST explains why ELMo improves over Word2Vec but still cannot fully solve sentence understanding? (3 marks)
A. ELMo uses smaller embeddings.
B. ELMo removes context information.
C. ELMo provides contextual word vectors but does not fully model all sentence-level reasoning. [correct]
D. ELMo ignores neighboring words.
Explanation: ELMo generates contextual embeddings, meaning a word's vector changes according to its context. However, it can still struggle with deeper reasoning tasks involving negation, sarcasm, long-range dependencies, and complex discourse understanding.

Q5. Suppose a complaint router fails on: "I never received the refund that was promised." even after adding thousands of similar examples. Which conclusion is MOST justified? (3 marks)
A. The issue is likely architectural and requires a model that explicitly captures sentence structure. [correct]
B. More data alone will certainly solve the problem.
C. Tokenization is the primary issue.
D. The complaint is too short.
Explanation: If the failure persists despite abundant training data, the problem is unlikely to be data scarcity. The model may lack the architectural capability to correctly represent negation and sentence-level meaning, requiring a more sophisticated sequential model such as an RNN or Transformer.
