# 12 · HLD 8 · Messaging

> Sources: Syllabus & Exam Guide HLD 8 (§8.1 why a message queue, §8.2 queue vs publish/subscribe) [guide p7_hld8_10], Practice Bank Part B demo Q10 and the variant "Queue vs pub/sub?" [pr_written], checklist and last-hour sheet [p9_traps_checklist].
> Exam weight evidence: Demo contest Section 3, written Q10 (the same number in the Practice Bank): "Why put a message queue (Kafka, RabbitMQ, SQS) between two services? Give two benefits and one new problem it introduces." AI-evaluated short answer, part of the 30-mark HLD section. No MCQ pattern of its own (A.1–A.35 has none for HLD 8). Pub/sub fan-out returns in the design problems (block 15: live scores, Instagram feed).

## Big picture

When one service calls another directly and waits (a synchronous call), the two live or die together: if the Email service is down, placing an order fails; if the work is slow, the user waits. A **message queue** puts a durable buffer between them. The **producer** (Order service) drops a **message** in the queue and moves on; the **consumer** (Email service) takes messages out at its own pace. This gives **decoupling** and **absorbs traffic spikes**, plus retries and independent scaling. The price: delivery is usually **at-least-once**, so consumers must be **idempotent**, and ordering can break unless you choose a good **partition key**. A **queue** gives each message to one consumer; **publish/subscribe** gives every subscriber its own copy.

> **Analogy:** A restaurant order rail. Waiters pin order slips on a rail; cooks take them when free. The waiter doesn't stand at the stove waiting, and a rush of 50 orders just makes the rail longer instead of crashing the kitchen [guide 8.1].

> **Yaad rakho:** Queue = decouple + absorb spikes; problem = duplicates (fix: idempotent consumer) aur ordering (fix: partition key).

## Concepts

### Why a message queue: decoupling and absorbing spikes

**Plain meaning.** A message queue (Kafka, RabbitMQ, SQS = Amazon Simple Queue Service) stores messages on disk between two services. The producer puts a message in and continues; the consumer processes it later. Work becomes **asynchronous** (hand off and move on) instead of synchronous (call and wait).

| Benefit | Meaning | Example |
|---|---|---|
| Decoupling | Producer doesn't need to know who consumes, or whether they are up right now | Order service keeps working while Email service is down; mails go out when it recovers |
| Absorbing traffic spikes (load levelling) | Queue buffers bursts; consumers drain at a steady rate | Sale at 12:00: 50k orders/min queued, workers process 5k/min without the DB falling over |
| Faster response | Slow work leaves the request path | "Upload received" returns at once; video transcoding runs later |
| Reliability / retries | Message stays in the queue until acknowledged; failed ones are retried or sent to a dead-letter queue | Payment-webhook processing survives a consumer crash |
| Independent scaling | Add consumers when the queue grows | Fan-out workers scaled by queue length |

[guide 8.1 table]

**The spike, worked (guide numbers).** 50,000 orders arrive in the 12:00 minute; workers safely process 5,000 a minute. Without a queue the database gets 50,000 ÷ 5,000 = 10 times its limit. With a queue: 45,000 waiting at 12:01, 40,000 at 12:02, 25,000 at 12:05, empty at 12:10 (50,000 ÷ 5,000 = 10 minutes). The waiting messages are the **backlog**; how far consumers are behind is the **consumer lag**.

> **Exam tip:** A queue helps with **bursts**; it does not add capacity. If arrivals stay above the work rate (6,000/min in, 5,000/min out), the backlog grows by 1,000 a minute forever. Fix: add consumers (independent scaling). Doubling to 10,000/min clears the 50,000 burst in 5 minutes.

### Duplicates, ordering and idempotent consumers

**Acknowledgement and at-least-once.** The queue keeps a message until the consumer sends an **ack** ("done"). If no ack arrives in time, the queue redelivers the message. So a message is never lost, but it can arrive twice: **at-least-once delivery** [guide 8.1].

**Duplicates.** A consumer processes "charge ₹500", crashes before acknowledging, and gets the same message again → double charge (₹1,000) or double email.

**Fix: idempotent consumer.** An operation is **idempotent** if doing it many times has the same effect as doing it once (a lift button). Keep a table of processed message IDs; before acting, check it; if the ID is there, skip the work and just ack. Save the ID in the same database transaction as the work (or use a unique constraint), otherwise a crash between "charge" and "save ID" leaves a gap.

**Ordering.** With many partitions or consumers, "order created" may be processed after "order cancelled" → the order ends up active. Kafka keeps order only **within a partition** → use the entity ID (`order_id`) as the **partition key**, so all events of one order go to one partition, in order. Or add sequence numbers / version checks and ignore older events [guide 8.1].

**Other costs** [guide 8.1]:

- Eventual consistency and delay: the result is not visible immediately.
- Extra infrastructure to run and monitor (queue length, consumer lag).
- Harder debugging.
- **Poison messages** (fail every time) need a **dead-letter queue**.

