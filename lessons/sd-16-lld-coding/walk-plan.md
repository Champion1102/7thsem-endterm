# SD block 16 · LLD coding round: walkthrough plan

Written before the JSON (block-brief Phase A; `research/system-design/walk-brief.md`).
Content checklist: `sources/system-design/guide/p4_coding.html` C.1–C.9. Problem
statements, sample inputs and outputs: `sources/system-design/portal/demo-contest-coding-sections.md`.
Practice list and portal hashes: `sources/system-design/portal/coding-list.md`.

## 1. What the exam asks

- **Section 2 of the demo contest** (assignment 9tveazmnr4r1), 3 problems, 30 marks in total:
  - Valid Rectangle (easy, class invariant): `Rectangle(int length, int width)`, throw
    `IllegalArgumentException("Invalid dimensions")` when either is ≤ 0; `int area()`.
    Samples `5 10 → 50`, `4 -1 → Invalid dimensions`.
  - Student Result System (easy, SRP): split a class that stores, calculates and prints into
    `Student`, `ResultCalculator`, `ResultPrinter`, `StudentResult`. Sample
    `Rahul / 80 75 85 → Name: Rahul / Total: 240 / Percentage: 80.00`.
  - Discount Processing System (medium, Strategy + Factory): `DiscountStrategy.applyDiscount(int)`,
    three strategies, `DiscountProcessor`, `DiscountFactory.getStrategy(type)`, exact message
    `Invalid discount type`, rounding `Math.round(amount * 0.90)` (Python `int(amount * 0.90 + 0.5)`).
    Sample `1000 PERCENTAGE → 900`, `500 FLAT → 400`, `750 NONE → 750`, `800 CASH → Invalid discount type`.
- The mid-sem coding paper (lp8pgp5vn4i5) had Valid Rectangle, Student Result and
  **Payment Processing System & Gateway** (Factory + Singleton + Strategy), which the learner did
  not solve. The re-exam (wuut1fjna8ht) had Discount, Meta Social Media (LSP) and Traffic Light.
- The guide's warning (C intro): "The logic is always easy; marks are lost on names, exception
  messages, rounding and output format." The final paper will reuse these shapes with new names.

## 2. The beginner's starting point

- Knows from blocks 01, 03, 04: classes, interfaces, constructors, exceptions, SOLID, Strategy,
  Factory, Singleton. These are "prior" terms: reminded in plain words at first use, in the
  glossary, exempt from the Name-it rule.
- Does not know: how a portal checker grades (character-by-character output), how to read the
  driver, Java's `Math.round` vs Python's `round`, integer division in Java, `%.2f`,
  what "coordinate only" means in code, how to turn statement phrases into classes.

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | How the round is marked; the 6-step routine (driver code, exact output) | — |
| c02 | Reading the driver code (names, signatures, the exception it catches) | c01 |
| c03 | Java and Python syntax for OOP (and the compile errors that cost full marks) | c02 |
| c04 | Discount 1: the strategy family and the context class | c03, Strategy (block 04) |
| c05 | Discount 2: the factory, the run, and the factory-returning-null trap | c04 |
| c06 | Rounding: `Math.round`, cast, `round()`, `int(x + 0.5)` | c05 |
| c07 | Student Result 1: the SRP split into four classes | SRP (block 03) |
| c08 | Student Result 2: the code, `/ 3.0` and `%.2f` | c07 |
| c09 | Valid Rectangle: the invariant | c03 |
| c10 | Same skeleton, new names: Payment Gateway (Factory + Singleton + Strategy) | c05 |
| c11 | Statement words → code; the LSP refactor (Meta) | c04–c10 |
| c12 | Recap, practice order, exam card | all |

## 4. Per concept: core idea, analogy, build, traps, check

- **c01** Core: the checker compares your printed text with the expected text, character by
  character. Analogy considered: a vending machine that only takes the exact coin; a
  railway ticket name that must match your ID; a form with boxes. Picked: **the ID check at the
  airport** (one letter different and you are not boarding). Build: the sample run of
  Discount with one line wrong (`Invalid Discount Type`) turning red; then the 6 steps appear.
  Name: driver code, exact output. Trap: `80.0` vs `80.00`. Check: which output line fails.
- **c02** Core: the driver is the answer key for names. Build: the Discount `main`, line by line:
  each call becomes a requirement (class name, static method, argument type, return type),
  and the `catch` tells you which exception to throw and that its message is printed.
  Trap: throwing the wrong exception type (`Exception`, `RuntimeException`) escapes the
  `catch`; Python's driver catches `ValueError`. Check: a new driver line → which method
  signature you must write.
