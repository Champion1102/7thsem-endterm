# SD block 11 walkthrough v2: plan (HLD 7 · Distributed-systems theory)

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/system-design/walk-brief.md`. Content checklist: guide `p6_hld5_7.html` HLD 7
(7.1–7.5), Practice Bank A.25, A.32, A.33, and the model answers in `pr_written.html`.
Every number below is recomputed in `verify_walk.mjs`.

## 1. What the exam asks

- **Demo MCQs** (`portal/demo-contest-section1-quiz.md`, 2 marks each): Q14 BASE favours
  "availability now, replicas converging later"; Q17 consistent hashing for session routing;
  Q18 ring with A, B, C, D, C removed → only C's keys move to the next clockwise server;
  Q19 stock 1 on A, B, C, partition isolates C → queue C's purchase.
- **Demo written** (`portal/demo-contest-coding-sections.md` Section 3, portal numbering,
  AI-evaluated): Q8 "State CAP. Banking ledger vs likes counter: which two and why?";
  Q9 "Explain consistent hashing; why not hash(key) mod N; what do virtual nodes add?".
  (`pr_written.html` numbers these DEMO Q3 and DEMO Q2; we use the portal numbers, which
  match `subject.js`.)
- **Diagram question** part 3: consistency or availability per feature, with a reason.
- **Portal MCQs**: Contest Placement Q7 (wallet refuses → CP); SDSE Quiz Contest Q9 (firewall,
  both accept → AP); DB Sharding Revision Q1 (one server → no trade-off), Q2 (5 replicas, 3 | 2);
  Milestone Q11 (choose C and A), Q13 (atomicity), Q22 (AP → stale), Q25 (% N → nearly all
  keys remapped); Traffic/LB Revision Q2 (minimises redistribution), Q5 (virtual nodes).

## 2. Starting point

Knows (blocks 05–10): servers, databases, caches, leader–follower replication and lag,
hash sharding with `hash % N`, SQL vs NoSQL, transactions. These are PRIOR glossary terms.
Does not know: what a partition is, CAP and its letters, quorum, strong vs eventual,
ACID letters, BASE, why % N breaks, the ring, virtual nodes.

## 3. Concepts (teaching order, prerequisite)

| # | Concept | Needs |
|---|---|---|
| c01 | Many machines, one network: distributed system, node, network partition | replication (b10) |
| c02 | CAP: C or A during a partition; CP, AP; "C or P" trap | c01 |
| c03 | CP or AP per feature (table) + written Q8 | c02 |
| c04 | Edge cases: one server (no trade-off), majority quorum 3 \| 2 | c02 |
| c05 | Strong vs eventual consistency | c02, leader/followers |
| c06 | ACID (transfer crash, atomicity…durability) | transactions |
| c07 | BASE; ACID vs BASE; the two Cs | c05, c06 |
| c08 | Partitions, overselling, double-booking (Demo Q19), conditional update | c02, c04 |
| c09 | Why not hash % N (22–29: 6 of 8 move; 80%) | hash sharding (b10) |
| c10 | Consistent hashing: ring, remove C, add E (Demo Q18, Q17) | c09 |
| c11 | Virtual nodes + written Q9 | c10 |
| c12 | Recap + exam card | all |

## 4. Per concept: core idea, analogy, build, traps, check

- **c01.** Core: copies on many machines talk over a network; a partition = both sides up,
  cannot talk. Analogy: two cities joined by one cable. Build: Mumbai and Delhi copies,
  arrows both ways, cable cut, Delhi pays ₹200 → balances ₹500 vs ₹300. Trap: a partition
  is not a crash; a firewall rule is a partition. No check (taught as setup).
- **c02.** Core: during a partition, refuse (correct) or answer (maybe old). Analogy chosen:
  bank branches losing their phone line (guide's own; alternatives: two shopkeepers with one
  ledger, two referees). Build: Node 1 / Node 2, write x = 7 on Node 1, read on Node 2 →
  "error: try again later" vs "x = 5 (old)". Trap (Milestone Q11): "Consistency and Partition
  tolerance". Check: Contest Placement Q7.
- **c03.** Core: ask "wrong answer or no answer: which is worse?" Table built two rows per
  reveal from the guide's table. Check: SDSE Quiz Contest Q9. Exam scene: written Q8 in four
  steps.
- **c04.** Core: no copies → no trade-off; majority = ⌊N/2⌋ + 1, only one side can hold it.
  Build: attendance app; five copies split 3 | 2, "3 of 5 agree → accept ✓", "2 of 5 → refuse ✗".
  Trap: "must be CA". Check: DB Sharding Revision Q2 (metro card).
- **c05.** Analogy: phone call vs WhatsApp group (guide). Build: leader x = 7, followers x = 5;
  way 1 waits then "saved", way 2 answers then copies (followers stay 5, toned trap).
  Check: Milestone Q22.
- **c06.** Build: Asha ₹500, Ravi ₹100, send ₹200; debit → ₹300; crash → total ₹400; rollback →
  ₹500, total ₹600. Name: ACID letters revealed one by one on the stage. Check: Milestone Q13.
- **c07.** Build: likes 1,203 on three copies; +2 on copy 1 → 1,205; others catch up. Name:
  BASE letters; ACID vs BASE table. Trap: ACID's C ≠ CAP's C. Check: Demo Q14.
- **c08.** Build: Demo Q19 exactly; AP path "sold 2, had 1 ✗", CP path "queued ⏳", "sold 1,
  had 1 ✓". Name: overselling, double-booking, conditional update (`UPDATE … WHERE id = 7 AND
  qty > 0`). Trap: "accept and reconcile later", "replicate asynchronously". Check: Demo Q19.
- **c09.** Build: table stage, keys hashing to 22–29, `% 4` column, then `% 5` and "moves?".
  **Number note:** the guide says "mod 4 → mod 5 moved 6 of 8 keys" (worksheet). With ids
  1–8 only 5 of 8 move (verified), so we use hashes 22–29, which give exactly 6 of 8 (only
  22 and 23 stay). Over all keys 4 → 5 moves 80% (a key stays iff hash % 20 ∈ {0,1,2,3}).
  Trap: "only a few keys move". Check: Milestone Q25.
- **c10.** Analogy: a circular bus route (walk clockwise to the next stop). Ring 0–99, servers
  A 10, B 35, C 60, D 85; keys 5, 20, 30, 45, 55, 70, 80, 92. Owners: A {5, 92}, B {20, 30},
  C {45, 55}, D {70, 80}. Remove C → 45, 55 go to D (2 of 8 moved). Add E at 50 → only 45
  moves (to E). An ownership panel on the right updates with `set`; moved keys are toned.
  Trap: Demo Q18's three wrong options. Check: Demo Q18. Exam line names Demo Q17 and
  Traffic Q2.
- **c11.** Uneven: A 10, B 20, C 60 → shares 50/10/40. Virtual nodes A {10, 55, 90}, B {20, 45,
  78}, C {33, 67, 99} → 33/33/34. Remove B → its arcs go to C (one) and A (two): A 56, C 44
  (+23, +10). Check: Traffic/LB Revision Q5. Exam scene: written Q9 in four steps.

## 5. Try-it widgets

None. The engine's widgets (tokenizer, regex, dfa, grammar) do not fit; the ring and partitions
are shown on `elements` stages instead. A "ring" widget (drag a server, watch keys re-own)
would earn its place; reported to the lead.

## 6. How the block ends

The CP/AP and ring procedures are built fully (c03 table, c10 builds), then the learner applies
them to fresh real questions in the checks (c03, c04, c10, c11), and the two written answers
are assembled step by step (c03-exam, c11-exam). c12 recaps, names A.25, A.32, A.33 and the
PDFs on the finish screen, and lists what the paper asks.

## Phase D: cold self-review fixes

- Terms appeared on the stage before their Name-it bold (node, CP/AP boxes, ACID letters,
  BASE letters, overselling boxes): those elements now start hidden or as "A  ?" and appear
  or `set` on the reveal that names them.
- The CAP name scene used "Consistency, Availability…" before bolding them; reordered so each
  is bolded at first use and the expansion follows.
- c09 referred to "consistent hashing" before c10 named it; reworded to "the ring scheme in the
  next concept".
- The real Contest Placement Q7 lists "BASE" as an option before BASE is taught: kept verbatim
  (the lint skips check options), and the wrong-reason no longer names BASE.
- CDN expanded at first use; the CP/AP and ACID/BASE tables shortened to stay at ≥ 24 px.
- Ownership panel widened (380) so "D owns 45, 55, 70, 80" fits; arrows avoided on the ring
  because drawn arrows stay when an element is hidden.
- Long sentences in c02, c07, c08 and c10 exam/watch-out scenes split.