### Queue vs pub/sub

| | Point-to-point queue | Publish / subscribe (topic) |
|---|---|---|
| Who gets a message | Exactly one consumer (competing consumers share the work) | Every subscriber gets its own copy |
| Analogy | Bank token queue: each token served by one counter | YouTube upload notification to all subscribers / a radio broadcast |
| Use | Distribute jobs: resize images, send each email once | One event, many reactions: "OrderPlaced" → inventory, email, analytics, loyalty |
| Tools | SQS, RabbitMQ queue | Kafka topics (consumer groups), SNS, RabbitMQ fanout, Redis pub/sub |

[guide 8.2]

SNS = Amazon Simple Notification Service. One message turning into many copies is **fan-out**. Pub/sub is the system-level version of the **Observer pattern** (block 04). Kafka supports both: every consumer group gets every message (pub/sub), and inside one group the members share the messages (queue).

## Worked examples

### Demo written Q1: why a message queue (model answer)

Question: "Why put a message queue (Kafka, RabbitMQ, SQS) between two services? Give two benefits and one new problem it introduces." [Demo contest Section 3; Practice Bank B demo Q10]

Write it in the 4-step shape (definition → how it works → example → trade-off), 5–8 lines:

> A message queue lets the producer service put a message in a durable buffer and continue, while the consumer processes it at its own pace. **Benefit 1, decoupling:** the producer doesn't wait for or even know the consumer; if the consumer (e.g. Email service) is down, messages wait in the queue and nothing is lost. **Benefit 2, absorbing spikes:** a burst of orders during a sale just grows the queue, and workers drain it steadily instead of the downstream service or DB crashing (also gives retries and independent scaling). **New problem: duplicates.** Delivery is at-least-once, so a consumer that crashes before acknowledging gets the message again and could charge or email twice; consumers must be idempotent (track processed message IDs). Ordering can also break across partitions, so use the entity ID as the partition key. [pr_written DEMO Q10]

### The sale spike, minute by minute (guide 8.1 numbers)

    arrivals: 50,000 in 12:00–12:01, then none; workers: 5,000 per minute
    12:01  waiting 45,000
    12:02  waiting 40,000
    12:05  waiting 25,000
    12:10  waiting 0        (50,000 ÷ 5,000 = 10 minutes)

### Duplicate charge and the idempotent fix (new example)

    without idempotency:  A takes m7 → charges ₹500 → crash before ack
                          queue redelivers m7 → B charges ₹500   → ₹1,000 ✗
    with idempotency:     processed = {m5, m6}
                          A: m7 not in set → charge ₹500 + add m7 (one transaction) → crash before ack
                          B: m7 in set → skip, ack                                   → ₹500 ✓

### Variant: queue vs pub/sub (model answer)

> In a point-to-point queue each message is consumed by exactly one consumer; many workers compete to share the load (image resizing, sending each email once). In publish/subscribe a message published to a topic is delivered to every subscriber, each getting its own copy, so one event triggers many independent reactions (OrderPlaced → inventory, email, analytics). Queue = work distribution; pub/sub = event broadcast (Kafka consumer groups support both). [pr_written variant]

## How it is asked

- **Written (demo Section 3, Q10):** "two benefits and one new problem". AI-evaluated: it looks for the terms (decoupling, absorbing spikes / load levelling, at-least-once, duplicates, idempotent consumer, ordering, partition key), an example for each benefit, and a fix for the problem.
- **Likely written variants:** queue vs pub/sub; "what is idempotency and why does it matter for retries" (block 14 covers the API side).
- **MCQ forms to expect (no past MCQ yet):** pick the benefit from a story (consumer down but orders work → decoupling; sale burst → absorbing spikes); a crash before ack → duplicate → idempotent consumer; "created after cancelled" → partition key = entity ID; "each job once" → queue, "every service reacts" → pub/sub.
- **Design problems (block 15):** pub/sub fan-out behind live scores and feeds; queues in front of slow work (transcoding, notifications).

## Exam recipe

**Written "why a queue" answer (5 lines):**

1. Definition: producer puts a message in a durable queue and moves on; consumer processes at its own pace.
2. Benefit 1, decoupling + example (Email service down, nothing lost).
3. Benefit 2, absorbing spikes + numbers (sale: 50k/min queued, 5k/min drained); mention retries and independent scaling.
4. Problem: at-least-once → duplicates (crash before ack) → fix: idempotent consumer (processed message IDs).
5. Also: ordering → partition key = entity ID; delay (eventual consistency).

**Queue or pub/sub?**

1. Should each message be handled once, by any one worker? → queue (competing consumers).
2. Should several different services all react to the same event? → pub/sub (topic, subscribers, fan-out).

## Traps

