# Compiler Design end-semester preparation

**Goal** · Pass the exam with a cushion above 40%. The syllabus sets the scope
and the instructor's worked examples set the depth. Past papers show formats
and difficulty. The end-semester topic weights are unknown.

## Get started

Clone this private repository after accepting the collaborator invitation.
Open `study.html` from the checkout in a desktop browser and select **Start
from the beginning**. The lessons, videos and practice work offline. Browsing
and editing the lessons require no build step, API key, or AI subscription.

```sh
git clone https://github.com/HarshalNerpagar/7thsem-endterm.git
cd 7thsem-endterm
```

On macOS, run `open study.html`. On Windows, open `study.html` from File Explorer.

- **Contributors** can start with the [contribution guide](CONTRIBUTING.md).
- **Claude Code and other coding agents** have a [Claude entry point](CLAUDE.md)
  and [shared project instructions](AGENTS.md). Start `claude` in the clone
  and name the lesson or source question you want to work on.
- **Instructor materials** are indexed in [Course sources](sources/README.md),
  including the syllabus, lectures, written papers, and Lex/Yacc labs.
- **Film authors** can follow the [reproduction guide](docs/rendering.md)
  for ManimGL and Heart.

## Available lessons

[Foundations](lessons/00-foundations/start-here.html) starts with
one line of source code and teaches the words used in the lessons.
[Writing patterns](lessons/00-foundations/topic.html) takes you through a
tutor-led regex video, a self-paced walkthrough, and a scored practice session
with links back to the moves worth reviewing.
[DFA and NFA](lessons/01-automata/topic.html) opens with a short lesson on
one input digit, one branch, and one ε move before the full Contest 1
worked example. The next three lessons run through
[Lex/Flex](lessons/course-topic.html?topic=lexer),
[CFG, ambiguity and PDA](lessons/course-topic.html?topic=cfg) and
[Predictive parsing](lessons/course-topic.html?topic=predictive).
Each has a narrated film, a walkthrough, scored checks and paper practice.

Record finished blocks and view scores in the study roadmap. Its marks
scenarios use assumptions about the paper and your accuracy. The
[source audit](research/first-five.md) records what past papers actually
awarded and why those weights cannot predict the final.

The [learning method](LEARNING-METHOD.md) records learner preferences,
teaching decisions, assessment expectations, and the handoff for future threads.

## Exam roadmap

Complete Foundations before reading automata diagrams. In the next lesson,
trace a DFA before using the NFA diagram from the contest. Cover a short
working version of every syllabus block before deepening procedures. Within a
block, practise the listed written output first. The
[teaching plan](teaching-plan.html) lists the explanation order and the first
example or check for each concept group.

