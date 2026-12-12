# SD block 03 (LLD 2 · SOLID) walkthrough v2: plan

Written before the JSON, per `research/walkthrough-v2/block-brief.md` (Phase A) and
`research/system-design/walk-brief.md`. Content checklist: guide `p3_solid_patterns.html`
("LLD 2 · SOLID": the smell/fix table and the "Traps between the five" box) and Practice Bank
A.14–A.17. Instructor examples: `SESD Course Content/Java_SOLID_Principles_Student_Notes.pdf`.
Every number and every check answer is recomputed in `verify_walk.mjs`.

## 1. What the exam asks

- **Demo contest Section 1** (`sources/system-design/portal/demo-contest-section1-quiz.md`):
  Q7 DIP definition (key B, "both depend on abstractions"), Q8 SRP OrderService (key A,
  "single, cohesive reason to change"), Q9 airline PaymentGateway (key C). 2 marks each.
- **Mid-sem** (`mid-sem-quiz.md`): Q5 OCP definition (2), Q16 Penguin LSP (4, **missed**: the
  learner chose D, ISP), Q17 NotificationService OCP (4), Q18 OrderService/MySQL DIP (6).
- **Re-exam** (`quiz-mid-sem-reexam.md`, no key): Q2 fee() OCP, Q4 DIP definition, Q16
  ReadOnlyList LSP, Q18 AlertService DIP. Answers from the guide (A.15–A.17).
- **Revision quizzes** (no key): SRP/OCP Q1–Q5 (Shape if/else, PaymentProcessor, SRP ≠ one
  method, Chef benefit, AreaCalculator follows OCP); LSP/ISP/DIP Q1–Q5 (new MySQLDatabase,
  Penguin cleanest fix = Flyable, ISP = SRP for interfaces, DIP supports OCP, Robot empty
  methods still ISP). SDSE quiz contest Q3–Q5 (keyed).
- **Coding round** (Demo Section 2, also mid-sem coding): Student Result System, an SRP split
  into Student, ResultCalculator, ResultPrinter, StudentResult (coordinator); exact output
  `Name / Total / Percentage` with 2 decimals; `/ 3.0`.

## 2. The beginner's starting point

- Knows from block 01: class, object, interface, abstract class, inheritance (`extends`),
  overriding, polymorphism, composition. These are "prior" glossary terms, exempt from Name-it.
- Does not know: why design rules exist, any SOLID letter, smells, injection, how to tell LSP
  from ISP, the difference between OCP and DIP.
