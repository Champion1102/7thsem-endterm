# Computer Vision subject build: shared brief

Subject id **`cv`** (`subjects/cv/subject.js`). The end-semester exam is **2026-12-15**
(tomorrow; today is 2026-12-14, about 17:00 IST). Material must be usable **tonight**: work fast,
but stay correct.

## The exam (what we know)

The instructor said: *"40% Coding Weightage, 60% Theory. For coding questions I have collected all the
important codes at one place, prepare them well. For theory completely prepare all the worksheets
covered in the class, L1 to L20."* Nothing else was announced. Evidence about the format:

- **Mid Sem** (portal, Oct 2026): 20 scenario MCQs at 2/4/6 marks; about a third are numericals.
- **Contest 1** (28 MCQs) reused 18 of the 20 mid-sem questions word for word. **The instructor reuses questions.**
- **Contest 2** (25 MCQs) covers L13–L18 (attention, ViT, foundation models, CLIP, MLLM, SAM, diffusion).
- **Revision quizzes** quote the worksheets ("the worksheet's decision table maps … to …").
- The same university's NLP end-sem sample paper had Section A MCQs (including "what does this
  code print" and numericals) and Section B long theory in (a)(b)(c) parts with numericals.
- Worksheets end with Reflect and Self-check S1–S8 questions: ready-made short and long answers.
- **Coding = the instructor's Colab "CNN_Practice_Codes"**: 10 PyTorch programs, each "write the
  function, then print shapes / parameter counts / trainable counts", one with a "Test Case Passed" checker.

So expect: scenario MCQs, numericals, short and long theory answers, and coding (write or complete
a PyTorch function, predict shapes and counts, find the bug).

## The learners

- 4th-year B.Tech CS+AI students. They know Python, basic ML and basic PyTorch, but this is
  effectively **their first proper pass through computer vision**, and they have **one evening**.
- **Spell out every abbreviation at first use** (CNN = convolutional neural network, IoU = intersection
  over union, NMS = non-maximum suppression, CLAHE = contrast-limited adaptive histogram equalization,
  HSV, LAB, SIFT, ORB, RANSAC, mAP, AP, ViT, CLS, MAE, DINO, CLIP, MLLM, SAM, DDPM, DDIM, CFG, LoRA,
  RoI, FPN, PTQ/QAT, ONNX …). The user has caught missing full forms before; this is a hard rule.
- Teach from zero, with one everyday analogy per big idea and a short Hinglish "Yaad rakho" cue where
  natural. Teach **patterns**, so a student can solve a *new* question of the same kind. Real past
  questions are worked examples, not a list to memorise.
- **Never bare Q→A tables** for questions (the user couldn't follow them). For an MCQ pattern: teach the
  idea, list the other forms it was asked in, then solve one real question with full text, all options,
  the answer and why each wrong option is wrong.

## Sources (private; `sources/` is never deployed)

- `sources/cv/worksheet-notes/L1.md … L20.md`: the instructor's worksheets condensed: concepts,
  formulas, worked examples, DECIDE tables, key terms, practice answers (official) and model answers
  for every Reflect and Self-check. **Content checklist and source of truth.** L12 is the mid-sem
  integration checkpoint: 42 interview questions with the official key. Note: from L14 on, each
  worksheet calls itself one number lower than its file (L14 = "Worksheet 13b", L15 = "Worksheet 14",
  L16 = "Worksheet 15" …). Cite by **lecture** number (L14, L15 …).
- `sources/cv/portal/CV_portal_questions.md`: every portal question with the answer: Mid Sem (20),
  Contest 1 (28), Contest 2 (25), 5 revision quizzes (13). The portal's own answers and explanations.
- `sources/cv/portal/CV_worksheet_MCQ_bank.md` and `cv_lecture_N_mcqs.csv`: 265 worksheet MCQs
  (columns: question_text, choice_A–D_text, correct_choice 1–4, correct_choice_explanation).
- `sources/cv/code/CNN_Practice_Codes_Teacher.md`: the instructor's 10 coding programs, with **verified**
  outputs and practice variations. `CV_Coding_Guide.md`: snippets from all 22 course notebooks
  (OpenCV, PyTorch, YOLO, U-Net, ViT, CLIP, diffusion, deployment), with verified answers.
- Original material outside the repo: `/Users/ritesh/Downloads/Lectures/L{n}/` (scanned worksheet
  PDFs, notebooks). Read PDFs only if a note is unclear (use the Read tool with `pages`).

## Blocks

| Block | Slug | Worksheets | Portal evidence |
|---|---|---|---|
| 01 | `01-images-filters` | L1 | MS Q1, Q5, Q7; C1 Q1, Q3, Q23; quiz L1 |
| 02 | `02-colour-contrast` | L2 | MS Q4, Q11, Q17; C1 Q4, Q12, Q18, Q28; quizzes L2, L2–3 |
| 03 | `03-pixels-shapes` | L3 | MS Q3, Q6, Q12; C1 Q5, Q8, Q10 |
| 04 | `04-aligning-views` | L4 | MS Q16, Q18; C1 Q19; quiz L4 |
| 05 | `05-training` | L5 | MS Q8, Q14, Q19; C1 Q24, Q26 |
| 06 | `06-cnn-transfer` | L6 | MS Q13, Q15, Q20; C1 Q11, Q21, Q27 |
| 07 | `07-metrics` | L7 | MS Q2, Q9, Q10; C1 Q7, Q9, Q14 |
| 08 | `08-detection` | L8 | C1 Q2, Q13, Q15 |
| 09 | `09-tracking` | L9 | C1 Q22, Q25; quiz L5–8 (pipeline) |
| 10 | `10-segmentation` | L10 | C1 Q6, Q17, Q20 |
| 11 | `11-real-data` | L11 (+ L12 checkpoint) | C1 Q16 |
| 12 | `12-attention-vit` | L13 | C2 Q4, Q9, Q11, Q19, Q22 |
| 13 | `13-foundation-clip` | L14, L15 | C2 Q1, Q3, Q5, Q10, Q12, Q14, Q20, Q23 |
| 14 | `14-mllm-sam` | L16, L17 | C2 Q2, Q6, Q7, Q15–Q18, Q21 |
| 15 | `15-diffusion` | L18 | C2 Q8, Q13, Q24, Q25 |
| 16 | `16-deployment` | L19, L20 | none on the portal; worksheets only |
| 17 | `17-cnn-coding` | Instructor's Colab | the coding 40% |

(MS = Mid Sem, C1/C2 = Contest 1/2.) Topic names: `subjects/cv/subject.js`. Each quiz question's `topic`
must equal one of its block's topics exactly.

## Accuracy

- Facts and numbers must match the worksheets. **Recompute every number** with a throwaway script in
  your scratchpad (convolution, Gaussian, median, Otsu, IoU, Dice, P/R/F1, AP, NMS, Hungarian, gradient
  steps, parameter counts, output sizes, attention, ViT tokens, cosine, CFG, x_t, quantization sizes,
  depthwise counts, cost per inference). A Python venv with numpy, opencv, torch, torchvision, scipy and
  sklearn is at `/private/tmp/claude-501/s/444489376874/scratchpad/cvenv/bin/python` (run it with `-I`).
- When the portal's answer and a worksheet disagree, the portal wins; report it to the lead.

## Shared rules

- Don't edit `web/`, `subjects/registry.js`, other subjects, or other agents' files. Don't run
  `npm run build` or `tools/build_notes.py`. **Don't commit.** Other people have uncommitted work in this
  repo (`lessons/10-phases` … `lessons/14-ll1-full`, `sources/nlp/portal`). Never touch it.