| Order | Block | First pass and what to write in the exam | Further topics |
| --- | --- | --- | --- |
| 1 | Compiler and regex foundations | Draw the compiler pipeline and locate the lexer. Define alphabet, string, language and ε. Use union, concatenation and star to write a small token regex. Identify keywords, identifiers, literals and operators. | Formal language hierarchy, extended regex shorthand, equivalences and properties. |
| 2 | DFA and NFA | After Foundations, trace both machines. Follow ε arrows, convert an NFA using subset construction, mark the accepting sets and state the language and regex. | Thompson construction (base, union, concatenation and star), DFA minimization, manual scanner state layout. |
| 3 | Lexical analysis and Lex/Flex | Apply longest match and priority to a short input. Read a Lex rule, predict its action and fill blanks in a small lexer. Know the build steps in the instructor's examples. | Lookahead, whitespace and comment rules, lexical errors and recovery, buffering, token stream formatting, scanner trade-offs, specification and testing. |
| 4 | CFG, ambiguity and PDA | Identify grammar symbols and productions. Write leftmost and rightmost derivations, draw a parse tree, and demonstrate ambiguity with two trees for one string. Trace a simple stack move and practise the course's CFG-to-PDA pattern. | CNF, acceptance by final state or empty stack, CFG–PDA equivalence, grammar for expressions, assignments, booleans and control flow. |
| 5 | Predictive parsing | Remove direct left recursion, left-factor, compute FIRST and FOLLOW including ε, fill an LL(1) table and explain a conflict or trace a short input. | Indirect recursion, recursive descent and backtracking, predictive driver and recovery, precedence, associativity and dangling-else. |
| 6 | Bottom-up parsing | Read a dotted item. Given an automaton, fill shift, reduce, accept and error entries in SLR(1) and CLR(1). Explain the conflict result and do one short stack trace. Start with the supplied mid-sem formats. | Build LR(0) closure and GOTO sets, compute LR(1) lookaheads, construct CLR and LALR state sets, diagnose both conflict types, read small Yacc/Bison or PLY specs and precedence declarations. |
| 7 | AST, types and intermediate code | Turn a parse tree into a small AST. Apply an arithmetic or assignment type rule with widening. Write three-address code, count temporaries, identify leaders and split basic blocks. Write labels and jumps for one `if` or loop. | Type constructors, nominal vs. structural equivalence, static vs. dynamic types, boolean and relational TAC including short-circuiting, remaining control-flow forms, break/continue targets. |
| 8 | Turing machines and decidability | Trace state, tape, head, and one or two moves. Distinguish halt, loop, accept and reject. Compare recognizable and decidable languages, including complement facts. State the Halting Problem, reduction direction, Rice's theorem, and give a small example. | TM variants, Church–Turing thesis, a worked reduction proof, and the consequences for analysis and optimization. |
| 9 | Runtime and code generation | Label stack, heap, static and code areas. Trace a small call frame and parameter example. Map short arithmetic or branch IR to assembly and identify opcode, operand and addressing mode. | Calling conventions and saved registers, heap allocation, liveness, interference graphs, coloring and spilling, virtual machine and IR-to-bytecode mapping. |
| 10 | Optimization, complexity and testing | Transform a short example using constant folding and propagation, dead-code elimination or one peephole rule. Explain in a sentence what changed and why it is valid. Define P, NP and NP-hardness at the course level, and give examples of unit and regression tests. | Strength reduction, unreachable vs. useless assignments, interactions and phase ordering, heuristics and optimization limits, pipeline integration and fuzzing. |
| 11 | Mixed exam practice | Write a timed mixed set. Mark it and rework the first step where each error occurred. | Repeat the question types that cost the most time or marks. |

### Priorities when time is tight

1. **Protect the written skills first.** Trace and convert automata, demonstrate
   grammar ambiguity, read the given LR automaton and fill ACTION cells, use
   FIRST/FOLLOW, and write small TAC and basic-block answers.
2. **Breadth for shorter questions.** Practise Lex/Flex rules, Turing-machine
   tracing and computability distinctions, types and runtime memory, and the
   basic optimization rules.
3. **Deepen the rest after the first sweep.** Add complete automaton/item-set
   construction, formal proofs and reductions, scanner or parser integration,
   and the more involved backend and optimization problems using worked lecture
   examples.

### What the previous assessments support

- **Contest 1** asks for a grammar ambiguity proof (5 marks), NFA conversion
  with a language and regex (6), and a CFG-to-PDA construction (4).
- **Mid-sem Set A and Re-Mid Set B** each devote 10 of 15 marks to filling a
  parsing table from supplied information (CLR and SLR respectively), followed
  by a 5-mark Lex/Yacc or Lex task.
- **Contest 2** uses short objective, matching and numerical questions. Its
  sets sample TAC, types, runtime storage and computability, including questions
  on the number of expression temporaries and stack frames.
- For backend topics absent from those examples, use the syllabus and the
  worked instructor notes. Start with one representative problem per type.

### How a session works

Watch the narrated topic video for a complete example. Walk through the
animation one move at a time to see each rule in detail. Then answer a fresh
question with the notes closed. For a procedure, show the intermediate work
a marker can follow. For theory, write a definition and one example or
distinction.
