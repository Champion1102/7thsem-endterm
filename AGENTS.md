# Compiler Design exam project

Read this file when starting a thread in this project. Update it when the user
changes direction, gives feedback on a lesson, or we confirm a finding that will
matter for later work. Keep confirmed preferences separate from teaching
experiments awaiting feedback.
Read [LEARNING-METHOD.md](LEARNING-METHOD.md) for the accepted Foundations
method, learner preferences, assessment expectations, and the next-thread
handoff.

## Starting in a fresh checkout

- Open `study.html` locally to see the current roadmap and published lessons.
  Follow [CONTRIBUTING.md](CONTRIBUTING.md) for the file map, review checklist,
  and how to start the next syllabus topic.
- Use [Course sources](sources/README.md) to find the syllabus, exact
  lecture, written assessment, and lab file. The course corpus travels with
  the private repository. Cite stable repository-relative paths with the
  printed question, PDF page, or Notebook section in lesson notes.
- Film playback works from the committed media. Set up the optional
  [ManimGL and Heart toolchain](docs/rendering.md) when editing media.

## Learner and exam goals

- Start from zero. Define each term in simple English before relying on it.
  The learner found the initial DFA wording too advanced. Show an example the
  learner can already read, name one new idea in ordinary words, then add its
  exam name or notation.
- Use visual explanations for both theory and problems. Teach directly with
  simple on-screen text and animation that works silently. Give the learner
  time to read and try each step. Short written Hinglish cues are welcome
  where natural.
- The material is for personal study across subjects. Favor comprehension,
  replay, and practice over production conventions for a public video.
- Keep the lessons and roadmap in a standalone browser study area. Use chat
  for questions and feedback so the learner can return to the same lesson
  step. The user asked for strong frontend design and readable typography.
- Target desktop browsers on the learner's MacBook and on large PC displays.
  Check the diagram, text, and controls together at laptop and desktop window
  sizes. Phone layouts are outside the study workflow unless the user asks.
- Animation is the primary teaching surface. Put the main explanation inside
  the scene, beside the action it explains. The learner liked the beginner
  wording in Foundations and asked for motion that shows how each result is
  built. Use short captions and softly highlight important terms and symbols.
  Keep navigation compact and place the full outline behind Steps.
- The learner chose Manim for the lesson films after finding the six-second
  HyperFrames trial visually underwhelming. Use the project's pinned
  3Blue1Brown ManimGL edition. The [DFA motion study](research/dfa-motion/first-digit.mp4)
  tests matching a highlighted input digit to its arrow, then updating the
  current state and read count on arrival. Learner feedback on this revision
  is pending.
- [Manim production notes](research/manim.md) record the parallel council's
  source examples, locally tested ManimGL techniques, and render checks.
  The predictive-parsing study shows how to carry the stack and input clues
  into the table and written trace. Its pacing awaits learner feedback.
- Teach each new topic in three stages. Start with a complete animated video
  narrated by Heart, then give the learner a full-window, self-paced
  walkthrough with text and animation. Put questions in a separate
  interactive practice stage at the end. When a choice is wrong, show the
  specific step or symbol that explains why and let the learner retry.
- The learner found the first 1:39 regex video too much like a tour. Teach
  one exam-relevant problem from scratch. Show what the learner should look
  at and say why each decision follows. Introduce notation as it earns its
  place in the example, then work through a match, a near miss and any
  relevant boundary case. Give the learner time to think before revealing
  a prediction. Let the depth of the example set the running time.
- Practice should end with an assessment and specific links for review.
  Measure recognizing examples, producing an answer and explaining it
  separately where the topic calls for all three. Distinguish skipped
  work and solution-assisted retries from an unaided result. Use a fresh
  blank-page question to check what transfers to exam work.
- Compiler Design preparation is pass-first. The user clarified that their
  only objective for this subject is passing the end-semester exam (above
  40%). Treat 60–70% as the earlier stretch goal. Prioritize a cushion above
  the cutoff, then use any extra time for additional marks.
- Use the syllabus, worked lecture examples, contests, and mid-semester
  questions to set the depth. For a written procedure, train until the learner
  can start from a blank page, solve a fresh question of the same type, and
  show the intermediate work. For theory, practice a plain definition and
  a small example or distinction. Practice short course-style proofs where
  the assessment asks for them. Treat marks in past papers as evidence of
  question format and depth. End-semester topic weights are unverified.
- For substantial recommendations or lesson designs, use parallel council
  perspectives when requested. Preserve the findings that affect the lesson,
  and distinguish a reviewer's suggestion from something verified in a render
  or assessment.

## Current direction

