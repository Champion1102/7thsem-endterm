# System Design block 04 (LLD 3 · Design patterns): walkthrough v2 plan

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/system-design/walk-brief.md`. Content checklist: Guide p3 3.1–3.8 + look-alike
table, Practice Bank A.18–A.20 + the "underline the verb" box, Coding Guide C.2. Every
number and program output is recomputed in `verify_walk.mjs`.

## 1. What the exam asks

- **MCQs (2–4 marks each), 4–5 per paper** (Guide LLD 3 "Exam weight").
  - Demo (`portal/demo-contest-section1-quiz.md`): Q10 Singleton intent, Q11 ImageReader/loadImage → Adapter, Q12 groups of groups → common component interface (Composite).
  - Mid-sem (`portal/mid-sem-quiz.md`): Q8 Singleton (right), **Q10 Adapter (missed: picked "create objects")**, **Q12 Strategy (missed: picked Singleton)**, **Q13 Factory (missed: picked "additional behaviour dynamically attached" = Decorator)**.
  - Re-exam (`portal/quiz-mid-sem-reexam.md`, no key): Q3 Adapter, Q10 Factory (method definition), Q11 Singleton Logger, Q14 Mp3Adapter.
  - Portal revisions (no key): Singleton-Factory Q1–Q5 (private ctor, Factory Method intent, toUpperCase factory output, depend on abstract product, Dialog output), Composite-Adapter Q1–Q5.
- **Coding (30-mark section):** demo Discount Processing System = Strategy + Factory (`portal/demo-contest-coding-sections.md`): sample 900 / 400 / 750 / Invalid discount type. Mid-sem coding Payment Gateway = Factory + Singleton + Strategy.
- Decorator, Observer and Template Method have no past question (only distractors) → new checks, marked "new example".

## 2. The beginner's starting point

Knows (blocks 01, 03): class, object, interface, abstract class, inheritance (is-a), composition (has-a), polymorphism, `static`, `==` on references, SOLID and OCP. These are PRIOR terms (glossary, exempt from Name-it). Does not know: any pattern name, families, threads. Weak spots: telling look-alikes apart from one sentence (the three mid-sem misses), Java printing (90.0, 15.0, 30.0C), exact factory messages.

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | What a design pattern is; three families | block 01 |
| c02 | Singleton | c01, static |
| c03 | Factory (simple factory) | c01, interfaces |
| c04 | Factory Method | c03, abstract class |
| c05 | Composite | interfaces |
| c06 | Adapter | interfaces, composition |
| c07 | Decorator | c06 (wrapping) |
| c08 | Observer | interfaces, lists |
| c09 | Strategy | composition, OCP |
| c10 | Template Method | abstract class, inheritance |
| c11 | Which pattern? the verb rule + look-alike pairs | all eight |
| c12 | Strategy + Factory in the coding round | c03, c09 |
| c13 | Recap and exam card | all |

The verb table sits in c11, not c01, because the lint forbids a pattern name before its Name-it scene.

## 4. Per concept: core idea, analogy, build, traps, check

- **c01** Named reusable solution; analogy recipe (alternatives: chess openings, cricket field settings). Build: three problem columns (made / joined / talk) filled with plain-word problems, then renamed creational / structural / behavioural; 2 + 3 + 3 = 8.
- **c02 Singleton.** Two `new Config()` drift apart (dark vs light). Analogy: one principal (guide: one President). Build: recipe line by line (private ctor → static field → getInstance), two callers arrow to one object (a == b true, "Config created" once), the thread race and its fixes. Watch-out: portal revision Q1 (private, not default/protected). Check: Demo Q10.
- **c03 Factory.** new + if-else copied into screens. Analogy: pizza counter. Build: ShapeFactory code; call flow with the type chip flying Main → factory, factory → Circle "new", Shape flying back, "Drawing a Circle". Watch-out: portal revision Q3 (toUpperCase → Push; default null crashes). Check: Mid-sem Q13 (the learner's miss D explained).
- **c04 Factory Method.** Logistics/Truck/Ship (instructor). Build: abstract parent with blank; two-family diagram; trace RoadLogistics → Truck; OCP. Watch-out: re-exam Q10 option is just "Factory". Check: portal revision Q5 (Dialog: HTML click, HTML render).
- **c05 Composite.** Instructor's folder tree; build interface/File/Folder; getSize ripple 120 + 200 = 320, + 5 = 325 KB. Watch-out: Demo Q12 near-miss "inheritance for every shape type". Check: Composite-Adapter revision Q4 (Team/Developer). (Demo Q12 itself contains "observers", so it is used after Observer, in c11's watch-out.)
- **c06 Adapter.** ImageReader vs loadImage; analogy travel plug (the word "adapter" avoided before naming: "converter"). Build: instructor's USB-C code; call flow with the call chip renamed in the middle. Watch-out: revision Q5/Q3 (SMSAdapter forwards to sendSMS; holds the adaptee, not children). Check: Mid-sem Q10.
- **c07 Decorator.** Subclass explosion 2 × 2 × 2 = 8; analogy milk in coffee; build CoffeeDecorator (is-a + has-a); call flow 50 → 70 → 90.0. Watch-out: Mid-sem Q13 option D is the Decorator intent (wrap vs create). Check: new, Milk(Sugar(50)) = 80.0.
- **c08 Observer.** Station calling displays by name; analogy subscribe + bell; build list/register/remove/loop; call flow with a `stack` element as the list (push Phone, TV), trace, outputs Phone: 24.5C, TV: 24.5C. Watch-out: Mid-sem Q12 option D (no list, no notify loop). Check: new, remove phone → TV: 30.0C.
- **c09 Strategy.** checkout if-else; analogy maps route; build interface + cart field; call flow with strategy chips **flying into the cart's slot** and being swapped (49.99 Credit Card, 15.0 PayPal). Watch-out: one field ≠ Singleton, receives ≠ Factory (Mid-sem Q12 A/B). Check: Mid-sem Q12.
- **c10 Template Method.** Tea/Coffee duplication; analogy a printed form with blanks; build final makeBeverage + abstract steps; call flow tracing parent → child → parent → child with output lines. Watch-out: child running the recipe itself / overriding the final method. Check: new, Coffee output order.
- **c11 Which pattern?** Why: the three mid-sem misses. Builds: verb table (table stage, two rows per reveal), Strategy vs Template (instructor's Sorter both ways), Adapter vs Decorator (read→loadImage vs cost→cost), Factory/Singleton/Strategy code shapes. Name: look-alike table. Watch-out: Demo Q12 "observers for movement events". Check: Re-exam Q14.
- **c12 Coding.** Interface + 3 classes, factory with throwing default, processor + try/catch, sample traced in a table cell by cell. Watch-out: `(int) Math.round`, exact message, exact-case switch, null default. Check: new input 999 PERCENTAGE / 50 FLAT / 300 flat → 899, -50, Invalid discount type.
- **c13** Recap ×2 (the last names A.18–A.20 and the finish-screen links), exam card.

## 5. Try-it widgets

None: the engine's widgets (tokenizer, regex, dfa, grammar) do not fit object design. Animated call flows (fly, trace, push, set) carry the "machine" part instead.

## 6. How the block ends

c11 gives the method (verb → code shape → cross out the look-alike) and practises it on real questions; c12 is the faded worked example for the coding round (built, traced, then a new input for the learner); c13 the exam card and the links (3 PDFs + 6 portal problems, with assignment and question number).

## Phase D: cold self-review (fixes made)

Re-read `walk.json` as a beginner:

1. The verb table was planned for c01, but it named all eight patterns before they were taught; moved to c11.
2. Demo Q12 (Composite) has an "observers" option, which a beginner meets before Observer is taught; c05's check became the Team/Developer question and Demo Q12 moved to c05's watch-out (near-miss only) and c11.
3. The Adapter picture said "travel plug adapter" before the term was named; it now says "converter".
4. The Observer and Strategy name scenes showed "subject", "Observer" and "context" on stage before the bold term; those boxes now appear with the naming reveal.
5. c03's call flow said "factory method" before either term was taught; now "ShapeFactory".
6. The Template Method output was a stack of shortened chips ("Boiling"); replaced by the full output lines so the stage matches the real program text.
7. Layout fixes found by the simulator: Adapter call chip leaving the right edge, two trap chips overlapping in c06-watch, the swapped-out strategy landing on the output line, code fingerprints off the stage in c11, the coding trace table too dense (cells shortened to fit at ≥ 24 px).
8. Exam lines that were too thin (Composite, Observer, Template) now also give the code fingerprint to look for.
9. Portal links follow the coordinator's rule: name the assignment and question number, never link the live demo contest (9tveazmnr4r1).