- **c03** Core: the same OOP shapes in two languages. Build: interface ↔ class with
  `NotImplementedError`; `implements` + `public` ↔ subclass; constructor `this` ↔ `self`;
  `static` ↔ `@staticmethod`; `throw` ↔ `raise`; `equals` ↔ `==`. Watch-out: missing
  `public` on an interface method ("weaker access privileges"); two `public` classes; no
  `(int)` around `Math.round` ("possible lossy conversion"); comparing strings with `==`.
  Check: which line does not compile.
- **c04** Core: one interface, one class per rule; a holder that keeps one and calls it.
  Analogy: payment at a shop counter (the cashier does not care if it is card or cash).
  Build: interface, three strategies with their one-line formulas, `DiscountProcessor`
  with the private field, setter and delegating method. Name: context class (and Strategy,
  reminded). Check: "which class is missing" (a solution without `DiscountProcessor`).
- **c05** Core: a factory turns the type word into an object, and its default branch throws.
  Build: the switch; then the 4 sample lines traced through factory → processor → output.
  Watch-out: a factory that returns `null` → `NullPointerException` in `calculateFinalAmount`,
  not caught, the program crashes and `Invalid discount type` never prints. Check: what
  happens on `DISCOUNT 800 CASH` with a null-returning factory.
- **c06** Core: 10% off can land on .5; each rounding rule treats .5 differently.
  Build (table): 1005 → 904.5 → Java `Math.round` 905, `(int)` cast 904, Python `round()` 904
  (banker's), `int(x + 0.5)` 905. Name: truncation, banker's rounding. Trap: the sample
  1000 → 900 hides the bug; hidden tests catch it. Check: Python expression that matches Java.
- **c07** Core: one class, one reason to change. Build: the given god class with lines tinted
  store / calculate / print, then four boxes, each with its methods, arrows from the
  coordinator. Name: coordinator, reason to change. Check: which line in a
  `generateResult` breaks SRP.
- **c08** Build: calculator code (`/ 3.0`), printer code (`Math.round(p * 100.0) / 100.0`,
  `String.format("%.2f", p)`), coordinator code; run Rahul → 3 lines. Name: integer division,
  format specifier. Watch-out: 241 marks: `/ 3` → 80.00, `/ 3.0` → 80.33; `println(80.0)` prints
  `80.0`. Check: what `total / 3` prints for 241 with `%.2f`.
- **c09** Core: the object must never exist in a bad state. Analogy: a bank that refuses to
  open an account with a negative opening balance. Build: fields, the check before assigning,
  `area()`; runs `5 10`, `4 -1`, `0 7`. Name: invariant. Watch-out: `< 0` lets `0 7` through
  and prints `0`; Python must `raise ValueError`. Check: output of `0 7` with `< 0`.
- **c10** Build: `PaymentMethod` returning a String, three classes, `PaymentFactory` with
  `Invalid payment method`, `PaymentGateway` with a private constructor and `getInstance()`.
  Check: what prints for `PAY 200 UPI`.
- **c11** Build (table): the confusion list, phrase → code. Build: the Meta LSP split.
  Check: which phrase means "a private field of the interface type + setter".
- **c12** Recap (3 screens: the routine, the three demo shapes, the traps) and the exam card
  with the practice order (1–5) and the finish-screen links.

## 5. Try-it widgets

None. The engine's widgets (tokenizer, regex, DFA, grammar) do not fit code-writing. The
sample runs are animated instead (input lines traced to output lines). Engine wish: a
"run this snippet" widget.

## 6. How the block ends

Faded worked example: Discount is fully worked (c04–c06); Payment (c10) is the same skeleton
with the learner predicting the output; the recap's exam card gives the routine to apply
from a blank page, and the finish screen links the portal problems in exam order.

## 7. Phase D: cold self-review (fixes)

See the list at the end of this file, added after the review.

### Fixes after the cold read

- Concept 03's title said "OOP" before the abbreviation was spelled out: renamed "Java and Python syntax for classes".
- c11's title used "LSP" before its Name-it scene spelled it out: renamed "the Meta refactor"; LSP is named (with its full form) in c11-name.
- DIP and ISP appeared in c11-exam without full forms; UPI appeared without one in c10: all spelled out.
- c01-build2 and c02-build2 were over the word budget; trimmed without losing a step.
- Long code lines (`printf("Percentage: …")`, `throw new IllegalArgumentException("Invalid payment method")`, the singleton's `if (instance == null) …`) ran off the stage; split across lines so every listing still compiles (brace and parenthesis balance is checked by the verifier).
- The Python Rectangle constructor drawn on c09-build2 is now executed by the verifier with python3, so the code on screen is the code that was tested.
- Portal links: the coordinator's update (no per-question links; prefer non-live assignments) applied: each label names the assignment and question number (checked against coding-list.md order), and "login needed" appears once.
