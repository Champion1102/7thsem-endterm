# Walk plan · CV block 13 · L14–L15 · Foundation models and CLIP

## 1. What the exam asks

- **Contest 2 (Nov 2026, 25 MCQs on L13–L20)** took 8 questions from this block (`sources/cv/portal/CV_portal_questions.md` §C):
  Q1 [1] FM definition → scale + broad self-supervised data + adaptability; Q3 [1] pretext task for zero-shot → CLIP;
  Q5 [1] CLIP's supervision → the image–caption pairing (diagonal); Q10 [2] trivial SSL solution → collapse, negatives push apart;
  Q12 [2] why "a photo of a {class}" → text encoder trained on captions, bare word out of distribution; Q14 [2] cos([2,1,2],[1,2,2]) = 0.889;
  Q20 [3] CLIP for 99%-recall certification → weak at fine-grained, fine-tune once labels exist; Q23 [3] why mask 75% → interpolation shortcut.
- The instructor reuses questions (Contest 1 reused 18/20 mid-sem questions), so these eight are the core. The portal export has stems and
  answers only, so the walk's Contest 2 checks reconstruct the distractors and say so in `source`.
- Worksheet MCQs (`cv_lecture_14_mcqs.csv`, `cv_lecture_15_mcqs.csv`) and Self-checks S1–S8 of both sheets supply the numericals
  (labelling years, 196/147/49, probe 7,690 / 15,380, cosine, τ-softmax loss, zero-shot softmax) and the written answers.

## 2. Starting point

The learner has block 12 (attention, ViT patches and tokens, inductive bias) and earlier blocks (transfer learning, metrics,
detection, distribution shift). They have never met self-supervision, contrastive learning or zero-shot classification.

## 3. Concepts (teaching order, prerequisite in brackets)

1. c01 Specialists → foundation model; three properties; label efficiency (L6 transfer learning)
2. c02 Why the ViT is the backbone; inductive bias (L13)
3. c03 Labelling bottleneck (1,585 ≈ 1,600 years) → pretext / downstream task (c01)
4. c04 Three pretext families: MAE, CLIP, DINO and their capabilities (c03)
5. c05 Masked-patch count 196 → 147 / 49 and why the task must be hard (three criteria) (c04, L13 patch count)
6. c06 Representation collapse; negatives; teacher–student + stop-gradient + EMA; augmentations → invariance (c04)
7. c07 Adaptation spectrum: zero-shot, linear probe, LoRA, full fine-tune (c01)
8. c08 Linear probe by hand: 768 × k + k and the fraction of 86M (c07)
9. c09 Two senses of alignment, the model tour, limitations, L14 DECIDE table (c04–c08)
10. c10 Fixed labels vs matching to words; open vocabulary (L5/L6 classifiers)
11. c11 Dual encoder, shared space, cosine similarity (0.96; Contest 2 Q14 = 0.889) (c10)
12. c12 Contrastive training: the N × N matrix, diagonal up, N² − N down (c11, c06 negatives)
13. c13 The InfoNCE loss with temperature: [0.9, 0.2, 0.1] / 0.5 → p 0.69 → loss 0.37 (c12)
14. c14 Zero-shot classification in five steps: cat/dog/bird → dog 0.74 (c13)
15. c15 Prompt engineering: out of distribution, domain wording, ensembling (c14)
16. c16 CLIP's limits and the zero-shot vs fine-tuned table; fine-grained (c14)
17. c17 CLIP in systems: detect-then-match, triage baseline, L15 DECIDE table, carry-forward (c16)
18. c18 Recap (two screens) and the exam card

## 4. Per concept: core idea, analogy, animation, traps, check

