# Computer Vision: block writer brief (notes + quiz + walkthrough)

Read `research/cv/brief.md` first (exam, learners, sources, accuracy, shared rules).
Follow `research/walkthrough-v2/block-brief.md` (phases A–D, rules, report) and
`research/walkthrough-v2/spec.md` for walkthroughs, with the changes below. The System Design
walks are the closest recent example of a walkthrough-only block: copy the structure of
`lessons/sd-08-caching/build_walk.mjs` and `verify_walk.mjs` (and `lessons/nlp-04-attention/` for
numeric, cell-by-cell animation of a computation).

**Time is short (exam tomorrow).** Size each walk to the block's exam weight: top-priority blocks
get 8–12 concepts and about 50–90 scenes; core blocks 6–8 concepts and about 35–55 scenes. Get notes
and quiz done first, because they are quick and used tonight, then the walk.

## Per block you deliver

1. **Notes** `subjects/cv/notes/NN-slug.md` in the exact format of `subjects/AUTHORING.md` (same `##`
   headings, in order). Content comes from the block's worksheet notes. "How it is asked" uses the
   portal questions. "Worked examples" solve every worksheet numerical step by step: formula → what
   each symbol means → every intermediate value → why it works → common slip. Cite like `[L7 P2]`,
   `[Mid-sem Q9]`, `[Contest 2 Q22]`. Don't run `tools/build_notes.py`.
2. **Quiz bank** `subjects/cv/quiz/NN-slug.js`, ids `cv-NN-01…`, 12–18 questions. First every portal
   question for the block (source like `Mid-sem Q9`, `Contest 1 Q25`, `Portal quiz: CLAHE revision Q2`),
   then the best worksheet MCQs from `sources/cv/portal/cv_lecture_N_mcqs.csv` (source `L7 worksheet MCQ 4`),
   then `input` questions for the numericals (accept the exact number). Every question needs `why` and a
   `wrong` reason for each wrong option. `topic` must equal one of the block's topics in
   `subjects/cv/subject.js` exactly. Check that the file loads in node with `global.window = {}`.
3. **Walkthrough v2** in `lessons/cv-NN-<slug>/`: `walk-plan.md`, `build_walk.mjs`, `verify_walk.mjs`,
   `walk.json`. No `lesson.js` and no film, so leave `legacyStep` out.

## Teaching in the walk

- Teach every topic of the block and everything its worksheet teaches, including the DECIDE table, the
  traps and the self-check ideas. The walk must be a complete replacement for the worksheet.
- **Animate the machines.** CV is visual, so show the computation:
  - a 3×3 patch under a kernel, with cells multiplied and summed (convolution, Gaussian), and a sorted
    median `stack`;
  - the HSV hue staying fixed while V changes; a histogram stretching (equalization) and a clipped
    histogram (CLAHE);
  - erosion and dilation on a small 0/1 grid; the Canny stages one after another;
  - keypoints matched with a ratio-test bar; RANSAC voting inliers;
  - the loss curve and a weight stepping downhill; train vs val curves splitting;
  - a residual block adding x back; frozen (grey) vs trainable (coloured) layers;
  - the confusion matrix filling; IoU and Dice overlap boxes; NMS deleting boxes;
  - the Hungarian cost matrix; U-Net's U with concatenated skips; RoIPool snapping vs RoIAlign;
  - Q·K scores → ÷√dk → softmax → weighted V, cell by cell; patches turning into tokens + CLS;
  - the CLIP N×N matrix with its diagonal; the SAM encoder running once and the decoder per click;
  - the MLLM projector; noise added step by step and the CFG arrow; a quantization size bar.

  Use `elements` stages (boxes, chips, `arrow`, `fly`, `copy`, `tone`, `trace`, `push`/`pop`) and `table`
  stages (matrices and comparison tables). Labels must be short, never overlap, and stay inside 1000×600.
- **Exam-specific teaching.** After a concept's Name-it, show how the paper asks it: a Watch-out scene with
  the trap from a real portal question (a near-miss next to the right answer), and a **Check that is a
  real portal question** quoted in full with its options when one exists (otherwise a worksheet MCQ).
  For written-question concepts, add an `exam` scene that builds a model short answer reveal by reveal
  (definition → how it works → example → trade-off).
- **Numericals:** a scene that builds the formula, labels each symbol, then fills in the numbers step by
  step, with a typed Check (`input`) for the final value.
- Full forms at first use, and in the glossary. Text: 40–90 words per scene, Class 7–8 English, a
  Hinglish "Yaad rakho" cue about once per concept.
- **End of every walk:** a recap scene and an exam-card scene saying what the paper asks from this
  block. Add this top-level `links` field to `walk.json`:

```json
"links": [
  { "label": "Coding Guide PDF", "href": "/pdf/CV_Coding_Guide.pdf", "note": "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { "label": "Syllabus & Exam Guide PDF", "href": "/pdf/CV_Syllabus_Exam_Guide.pdf", "note": "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { "label": "Numericals by Pattern PDF", "href": "/pdf/CV_Numericals_by_Pattern.pdf", "note": "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { "label": "Practice Bank PDF", "href": "/pdf/CV_Practice_Bank.pdf", "note": "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" }
]
```

- **Block 17 (coding):** build each of the instructor's 10 programs on the stage (code elements) piece by
  piece, saying why each line exists. Trace the tensor shape through each layer, and count the parameters
  with the formula. Checks: predict the printed shape or count (`input`) and find the bug.

## Verify

`verify_walk.mjs` covers: the schema (validate against `web/lib/walk/schema.ts` the way the SD verify
scripts do), layout (no overlaps, inside the box, after every reveal), the text lint from the block
brief, and every number recomputed. Then run `cd web && npm run check` (read-only, safe in parallel). The
`cv` subject is added to `subjects/registry.js` by the lead. If `npm run check` does not see your block
yet, report that rather than editing the registry.

## Don't

Edit `web/`, `subjects/cv/subject.js`, `subjects/registry.js`, other blocks' folders, or anything outside
your blocks. Don't run `npm run build` or `tools/build_notes.py`. **Don't commit.**

## Your final report

For each block: the concept list, scene counts by kind, the verify output, the `npm run check` lines for
your blocks, the quiz count, one sample scene as plain text, and any fact where the sources disagreed.
