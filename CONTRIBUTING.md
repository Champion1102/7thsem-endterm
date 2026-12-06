# Contributing to the study project

Start with the [README](README.md) and open `study.html` from the clone.
Everything needed to run the browser lessons is checked in. The
[learning method](LEARNING-METHOD.md) records what the learner confirmed.

## Where to work

| Path | What lives here |
| --- | --- |
| [`study.html`](study.html) and [`teaching-plan.html`](teaching-plan.html) | The study roadmap, progress summaries, marks scenarios, and lesson order. Keep the [README roadmap](README.md#exam-roadmap) aligned. |
| [`lessons/00-foundations/`](lessons/00-foundations/) | The introductory walkthrough and the accepted Watch → Walk through → Practice example for regex. Use `topic.html` for the full sequence and `start-here.html` for the Foundations steps. |
| [`lessons/01-automata/`](lessons/01-automata/) | The first-look film, expanded DFA/NFA films, walkthrough, scored practice, and old Contest 1 bookmarks. |
| [`lessons/course-topic.html`](lessons/course-topic.html) and [`assets/course-topic.js`](assets/course-topic.js) | The shared offline lesson player. Topic IDs select the content files and media. |
| [`lessons/02-lexer/`](lessons/02-lexer/), [`lessons/03-cfg/`](lessons/03-cfg/), [`lessons/04-predictive/`](lessons/04-predictive/) | Instructor-aligned lesson data, step boards, practice checks, paper exercises, Manim scene source, and published media. |
| [`assets/`](assets/) | Shared styles, video logic, and browser-local progress. Progress stays with each learner's browser. |
| [`sources/`](sources/README.md) | Instructor references and original assessments, grouped by material type. |
| [`research/`](research/) | Teaching research, past-paper evidence, Manim production notes, and visual studies. |

## Build or improve a lesson

1. Pick one syllabus block and read the instructor's worked example and
   relevant assessment. Write a correct solution before storyboarding.
   Record whether each example is printed, adapted, or newly written.
2. Use the [learning method](LEARNING-METHOD.md) to plan a Heart-narrated
   film, a self-paced walkthrough, and scored practice with a fresh
   written problem. The [Manim notes](research/manim.md) show how to make
   the evidence for a decision visible in the motion.
3. For a new lesson using the shared player, follow `lessons/04-predictive/lesson.js`
   as an example. Register the topic ID and folder in `assets/course-topic.js`
   and use the shared player's `video/lesson.mp4` and `video/lesson.jpg`
   paths. Add its roadmap entry and update progress IDs where the topic is
   meant to be tracked. Keep chapter and walkthrough links stable.
4. Open the changed flow with networking off. In desktop Chrome and Safari
   or WebKit, check the video, a chapter jump, the corresponding walkthrough
   step, and correct, incorrect and incomplete practice attempts. Confirm a
   feedback link opens the right move and roadmap resume works. On a media
   change, use the [render checklist](docs/rendering.md#check-and-package).
5. Make a focused branch and open a pull request in the private repository.
   Include the source pages or question, what changed for the learner,
   the checks run, and any teaching choice awaiting learner feedback.

## Where to pick up

The first five blocks have lesson flows through Predictive parsing. Keep
published coverage, a learner's recorded results, and exam-mark scenarios
distinct. **Bottom-up parsing** is the next block on the roadmap. Lecture 13
works through SLR(1), Lecture 14 covers CLR(1) and LALR(1), and both written
mid-sem forms give a 10-mark ACTION-table question with a supplied automaton.
See the [source index](sources/README.md#find-material-by-syllabus-block)
and [paper audit](research/first-five.md) before extending it.
