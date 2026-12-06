# Compiler Design: YouTube watch paths per block

Compiled on 2026-12-07 for the end-semester exam on 2026-12-09. The learner is a beginner. The data the app reads is in [`subjects/compiler-design/videos.json`](../subjects/compiler-design/videos.json).

Each block has a **watch path**: a short ordered playlist of clips (a video plus a start and end time) that together cover the block's exam topics once, with the least watch time and no repeats. There is an English path for every block and a Hindi path where Gate Smashers or KnowledgeGATE have usable material. Every other verified video stays in the block's `videos` list. The app shows them collapsed under "More videos": `alternative` videos come first (the same topics in another language or style), then `deeper` ones (long lectures and worked sets).

## Summary

| Block | Title | English path | Hindi path | EN coverage of topics | Gaps | More videos |
|---|---|---|---|---|---|---|
| 01 | Compiler and regex foundations | 7 clips, 27 min | 2 clips, 15 min | 7/9 (78%) | 2 | 3 |
| 02 | DFA and NFA | 6 clips, 43 min | 3 clips, 26 min | 7/9 (78%) | 2 | 6 |
| 03 | Lexical analysis and Lex/Flex | 5 clips, 19 min | 2 clips, 11 min | 7/12 (58%) | 5 | 4 |
| 04 | CFG, ambiguity and PDA | 8 clips, 52 min | 3 clips, 25 min | 11/13 (85%) | 2 | 5 |
| 05 | Predictive parsing (LL(1)) | 11 clips, 66 min | 4 clips, 30 min | 14/14 (100%) | 0 | 4 |
| 06 | Bottom-up parsing (SLR, CLR, LALR) | 6 clips, 62 min | 2 clips, 20 min | 14/17 (82%) | 3 | 6 |
| 07 | AST, types and intermediate code | 6 clips, 36 min | 2 clips, 14 min | 9/16 (56%) | 7 | 12 |
| 08 | Turing machines and decidability | 8 clips, 45 min | 3 clips, 22 min | 12/15 (80%) | 3 | 8 |
| 09 | Runtime and code generation | 7 clips, 37 min | none | 12/17 (71%) | 5 | 7 |
| 10 | Optimization, complexity and testing | 9 clips, 36 min | 1 clip, 10 min | 10/15 (67%) | 5 | 8 |

Overall, the English paths cover **103/137 topics (75%)** in **423 minutes** of clips. The weakest blocks are 07 (AST, types and TAC), 03 (Lex/Flex) and 10 (optimization). Their best videos are long Sudhakar Atchala or Gate Smashers lectures without captions or chapters, so they cannot be cut into verified clips. Use the walkthrough concept named in each gap.

## How the paths were made

- **Topic strings.** Each clip's `covers` and each gap's `item` is an exact topic string from the block's `topics` list in `subjects/compiler-design/subject.js`. A topic appears in `gaps` exactly when no English clip covers it. Gap notes kept the earlier advice and walkthrough concepts (`walkConcept`). The old gap items that were not syllabus topics, such as stack conventions and exam formats, were folded into the notes or the block caveats below.
- **Real timestamps.** Each video's auto-captions were downloaded with `yt-dlp` (`--write-auto-subs`, `en`/`en-orig` or `hi`/`hi-orig`) and its YouTube chapters were read. Clip boundaries were placed at sentence boundaries in the captions, with the start rounded down and the end rounded up to 5 s. An end is never past the video's length: clips that run to the end stop at the exact duration. `covers` claims only what the caption text in that range teaches.
- **Without captions.** Where a video had no captions, its chapters were used. Where it had neither, the whole video was used only if it is short (under 12 min) and on-topic. Each block's notes name these cases. Several Sudhakar Atchala lectures (block 03 Lex, 06 Yacc, 07 SDD/DAG/control flow, 09 code generator) and several Gate Smashers videos have no captions and run over 12 min. They stay in More videos.
- **Skipped.** Intros, outros, recaps, comment replies, homework prompts and second worked examples, once one example has taught the method.
- **New videos.** All were checked with YouTube oEmbed (HTTP 200, matching title and channel, embeddable) and timed from their captions:
  - `TpIBUeyOuv8` (Neso, FSM prerequisites) and `b4ThUo3epeA` (Sudhakar, Chomsky hierarchy), in block 01.
  - `J8cFZCUdfj8` (Neso, lexical errors and recovery), in block 03.
  - `EZWMnAWUQyM` (Ajay Loura, indirect left recursion), in block 05.
  - `geiqMPt1hC0` (Sundeep Saradhi Kanthety, Yacc), in block 06.
  - `swX3LIIdK-c` (John Edwards, parse trees vs syntax trees), `_KvqNhukZUU` (TAC for control flow) and `b7MCY923v0E` (basic blocks), in block 07.
  - `K3mi2m7ccDQ` (Heon Lee, graph colouring), in blocks 09 and 10 with separate ranges, and `eWp_-XCwN1A` (David Broman, spilling), in block 09.
  - `ckx1aWLrx6U` (Parinita, folding and propagation), in block 10.

  Channels outside the trusted list are used only where no trusted video had a captioned segment.
- **Shared videos across blocks.** Neso's *Associativity and Precedence* and Learning Monkey's *Dangling Else* appear in both block 04 and block 05, because both blocks list those topics. Within a block, no clip repeats.
- **Course convention.** The instructor writes the **stack top on the right** in LL(1), LR and PDA traces. Video traces may differ, so copy her layout in the exam.
- **Hindi captions.** Gate Smashers' Hindi auto-captions are noisy, so Hindi boundaries rest on cue timings and topic keywords and are less precise than the English ones.

## Block 01: Compiler phases and regex basics

Walkthrough: `lessons/b01-foundations/walk.json`

