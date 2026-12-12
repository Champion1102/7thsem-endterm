# System Design walkthrough v2: writer brief

Follow `research/walkthrough-v2/block-brief.md` (phases A–D, rules, report) and
`research/walkthrough-v2/spec.md` exactly, with the changes below. Read
`research/system-design/brief.md` first for the exam, the learners and the sources.
`lessons/nlp-04-attention/` is a good recent example of a walkthrough-only block:
copy the structure of its `build_walk.mjs` and `verify_walk.mjs`.

## What's different for System Design

- **Folder:** `lessons/sd-NN-<slug>/` (see the table in the brief). There is no
  `lesson.js` and no film, so leave `legacyStep` out. No `videos.json` and no `gap-map.json`.
- **Teach every syllabus topic of the block, and everything the guide sections teach
  for it**, including the red trap boxes and the "commonly missed" mid-sem questions.
  The walkthrough must be a complete replacement for those guide sections.
- **Exam-specific teaching.** For each concept, after Name-it, show how the paper asks it:
  - **MCQ concepts:** a Watch-out scene with the trap built from a real past question
    (a near-miss next to the right answer), and a Check that is a **real past
    question**, quoted in full with its options (mid-sem, demo or portal). Its `wrong`
    map explains each wrong option. Use the guide's 35 patterns (A.1–A.35): the pattern's
    teaching box shows how to explain it, and its "other forms" list says what to cover.
  - **Written-question concepts** (the 10 demo written questions): add an `exam` scene
    that builds the model answer on the stage in the 4-step shape (definition → how it
    works → example → trade-off), reveal by reveal, from `pr_written.html`.
  - **Diagram question (block 15):** build each architecture box by box with arrows,
    tracing the write path and the read path. The six systems each get the exam's
    5-part answer.
  - **Coding (block 16):** build each demo solution class by class on the stage (code
    elements), saying why each class exists (which pattern or principle). Show the exact
    output format, and the traps (rounding, message text, the factory returning null).
- **Animate the machines.** System design has a lot of motion that a PDF cannot show:
  requests flowing through a load balancer (round robin vs least connections), a server
  crash with sticky sessions, cache hit/miss/stampede, LRU eviction as a `stack` of
  chips, the consistent-hashing ring (keys moving when a server leaves), replication lag
  (write to the leader, stale read from a follower), CAP partitions, a queue absorbing a
  spike, fan-out on write. Use `elements` stages with boxes, chips, `arrow`, `fly`,
  `copy`, `tone`, `trace`, `push`/`pop`, and `table` stages for comparison tables.
  Stage labels must be short, never overlap, and stay inside 1000×600.
- **Full forms:** spell out every abbreviation at its first use, and put each in the
  glossary.
- **Size:** 6–14 concepts and about 40–110 scenes, sized to the block's real content and
  exam weight (blocks 09, 12 and 14 can be small). Text: 40–90 words per scene,
  Class 7–8 English, with a Hinglish "Yaad rakho" cue about once per concept.
- **End of every walk:** a recap scene and an exam-card scene saying what the paper asks
  from this block. Also add this top-level `links` field to `walk.json` (it renders on the
  finish screen as "Be fully prepared"):

```json
"links": [
  { "label": "Practice Bank PDF", "href": "/pdf/SESD_Practice_Bank.pdf", "note": "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { "label": "Coding Guide PDF", "href": "/pdf/SESD_Coding_Guide.pdf", "note": "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { "label": "Syllabus & Exam Guide PDF", "href": "/pdf/SESD_Syllabus_Exam_Guide.pdf", "note": "The full theory in one book, with all six design problems and the last-hour sheet" }
]
```

  The final recap scene's text should mention that these PDFs are linked on the finish
  screen, and name the Practice Bank pattern numbers (A.n) for this block.
- **Verify** (`verify_walk.mjs`): schema (validate against `web/lib/walk/schema.ts` the way
  `lessons/nlp-04-attention/verify_walk.mjs` does), layout (no overlaps, inside the box,
  after every reveal), the text lint from the block brief, and every number recomputed.
  Then run `cd web && npm run check` (read-only, safe in parallel).
- **Don't** edit `web/`, `subjects/sd/subject.js`, `subjects/registry.js`, other blocks'
  folders, or files outside your blocks. Don't run `npm run build` or
  `tools/build_notes.py`. **Don't commit**: the lead reviews and commits.
- Other people have uncommitted work in this repo (`lessons/10-phases` …
  `lessons/14-ll1-full`, `sources/nlp/portal`). Never touch it.

## Your final report

For each block: the concept list, scene counts by kind, the verify output, the
`npm run check` lines for your blocks, one sample scene as plain text, any fact where
the sources disagreed, and any engine feature you wished for.