| Concept | Core idea | Analogy | Animation | Trap shown | Check |
|---|---|---|---|---|---|
| c01 | Train once at scale on broad unlabelled data, adapt cheaply | one well-read graduate vs a specialist per chore; foundation vs house | three specialist models with ×3 cost; one model fanning out to four tasks; pillars table filled row by row | "1B parameters" / "ImageNet supervised" | Contest 2 Q1 |
| c02 | Few priors lose on small data, win at scale; smooth scaling; patches = tokens | fixed-method student vs open-minded student | CNN/ViT boxes with their assumptions; patch and word chips side by side | "CNNs are efficient, so use them" (R2) | Contest 2 Q19 |
| c03 | 1,600 person-years → the data must supply its own answers | fill-in-the-blank sentence | arithmetic built line by line; hidden word and hidden patches | — | L14 MCQ 1 |
| c04 | What you hide decides what it learns | — | 8 patch chips with 6 hidden; image↔caption arrows (pull/apart); two views → student/teacher; families table | swapping MAE and CLIP | Contest 2 Q3 |
| c05 | 196 → 147 hidden, 49 visible; 75% removes the interpolation shortcut | — | count lines; 10% row (copy neighbours) vs 75% row (must understand) | "75% to save compute", "paper default" | typed 49 (P2a) |
| c06 | Agree-only objective collapses; negatives or EMA teacher fix it; augmentations give invariance | lazy exam checker (blank = blank) | three embeddings set to the same vector (trap tone); pull/push arrows; student chases teacher | overfitting / shift / vanishing gradients; fixes swapped | Contest 2 Q10 |
| c07 | Start at the cheapest rung | — | four-rung ladder appearing; then the named table | probe with no labels; LoRA vs probe | L14 MCQ 6 |
| c08 | head = D × k + k; ≈ 0.009% / 0.018% | — | lines built: weights, biases, total, fraction | no bias; 18% decimal slip; "same cost" | typed 15,380 (P5) |
| c09 | Representational alignment enables zero-shot; four limits; DECIDE | — | cat photo ↔ words; tour chips; limits appear; DECIDE table row by row | intent vs representation | L14 MCQ 9 |
| c10 | Fixed labels are frozen, need retraining, carry no meaning | — | 1,000-output classifier vs three unknown classes; image → three descriptions | — | L15 MCQ 1 |
| c11 | Two encoders, one length-D space; cosine measures the angle | — | encoders → [3,4] and [4,3]; cosine built line by line (24, 5, 5, 0.96) | norm as sum; one norm only (P1 0.596) | Contest 2 Q14 (typed 0.889) |
| c12 | Diagonal up, N² − N off-diagonal down; the pairing is the label | — | 4 × 4 table filled row by row, diagonal marked, then toned up/down | reversed objective, top-half rule | Contest 2 Q5 |
| c13 | ÷τ, softmax, −ln p; small τ sharpens | — | table filled cell by cell: scaled, e^x, p, loss in the reason line | halving instead of doubling; −ln(1 − p) | L15 MCQ 5 |
| c14 | Five steps, nearest prompt wins | — | prompts and cosines appear; zero-shot table cell by cell → dog 0.74 | prompts through the image encoder; one-shot in disguise | typed 0.63 (P2) |
| c15 | Captions in training → bare word is out of distribution | — | 0.20 vs 0.72 vs 0.70 figure; bare vs caption chips toned | invented mechanisms | Contest 2 Q12 |
| c16 | Baseline not ceiling; weak at counting, fine-grained, localisation | — | five failure lines; comparison table row by row | lower τ "more careful"; CLIP counting | Contest 2 Q20 |
| c17 | Detector proposes, CLIP names; triage not diagnosis; DECIDE | — | shelf → detector → crops → CLIP; X-ray triage ✓ / decision ✗; DECIDE table | — | L15 MCQ 9 |

## 5. Try-it widgets

None. The engine's widgets are compiler widgets (tokenizer, regex, dfa, grammar). The numerical machines (cosine, softmax,
N × N matrix) are animated as tables cell by cell instead, and each has a typed check.

## 6. How the block ends

Each numerical is built fully (c03 years, c05 patches, c08 probe, c11 cosine, c13 loss, c14 zero-shot), then shown with a
different set of numbers in a watch-out or exam scene (P1 508 years, P5 15,380, P1 0.596, P1(c) 0.408, S6 0.82), then the learner
types one (49, 15,380, 0.889, 0.63). Exam scenes build the model written answers for L14 S1–S8 and L15 S1–S8, R3 and P4.

## 7. Coverage map (worksheet → scene)

- L14 P1 → c01 (hook, analogy, definition, three properties, KEY INSIGHT, house line). P2 → c02. P3 → c03 (data quality, dedup, bias; worked bottleneck; SSL; pretext/downstream). P4 → c04, c05 (families, criteria, capability corollary, masked count). P5 → c06 (pretraining hook, collapse, both fixes, augmentations, invariance). P6 → c07, c08, c09 (spectrum, fraction, alignment two senses, tour incl. EVA/Florence, limits). DECIDE → c09-build3 (6 rows; the remaining rows are the c07 ladder and c09 limits, said in the text). P1–P5, R1–R6, S1–S8 → checks and exam scenes (R1 label efficiency in c01-build/name; R3 in c03-name; R4 c05; R5 c06-exam; R6 c07-exam).
- L15 P1 → c10. P2 → c11, c12, c13. P3 → c14, c15. P4 → c16. P5 → c17 (both scenarios, carry-forward). DECIDE → c17-build3 (6 rows + the 2 remaining rows in the text). P1–P4, R1–R3, S1–S8 → checks and exam scenes.

## 8. Phase D: cold self-review fixes

Read as a beginner from walk.json only:
- "SSL" appeared in the pillars table before self-supervised learning was named: the row now says "broad data" and the term is named in c01-name.
- "downstream" was used in c01 before c03 named it: changed to "different jobs/tasks".
- The τ symbol showed in the c13 table before temperature was named: the column is now "scaled" and the corner "÷ 0.5".
- "fine-grained" was in the c16 comparison table before its Name-it scene: the row says "near-identical".
- The two DECIDE scenes came after their Name-it scenes (order rule): moved before, and the L15 one no longer uses "detect-then-match" early.
- c04's Name-it had six new terms and seven marks: teacher–student moved to c06's Name-it, where the self-distillation fix is explained.
- c06's Name-it was 110 words: augmentations and invariance became their own Name-it scene with a one-photo → three-views picture.
- Option texts used CLAHE, mAP, MOTA without full forms: reworded; the verifier now fails on those bare abbreviations.
- The no-temperature slip value in the c14 typed check was wrong (0.46): recomputed as 0.29 and checked in verify.
