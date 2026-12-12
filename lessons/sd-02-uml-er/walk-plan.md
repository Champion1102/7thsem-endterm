# SD block 02 walkthrough v2: plan (UML, class, sequence and ER diagrams)

Written before any JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/system-design/walk-brief.md`. Content checklist: guide `p2_uml.html`
1.8–1.12 and Practice Bank patterns A.10–A.13 (`pr_mcq_lld.html`). Every check is a
real past question, quoted with its options; `verify_walk.mjs` confirms each option
text appears in the portal file and that the answer matches the instructor key (or
the guide's key where the portal has none).

## 1. What the exam asks

- **Format:** 20 MCQs × 2 marks; this block is 2–4 of them, pure recognition marks
  (`research/system-design/brief.md`). No written or coding question uses it directly,
  but the coding round's classes follow class-diagram thinking.
- **Mid-sem** (`sources/system-design/portal/mid-sem-quiz.md`): Q2 double-lined
  rectangle → weak entity; Q3 Restaurant–Drivers → aggregation, hollow diamond on the
  Restaurant side; Q7 ATM sequence diagram: dashed open-head arrow = return, self-loop
  = own method. All three answered correctly by the learner; keep them safe.
- **Demo end-sem** (`demo-contest-section1-quiz.md`): Q4 dashed vertical line =
  lifeline; Q5 Department–Professor → aggregation; Q6 Student–Course → many-to-many.
- **Re-exam** (`quiz-mid-sem-reexam.md`, no key): Q6 lifeline again; Q7 dashed
  ellipse → derived; Q13 University ◇── Department → aggregation.
- **SDSE Contest 1** (keyed): Q2 TRIP.driver_id → foreign key, referential
  integrity; Q3 best aggregation example → College and Students; Q4 hollow diamond at
  Order → Order has-a Product; Q7 = mid-sem Q7; Q8 CUSTOMER 1 —places— N ORDER.
- **Milestone** (keyed): Q2 Car, Bike → hollow triangle → Vehicle = is-a; Q14 + − #
  = visibility; Q18 1..* = one or more.
- **Revision quizzes** (no key, the guide answers them): UML class Q1–Q5, sequence
  Q1–Q5, ER Q1–Q5 (all quoted in the quiz bank).

## 2. The beginner's starting point

- **Knows (block 01 and basic SQL):** class, object, attribute (field), method,
  interface, abstract class, inheritance (`extends`), access modifiers, has-a vs is-a;
  tables, rows, columns and a primary key from any web-app course.
- **Does not know:** any drawing convention. Every symbol is new: which end the
  diamond or triangle goes on, solid vs dashed, filled vs hollow, where a multiplicity
  number sits, lifelines, the Chen shapes, how a diagram turns into tables.
- **Weak spots to expect:** diamond on the wrong end; dashed vs solid triangle;
  multiplicity at the wrong end; dashed arrow read as async; double ellipse vs dashed
  ellipse; FK on the wrong side of 1:N; "UML composition" vs the looser block-01 word.

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | The class box: compartments and visibility | block 01 class, access modifiers |
| c02 | Is-a lines: generalization and realization | c01, block 01 extends/implements |
| c03 | Has-a lines: aggregation and composition | c02 |
| c04 | Association, dependency and the decision order | c02, c03 |
| c05 | Multiplicity | c04 |
| c06 | Sequence diagram: lifelines and the four messages | c01 |
| c07 | Fragments and the classic sequence mistakes | c06 |
| c08 | Use case diagram: actors, include and extend | c06 |
| c09 | Chen ER shapes | basic SQL tables |
| c10 | Cardinality and participation | c09 |
| c11 | Mapping an ER diagram to tables | c09, c10 |
| c12 | Which diagram answers which question | all |
| c13 | Recap and exam card | all |

Syllabus coverage: c01–c05 "UML class diagrams: relationships, visibility,
multiplicity"; c06–c07 "Sequence diagrams"; c08 "Use case diagrams"; c09–c10 "ER
diagrams: entities, attributes, relationships, cardinality, weak entities"; c11
"Mapping an ER diagram to tables"; c12 ties them together.

## 4. Each concept

**c01 Class box.** Core: one box, three stacked parts: name, data, actions; a symbol
before each member says who may touch it. Analogies: a shop's signboard / stock list /
services list (chosen: it maps to the three parts); an ID card. Build: `Shape` box
appears part by part (name, then `- id : int`, `# color : String`, then
`+ area() : double`, `+ count() : int` underlined). Name: UML, class diagram,
compartment, visibility; table of + − # ~, underline, italic/«abstract», «interface».
Traps: symbols read as relationships or data types (Milestone Q14); abstract vs
interface marking (UML revision Q5). Check: UML class revision Q2 (compartment order).