**English path**: 7 clips, 27.3 min, covers 7/9 topics (78%).

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [Different Phases of Compiler](https://www.youtube.com/watch?v=TApMNhQPaCM&t=125s) | Neso Academy | 2:05–5:05 | 3.0 | Phase 1, the lexer: lexemes become tokens; the identifier regex and its automaton | Role of Lexical Analysis; Worked Token Pattern Examples |
| 2 | [Different Phases of Compiler](https://www.youtube.com/watch?v=TApMNhQPaCM&t=515s) | Neso Academy | 8:35–14:15 | 5.7 | Phases 2-6 on the same line: parse tree, semantic checks, three-address code, optimizer, code generator; front end vs back end | Compiler Phases and Architecture |
| 3 | [Lexical Analyzer – Tokenization](https://www.youtube.com/watch?v=MZ9NZdZteG4&t=20s) | Neso Academy | 0:20–3:20 | 3.0 | Token classes (keyword, identifier, operator, constant, literal, punctuator) and counting tokens | Keywords, Identifiers, Literals, Operators |
| 4 | [Finite State Machine (Prerequisites)](https://www.youtube.com/watch?v=TpIBUeyOuv8&t=20s) | Neso Academy | 0:20–3:20 | 3.0 | Symbol, alphabet Σ, string and language | Alphabet, Strings, and Languages |
| 5 | [Finite State Machine (Prerequisites)](https://www.youtube.com/watch?v=TpIBUeyOuv8&t=435s) | Neso Academy | 7:15–8:50 | 1.6 | Powers of Σ and the empty string ε (Σ⁰) | (continues the topic above) |
| 6 | [Regular Expression - Examples](https://www.youtube.com/watch?v=paOPoZyjzdg&t=10s) | Neso Academy | 0:10–5:00 | 4.8 | Writing regexes for sets: union (+), concatenation, star, and 1⁺ (one or more) | Core Operators (Union, Concatenation, Kleene Star) |
| 7 | [Chomsky hierarchy of languages \|\| Types of languages \|\| TOC \|\| FLAT \|\| Theory of Computation](https://www.youtube.com/watch?v=b4ThUo3epeA&t=40s) | Sudhakar Atchala | 0:40–6:55 | 6.2 | Chomsky hierarchy: type 0-3 grammars, their languages and machines (TM, LBA, PDA, FA) | Formal Language Hierarchy |

**Hindi path**: 2 clips, 15.0 min, covers 3/9 topics (33%).

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [Lec-36: Lexeme vs Tokens in Compiler Design](https://www.youtube.com/watch?v=2cewrsV-qaY&t=50s) | Gate Smashers | 0:50–5:54 | 5.1 | Lexeme vs token on int x = 5: keyword, identifier, operator, constant, punctuator | Role of Lexical Analysis; Keywords, Identifiers, Literals, Operators |
| 2 | [Lec-29: Regular Expressions in TOC with examples \| Formal Definition](https://www.youtube.com/watch?v=rjG5LwbqAp4&t=0s) | Gate Smashers | 0:00–9:58 | 10.0 | Formal definition of regular expressions with examples (whole video, no captions) | Core Operators (Union, Concatenation, Kleene Star) |

**Boundaries**

- `TApMNhQPaCM`: captions (cues 2:06 "now coming to the first one", 5:00 "now let's move on"; 8:34 "and since the yield", 14:07 end of "produce this assembly code segment"); chapters agree.
- `MZ9NZdZteG4`: captions (0:23 "now before getting straight to tokenization", 3:15 "every occurrence of each token will increase the count").
- `TpIBUeyOuv8`: captions (0:24 "in this lecture we will be studying about some terms", 3:16 "is known as a language"; 7:18 "powers of Sigma", 8:46 "that was about set of all strings of length zero").
- `paOPoZyjzdg`: captions (0:11 "So here we have the question", 4:59 "This is how we describe the sets").
- `b4ThUo3epeA`: captions (0:43 "mainly we have four types of grammars", 6:53 end of type 3 = finite automata; skips left/right-linear detail).
- `2cewrsV-qaY`: Hindi captions (0:51 "चलिए स्टार्ट करते हैं लेक्सिम" to the end).
- `rjG5LwbqAp4`: no captions, no chapters: whole video, 9:58, on-topic by title.


**Not covered by the English path**

- **Extended Operators and Shorthand**: The regex-examples clip shows only 1⁺ (one or more). The ? operator, character classes such as [0-9], and named regular definitions (letter, digit, id, and the unsigned number digits (. digits)? (E [+-]? digits)?) come from the walkthrough. Walkthrough: **c10**.
- **Regular Language Properties and Equivalences**: No path clip covers regex identities and equivalences, operator precedence (star binds tightest: a b* means a(b*), not (ab)*), or what regex cannot do (balanced brackets, aⁿbⁿ are not regular). Learn them from the walkthrough. Walkthrough: **c13**.

New videos (oEmbed-verified 2026-12-07, captions read): `TpIBUeyOuv8` Neso Academy *Finite State Machine (Prerequisites)*, `b4ThUo3epeA` Sudhakar Atchala *Chomsky hierarchy of languages*. Also verified but not added (limit of two new videos): `yp4pYgXfYD8` Neso Academy *Identities of Regular Expression* (6:44), the best candidate for the properties gap. The Gate Smashers phases video (`PT9iWM80PDU`) has no usable captions and runs 14:33, so the Hindi path has no phases clip.

**More videos** (whole videos, not in a path; shown collapsed in the app, most useful first)

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| alternative | [Lec-2: Phases of Compiler with examples \| Compiler Design](https://www.youtube.com/watch?v=PT9iWM80PDU) | Gate Smashers | hi | 14:33 | Phases of a compiler traced on one example statement |
| alternative | [Regular Expression](https://www.youtube.com/watch?v=upu_TeZImN0) | Neso Academy | en | 4:43 | What a regular expression is; Rules: union, concatenation, Kleene star |
| deeper | [Lec-31: Regular Expressions for Infinite Languages Example 2 \| TOC](https://www.youtube.com/watch?v=BGBZF8isXZc) | Gate Smashers | hi | 13:45 | More regex-writing practice for infinite languages |

## Block 02: DFA/NFA, ε-NFA, subset construction, minimisation, Thompson

Walkthrough: `lessons/b02-automata/walk.json`

**English path**: 6 clips, 43.4 min, covers 7/9 topics (78%).

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [Deterministic Finite Automata (Example 1)](https://www.youtube.com/watch?v=40i4PKpM0cI&t=65s) | Neso Academy | 1:05–7:45 | 6.7 | Design a DFA for strings starting with 0 (start, final and dead states), then trace a string to acceptance | States, Transitions, and Acceptance Conditions; DFA Tracing for Token Recognition |
| 2 | [Non-Deterministic Finite Automata](https://www.youtube.com/watch?v=ehy0jGIYRtE&t=185s) | Neso Academy | 3:05–5:50 | 2.8 | NFA: several next states for one input, and ε edges | NFA Definition and Epsilon Transitions |
| 3 | [Regular Expression to Finite Automata (Thompson’s Construction Algorithm)](https://www.youtube.com/watch?v=WWA7WmPx4vA&t=135s) | Neso Academy | 2:15–13:15 | 11.0 | Thompson's rules: ε and single-symbol bases, union, concatenation and star fragments | Thompson construction (base cases, union fragment, concatenation fragment, Kleene star fragment) |
| 4 | [NFA To DFA Conversion Using Epsilon Closure](https://www.youtube.com/watch?v=jN8zvENdjBg&t=70s) | TutorialsPoint | 1:10–6:55 | 5.8 | ε-closure, then subset construction from an ε-NFA, state by state | Subset Construction (NFA → DFA) |
| 5 | [Minimization of DFA (Example 1)](https://www.youtube.com/watch?v=0XaGAkY09Wc&t=30s) | Neso Academy | 0:30–11:45 | 11.2 | Minimize a 5-state DFA by 0-, 1-, 2- and 3-equivalence; stop when two rows match | DFA minimization |
| 6 | [DFA to Regular Expression Conversion](https://www.youtube.com/watch?v=SmT1DXLl3f4&t=0s) | Neso Academy | 0:00–6:00 | 6.0 | DFA back to a regex: state equations and Arden's theorem | DFA, NFA, and regex equivalence |

**Hindi path**: 3 clips, 26.1 min, covers 3/9 topics (33%).

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [Lec-7: DFA Example 1 \| How to Construct DFA in TOC](https://www.youtube.com/watch?v=vsEKN2f22bE&t=0s) | Gate Smashers | 0:00–8:12 | 8.2 | Construct a DFA from a language description (whole video, captions unusable) | States, Transitions, and Acceptance Conditions |
| 2 | [Lec-19: DFA vs NFA in TOC in Hindi with examples \| Must Watch](https://www.youtube.com/watch?v=4BDz876IJBc&t=0s) | Gate Smashers | 0:00–7:56 | 7.9 | DFA vs NFA with examples (whole video, no captions) | NFA Definition and Epsilon Transitions |
| 3 | [Lec-23: Conversion from Epsilon ε-NFA to DFA with example \| Eliminate Epsilon ε-moves](https://www.youtube.com/watch?v=h4v7x0IMhtI&t=50s) | Gate Smashers | 0:50–10:45 | 9.9 | ε-NFA to DFA: ε-closure of the start state, then each new state on a and b | Subset Construction (NFA → DFA) |

**Boundaries**

- `40i4PKpM0cI`: captions (1:06 "now let's see how we can design the DFA", 7:39 "this is accepted"); skips the second (reject) trace. The trace is on a binary string, not a token; the token-recognition link is block 01 clip 1 (identifier automaton).
- `ehy0jGIYRtE`: captions (3:06 "that was about deterministic finite automata", 5:50 end of summary).
- `WWA7WmPx4vA`: captions (2:16 "Now, we will understand the rules", 13:14 before "So, I repeat"); the uploader chapters are offset from the speech, so captions were used; skips the (a+b)* worked example.
- `jN8zvENdjBg`: captions (1:15 "convert it ... using epsilon closer", 6:53 "from NFA to DFA I can convert").
- `0XaGAkY09Wc`: captions (0:34 "use the minimum number of states", 11:43 "design the same DFA using four states"); skips redrawing the diagram.
- `SmT1DXLl3f4`: captions (0:00 to 5:55 "required regular expression for the given DFA").
- `vsEKN2f22bE`: Hindi auto-captions are unusable (garbled), no chapters: whole video, 8:12, on-topic by title.
- `4BDz876IJBc`: no captions, no chapters: whole video, 7:56, on-topic by title.
- `h4v7x0IMhtI`: Hindi captions (0:54 steps begin, 10:38 closing remark).


**Not covered by the English path**

- **NFA Tracing and Acceptance**: No path clip traces an input string through an NFA as a set of current states. The subset-construction clip computes ε-closures while building the DFA, but the walkthrough shows each move followed by its closure, and when the string is accepted. Walkthrough: **c07**.
- **Manual scanner state machine layout**: The syllabus lists a manual scanner state-machine layout (a switch on state and character). No chosen video covers this. Walkthrough: **c11**.

Course reminders that are not syllabus topics: Contest 1 Q2 also asks you to describe the DFA's language in words before the regex (walkthrough c04), and only the walkthrough runs ε-NFA → DFA → language → regex as one answer (c13). Gate Smashers minimisation (`A7eKj_GXam0`, 17:35) has no captions and is over 12 min, so the Hindi path has no minimisation clip.

**More videos** (whole videos, not in a path; shown collapsed in the app, most useful first)

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| alternative | [Epsilon NFA](https://www.youtube.com/watch?v=84oNUttWlN4) | Neso Academy | en | 5:49 | What an ε-NFA is and how it differs from an NFA |
| alternative | [Conversion of NFA to DFA (Example 1)](https://www.youtube.com/watch?v=pnyXgIXpKnc) | Neso Academy | en | 9:06 | Subset construction for an NFA without ε moves (strings ending in 1) |
| alternative | [Lec-15: Minimization of DFA in Hindi with example \| TOC](https://www.youtube.com/watch?v=A7eKj_GXam0) | Gate Smashers | hi | 17:35 | DFA minimisation with an example |
| alternative | [Lec-6: What is DFA in TOC with examples in hindi](https://www.youtube.com/watch?v=CiXJnosT0UE) | Gate Smashers | hi | 13:14 | DFA definition, transitions, final states, examples |
| alternative | [Lec-20: Convert NFA to DFA with example in Hindi \| How to Convert NFA to DFA](https://www.youtube.com/watch?v=LEigAZN6RdY) | Gate Smashers | hi | 9:37 | Subset construction, NFA without ε moves |
| deeper | [DFA Minimization using Partitioning Algorithm](https://www.youtube.com/watch?v=gVawxP0G3TE) | Neso Academy | en | 26:02 | Partitioning algorithm with a full example |

## Block 03: Lexical analysis and Lex/Flex

Walkthrough: `lessons/b03-lexer/walk.json`

### Watch path, block 03

**EN path**: 5 clips, 18.6 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [Introduction to Lexical Analyzer](https://www.youtube.com/watch?v=4nx8LEGy9kI&t=50) | Neso Academy | 0:50–2:30 | 1.7 | What the lexer does: lexemes in, classified tokens out | Token buffer structure, Token classification logic, Token stream output format |
| 2 | [Introduction to Lexical Analyzer](https://www.youtube.com/watch?v=4nx8LEGy9kI&t=655) | Neso Academy | 10:55–14:15 | 3.3 | Comments and whitespace are thrown away; tokens go to the parser one at a time | Whitespace, Line comment, Block comment handling |
| 3 | [Errors and Error Recovery in Lexical Analysis](https://www.youtube.com/watch?v=J8cFZCUdfj8&t=280) | Neso Academy | 4:40–9:25 | 4.8 | Lexical errors and the five recovery moves (panic mode, transpose, insert, delete, replace) | Lexical error types & recovery strategies |
| 4 | [Lexical Analysis using Flex](https://www.youtube.com/watch?v=LpVufkH4gog&t=45) | Shreyas Nisal | 0:45–5:00 | 4.2 | A Flex file's three sections, rules with actions, yylex/yywrap, then flex + gcc | Lex/Flex file structure; Lex/Flex compilation workflow |
| 5 | [Lexical Analysis using Flex](https://www.youtube.com/watch?v=LpVufkH4gog&t=675) | Shreyas Nisal | 11:15–15:50 | 4.6 | Rule order decides ties (if before identifier); actions that use yytext | Priority ordering among token rules; Action code and token return values |

**HI path**: 2 clips, 10.9 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [Lec-3: Lexical Analysis in Compiler Design with Examples](https://www.youtube.com/watch?v=BgNdtk9h8Ok&t=30) | Gate Smashers | 0:30–5:30 | 5.0 | Lexer ka kaam: tokens ki classes, comments aur whitespace hatana | Token buffer structure, Token classification logic, Token stream output format; Whitespace, Line comment, Block comment handling |
| 2 | [Lec-34: Error Detection And Recovery \| Lexical Phase Error \| Compiler Design](https://www.youtube.com/watch?v=xLMUOkYi70w&t=40) | Gate Smashers | 0:40–6:35 | 5.9 | Lexical errors aur recovery (delete, insert, replace, transpose) | Lexical error types & recovery strategies |

**Coverage (EN path)**: 7/12 topics (58%).

**Gaps (no EN clip)**:

- **Longest-match rule**: No clipped video traces how the scanner keeps reading for the longest lexeme (for example, <= against <, or iffy against if). Learn it from the walkthrough before Lex questions. Walkthrough: **c02**.
- **Single-symbol & multi-symbol lookahead**: No captioned trusted video explains peeking one or more characters ahead and the input buffer. Sudhakar's Input Buffering lecture is listed under More videos (25 min, no captions to clip). Learn it from the walkthrough. Walkthrough: **c04**.
- **Manual scanner vs. generated lexer trade-offs**: No video compares a hand-written scanner with a Flex-generated one. The walkthrough gives a short comparison. Walkthrough: **c12**.
- **Toy language lexer specification**: Course-specific question format (Re-Mid Set B Q2: a full toy-language lexer; Mid-Sem Set A Q2: the calculator blanks). Only the walkthrough covers it. Walkthrough: **c13**.
- **Lexer testing and validation**: No video covers testing a lexer. The walkthrough gives a testing checklist. Walkthrough: **c12**.


Boundaries: every clip was cut at sentence boundaries in the auto-captions (English for Neso and Shreyas Nisal, Hindi for Gate Smashers). Skipped: Neso's DFA construction (2:30–10:55, block 02 material), Neso's identifier-length tangent (2:26–4:40), Flex's identifier/mobile/email regex demos (5:00–11:15), all intros and outros.

New video: [Errors and Error Recovery in Lexical Analysis](https://www.youtube.com/watch?v=J8cFZCUdfj8) (Neso Academy, `J8cFZCUdfj8`, 10:19), verified by oEmbed (200, title and channel match) and its English captions.

Caveats: *Action code and token return values* is only partly covered. The Flex clip shows actions using `yytext`, a counter and `return 0`, but not `return TOKEN`, `yyleng` or `yylval`. The mid-sem blanks ask about these, so finish with walkthrough c08, and use c10 to trace a Lex program's printed output. The three Sudhakar Atchala lectures (LEX tool, Input Buffering, Role of the lexical analyzer) have no captions and run over 12 minutes, so they cannot be clipped. Two of them stay under More videos. Gate Smashers' Hindi captions are machine-generated and noisy. Their clip boundaries follow the cue timings and topic words, such as टोकन, कमेंट्स and रिकवरी.

**More videos** (whole videos, not in a path; shown collapsed in the app, most useful first)

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| deeper | [Lexical Analyzer (Solved Problems) - Set 1](https://www.youtube.com/watch?v=izGDMglQzgY) | Neso Academy | en | 9:22 | GATE/ISRO questions: lexer output and token counting |
| deeper | [LEX tool in compiler design](https://www.youtube.com/watch?v=6XTq5suJcOs) | Sudhakar Atchala | en | 28:45 | The Lex tool and how a Lex program is laid out (inferred from the title: the video has no captions or chapters) |
| deeper | [Input Buffering](https://www.youtube.com/watch?v=2mdAuEL39Ds) | Sudhakar Atchala | en | 25:25 | One-buffer and two-buffer schemes; Input buffering algorithm (lookahead) |
| deeper | [Role of lexical Analyzer in Compiler Design \| Functions \| Lexical Errors \| Examples \| CD](https://www.youtube.com/watch?v=P5SoUwlDUl8) | Sudhakar Atchala | en | 33:49 | Role of the lexer; lexer vs parser; Tokens, patterns, lexemes, token attributes; Lexical errors |

## Block 04: CFG, derivations, ambiguity, PDA

Walkthrough: `lessons/b04-cfg/walk.json`

### Watch path, block 04

**EN path**: 8 clips, 51.8 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [Context Free Grammar & Context Free Language](https://www.youtube.com/watch?v=5_tfVe7ED3g&t=90) | Neso Academy | 1:30–7:35 | 6.1 | A CFG is four parts (V, Σ, S, P); a grammar that generates aⁿbⁿ | CFG definition — non-terminals, terminals, productions; Start symbol and language of a grammar |
| 2 | [Derivations of CFGs](https://www.youtube.com/watch?v=3rzTRtjUM_I&t=195) | Neso Academy | 3:15–8:25 | 5.2 | Leftmost and rightmost derivations of id + id * id, then its parse tree | Leftmost & Rightmost Derivation; Parse tree construction |
| 3 | [Ambiguity in CFGs](https://www.youtube.com/watch?v=gUaAKAj-rqA&t=30) | Neso Academy | 0:30–6:10 | 5.7 | Ambiguity: a second leftmost derivation and a second parse tree for the same string | Ambiguity — multiple parse trees |
| 4 | [Associativity and Precedence in CFGs](https://www.youtube.com/watch?v=q8uBrWsD4q4&t=45) | Neso Academy | 0:45–8:30 | 7.8 | Why E → E op E is ambiguous: read precedence and associativity from a grammar, then rewrite a Boolean grammar unambiguously | Ambiguity sources in grammar design |
| 5 | [Dangling Else Problem in Compiler \|\| Lesson 12 \|\| Compiler Design \|\| Learning Monkey \|\|](https://www.youtube.com/watch?v=ZU65E_2DVDI&t=35) | Computer Science and Engineering (Learning Monkey) | 0:35–6:05 | 5.5 | Dangling else: the ambiguous if-then-else grammar and the matched/open fix | Grammar for assignment statements, arithmetic expressions, Boolean expressions, control-flow statements |
| 6 | [Chomsky Normal Form & CFG to CNF Conversion](https://www.youtube.com/watch?v=Mh-UQVmAxnw&t=0) | Neso Academy | 0:00–6:10 | 6.2 | Chomsky Normal Form: the two allowed rule shapes and the five conversion steps | Chomsky Normal Form |
| 7 | [Pushdown Automata (Graphical Notation)](https://www.youtube.com/watch?v=eY7fwj5jvC4&t=40) | Neso Academy | 0:40–10:30 | 9.8 | PDA transitions a, b → c, a PDA for 0ⁿ1ⁿ, and acceptance by final state or empty stack | PDA model — states, stack alphabet, transitions; PDA acceptance by final state & empty stack |
| 8 | [CFG to PDA Conversion \|\| Construction of PDA from CFG \|\| Equivalence of CFG and PDA \|\| TOC \|\| FLAT](https://www.youtube.com/watch?v=fx2gQptXAyk&t=0) | Sudhakar Atchala | 0:00–5:40 | 5.7 | CFG → PDA: one transition per production and one per terminal | CFG–PDA equivalence |

**HI path**: 3 clips, 24.9 min

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [Lec-49: Left Most & Right Most Derivation in CFG \| TOC](https://www.youtube.com/watch?v=kFJaUtkn9wo&t=45) | Gate Smashers | 0:45–6:15 | 5.5 | Leftmost aur rightmost derivation, derivation tree | Leftmost & Rightmost Derivation; Parse tree construction |
| 2 | [Lec-37: Ambiguous vs Unambiguous Grammar with examples \| Conversion Ambiguous ➡️ Unambiguous](https://www.youtube.com/watch?v=Ov1N3UJEe28&t=35) | Gate Smashers | 0:35–9:25 | 8.8 | Ambiguous vs unambiguous grammar; left+right recursive rule se ambiguity aur uska fix | Ambiguity — multiple parse trees; Ambiguity sources in grammar design |
| 3 | [Lec-55: What is Pushdown Automata in TOC \| Definition & Explanation in Hindi](https://www.youtube.com/watch?v=7lcwlNNCP1E&t=20) | Gate Smashers | 0:20–10:55 | 10.6 | PDA = finite automaton + stack; formal definition aur push/pop transitions | PDA model — states, stack alphabet, transitions |

**Coverage (EN path)**: 11/13 topics (85%).

**Gaps (no EN clip)**:

- **Toy language grammar sketch**: No video sketches a grammar for the course's toy language. The walkthrough builds it together with the statement grammars. Walkthrough: **c09**.
- **Toy language grammar — full consolidation**: No video consolidates the full toy-language grammar. Only the walkthrough puts the statement grammars together. Walkthrough: **c09**.


Boundaries: every clip was cut at sentence boundaries in the auto-captions. The Hindi clips use Gate Smashers' Hindi captions. Skipped: Neso's CFL history (0:00–1:30), the outros, the homework prompt in *Associativity and Precedence* (8:30–), the bracket digression in *Dangling Else* (6:03–) and the NPDA aside in *PDA graphical notation* (10:29–). *PDA (Introduction)* (4ejIAmp_Atw) was dropped from the path because the graphical-notation clip already explains states, the stack and transitions. It is listed under More videos.

Caveats: the *Grammar for … statements* topic is covered only in part. The precedence clip builds unambiguous arithmetic (E/T/F) and Boolean grammars, and the dangling-else clip builds the if-then-else grammar. No clip writes an assignment-statement grammar or a while loop; see walkthrough c09. For the Contest 1 Q1 ambiguity proof, write one string with two leftmost derivations (or two trees), as in walkthrough c07. The instructor writes the PDA stack top on the **right**, so copy her layout instead of the videos'.

**More videos** (whole videos, not in a path; shown collapsed in the app, most useful first)

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| alternative | [Derivation Tree (Left & Right Derivation Trees)](https://www.youtube.com/watch?v=u4-rpIlV9NI) | Neso Academy | en | 12:32 | Derivation (parse) trees, left and right |
| alternative | [Pushdown Automata (Introduction)](https://www.youtube.com/watch?v=4ejIAmp_Atw) | Neso Academy | en | 7:07 | PDA = finite control + stack; push and pop; Parts of a PDA |
| deeper | [Equivalence of CFG and PDA (Part 1)](https://www.youtube.com/watch?v=FjGrU7vczyg) | Neso Academy | en | 22:48 | Why a PDA can simulate leftmost derivations; Rules for productions and terminals, final PDA |
| deeper | [Ambiguity in CFGs - Solved Problems (Set 1)](https://www.youtube.com/watch?v=i-xrAmOR314) | Neso Academy | en | 7:58 | Solved ambiguity PYQs |
| deeper | [Conversion of CFG to Chomsky Normal Form](https://www.youtube.com/watch?v=FNPSlnj3Vt0) | Neso Academy | en | 12:58 | Full CFG → CNF worked example |

## Block 05: Predictive parsing: FIRST/FOLLOW, LL(1)

Walkthrough: `lessons/b05-predictive/walk.json`

**EN path**: 11 clips, 66.0 min

| # | Video | Channel | Clip | Min | Learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [Top Down Parsers - Recursive Descent Parsers](https://www.youtube.com/watch?v=iddRD8tJi44&t=30s) | Neso Academy | 0:30–9:55 | 9.4 | Recursive descent: one procedure per non-terminal; match() consumes a token, no backtracking | Recursive descent — non-terminal to procedure mapping; Token consumption and backtracking |
| 2 | [Associativity and Precedence in CFGs](https://www.youtube.com/watch?v=q8uBrWsD4q4&t=35s) | Neso Academy | 0:35–4:05 | 3.5 | Read precedence and associativity off the grammar levels | Operator precedence encoding in grammar; Left associativity vs. right associativity rules |
| 3 | [Problem of Left Recursion and Solution in CFGs](https://www.youtube.com/watch?v=IO5ie7GbJGI&t=50s) | Neso Academy | 0:50–7:15 | 6.4 | Why left recursion loops; rewrite A → Aα \| β as A → βA′, A′ → αA′ \| ε | Left recursion elimination algorithm |
| 4 | [Lecture 45:Removal of Left Recursion (Direct and Indirect Recursion)](https://www.youtube.com/watch?v=EZWMnAWUQyM&t=155s) | Computation Lectures by Ajay Loura | 2:35–5:25 | 2.8 | Indirect left recursion: substitute, then remove the direct case | Direct left recursion & Indirect left recursion |
| 5 | [Non-Deterministic CFGs](https://www.youtube.com/watch?v=BlVzfIghVw8&t=90s) | Neso Academy | 1:30–5:40 | 4.2 | Common prefixes force backtracking; left factoring | Left factoring |
| 6 | [Dangling Else Problem in Compiler \|\| Lesson 12 \|\| Compiler Design \|\| Learning Monkey \|\|](https://www.youtube.com/watch?v=ZU65E_2DVDI&t=30s) | Computer Science and Engineering (Learning Monkey) | 0:30–6:55 | 6.4 | Dangling else: two trees, nearest-if rule, matched/open grammar | Dangling-else: ambiguity source, resolution strategies |
| 7 | [FIRST() and FOLLOW() Functions](https://www.youtube.com/watch?v=oOCromcWnfc&t=20s) | Neso Academy | 0:20–11:25 | 11.1 | FIRST and FOLLOW step by step for the expression grammar, with ε | FIRST set & FOLLOW set; ε-production impact on FIRST and FOLLOW |
| 8 | [LL(1) Parsing Table](https://www.youtube.com/watch?v=DT-cbznw9aY&t=60s) | Neso Academy | 1:00–7:00 | 6.0 | Fill the LL(1) table: FIRST for each rule, FOLLOW for ε-rules | Parsing table construction from FIRST and FOLLOW |
| 9 | [LL(1) Parsing](https://www.youtube.com/watch?v=clkHOgZUGWU&t=280s) | Neso Academy | 4:40–11:05 | 6.4 | Driver loop: stack, input and table on one string; one entry per cell = LL(1) | Predictive parser: driver loop, error recovery; LL(1) grammar conditions |
| 10 | [LL(1) Parsing – Solved Problems (Set 1)](https://www.youtube.com/watch?v=5P7ehgZ6EIs&t=175s) | Neso Academy | 2:55–5:45 | 2.8 | A conflict: two rules in one cell, so the grammar is not LL(1) | Table conflict detection |
| 11 | [LL Parser Panic Mode Error Recovery](https://www.youtube.com/watch?v=208PV2w1uTw&t=0s) | Manoj Chandak | 0:00–6:55 | 6.9 | Panic-mode recovery: sync entries from FOLLOW, skip input or pop | Predictive parser: driver loop, error recovery |

**HI path**: 4 clips, 30.3 min

| # | Video | Channel | Clip | Min | Learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [Lec-5: Find First() in Compiler Design \| First() & Follow() \| Compiler Design](https://www.youtube.com/watch?v=UXYqQ_CJsVE&t=0s) | Gate Smashers | 0:00–10:37 | 10.6 | FIRST() rules and examples (whole video) | FIRST set & FOLLOW set |
| 2 | [Lec-6: Find FOLLOW() in Compiler Design \| Learn First() & Follow() in Easiest way](https://www.youtube.com/watch?v=WUwG50xJ9vc&t=50s) | Gate Smashers | 0:50–9:20 | 8.5 | FOLLOW() rules: $ for the start symbol, FIRST of what follows, ε cases | FIRST set & FOLLOW set; ε-production impact on FIRST and FOLLOW |
| 3 | [Lec-8: LL(1) Parsing Table \| Check Whether a Grammar is LL(1) or Not](https://www.youtube.com/watch?v=WTxdKQmsfho&t=85s) | Gate Smashers | 1:25–8:45 | 7.3 | Build the LL(1) table and check one entry per cell | Parsing table construction from FIRST and FOLLOW |
| 4 | [Lec-9: How to Check a Grammar is LL(1) or Not \| Short Trick](https://www.youtube.com/watch?v=GimDicPMQ68&t=30s) | Gate Smashers | 0:30–4:20 | 3.8 | Short trick: FIRST sets disjoint, FIRST ∩ FOLLOW for ε-rules | LL(1) grammar conditions; Table conflict detection |

EN coverage: 14/14 topics (100%). HI coverage: 5/14.

Boundaries found from: `iddRD8tJi44` captions; `q8uBrWsD4q4` captions; `IO5ie7GbJGI` captions; `EZWMnAWUQyM` captions (new video); `BlVzfIghVw8` captions; `ZU65E_2DVDI` captions; `oOCromcWnfc` captions; `DT-cbznw9aY` captions; `clkHOgZUGWU` captions; `5P7ehgZ6EIs` captions; `208PV2w1uTw` captions; `UXYqQ_CJsVE` whole video: almost no captions (four cue lines), no chapters; 10:37 and on-topic; `WUwG50xJ9vc` Hindi auto-captions; `WTxdKQmsfho` Hindi auto-captions; `GimDicPMQ68` Hindi auto-captions.

**Gaps (no EN clip)**

- None.


Notes:
- New video: `EZWMnAWUQyM` (Computation Lectures by Ajay Loura, not on the trusted list), oEmbed 200, title and channel match. Added because no Neso video shows indirect left recursion (Neso's "Indirect recursion example" chapter is a third direct example).
- `q8uBrWsD4q4` and `ZU65E_2DVDI` are block 04 videos. They teach this block's precedence/associativity and dangling-else topics. If block 04's path uses the same ranges, keep them in one block only.
- The old non-topic gaps (her stack-top-on-the-right convention, one full question start to finish) were dropped because every block 05 topic now has an EN clip. Those reminders live in walkthrough c11 and c13.
- Skipped on purpose: the 10-minute recursive-descent trace in `iddRD8tJi44` (595–1182), Neso's left-factoring solved problems, and the other LL(1) solved problems after the first conflict.
- `UXYqQ_CJsVE` (Gate Smashers, FIRST) has no usable captions, so it is included whole. It is under 12 minutes and on-topic.
- Hindi boundaries come from Gate Smashers' Hindi auto-captions, which are low quality. Section changes (intro chatter, table, "more than one entry → not LL(1)", second example) were still clear.

**More videos** (whole videos, not in a path; shown collapsed in the app, most useful first)

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| alternative | [Elimination of Left Recursion – Solved Problems](https://www.youtube.com/watch?v=PFey5FpKlFM) | Neso Academy | en | 7:21 | Four solved left-recursion eliminations |
| alternative | [Non-deterministic CFGs – Solved Problems (Set 1)](https://www.youtube.com/watch?v=s9N3_7ADZno) | Neso Academy | en | 12:29 | Two solved left-factoring examples |
| alternative | [Lec-7: What is Parsing & Types of Parsers \| Syntax Analysis](https://www.youtube.com/watch?v=hGuXUIefVkc) | Gate Smashers | hi | 9:38 | Top-down vs bottom-up parser families |
| deeper | [FIRST() and FOLLOW() Functions – Solved Problems (Set 1)](https://www.youtube.com/watch?v=jv4dwxukVvU) | Neso Academy | en | 12:06 | GATE 2017 FOLLOW question; two full FIRST/FOLLOW grammars |

## Block 06: Bottom-up: shift-reduce, LR(0), SLR, CLR, LALR, Yacc

Walkthrough: `lessons/05-bottom-up/walk.json`

**EN path**: 6 clips, 62.1 min

| # | Video | Channel | Clip | Min | Learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [Shift-Reduce Parser in Compiler Design with Example \| Bottom-Up Parsing \| SR Parser](https://www.youtube.com/watch?v=Ha6eSb9Dgh0&t=0s) | Sudhakar Atchala | 0:00–8:20 | 8.3 | Shift-reduce parsing on id*id: stack, input buffer, shift, reduce, accept | Shift, Reduce, Accept & Error Actions; Parse stack and input buffer |
| 2 | [SLR(1) Parser in Compiler Design \| SLR(1) Parsing Table \| LR(0) Items \| Bottom-Up Parser](https://www.youtube.com/watch?v=SZVmc95ZNRA&t=0s) | Sudhakar Atchala | 0:00–17:05 | 17.1 | Augment, LR(0) items, closure and GOTO, then the SLR(1) table (reduce under FOLLOW) | LR(0) items — dotted productions; Closure operation; GOTO function; Canonical LR(0) automaton — state construction; SLR(1) ACTION & SLR(1) GOTO table population |
| 3 | [LR(0) Parser \| LR(0) Parsing Table \| Parsing Input String \| Step-by-Step \| Compiler Design](https://www.youtube.com/watch?v=fGR15Dp6FpM&t=1025s) | Sudhakar Atchala | 17:05–24:40 | 7.6 | Run an LR table on aabb: push symbol and state, pop 2×\|rhs\| on reduce, GOTO | SLR(1) parse trace |
| 4 | [CLR(1) Parser in Compiler Design \| CLR(1) Parsing Table \| LR(1) Items \| Bottom-Up Parser](https://www.youtube.com/watch?v=IxFgoE2tuVc&t=0s) | Sudhakar Atchala | 0:00–17:58 | 18.0 | LR(1) items with lookaheads, then the CLR(1) table | LR(1) items: lookahead computation; CLR(1) table construction |
| 5 | [LALR(1) Parser in Compiler Design \| Parsing Table \| Check Whether Grammar is LALR(1) or Not](https://www.youtube.com/watch?v=xHV0yJs2UBc&t=625s) | Sudhakar Atchala | 10:25–13:39 | 3.2 | LALR: merge states with the same core; the merge creates a reduce-reduce conflict | LALR(1): state merging by core; Reduce-reduce conflict: cause, detection & resolution |
| 6 | [YACC Tool in Compiler Design \|\| Parser Generator using YACC Tool \|\| Compiler Design](https://www.youtube.com/watch?v=geiqMPt1hC0&t=75s) | Sundeep Saradhi Kanthety | 1:15–9:10 | 7.9 | Yacc file: definitions %% rules %% routines; yacc → y.tab.c → cc → a.out, tokens from Lex | Yacc/Bison grammar file structure; Parser generator integration workflow |

**HI path**: 2 clips, 20.2 min

| # | Video | Channel | Clip | Min | Learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [Lec-16: Difference between LR(0), SLR(1), LALR(1) & CLR(1) using Same example](https://www.youtube.com/watch?v=QNv2g-lwH2c&t=50s) | Gate Smashers | 0:50–8:30 | 7.7 | One grammar: LR(0) items and table, then the SLR(1) table | LR(0) items — dotted productions; Closure operation; GOTO function; Canonical LR(0) automaton — state construction; SLR(1) ACTION & SLR(1) GOTO table population |
| 2 | [Lec-14: LALR Parsing Table \| LALR vs CLR \| Compiler Design](https://www.youtube.com/watch?v=GOlsYofJjyQ&t=30s) | Gate Smashers | 0:30–13:05 | 12.6 | LALR from CLR: merge same-core states; LR(1) items for a second grammar | LR(1) items: lookahead computation; LALR(1): state merging by core; Reduce-reduce conflict: cause, detection & resolution |

EN coverage: 14/17 topics (82%). HI coverage: 8/17.

Boundaries found from: `Ha6eSb9Dgh0` captions; `SZVmc95ZNRA` captions; `fGR15Dp6FpM` captions; `IxFgoE2tuVc` captions; `xHV0yJs2UBc` captions; `geiqMPt1hC0` captions (new video); `QNv2g-lwH2c` Hindi auto-captions (machine translation used to place sections); `GOlsYofJjyQ` Hindi auto-captions.

**Gaps (no EN clip)**

- **Shift-reduce conflict: cause, detection & resolution**: Sudhakar's shift-reduce clip shows the naive shift-or-reduce choice, and the SLR clip ends with the rule that a cell holding two actions (S4 and R2) means the grammar is not SLR(1). No clip works a real shift-reduce conflict from FOLLOW sets (such as the L = R grammar) or shows how to resolve one. Use the walkthrough. Status: uncertain. Walkthrough: **c08**.
- **Precedence declarations in Yacc/Bison**: No captioned video teaches %left and %right. Sudhakar's Yacc desk-calculator video has no captions and no chapters, so it could not be timed. The walkthrough shows %left '+' and %left '*' and how they settle the conflict. Walkthrough: **c13**.
- **PLY parser specification**: No chosen video covers PLY (Yacc in Python). The walkthrough gives the short version. Walkthrough: **c13**.


Notes:
- New video: `geiqMPt1hC0` (Sundeep Saradhi Kanthety, not on the trusted list), oEmbed 200, title and channel match. It replaces Sudhakar's Yacc desk-calculator video (`bnPxdBUkGpc`), which has no captions and no chapters at 17:38, so it cannot be timed.
- Searches for a captioned %left/%right or PLY video found nothing from a trusted channel, so these stay as gaps.
- Clip 3 runs an LR(0) table, not an SLR table. The stack moves (push symbol and state, pop 2×|rhs| on reduce, then GOTO) are the same for SLR. Only the table differs.
- Shift-reduce conflict is marked *uncertain*. The clips name the conflict but never work one through.
- Hindi: QNv2g-lwH2c is the compact LR(0)+SLR comparison on one grammar. GOlsYofJjyQ explains merging with the CLR example from the previous video (0:30–4:04), then builds LR(1) items for a second grammar and merges again. Captions are poor, so the claims are coarse.

**More videos** (whole videos, not in a path; shown collapsed in the app, most useful first)

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| alternative | [Parsing Bottom Up - Computerphile](https://www.youtube.com/watch?v=tH5AOX9929g) | Computerphile | en | 11:13 | Intuition for building the tree from the leaves |
| alternative | [Lec-11: LR(0) Parsing Table \| Check Whether a Grammar is LR(0) or not \| Bottom-Up Parser](https://www.youtube.com/watch?v=J4ZME5KOB-s) | Gate Smashers | hi | 16:46 | LR(0) items, canonical collection, LR(0) table, LR(0) check |
| alternative | [Lec-13: CLR Parsing Table \| LR(1) Canonical Items](https://www.youtube.com/watch?v=sMxqUQc_jHQ) | Gate Smashers | hi | 11:50 | LR(1) canonical items and CLR table |
| alternative | [Lec-12: SLR(1) Parsing Table \| Check Whether a Grammar is SLR(1) or Not \| Bottom-Up Parser](https://www.youtube.com/watch?v=Z1Hu9TIef9k) | Gate Smashers | hi | 7:45 | SLR(1) table from the LR(0) collection; SLR(1) check |
| alternative | [YACC tool in compiler design\|\|YACC program to implement desk calculator](https://www.youtube.com/watch?v=bnPxdBUkGpc) | Sudhakar Atchala | en | 17:38 | What Yacc is; A Yacc desk-calculator program |
| deeper | [SLR Parser in compiler design with solved example1](https://www.youtube.com/watch?v=f6lw7x33i50) | Sudhakar Atchala | en | 54:46 | Full SLR question: canonical LR(0) items, table, parse of an input string |

## Block 07: SDD/SDT, types, TAC, quadruples/triples, DAG, arrays, backpatching, basic blocks

Walkthrough: `lessons/06-ast-tac/walk.json`

**English path: 6 clips, 35.6 min. Coverage: 9/16 topics (56%).** This is a weak block. Sudhakar Atchala's block 07 videos (SDD, DAG, flow of control, backpatching, basic blocks) have **no captions and no chapters**, and all run over 12 minutes, so none can be cut into a clip. Two new English videos from Sundeep Saradhi Kanthety fill the control-flow and basic-block topics.

| # | Video | Channel | Clip | Min | Label | Covers |
|---|---|---|---|---|---|---|
| 0 | [Compilers 2.5.1 - Parse trees and syntax trees](https://www.youtube.com/watch?v=swX3LIIdK-c) **(new)** | John Edwards | 0:00–1:19 (whole) | 1.3 | Parse tree vs syntax tree: helper non-terminal nodes vs operator nodes | Parse tree vs. AST: structural differences |
| 1 | [Type checking \| Lec-39](https://www.youtube.com/watch?v=-TQVAKby6oI&t=175) | Education 4u | 2:55–4:45 | 1.8 | Static type checking happens at compile time, dynamic at run time | Static vs. dynamic type systems |
| 2 | [Type Expressions and System \| Lec-40](https://www.youtube.com/watch?v=mPhPppowIRs) | Education 4u | 0:00–8:35 | 8.6 | Type expressions and the type constructors that build them | Type expressions and type constructors |
| 3 | [Construct Quadruples, triples, indirect triples for (a+b)*(c+d)-(a+b+c)](https://www.youtube.com/watch?v=sv5Qmq8Hjz4) | Sudhakar Atchala | 0:00–1:40 | 1.7 | TAC for one expression: one operator a line, temporaries t1 to t5 | TAC instruction format; Temporary generation and naming; TAC generation for expressions |
| 4 | [Three Address Code for Conditional & Iterative Statements](https://www.youtube.com/watch?v=_KvqNhukZUU&t=25) **(new)** | Sundeep Saradhi Kanthety | 0:25–10:30 | 10.1 | TAC for if, if-else, while and for: labels, conditional and unconditional jumps | IR for if-then, if-then-else, while loop, for loop, do-while loop |
| 5 | [Basic Blocks and Flow Graphs Full Explanation with Example](https://www.youtube.com/watch?v=b7MCY923v0E&t=65) **(new)** | Sundeep Saradhi Kanthety | 1:05–13:15 | 12.2 | Basic blocks: the three leader rules, then cut the code into blocks (worked example) | Basic block leader identification rules; Basic block construction from TAC |

**Hindi path: 2 clips, 13.8 min.**

| # | Video | Channel | Clip | Min | Label | Covers |
|---|---|---|---|---|---|---|
| 1 | [Lec-23: What is 3-Address Code in Compiler](https://www.youtube.com/watch?v=tJUYVGDn0JE) | Gate Smashers | 0:00–5:15 (whole) | 5.3 | What three-address code is and its kinds of statements | TAC instruction format; Arithmetic and copy, Relational and logical TAC instructions |
| 2 | [Lec-29: What is Basic Block & Flow Graph in Compiler](https://www.youtube.com/watch?v=tkSsh91ehUA) | Gate Smashers | 0:00–8:30 (whole) | 8.5 | Leaders, partitioning TAC into basic blocks, and the flow graph | Basic block leader identification rules; Basic block construction from TAC |


**Gaps (no English clip covers them):** Concrete syntax noise: delimiters and chain productions (c01); Type equivalence: structural vs. nominal (c04, uncertain); Type widening and coercion rules (c05); Typing rules for arithmetic expressions, Boolean expressions, assignments (c05); TAC operand types: names, constants, temporaries (c06); Arithmetic and copy, Relational and logical TAC instructions (c07; the Hindi Lec-23 covers it); Break and continue target labels (c12). The old non-topic gaps (array address numericals, counting temporaries and DAG nodes) are dropped from the data. They remain walkthrough material (c10, c09).

**How the boundaries were found.**
- Clip 0 (captions): the whole 79 s video. It contrasts the parse tree's helper non-terminal nodes with the syntax tree's operator nodes (9 − 5). It does not discuss delimiters, so "Concrete syntax noise" stays a gap.
- Clip 1 (captions): starts at "let's see the introduction part… type checking may be either static or dynamic" (2:53) and ends at "let's see the design of the type checker" (4:42).
- Clip 2: the whole video (8:36, under 12 minutes, on-topic). It has **no captions and no chapters**, so its `covers` rests on the title alone.
- Clip 3 (captions): ends at "this is nothing but three-address code for this instruction" (1:37). The quadruple, triple and indirect-triple tables that follow are not a topic of this block.
- Clip 4 (captions): starts at "Three address code for control structures" (0:28) and ends after the TAC rule recap (10:27). It works through if, if-else and while, and says that for reuses the while pattern. It does not work through do-while, so the topic is only partly covered.
- Clip 5 (captions): starts at "So here a block represents a group of statements" (1:06). It covers single entry and single exit, then the three leader rules (5:16–6:20), then the two block-forming steps. It continues through the worked example: leaders 1, 4, 7 and 8 found by 11:33, and blocks B1–B4 formed by 13:11. The clip ends there, before the board rewrite and the flow-graph section (15:30 onward).
- Hindi Lec-23 has only sparse machine captions. Its one line, "what is three address code and what are the various statements in three address code", backs the `covers`, and the whole 5:16 video is used.
- Hindi Lec-29: Hindi captions name the leaders (लीडर) from 1:51 to 6:05. The clip uses the whole video, from the greeting at 0:00 to the thank-you at 8:28.

**New ids (oEmbed 200, title and channel match):** `_KvqNhukZUU` (Sundeep Saradhi Kanthety, 11:17, English captions), `b7MCY923v0E` (Sundeep Saradhi Kanthety, 22:47, English captions and chapters). The following were rejected:
- `3x6xWhpQHAQ` (Learn CS with Arshi) and `eYofNDRi6hE` (GNT Academy) are in Hindi and are not from Gate Smashers or KnowledgeGATE.
- `yfGuxHCyZvs` (Anita R) has no captions and its language is unknown.
- `swX3LIIdK-c` (John Edwards, *Parse trees and syntax trees*, 79 s) was added afterwards as clip 0 (oEmbed 200, English auto-captions).

**More videos** (whole videos, not in a path; shown collapsed in the app, most useful first)

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| alternative | [Syntax directed definition(SDD) in compier design\|\|Types of attributes\|\|Types of SDD](https://www.youtube.com/watch?v=nIMBA0qO684) | Sudhakar Atchala | en | 14:31 | SDD and attribute grammar; Synthesized vs inherited attributes; S-attributed and L-attributed SDDs |
| alternative | [CD \| Intermediate Code Generation \| Various representations of 3 address code \| Ravindrababu Ravula](https://www.youtube.com/watch?v=Sr8KmAg8eH8) | Prof. Ravindrababu Ravula | en | 13:20 | Representations of TAC: quadruples, triples, indirect triples |
| alternative | [DAG representation of a basic block\|\|construction of dag from basic blocks](https://www.youtube.com/watch?v=fAjIlKmCuUY) | Sudhakar Atchala | en | 14:03 | Building a DAG for a basic block; shared common subexpressions |
| alternative | [Lec-17: What is SDT(Syntax Directed Translation) & its Applications \| Semantic Analysis](https://www.youtube.com/watch?v=_CloXDbYAAg) | Gate Smashers | hi | 6:31 | What SDT is and where it is used |
| alternative | [Lec-19: How to Evaluate Arithmetic Expression using SDT \| Syntax Directed Translation Example](https://www.youtube.com/watch?v=CrLGZlvNvCw) | Gate Smashers | hi | 9:34 | Evaluating an expression with semantic rules on the parse tree (annotated tree) |
| alternative | [Lec-20: S-Attributed vs L-Attributed SDT \| Types of SDT](https://www.youtube.com/watch?v=w03voSY4REs) | Gate Smashers | hi | 10:11 | S-attributed vs L-attributed |
| alternative | [Lec-22: Intermediate Code Generation with example](https://www.youtube.com/watch?v=j-bLeUysUiE) | Gate Smashers | hi | 8:12 | Intermediate code forms with an example |
| alternative | [Intermediate Code for flow of control statements\|\|flow of control statements in compiler design](https://www.youtube.com/watch?v=75Tme7scP2k) | Sudhakar Atchala | en | 19:29 | TAC with labels and jumps for if, if-else and while (SDD/SDT) |
| alternative | [Backpatching Example 3 ( 1 D Array ) \| Three Address Code \| ICG \| Compiler Design](https://www.youtube.com/watch?v=XR28e3CaE7Q) | THE GATEHUB | hi | 12:30 | TAC for a one-dimensional array reference |
| alternative | [basic blocks and flow graphs in compiler design](https://www.youtube.com/watch?v=NK1D1hdV374) | Sudhakar Atchala | en | 17:53 | Basic blocks, leaders and flow graphs |
| deeper | [Translation of Boolean Expressions\|\|Generating Three Address Code for Boolean Expressions](https://www.youtube.com/watch?v=Bqq26obqUoU) | Sudhakar Atchala | en | 11:46 | Boolean expressions with jumps (true and false exits) |
| deeper | [Backpatching in compiler design](https://www.youtube.com/watch?v=33mBEntPc9k) | Sudhakar Atchala | en | 24:16 | Backpatching: truelist, falselist, makelist, merge, backpatch |

## Block 08: Turing machines, decidability, halting, reductions, Rice

Walkthrough: `lessons/07-turing/walk.json`

**English path: 8 clips, 44.9 min. Coverage: 12/15 topics (80%).**

| # | Video | Channel | Clip | Min | Label | Covers |
|---|---|---|---|---|---|---|
| 1 | [Turing Machine - Introduction (Part 2)](https://www.youtube.com/watch?v=GPSk9tRsK2I&t=10) | Neso Academy | 0:10–9:30 | 9.3 | The machine: control, tape and head; a→b,R rules; accept, reject or loop | TM components: tape, head, state register; Transition function: read, write, move; Computation steps: halting vs. looping; Acceptance and rejection conditions |
| 2 | [The Church-Turing Thesis](https://www.youtube.com/watch?v=0D7yInuKvKs&t=20) | Neso Academy | 0:20–7:30 | 7.2 | What 'computable' means; multi-tape and nondeterministic TMs add no power | Church–Turing thesis; TM variants: multi-tape, nondeterministic TM |
| 3 | [Decidability and Undecidability](https://www.youtube.com/watch?v=JfX7VK7ocRU&t=35) | Neso Academy | 0:35–6:10 | 5.6 | Recursive (always halts) vs recursively enumerable (may loop) | Recognizable vs. decidable languages |
| 4 | [The Halting Problem](https://www.youtube.com/watch?v=6XZvw9W9QSc&t=10) | Neso Academy | 0:10–2:40 | 2.5 | Given a program and input, will it halt? | Halting problem: problem statement |
| 5 | [The Halting Problem](https://www.youtube.com/watch?v=6XZvw9W9QSc&t=270) | Neso Academy | 4:30–7:00 | 2.5 | No tool can tell whether any program loops; you can only run and test | Undecidability and static analysis limits |
| 6 | [Undecidable Problems: Reducibility (Part 1)](https://www.youtube.com/watch?v=U4yGQp5aCTM) | lydia | 0:00–4:40 | 4.7 | Reduction A to B: if A is undecidable, B is too | Reduction: definition and mechanism |
| 7 | [Emptiness for Turing Machines is Undecidable](https://www.youtube.com/watch?v=iN0auyB0Hv0) | Easy Theory | 0:00–8:10 | 8.2 | A full reduction proof: A_TM to E_TM | Reduction-based undecidability proofs |
| 8 | [How to Use Rice's Theorem in 5 Minutes](https://www.youtube.com/watch?v=kr7n_3LpWhc) | Easy Theory | 0:00–5:00 | 5.0 | A non-trivial property of TM languages is undecidable | Rice's theorem: statement |

**Hindi path: 3 clips, 22.2 min.** Covers 4 topics (TM components, transition function, TM variants, recognizable vs decidable). Gate Smashers has no captioned Hindi video in our list for halting, reductions or Rice, so the Hindi path stops at decidability; use the English clips 4–8 for the rest.

| # | Video | Channel | Clip | Min | Label | Covers |
|---|---|---|---|---|---|---|
| 1 | [Lec-59: Introduction to Turing Machine](https://www.youtube.com/watch?v=LE_7krgRGt8&t=5) | Gate Smashers | 0:05–9:00 | 8.9 | Why a TM; tape, read/write head, states and transitions | TM components: tape, head, state register; Transition function: read, write, move |
| 2 | [Lec-63: Modifications in Turing machine](https://www.youtube.com/watch?v=gm3ootzBNDw&t=45) | Gate Smashers | 0:45–9:05 | 8.3 | TM modifications and whether power changes | TM variants: multi-tape, nondeterministic TM |
| 3 | [Lec-64: Recursive vs Recursive Enumerable Languages](https://www.youtube.com/watch?v=oCBi3g0N358&t=30) | Gate Smashers | 0:30–5:30 | 5.0 | Recursive vs recursively enumerable: always halts, or may loop | Recognizable vs. decidable languages |


**Gaps (no English clip covers them):** TM configurations (c04); Complement and decidability (c10); Undecidability and optimization limits (c13).

**How the boundaries were found.** Every English clip was cut from its English captions: each starts at the first sentence after the greeting or recap, and each ends before the "thank you, see you next time" or the like/subscribe request. Clip 1 skips Part 1, because Part 2 restates the tape, head and blank symbol before it adds the rules. Clip 2 ends at "so that is about the Church–Turing thesis" (7:28), which drops the Turing-test aside and the second classes-of-languages pass. Clip 3 stops before the recap table. Clips 4 and 5 drop 2:40–4:30, where the speaker answers comments from an earlier lecture. Clip 8 ends before the closing like/subscribe request. The Hindi clips were cut from Hindi auto-captions, which are noisy, so they claim only what the title states and a keyword confirms. For example, मल्टी/नॉन-डिटरमिनिस्टिक appear at 3:00–7:18 in Lec-63, and लूप appears at 2:27 and 5:10 in Lec-64. Lec-64 is cut at 5:30, before its closure-properties tail.

**Dropped from the path:** Part 1 of the Neso introduction repeats Part 2. *Formal Definition* repeats the transition rule. The Neso halting proof `_eM0-KfAmhQ` has unusable captions (a garbled machine transcript) and teaches a proof that is not a syllabus item. The NPTEL Rice lecture runs 35 minutes, and its statement section (14:15–17:00) needs the earlier 10 minutes for context, so the 5-minute Easy Theory clip replaces it. Lydia and Easy Theory are outside the trusted channel list. They remain the only short, captioned sources for reductions and Rice's theorem.

**More videos** (whole videos, not in a path; shown collapsed in the app, most useful first)

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| alternative | [Turing Machine (Example 2)](https://www.youtube.com/watch?v=cR4Re0YfoOo) | Neso Academy | en | 13:51 | Designing a TM for 0ⁿ1ⁿ (the aⁿbⁿ machine): algorithm, then transitions |
| alternative | [Lec-60: Turing Machine for a^nb^n \| Design Turing Machine](https://www.youtube.com/watch?v=QuMscaeIRCo) | Gate Smashers | hi | 11:56 | Designing a TM for aⁿbⁿ |
| alternative | [Undecidability of the Halting Problem](https://www.youtube.com/watch?v=_eM0-KfAmhQ) | Neso Academy | en | 7:59 | Proof by contradiction that halting is undecidable |
| alternative | [Turing Machine - Introduction (Part 1)](https://www.youtube.com/watch?v=PvLaPKPzq2I) | Neso Academy | en | 8:04 | Recap of FSM and PDA; Tape, head and operations on the tape |
| alternative | [Turing Machine (Formal Definition)](https://www.youtube.com/watch?v=yFEdBR-rP9g) | Neso Academy | en | 9:38 | The 7-tuple; recursively enumerable languages |
| deeper | [Multitape Turing Machine](https://www.youtube.com/watch?v=CLLutxGVDY4) | Neso Academy | en | 17:33 | Multitape TM and its equivalence to a one-tape TM |
| deeper | [Lec-65: Decidability & Undecidability table in toc for all languages](https://www.youtube.com/watch?v=FvqG9RQWIQc) | Gate Smashers | hi | 7:56 | Decidability table across language classes (MCQ prep) |
| deeper | [W8L45_Rice Theorem](https://www.youtube.com/watch?v=Trs3QhhSeUU) | NPTEL-NOC IITM | en | 34:33 | Rice's theorem statement and full proof |

## Block 09: Runtime: activation records, parameter passing, heap, code generation, register allocation

Walkthrough: `lessons/08-runtime/walk.json`

**EN path**: 7 clips, 36.6 min

| # | Video | Channel | Clip | Min | Label | Covers | Boundary from |
|---|---|---|---|---|---|---|---|
| 1 | [storage allocation strategies in compiler design\|\|Storage Organization in compiler design](https://www.youtube.com/watch?v=IE4NWYTZA7g&t=0s) | Sudhakar Atchala | 0:00–1:35 | 1.6 | Static, stack and heap allocation; static means fixed at compile time | Static memory and global variable placement | captions + chapters |
| 2 | [storage allocation strategies in compiler design\|\|Storage Organization in compiler design](https://www.youtube.com/watch?v=IE4NWYTZA7g&t=300s) | Sudhakar Atchala | 5:00–13:41 | 8.7 | Stack allocation, the seven activation-record fields, then heap allocation | Stack frame structure — return address, saved registers, locals; Heap organization and dynamic allocation | captions + chapters |
| 3 | [parameter passing techniques call by name](https://www.youtube.com/watch?v=aZY0czGum0k&t=0s) | GATEBOOK VIDEO LECTURES | 0:00–8:41 | 8.7 | Call by name traced on one program, then the same program by reference | Calling convention — argument passing | captions (whole video: the whole 8:41 is the method and its contrast) |
| 4 | [Issues in the design of a code generator](https://www.youtube.com/watch?v=CrdVTw4JaiQ&t=455s) | Sudhakar Atchala | 7:35–11:40 | 4.1 | Turn x = y + z into MOV, ADD, MOV; pick INC for a = a + 1 | IR-to-assembly mapping — arithmetic ops | captions + chapters |
| 5 | [Coloring Code: How Compilers Use Graph Theory](https://www.youtube.com/watch?v=K3mi2m7ccDQ&t=30s) | Heon Lee | 0:30–6:20 | 5.8 | Variable lifetimes, the interference graph, greedy colouring into registers | Live range analysis; Interference graph construction; Graph coloring — k-colorability and register assignment | captions + chapters (new, oEmbed 200) |
| 6 | [Register Allocation using Graph Coloring](https://www.youtube.com/watch?v=eWp_-XCwN1A&t=745s) | David Broman | 12:25–14:35 | 2.2 | Too few registers: pick a high-degree node to spill | Spill candidate selection | captions (new, oEmbed 200) |
| 7 | [Compiler Design Module 51 : Stack Machine](https://www.youtube.com/watch?v=eYk0EennUrA&t=0s) | compilerai | 0:00–5:35 | 5.6 | A stack machine: push, add, 3 + 4 as bytecode, why the JVM uses a stack | Bytecode virtual machine model; Bytecode instruction set design; IR-to-bytecode mapping | captions + chapters |

**Coverage (EN path)**: 12/17 topics (71%).


**Gaps (no EN clip)**

- **Memory layout — text, data, heap, stack segments**: Sudhakar names static, stack and heap allocation but never draws the four areas of a running program (code, static data, heap, stack) or which way the heap and stack grow. Learn the picture from the walkthrough. Walkthrough: **c01**.
- **Instruction format — opcode and operand fields**: Sudhakar's target-machine video (in More videos) teaches this but has no captions or chapters, so it could not be clipped. The walkthrough shows the op source, destination format. Walkthrough: **c09**.
- **Addressing modes — immediate, register, memory**: Same as above: the target-machine video is uncaptioned and 14 minutes, and no embeddable captioned video was found. The walkthrough lists each mode with an example. Walkthrough: **c09**.
- **Calling convention — caller-saved vs. callee-saved registers**: The activation-record clip lists the saved machine status but does not split caller and callee duties or show the calling and return sequences. Use the walkthrough. Walkthrough: **c04**.
- **IR-to-assembly mapping — branch and jump**: The code-generator clip translates arithmetic only. Translating if goto and goto into compare and jump instructions is only in the walkthrough. Sudhakar's 'simple code generator' video has no captions, so it was not clipped. Walkthrough: **c10**.

Notes: no Hindi path. The block's Hindi videos are THE GATEHUB and Ayan Memon, not Gate Smashers or KnowledgeGATE. Sudhakar's *Object code forms / target machine* (`xysHDSNnWa0`, 14:15), *Simple code generator* (`Zz94_c-xFvA`, 18:04) and *Activation Record* (`kZJIeZAT_Xc`) have no captions or chapters. The first two run longer than 12 minutes, so they could not be clipped, and the activation-record video repeats clip 2. New ids, both checked with oEmbed (200, embeddable): `K3mi2m7ccDQ` (Heon Lee) and `eWp_-XCwN1A` (David Broman). The spill clip comes after Broman's simplify-and-push explanation. It still stands alone, because it explains spilling as "no node with fewer than K edges, so pick a high-degree node to spill".

**More videos** (whole videos, not in a path; shown collapsed in the app, most useful first)

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| alternative | [6.3 - Parameter Passing Methods - Call by Value, Call by Reference, Copy-Restore, Call by Name - CD](https://www.youtube.com/watch?v=fj5C3aIzJGg) | Ayan Memon | hi | 12:07 | Call by value; Call by reference; Copy-restore; Call by name |
| alternative | [Understanding the Dangling Pointers](https://www.youtube.com/watch?v=qNgV7oAHElk) | Neso Academy | en | 5:11 | Dangling pointers in C (freed or out-of-scope memory) |
| alternative | [Object code forms\|\|A simple target machine model\|\|The target machine](https://www.youtube.com/watch?v=xysHDSNnWa0) | Sudhakar Atchala | en | 14:15 | Target machine model: instruction format and addressing modes |
| alternative | [Activation Record in Compiler Design](https://www.youtube.com/watch?v=kZJIeZAT_Xc) | Sudhakar Atchala | en | 5:12 | Fields of an activation record |
| alternative | [Activation Record in Compiler Design](https://www.youtube.com/watch?v=tGOByZDpF-8) | THE GATEHUB | hi | 11:46 | Activation record fields, access and control links, activation tree |
| alternative | [A simple code generator algorithm in compiler design](https://www.youtube.com/watch?v=Zz94_c-xFvA) | Sudhakar Atchala | en | 18:04 | Simple code generator: TAC → assembly with register and address descriptors |
| deeper | [Run Time Environment \| Compiler Design](https://www.youtube.com/watch?v=HcVVyiP0_BQ) | THE GATEHUB | hi | 21:49 | Runtime environment overview: activation records, stack allocation |

## Block 10: Optimization, P/NP, compiler testing

Walkthrough: `lessons/09-optimization/walk.json`

**EN path**: 9 clips, 36.4 min

| # | Video | Channel | Clip | Min | Label | Covers | Boundary from |
|---|---|---|---|---|---|---|---|
| 1 | [Peephole optimization in compiler design](https://www.youtube.com/watch?v=id4p10d17KU&t=0s) | Sudhakar Atchala | 0:00–8:32 | 8.5 | Peephole optimization: slide a small window over the target code | Peephole window and pattern matching | no captions or chapters: whole short video (8:32); covers taken from the title |
| 2 | [Issues in the design of a code generator](https://www.youtube.com/watch?v=CrdVTw4JaiQ&t=700s) | Sudhakar Atchala | 11:40–15:10 | 3.5 | Spot MOV R0,a then MOV a,R0 and delete the redundant load | Redundant instruction elimination | captions + chapters |
| 3 | [Optimization of Basic Blocks in compiler Design](https://www.youtube.com/watch?v=OKSlupcFGjc&t=540s) | Sudhakar Atchala | 9:00–10:06 | 1.1 | Algebraic tricks: x - x is 0, and a multiply by 2 becomes a left shift | Strength reduction via peephole | captions + chapters |
| 4 | [Optimization of Basic Blocks in compiler Design](https://www.youtube.com/watch?v=OKSlupcFGjc&t=300s) | Sudhakar Atchala | 5:00–6:20 | 1.3 | Dead code: an if whose condition is always false never runs, so delete it | Dead code — unreachable code elimination | captions + chapters |
| 5 | [Constant Propagation in Compiler Design \| Constant Folding in compiler design \| Local optimization](https://www.youtube.com/watch?v=ckx1aWLrx6U&t=50s) | CSE concepts with Parinita | 0:50–6:55 | 6.1 | Write 3.14 for 22/7 (folding), then put 14 in place of x (propagation) | Constant folding — compile-time expression evaluation; Constant propagation — value substitution across statements | captions (new, oEmbed 200) |
| 6 | [8. NP-Hard and NP-Complete Problems](https://www.youtube.com/watch?v=e2cF8a5aAhE&t=665s) | Abdul Bari | 11:05–13:50 | 2.8 | P: deterministic polynomial time. NP: non-deterministic polynomial. P is inside NP | P class & NP class | captions + chapters |
| 7 | [8. NP-Hard and NP-Complete Problems](https://www.youtube.com/watch?v=e2cF8a5aAhE&t=1225s) | Abdul Bari | 20:25–25:55 | 5.5 | NP-hard by reduction from satisfiability, then NP-complete | NP-hardness and optimization intractability | captions + chapters |
| 8 | [Coloring Code: How Compilers Use Graph Theory](https://www.youtube.com/watch?v=K3mi2m7ccDQ&t=510s) | Heon Lee | 8:30–9:35 | 1.1 | Register colouring uses heuristics (greedy, DSatur), and may still run out of registers | Heuristics as practical substitutes | captions + chapters (new, oEmbed 200) |
| 9 | [Fuzzing Programs to Find Bugs - Computerphile](https://www.youtube.com/watch?v=kaD54VXxGrI&t=160s) | Computerphile | 2:40–9:10 | 6.5 | Fuzzing compilers: random programs, two compilers, compare outputs | Regression testing and fuzzing basics | captions + chapters |

**HI path**: 1 clips, 10.3 min

| # | Video | Channel | Clip | Min | Label | Covers | Boundary from |
|---|---|---|---|---|---|---|---|
| 1 | [Lec-24: Peephole Optimization in Compiler \| Dead code elimination \| Strength reduction](https://www.youtube.com/watch?v=clb4tnEm8l4&t=0s) | Gate Smashers | 0:00–10:19 | 10.3 | Peephole optimization, dead code and strength reduction (whole video) | Peephole window and pattern matching; Strength reduction via peephole | Hindi auto-captions are empty (music tags only), no chapters: whole short video (10:19); covers taken from the title |

**Coverage (EN path)**: 10/15 topics (67%).


**Gaps (no EN clip)**

- **Dead code — useless assignment elimination**: The clips cover code that never runs. Deleting an assignment whose value is never used needs liveness, and the Gate Smashers liveness video cannot be embedded. Learn it in the walkthrough. Walkthrough: **c05**.
- **Interaction between folding and propagation**: The folding and propagation clip teaches each step on its own. No clip shows propagation creating a new constant expression to fold, then folding again. Walkthrough: **c10**.
- **Fundamental limits of compiler optimization**: Abdul Bari teaches NP-hardness in general. Why no compiler can find the best code (undecidability, NP-hard register allocation and scheduling) comes from the walkthrough. Walkthrough: **c12**.
- **Phase ordering and pipeline integration**: The course's long question applies folding, propagation, CSE and dead code to one block in sequence. No video shows that order or why it matters. Walkthrough: **c10**.
- **Compiler testing strategy — per-phase unit tests**: The fuzzing clip shows random and differential testing only. Testing each phase (lexer tokens, parser trees) with its own test suite is only in the walkthrough. Walkthrough: **c13**.

Notes: the Gate Smashers optimization videos `O5YlRUYFDA8`, `rq1Xo0TUkA4` and `AKYuP3vpdlg` have no captions. The Hindi path uses only Lec-24, played whole. Lec-27 (`kdpLBNPg_ZE`) has garbled Hindi captions that show code motion, CSE, strength reduction and dead code again, so it stays in More videos. The Hindi path's covers come from the Lec-24 title, so check them against the video. Sudhakar's *principal sources* (`yHZFVz6TVmI`), Ravindrababu's DAG/propagation video (`LNjyBTLWk3g`) and Bhanu Priya's peephole video (`fgmGzwulPZ0`, not added) have no captions. The new ids, checked with oEmbed (200), are `ckx1aWLrx6U` (CSE concepts with Parinita) and `K3mi2m7ccDQ` (Heon Lee, shared with block 09). Parinita calls both of her examples "constant propagation". Her 22/7 → 3.14 example is folding, and her x = 14 example is propagation, so the label names each step correctly. Udacity's Csmith clip was dropped because the Computerphile clip covers the same compiler fuzzing in more depth. The redundant-load clip comes from the code-generator video's instruction-selection example 3, which is the textbook redundant MOV case.

**More videos** (whole videos, not in a path; shown collapsed in the app, most useful first)

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| alternative | [code optimization techniques in compiler design\|\|principal sources of optimization](https://www.youtube.com/watch?v=yHZFVz6TVmI) | Sudhakar Atchala | en | 11:47 | Principal sources of optimization: CSE, copy propagation, dead code, code motion, loops |
| alternative | [Lec-25: What is Code Optimization \| Machine Dependent vs Machine Independent Techniques](https://www.youtube.com/watch?v=O5YlRUYFDA8) | Gate Smashers | hi | 7:24 | What optimization is; Machine-dependent vs machine-independent |
| alternative | [Lec-30: Local vs Global Optimization \| Scope of Optimization](https://www.youtube.com/watch?v=rq1Xo0TUkA4) | Gate Smashers | hi | 8:56 | Local vs global scope of optimization |
| alternative | [Lec-26: Loop Optimization in Compiler](https://www.youtube.com/watch?v=AKYuP3vpdlg) | Gate Smashers | hi | 6:55 | Loop optimizations: code motion, strength reduction, and related techniques |
| alternative | [Testing Compilers - Software Testing](https://www.youtube.com/watch?v=5j33V-HV7_w) | Udacity | en | 2:27 | Random testing of C compilers with Csmith |
| deeper | [CD \|Directed Acyclic Graph\|Common sub expression elimination, copy propagation, constant propagation](https://www.youtube.com/watch?v=LNjyBTLWk3g) | Prof. Ravindrababu Ravula | en | 22:26 | CSE with a DAG; Copy propagation; Constant propagation |
| deeper | [Lec-27: Question on Code Optimization in Compiler](https://www.youtube.com/watch?v=kdpLBNPg_ZE) | Gate Smashers | hi | 7:08 | Exam-style optimization question |
| deeper | [7.1 NP Completeness \| Complexity Theory \| TOC \| Theory Of Computation \| Automata Theory](https://www.youtube.com/watch?v=2cyryXRmN5Q) | KnowledgeGATE by Sanchit Sir | en | 21:56 | NP-completeness from the TOC side |
