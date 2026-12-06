# NLP walkthrough v2: writer brief

Follow `research/walkthrough-v2/block-brief.md` (phases A–D, rules, report)
and `research/walkthrough-v2/spec.md` exactly, with the changes below. Read
`research/nlp/brief.md` for the sources, the exam and the learner rules.

## What's different for NLP

- **Folder:** `lessons/nlp-NN-<slug>/`, using the slugs in
  `research/nlp/brief.md`. Write `walk-plan.md`, `build_walk.mjs`,
  `verify_walk.mjs` and `walk.json`. There is no `lesson.js` and no film, so
  leave `legacyStep` out.
- **The block's notes are already written:** `subjects/nlp/notes/NN-slug.md`.
  Its quiz bank is `subjects/nlp/quiz/NN-slug.js`. Use the notes as your
  content checklist, keep the walkthrough consistent with them (same numbers,
  same wording of the instructor's points), and teach EVERY syllabus topic of
  the block. Where the notes flag that the instructor's slide contradicts her
  graded mid-term or quiz, teach the graded answer and say why in a "Watch
  out" scene.
- **Curated videos:** `subjects/nlp/videos.json` has the block's YouTube
  picks and a `gaps` list (syllabus items no video covers). Gap items must
  get full Build scenes. After writing, record which concept teaches each gap
  in `lessons/<your folder>/gap-map.json` as `{"<exact gap item>": "cNN"}`.
  Do NOT edit `subjects/nlp/videos.json`: another agent is restructuring it,
  and the lead merges the map in afterwards.
- **Theory AND numericals:** the learner explicitly asked for both. Every
  concept teaches:
  - what it is, with a picture;
  - how it works, built step by step on the stage;
  - why it was needed and its limitation (the "limitation → fix" chain);
  - the comparison the paper asks for, where one exists;
  - the numerical, worked on the stage, where the topic has one.
  End each block with a faded worked example of its most likely long
  question: worked, then with a blank, then done with support.
- **Stages:** matrices and vectors fit the `table` stage, which auto-fits,
  supports `groups` and a `reason` line, and animates `set` and `tone` cell
  by cell. Pipelines and architectures (encoder blocks, LSTM gates, the RAG
  pipeline) fit the `elements` stage with arrows, `copy`, `tone` and `dimmed`.
  See the "Features" section of `web/README.md` and
  `web/lib/walk/schema.ts`. No widget fits most NLP topics; "Try it" scenes
  are optional.
- **Verify every number** in `verify_walk.mjs` with small JS computations:
  softmax, dot products, matrix products, TF-IDF, parameter counts, LoRA,
  cosine, P@k, MRR, nDCG, BLEU, ROUGE, perplexity, and so on. Check that the
  stage's table cells equal the computed values.
- **Notation:** plain Unicode (·, ×, √, Σ, ‖v‖, ᵀ), no LaTeX. Subscripts are
  fine as Unicode (h₁) or as `h_1` in code.
- **Size:** 8–14 concepts, about 60–110 scenes, sized to the block's real
  content and exam weight. Text is 40–90 words per scene, Class 7–8 English,
  with a Hinglish "Yaad rakho" cue about once per concept.
- **Don't** edit `web/`, `subject.js`, other blocks, or the notes and quiz
  files. Run `cd web && npm run check` read-only. NLP walk files may not be
  wired into the app yet; if check ignores them, rely on your verify script,
  which must validate against `web/lib/walk/schema.ts` (import it the way
  `lessons/b01-foundations/verify_walk.mjs` or `web/scripts` do). Don't run
  `npm run build`.
- **Commit** only your folder, with a
  message ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  Retry if the commit races.