**c02 Is-a lines.** Core: a hollow triangle always points at the parent; solid = extends
a class, dashed = implements an interface. Analogy: a family tree arrow pointing up to
the parent. Build: Dog ━━▷ Animal drawn, then Cat joins; then UPI ┄┄▷ «interface»
Payment. Name: generalization, realization. Trap: Milestone Q2 read as "has-a"; dashed
vs solid. Check: UML class revision Q1.

**c03 Has-a lines.** Core: the diamond sits at the whole; filled = the part dies with the
whole, hollow = the part survives. Analogy considered: a car and its passengers vs its
engine; a house and its rooms vs a team and its players (chosen: house/team, the
guide's examples). Build: House ◆━━ Room, delete House → Room fades; Team ◇━━ Player,
delete Team → Player stays. Name: aggregation, composition (note the narrower UML
meaning vs block 01). Watch out: Mid-sem Q3 near miss (filled diamond on the Driver
side). Check: Demo Q5.

**c04 Association, dependency, decision order.** Core: plain line = knows about;
dashed arrow = uses for a moment; ask five questions in order. Build: Teacher ── Student;
Printer ┄┄> Document (parameter); then the decision ladder appears rung by rung. Watch
out: Student–Course is many-to-many association, not aggregation. Check: Mid-sem Q3
(needs the whole ladder).

**c05 Multiplicity.** Core: the number sits next to the class it counts. Build: Guest ──
Booking; ask "how many bookings per guest?" → `0..*` lands at Booking; "how many guests
per booking?" → `1` lands at Guest. Name: multiplicity table 1, 0..1, *, 1..*. Watch
out: UML revision Q4 option B (numbers swapped). Check: UML revision Q4.

**c06 Sequence diagram.** Core: a comic strip of one scenario: objects across the top,
time running down. Analogy: a comic strip (guide). Build 1: participants, dashed
lifelines, bookSeat(id) with an activation bar. Build 2: lockSeat → locked (dashed
back), generateId self-loop, sendMail async, ticket back. Name: sequence diagram,
lifeline, activation bar, synchronous / asynchronous / return / self message. Watch
out: async is solid with an open head; dashed is a return (Sequence revision Q3/Q5).
Check: Mid-sem Q7.

**c07 Fragments and mistakes.** Core: frames show if/else, optional and repeated
parts; the order of arrows is a promise about the code. Build: checkout with
charge() sync, alt [paid] / [else]. Name: combined fragment (alt, opt, loop), destroy X.
Watch out: "Booking confirmed!" drawn before charge() returns; charge drawn async.
Check: Sequence revision Q3.

**c08 Use case diagram.** Core: who can do what, not how. Build: library boundary,
Member on the left, Borrow Book / Return Book ovals, «include» Check Fines, «extend» Pay
Fine, PaymentGateway on the right. Name: use case diagram, actor, system boundary,
«include», «extend». Watch out: arrow directions of include vs extend. Check: Sequence
revision Q4.

**c09 Chen ER shapes.** Core: rectangles for things, diamonds for links, ovals for
facts; doubled shapes mean "depends on an owner" or "many values". Analogy: a map
legend. Build 1: EVENT, VENUE, HELD AT, ovals, underlined key. Build 2: SEAT as a
double rectangle with HAS as a double diamond and a dashed-underlined seatNo; Attendee
with (( phone )), (┄ age ┄), name splitting into first and last. Name: ER diagram, Chen
notation, entity, weak entity, identifying relationship, partial key, multivalued,
derived, composite. Watch out: Re-exam Q7 (dashed vs double ellipse); a double rectangle
is not a UML symbol. Check: Mid-sem Q2.

**c10 Cardinality and participation.** Core: read each line as two sentences.
Build: CUSTOMER 1 —PLACES— N ORDER (Contest 1 Q8); STUDENT M —ENROLLS— N COURSE; a
double line for "every event must be held at a venue". Name: cardinality, total
participation. Watch out: ER revision Q5 (grade belongs on the relationship). Check:
Demo Q6.

**c11 ER → tables.** Core: six rules turn the drawing into tables. Build: one schema
table filled row by row: Attendee (composite split, derived not stored), Phone
(multivalued → own table), Venue, Event (1:N → FK on the N side), Booking (M:N →
junction table, PK = both keys), Seat (weak → owner key + partial key). Name: foreign
key, junction table, first normal form. Watch out: FK on the 1 side; a comma list in one
column; storing age. Check: Contest 1 Q2.

**c12 Which diagram?** Core: structure (class, ER) vs behaviour (sequence, use case).
Build: four task sentences matched to four diagrams. Name: structural, behavioural
diagram. Watch out: ER vs class diagram (no methods in ER). No check (no past question
is purely this; the recap covers it).

## 5. Try-it widgets

None. The engine's widgets (tokenizer, regex, dfa, grammar) do not fit diagrams. The
interactive share comes from the 11 real-question checks.

## 6. How the block ends

c13: two recap screens (class diagram lines and multiplicity; sequence, use case, ER
and mapping) and an exam card listing the question shapes. The final recap names
patterns A.10–A.13 and points to the PDFs linked on the finish screen. The build-up
to the exam is inside each concept: worked build → near-miss watch-out → the real
question as a check.

## 7. Phase D: cold self-review (what I fixed)

Re-read `walk.json` alone, scene by scene, as a beginner.

- **c03 watch-out gave away the c04 check.** It was built from Mid-sem Q3, which is
  also c04's check. Rebuilt it from SDSE Contest 1 Q4 (hollow diamond at the Order end;
  traps "Order cannot exist without Product" and reading the line backwards).
