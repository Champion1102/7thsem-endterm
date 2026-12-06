# CBOW, Skip-gram, Training, t-SNE, GloVe, Averaging, ELMo, OOV, Contextual Embedd ... - Revision

Source: https://my.newtonschool.co/course/v1os9nph20u7/assessment/bws6ple929jg
Date: 2 Sep 2026 (portal quiz list; the review page shows "Test Date Nov 30, 2026"). Questions: 5. Score shown: 12/24 XP.
(The portal truncates the title with "Contextual Embedd ...".)

Q1. (2 marks)
```
Static:     vectors per word = One, fixed           | Knows the sentence? No
Contextual: vectors per word = One per occurrence   | Knows the sentence? Yes
```
A new bank complaint arrives: "Please credit my account for the reversed UPI charge."
For which TWO words would a contextual model produce the most meaningfully different vectors compared with a static model, and why?
A. 'please' and 'my' — function words are the hardest for static models to represent.
B. 'credit' and 'charge' — both are polysemous in banking contexts; 'credit' means add funds (not a card type here) and 'charge' means a fee (not battery or legal accusation); a contextual model reads the surrounding words to pick the right sense. [correct]
C. 'reversed' and 'UPI' — these are rare domain words that GloVe likely does not have.
D. 'account' and 'for' — prepositions are systematically under-represented in static embeddings.
Explanation: 'credit' and 'charge' are the worksheet's own exemplar polysemous words. In this sentence, 'credit' clearly means adding funds (not a card type), and 'charge' means a fee. A static model gives each the same blended average regardless; a contextual model shapes the vector from 'account', 'reversed', 'UPI' etc. to land closer to the correct sense. 'please' / 'my' (A) are function words with stable, low-variance meanings. 'reversed' / 'UPI' (C) are not polysemous — they have one dominant sense in banking; OOV risk is a separate issue from polysemy. 'for' (D) is a preposition with narrow contextual variability.

Q2. 'You see the shop board "RuPay" for the first time. You have never met the word, yet you read it by sounding out the pieces — Ru + Pay.'
Which property of ELMo does this analogy map onto, and what would be the consequence if this property were removed? (2 marks)
A. It maps onto ELMo's bidirectional reading. Without it, 'RuPay' would require left-to-right context to be understood.
B. It maps onto ELMo's character-level word encoder. Without it, any unseen word like 'RuPay' or 'GST2024' would be represented as [UNK] — a meaningless zero or random vector — breaking the OOV advantage ELMo shares with BPE tokenisation from L4. [correct]
C. It maps onto ELMo's multi-layer blending. Without it, the sense of 'RuPay' could not be contextualised.
D. It maps onto ELMo's language model pre-training objective. Without pre-training, 'RuPay' would be [UNK].
Explanation: The analogy directly states 'you read it by sounding out the pieces' — this is character decomposition, not bidirectionality or layer blending. ELMo's character CNN builds an initial word vector from raw characters before any LSTM context is applied, so every word — seen or unseen — gets a starting representation. Removing this component forces the model to look up 'RuPay' in its vocabulary and fail. This is the same OOV win BPE provides at the tokenisation level (L4 connection). A describes bidirectionality (the voice-note analogy). C describes layer blending. D is partially true but conflates pre-training objective with character encoding.

