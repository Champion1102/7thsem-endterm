# Compiler Design: curated YouTube videos per block

Compiled on 2026-12-07 for the end-semester exam on 2026-12-09. The learner is a beginner. In the app, each block offers our rendered film or a YouTube pick. The data the app reads is in [`subjects/compiler-design/videos.json`](../subjects/compiler-design/videos.json), in the same shape as the NLP subject's file.

## How this list was made

- **Candidates** came from YouTube search results, favouring the trusted channels: Gate Smashers, Neso Academy, Sudhakar Atchala, Ravindrababu Ravula, KnowledgeGATE, and NPTEL for depth. A video from another channel is used only where no trusted video teaches the item, and its block says so.
- **Every id was verified** through `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json`, checking the exact title and channel. Two otherwise good videos returned **401 (embedding disabled)** and were dropped because they cannot play inside the app: Gate Smashers *Lec-31: Liveness Analysis* (`ERzKug9_9tg`) and Monalisa CS *Register Allocation by Graph Coloring* (`1niVBCYwIXg`).
- **Durations** come from the watch page or the search-result length.
- **Coverage** was taken from the video description, or the chapters where they exist. Where captions were available, the transcript was spot-checked by keyword (for example: a stack trace in Neso *LL(1) Parsing*, the four parameter-passing methods in Ayan Memon, the parse-trace start in Sudhakar's LR(0) video). Gate Smashers descriptions are boilerplate, so their `covers` lines repeat only what the title states.
- **Timestamps** in `chapters` come from the uploader's description (Easy Theory, NPTEL) or from caption timings that I located (Neso CFG→PDA, Shreyas Nisal Flex, Sudhakar LR(0)/LALR, Ayan Memon, Abdul Bari). They are approximate: within a few seconds.
- **Language**: `en` = English, `hi` = Hindi/Hinglish. Gate Smashers, THE GATEHUB and Ayan Memon are Hindi. Neso, Sudhakar, Ravindrababu, Easy Theory, NPTEL and Abdul Bari are English.
- **Roles**: *primary* is the one to watch. *alternative* covers the same ground, often in the other language. *deeper* is a longer worked example or the proof.
- A **gap** is an exam-relevant item that the chosen videos do not teach, or do not clearly teach (marked *uncertain*). Each gap names the walkthrough concept (`lessons/<folder>/walk.json`) that covers it.

Course-convention reminder: the instructor writes the **stack top on the right** in LL(1), LR and PDA traces. Video traces may differ, so copy her layout in the exam.

## Block 01: Compiler phases and regex basics

Walkthrough: `lessons/b01-foundations/walk.json`

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| primary | [Different Phases of Compiler](https://www.youtube.com/watch?v=TApMNhQPaCM) | Neso Academy | en | 19:12 | Six phases on one statement: lexer, parser, semantic analyzer, intermediate code, optimizer, code generator; Lexemes become tokens; parse tree; three-address code; Symbol table |
| primary | [Lec-36: Lexeme vs Tokens in Compiler Design](https://www.youtube.com/watch?v=2cewrsV-qaY) | Gate Smashers | hi | 5:54 | Token vs lexeme |
| primary | [Regular Expression](https://www.youtube.com/watch?v=upu_TeZImN0) | Neso Academy | en | 4:43 | What a regular expression is; Rules: union, concatenation, Kleene star |
| primary | [Regular Expression - Examples](https://www.youtube.com/watch?v=paOPoZyjzdg) | Neso Academy | en | 5:31 | Writing a regex for a described set of strings |
| alternative | [Lec-2: Phases of Compiler with examples \| Compiler Design](https://www.youtube.com/watch?v=PT9iWM80PDU) | Gate Smashers | hi | 14:33 | Phases of a compiler traced on one example statement |
| alternative | [Lexical Analyzer – Tokenization](https://www.youtube.com/watch?v=MZ9NZdZteG4) | Neso Academy | en | 9:28 | Classes of tokens (keyword, identifier, operator, constant, punctuation); Counting tokens in a line of code |
| alternative | [Lec-29: Regular Expressions in TOC with examples \| Formal Definition](https://www.youtube.com/watch?v=rjG5LwbqAp4) | Gate Smashers | hi | 9:58 | Formal definition of regular expressions with examples |
| deeper | [Lec-31: Regular Expressions for Infinite Languages Example 2 \| TOC](https://www.youtube.com/watch?v=BGBZF8isXZc) | Gate Smashers | hi | 13:45 | More regex-writing practice for infinite languages |

**Not covered by these videos**

- **Front end, back end and the two helpers**: The phase videos name the symbol table, but neither clearly splits the front end (analysis) from the back end (synthesis) or treats the error handler as a helper. This split is a common 2-mark theory question. Status: uncertain. Walkthrough: **c03**.
- **Which phase catches the error?**: No chosen video works a set of sample errors (a bad character, a missing semicolon, a type mismatch) and asks which phase reports each one. This is a classic short question. Learn it from the walkthrough. Walkthrough: **c06**.
- **Alphabet, string and language definitions**: The regex videos use these words but do not define them on their own, and they skip ε and the empty language ∅. Learn the definitions first, then watch the regex videos. Walkthrough: **c07**.
- **Operator precedence in regex (star binds tightest)**: Neso lists the rules without stressing that a b* means a(b*), not (ab)*. Exam traps rely on this. Status: uncertain. Walkthrough: **c09**.
- **Extended operators +, ?, character classes; regular definitions**: The TOC videos teach only union, concatenation and star. The Lex-style shorthand (+, ?, [0-9], named definitions such as letter and digit) and the identifier and unsigned-number definitions come from the walkthrough. Walkthrough: **c10**.
- **The unsigned number pattern**: No video builds digits (. digits)? (E [+-]? digits)? step by step. This is a textbook worked example the course reuses. Walkthrough: **c12**.
- **What regex cannot do**: Balanced brackets and aⁿbⁿ are not regular. This motivates grammars in block 04, and no chosen block 01 video covers it. Walkthrough: **c13**.

## Block 02: DFA/NFA, ε-NFA, subset construction, minimisation, Thompson

Walkthrough: `lessons/b02-automata/walk.json`

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| primary | [Deterministic Finite Automata (Example 1)](https://www.youtube.com/watch?v=40i4PKpM0cI) | Neso Academy | en | 9:48 | Designing a DFA (strings starting with 0); Accept vs reject a whole string |
| primary | [Non-Deterministic Finite Automata](https://www.youtube.com/watch?v=ehy0jGIYRtE) | Neso Academy | en | 6:27 | NFA properties; Difference between DFA and NFA |
| primary | [Epsilon NFA](https://www.youtube.com/watch?v=84oNUttWlN4) | Neso Academy | en | 5:49 | What an ε-NFA is and how it differs from an NFA |
| primary | [Regular Expression to Finite Automata (Thompson’s Construction Algorithm)](https://www.youtube.com/watch?v=WWA7WmPx4vA) | Neso Academy | en | 18:39 | Thompson's construction: base cases, union, concatenation and star fragments; Building an ε-NFA from a regex |
| primary | [NFA To DFA Conversion Using Epsilon Closure](https://www.youtube.com/watch?v=jN8zvENdjBg) | TutorialsPoint | en | 7:08 | ε-closure; Subset construction straight from an ε-NFA (the compiler-textbook method used in Contest 1 Q2) |
| primary | [Minimization of DFA (Example 1)](https://www.youtube.com/watch?v=0XaGAkY09Wc) | Neso Academy | en | 15:56 | DFA minimisation by equivalence classes, step by step |
| primary | [DFA to Regular Expression Conversion](https://www.youtube.com/watch?v=SmT1DXLl3f4) | Neso Academy | en | 6:18 | Writing the regex for a given DFA (Contest 1 Q2, last part) |
| alternative | [Lec-6: What is DFA in TOC with examples in hindi](https://www.youtube.com/watch?v=CiXJnosT0UE) | Gate Smashers | hi | 13:14 | DFA definition, transitions, final states, examples |
| alternative | [Lec-7: DFA Example 1 \| How to Construct DFA in TOC](https://www.youtube.com/watch?v=vsEKN2f22bE) | Gate Smashers | hi | 8:12 | Constructing a DFA from a language description |
| alternative | [Lec-19: DFA vs NFA in TOC in Hindi with examples \| Must Watch](https://www.youtube.com/watch?v=4BDz876IJBc) | Gate Smashers | hi | 7:56 | DFA vs NFA with examples |
| alternative | [Lec-23: Conversion from Epsilon ε-NFA to DFA with example \| Eliminate Epsilon ε-moves](https://www.youtube.com/watch?v=h4v7x0IMhtI) | Gate Smashers | hi | 10:46 | ε-NFA to DFA with a worked example |
| alternative | [Conversion of NFA to DFA (Example 1)](https://www.youtube.com/watch?v=pnyXgIXpKnc) | Neso Academy | en | 9:06 | Subset construction for an NFA without ε moves (strings ending in 1) |
| alternative | [Lec-20: Convert NFA to DFA with example in Hindi \| How to Convert NFA to DFA](https://www.youtube.com/watch?v=LEigAZN6RdY) | Gate Smashers | hi | 9:37 | Subset construction, NFA without ε moves |
| alternative | [Lec-15: Minimization of DFA in Hindi with example \| TOC](https://www.youtube.com/watch?v=A7eKj_GXam0) | Gate Smashers | hi | 17:35 | DFA minimisation with an example |
| deeper | [DFA Minimization using Partitioning Algorithm](https://www.youtube.com/watch?v=gVawxP0G3TE) | Neso Academy | en | 26:02 | Partitioning algorithm with a full example |

**Not covered by these videos**

- **Running an NFA with ε: move, then close**: TutorialsPoint computes ε-closures while it builds the DFA, but no video traces an input string through an ε-NFA as a set of current states. The walkthrough shows each move followed by its closure. Walkthrough: **c07**.
- **Describing a DFA's language in words**: Contest 1 Q2 asks you to describe the language before you write the regex. Neso goes straight to the regex, so practise the words step from the walkthrough. Walkthrough: **c04**.
- **From a DFA to a hand-written scanner**: The syllabus lists a manual scanner state-machine layout (a switch on state and character). No chosen video covers this. Walkthrough: **c11**.
- **The full Contest 1 Q2 pattern end to end**: The videos cover each step separately. Only the walkthrough runs ε-NFA → DFA → language → regex as one exam answer. Walkthrough: **c13**.

## Block 03: Lexical analysis and Lex/Flex

Walkthrough: `lessons/b03-lexer/walk.json`

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| primary | [Introduction to Lexical Analyzer](https://www.youtube.com/watch?v=4nx8LEGy9kI) | Neso Academy | en | 14:58 | What the lexer does; Classes of tokens; Scanning and analysing phases; a DFA matches the patterns; How comments and whitespace are removed |
| primary | [Lexical Analysis using Flex](https://www.youtube.com/watch?v=LpVufkH4gog) | Shreyas Nisal | en | 17:12 | Lex file: definitions, rules and user-code sections; Rule priority order; yylex, yywrap, yytext; Compile: flex, then gcc lex.yy.c |
| primary | [Lec-34: Error Detection And Recovery \| Lexical Phase Error \| Compiler Design](https://www.youtube.com/watch?v=xLMUOkYi70w) | Gate Smashers | hi | 6:37 | Lexical-phase errors and recovery |
| alternative | [Lec-3: Lexical Analysis in Compiler Design with Examples](https://www.youtube.com/watch?v=BgNdtk9h8Ok) | Gate Smashers | hi | 9:09 | Lexer role and counting tokens in code |
| alternative | [LEX tool in compiler design](https://www.youtube.com/watch?v=6XTq5suJcOs) | Sudhakar Atchala | en | 28:45 | The Lex tool and how a Lex program is laid out (inferred from the title: the video has no captions or chapters) |
| deeper | [Lexical Analyzer (Solved Problems) - Set 1](https://www.youtube.com/watch?v=izGDMglQzgY) | Neso Academy | en | 9:22 | GATE/ISRO questions: lexer output and token counting |
| deeper | [Input Buffering](https://www.youtube.com/watch?v=2mdAuEL39Ds) | Sudhakar Atchala | en | 25:25 | One-buffer and two-buffer schemes; Input buffering algorithm (lookahead) |
| deeper | [Role of lexical Analyzer in Compiler Design \| Functions \| Lexical Errors \| Examples \| CD](https://www.youtube.com/watch?v=P5SoUwlDUl8) | Sudhakar Atchala | en | 33:49 | Role of the lexer; lexer vs parser; Tokens, patterns, lexemes, token attributes; Lexical errors |

Chapters for *Lexical Analysis using Flex*: 0:57 Three sections of a Lex file, 2:13 Rule priority order, 3:18 yywrap and yylex, 4:28 Compile: gcc lex.yy.c, 11:22 Priority order again, with a demo, 13:59 yytext.

**Not covered by these videos**

- **Longest match traced character by character**: Shreyas Nisal demonstrates rule priority, but no chosen video traces how the scanner keeps reading for the longest lexeme (for example, <= against <). Learn it from the walkthrough before Lex questions. Walkthrough: **c02**.
- **yyleng, return values and yylval inside actions**: The Flex video shows yytext. Whether it covers yyleng, `return TOKEN` and yylval for passing values to Yacc is uncertain. The mid-sem blanks ask about these. Walkthrough: **c08**.
- **Tracing a Lex program's printed output**: Both mid-sems give a Lex program and ask what it prints for an input. No video drills this row by row. Walkthrough: **c10**.
- **Mid-Sem Set A Q2 and Re-Mid Set B Q2 patterns**: Course-specific question formats (calculator blanks, full toy lexer). Only the walkthrough covers them. Walkthrough: **c11**.
- **Manual scanner vs generated lexer, and lexer testing**: These syllabus items have no matching video. The walkthrough gives a short comparison and a testing checklist. Walkthrough: **c12**.

## Block 04: CFG, derivations, ambiguity, PDA

Walkthrough: `lessons/b04-cfg/walk.json`

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| primary | [Context Free Grammar & Context Free Language](https://www.youtube.com/watch?v=5_tfVe7ED3g) | Neso Academy | en | 7:51 | Four parts of a CFG; Language generated by a grammar, with an example |
| primary | [Derivations of CFGs](https://www.youtube.com/watch?v=3rzTRtjUM_I) | Neso Academy | en | 9:03 | Leftmost and rightmost derivations; Derivation shown as a parse tree |
| primary | [Ambiguity in CFGs](https://www.youtube.com/watch?v=gUaAKAj-rqA) | Neso Academy | en | 6:37 | Ambiguity: one string, two parse trees |
| primary | [Associativity and Precedence in CFGs](https://www.youtube.com/watch?v=q8uBrWsD4q4) | Neso Academy | en | 9:59 | Reading precedence and associativity from a grammar; Rewriting an ambiguous expression grammar as an unambiguous one |
| primary | [Chomsky Normal Form & CFG to CNF Conversion](https://www.youtube.com/watch?v=Mh-UQVmAxnw) | Neso Academy | en | 6:38 | CNF definition; Steps to convert a CFG to CNF |
| primary | [Pushdown Automata (Introduction)](https://www.youtube.com/watch?v=4ejIAmp_Atw) | Neso Academy | en | 7:07 | PDA = finite control + stack; push and pop; Parts of a PDA |
| primary | [CFG to PDA Conversion \|\| Construction of PDA from CFG \|\| Equivalence of CFG and PDA \|\| TOC \|\| FLAT](https://www.youtube.com/watch?v=fx2gQptXAyk) | Sudhakar Atchala | en | 5:40 | CFG → PDA: one transition per production and per terminal (Contest 1 Q3) |
| alternative | [Lec-49: Left Most & Right Most Derivation in CFG \| TOC](https://www.youtube.com/watch?v=kFJaUtkn9wo) | Gate Smashers | hi | 6:22 | Leftmost and rightmost derivation |
| alternative | [Derivation Tree (Left & Right Derivation Trees)](https://www.youtube.com/watch?v=u4-rpIlV9NI) | Neso Academy | en | 12:32 | Derivation (parse) trees, left and right |
| alternative | [Lec-37: Ambiguous vs Unambiguous Grammar with examples \| Conversion Ambiguous ➡️ Unambiguous](https://www.youtube.com/watch?v=Ov1N3UJEe28) | Gate Smashers | hi | 9:30 | Showing ambiguity with two derivation trees; Converting to an unambiguous grammar |
| alternative | [Dangling Else Problem in Compiler \|\| Lesson 12 \|\| Compiler Design \|\| Learning Monkey \|\|](https://www.youtube.com/watch?v=ZU65E_2DVDI) | Computer Science and Engineering (Learning Monkey) | en | 7:18 | Dangling else: why nested if-else is ambiguous and how else is matched |
| alternative | [Pushdown Automata (Graphical Notation)](https://www.youtube.com/watch?v=eY7fwj5jvC4) | Neso Academy | en | 12:11 | Transition labels a, X → Y on a PDA diagram; a constructed example |
| alternative | [Lec-55: What is Pushdown Automata in TOC \| Definition & Explanation in Hindi](https://www.youtube.com/watch?v=7lcwlNNCP1E) | Gate Smashers | hi | 10:57 | PDA definition and working |
| deeper | [Ambiguity in CFGs - Solved Problems (Set 1)](https://www.youtube.com/watch?v=i-xrAmOR314) | Neso Academy | en | 7:58 | Solved ambiguity PYQs |
| deeper | [Conversion of CFG to Chomsky Normal Form](https://www.youtube.com/watch?v=FNPSlnj3Vt0) | Neso Academy | en | 12:58 | Full CFG → CNF worked example |
| deeper | [Equivalence of CFG and PDA (Part 1)](https://www.youtube.com/watch?v=FjGrU7vczyg) | Neso Academy | en | 22:48 | Why a PDA can simulate leftmost derivations; Rules for productions and terminals, final PDA |

Chapters for *Equivalence of CFG and PDA (Part 1)*: 0:00 CFG and PDA are equivalent, 2:28 Example grammar, 9:56 Rule for each production, 19:08 Final PDA.

**Not covered by these videos**

- **Acceptance by final state vs by empty stack**: The syllabus lists both. The chosen PDA videos introduce the machine, but whether they compare the two acceptance modes is uncertain. Revise it from the walkthrough. Walkthrough: **c12**.
- **Proving ambiguity in the Contest 1 Q1 format**: The videos show two trees. The course expects one string with two leftmost derivations (or two trees) written out as the proof. Practise the exact write-up. Walkthrough: **c07**.
- **Grammars for statements (assignment, Boolean, if/while) and the toy grammar**: No video writes grammars for statement types. The walkthrough builds them together with dangling else. Walkthrough: **c09**.
- **Left recursion and left factoring**: These are listed in this block's walkthrough but taught in the block 05 videos (Neso: Problem of Left Recursion; Non-Deterministic CFGs). Walkthrough: **c10**.
- **PDA stack convention**: The instructor writes the stack top on the right in her own traces. Neso and Sudhakar draw stacks their own way, so copy her convention in the exam.

## Block 05: Predictive parsing: FIRST/FOLLOW, LL(1)

Walkthrough: `lessons/b05-predictive/walk.json`

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| primary | [Top Down Parsers - Recursive Descent Parsers](https://www.youtube.com/watch?v=iddRD8tJi44) | Neso Academy | en | 20:23 | Top-down parsing; Recursive descent: one procedure per non-terminal, with backtracking |
| primary | [Problem of Left Recursion and Solution in CFGs](https://www.youtube.com/watch?v=IO5ie7GbJGI) | Neso Academy | en | 8:10 | Why left recursion loops a top-down parser; A → Aα | β becomes A → βA', A' → αA' | ε |
| primary | [Non-Deterministic CFGs](https://www.youtube.com/watch?v=BlVzfIghVw8) | Neso Academy | en | 6:42 | Left factoring procedure |
| primary | [FIRST() and FOLLOW() Functions](https://www.youtube.com/watch?v=oOCromcWnfc) | Neso Academy | en | 11:52 | Rules for FIRST, including ε; Rules for FOLLOW |
| primary | [LL(1) Parsing Table](https://www.youtube.com/watch?v=DT-cbznw9aY) | Neso Academy | en | 7:29 | Filling the LL(1) table from FIRST and FOLLOW (ε rows use FOLLOW) |
| primary | [LL(1) Parsing](https://www.youtube.com/watch?v=clkHOgZUGWU) | Neso Academy | en | 11:35 | Driver loop: stack, input, table; a full parse trace |
| alternative | [Lec-7: What is Parsing & Types of Parsers \| Syntax Analysis](https://www.youtube.com/watch?v=hGuXUIefVkc) | Gate Smashers | hi | 9:38 | Top-down vs bottom-up parser families |
| alternative | [Elimination of Left Recursion – Solved Problems](https://www.youtube.com/watch?v=PFey5FpKlFM) | Neso Academy | en | 7:21 | Four solved left-recursion eliminations |
| alternative | [Non-deterministic CFGs – Solved Problems (Set 1)](https://www.youtube.com/watch?v=s9N3_7ADZno) | Neso Academy | en | 12:29 | Two solved left-factoring examples |
| alternative | [Lec-5: Find First() in Compiler Design \| First() & Follow() \| Compiler Design](https://www.youtube.com/watch?v=UXYqQ_CJsVE) | Gate Smashers | hi | 10:37 | Computing FIRST sets |
| alternative | [Lec-6: Find FOLLOW() in Compiler Design \| Learn First() & Follow() in Easiest way](https://www.youtube.com/watch?v=WUwG50xJ9vc) | Gate Smashers | hi | 9:27 | Computing FOLLOW sets |
| alternative | [Lec-8: LL(1) Parsing Table \| Check Whether a Grammar is LL(1) or Not](https://www.youtube.com/watch?v=WTxdKQmsfho) | Gate Smashers | hi | 10:57 | Building the LL(1) table; checking for conflicts |
| alternative | [Lec-9: How to Check a Grammar is LL(1) or Not \| Short Trick](https://www.youtube.com/watch?v=GimDicPMQ68) | Gate Smashers | hi | 9:12 | LL(1) condition check without building the full table |
| alternative | [LL Parser Panic Mode Error Recovery](https://www.youtube.com/watch?v=208PV2w1uTw) | Manoj Chandak | en | 7:03 | Panic-mode recovery in an LL parser (discard input symbols until a synchronising token) |
| deeper | [FIRST() and FOLLOW() Functions – Solved Problems (Set 1)](https://www.youtube.com/watch?v=jv4dwxukVvU) | Neso Academy | en | 12:06 | GATE 2017 FOLLOW question; two full FIRST/FOLLOW grammars |
| deeper | [LL(1) Parsing – Solved Problems (Set 1)](https://www.youtube.com/watch?v=5P7ehgZ6EIs) | Neso Academy | en | 19:47 | Solved 'is this grammar LL(1)?' problems |

**Not covered by these videos**

- **Indirect left recursion**: The syllabus lists indirect left recursion (A → Bα, B → Aβ). Neso's left-recursion videos show only the direct case, so whether they cover the indirect algorithm is uncertain. Walkthrough: **c03**.
- **Her stack convention in the trace**: The instructor writes the stack with its top on the right. Neso's trace may draw it differently, so follow her layout and record the matched input as in her trace of id + id. Walkthrough: **c11**.
- **One full exam question, start to finish**: The videos split the work into parts. The walkthrough runs it as one answer: remove left recursion, compute FIRST and FOLLOW, fill the table, check LL(1) and trace. Walkthrough: **c13**.

## Block 06: Bottom-up: shift-reduce, LR(0), SLR, CLR, LALR, Yacc

Walkthrough: `lessons/05-bottom-up/walk.json`

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| primary | [Shift-Reduce Parser in Compiler Design with Example \| Bottom-Up Parsing \| SR Parser](https://www.youtube.com/watch?v=Ha6eSb9Dgh0) | Sudhakar Atchala | en | 10:05 | Shift, reduce, accept, error actions; Stack and input trace for a string; Shift-reduce and reduce-reduce conflicts (named) |
| primary | [LR(0) Parser \| LR(0) Parsing Table \| Parsing Input String \| Step-by-Step \| Compiler Design](https://www.youtube.com/watch?v=fGR15Dp6FpM) | Sudhakar Atchala | en | 25:27 | Augmented grammar, LR(0) items, closure and GOTO; Canonical LR(0) collection and table; Parse trace of an input string with the stack |
| primary | [SLR(1) Parser in Compiler Design \| SLR(1) Parsing Table \| LR(0) Items \| Bottom-Up Parser](https://www.youtube.com/watch?v=SZVmc95ZNRA) | Sudhakar Atchala | en | 17:08 | SLR(1) table: reduce only on FOLLOW of the left side; Is the grammar SLR(1)? A conflict cell example |
| primary | [CLR(1) Parser in Compiler Design \| CLR(1) Parsing Table \| LR(1) Items \| Bottom-Up Parser](https://www.youtube.com/watch?v=IxFgoE2tuVc) | Sudhakar Atchala | en | 17:58 | LR(1) items with lookaheads; CLR(1) table |
| primary | [LALR(1) Parser in Compiler Design \| Parsing Table \| Check Whether Grammar is LALR(1) or Not](https://www.youtube.com/watch?v=xHV0yJs2UBc) | Sudhakar Atchala | en | 13:39 | LALR(1): merge states with the same core; LALR(1) table and check |
| primary | [YACC tool in compiler design\|\|YACC program to implement desk calculator](https://www.youtube.com/watch?v=bnPxdBUkGpc) | Sudhakar Atchala | en | 17:38 | What Yacc is; A Yacc desk-calculator program |
| alternative | [Parsing Bottom Up - Computerphile](https://www.youtube.com/watch?v=tH5AOX9929g) | Computerphile | en | 11:13 | Intuition for building the tree from the leaves |
| alternative | [Lec-11: LR(0) Parsing Table \| Check Whether a Grammar is LR(0) or not \| Bottom-Up Parser](https://www.youtube.com/watch?v=J4ZME5KOB-s) | Gate Smashers | hi | 16:46 | LR(0) items, canonical collection, LR(0) table, LR(0) check |
| alternative | [Lec-12: SLR(1) Parsing Table \| Check Whether a Grammar is SLR(1) or Not \| Bottom-Up Parser](https://www.youtube.com/watch?v=Z1Hu9TIef9k) | Gate Smashers | hi | 7:45 | SLR(1) table from the LR(0) collection; SLR(1) check |
| alternative | [Lec-13: CLR Parsing Table \| LR(1) Canonical Items](https://www.youtube.com/watch?v=sMxqUQc_jHQ) | Gate Smashers | hi | 11:50 | LR(1) canonical items and CLR table |
| alternative | [Lec-14: LALR Parsing Table \| LALR vs CLR \| Compiler Design](https://www.youtube.com/watch?v=GOlsYofJjyQ) | Gate Smashers | hi | 13:06 | LALR table by merging CLR states; LALR vs CLR |
| deeper | [SLR Parser in compiler design with solved example1](https://www.youtube.com/watch?v=f6lw7x33i50) | Sudhakar Atchala | en | 54:46 | Full SLR question: canonical LR(0) items, table, parse of an input string |
| deeper | [Lec-16: Difference between LR(0), SLR(1), LALR(1) & CLR(1) using Same example](https://www.youtube.com/watch?v=QNv2g-lwH2c) | Gate Smashers | hi | 8:34 | The four LR tables compared on one grammar |

Chapters for *LR(0) Parser | LR(0) Parsing Table | Parsing Input String | *: 0:00 Augment the grammar, LR(0) items, 17:13 Parse an input string with the table.
Chapters for *LALR(1) Parser in Compiler Design | Parsing Table | Check Wh*: 0:00 LR(1) states for the grammar, 11:02 Merge states with the same core.

**Not covered by these videos**

- **Her ACTION-table justification format**: In the mid-sems she supplies the automaton and GOTO columns and asks for the ACTION entries plus a justification. No video practises justifying a single cell (shift on GOTO; reduce on FOLLOW or the lookahead). Walkthrough: **c09**.
- **Where SLR fails (the L = R grammar) and reduce-reduce conflicts**: Sudhakar's SLR video names a shift-reduce conflict cell. Whether any chosen video shows a reduce-reduce conflict, or the textbook L = R grammar that is LALR but not SLR, is uncertain. Walkthrough: **c08**.
- **Yacc precedence declarations (%left, %right) and the file structure**: The desk-calculator video uses Yacc. Coverage of %left/%right and the declarations/rules/code layout is uncertain. PLY is not covered by any chosen video. Walkthrough: **c13**.
- **Exam pattern 2: the Mid-Sem A CLR table**: Course-specific question. Use the walkthrough after the CLR videos. Walkthrough: **c12**.

## Block 07: SDD/SDT, types, TAC, quadruples/triples, DAG, arrays, backpatching, basic blocks

Walkthrough: `lessons/06-ast-tac/walk.json`

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| primary | [Syntax directed definition(SDD) in compier design\|\|Types of attributes\|\|Types of SDD](https://www.youtube.com/watch?v=nIMBA0qO684) | Sudhakar Atchala | en | 14:31 | SDD and attribute grammar; Synthesized vs inherited attributes; S-attributed and L-attributed SDDs |
| primary | [Lec-19: How to Evaluate Arithmetic Expression using SDT \| Syntax Directed Translation Example](https://www.youtube.com/watch?v=CrLGZlvNvCw) | Gate Smashers | hi | 9:34 | Evaluating an expression with semantic rules on the parse tree (annotated tree) |
| primary | [Lec-23: What is 3-Address Code in Compiler](https://www.youtube.com/watch?v=tJUYVGDn0JE) | Gate Smashers | hi | 5:16 | Three-address code format |
| primary | [Construct Quadruples,triples,indirect triples for the statement (a+b)*(c+d)-(a+b+c)](https://www.youtube.com/watch?v=sv5Qmq8Hjz4) | Sudhakar Atchala | en | 7:58 | TAC for an expression; Quadruples, triples, indirect triples for the same code |
| primary | [DAG representation of a basic block\|\|construction of dag from basic blocks](https://www.youtube.com/watch?v=fAjIlKmCuUY) | Sudhakar Atchala | en | 14:03 | Building a DAG for a basic block; shared common subexpressions |
| primary | [Intermediate Code for flow of control statements\|\|flow of control statements in compiler design](https://www.youtube.com/watch?v=75Tme7scP2k) | Sudhakar Atchala | en | 19:29 | TAC with labels and jumps for if, if-else and while (SDD/SDT) |
| primary | [Lec-29: What is Basic Block & Flow Graph in Compiler \| Partition Algorithm in Basic Block](https://www.youtube.com/watch?v=tkSsh91ehUA) | Gate Smashers | hi | 8:30 | Leader rules; Partitioning TAC into basic blocks; flow graph |
| alternative | [Lec-17: What is SDT(Syntax Directed Translation) & its Applications \| Semantic Analysis](https://www.youtube.com/watch?v=_CloXDbYAAg) | Gate Smashers | hi | 6:31 | What SDT is and where it is used |
| alternative | [Lec-20: S-Attributed vs L-Attributed SDT \| Types of SDT](https://www.youtube.com/watch?v=w03voSY4REs) | Gate Smashers | hi | 10:11 | S-attributed vs L-attributed |
| alternative | [Type checking \| CD \| Compiler Design \| Lec-39 \| Bhanu Priya](https://www.youtube.com/watch?v=-TQVAKby6oI) | Education 4u | en | 9:05 | Type checking; static vs dynamic checking |
| alternative | [Type Expressions and System \| CD \| Compiler design \| Lec-40 \| Bhanu Priya](https://www.youtube.com/watch?v=mPhPppowIRs) | Education 4u | en | 8:36 | Type expressions and type systems |
| alternative | [Lec-22: Intermediate Code Generation with example](https://www.youtube.com/watch?v=j-bLeUysUiE) | Gate Smashers | hi | 8:12 | Intermediate code forms with an example |
| alternative | [CD \| Intermediate Code Generation \| Various representations of 3 address code \| Ravindrababu Ravula](https://www.youtube.com/watch?v=Sr8KmAg8eH8) | Prof. Ravindrababu Ravula | en | 13:20 | Representations of TAC: quadruples, triples, indirect triples |
| alternative | [Backpatching Example 3 ( 1 D Array ) \| Three Address Code \| ICG \| Compiler Design](https://www.youtube.com/watch?v=XR28e3CaE7Q) | THE GATEHUB | hi | 12:30 | TAC for a one-dimensional array reference |
| alternative | [basic blocks and flow graphs in compiler design](https://www.youtube.com/watch?v=NK1D1hdV374) | Sudhakar Atchala | en | 17:53 | Basic blocks, leaders and flow graphs |
| deeper | [Translation of Boolean Expressions\|\|Generating Three Address Code for Boolean Expressions](https://www.youtube.com/watch?v=Bqq26obqUoU) | Sudhakar Atchala | en | 11:46 | Boolean expressions with jumps (true and false exits) |
| deeper | [Backpatching in compiler design](https://www.youtube.com/watch?v=33mBEntPc9k) | Sudhakar Atchala | en | 24:16 | Backpatching: truelist, falselist, makelist, merge, backpatch |

**Not covered by these videos**

- **Parse tree vs AST**: No chosen video contrasts a parse tree with an AST (dropping brackets and chain productions). This is a short theory question in the syllabus. Walkthrough: **c01**.
- **Type equivalence (structural vs name) and widening/coercion**: The Bhanu Priya videos introduce type checking and type expressions. Whether they cover structural vs nominal equivalence and int → float widening in typing rules is uncertain. Walkthrough: **c04**.
- **Array address numericals (row-major A[i][j])**: Contest 2 asks for address arithmetic such as base + ((i·n)+j)·w. The THE GATEHUB video shows 1-D array TAC through backpatching, not the 2-D address formula. Use the walkthrough. Walkthrough: **c10**.
- **for, do-while, &&, break and continue**: Sudhakar covers if, if-else and while. The syllabus also lists for, do-while and break/continue targets, which no chosen video covers. Walkthrough: **c12**.
- **Counting temporaries and DAG nodes (Contest 2 numericals)**: The videos build TAC and DAGs but do not drill the numerical questions such as 'how many nodes?' or 'minimum temporaries?'. Walkthrough: **c09**.

## Block 08: Turing machines, decidability, halting, reductions, Rice

Walkthrough: `lessons/07-turing/walk.json`

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| primary | [Turing Machine - Introduction (Part 1)](https://www.youtube.com/watch?v=PvLaPKPzq2I) | Neso Academy | en | 8:04 | Recap of FSM and PDA; Tape, head and operations on the tape |
| primary | [Turing Machine - Introduction (Part 2)](https://www.youtube.com/watch?v=GPSk9tRsK2I) | Neso Academy | en | 9:53 | Structure of a TM; rules (read, write, move); Transition diagram; Final states and halting conditions |
| primary | [Turing Machine (Example 2)](https://www.youtube.com/watch?v=cR4Re0YfoOo) | Neso Academy | en | 13:51 | Designing a TM for 0ⁿ1ⁿ (the aⁿbⁿ machine): algorithm, then transitions |
| primary | [The Church-Turing Thesis](https://www.youtube.com/watch?v=0D7yInuKvKs) | Neso Academy | en | 13:24 | Church–Turing thesis; TM variants; Decidable vs recognizable language classes |
| primary | [Decidability and Undecidability](https://www.youtube.com/watch?v=JfX7VK7ocRU) | Neso Academy | en | 7:42 | Recursive (decidable) vs recursively enumerable (recognizable); Undecidable languages |
| primary | [The Halting Problem](https://www.youtube.com/watch?v=6XZvw9W9QSc) | Neso Academy | en | 7:26 | Statement of the halting problem |
| primary | [Undecidability of the Halting Problem](https://www.youtube.com/watch?v=_eM0-KfAmhQ) | Neso Academy | en | 7:59 | Proof by contradiction that halting is undecidable |
| primary | [How to Use Rice's Theorem in 5 Minutes](https://www.youtube.com/watch?v=kr7n_3LpWhc) | Easy Theory | en | 5:26 | Applying Rice's theorem: language property + non-trivial |
| alternative | [Lec-59: Introduction to Turing Machine and its Definition in Hindi \| TOC](https://www.youtube.com/watch?v=LE_7krgRGt8) | Gate Smashers | hi | 9:02 | TM definition |
| alternative | [Turing Machine (Formal Definition)](https://www.youtube.com/watch?v=yFEdBR-rP9g) | Neso Academy | en | 9:38 | The 7-tuple; recursively enumerable languages |
| alternative | [Lec-60: Turing Machine for a^nb^n \| Design Turing Machine](https://www.youtube.com/watch?v=QuMscaeIRCo) | Gate Smashers | hi | 11:56 | Designing a TM for aⁿbⁿ |
| alternative | [Lec-63: Modifications in Turing machine](https://www.youtube.com/watch?v=gm3ootzBNDw) | Gate Smashers | hi | 9:20 | TM variants |
| alternative | [Lec-64: Recursive vs Recursive Enumerable Languages \| TOC](https://www.youtube.com/watch?v=oCBi3g0N358) | Gate Smashers | hi | 6:56 | Recursive vs RE languages |
| alternative | [Undecidable Problems: Reducibility (Part 1) \| What are Reductions?](https://www.youtube.com/watch?v=U4yGQp5aCTM) | lydia | en | 4:42 | What a reduction is and how it proves undecidability |
| deeper | [Multitape Turing Machine](https://www.youtube.com/watch?v=CLLutxGVDY4) | Neso Academy | en | 17:33 | Multitape TM and its equivalence to a one-tape TM |
| deeper | [Lec-65: Decidability & Undecidability table in toc for all languages](https://www.youtube.com/watch?v=FvqG9RQWIQc) | Gate Smashers | hi | 7:56 | Decidability table across language classes (MCQ prep) |
| deeper | [Emptiness for Turing Machines is Undecidable](https://www.youtube.com/watch?v=iN0auyB0Hv0) | Easy Theory | en | 8:59 | A worked reduction from A_TM to E_TM |
| deeper | [W8L45_Rice Theorem](https://www.youtube.com/watch?v=Trs3QhhSeUU) | NPTEL-NOC IITM | en | 34:33 | Rice's theorem statement and full proof |

Chapters for *How to Use Rice's Theorem in 5 Minutes*: 0:00 Intro, 0:54 Step 0: can we apply Rice's Theorem?, 1:30 Step 1: property of TM languages, 2:45 Step 2: the property is non-trivial, 4:25 Conclusion of proof.
Chapters for *W8L45_Rice Theorem*: 0:00 Recap, 0:57 Need for Rice Theorem, 4:15 Defining property, 10:00 Non-trivial property, 14:14 Rice Theorem, 17:10 Proof of Rice Theorem, 32:00 Summary.

**Not covered by these videos**

- **Tracing configurations step by step**: The syllabus asks for TM configurations (for example, xq₁ab). The Neso examples design machines but may not write configuration sequences. Status: uncertain. Walkthrough: **c04**.
- **Complement and decidability**: No chosen video covers why decidable languages are closed under complement, or why L and its complement both recognizable means L is decidable. Walkthrough: **c10**.
- **Undecidability and static analysis limits**: The course links Rice's theorem to what a compiler cannot know (for example, 'does this code ever run?'). The videos stay in pure TOC. Walkthrough: **c13**.
- **Reduction direction (known-hard ≤ new)**: lydia and Easy Theory are outside the trusted list and are only short supports. Learn the direction rule and the proof template from the walkthrough. Walkthrough: **c12**.

## Block 09: Runtime: activation records, parameter passing, heap, code generation, register allocation

Walkthrough: `lessons/08-runtime/walk.json`

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| primary | [storage allocation strategies in compiler design\|\|Storage Organization in compiler design](https://www.youtube.com/watch?v=IE4NWYTZA7g) | Sudhakar Atchala | en | 13:41 | Memory areas: code, static, stack, heap; Static, stack and heap allocation |
| primary | [Activation Record in Compiler Design](https://www.youtube.com/watch?v=kZJIeZAT_Xc) | Sudhakar Atchala | en | 5:12 | Fields of an activation record |
| primary | [6.3 - Parameter Passing Methods - Call by Value, Call by Reference, Copy-Restore, Call by Name - CD](https://www.youtube.com/watch?v=fj5C3aIzJGg) | Ayan Memon | hi | 12:07 | Call by value; Call by reference; Copy-restore; Call by name |
| primary | [Object code forms\|\|A simple target machine model\|\|The target machine](https://www.youtube.com/watch?v=xysHDSNnWa0) | Sudhakar Atchala | en | 14:15 | Target machine model: instruction format and addressing modes |
| primary | [A simple code generator algorithm in compiler design](https://www.youtube.com/watch?v=Zz94_c-xFvA) | Sudhakar Atchala | en | 18:04 | Simple code generator: TAC → assembly with register and address descriptors |
| alternative | [Activation Record in Compiler Design](https://www.youtube.com/watch?v=tGOByZDpF-8) | THE GATEHUB | hi | 11:46 | Activation record fields, access and control links, activation tree |
| alternative | [parameter passing techniques call by name](https://www.youtube.com/watch?v=aZY0czGum0k) | GATEBOOK VIDEO LECTURES | en | 8:41 | Call by name traced on an example |
| alternative | [Understanding the Dangling Pointers](https://www.youtube.com/watch?v=qNgV7oAHElk) | Neso Academy | en | 5:11 | Dangling pointers in C (freed or out-of-scope memory) |
| deeper | [Run Time Environment \| Compiler Design](https://www.youtube.com/watch?v=HcVVyiP0_BQ) | THE GATEHUB | hi | 21:49 | Runtime environment overview: activation records, stack allocation |
| deeper | [Issues in the design of a code generator](https://www.youtube.com/watch?v=CrdVTw4JaiQ) | Sudhakar Atchala | en | 20:11 | Instruction selection, register allocation, evaluation order |
| deeper | [Compiler Design Module 51 : Stack Machine](https://www.youtube.com/watch?v=eYk0EennUrA) | compilerai | en | 18:50 | Code generation for a stack machine |

Chapters for *6.3 - Parameter Passing Methods - Call by Value, Call by Ref*: 0:46 Call by value, 2:04 Call by reference, 3:28 Copy-restore, 6:23 Call by name.

**Not covered by these videos**

- **Liveness and the interference graph**: The best-matching Gate Smashers video (Lec-31, Liveness Analysis) has embedding disabled (oEmbed 401), so it is left out. No embeddable trusted video covers it. Walkthrough: **c11**.
- **Graph colouring, spilling and the final code**: The Monalisa CS register-allocation video has embedding disabled. Sudhakar's 'issues' video only names register allocation, so the walkthrough is the only colouring practice. Walkthrough: **c12**.
- **Recursion frames and the calling/return sequence**: The activation-record videos list the fields. Whether they trace frames piling up for a recursive call, or split caller and callee duties, is uncertain. Walkthrough: **c03**.
- **Contest 2 parameter-passing puzzles**: The Ayan Memon video explains the four methods. Contest 2 asks for the printed output under each method. Practise the traces in the walkthrough. Walkthrough: **c06**.
- **Heap and dangling references (compiler view)**: Neso explains dangling pointers in C, not heap allocation as a runtime strategy. Explicit vs garbage-collected deallocation is covered only in the walkthrough. Walkthrough: **c08**.
- **Bytecode for a stack machine**: The compilerai lecture is deeper NPTEL-style material. A beginner should first do the walkthrough's short version. Walkthrough: **c13**.

## Block 10: Optimization, P/NP, compiler testing

Walkthrough: `lessons/09-optimization/walk.json`

| Role | Video | Channel | Lang | Length | Teaches |
|---|---|---|---|---|---|
| primary | [Lec-25: What is Code Optimization \| Machine Dependent vs Machine Independent Techniques](https://www.youtube.com/watch?v=O5YlRUYFDA8) | Gate Smashers | hi | 7:24 | What optimization is; Machine-dependent vs machine-independent |
| primary | [code optimization techniques in compiler design\|\|principal sources of optimization](https://www.youtube.com/watch?v=yHZFVz6TVmI) | Sudhakar Atchala | en | 11:47 | Principal sources of optimization: CSE, copy propagation, dead code, code motion, loops |
| primary | [CD \|Directed Acyclic Graph\|Common sub expression elimination, copy propagation, constant propagation](https://www.youtube.com/watch?v=LNjyBTLWk3g) | Prof. Ravindrababu Ravula | en | 22:26 | CSE with a DAG; Copy propagation; Constant propagation |
| primary | [Lec-26: Loop Optimization in Compiler](https://www.youtube.com/watch?v=AKYuP3vpdlg) | Gate Smashers | hi | 6:55 | Loop optimizations: code motion, strength reduction, and related techniques |
| primary | [Lec-24: Peephole Optimization in Compiler \| Dead code elimination \| Strength reduction](https://www.youtube.com/watch?v=clb4tnEm8l4) | Gate Smashers | hi | 10:19 | Peephole optimization; Dead code elimination; Strength reduction |
| primary | [8. NP-Hard and NP-Complete Problems](https://www.youtube.com/watch?v=e2cF8a5aAhE) | Abdul Bari | en | 31:53 | P vs NP; non-deterministic algorithms; Satisfiability; Reduction; NP-hard vs NP-complete |
| primary | [Testing Compilers - Software Testing](https://www.youtube.com/watch?v=5j33V-HV7_w) | Udacity | en | 2:27 | Random testing of C compilers with Csmith |
| alternative | [Lec-30: Local vs Global Optimization \| Scope of Optimization](https://www.youtube.com/watch?v=rq1Xo0TUkA4) | Gate Smashers | hi | 8:56 | Local vs global scope of optimization |
| alternative | [Optimization of Basic Blocks in compiler Design](https://www.youtube.com/watch?v=OKSlupcFGjc) | Sudhakar Atchala | en | 10:06 | Optimizing a basic block with examples |
| alternative | [Peephole optimization in compiler design](https://www.youtube.com/watch?v=id4p10d17KU) | Sudhakar Atchala | en | 8:32 | Peephole optimization |
| alternative | [7.1 NP Completeness \| Complexity Theory \| TOC \| Theory Of Computation \| Automata Theory](https://www.youtube.com/watch?v=2cyryXRmN5Q) | KnowledgeGATE by Sanchit Sir | en | 21:56 | NP-completeness from the TOC side |
| deeper | [Lec-27: Question on Code Optimization in Compiler](https://www.youtube.com/watch?v=kdpLBNPg_ZE) | Gate Smashers | hi | 7:08 | Exam-style optimization question |
| deeper | [Fuzzing Programs to Find Bugs - Computerphile](https://www.youtube.com/watch?v=kaD54VXxGrI) | Computerphile | en | 19:13 | Fuzzing: random and smarter test inputs (includes compiler fuzzing context) |

Chapters for *8. NP-Hard and NP-Complete Problems*: 0:00 P, NP and non-deterministic algorithms, 14:35 Satisfiability, 23:35 Reduction, 28:05 NP-hard vs NP-complete.

**Not covered by these videos**

- **How the optimizer knows (dataflow, liveness)**: The Gate Smashers liveness video cannot be embedded. No other chosen video explains how reaching definitions or liveness justify a transformation. Walkthrough: **c06**.
- **Optimizing a whole block in the right order**: The course's long question applies folding → propagation → CSE → dead code to one block in sequence. The videos teach each technique separately. Walkthrough: **c10**.
- **NP-hard problems inside the compiler and heuristics**: Abdul Bari teaches P/NP in general. The link to register allocation (graph colouring) and instruction scheduling, and why compilers use heuristics, comes from the walkthrough. Walkthrough: **c12**.
- **Compiler testing methods (regression, differential, test suites)**: The Udacity clip shows random testing only. The syllabus's broader testing ideas, such as regression suites, differential testing and validating lexer and parser output, have no matching video. Walkthrough: **c13**.
- **Constant folding as a separate item**: Folding appears inside the propagation and peephole videos. A dedicated short fold-then-propagate drill is only in the walkthrough. Status: uncertain. Walkthrough: **c03**.
