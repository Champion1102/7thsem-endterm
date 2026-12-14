# Walk plan: CV block 06, L6 · CNNs and transfer learning (top priority)

## Phase A: what the exam asks
- Mid-sem Q20: two 3×3 layers vs one 5×5 (same receptive field, 18C² vs 25C² weights, more ReLU).
- Mid-sem Q15: degradation problem (deeper plain net has higher training error) → skip connections.
- Mid-sem Q13: transfer learning by dataset size × similarity.
- Worksheet MCQs 6.4 (BN), 6.5 (warmup), 6.11 (lineage), 6.14 (skip connection); P1 cases; S1–S7; DECIDE.
- Coding section (40%): conv parameter counts and output sizes, freeze-then-swap head (3,591 trainable), layer4 fine-tuning with two LRs, BN statistics with requires_grad, schedulers.

## Beginner start
A 3×3 filter slid over an image (from L1), now with many channels and learned weights.

## Concepts (11)
| # | Concept | Animation | Traps | Check |
|---|---|---|---|---|
| c01 | Conv params and output size | (k·k·C_in + 1)·C_out, 1,792; (W − K + 2P)/S + 1 | forgetting bias / C_in | MCQ |
| c02 | Receptive field | two 3×3 stacked → 5×5; 18 vs 25 | – | Mid-sem Q20 |
| c03 | Lineage | table LeNet → AlexNet → VGG → Inception → ResNet | – | MCQ 6.11 |
| c04 | Degradation | gradient trace L1..L10, 0.5^10 | it is not overfitting | Mid-sem Q15 |
| c05 | Batch normalization | [2,4,6,8] → mean 5 → ±1.34/0.45 → ×2+1 | train vs eval statistics | MCQ 6.4 |
| c06 | Skip connection | F(x)+x copy animation; 0.5/0.125/0.001 vs 1.5/3.375/58 highway table; bottleneck; add vs concat | – | MCQ 6.14 |
| c07 | Transfer idea | layer stack, frozen layers greyed | – | – |
| c08 | Size × similarity | P1 table four cases | small + different | Mid-sem Q13 |
| c09 | PyTorch freeze and swap | 3,591 trainable; swap-then-freeze → 0; layer4 with two LRs | requires_grad does not freeze BN running stats | find-the-bug |
| c10 | LR schedules + warmup | ball bouncing in valley; step vs cosine table; warmup 0.02 → 0.10 | – | MCQ 6.5 |
| c11 | Recap | two recaps, DECIDE table, exam card | – | – |

## Ending
Recap names the three finish-screen PDFs; exam card lists Q13, Q15, Q20 and the coding patterns.

## Phase D: cold-review fixes applied
- Label overlap in c06-build1 (fx moved).
- DECIDE table shortened to fit at 24 px.
- BN, skip connection, pretrained, running average used before their Name-it scenes: reworded c03-name, c04-check, c04-exam, c05-build2.
- Trimmed c02-build1, c03-build, c07-build under 90 words; lengthened c10-check intro.
- ResNet basic block phrased to match torchvision (ReLU after first BN; x added before the final ReLU), slightly finer than the worksheet's "BN + ReLU after each conv".