- **c07 build: text contradicted the picture.** It said "draw a box around the rows",
  but the stage has no frame (an elements stage cannot draw one without covering the
  lifelines). The text now says that on paper a box surrounds the rows and that the
  corner label `alt [paid]` sits on the left here.
- **c09 builds: glyph legend not explained.** The double rectangle and double diamond
  are drawn as ⟦ SEAT ⟧ and ◈ HAS ◈, ellipses as round brackets; the text now says so.
- **ER and use-case joins drawn with arrowheads.** The engine's arrow always has a
  filled head; added a muted stage note "on paper: plain lines, no arrowheads" in
  c08-build and c09-build1.
- **Name scenes overloaded.** c06-name (7 terms) and c09-name (9 terms) broke the
  five-mark and 90-word limits; split into c06-name / c06-name2 and c09-name /
  c09-name2 / c09-name3.
- **Terms before naming:** "multiplicity" in c01, «include»/«extend» in the c08 build,
  "Chen" in c09-why, "junction table" in the c10 check: all rephrased in plain words.
- **Sequence layout:** message strings were wider than the gap between lifelines;
  shortened to at most 18 glyphs, and the async `sendMail()` arrow hides the three
  SeatService lifeline segments it passes over.
- Every abbreviation spelled out at first use (LLD, UML, ER, PK, FK, 1NF), checked by
  the verifier.
