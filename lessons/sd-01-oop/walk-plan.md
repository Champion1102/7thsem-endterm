# System Design block 01 (LLD 1 · OOP) walkthrough v2: plan

Written before any JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/system-design/walk-brief.md`. Binding rules: `research/walkthrough-v2/spec.md`.
Content checklist: `sources/system-design/guide/p1_oop.html` (1.1–1.7) and Practice Bank
patterns A.1–A.9 (`pr_mcq_lld.html`). Every Java output shown is recomputed by a small
dispatch model in `verify_walk.mjs`.

## 1. What the exam asks

- **MCQs (40 marks, 20 × 2):** the guide says about 6–8 of the 20 are OOP or Java output.
  The demo end-sem (`portal/demo-contest-section1-quiz.md`) opens with three:
  - Q1 shared Coach object → `attacking` (reference copy);
  - Q2 checkout talks only to a `PaymentProcessor` interface → hides implementation (abstraction);
  - Q3 `Payment p = new CreditCard(); p.process();` → method chosen by object type at run time.
- **Mid-sem** (`portal/mid-sem-quiz.md`): Q1 (`==` vs `equals`, missed), Q4, Q6 (overriding →
  runtime polymorphism, missed), Q9 (int field default 0, missed: picked "undefined"), Q11
  (encapsulation, missed: picked the abstract-class definition), Q14 (inherited method satisfies an
  interface → `abstract`), Q15, Q19 (6 marks: `a.wagTail()` → compile error, missed), Q20 (6 marks:
  Dog / Dog-Arg / Dog-Arg).
- **Mid-sem re-exam** (`portal/quiz-mid-sem-reexam.md`, no key; guide answers): Q1, Q5, Q8
  (`"Ja" + "va"` pool), Q9, Q12 (local `int x` → compile error), Q15 (protected not allowed in an
  interface), Q17 (static `who()` → A), Q19 (`Derived init x=0`), Q20 (`Object o = "hello"`).
- **SDSE Contest 1** (keyed): Q1 (greet/name dispatch), Q5 (implicit `super()` fails), Q6 (private
  Weapon via getter), Q9 (`static final`), Q10 (string pool), Q11 (protected), Q12–Q15.
- **Milestone** Q5, Q7, Q9, Q10 (Engine is a Car → weak inheritance); **quiz contest** Q2 (`speak(3)`);
  the OOP, encapsulation/polymorphism, inheritance and abstraction revision quizzes; lecture-0 quiz
  (byte overflow, JDK/JRE/JVM, boolean default).
- **Coding round (30 marks)** needs constructors, private fields, interfaces and composition
  (block 16 builds on this).

## 2. The beginner's starting point

4th-year engineering students: they have written Java or Python code, know variables, `if`,
loops and functions, and have seen `class` keywords. They have never been asked *why* Java
prints what it prints. Weak spots, from the learner's own mid-sem misses: reference vs object
type (Q19), overriding = runtime (Q6), defaults (Q9 "undefined" is JavaScript thinking),
`==` on strings (Q1), encapsulation vs abstraction (Q11).

Prior terms (known, exempt from the Name-it rule): variable, code, compile error, run time,
parent / child (plain English).

## 3. Concepts in teaching order

| # | Concept | Prerequisite | Check (real question) |
|---|---|---|---|
| c01 | Classes, objects and references | none | Demo Q1 (shared Coach) |
| c02 | Default values and Java basics | c01 | Mid-sem Q9 |
| c03 | `==` vs `equals()` and the String pool | c01 references | Re-exam Q8 |
| c04 | Inheritance and constructors | c01 | Contest 1 Q5 |
| c05 | Encapsulation and access modifiers | c04 (subclass) | Contest 1 Q11 |
| c06 | Abstraction | c05 | Demo Q2 |
| c07 | Reference type vs object type (the two golden rules) | c04 overriding | Mid-sem Q19 |
| c08 | Overloading vs overriding | c07 | Mid-sem Q6 |
| c09 | Fields, static and private: not polymorphic | c07, c05 static | Re-exam Q17 |
| c10 | Object creation order | c04, c07 | Re-exam Q19 |
| c11 | Abstract class vs interface | c06 | Re-exam Q15 |
| c12 | Composition vs inheritance | c04 | Milestone Q10 |
| c13 | Recap and exam card | all | — |

Inheritance comes before encapsulation so that `protected` ("class + subclasses") and the
access table can use the word subclass. Strings come right after references because `==`
is a reference comparison.

## 4. Per concept

**c01 Classes, objects, references.** Core: a class is a design written once; `new` builds a
separate object each time; a variable holds an arrow (reference), and `=` copies the arrow.
Analogies considered: blueprint/house, cookie cutter/cookie (guide), form template. Pick the
cookie cutter (bite one cookie, the other stays whole). Build: `Car a`, `Car b` two boxes, paint
#1 red; then `Car c = a` draws a second arrow to #1 and `c.color = "green"` shows through `a`.
Traps: two names ≠ two objects (Contest 1 Q14 is the opposite case: two `new` = two objects).
Check: Demo Q1.

**c02 Defaults and Java basics.** Core: fields get defaults (0, 0.0, false, '\u0000', null);
local variables get none, so reading one is a compile error. Platform: javac → bytecode (same on
every OS) → a JVM per OS; JRE = JVM + libraries, JDK = JRE + tools; byte 127 + 1 wraps to −128.
Build: defaults table cell by cell; `int x; print(x)` → compile error; bytecode pipeline.
Trap: "undefined" (the learner's Mid-sem Q9 pick) is JavaScript. Check: Mid-sem Q9.

**c03 `==` vs `equals()`.** Core: `==` asks "same object?", `equals()` asks "same letters?".
Literals live once in the String pool; `new String` always builds a new object; literal + literal
is joined by the compiler, variable + literal at run time. Analogy (guide): two people pointing at
one notice vs two photocopies. Build: Mid-sem Q1 arrows, then H/i version of the re-exam pattern.
Trap: Mid-sem Q1 "true, true". Check: re-exam Q8.

**c04 Inheritance and constructors.** Core: `extends` copies the parent's members into the child
(is-a); one parent class only; the child may override; parent constructor runs first; Java inserts
`super()` if you don't. Build: Animal→Dog members flowing down, Cat not overriding, P then C trace,
`super(name)`. Trap: implicit `super()` with no no-arg parent constructor. Check: Contest 1 Q5.

**c05 Encapsulation and access modifiers.** Core: private data + checked public methods keep an
invariant true. Analogy: the ATM (automated teller machine). Build: three attempts on a
BankAccount; access table cell by cell; one shared `static final MAX`. Trap: plain getter + setter
for every field recreates public fields. Check: Contest 1 Q11 (protected).

**c06 Abstraction.** Core: show what, hide how; Java does it with interfaces and abstract
classes. Analogy: car pedals (guide); also the Like button (Contest 1 Q15). Build: Checkout →
PaymentProcessor → UPI/Card hidden behind. Trap: Mid-sem Q11 (encapsulation vs abstraction).
Check: Demo Q2.

**c07 The two golden rules.** Core: compile time checks the reference type (left); run time runs
the object type's override (right). Analogy: remote label vs the TV (A.1). Build: Step 1 / Step 2
panel for `a.sound()`, then `a.wagTail()` stopping at Step 1, then greet() calling name() (Contest
1 Q1). Trap: Demo Q3 option A "selected using the reference type". Check: Mid-sem Q19.

**c08 Overloading vs overriding.** Core: same name + different parameters, chosen by the compiler;
vs same signature in a child, chosen by the object. Build: `print(10)` → `int: 10`, then Mid-sem Q20
traced call by call. Name it on a comparison table. Trap: Mid-sem Q20 option B. Check: Mid-sem Q6.

**c09 Not polymorphic.** Core: fields and static methods stop at Step 1 (reference type); private
methods are not overridden. Build: `o.n` → P, `x.hi()` → A, `Object o = "hello"` + cast. Trap:
re-exam Q20 option D (ClassCastException). Check: re-exam Q17.

**c10 Creation order.** Core: memory zeroed → parent constructor → child field initialisers →
rest of child constructor; an overridden method called from the parent constructor sees 0.
Build: four-step trace with x changing 0 → 10. Trap: option B `x=10`. Check: re-exam Q19.

**c11 Abstract class vs interface.** Analogy: half-built house vs job contract (guide). Build:
Shape with abstract area() and concrete printDetails(); interface rules; Mid-sem Q14 trace
(`abstract`). Name it on the comparison table. Trap: Mid-sem Q15 option B. Check: re-exam Q15.

**c12 Composition vs inheritance.** Core: say it as a sentence; "has-a" → field, swappable at run
time. Build: sentence test, engine swap. Trap: Contest 1 Q6 (private Weapon read through the
getter is legal, prints Pistol). Check: Milestone Q10.

## 5. Try-it widgets

None. The engine's widgets (tokenizer, regex, dfa, grammar) are for compilers; a Java-output
stepper would be the right widget (reported to the lead). The Step 1 / Step 2 panels play that
role as animation.

## 6. How the block ends

c07 → c08 → c09 → c10 build the full output method: worked (Q20 traced), with a blank (the
Check answers), then the learner alone (the quiz bank). The recap restates the two-step method
and the exam card lists what the paper asks, with the Practice Bank patterns A.1–A.9.

## 7. Phase D: cold self-review (fixes made)

Re-read `walk.json` alone, as a beginner:

- c01 painted the cars "color: none" without saying what Java really stores; c02-build1 now
  closes the loop ("our unpainted car's colour was really `null`").
- c05 named encapsulation (with "private data", "no public setter") before the access
  modifiers were named; the name scenes now come in the order access modifiers → encapsulation
  → static/final, and the stage box says "hidden data".
- c07-name: the table-like boxes showed "reference type" before it was named; they now appear
  on the reveal that names them. Same for c02-name2 (JVM/JRE/JDK), c03-name (string pool),
  c04-name1 (superclass/subclass labels), c10-name (initialisers) and c12-name (composition).
- c09-name said final methods do not "take part in step 2", which reads as if they were never
  dispatched; reworded to "only instance methods a child can override choose their version".
- c06-exam said "`like()` method hiding", which collides with the term method hiding (c09);
  reworded.
- Checked that `==` inside backticks and inside `[[…]]` is literal in `web/lib/walk/markup.ts`
  (code is parsed first; marks inside marks are off), so string-comparison text renders right.
- Long Java lines in c07-check and c09-check overflowed the stage; the code is split across
  lines, and c07-check uses `print` with an on-stage note "print = System.out.println".
- The overloading/overriding table only fitted at 22 px; cells shortened so it fits at ≥ 24 px.
