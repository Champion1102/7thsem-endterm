# System Design block 12 (HLD 8 · Messaging) walkthrough v2: plan

Written before any JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/system-design/walk-brief.md`. Binding rules: `research/walkthrough-v2/spec.md`.
Content checklist: `sources/system-design/guide/p7_hld8_10.html` §8.1–8.2 and
`pr_written.html` demo Q1. Every number is recomputed in `verify_walk.mjs`.

## 1. What the exam asks

- **Demo written Q1** (`sources/system-design/portal/demo-contest-coding-sections.md`,
  Section 3 item 10, AI-evaluated): "Why put a message queue (Kafka, RabbitMQ, SQS)
  between two services? Give two benefits and one new problem it introduces." The model
  answer (`pr_written.html` DEMO Q1): definition, decoupling, absorbing spikes (plus
  retries and independent scaling), the new problem duplicates (at-least-once → idempotent
  consumers), and ordering (partition key).
- **No MCQ pattern** of its own in the Practice Bank (`pr_mcq_hld.html` has A.1–A.35; none
  is HLD 8). The checklist (`p9_traps_checklist.html`) lines: "Queue: decouple + absorb
  spikes; brings duplicates, ordering" and "Queue = one consumer; pub/sub = all subscribers".
- **Likely variant** (`pr_written.html`, "Queue vs pub/sub?"). Pub/sub also feeds block 15
  (fan-out for Instagram, live scores).
- Demo Q19 (block 11) answers "queue C's purchase until connectivity returns": the word
  queue appears there in its everyday sense; not taught here.

## 2. The beginner's starting point

They know HTTP requests, a server calling a database, and from blocks 05–11 load
balancers, caches, replication and CAP (eventual consistency). They have never seen two
services talk through a middle box. They think of one request = one chain of calls that
all finish before the user sees "OK".

## 3. Concepts (teaching order, prerequisite in brackets)

1. c01 What a message queue is (HTTP request, services)
2. c02 Decoupling and a faster response (c01)
3. c03 Absorbing spikes: load levelling (c01)
4. c04 Acknowledgements, at-least-once delivery and duplicates (c01)
5. c05 Idempotent consumers (c04)
6. c06 Ordering, partition keys and the other costs (c01, c04)
7. c07 Queue vs publish/subscribe (c01)
8. c08 Writing demo Q1 and its variant (all)
9. c09 Recap and exam card

## 4. Per concept

**c01.** Core: the sender drops a note in a box in the middle and moves on; the receiver
takes notes when it is free. Analogies considered: post box, restaurant order rail (the
guide's), bank token machine. Pick the order rail (guide 8.1). Build: Order service drops
#101, #102, #103 into a row of slots, says OK to the user at once; Email service takes
#101 later and the rest shift up (first in, first out). Name: message queue, message,
producer, consumer; Kafka, RabbitMQ, SQS (Amazon Simple Queue Service). Trap: none yet.

**c02.** Core: the producer neither waits for nor knows about the consumer. Build 1: Email
service goes down (rose); orders still return OK; notes wait; on recovery they drain.
Build 2: video upload returns "Upload received" at once; transcoding happens later. Name:
synchronous call, asynchronous, decoupling. Watch out: decoupled does not mean the email is
faster; the email arrives later (delay, eventual consistency). Check (new): what happens
to orders while the Email service is down for 10 minutes.

**c03.** Core: the queue grows during a burst; workers drain at their own steady rate.
Numbers (guide 8.1): 50,000 orders in the 12:00 minute, workers 5,000 a minute → 45,000
waiting at 12:01, 40,000 at 12:02, empty at 12:10; without a queue the database gets 10
times what it can take. Name: load levelling, backlog, consumer lag. Watch out: a queue
does not add capacity; if arrivals stay above 5,000/min forever the backlog never ends:
add consumers (independent scaling), doubling clears it in 5 minutes. Check (new):
30,000 jobs in one minute, 3,000 a minute → empty 10 minutes after the burst starts.

**c04.** Core: the queue keeps a message until the consumer says "done"; if "done" never
comes the queue hands it out again. Build 1: normal ack. Build 2: Worker A charges ₹500,
crashes before "done"; the queue gives m7 to Worker B; ₹1,000 charged. Name:
acknowledgement, at-least-once delivery, dead-letter queue, poison message. Watch out:
"the queue guarantees exactly once" is the trap: duplicates are the price of never losing.

**c05.** Core: make the second delivery harmless. Picture: a lift button. Build: a list of
done IDs {m5, m6}; m7 not found → charge, save m7 (same transaction) → crash before ack →
m7 again → found → skip, ack. ₹500 total. Name: idempotent, idempotent consumer. Watch
out: saving the ID in a separate step after the charge leaves a gap. Check (new): welcome
email sent twice → store processed IDs.

**c06.** Core: parallel consumers can reorder messages. Build 1: "created" and "cancelled"
for order #42 land on two consumers; the fast one finishes "cancelled" first; the order
ends active. Build 2: partition by order ID: both #42 messages go down one lane, in order.
Name: partition, partition key; also sequence numbers / version checks. Watch out: the
other costs: delay, extra infrastructure, watching queue length and lag, harder debugging.
Check (new): which key keeps an order's events in order.

**c07.** Core: queue = each message to one consumer; pub/sub = every subscriber gets a copy.
Build 1: 6 jobs over 3 workers, 2 each. Build 2: one OrderPlaced copied to 4 subscribers
(inventory, email, analytics, loyalty). Name: point-to-point queue, competing consumers,
publish/subscribe, topic, subscriber, fan-out; tools; Observer pattern at system level.
Watch out: table (who gets it, analogy, use, tools); Kafka consumer groups do both.
Check (new): resize each photo once → queue.

**c08.** The written answer, built line by line in the 4-step shape (definition → how it
works → example → trade-off), then the pub/sub variant as a second exam scene.

## 5. Try-it widgets

None. The engine's widgets are compiler widgets (tokenizer, regex, dfa, grammar); none
fits a queue. The checks carry the practice; the quiz bank has 14 more.

## 6. How the block ends

c08 builds the full model answer of demo Q1 from the parts the learner has already seen
(worked example), then a variant answer (queue vs pub/sub) in the same shape. The recap
and exam card list the two benefits, the one problem and its fix, and point at the PDFs.

## 7. Phase D: cold self-review (fixes made)

Read `walk.json` cold, scene by scene (text, stage labels, checks). Fixed:

- c01-exam used "durable" with no plain reading; it now says "durable queue (kept safely
  on disk)".
- c06-why said "orders item #42" while every later scene says "order #42"; now "places
  order #42 ... cancels it", so the number is the order everywhere.
- c08-build and c08-exam1 stage lines used "B1"/"B2" shorthand that is never explained;
  now "benefit 1:" / "Benefit 2,".
- "50k / 5k" on stage labels (c03-exam, c08) replaced by 50,000 and 5,000, the form used in
  the text.
- c07-name had six marked terms (spec max five); split into c07-name1 (point-to-point
  queue, competing consumers, with the bank-token analogy) and c07-name2 (pub/sub, topic,
  subscriber, fan-out, with the YouTube analogy).
- c04-exam named "idempotent consumers" before c05 teaches the word; it now says "a
  consumer that makes the repeat harmless, explained next".
- c06-check said "Kafka topic" before c07 names topic; now "go to Kafka, split into 12
  partitions".
