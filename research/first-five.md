# Instructor evidence for the first five study blocks

The source is the instructor's course bundle and the supplied syllabus.
Find the original files in the [course source index](../sources/README.md).
The lesson pages name the exact examples they use and distinguish adapted
problems from the original questions.

| Block | Source and teaching convention |
| --- | --- |
| 1. Foundations | Lectures 01–03 and *The Compiler Notebook*, opening sections. Start with a visible line of code, then distinguish its text, tokens, and patterns. In some formal-language notation, infix `+` means union. In Flex, postfix `+` means one or more. |
| 2. DFA and NFA | Lecture 04 pp. 12–17 and Contest 1 Q2, pp. 1–2. Start with the states reachable by ε, read exactly one symbol, then follow ε again. One set becomes one DFA row. The original contest diagram accepts `a*`. In the practice variant, changing the upper exit arrow to `a` gives `aa*`. |
| 3. Lexical analysis and Lex/Flex | Lecture 05 pp. 4–6, Lecture 07 pp. 2–7, and the Lecture 15 Lex/Yacc lab. Compare matches at the current position. Use rule order for equal lengths. Mid-Sem A Q2 asks for a number pattern, the semantic value receiving `atof(yytext)`, parser blanks and a build command. Re-Mid B Q2 asks for complete scanner actions and the exact printed output. Its non-whitespace rule includes punctuation. |
| 4. CFG, ambiguity and PDA | Lecture 08 and *The Compiler Notebook* §§2.5–2.7. Contest 1 Q1 wants a proof of ambiguity for the given grammar. Show one terminal string with two trees. Q3 asks for a PDA for `S → (S)S | ()`. Keep the literal base pair `()`. The Notebook uses the top at the left for its PDA stack and accepts by empty stack once input is consumed. |
| 5. Predictive parsing | Lecture 10 pp. 1–23 for the parser, worked traces, FIRST/FOLLOW and table construction. Lecture 11 continues conflict and recovery. Keep `$` and the top-at-right stack convention in the worked LL(1) traces. Re-Mid B Q1 is an SLR table question with FOLLOW sets already given. Direct LL(1) marks are unavailable in the supplied written papers. |

## What the marks can tell us

Contest 1 printed 15 marks, with 5 for ambiguity, 6 for automata and 4 for
CFG-to-PDA. Mid-Sem Set A printed 15, with 10 for canonical LR and 5 for one
mixed Lex/Yacc question. Re-Mid Set B printed 15, with 10 for SLR and 5 for
Lex. Either Contest 2 form printed 25 for later-block tasks.

One practice mix using Contest 1, **one** written Mid-Sem form and **one**
Contest 2 form totals 55 marks. The B route gives 20 marks directly in the
first five blocks. The A route gives 15 directly plus the mixed 5-mark
question. Assigning all five mixed marks to Lex would overstate what is
known about that paper. The archive supplies no final paper or topic
blueprint. There is no defensible probability of passing based on these
forms alone.

The roadmap shows conditional scores. For a 100-mark paper with 50 marks
in the first five topics, 70% accuracy there and 20% elsewhere gives
`0.50 × 70 + 0.50 × 20 = 45` marks. The examples use assumed first-five
shares of 30%, 50% and 70%. They illustrate sensitivity to the paper mix.
Use fresh timed paper work to set the accuracy inputs. The practice app
points measure its own checks. Lecture 01 p. 6 also gives the final exam
a 40% weight in the overall course grade. The dashboard's 40% line is the
learner's raw-score planning target.

## Animation choices

- On the full worked films, keep the instructor's table and stack
  conventions where they carry into written answers. Use an on-screen
  marker when an input position, stack top, state, or table cell changes.
- [HyperFrames trial](hyperframes/first-tile.mp4) rendered one six-second
  shot locally with the open-source CLI 0.10.15. Its [HTML source](hyperframes/first-tile.html)
  shows exactly one digit consumed and the next tile held still. FFmpeg
  decoded all 144 frames at 960 × 540 and 24 fps. The trial used no account,
  and the scene used synthetic data. See the [official release](https://github.com/heygen-com/hyperframes/releases/tag/v0.10.15).
- The learner found the trial visually underwhelming. The revised
  [nine-second DFA motion study](dfa-motion/first-digit.mp4) was rendered
  from a [ManimGL scene](dfa-motion/scene.py) at 1080p and 60 fps with Heart
  narration. It carries the input `1` to its matching arrow label, moves a
  marker along the arrow, and then updates the current state and read count.
  The `0` remains visible throughout. Sampled frames confirm that sequence,
  and both streams decoded in full. The study is awaiting learner feedback.
- The learner chose to keep Manim for lesson films. See the
  [Manim production notes](manim.md) for examples and locally tested
  techniques. Native HTML, CSS and SVG keep the walkthrough interactive
  and offline.