- Expected weak spots: SRP read as "one method"; Penguin → ISP (the real mid-sem miss);
  "closed" read as "never edit"; DIP confused with dependency injection; integer division in
  the coding round.

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | Code that hurts to change (SOLID, code smell, refactor) | block 01 |
| c02 | S · SRP (Invoice) | c01 |
| c03 | SRP in the coding round: Student Result (coordinator) | c02 |
| c04 | O · OCP (DiscountCalculator → Discount interface) | c01, interfaces |
| c05 | I · ISP (Worker/Robot) | interfaces |
| c06 | L · LSP (Bird/Penguin, Square) | inheritance, c05 (its check's options name ISP) |
| c07 | The Penguin fix: LSP problem, ISP-style cure; LSP vs ISP table | c05, c06 |
| c08 | D · DIP (OrderService/EmailService; injection) | c04 |
| c09 | DIP and OCP together (Demo Q9 airline; re-exam Q18) | c04, c08 |
| c10 | Smell → principle table; teacher's five situations | all |
| c11 | Recap + exam card | all |

**Order note:** ISP is taught before LSP on purpose. The LSP check is the real Mid-sem Q16,
whose options name ISP; the "no term before its Name-it" rule needs ISP named first, and the
LSP-vs-ISP confusion is easier to explain once both are known.

## 4. Per concept

- **c01.** Core: some code works today but hurts to change. Analogy: one person who cooks,
  bills and cleans (vs chef/cashier) — chosen over "Swiss-army knife" because the guide uses it
  and it maps to "who asks for the change". Build: the five warning-sign snippets appear with
  trap labels (one per future letter). Name: code smell, SOLID, refactor. No check (not an MCQ
  concept by itself).
- **c02 SRP.** Core: one reason to change. Build: Invoice with three methods; three requesters
  with arrows; then the split, each method copying into its new class; usage prints
  `Invoice total: 1180.0`. Trap (Demo Q8): splitting to equalise methods. Check: Demo Q8.
- **c03 Student Result.** Build: four boxes appear with methods; the call flow runs
  generateResult → calculator (240, 80.0) → printer (three output lines traced). Name:
  coordinator. Trap: 241/3 = 80 vs 241/3.0 = 80.33; maths inside the coordinator. Check: new
  input Asha 90 85 82 → 257, 85.67 (distractors 85.00 int division, 85.66 truncation, missing
  Name line).
- **c04 OCP.** Analogy: power strip (vs app store). Build: the if-else grows a festival
  branch (trap); interface + Regular/Premium classes; Checkout calls d.apply; Festival added,
  "edited: 0", outputs 800.0/700.0. Trap: Mid-sem Q5 B ("never edited"), Q17 C (one method per
  type). Check: Mid-sem Q17.
- **c05 ISP.** Analogy: TV remote with 80 buttons. Build: Worker → Robot with empty eat()/sleep()
  (trap); split into Workable/Eatable/Sleepable with implements arrows. Trap: "empty, no
  exception, no problem". Check: LSP-ISP-DIP Q5.
- **c06 LSP.** Analogy: toy duck needing batteries. Build: release(Bird) receives Bird,
  Sparrow (Flying) and Penguin (exception, marked); Square: 5×4 expected 20, gets 16. Trap:
  Mid-sem Q16 option D. Check: Mid-sem Q16.
- **c07 Penguin fix.** Build: fly() copies out of Bird into Flyable; Sparrow implements it,
  Penguin swims; release(Flyable) rejects Penguin at compile time; then the LSP-vs-ISP table
  filled cell by cell. Name: role interface ("ISP is SRP applied to interfaces"). Trap:
  re-exam Q16 ReadOnlyList; Meta coding (WhatsApp live stream). Check: LSP-ISP-DIP Q2.
- **c08 DIP.** Analogy: lamp and wall socket. Build: OrderService → `new` → EmailService (arrow
  down), SmsService cannot plug in; MessageService appears in the middle and the arrows point
  up; constructor receives the sender; output "Order placed / SMS: Your order is confirmed".
  Name: DIP, high-level / low-level module, tight coupling; then dependency injection,
  constructor injection. Trap: Demo Q7 option A (the reversed rule), Mid-sem Q18 D (singleton).
  Check: Mid-sem Q18.
- **c09 DIP + OCP.** Build: FlightBookingService → PaymentGateway ← Stripe, Razorpay, then
  PayPal with "edited: 0 lines". Trap: re-exam Q18 (SRP vs DIP). Check: Demo Q9.
- **c10 Smell table.** Table stage built row by row (smell, fix); then the teacher's five
  situations table filled S, O, L, I, D. Name: the 3-step spotting method. Trap: re-exam Q2's
  SRP option. Check: re-exam Q2.

No "try it" widget: none of the engine's widgets (tokenizer, regex, dfa, grammar) fit SOLID.

## 5. How the block ends

c10 gives the full spotting method on the teacher's five situations, then the learner answers
a real unkeyed re-exam question alone. c11 recaps the five rules and the traps; the exam card
names A.14–A.17, the PDFs and the portal coding problems on the finish screen (`links`).

## 6. Verification (verify_walk.mjs)

Schema via the real zod parser; layout simulated reveal by reveal (copy moves included);
tables fitted at ≥ 24 px; recomputed facts: 1000 + 180 = 1180.0, 1000 × 0.80 = 800.0,
1000 × 0.70 = 700.0, 80 + 75 + 85 = 240 → 80.00, 241/3 = 80 vs 80.33, Asha 257 → 85.67 (and
each distractor's mistake), Square 20 vs 16; every check answer equals the instructor's key or
the guide's answer; every real check's options appear verbatim in the portal file; links (3
PDFs first, then 6 portal problems, each label's question number matched against
`coding-list.md`, no live Demo Contest link); full forms of SRP, OCP, LSP, ISP, DIP, SMS, PDF,
UPI before first use; the text lint (terms before Name-it, 40–90 words, ≤ 5 marks, order,
≤ 22% checks, no highlighted answers).

## 7. Phase D: cold self-review fixes

Read `walk.json` cold, as a beginner:

- c03-why titled "god class": jargon never explained → "do-everything class".
- c06-watch referred to "the learner who used these notes" → "the most missed SOLID question".
- c04-check's options say sendSMS() before SMS was spelled out (first spelled in c08) → the
  check's lead-in now says "SMS means Short Message Service".
- c05/c07 check titles named "LSP-ISP-DIP revision" before LSP and DIP were taught → retitled
  "the Robot excuse" / "the cleanest Penguin fix".
- c05-exam said "role-sized interfaces" before "role interface" is named in c07 → "small
  one-ability interfaces".
- c08-name used "high-level" in the DIP definition before naming it → the two module terms
  are named first, then DIP.
- The LSP/ISP and smell tables were too wordy and rendered below 24 px → cells shortened.
- c02-watch: method boxes overlapped → re-laid out in a 2 × 2 grid.
