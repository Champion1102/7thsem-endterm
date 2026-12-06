# Tutor-led videos and diagnostic practice

The learner found the first regex film too compressed. It introduced most
of the notation before showing what problem the notation solved. The
[revised Writing patterns lesson](../lessons/00-foundations/topic.html)
starts with two rows of digits and returns to those same rows to build and
check a complete rule.

## Design decisions

| Evidence | Production decision |
| --- | --- |
| A 2022 review of instructional video found support across contexts for coherence, segmentation and learner control. The literature varied in how designs and outcomes were measured. [Fyfield, Henderson and Phillips](https://research.monash.edu/en/publications/improving-instructional-video-design-a-systematic-review/) | Give each chapter one decision in the same worked problem. Let the learner seek to the decision or open its step in the walkthrough. Keep the source of a moving digit visible and drop any detail that competes with it. |
| A 2023 mathematics meta-analysis found a moderate average benefit for worked examples. The advantage was smaller in studies with added self-explanation prompts. [Barbieri and colleagues](https://doi.org/10.1007/s10648-023-09745-1) | Show a complete solution in plain English, then name the exam terms. Give one focused prediction after the learner sees worked cases. Leave the answer off the board during the pause. |
| A 2025 meta-analysis found a small average advantage for retrieval practice over elaborative study, with stronger results in comparisons that supplied corrective feedback. [Retrieval Practice Versus Elaborative Encoding](https://doi.org/10.1007/s10648-025-10076-6) | Ask for an answer from memory and explain the first point of divergence. A learner who can spot matching strings should also be able to write a rule and explain its parts. |

These findings inform the pilot. Before assuming the format improves exam
performance, give a fresh problem with the notes closed. For example, at a
later session ask for a regex for binary strings that start with `01`.
Check whether the learner can write the pattern, explain why both initial
digits are required, and justify one match and one near miss.

## Apply the method to the next topic

1. Pick one representative task from the syllabus or past questions.
   List what a first-time learner must know to understand the first move.
2. Start the video with the problem. Keep the current input and the written
   work visible. Have Heart say what to look at, which move to make and why.
   Introduce each technical term once its example makes sense.
3. Work all the way to a finished answer before asking for a prediction.
   Hold the question before revealing the next move. Test a close wrong
   answer and a boundary case when they illuminate the rule.
4. Offer a replayable walkthrough and a fresh practice problem. Design
   the score around evidence the learner can produce. For DFA tracing this
   could be the state sequence, final decision and explanation. For regex
   it is recognizing matches, writing a rule and explaining the ending.
5. Review the actual render with and without sound. Check that the named
   object is visible while Heart talks about it, captions fit at laptop
   size, and links land before the relevant move. Test correct, incorrect
   and incomplete submissions before relying on the report.

## The compiler examples in this batch

- **Pre-teach the pieces.** The automata warm-up shows a remembered yes or
  no, then a single arrow and a short branch, before the large ε-NFA.
  Component-first instruction helped learners in experiments on other
  systems. Here the check is whether the learner can trace a fresh row
  without the tutor. [Mayer, Mathias and Wetzell](https://pubmed.ncbi.nlm.nih.gov/12240927/)
- **Use each step name again.** Labels such as “read one symbol” and
  “collect free moves” describe actions the learner can repeat on paper.
  The introductory programming study found better early quiz performance
  and fewer failures or withdrawals in the subgoal-labelled group.
  Mean exam performance did not differ significantly, and learners chose
  their sections. [Margulieux, Morrison and Decker](https://doi.org/10.1186/s40594-020-00222-7)
- **Let the learner revisit a decision.** Chapter jumps and single-step
  controls give the learner time to compare the input and the current
  working. The evidence varies by study design. A 2019 meta-analysis found
  benefits for meaningful segments. A 2025 analysis restricted to Mayer's
  studies found a smaller, inconclusive segmentation estimate.
  [Rey et al.](https://doi.org/10.1007/s10648-018-9456-4) · [2025 boundary-conditions analysis](https://doi.org/10.1016/j.edurev.2025.100730)
- **Fade the worked example into paper practice.** After a full trace, ask
  the learner to write one missing move, then try a whole problem with the
  notes closed. Use the instructor's notation and check which clue
  justifies each step. [Atkinson, Renkl and Merrill](https://doi.org/10.1037/0022-0663.95.4.774)
