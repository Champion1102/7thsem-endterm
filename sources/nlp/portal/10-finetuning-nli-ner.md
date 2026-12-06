# Transformers Finetuning, NLI/NER, Layer Probing - Revision

Source: https://my.newtonschool.co/course/v1os9nph20u7/assessment/4rqvt2pi86lk
Date: 5 Oct 2026 (portal quiz list; the review page shows "Test Date Nov 30, 2026"). Questions: 3. Score shown: 4/8 XP.

Q1. Why does BERT often predict a different word when the right-hand context of a sentence is removed? (1 mark)
A. Because BERT only reads text from left to right.
B. Because BERT uses both left and right context to predict masked words. [correct]
C. Because BERT randomly changes its predictions.
D. Because BERT ignores masked tokens during inference.
Explanation: BERT is a bidirectional Transformer, meaning it considers both the words before and after the masked token. When the right-hand context is removed, BERT loses important information, so its prediction may change.

Q2. What is the primary purpose of the [CLS] token in BERT? (1 mark)
A. It separates two sentences.
B. It marks the end of a sentence.
C. It stores a summary representation of the entire input for classification tasks. [correct]
D. It replaces unknown words.
Explanation: The [CLS] token is added at the beginning of every input sequence. After passing through all Transformer layers, its final embedding acts as a summary of the whole sentence and is commonly used for tasks such as sentiment analysis, spam detection, and document classification.

Q3. Why is per-entity F1-score preferred over overall token accuracy when evaluating a Legal Named Entity Recognition (NER) model? (2 marks)
A. Because token accuracy always gives lower values.
B. Because F1-score measures training speed.
C. Because overall accuracy can be high even if important entities such as STATUTE are predicted incorrectly. [correct]
D. Because F1-score ignores false positives.
Explanation: In NER datasets, most tokens are labeled O (Outside). A model that predicts O for almost every token can achieve high overall accuracy while failing to detect important legal entities like PER, ORG, LOC, and STATUTE. Therefore, per-entity Precision, Recall, and F1-score provide a much more meaningful evaluation of model performance.
