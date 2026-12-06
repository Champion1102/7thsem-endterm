# Fundamental Limits, BERT, Masked LM - Revision

Source: https://my.newtonschool.co/course/v1os9nph20u7/assessment/3ptb8iedad1e
Date: 28 Sep 2026 (portal quiz list; the review page shows "Test Date Nov 30, 2026"). Questions: 1. XP shown in the quiz list: 3/6.

Q1. BERT is deeply bidirectional; GPT predicts the next token left-to-right. A student argues BERT is strictly superior because it uses more context. The worksheet's bridge note hints otherwise. What is the strongest principled counter-argument? (3 marks)
A. GPT is strictly superior because larger model scale compensates for directionality limitations
B. BERT's bidirectionality is irrelevant because all modern NLP systems use the same attention mechanism
C. Auto-regressive text generation requires conditioning only on past tokens; attending to future tokens at inference time is impossible, so BERT's pretraining objective fundamentally mismatches generation tasks — left-to-right GPT is the correct architectural prior for generation [correct]
D. BERT is superior for generation too, because a larger [CLS] vector can be decoded into a full sentence
Explanation: 'BERT fills blanks (bidirectional, great for understanding). GPT instead predicts the next word (left-to-right, great for generation).' The architectural argument: during auto-regressive generation, token t+1 has not yet been produced — it cannot be attended to. BERT's MLM pretraining assumed all positions exist simultaneously (bidirectional context). At generation inference time, future tokens do not exist, creating a train-inference mismatch. GPT's causal (left-to-right) attention mask perfectly matches the sequential nature of text generation. Task type determines the correct architectural prior: BERT-style bidirectionality for understanding (classification, NER, QA); GPT-style causal generation for text synthesis.
