# Walk plan · SD block 15 · HLD 11 · End-to-end design problems

Folder `lessons/sd-15-design-problems/` · notes/quiz slug `15-design-problems` · topic id `sd-15`.

## 1. What the exam asks

- **Demo end-sem, Section 4** (`sources/system-design/portal/demo-contest-coding-sections.md`,
  lines 161–173): the Instagram story (500M DAU, 100M photos/day, "feed views far outnumber
  uploads") + a high-level diagram + 5 numbered parts: (1) 5 FRs, pick 2 for v1; (2) 4 NFRs
  with numbers; (3) C vs A for feed, like counts, login, deleting a post; (4) DB for users and
  follows, post details, media, home feed; (5) the celebrity problem (100M followers).
  AI-evaluated: correct terms, numbers on every NFR, a reason ("because …") for every choice.
  Shares the 30 HLD marks with the 10 written questions.
- The syllabus names six systems (`subjects/sd/subject.js` block 15 topics). The guide
  (`guide/p8_hld11_written.html` 11.2.1–11.2.5) writes the other five in the demo's format.
- MCQs that touch the same systems (used as Checks): Demo Q20 (7,200 req/h, 5 s → 10 workers),
  Demo Q19 (inventory partition → queue C's purchase), Demo Q16 (stale CDN video → invalidate),
  Demo Q15 (food delivery, payment down, browsing works → fault isolation), Placement Q9
  (60 s TTL menu key, DB CPU spikes → one request rebuilds), Placement Q4 (persistent two-way
  channel → WebSocket).

## 2. The beginner's starting point

They know HTTP, APIs, SQL and a web app. Blocks 05–14 taught (and this walk re-states in
plain words at first use): FR/NFR, capacity maths, p99, scaling, load balancers and API
gateways, cache-aside, TTL, stampede, CDN and purge, SQL vs NoSQL, replicas, CAP, queues and
pub/sub, SSE/WebSocket, rate limiting, idempotency keys. The exam is tomorrow and some
learners will open this block first, so every abbreviation is spelled out at its first use
in this walk too, and every prior term is in the glossary.

What they cannot yet do: turn a story into five structured parts with numbers and reasons,
read a given diagram, or name the one thing that breaks each system.

## 3. Concepts (12) in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | The question and its five parts | — |
| c02 | The numbers: per-second load, peak, storage, nines | c01 |
| c03 | Reading a diagram: write path, read path, the hard-problem map | c01 |
| c04 | Instagram (1): question, diagram, both paths, parts 1–2 | c01–c03 |
| c05 | Instagram (2): parts 3–5, push vs pull, the celebrity problem | c04 |
| c06 | Online bookstore under peak load (read flood + stampede) | c03 |
| c07 | Flash sale (spike, overselling, double charge) | c03 |
| c08 | Live sports scores (publish once → push servers) | c03 |
| c09 | Global news app (CDN edges, GeoDNS, purge on correction) | c03 |
| c10 | Movie tickets (two users race for seat 14C) | c07 |
| c11 | Your turn: food-delivery tracking (faded worked example) | all |
| c12 | Recap and exam card | all |

## 4. Per concept

**c01 · five parts.** Core: the answer is five separate, numbered parts; the marker checks
terms, numbers and reasons. Analogy considered: a doctor's case sheet, a house plan, a school
canteen at lunch. Picked the **canteen** because all five parts map onto it (menu, serve 2,000
in 20 minutes, the bill must be exact but the queue board may lag, fridge vs shelf vs locker,
the lunch-bell rush). Build: the canteen app's 5 "User can …" lines → pick 2; a vague quality
("fast") replaced by a numbered one; the C-vs-A rule as a table; the store map as a table; the
part-5 chain "what breaks + number → fix → its cost". Trap: merging parts, NFRs without
numbers, choices without "because". No check (pure method).

**c02 · numbers.** Core: daily count ÷ 86,400 = per second; × 2–3 for the peak; items ×
size = storage; nines → downtime. Analogy: none needed (concrete maths). Build: 86,400 from
24 × 60 × 60; 500M × 10 ÷ 86,400 ≈ 57,870 ≈ 60k; × 2.5 ≈ 150k; 100M ÷ 86,400 ≈ 1,157 ≈ 1,200;
read:write 50:1; 100M × 2 MB = 200 TB; the nines table cell by cell. Trap: the same method
with 20 views a day gives 115k (the guide's 11.0 line); state the assumption. Check: Demo Q20.

**c03 · diagram.** Core: follow the arrows twice: the write path (create) and the read path
(view); use the box names; the shaded box is the heart of the hard problem. Analogy: tracing
a parcel vs a shop visit, dropped (the diagram itself is concrete). Build: a 7-box blog app
(new example), trace both paths, then the six-system hard-problem map (table), then the
six-step exam method. Trap: generic words ("the database") instead of box names.

**c04–c05 · Instagram.** The demo's exact text. Build the 12 boxes row by row with the
guide's arrows, trace the write path (Post service → Posts DB + Kafka event → fan-out workers →
Feed cache) and the read path (Feed service → Feed cache → post details; media from CDN,
S3 on a miss). Parts 1–2 as code lines; parts 3–4 as tables filled cell by cell. Part 5
animated: one normal post fans out to 3 follower lists; then a celebrity post → counter runs
to 100,000,000 writes, the queue backs up, a normal user's post is stuck behind it; then the
hybrid: the reader's Feed service merges her pushed list with a cached "celebrity recent
posts" list. Name: fan-out on write, fan-out on read, hybrid fan-out, celebrity problem.
Trap: "add more workers" does not remove 100M writes; "pull for everyone" makes every read
slow. Check: new MCQ on the fix.

**c06–c10 · the five systems.** Same skeleton each: Why (the question, numbers marked) →
Build the diagram box by box → trace write and read paths → parts 1–2 → part 3 table → part 4
table → the hard problem animated (1–3 scenes) → Name it → Watch out → Check → Exam line.
Hard problems: bookstore stampede (1 expiry, thousands of misses → single-flight lock, TTL
jitter, early refresh); flash sale (100k req/s → 429 + waiting room + queue; last-phone race
with check-then-act vs `qty>0` atomic update; idempotency key on retry); live scores (10M
polls/s vs one publish → topic → push servers; least connections; Redis on reconnect); news
(Sydney → Mumbai long trip vs Sydney edge; TTL by type; correction → purge or versioned URL);
movie (two users on 14C: `SET seat:14C … NX EX 600`, one OK one nil; unique(show_id, seat_id)
as last defence; pessimistic vs optimistic lock; hold expiry, refund, webhook, idempotency).
Checks are real past questions where one exists (Placement Q9, Demo Q19, Placement Q4, Demo
Q16) and a new MCQ for movie tickets.

**c11 · faded worked example (new system).** A food-delivery tracking app (new example): 10M
orders/day, 500k riders online at peak, GPS every 4 s. Scene 1 shows the method's prompts and
the answer; later scenes show only the prompt and blanks ("?") and the answer arrives on the
next Continue; the last is mostly blank. Numbers: 10M ÷ 86,400 ≈ 116 orders/s, peak × 3 ≈
350/s; 500k ÷ 4 = 125,000 location writes/s. Hard problem: the location write flood + pushing
to the one watching customer (latest point overwritten in Redis, history batched to a
wide-column store, push over WebSocket/SSE). Check: Demo Q15 (food delivery, fault isolation).

## 5. Try-it widgets

None. The engine's widgets are for automata and grammars; nothing here has a machine the
learner can type into. Every reveal is a built stage instead.

## 6. How the block ends

Fully worked: Instagram (c04–c05). Same skeleton, faster, five times (c06–c10). With support:
the food-delivery app with prompts, then blanks (c11). Recap (three screens) and the exam card.

## 7. Phase D: cold self-review (fixes made)

Read the generated `walk.json` as plain text, scene by scene, as a first-timer. Fixed:

- Abbreviations that first appeared on a stage or in a check before being spelled out: AI,
  API (now explained in c03-why), MCQ, Pub/sub, CPU and FIFO (Placement Q9's feedback), PDF,
  ACID (removed from the c01 store table; first spelled out in the bookstore), TTL (removed from
  the Instagram check). The verifier now fails on any abbreviation whose first scene lacks its
  full form.
- Terms used before their Name-it scene: "p99" in c01's trap card, "hybrid", "jitter" and
  "versioned URL" in the c03 hard-problem map, "versioned URLs" in the news build. Rephrased in
  plain words.
- Diagram geometry: Instagram's GET /feed arrow crossed the User service and the Queue label;
  User service, Users DB and Feed service were nudged sideways (same boxes, same arrows). The
  bookstore's "event" label sat on the Queue box and the "profile" label crossed the GET /feed
  arrow: both labels dropped. Queue + workers and Search index swapped columns so no arrow
  passes through a box. The verifier now checks every arrow against every visible element and
  every arrow label against the stage edge and the elements.
- The c01 store scene named "wide-column" with no reason: added "spreads writes over many
  machines"; Redis gets "kept in memory, so very fast".
- Scenes over 90 words trimmed (c01-why, c01-picture, c01-build3, c01-build4, c03-build3,
  c04-build1, c05-build1, c06-build8, c07-build1, c07-build7, c08-build1, c10-build1, c10-build6).
- Source disagreement surfaced in c02-watch instead of hidden: the guide's method line uses 20
  feed views a day (≈ 115k reads/s) while its Instagram answer and HLD 1.2 use 10 (≈ 58k ≈ 60k).

Final size: 12 concepts, 125 scenes (why 11, picture 1, build 70, name 11, watchout 9, check 8,
recap 3, exam 12).
