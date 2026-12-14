# cv-16-deployment · walk plan (L19 + L20)

Sources: `sources/cv/worksheet-notes/L19.md`, `L20.md` (all parts, worked examples, both DECIDE tables, practice P1–P6, Reflect, Self-check S1–S8), worksheet MCQs `sources/cv/portal/cv_lecture_19_mcqs.csv` and `cv_lecture_20_mcqs.csv` (checks quote them verbatim; the verifier confirms this), and CV_Coding_Guide §16–17.

Coverage comes before the size guide (lead's instruction), so the walk has 14 concepts and 102 scenes.

| # | concept | worksheet coverage | animation |
|---|---|---|---|
| c01 | Accurate is not shippable | L19 P1 hook, four axes, trade-off triangle, Reflect P1 (drone, phone, hospital), MCQ 1 | the triangle |
| c02 | Latency vs throughput, batching | L19 P2 worked example (10 ms; 16 in 40 ms), pipeline profiling, honest reporting, P1, MCQ 3 | batch timing; the pre + model + post chain |
| c03 | Quantization | L19 P3 precisions, 25 M → 100/50/25/12.5, why int8 is faster, PTQ/QAT, calibration, scale factor, static vs dynamic, P2, MCQ 4 (trap), MCQ 5 | size bars shrinking |
| c04 | Pruning | L19 P4 unstructured vs structured, sparsity, recipe, lottery ticket, MCQ 7 | zeroed matrix vs removed channels |
| c05 | Distillation | teacher/student, soft targets, temperature (softmax computed), KL loss, feature distillation, 91/83/89, MobileSAM, few-step diffusion, MCQ 9 | soft vs hard targets |
| c06 | Depthwise-separable convolution | L19 P5 worked example 73,728 → 8,768, formula, P4 cases (7.9×, 7.0×), family (MobileNet, EfficientNet, NAS, SqueezeNet, ShuffleNet, MobileViT), MCQ 8 | two-step split |
| c07 | Hit a device budget | L19 P6, DECIDE table (all 9 rows), does-it-fit, Scenario B, re-validation, P5, MCQ 10 | DECIDE rows revealed; budget ✗ → ✓ |
| c08 | Hardware and roofline | L20 P1 hook, hardware menu, memory hierarchy, worked example 4 vs 50, P1, S2 (typed) | memory road; intensity vs ridge |
| c09 | Runtimes | L20 P2, conv+BN+ReLU fusion and fold, graph optimizations, ONNX/TensorRT, runtime menu, MCQ 2 | three trips → one kernel |
| c10 | Serving and cost | L20 P3, model server, dynamic batching with max-wait, autoscaling, budget 31/36, cost $4.17, P3 (53/63, $3.33), S4 (typed $2.22) | budget sum with `set`; cost chain |
| c11 | Edge vs cloud, FM tricks | L20 P4 table, hybrid, privacy, 95 vs 40, P4 (100 vs 45), KV cache (524,800 vs 1,024), flash attention, token reduction, speculative decoding, MCQ 5 | comparison table; KV work |
| c12 | Monitoring and MLOps | L20 P5 drift types, system and model metrics, label-free proxies (PSI), canary, shadow, A/B, rollback, versioning, lifecycle loop, threshold, fallback, MCQ 6 | rollout slice; confidence routing |
| c13 | Deployment design | L20 P6 Scenarios A and B, the full L20 DECIDE table (11 rows, split into two tables to fit), capstone P6 / MCQ 10 | five-decision trace |
| c14 | Recap and exam card | seven formulas, ideas, finish-screen pointer | — |

Checks are 11 worksheet MCQs (verbatim) plus 2 typed Self-check numericals (S2 roofline, S4 cost).

Every number is recomputed in `verify_walk.mjs` part (b).

## Phase D fixes (from the verifier)

- Reduced the marks in c05-name and c08-name2 to five or fewer. Feature distillation moved to its own Name-it scene, c05-name2.
- Widened boxes that were too narrow for their text (c01-pic, c01-watch, c12-build2, c09-build, c03-build1). Moved labels apart where they overlapped (c03-build3, c06-name2). Shortened the c12-name2 loop line.
- The L20 DECIDE table did not fit at 24 px, so I split it into `l20a` (6 rows) and `l20b` (5 rows) in c13-build3 and c13-build4.
- Removed terms used before their Name-it scenes:
  - batch → busy server
  - calibration → sample images
  - prune, runtime, fuse and re-validate rephrased before c04, c09 and c07-name
  - the ONNX scene now comes before the runtime-menu table
- Tuned word counts. Kept exactly one Hinglish cue per concept.