Q3. 'On our small bank-routing data, contextual embeddings: (b) may not beat static much — the real win is telling word senses apart.'
A teammate challenges this, arguing: 'If contextual embeddings truly separate word senses better, macro-F1 MUST improve.' Give the most precise rebuttal. (2 marks)
A. The teammate is correct — improved word-sense separation always increases macro-F1.
B. The contextual model's sense separation benefit only appears on datasets with more than 500 examples.
C. Macro-F1 is the wrong metric; using accuracy would reveal the contextual advantage.
D. Macro-F1 on a 17-row test set has variance so high that a genuine 10-point sense-separation improvement could easily be masked by noise; additionally, if team keywords are already unambiguous in this corpus (ATM, UPI, OTP appear only in their respective team complaints), sense separation adds no classification signal. [correct]
Explanation: Two independent reasons explain why better sense separation ≠ higher macro-F1 here: (1) Statistical noise: ~17 test samples give confidence intervals of ±0.08–0.12; a true improvement of even 0.05–0.08 from sense disambiguation is below the noise floor. (2) Redundancy: the dominant team signals (ATM, UPI, OTP, EMI) are monosemous in this banking corpus — they appear in exactly one team's complaints. Sense disambiguation of 'credit' or 'charge' affects a small minority of ambiguous complaints. Both conditions must hold for macro-F1 to be insensitive to a real improvement. A is the teammate's flawed claim. C is wrong — macro-F1 is the correct metric for imbalanced multi-class. D introduces an arbitrary threshold. [Note: the explanation's letters do not match the displayed order; the "arbitrary threshold" option is B here.]

Q4. 'For the final Bank Complaint Router, would you ship static or contextual embeddings? Weigh accuracy gain against speed and cost.'
A team proposes a hybrid: use static GloVe-average for 90% of complaints (those containing unambiguous team keywords: ATM, UPI, OTP, EMI) and route the remaining 10% through BERT contextual encoding. Evaluate this design on three dimensions: accuracy, latency, and robustness. (3 marks)
A. The hybrid is strictly worse than using BERT for all complaints, because it introduces a routing decision before the main classifier.
B. The hybrid is well-reasoned: (1) Accuracy — unambiguous keyword complaints are correctly routed by GloVe with near-100% precision, so BERT adds no benefit there; the ambiguous 10% (containing 'charge', 'credit', 'block') benefits from BERT's sense disambiguation. (2) Latency — 90% of complaints incur only GloVe lookup + LR inference (microseconds); only 10% pay the BERT forward-pass cost (~50–200 ms). (3) Robustness risk — the keyword detector that routes the 10% is itself a potential failure point: new complaint phrasings without expected keywords may be mis-routed to the GloVe path, silently degrading accuracy. [correct]
C. The hybrid is purely good — it has no weaknesses compared with pure BERT or pure GloVe.
D. The hybrid is not viable because BERT and GloVe produce vectors of different dimensions that cannot be used with the same Logistic Regression classifier.
Explanation: This is a systems engineering trade-off question. (1) Accuracy: the key insight is that GloVe is sufficient when team membership is determined by monosemous keywords; BERT's additional cost only helps where polysemy matters. (2) Latency: by design, 90% of traffic avoids BERT, dramatically reducing mean response time — appropriate for a ≤50 ms SLA. (3) Robustness: the keyword classifier introduces a new failure mode. If a complaint says 'my card payment keeps being declined' without 'ATM'/'UPI' keywords, it may be incorrectly sent to GloVe, where 'payment' and 'card' might both misfire. This robustness concern is real and must be addressed in deployment monitoring. A ignores the latency argument. C is wrong — the robustness risk in (3) is genuine. D is false: the two paths use separate classifiers OR the same LR with separate vector spaces, which is architecturally straightforward.

Q5. 'A Hindi-English complaint is mis-routed.' Classification: Data-driven (D).
A student proposes that switching the tokeniser from BPE (trained on English) to ELMo's character CNN would fix this failure and re-classifies it as Architectural (A). Evaluate this re-classification. (3 marks)
A. The re-classification is correct — ELMo's character CNN handles any language by construction, so the failure is Architectural.
B. The re-classification is correct — the worksheet's D classification is wrong.
C. The re-classification is wrong — character CNNs cannot process non-ASCII characters at all, so the failure remains Architectural.
D. The re-classification is partially correct but conflates two separate issues: (1) the TOKENISATION of Hindi characters (addressable by a character-level encoder) is Architectural; (2) the SEMANTIC understanding of Hindi grammar and vocabulary (e.g., 'nahi' meaning 'not', 'mera' meaning 'my') requires a model pre-trained on Hindi or code-mixed data — this remains Data-driven. Switching to a character CNN prevents [UNK] but does not give the model semantic knowledge of Hindi; the dominant cause of mis-routing is still Data-driven. [correct]
Explanation: A character CNN prevents [UNK] for Hindi transliteration (Latin script) or even Devanagari (as multi-byte characters) — this addresses the OOV dimension, which has an Architectural flavour. However, the deeper problem is that the model's weights encode no semantic relationship between 'nahi' and 'not', or 'mera' and 'my' — because training data is English-only. The model has seen neither sufficient code-mixed examples nor any Hindi-language pre-training. This is a data gap. Fixing the tokeniser alleviates one symptom; the dominant cause — insufficient multilingual training signal — remains Data-driven. The correct classification is therefore A×D interaction (both are active), with D as the more productively addressed root cause. A overstates the character CNN's power. C is false for Latin-script transliteration.