- "The queue makes the email faster": no. It makes the **order** fast; the email arrives later (delay, eventual consistency).
- "A queue guarantees exactly-once processing": no. The usual guarantee is **at-least-once**; duplicates are handled in the consumer.
- "A queue fixes a permanent overload": no. It absorbs **bursts**; for a steady overload add consumers.
- Naming a problem without its fix in the written answer: always pair duplicates → idempotent consumer, ordering → partition key.
- Saving the processed ID in a separate step after the work: a crash in between still double-charges; save it in the same transaction.
- Mixing up queue and pub/sub: queue = one consumer per message; pub/sub = a copy for every subscriber.
- Random or event-type partition keys break per-entity ordering; key by the entity's ID.

## Practice

1. Give two benefits of putting a message queue between an Order service and an Email service, each with an example.

    <details><summary>Answer</summary>

    Decoupling: the Order service does not wait for or know the Email service; if the Email service is down, messages wait in the queue and the emails go out when it recovers, while orders keep succeeding. Absorbing spikes: during a sale 50,000 orders a minute can be queued while workers process 5,000 a minute at a steady rate, so the database does not fall over; the backlog drains in 10 minutes.

    </details>

2. A burst of 30,000 jobs arrives in one minute and stops. Workers process 3,000 a minute from the start. When is the queue empty?

    <details><summary>Answer</summary>

    10 minutes after the burst starts (30,000 ÷ 3,000). After the first minute 27,000 are still waiting; they take 9 more minutes.

    </details>

3. A payment consumer charged a customer twice. Explain how it happened and how to prevent it.

    <details><summary>Answer</summary>

    Delivery is at-least-once: the consumer charged, then crashed before sending the acknowledgement, so the queue redelivered the message to another consumer, which charged again. Fix: an idempotent consumer. Store the IDs of processed messages; before acting, check the ID; if present, skip and just ack. Save the ID in the same transaction as the charge (or use a unique constraint).

    </details>

4. "Order created" was processed after "order cancelled", and the order came back to life. What went wrong, and what is the fix?

    <details><summary>Answer</summary>

    The two events went to different partitions or consumers and were processed in parallel, so the later event finished first. Kafka keeps order only within a partition. Use `order_id` as the partition key so all events of one order go to one partition and are processed in order (or use sequence numbers / version checks and ignore older events).

    </details>

5. OrderPlaced must update inventory, send an email and record analytics. Queue or pub/sub? Why?

    <details><summary>Answer</summary>

    Pub/sub. Each of the three services must receive every OrderPlaced event, so each subscribes to the topic and gets its own copy (fan-out). A single queue would give each event to only one of them.

    </details>

## One-day revision

- **Message queue** (Kafka, RabbitMQ, SQS = Amazon Simple Queue Service): durable buffer between services. **Producer** puts a **message** and moves on; **consumer** takes it at its own pace. Synchronous = call and wait; asynchronous = hand off and continue.
- **Benefits:** decoupling (consumer down → messages wait, nothing lost; producer doesn't know the consumer); absorbing spikes / load levelling (50k/min queued, 5k/min drained → empty in 10 min); faster response (transcoding later, "Upload received" at once); reliability/retries (kept until ack; dead-letter queue); independent scaling (add consumers when the queue grows).
- **Backlog** = messages waiting; **consumer lag** = how far behind consumers are. A queue absorbs bursts, not a permanent overload.
- **Ack** = consumer's "done"; queue deletes only after it → **at-least-once** → crash before ack → **duplicate** (double charge, double email).
- **Idempotent** = many times same effect as once (lift button). **Idempotent consumer** = check processed message IDs before acting; save the ID with the work in one transaction.
- **Ordering:** parallel consumers / partitions can reorder ("created" after "cancelled"). Kafka orders only within a **partition** → **partition key** = entity ID (`order_id`); or sequence numbers / version checks.
- **Other costs:** delay (eventual consistency), extra infrastructure to monitor (queue length, consumer lag), harder debugging, poison messages → dead-letter queue.
- **Queue vs pub/sub:** point-to-point queue → exactly one consumer per message (competing consumers; resize images); pub/sub → every subscriber gets a copy (OrderPlaced → inventory, email, analytics, loyalty; fan-out). Tools: SQS / RabbitMQ queue vs Kafka topics, SNS (Amazon Simple Notification Service), Redis pub/sub. Pub/sub = Observer pattern at system level.

## Two-hour revision

- Written Q1 answer: definition → decoupling (+ Email-down example) → absorbing spikes (+ 50k/5k numbers) → duplicates from at-least-once → idempotent consumers (processed IDs); ordering → partition key.
- Queue = one consumer per message (work distribution); pub/sub = every subscriber gets a copy (event broadcast).
- Traps: the email is not faster, the order is; not exactly-once; queues absorb bursts, not steady overload.

## Thirty-minute revision

- Queue: producer → queue → consumer; producer moves on.
- Two benefits: decoupling, absorbing spikes (load levelling).
- Extras: faster response, retries, independent scaling.
- Problem: at-least-once → duplicates → idempotent consumer (check message ID).
- Ordering → partition key = `order_id`.
- Queue = one consumer; pub/sub = all subscribers (fan-out).
