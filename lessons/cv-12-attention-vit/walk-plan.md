# Walk plan: CV block 12 · L13 · Attention and the Vision Transformer

## 1. What the exam asks

From `sources/cv/portal/CV_portal_questions.md`, Contest 2 (L13–L20):

- Q4 [1]: "In attention, V is" → the content a token contributes once matched.
- Q9 [2]: "Why divide by √dk?" → large dot products saturate softmax toward one-hot and shrink gradients.
- Q11 [2]: ViT, 256×256 image, 16×16 patches, sequence length with CLS → 257.
- Q19 [3]: ViT-L from scratch on 3k images fails → weak inductive bias, data-hungry.
- Q22 [3]: attention by hand, q=[0,2,0,0] … → [0.910, 0.335].

The portal export keeps stems and answers only; wrong options in the Checks are rebuilt from the worksheet traps (said in the report). The worksheet (`sources/cv/worksheet-notes/L13.md`) adds the written material: S1–S8 self-checks, R1–R3 reflects, P1–P4, the DECIDE table, the CNN vs ViT table.

## 2. Starting point

The learner knows convolution, receptive fields and ResNet skips (L6), matching with SIFT and Hungarian (L4, L9), and softmax only vaguely. They have never seen a transformer.

## 3. Concepts (teaching order, prerequisite)

1. Local vs global: receptive field growth (L6 conv).
2. Query, key, value: attention as soft matching (1; L4/L9 matching).
3. The four steps by hand: score, scale, softmax, blend (2).
4. The matrix form and the attention matrix (3).
5. Why divide by √dₖ: saturation (3).
6. Contest 2 Q22 end to end, then a faded version (3, 5).
7. Multi-head attention and dₖ = D/h (4).
8. Positional encoding and permutation equivariance (4).
9. The transformer encoder block: residual, LayerNorm, GELU, pre/post-norm (7, 8; L6 skip).
10. The Vision Transformer pipeline: patches, patch embedding, CLS, MLP head (8, 9).
11. Token arithmetic and patch-size cost (10).
12. ViT vs CNN: inductive bias and data (10).
13. DECIDE: when to reach for what, and the written answer (all).
14. Recap and exam card.

## 4. Per concept (core idea · analogy · animation · traps · check)

- **c01** One 3×3 layer sees 1 pixel each side; reach grows by 2 per layer; 20 px needs ≈10 layers; attention links all in one layer. Analogy: Chinese whispers vs a group call. Animation: a row of 21 pixel chars lights outward layer by layer, then one attention arrow. Check: none (concept is short); exam line R1.
- **c02** Each token makes Q (looking for), K (offers), V (content). Analogy: library search (typed question, book tags, pages). Animation: one token chip splits into three projections. Trap: Q/K/V swapped. Check: Contest 2 Q4.
- **c03** Worksheet example cell by cell in a table: q·k → ÷2 → eˣ → share → share·v. Trap: a pick instead of a blend (hard argmax returns [1,0]). Check: typed S3 softmax weight 0.665.
- **c04** Shapes n×dₖ · dₖ×n → n×n → ×V. Animation: shape chips multiply. Exam line.
- **c05** Scores grow with dₖ; [16,0,8] → [0.9997,0,0.0003]; ÷8 → healthy. Trap: "√dₖ makes weights sum to 1". Check: Contest 2 Q9.
- **c06** Contest 2 Q22 fully worked, then P1 with the learner typing the output. Check: typed [0.755, 0.335].
- **c07** Heads split D=768 into 12×64; concat + project. Check: typed dₖ for D=512, h=8 → 64.
- **c08** Shuffle tokens → outputs shuffle identically; add (not concat) a position vector. Analogy: jigsaw pieces with grid numbers. Check: L13 MCQ 7 (scrambled patches).
- **c09** Block = MHSA → add → LayerNorm → feed-forward (GELU) → add → LayerNorm; stack L. Trap: BatchNorm; post-norm vs pre-norm.
- **c10** Patchify → flatten → shared linear → prepend CLS → add positions → encoder → CLS → MLP head; CLS attention map (DINO). Animation: a 4×4 patch grid flies into a token row, CLS chip appears first.
- **c11** per side, patches, flattened, +1. 224/16 → 197; 384/32 → 145; 8×8 → 4× tokens, 16× cost. Trap: forgetting +1. Check: Contest 2 Q11.
- **c12** CNN priors locality + translation equivariance; ViT almost none; crossover with data size. Check: Contest 2 Q19.
- **c13** DECIDE table cell by cell; CNN vs ViT table; exam scene builds the P4/S8 written answer reveal by reveal.

## 5. Try-it widgets

None: the engine's widgets are compiler widgets. The typed Checks take their place for the numericals.

## 6. How the block ends

c03 is the fully worked example, c06 repeats it on the contest numbers with every step shown, then P1 with the final output left to the learner. c11 does the same for token counts (worked, then Contest 2 Q11).

## 7. Cold self-review (phase D) — fixes made

- Removed "value" and "key" as everyday words before c02's Name-it (lint caught them).
- "patch" replaced by "window" in c01 so the ViT term is not used early.
- Added the plain reading of Kᵀ ("K turned on its side") in c04.
- c06 Check now uses the worksheet's P1 numbers so the learner computes a new answer rather than copying Q22.