- Exam preparation has started. Follow the [pass-first roadmap](README.md#exam-roadmap).
  The browser entry point is [study.html](study.html), which is available
  offline and includes the full roadmap. Keep both roadmap copies aligned.
  [Foundations](lessons/00-foundations/start-here.html) is the first lesson.
  It works from one line of source code through compiler stages, tokens,
  symbols, strings, ε and regex basics. [DFA and NFA](lessons/01-automata/topic.html)
  follows Foundations with tutor films, a move-by-move walkthrough from
  scratch and a scored Contest 1 variation. The [original walkthrough](lessons/01-automata/contest-dfa.html)
  preserves older step bookmarks. The [beginner teaching plan](teaching-plan.html) says how to
  explain each syllabus block and what to ask the learner to try. Keep the
  start button, roadmap order, lesson titles and handoffs consistent.
- The learner liked the combined animation, captions and narration, and
  chose Heart, the US English woman voice in Kokoro (`af_heart`), as the
  tutor voice. [Writing patterns](lessons/00-foundations/topic.html) is the
  first topic with a full video, a self-paced walkthrough (Foundations steps
  11–16), and separate practice. Optional narration in the walkthrough starts
  off. See [local narration research](research/local-narration.md) for the
  tested setup. Assess understanding with a fresh attempt and reasoning
  shown on paper.
- [Teaching-video research](research/teaching-videos.md) records the production
  and assessment choices from the council. The learner approved the tutor-led
  regex video, walkthrough and practice as the foundation for new topics.
  The learner found the rebuilt DFA/NFA film and walkthrough difficult at
  first view. Start with one decision on a tiny example, then bring in the
  full instructor example. The new automata warm-up shows one digit read,
  one branch waiting for the same digit and one free move in separate beats.
- The first-pass study lessons now run through Predictive parsing.
  [First-five evidence](research/first-five.md) records the instructor files,
  paper marks and notation conventions to use. The roadmap separates
  published lesson coverage, the learner's recorded work and conditional
  exam marks. The final paper weights are unknown.
- The narrated DFA pilot established the Manim workflow. The user found the
  animation promising and asked for better visuals, silent motion and text
  as the primary explanation. The [first pilot](lessons/dfa-tracing/dfa-tracing.mp4)
  and its [scene source](lessons/dfa-tracing/dfa_tracing.py) record that trial.
- Before choosing a reusable system, investigate education projects for the
  learning capabilities they add. The user asked for four or five parallel
  discovery agents and clarified the focus: tools comparable to Manim in
  educational leverage, such as live experiments, manipulatives, and
  reasoning feedback. The lesson-player investigation is secondary.
- Five discovery agents covered visual math, live simulations, compiler
  workbenches, explorable explanations, and reasoning feedback. The shortlist,
  upstream evidence, and local verification are in
  [learning-tools.md](research/learning-tools.md). The verified AutomataLab
  engine returns `10` to distinguish “ends in 1” from “contains a 1.”
  Its LL(1) history exposes each stack and input decision. The engine outputs
  can drive silent visual walkthroughs with separately authored tutor text.
  Use these tools when they speed up an exam-relevant explanation or practice
  question. The general authoring system is secondary to exam preparation.
- The pilot uses the original [3b1b/manim](https://github.com/3b1b/manim)
  engine for animated diagrams. The pilot format combines simple English,
  one short Hinglish cue, captions, a guided trace, and a pause-and-predict
  question.
- The council reviewed course fit, engine setup, teaching structure, DFA
  correctness, and pacing. The draft's outline for the active state was
  easy to confuse with the accepting double ring. The revised video uses a
  teal fill for the active state and a gold pulse for the transition. Each
  digit in the practice solution gets its own narrated step. Preserve these
  distinctions in future DFA videos.

## Course sources and confirmed findings

- User-provided [syllabus](sources/syllabus.md).
  The original filename was `TOC & Compiler Design Syllabus 2026(1).md`.
  Lines 12–13 cover states, transitions, acceptance, and DFA tracing for
  token recognition.
- The user-provided `CD_Content-20261204T210222Z-1-001.zip` is unpacked into
  [instructor sources](sources/README.md). The lecture index and both
  lecture images formerly linked from Drive are available locally.
- The pilot adapts The Compiler Notebook §1.7, Figure 1.2, replacing `a` with
  `1` and `b` with `0`. The state marker and input counter should move together.
  A loop consumes a digit even though the state stays the same. For a
  whole-string trace, check acceptance only after all input is read.
- Contest 1 Q2 (6 marks) requires constructing an equivalent DFA, describing
  its language, and writing a regular expression. This pilot teaches the
  prerequisite skill of reading and checking a DFA. Mid-Sem Set A Q2 Part 1
  and the Re-Mid Set B Q2 supply later lexer applications.

## Re-render the original narrated pilot

The scene uses macOS `say` (Tara, English India), FFmpeg, Pango, Cairo, and
Python 3.12. The tested 3b1b/manim revision uses the wgpu renderer. Install
`av` explicitly for this revision's video module import. Run from the
project root with FFmpeg and Homebrew's pkg-config on PATH. The scene logs
the chapter start times. The finished MP4 was remuxed with those chapters,
normalized narration, and fast-start metadata.

```sh
uv venv --python 3.12 /tmp/cd-manim-env
uv pip install --python /tmp/cd-manim-env/bin/python av 'manimgl @ git+https://github.com/3b1b/manim.git@fafa083a4fb274bba9cabde0b6e2f50ba6da0622'
PYTHONDONTWRITEBYTECODE=1 /tmp/cd-manim-env/bin/manimgl lessons/dfa-tracing/dfa_tracing.py DFATracing -w -q --hd --fps 30 --video_dir lessons/dfa-tracing --file_name dfa-tracing
```
