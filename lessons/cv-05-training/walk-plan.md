# Walk plan: CV block 05, L5 · Watching a model learn

## Phase A: what the exam asks
- Mid-sem Q14 (also Contest 1): one gradient step, w = 0.5, x = 4, y = 6, lr = 0.01 → 0.82 (distractors 0.66, 0.18).
- Mid-sem Q8 (also Contest 1): both 99% train; deploy the 90% val model (smaller gap).
- Mid-sem Q19 (also Contest 1): watermark shortcut → image augmentation.
- Worksheet: four moves, worked step 2.24, P1 3.4, curve signatures with ln(classes), P2 cases, P3 gap table and early stopping, regularizer table, S1–S7, DECIDE.
- Coding: program 9 training loop (zero_grad, forward, loss, backward, step).

## Beginner start
In L1 you set nine kernel numbers by hand; a CNN has millions, so it must learn them. Foggy hillside analogy.

## Concepts (7)
| # | Concept | Animation | Traps | Check |
|---|---|---|---|---|
| c01 | Four moves | loop of four boxes with arrows; names forward pass, loss, gradient, backprop, LR, epoch, batch, optimizer | backward before loss; why many small steps | MCQ 5.1 |
| c02 | One step by hand | table filled row by row for worked example then P1; three learning rates (16 → 10.76 / 108.16 / 15.94) | dropped 2, dropped x, flipped sign | Mid-sem Q14 |
| c03 | Train vs val curves | P3 gap table 2 → 8 → 19 | equal train accuracy | Mid-sem Q8 |
| c04 | Four signatures | P2(a) loss chips to NaN; P2(b) ln 10 = 2.30, ln 3 = 1.10; P2(c) X-rays; DECIDE table | raising LR on NaN; 1.07 vs 1.10 | MCQ 5.7 |
| c05 | Regularization | shuffled exam papers; watermark flying to new positions; dropout neurons greying; early stop at epoch 15; regularizer table | more epochs, dropout ≠ skip images, flip on X-rays | Mid-sem Q19 |
| c06 | PyTorch loop | five code lines revealed with meaning; program 9 losses | missing zero_grad accumulates gradients | find-the-bug |
| c07 | Recap | two recaps + exam card | – | – |

## Ending
Recap names the three finish-screen PDFs; exam card lists Q8, Q14, Q19 and the coding loop.

## Phase D: cold-review fixes applied
- DECIDE table shortened to fit at 24 px; K defined as the number of classes in the scene text.
- Regularizers named before the DECIDE table mentions them (table action now says "see next concept"; c04-exam line reworded).
- SGD dropped from the optimizer name scene (Adam only) to avoid an unused abbreviation.
- Merged regularizer naming into one Name-it scene with the full table, followed by a "what all four trade" scene.
- c06-build trimmed under 90 words; check intros lengthened.
