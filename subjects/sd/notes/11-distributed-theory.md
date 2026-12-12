# 11 · HLD 7 · Distributed-systems theory

> Sources: Syllabus & Exam Guide HLD 7 (7.1–7.5); Practice Bank patterns A.25, A.32, A.33 and the written model answers for demo written Q8 (CAP) and Q9 (consistent hashing); demo MCQs Q14, Q17, Q18, Q19; portal quizzes Contest Placement Q7, SDSE Quiz Contest Q9, DB Sharding and Distributed Revision Q1–Q2, System Design Milestone Q11, Q13, Q22, Q25, Traffic/LB/Gateway Revision Q2, Q5.
> Exam weight evidence: the demo paper gives this block 4 MCQs (Q14 BASE, Q17 session routing, Q18 ring removal, Q19 never oversell = 8 marks) and 2 of the 10 written answers (Q8 CAP, Q9 consistent hashing). The diagram question asks "consistency or availability for each feature, with a reason".

## Big picture

When one app keeps its data on many machines in many cities, the copies must talk over a network, and networks break. This block is the theory of what to do then. CAP (Consistency, Availability, Partition tolerance) says that during a network split you must choose: refuse requests to stay correct (CP), or keep answering with possibly old data (AP). ACID (Atomicity, Consistency, Isolation, Durability) and BASE (Basically Available, Soft state, Eventually consistent) are the two families of promises databases make. Consistent hashing decides which server holds which key so that adding or removing one server moves only a small slice of the keys.

> **Analogy:** two branches of one bank lose their phone line. Either they refuse withdrawals until the line is back (CP), or they pay out and risk the balance going wrong (AP). [Guide 7.1]

## Concepts

### CAP theorem

**Plain meaning.** A distributed system keeps data on many machines (nodes) that cooperate over a network. A **network partition** happens when nodes are all running but cannot talk to each other (a cut cable, a router failure, a firewall rule). Each side still serves its own users, so their copies can drift apart.

**Statement.** In a distributed data store, when a network partition happens, you can keep only one of:

- **C, Consistency:** every read gets the latest write (or an error).
- **A, Availability:** every request gets a non-error response, maybe stale.
- **P, Partition tolerance:** the system keeps working while the network is split. This is not optional in a real network.

So the real choice during a partition is **CP** (keep consistency, give up availability: refuse or delay) or **AP** (keep availability, give up consistency: answer, maybe stale). With no partition, you get both C and A.

**Which to choose** (ask: is a wrong answer or no answer worse?):

| System | Choose | Why |
|---|---|---|
| Banking ledger, payments, wallet | CP | A wrong balance or double spend is unacceptable; better to reject or delay |
| Likes counter, view counts | AP | Showing 1,203 instead of 1,205 for a few seconds harms nobody; the app must stay up |
| Seat / ticket booking, flash-sale inventory | CP | Prevents double-booking and overselling |
| News feed, timeline, product reviews, DNS (Domain Name System) | AP | Slightly old content is fine |
| Login / auth, password change | CP (for credentials) | A revoked password or ban must apply everywhere |
| Deleting a post | Lean CP | A deleted (maybe sensitive) post must stop showing; at least converge quickly |

**Two edge cases from the revision quiz.**

- **One server with one database:** there is no second copy, so no partition can happen. CAP forces no trade-off (it describes distributed systems). Some texts call this "CA", but the quiz answer is "none, because there is no partition to tolerate".
- **Majority quorum:** 5 replicas; a change needs a majority, ⌊5/2⌋ + 1 = 3. A partition splits them 3 | 2. The group of 3 keeps accepting changes; the group of 2 refuses. Only one side can ever hold a majority, so this is how CP systems stay correct and still stay partly available.

> **Yaad rakho:** paisa, stock, seat, login → C. Likes, views, feed → A.

Exam tip: P is not something you "give up". A question asking which two properties a system chooses between during a partition wants **Consistency and Availability**.

### Strong vs eventual consistency

