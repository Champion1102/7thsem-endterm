Compiler Phases and Architecture  
Role of Lexical Analysis  
Formal Language Hierarchy  
Alphabet, Strings, and Languages

Core Operators (Union, Concatenation, Kleene Star)  
Extended Operators and Shorthand  
Keywords, Identifiers, Literals, Operators  
Regular Language Properties and Equivalences  
Worked Token Pattern Examples

States, Transitions, and Acceptance Conditions  
DFA Tracing for Token Recognition  
NFA Definition and Epsilon Transitions  
NFA Tracing and Acceptance  
DFA, NFA, and regex equivalence

Thompson construction ( base cases, union fragment, concatenation fragment, Kleene star fragment)  
Subset Construction (NFA → DFA)  
DFA minimization   
Manual scanner state machine layout

Longest-match rule  
Priority ordering among token rules  
Lexical error types & recovery strategies  
Single-symbol & multi-symbol lookahead  
Whitespace, Line comment, Block comment handling  
Token buffer structure, Token classification logic, Token stream output format

Lex/Flex file structure   
Action code and token return values  
Lex/Flex compilation workflow  
Manual scanner vs. generated lexer trade-offs  
Toy language lexer specification  
Lexer testing and validation

CFG definition — non-terminals, terminals, productions  
Start symbol and language of a grammar  
Leftmost & Rightmost Derivation  
Parse tree construction  
Ambiguity — multiple parse trees  
Ambiguity sources in grammar design  
Chomsky Normal Form  
Toy language grammar sketch

PDA model — states, stack alphabet, transitions  
PDA acceptance by final state & empty stack   
CFG–PDA equivalence  
Grammar for assignment statements, arithmetic expressions, Boolean expressions, control-flow statements  
Toy language grammar — full consolidation

Recursive descent — non-terminal to procedure mapping  
Token consumption and backtracking  
Direct left recursion & Indirect left recursion   
Left recursion elimination algorithm  
Left factoring  
FIRST set & FOLLOW set   
ε-production impact on FIRST and FOLLOW

LL(1) grammar conditions  
Parsing table construction from FIRST and FOLLOW  
Table conflict detection  
Operator precedence encoding in grammar  
Left associativity vs. right associativity rules  
Dangling-else: ambiguity source, resolution strategies  
Predictive parser: driver loop, error recovery

Shift, Reduce, Accept & Error Actions  
Parse stack and input buffer  
LR(0) items — dotted productions  
Closure operation  
GOTO function  
Canonical LR(0) automaton — state construction  
SLR(1) ACTION & SLR(1) GOTO table population  
SLR(1) parse trace

LR(1) items: lookahead computation  
CLR(1) table construction  
LALR(1): state merging by core  
Shift-reduce conflict: cause, detection & resolution  
Reduce-reduce conflict: cause, detection & resolution  
Precedence declarations in Yacc/Bison  
Yacc/Bison grammar file structure  
PLY parser specification  
Parser generator integration workflow

Parse tree vs. ASTL: structural differences  
Concrete syntax noise: delimiters and chain productions

Static vs. dynamic type systems  
Type expressions and type constructors  
Type equivalence: structural vs. nominal  
Type widening and coercion rules  
Typing rules for arithmetic expressions, Boolean expressions, assignments

TAC instruction format  
TAC operand types: names, constants, temporaries  
Arithmetic and copy, Relational and logical TAC instructions  
Temporary generation and naming  
TAC generation for expressions  
Basic block leader identification rules  
Basic block construction from TAC  
IR for if-then, if-then-else, while loop, for loop, do-while loop  
Break and continue target labels

TM components: tape, head, state register  
Transition function: read, write, move  
TM configurations  
Computation steps: halting vs. looping  
Acceptance and rejection conditions  
TM variants: multi-tape, nondeterministic TM  
Church–Turing thesis  
Recognizable vs. decidable languages  
Complement and decidability

Halting problem: problem statement   
Reduction: definition and mechanism  
Reduction-based undecidability proofs  
Rice's theorem: statement   
Undecidability and static analysis limits  
Undecidability and optimization limits

Memory layout — text, data, heap, stack segments  
Stack frame structure — return address, saved registers, locals  
Heap organization and dynamic allocation  
Static memory and global variable placement  
Instruction format — opcode and operand fields  
Addressing modes — immediate, register, memory  
Calling convention — argument passing  
Calling convention — caller-saved vs. callee-saved registers  
IR-to-assembly mapping — arithmetic ops  
IR-to-assembly mapping — branch and jump

Live range analysis  
Interference graph construction  
Graph coloring — k-colorability and register assignment  
Spill candidate selection  
Bytecode virtual machine model  
Bytecode instruction set design  
IR-to-bytecode mapping

Peephole window and pattern matching  
Redundant instruction elimination  
Strength reduction via peephole  
Dead code — unreachable code elimination  
Dead code — useless assignment elimination  
Constant folding — compile-time expression evaluation  
Constant propagation — value substitution across statements  
Interaction between folding and propagation

P class & NP class  
NP-hardness and optimization intractability  
Heuristics as practical substitutes  
Fundamental limits of compiler optimization  
Phase ordering and pipeline integration  
Compiler testing strategy — per-phase unit tests  
Regression testing and fuzzing basics

