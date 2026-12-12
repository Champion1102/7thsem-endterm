# SD block 10 (HLD 6 · Databases) walkthrough v2: plan

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/system-design/walk-brief.md`. Content checklist and source of truth:
`sources/system-design/guide/p6_hld5_7.html` HLD 6 (6.1–6.4) and the Practice Bank
patterns A.29, A.30, A.31 (`guide/pr_mcq_hld.html`). Every number is recomputed in
`verify_walk.mjs`.

## 1. What the exam asks

- **Demo MCQ Q13** (`portal/demo-contest-section1-quiz.md`, 2 marks): "Why can too many
  indexes hurt a write-heavy table?" → every insert must also update each index.
- **Demo written Q7** (`portal/demo-contest-coding-sections.md`, Section 3, AI-evaluated):
  "What is database replication (leader–follower)? What is replication lag, and give one
  user-visible bug it can cause." Model answer: `guide/pr_written.html` (listed there as
  "DEMO Q4"; the portal numbers it Q7, and we use the portal number, as `subject.js` does).
- **Portal: Database Design Revision Q1–Q5**: B-tree "steps down a few index levels";
  writes go to the leader; composite (status, created_at) helps "status then date";
  wishlist missing for a second → lagging follower; sync → async: writes faster, a leader
  crash can lose recent writes.
- **Portal: Contest Placement Q6** (read your own recent writes from the leader) and **Q10**
  (range-sharded auto-increment ids → hash the key; range queries now hit every shard).
- **Portal: SDSE Quiz Contest Q10**: "which users follow people who follow Rahul?" → graph DB.
- **Portal: System Design Milestone Q3** (partitioning = dividing data into smaller parts),
  **Q8** (sharding splits data across databases), **Q24** (uneven load → hot partition).
- The HLD diagram question grades "DB choice with a reason" (Instagram, demo Section 4),
  so SQL vs NoSQL picks with reasons matter beyond MCQs.

## 2. The beginner's starting point

- Knows: a web app talks to a database; basic SQL (`SELECT … WHERE`); from earlier HLD
  blocks: servers, latency, load balancers, caches and TTL, SPOF, stale data, vertical vs
  horizontal scaling (all PRIOR terms, reminded in plain words, exempt from the Name-it rule).
- Does not know: why one database type cannot fit all data, NoSQL families, how an index
  finds a row, why indexes slow writes, composite index order, replication and lag, sync vs
  async, sharding strategies, hotspots, mod-N rebalancing.
- Expect confusion: "big data ⇒ NoSQL"; "more indexes are always better"; "replicas fix
  write overload"; "date-alone query uses the (status, date) index"; "stale = cache problem".

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | SQL vs NoSQL | a web app has a database |
| c02 | The four NoSQL families and picking a store | c01 |
| c03 | Index: B-tree lookup vs full table scan | SQL `WHERE` |
| c04 | Indexes tax every write | c03 |
| c05 | Composite index (status, created_at) | c03 |
| c06 | Leader–follower replication | c01 |
| c07 | Replication lag, its bugs and fixes (+ written Q7) | c06 |
| c08 | Synchronous vs asynchronous replication | c06, c07 |
| c09 | Partitioning and sharding, the shard key | c06 (replicas don't scale writes) |
| c10 | Range vs hash vs directory sharding | c09 |
| c11 | Hotspots, rebalancing (hash mod N), the scaling ladder | c10 |
| c12 | Recap and exam card | all |

## 4. Each concept

**c01 SQL vs NoSQL.** Core: neat data that must be exact lives in tables with fixed columns
and all-or-nothing transactions; huge, messy data lives in flexible stores spread over many
machines. Analogy considered: a filing cabinet vs a warehouse of boxes; a ledger book vs a
notice board. Picked none for the build (the data is concrete): we build the `users` and
`orders` tables, a join line, and a ₹500 transfer; then two product records with different
fields and four machines. Name it: relational database, SQL, schema, join, transaction;
then NoSQL with the guide's comparison table (table stage). Trap: "50 million rows, so
NoSQL" (size alone never decides). No check (no real past question on this exact point;
the diagram question uses it).

**c02 NoSQL families.** Core: NoSQL is four tools; pick by the shape of the data. Analogy:
"vehicle" (bike, truck, train). Build the worksheet examples one by one: doctor profile
(document), OTP with 5-min expiry (key-value with TTL), heart-rate stream from 2 lakh
watches (wide-column), referral/follow links (graph). Check: SDSE Quiz Contest Q10
(Rahul). Exam line: the worksheet picks table with a reason column.

**c03 Index.** Core: a sorted helper structure lets the DB jump to a row in a few hops
instead of reading every row. Analogies: the alphabetical list at the back of a textbook
(picked; the guide's own), a phone directory, a library catalogue. Build 1: full scan,
trace rows, counter to 1,000,000. Build 2: a three-level tree a–m / a–f / leaf → row
812,407; real nodes hold hundreds of keys, so 50 M rows need 3–4 levels (500³ = 125 M).
Name it: full table scan, index, B-tree, log₂ N ≈ 20 for 1 M, ≈ 26 for 50 M.
Check: Database Design Revision Q1.

**c04 Write cost.** Core: an index is a second sorted copy that must change on every write.
Build: one INSERT writes the row plus four index entries → 5 writes (counter). Name it:
write-heavy table, query optimiser; the rule (index WHERE/JOIN/ORDER BY columns of frequent
queries; skip rarely searched or constantly changing columns). Watch-out: Demo Q13 option D
("force reads to scan") is the opposite of what an index does. Check: Demo Q13.

**c05 Composite index.** Core: sorted by the first column, then the second inside it.
Analogy: phone book (surname, first name), the guide's own. Build on a table stage: 8
orders sorted by (status, created_at); query paid + 04–12 Dec → rows 4–6 side by side;
date alone 08–10 Dec → rows 2, 5, 8 scattered (trap tone). Name it: composite index,
leftmost column; also the guide's (city, date). Check: Database Design Revision Q3.

**c06 Replication.** Core: one main copy takes all writes and streams changes to copies that
serve reads. Analogy: teacher writes on the board, students copy (the guide's). Build: Priya
changes her bio; leader updates; copies update; reads go to copies. Name it: replication,
leader, follower, replica, failover. Watch-out: replicas scale reads, not writes (the
Placement Q10 option A trap). Check: Database Design Revision Q2.

**c07 Replication lag.** Core: copies are a moment behind; a read in that gap is stale.
Build 1: timeline (t = 0 write, t = 0.5 s refresh hits follower 2, which gets the change at
t = 2 s) → "my edit disappeared". Build 2: fix, reads of your own recent writes (10 s) go
to the leader. Build 3: double booking and the appear-vanish comment (monotonic reads), and
their fixes (critical reads from the leader, stick a user to one replica). Name it:
replication lag, read-your-writes, monotonic reads. Watch-out: Database Design Revision Q4
(lagging follower, not the CDN). Check: Contest Placement Q6. Two exam scenes build the
written Q7 model answer line by line: definition → how it works → example bug → trade-off/fix.

**c08 Sync vs async.** Core: async replies "saved" before copying (fast, can lose the write
on a crash); sync waits for a follower (slower, no loss). Build: two four-step timelines,
the crash with ₹500. Name it on a table stage. Check: Database Design Revision Q5.

**c09 Sharding.** Core: when writes or data outgrow one leader, split the rows across
machines; a key decides where each row goes. Analogy: a library split across branches (the
guide's). Build: 40 M orders → 4 parts × 10 M; one-order query asks one part; "all orders
over ₹10,000" asks all four and merges. Name it: partitioning, sharding, shard, shard key,
scatter-gather. Check: Milestone Q8.

**c10 Range vs hash.** Build 1: ranges 1–1M … 3M–4M; new ids 3,000,001–3,000,003 all hit
shard 4 (hot); a range query stays on one shard. Build 2: id mod 4 scatters 3,000,001–
3,000,004 over all four shards; the range query now asks every shard. Name it: range-based,
hash-based, directory-based sharding (guide table on a table stage). Watch-out: Placement
Q10's wrong fixes (replicas, index, LRU). Check: Placement Q10.

**c11 Hotspots and rebalancing.** Build 1: sharding by city makes Mumbai hot; a celebrity
key; fixes (hash of user_id, split the hot shard, random suffix). Build 2: mod 4 → mod 5
for ids 102–109: 6 of 8 move (only 102 and 103 stay); over many ids 4 of 5 (80%) move;
consistent hashing (block 11) moves about 1/N. Name it: hot partition, rebalancing.
Watch-out: shard last (the scaling ladder). Check: Milestone Q24.

**c12 Recap** (two screens) and the exam card (the patterns A.29–A.31, written Q7, Demo Q13).

## 5. Try-it widgets

None: the engine's widgets (tokenizer, regex, dfa, grammar) do not fit databases. The
animations carry the motion instead.

## 6. How the block ends

The learner has seen the full written Q7 answer built line by line (c07-exam1/2), each MCQ
pattern with a real question, and the exam card lists what to write. Faded practice is in
the quiz bank (new same-pattern questions) and the notes' Practice section.

## 7. Phase D: cold self-review fixes

- c01-name1: "ACID" appeared without its letters; now spelled out, with a pointer to block 11.
- c02-check: the explanation said "his followers" before "follower" is a taught term (c06);
  reworded to "the people who follow him".
- c04: the guide says to skip constantly updated "status flags", yet c05 indexes `status`.
  c04 now says "ones that change on every update", so the two don't clash.
- c06-watch: no "shard" before c09 names it; now "split the data itself across machines
  (later in this block)".
- c07-exam1: the model answer's "usually asynchronous" came before c08 names it; reworded to
  "copying usually happens after the leader has replied" (same meaning).
- c07-build2: the routing labels ran off the stage; the layout was moved left.
- c09-name: six marked spans; dropped the amber mark.
- c10-exam and c11-build1: "hotspot" / "hot shard" before c11 names hot partition; now
  "overloads the newest shard" and "busy shard".
- c03-exam: "MCQ" spelled out (multiple-choice question); the recap spells out PDF.
- Word budgets trimmed (c03-name, c04-name, c10-name) or filled (c06-picture, c06-exam, c09-exam).
- Real past-question options that name a later term ("shard" in Database Design Revision Q1
  and Contest Placement Q6) are quoted verbatim; their `wrong` reasons say in plain words what
  the term means. The verifier allows exactly these two.