- **Strong consistency:** after a write completes, every reader sees it (single leader, synchronous replication, quorum reads). Slower, less available.
- **Eventual consistency:** replicas may differ for a while but converge if writes stop (asynchronous replication). Fast and available, but readers can see stale data.

> **Analogy:** a live phone call (everyone hears at once) vs a WhatsApp group (everyone sees the message, eventually). [Guide 7.2]

An availability-first (AP) system "may return stale data"; a consistency-first (CP) system makes some requests wait or fail.

### ACID vs BASE

**ACID** (SQL, Structured Query Language, transactions):

- **Atomicity:** all or nothing. A transfer of ₹200 from Asha (₹500) to Ravi (₹100) debits and credits, or neither. If the power fails after the debit, the transaction is rolled back, so the total stays ₹600 instead of dropping to ₹400.
- **Consistency:** rules always hold (balance never below 0).
- **Isolation:** concurrent transactions don't see each other's half-done work (two taps, one payment).
- **Durability:** once committed, it survives a crash or power loss.

**BASE** (many NoSQL, "Not only SQL", systems):

- **Basically Available:** the system answers even during failures.
- **Soft state:** data may change without new input as replicas sync.
- **Eventually consistent:** replicas converge over time.

| | ACID | BASE |
|---|---|---|
| Promise | correct, all or nothing | answers now |
| Reads | latest value | may be stale for a while |
| Found in | SQL databases | many NoSQL stores |
| Use for | banking, orders, bookings | feeds, likes, analytics at huge scale |

ACID trades availability and scale for correctness; BASE does the opposite.

> **Yaad rakho:** BASE = abhi jawab do, baad mein sab copies mil jaayengi.

Exam tip: the C in ACID (rules and constraints hold) is **not** the C in CAP (every read sees the latest write).

### Network partitions, double-booking and overselling

Demo Q19 scenario: stock of 1 item is stored on replicas A, B and C. A partition separates C from A and B. Buyer 1 reaches A; A and B process the sale and show stock 0. Buyer 2 reaches C, which still shows stock 1.

- If C keeps accepting (AP), both buyers get a confirmation: **overselling** (more sold than stock). With seats this is **double-booking** (two people on seat 14C).
- Correct handling (CP for the decrement): route all writes for that item to one leader or a majority quorum; the side that cannot reach the majority **rejects or queues** the purchase ("try again"). When the link heals, C learns stock is 0 and declines honestly.
- Inside one database: a transaction with a row lock, or a **conditional update**:

        UPDATE stock SET qty = qty - 1
        WHERE id = 7 AND qty > 0;

  If two buyers race, the second finds qty = 0, changes 0 rows, and is told "sold out". Seat holds with expiry come in HLD 10 (block 14).

"Accept now and reconcile later" and "replicate asynchronously" both confirm the sale first, so they still oversell.

### Consistent hashing and virtual nodes

**Why not hash(key) % N?** With modulo hashing, changing N (adding or removing one server) changes the answer for almost every key. Example (new numbers, recomputed): keys hashing to 22–29 on 4 servers vs 5 servers:

| hash | % 4 | % 5 | |
|---|---|---|---|
| 22 | 2 | 2 | stays |
| 23 | 3 | 3 | stays |
| 24 | 0 | 4 | moves |
| 25 | 1 | 0 | moves |
| 26 | 2 | 1 | moves |
| 27 | 3 | 2 | moves |
| 28 | 0 | 3 | moves |
| 29 | 1 | 4 | moves |

6 of 8 keys move. Over all keys, going 4 → 5 a key stays only if hash % 20 is 0, 1, 2 or 3, so 20% stay and **80% move**. For a cache that is a mass miss storm on the database; for a database it means moving most of the data.

**How consistent hashing works.**

1. Hash servers AND keys onto the same ring (0 … 2³²).
2. A key belongs to the first server found going clockwise (wrapping past the top).

