# How we build and use the study lessons

Read this alongside [AGENTS.md](AGENTS.md) when opening a new project thread.
It records the method that grew out of Foundations and says where to pick up.

## What the learner confirmed

- Teach from zero. Use a familiar example first, explain what changes and
  why, and give the exam name once the idea is clear. The learner liked the
  beginner wording and the **5:32** tutor-style regex video. There is room
  for small script refinements as the learner uses the system.
- Use Heart, Kokoro `af_heart` in US English, as the tutor voice. Make the
  video feel like Heart is guiding a beginner through a problem. The first
  1:39 regex cut felt like a list of terms.
- Keep animation, narration, and relevant text together. The self-paced
  walkthrough should have a full-window option and remain clear with audio
  off. Design for the MacBook and a larger desktop display. Move practice
  questions into their own stage.
- The learner liked the Foundations walkthrough and practice after the
  revisions. Practice needs a score at the end, a skill breakdown, and a
  direct way back to weak moves. Scoring a correct prediction is different
  from scoring an answer the learner constructed.
- The first view of DFA/NFA was still difficult. Give the learner the parts
  before the full diagram. Keep the old and new state visible around each
  move. Show a stopped path or an ε move on two circles before moving to a
  larger contest diagram. The learner prefers enough time to understand each
  step, including a longer film where needed.
- Match the instructor's written conventions and exercises. Keep the source
  file and page or question in the lesson. Draw original animation in the
  project's pinned 3Blue1Brown ManimGL. The learner chose to keep Manim for
  the lesson films.
- Compiler Design is pass-first, with a cushion above the 40% cutoff.
  Reuse the teaching format across subjects. Set depth and priorities from
  each subject's own syllabus and assessment evidence.

## The three stages

### Watch

Open with one task a beginner can understand. Start with the example on
screen, work one complete solution, and explain which clues determine the
next move. Hold the diagram while Heart explains the reason. Use motion for
changes that matter, such as reading a symbol, moving a state marker, or
adding one table entry. Put a prediction after a worked example and leave
the answer off the board during the pause. End with the written result the
exam calls for. Let the depth of that result determine the length.

Use chapters when a learner may need to replay a decision. A video chapter
and a walkthrough step should tell the same story. Adjacent chapters may
share a step. Keep the lesson local and usable offline.

### Walk through

Reuse the same important examples, symbols, and visual cues. Let the learner
advance one move at a time, go back, replay, and turn Heart on when useful.
Keep the diagram, its current input or working, and the explanation visible
together. Save the step and move and give it a bookmark. Preserve previous
bookmarks when rebuilding an older lesson.

### Practise and assess

Give a fresh near-transfer problem. Start with short concrete checks, then
ask the learner to produce the whole answer and explain an important
decision. In DFA/NFA this means tracing states, writing the new state sets
and table, marking what accepts, then giving the language and regex.

Show a score, checked coverage, and gaps by skill. Use feedback that names
the exact position, symbol, or row where the answer failed. Make retries and
relevant walkthrough steps easy to find. Tell the learner what the checker
examined. For example, the Foundations regex pattern point covers strings
through four digits. A later unassisted paper answer is stronger evidence
that the learner can use the method in an exam.

## How to extend the project

1. Read the syllabus and one past question. Pick the smallest exam-relevant
   result to teach and give yourself a correct worked answer before filming.
2. Split substantial topics into coherent parts when that helps pacing.
   Review the teaching sequence, check the domain reasoning, and design
   practice in parallel when the learner requests the council.
3. When building pages, reuse the offline Watch → Walk through → Practice
   flow from the existing lessons. Narrate the film with Heart, provide
   keyboard-accessible controls, and keep step and practice links stable.
4. Verify the finished flow in desktop Chrome and WebKit. Play the local
   media, check chapter and resume links, trace the animation with sound
   off, then submit correct, incorrect, and incomplete practice work.
5. When the learner gives feedback, update this file and the current
   direction in [AGENTS.md](AGENTS.md). Label a rendering or browser check
   as verified and a new teaching choice as awaiting learner feedback.

## Start here in a new thread

- [Study roadmap](study.html) is the entry point. The [exam roadmap](README.md#exam-roadmap)
  and [beginner teaching plan](teaching-plan.html) give the course scope.
- [Foundations](lessons/00-foundations/start-here.html) introduces the compiler,
  tokens, strings and languages. [Writing patterns](lessons/00-foundations/topic.html)
  is the accepted model for the full three-stage flow.
- [DFA and NFA](lessons/01-automata/topic.html) starts with reading a machine,
  then moves through branching and ε into the Contest 1 Q2 conversion.
  It has a short first-look film and walkthrough, two detailed Heart films,
  a nine-step full walkthrough and six scored questions.
  The changed-arrow exercise grades the intermediate sets, DFA table,
  language and regex. Its unary regex check compares reachable state sets
  until they repeat, so it can recognize equivalent answers and give a
  counterexample when the language differs.
- [Teaching-video research](research/teaching-videos.md) records where the
  design guidance comes from and its limits. [Manim production notes](research/manim.md)
  cover scene design, the tested ManimGL APIs, and render review.
  [Local narration](research/local-narration.md)
  records the Mac setup, Heart, and how to rerender the material. [Learning tools](research/learning-tools.md)
  records visual tools already investigated for later lessons.
- [First-five source audit](research/first-five.md) records the practice
  paper marks, instructor conventions, scenario limits and HyperFrames test.
  The roadmap links to the Lex/Flex, CFG/PDA and Predictive parsing lessons.

The rebuilt DFA/NFA flow was verified offline in desktop Chrome and WebKit
at 1280 × 720 and 1920 × 1080. Both videos, chapter jumps, move narration,
the scoring report and review links worked. The [legacy walkthrough](lessons/01-automata/contest-dfa.html)
still opens its original step bookmarks. Learner feedback on the rebuilt
topic will guide the next revision.
