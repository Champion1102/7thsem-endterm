# BPE, Vocabulary Size, Word2Vec, Representations, One-Hot, Bag-of-Words, Embeddin ... - Revision

Source: https://my.newtonschool.co/course/v1os9nph20u7/assessment/0x7d6pemq0g3
Date: 31 Aug 2026 (portal quiz list; the review page shows "Test Date Nov 30, 2026"). Questions: 3. Score shown: 4/8 XP.
(The portal truncates the title with "Embeddin ...".)

Q1. Which of the following depends MOST heavily on understanding word order? (1 mark)
A. "Card blocked"
B. "Refund processed"
C. "Dog bites man" [correct]
D. "ATM issue"
Explanation: Changing the order to "Man bites dog" completely changes the meaning while keeping the same words. This demonstrates the importance of sequence information.

Q2. (1 mark)
```
Word2Vec(sentences, vector_size=100, window=5, min_count=5, sg=1)
```
What does the parameter sg=1 specify?
A. The model uses Skip-Gram architecture, predicting context words from a target word [correct]
B. The model uses Continuous Bag-of-Words (CBOW) architecture
C. The model applies subword (character n-gram) embeddings
D. The model performs 1 training epoch only
Explanation: In Gensim's Word2Vec, the sg parameter controls the training architecture: sg=1 selects Skip-Gram and sg=0 (the default) selects CBOW. Skip-Gram takes a single target word as input and tries to predict the surrounding context words within the window. CBOW does the reverse — it averages the context words to predict the target. Skip-Gram generally performs better on rare words because each training example focuses on one word. CBOW is faster and tends to work better on frequent words and larger corpora. Option A is wrong — sg=1 is explicitly Skip-Gram. Option C describes FastText's subword approach, not vanilla Word2Vec. Option D is wrong — epochs is a separate parameter (default is 5 in Gensim 4.x, 200 was set explicitly in Activity 1). [Note: the explanation's "Option A is wrong" refers to CBOW, which is B in the displayed order.]

Q3. The word analogy: man:king :: woman:? using the formula `most_similar(positive=["king","woman"], negative=["man"], topn=1)`. Geometrically, what operation does this perform in the embedding space, and why does it succeed for royalty analogies but may fail for "bird:fly :: fish:swim"? (2 marks)
A. It computes the Euclidean centroid of all four words; it fails for bird/fish because those words are not in the Brown Corpus vocabulary
B. It averages the positive vectors and subtracts the negative vector, then returns the word with the highest dot product; it always succeeds if all four words are in vocabulary
C. It computes the vector king − man + woman and finds the nearest neighbour; it can fail for bird:fly::fish:swim because motion verbs (fly, swim) may not cluster geometrically near their animal subjects in a corpus where those co-occurrences are sparse or balanced across many contexts [correct]
D. It applies PCA to reduce dimensionality and finds the closest projected point; it fails because PCA distorts angular distances
Explanation: The analogy operation in Word2Vec is: result ≈ king − man + woman, then find the word vector closest (by cosine similarity) to that result. This works because during training on large corpora, the offset "king − man" reliably captures the "royalty" direction, and adding "woman" lands near "queen". For "bird:fly::fish:swim", the analogy requires that the "motion verb" direction (fly − bird) closely parallels (swim − fish). In the Brown Corpus (56k sentences, general English), bird and fly co-occur in many unrelated contexts (fly as an insect, fly as travel), and fish co-occurs with swim but also with food and fishing contexts. The offset vector is noisy → the prediction may miss "swim". Option A is wrong about the centroid and the vocabulary claim. Option C is partially correct on the mechanism but wrong that it "always succeeds" — corpus statistics determine accuracy. Option D confuses the analogy arithmetic with the PCA visualisation step. [Note: "always succeeds" is option B in the displayed order.]