Worked ring (new example, positions 0–99): servers A 10, B 35, C 60, D 85; keys 5, 20, 30, 45, 55, 70, 80, 92.

    A owns 5, 92      (92 wraps past 99 to A)
    B owns 20, 30
    C owns 45, 55
    D owns 70, 80

- **Remove C:** only C's keys (45, 55) move, to the next server clockwise (D). A's and B's keys stay. 2 of 8 keys moved, about 1/N.
- **Add E at 50:** only keys between E's predecessor (B, 35) and E move to E: key 45. 1 of 8 moved.

**Virtual nodes.** With one point per server, arcs are uneven: servers at 10, 20, 60 own 50%, 10% and 40% of the ring. Give each server many points (100–200 in practice). With three each (A 10, 55, 90; B 20, 45, 78; C 33, 67, 99) the shares become 33%, 33%, 34%. If B then fails, its three arcs go to the next point clockwise: one to C, two to A (A 56%, C 44%), so the load spreads instead of landing on one neighbour. Virtual nodes add: **even load**, **even redistribution on failure**, and **weights** (a server twice as powerful gets twice as many virtual nodes).

Used by DynamoDB, Cassandra, Memcached clients, CDN (Content Delivery Network) request routing and sharded caches. It also routes sessions so that game players stay on their server while servers are added (demo Q17).

> **Yaad rakho:** ghadi ki sui ki disha mein agla server: wahi malik.

## Worked examples

### Demo Q19: never oversell during a partition

Stock 1 on A, B, C; partition isolates C; A and B sell (stock 0); C gets a purchase with stale stock 1. The rule "never confirm more purchases than stock" means consistency first. Answer: **queue C's purchase until connectivity returns** (CP: C gives up availability for a while). "Process independently", "accept and reconcile later" and "replicate asynchronously" all confirm first and oversell.

### Demo Q18: removing server C from the ring

