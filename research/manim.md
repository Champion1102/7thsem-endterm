# Manim for compiler lessons

Use the project's [pinned ManimGL revision](https://github.com/3b1b/manim/tree/fafa083a4fb274bba9cabde0b6e2f50ba6da0622)
and Kokoro Heart for films. The learner chose Manim after seeing the
HyperFrames trial. Use this alongside the [learning method](../LEARNING-METHOD.md)
when turning a written solution into a scene.

## What to borrow from published scenes

- **Keep the evidence visible as it enters the answer.** In *Convolutions*,
  3Blue1Brown holds a dice grid in place, marks a row and column, and copies
  the relevant dice into the probability calculation. For LR exam work,
  trace the automaton edge, select its table cell, then show why that cell
  receives a shift. For a reduce, show the completed item and the source
  of the lookahead column. [Shot at about 4:10](https://youtu.be/IaSGqQa5O-M?t=250)
  · [Grid and reveal code](https://github.com/3b1b/videos/blob/31f8ffe785e860477a6051fde983c02c7d165bc2/_2023/convolutions2/dice.py#L241-L301)
- **Show the relationship before introducing its representation.** In
  *Attention in transformers*, boxes and arrows establish how words relate
  before vectors appear in those positions. In Flex, anchor both match
  spans at the same cursor. Show the deciding lengths or rule order before
  emitting the winning token. [Shot at about 4:40](https://youtu.be/eMlx5fFNoYc?t=280)
  · [Scene code](https://github.com/3b1b/videos/blob/31f8ffe785e860477a6051fde983c02c7d165bc2/_2024/transformers/attention.py#L10-L100)
- **Show the one structural change that matters.** In *Huffman Codes*,
  Reducible moves two nodes together, introduces the parent, then copies
  the parent back into the sorted list. For a grammar derivation, grow one
  branch and copy its symbols into the next written row while the rest
  of the row holds still. For ambiguity, line up the same terminal word
  under both trees so the difference in grouping is easy to see.
  [Shot at about 25:50](https://youtu.be/B3y0RsVCyrw?t=1550)
  · [Merge scene code](https://github.com/nipunramk/Reducible/blob/88f4f8f7da11443b4e995bf0c71683c55e2cf17b/2021/Huffman/huffman.py#L657-L748)

## Design the move before animating it

| On paper | On screen |
| --- | --- |
| Locate an LL(1) or LR table entry. | Keep the stack, input, and table on one board. Carry a copy of each clue to its header, guide the eye across the row and down the column, then give the intersection a clear outline. Copy the selected entry into the written trace. |
| Apply a grammar production. | Keep the terminal context in place. Replace the chosen nonterminal with the right-hand side under it. Keep a derivation line or tree branch visible after the motion so the learner can reconstruct the move. |
| Read or skip a symbol in an automaton. | Highlight the edge for the current symbol, then move the state marker. Change the read count on arrival. On an ε move, keep the input cursor still. Use a separate mark for acceptance. |
| Decide which Flex rule wins. | Keep both match spans anchored to the same input position. Reveal them in turn, compare their lengths, then carry the winner into `yytext`. Use rule order to resolve a tie. |

Use `TransformFromCopy` when a clue belongs in two places. It keeps the
source visible while the result gains a label or enters a trace. Animate
distinct groups for repeated glyphs with different jobs, such as the `a` on
the stack and the `a` in the input. A brief `ShowPassingFlash` can link the
pair when it is time to match. Keep the selected cell or the new trace
line visible after the cue ends.

For the automata conversion revisit, open with the same one-letter move
the learner draws in Contest 1 Q2. In the current NFA film, the read count
reaches `1 / 1` during the first branch and the narration then follows a
second branch on that same `a`. Start the markers from `q2` and `q3`
together and update the shared read count when they arrive. Hold the raw
result `{q3,q4}`, then follow ε without moving the input. Show the original
set `A = {q1,q2,q3,q4}` and the new set `B = {q2,q3,q4}` beside the
diagram as `B` enters the row for `A`. The contest uses solid ε arrows, so
keep their labels clear. Check transfer with the changed-arrow problem on
paper. This storyboard is awaiting a render and learner feedback.
[Existing branch sequence](../lessons/01-automata/nfa_film.py#L526)
· [Practice variant](../lessons/01-automata/automata-practice.js#L77)

Studies with mechanical diagrams support cueing the relationship between
events and asking learners to predict the next movement from a held frame.
Check whether those choices help on a fresh written compiler problem.
[Boucheix et al.](https://doi.org/10.1016/j.learninstruc.2012.11.005)
· [Hegarty, Kriz and Cate](https://doi.org/10.1207/s1532690xci2104_1)

## ManimGL techniques verified locally

| Technique | Implementation on the pinned build |
| --- | --- |
| Carry a specific symbol through a rewrite | Use `TransformMatchingStrings` with explicit `matched_pairs` and `select_part` for repeated glyphs. `key_map` acts on every matching occurrence. Use `TransformFromCopy` when the source must stay in view. [Matching source](https://github.com/3b1b/manim/blob/fafa083a4fb274bba9cabde0b6e2f50ba6da0622/manimlib/animation/transform_matching_parts.py#L21-L189) |
| Inspect detail inside a large automaton or table | On `Scene`, use `self.frame.save_state()` and `self.frame.animate.reorient(center=…, height=…)`. Pin the caption with `fix_in_frame()` and restore the frame afterward. Assign `set_z_index()` to individual backgrounds and marks where needed. It recurses through groups by default. [Camera source](https://github.com/3b1b/manim/blob/fafa083a4fb274bba9cabde0b6e2f50ba6da0622/manimlib/camera/camera_frame.py#L178-L195) |
| Synchronize a marker with its trail | Drive both from one `ValueTracker` using `quick_point_from_proportion()` and `pointwise_become_partial()`. This was checked over 32 updates. Use `Dot(fill_color=GOLD)` on this build. The test with `color=GOLD` rendered a white dot. [Path source](https://github.com/3b1b/manim/blob/fafa083a4fb274bba9cabde0b6e2f50ba6da0622/manimlib/animation/movement.py#L105-L118) · [Dot source](https://github.com/3b1b/manim/blob/fafa083a4fb274bba9cabde0b6e2f50ba6da0622/manimlib/mobject/geometry.py#L423-L457) |
| Time discrete actions against speech | Set easing on child animations. `AnimationGroup` and `Succession` put children on a group schedule. Use separate `play()` and `wait()` calls when the next move must follow a particular clause or hold. [Timing source](https://github.com/3b1b/manim/blob/fafa083a4fb274bba9cabde0b6e2f50ba6da0622/manimlib/animation/composition.py#L89-L154) |

For examples written for Manim Community, translate the API before using
them. This project uses `manimgl`, `from manimlib import …`, `ShowCreation`,
and `Tex(..., isolate=…)`. Community Edition examples often use `manim`,
`from manim import …`, `Create`, and `MathTex(..., substrings_to_isolate=…)`.

## Worked motion study

[Which rule finishes the middle?](manim/lookahead-study.mp4) revisits
Lecture 10's `abba` example. After reading `abb`, the stack ends in `B` and
the next input is the final `a`. The shot copies those clues to the row
and column, writes `B → ε` in the paper trace, and removes `B` while the
input cursor stays on `a`. The next action matches the two `a` tokens and
advances the cursor to `$`. The stack top is on the right, as in the
instructor's example. [Existing walkthrough](../lessons/04-predictive/lesson.js)
· [Scene source](../lessons/04-predictive/lookahead_study.py)

The 29.3-second standalone study was checked at 1080p and 30 fps. Sampled
frames show that the rule arrives in the paper trace before the stack
changes, and that the cursor stays put until the two `a` tokens match.
Both streams decoded in full. The learner has yet to evaluate the pacing.

## Render and review

Run from the project root with the existing ManimGL and Kokoro setup.
`CD_TTS_DIR` can point to a different installation of the same local model.

```sh
mkdir -p /tmp/cd-manim-lookahead
PYTHONPATH=lessons/04-predictive PYTHONDONTWRITEBYTECODE=1 \
  /tmp/cd-manim-env/bin/manimgl lessons/04-predictive/lookahead_study.py \
  LookaheadStudy -w -q -m --fps 30 \
  --video_dir /tmp/cd-manim-lookahead --file_name draft
```

Use `--hd` in place of `-m` for the 1080p export. Keep the same frame
rate from the timing review to the final render.

1. Give each spoken cue a short caption, a specific visible action, and
   a hold. For a move tied to a word, check the offset by listening or split
   the narration on a natural pause. The installed Kokoro model produces
   audio without phoneme timestamps. For repeated renders, cache WAVs by
   text, model, voice, rate, and synthesis options. [Code-driven narration workflow](https://solmaz.io/code-driven-videos)
2. Use `-s -e LINE` for interactive scene work and `-n START,END` to debug
   a range of `play()` and `wait()` calls. Cut narrated review clips from
   a complete render. A local range test produced 2.40 seconds of picture
   alongside 7.89 seconds of misaligned audio. Use a separate `TMPDIR` for
   each simultaneous render. [3Blue1Brown's authoring workflow](https://github.com/3b1b/videos#workflow)
3. Review the setup, motion, and held result at laptop scale, muted and
   with Heart. Check that each changed value agrees with the written trace,
   then decode the complete file with FFmpeg and check the streams with
   FFprobe. For a published lesson, build the chapter metadata and offline
   seek links from the same final timeline and keep the end hold when muxing.