A, B, C, D on a ring, clockwise rule, C removed, no replication. Answer: **only keys previously owned by C need reassignment; they move to the next clockwise server.** "Every key reassigned" is % N; "all of B's keys move to D" is false (B's keys still reach B first); "C's keys are lost" is false (they get a new owner; only cached values are refetched from the database).

### Majority quorum 3 | 2 (DB Sharding and Distributed Revision Q2)

5 replicas, majority = 3. Split into 3 and 2. The group of 3 can still get 3 agreeing replicas → keeps accepting. The group of 2 cannot → refuses. Never both.

### Demo written Q8: CAP for a banking ledger and a likes counter

Model answer (definition → how it works → example → trade-off):

CAP: a distributed data store can guarantee at most two of Consistency (every read sees the latest write), Availability (every request gets a non-error response) and Partition tolerance (keeps working when the network splits nodes). Partitions are unavoidable, so in practice the choice during a partition is C or A. Banking ledger → CP: balances must never be wrong or double-spent, so during a partition it is better to reject or delay a transaction than to show stale data. Likes counter → AP: the app must stay up and a count off by a few for some seconds harms no one; replicas converge later (eventual consistency).

### Demo written Q9: consistent hashing vs mod N, and virtual nodes

Model answer:

Consistent hashing places both servers and keys on a circular hash space (a ring); each key is stored on the first server found moving clockwise from the key's position. With hash(key) mod N, changing N (adding or removing one server) changes the result for almost every key, so nearly all data moves or the cache misses all at once. With consistent hashing, adding a server only takes the keys between it and its predecessor, and removing a server moves only that server's keys to the next server clockwise: about 1/N of keys move. Virtual nodes give each physical server many positions on the ring. This evens out the load (no server owns a huge arc), spreads a failed server's keys across many servers instead of overloading one neighbour, and allows weighting (a stronger server gets more virtual nodes). Used in Cassandra, DynamoDB and distributed caches.

## How it is asked

- **MCQ, CP or AP (A.32):** a scenario during a partition. "Refuses transactions rather than risk a wrong balance" → CP (Contest Placement Q7). "Both nodes keep accepting writes behind a firewall" → AP (SDSE Quiz Contest Q9). "Chooses availability over consistency" → may return stale data (Milestone Q22). "Must choose between which two?" → Consistency and Availability (Milestone Q11).
- **MCQ, edge cases (A.32):** one server + one database → no trade-off; 5 replicas, majority, 3 | 2 → 3 keep working, 2 refuse.
- **MCQ, ACID/BASE (A.33):** "BASE deliberately favours" → availability now, replicas converging later (Demo Q14). "Fully completed or completely rolled back" → atomicity (Milestone Q13).
- **MCQ, overselling:** Demo Q19 (queue C's purchase).
- **MCQ, consistent hashing (A.25):** ring removal (Demo Q18), "% N and a node is added" → nearly all keys remapped (Milestone Q25), main advantage → minimises key redistribution (Traffic/LB Revision Q2), one server gets too many keys → virtual nodes (Traffic/LB Revision Q5), keep players on the same server while scaling → consistent hashing for routing (Demo Q17).
- **Written (AI-evaluated, short answer):** Q8 CAP with ledger and likes; Q9 consistent hashing. Write 5–8 lines in four steps: definition → how it works → example → trade-off.
- **Diagram question:** part 3 asks "consistency or availability for each feature, and why": state C or A per feature with a reason.

## Exam recipe

**CP or AP?**
1. Is there a partition (nodes up but cannot talk)? If no partition, CAP forces nothing.
2. Ask: is a wrong answer or no answer worse for this feature?
3. Money, stock, seats, login, deleting content → CP. Likes, views, feeds, reviews, DNS → AP.
4. Write the letter and a one-line reason.

**Majority quorum.** Majority of N = ⌊N/2⌋ + 1. The side with at least that many keeps working; the other refuses.

**Ring question.**
1. Sort the servers by position.
2. Each key → first server at or after it, clockwise; wrap past the top to the first server.
3. Remove X → only X's keys move, to the next server clockwise. Add Y → only keys between Y's predecessor and Y move, to Y.
4. Uneven arcs or overloaded neighbour → virtual nodes.

**Written answer (Q8 or Q9).** Definition → how it works → example → trade-off; name a real system (Cassandra, DynamoDB) or a real feature (ledger vs likes).

## Traps

- "Choose between Consistency and Partition tolerance" → wrong; P is not optional, the choice is C or A.
- "A single server must be CA" → the quiz wants "none, there is no partition to tolerate".
- Confusing ACID's C (rules hold) with CAP's C (latest value on every read).
- "Accept the purchase and reconcile later" or "replicate asynchronously" during a partition → still oversells.
- "Only a few keys move" with hash % N → wrong; nearly all keys move (80% for 4 → 5).
- Ring removal: "every key is reassigned" (that is % N), "B's keys move to D" (B's keys don't change owner), "C's keys are lost" (they get a new owner; only cached values are refetched).
- Virtual nodes are not replication: they spread ownership, they don't copy every key.
- An AP system still answers; "the system stops responding" is CP behaviour on the cut-off side.

## Practice

1. During a partition, a seat-booking service in region 2 cannot reach the leader. Should it accept bookings? Which CAP choice is that?

<details><summary>Answer</summary>

No. It should reject or queue the booking ("try again"), because two people could get the same seat (double-booking). Refusing to stay correct is CP.

</details>

2. A ring has servers P at 20, Q at 50, R at 80 (positions 0–99). Keys: 10, 30, 60, 90. Who owns each key? Then Q is removed: which keys move, and where?

<details><summary>Answer</summary>

10 → P, 30 → Q, 60 → R, 90 → P (wraps past 99 to P at 20). Remove Q: only key 30 moves, to the next server clockwise, R. 1 of 4 keys moves.

</details>

3. 7 replicas need a majority. A partition splits them 4 | 3. What happens?

<details><summary>Answer</summary>

Majority of 7 = ⌊7/2⌋ + 1 = 4. The group of 4 keeps accepting changes; the group of 3 refuses until the partition heals.

</details>

4. Keys hash to 40, 41, 42, 43 on 4 servers (hash % 4). A fifth server is added (hash % 5). How many keys move?

<details><summary>Answer</summary>

% 4 gives 0, 1, 2, 3; % 5 gives 0, 1, 2, 3. None move, because 40–43 % 20 are 0–3. This is the lucky 20%; over all keys about 80% move. (A trick question: always compute.)

</details>

5. Write the four-step answer: "Compare ACID and BASE, with one use of each."

<details><summary>Answer</summary>

ACID (Atomicity, Consistency, Isolation, Durability) guarantees that transactions are all-or-nothing, keep data valid, don't interfere with each other and survive crashes. BASE (Basically Available, Soft state, Eventually consistent) favours staying available and scaling out, letting replicas converge over time. Use ACID for banking and orders (a transfer must fully happen or not at all); use BASE for feeds, likes and analytics. Trade-off: ACID gives up availability and scale for correctness; BASE does the opposite.

</details>

## One-day revision

- **Network partition:** nodes up, cannot talk (cut link, firewall). Both sides keep serving.
- **CAP (Consistency, Availability, Partition tolerance):** during a partition keep C (every read latest or error) or A (every request a non-error answer, maybe stale). P is not optional → CP or AP. No partition → both.
- **CP:** banking, payments, wallet, seats, flash-sale stock, login, (lean) deleting a post. **AP:** likes, views, feeds, reviews, DNS.
- **Edge cases:** one server + one DB → no trade-off. Majority quorum ⌊N/2⌋+1: 5 → 3; 3 | 2 split → 3 accept, 2 refuse.
- **Strong vs eventual:** strong = every reader sees a completed write (sync, slower); eventual = copies converge later (async, fast, may be stale).
- **ACID:** Atomicity (all or nothing: ₹500 → ₹300 then crash → rolled back, total stays ₹600), Consistency (rules hold), Isolation (no interference), Durability (survives crash).
- **BASE:** Basically Available, Soft state, Eventually consistent → availability now, converge later. ACID's C ≠ CAP's C.
- **Overselling / double-booking:** AP on a scarce item. Fix: CP for the decrement, single leader or quorum, cut-off side queues or rejects; `UPDATE stock SET qty = qty - 1 WHERE id = 7 AND qty > 0`.
- **% N:** N changes → nearly all keys move (22–29: 6 of 8; 4 → 5 overall 80%) → miss storm.
- **Consistent hashing:** servers + keys on a ring; key → first server clockwise; remove → its keys to the next clockwise; add → takes keys from one neighbour; ~1/N move.
- **Virtual nodes:** many points per server → even load (50/10/40 → 33/33/34), failure spread (B's arcs → A and C), weights.

## Two-hour revision

- CAP: partition → CP (refuse, stay correct) or AP (answer, maybe stale). Money/stock/seats/login → CP; likes/feeds → AP. Always add the reason.
- One server → no trade-off. 5 replicas, 3 | 2 → 3 work, 2 refuse.
- BASE favours availability now, convergence later (Demo Q14). Atomicity = fully done or rolled back.
- Demo Q19: queue C's purchase; never "accept and reconcile later".
- % N remaps nearly all keys; ring moves only the removed server's keys to the next clockwise (Demo Q18); main advantage = minimises redistribution; uneven ring → virtual nodes.
- Written Q8 and Q9: definition → how → example → trade-off.

## Thirty-minute revision

- Partition → choose C or A, never "C or P".
- Money, stock, seats, login → CP. Likes, views, feeds → AP.
- Single server: no partition, no trade-off. Quorum 5 → 3; group of 3 works.
- BASE = available now, eventually consistent. ACID's C ≠ CAP's C.
- Scarce item in a partition: queue or reject on the cut-off side.
- hash % N: nearly all keys move. Ring: only the removed server's keys move, to the next clockwise.
- Virtual nodes: even load, failure spread, weights.
