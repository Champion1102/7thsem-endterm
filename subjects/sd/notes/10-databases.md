# 10 · HLD 6 · Databases

> Sources: Syllabus & Exam Guide "HLD 6 · Databases and storage" (6.1–6.4, worksheet picks, scaling ladder); Practice Bank A.29 (indexes and choosing a database), A.30 (replication and replication lag), A.31 (partitioning and sharding); written model answers "DEMO Q7" (replication), "SQL vs NoSQL", "Range-based sharding and hotspots", "Indexes"; Demo contest Q13 and Section 3 written Q7; portal quizzes "Database Design Revision" Q1–Q5, "Contest Placement" Q6 and Q10, "SDSE Quiz Contest" Q10, "System Design Milestone" Q3, Q8, Q24, Q25.
> Exam weight evidence: Demo MCQ Q13 (too many indexes, 2 marks); Demo written Q7 (leader–follower replication, lag and one user-visible bug; AI-evaluated, part of the 30 HLD marks); 2 placement-contest MCQs (Q6 read-your-writes, Q10 range → hash sharding); 5 database revision MCQs; 3 milestone MCQs; the diagram question grades "DB choice with a reason".

## Big picture

Every app keeps its data in a database (DB), and at scale the database is usually the first thing to break. This block answers four questions: which kind of database to pick (SQL or one of the NoSQL families), how to find rows fast (indexes, and their cost on writes), how to survive a dead machine and heavy reads (replication, and the lag bugs it brings), and how to handle more writes or data than one machine can take (sharding, and its hotspots). One line sums it up: **indexes speed reads and slow writes; replicas scale reads and cause lag bugs; shards scale writes and cause hotspots.**

> **Analogy:** a school library. The catalogue at the front is the index; photocopies of popular books in every classroom are replicas (always a little behind the original); splitting the books across several branch buildings is sharding.

> **Yaad rakho:** index → read tez, write slow; replica → read scale, lag bug; shard → write scale, hotspot.

## Concepts

### SQL vs NoSQL and choosing a database

- **SQL databases** (relational: PostgreSQL, MySQL; SQL = Structured Query Language) keep data in **tables** with a fixed **schema** (the set of columns), link tables with **joins**, and give **ACID transactions** (all-or-nothing groups of steps; block 11 explains Atomicity, Consistency, Isolation, Durability) with strong consistency. They scale mainly **vertically plus read replicas**; sharding them is manual and hard.
- **NoSQL** ("Not only SQL") stores have a flexible schema, are built for **horizontal scale** and huge write volume, and usually offer eventual or tunable consistency (BASE, block 11). Four families:
  - **document** (MongoDB): each record is a self-contained document whose fields may differ;
  - **key-value** (Redis, DynamoDB): look up a value by its exact key, often with a TTL (time to live) expiry;
  - **wide-column** (Cassandra): massive write streams, time series, logs;
  - **graph** (Neo4j): nodes and edges, so "friends of friends" is a cheap walk.
- **Use SQL for** money, orders, bookings, users and follows, inventory: anything needing transactions and relations. **Use NoSQL for** posts/feeds at scale, logs, sensor time series, sessions, carts, catalogues with varying fields, social graphs.
- **Worksheet picks** [Guide 6.1]: payments → SQL; doctor profiles with varying fields → document; OTP (one-time password) with 5-minute expiry → key-value (Redis with TTL); heart-rate stream from 2 lakh watches → wide-column (Cassandra); referral network → graph.
- **Exam tip:** size alone never decides. A 50-million-row orders table still needs transactions, so it stays SQL. Always write the reason next to the choice.

### Indexing: faster reads, slower writes

- **Plain meaning:** an **index** is a sorted helper structure on a column that lets the database jump to matching rows instead of reading every row (a **full table scan**).

> **Analogy:** the index at the back of a textbook: sorted A–Z, so you find "photosynthesis → p. 214" and open page 214 directly.

- **B-tree:** the usual index structure, a balanced tree of boxes each holding many sorted keys. A lookup steps down a few levels: about **log₂ N** comparisons, **20 for a million rows**, about 26 for 50 million, and only 3–4 levels deep because each box holds hundreds of keys (Database Design Revision Q1: "stepping down a few index levels").
- **Cost:** every INSERT / UPDATE / DELETE must also update **every** index on the table → slower writes and more disk. One insert into a table with 4 indexes = 1 row write + 4 index writes = 5 writes. Too many indexes = slow writes, wasted storage, and the query optimiser may pick a poor index (Demo Q13).
- **What to index:** columns used in the `WHERE`, `JOIN` and `ORDER BY` of frequent queries. Skip rarely searched or constantly updated columns (long notes, flags that flip on every update).
- **Composite index** (status, created_at): sorted by status first, then by date inside each status, like a phone book sorted by surname then first name. It helps `status = X` and `status = X AND date range` (the best case), but **not date alone** (the dates are scattered across the status blocks). Same for (city, date): city ✓, city + date ✓, date alone ✗. The first column is the **leftmost column**.

### Replication, replication lag and read-your-writes

- **Leader–follower replication:** all **writes go to the leader** (primary); it streams changes to **followers** (replicas), which **serve reads**. Benefits: scales reads (add followers), high availability (**failover**: promote a follower if the leader dies), backups and copies in other regions.

> **Analogy:** a teacher (leader) writes on the board; students (followers) copy it into notebooks a moment later.

- **Replication scales reads, not writes:** every write still hits the one leader. Write-bound → shard.
- **Replication lag** = the delay before a follower has a write the leader already has (usually milliseconds, seconds under load).
- **Asynchronous** replication: the leader replies "saved" at once and copies later → fast writes, but if the leader crashes right after acknowledging, the write can be **lost on failover**. **Synchronous**: the leader waits for a follower to confirm → no loss, but every write waits (Database Design Revision Q5).
- **User-visible bugs from lag:**
  - **Read-after-write (read-your-own-writes):** you edit your profile or post a comment, the reload reads a stale follower, and your change "disappeared"; you may submit it again.
  - **Double booking:** a booked appointment still shows free on a stale follower.
  - **Monotonic reads broken:** refreshes jump between followers, so a comment appears, vanishes, appears.
- **Fixes:** read your own recent writes from the leader (for example for 10 s after you write, or anything you own); stick a user to one replica; read critical data (balance, seat status) from the leader; wait until the follower has caught up to the write's position.
- **Exam tip:** "missing for a second after reload" = a lagging follower, not the CDN or a dropped index (Database Design Revision Q4).

### Sharding: range vs hash, hotspots, rebalancing

- **Partitioning** = splitting a big table into smaller parts (Milestone Q3). **Sharding** = putting those parts on different database servers (Milestone Q8), like splitting a library's books across branches. The **shard key** decides where each row goes; pick it so most queries need **one** shard, otherwise they **scatter-gather** across all shards.

| Strategy | How | Pro | Con |
|---|---|---|---|
| Range-based | ids 1–1M → shard 1, 1M–2M → shard 2; or A–M / N–Z; or by date | Range queries stay on one shard | Hotspots: new ids/dates all go to the last shard |
| Hash-based | hash(key) mod N | Even spread | Range queries hit all shards; changing N moves most keys |
| Directory / geo | lookup table, or by city/region | Flexible, data near users | Lookup is a bottleneck; uneven (Mumbai = hot shard) |

- **Hotspot / hot partition:** one shard gets far more traffic than the others (a celebrity user, the newest range, one big city) (Milestone Q24). Fix: a better shard key (hash of user_id rather than city), split the hot shard, add a random suffix to hot keys.
- **Rebalancing:** moving data when you add shards. With hash mod N, going from 4 to 5 shards moves about **80%** of keys (a key stays only when id mod 4 = id mod 5, 1 time in 5). Consistent hashing (block 11) moves only about 1/N.
- **Scaling ladder** (in this order): index → cache → read replicas → vertical upgrade → partition → **shard last** (it makes joins, transactions and schema changes hard).

## Worked examples

### Indexes: count the writes (new example)

Table `orders` with indexes on user_id, status, created_at and city.

    INSERT order #81 (user 7, paid, 13-Dec, Pune)
    1 write  → the orders table
    4 writes → index user_id, index status, index created_at, index city
    total    = 5 writes for one insert

Reads that filter on those columns are about log₂ N steps instead of N; the price is paid on every write.

### Composite index (status, created_at) (new example rows)

    pos  status     created_at
    1    cancelled  02-Dec
    2    cancelled  10-Dec
    3    paid       01-Dec
    4    paid       04-Dec   ┐
    5    paid       09-Dec   │ status = paid AND date 04–12 Dec → rows 4–6, one run
    6    paid       12-Dec   ┘
    7    shipped    03-Dec
    8    shipped    08-Dec

Date alone (08–10 Dec) matches rows 2, 5 and 8: scattered across every status block, so the index order does not help.

### Replication lag timeline (Guide 6.3)

    t = 0 s     Priya saves bio "Hello" → leader (replies "saved")
    t = 0.5 s   she refreshes → read goes to follower 2 → still "Hi"   (stale read)
    t = 2 s     follower 2 receives "Hello"
    Fix: for 10 s after a user writes, route that user's reads to the leader.

### Range vs hash sharding (Contest Placement Q10 situation)

    Range: S1 1–1M · S2 1M–2M · S3 2M–3M · S4 3M–4M
      new ids 3,000,001  3,000,002  3,000,003 → all S4 (hot); S1–S3 idle
      orders 1,500–1,600 → S1 only
    Hash (say hash(id) = id), shard = id mod 4:
      3,000,001 → S1   3,000,002 → S2   3,000,003 → S3   3,000,004 → S0
      orders 1,500–1,600 → S0, S1, S2, S3 (every shard)

### Rebalancing 4 → 5 shards with mod N (Guide 6.4: "6 of 8 ids moved"; ids are a new example)

    id    mod 4  mod 5  
    102   2      2      stays
    103   3      3      stays
    104   0      4      moves
    105   1      0      moves
    106   2      1      moves
    107   3      2      moves
    108   0      3      moves
    109   1      4      moves     → 6 of 8 move; over many ids 80% move

## How it is asked

- **MCQ, one-line recall** (2 marks): "writes are accepted by" → the leader; "a B-tree finds a row by" → stepping down a few index levels; "partitioning means" → dividing data into smaller parts; "sharding is used to" → split data across databases.
- **MCQ, cause → fix** (Practice Bank A.29–A.31): too many indexes on a write-heavy table → every insert updates each index (Demo Q13); old value briefly after refresh → read your own recent writes from the leader (Placement Q6); one range shard overloaded → hash the key, range queries now hit every shard (Placement Q10); sync → async → writes faster, a leader crash can lose recent writes. Pick the fix aimed at the stated cause; distractors are real techniques used in the wrong place (replicas for writes, an index for placement, LRU for a database).
- **MCQ, store choice:** "which users follow people who follow Rahul?" → graph DB (Quiz Contest Q10).
- **Written (Demo Q7, AI-evaluated, 5–8 lines):** definition → how it works → example (the bug) → trade-off/fix. Name the terms "leader", "follower", "replication lag", "read-after-write".
- **Diagram question:** "DB choice" for each kind of data with a reason (users/follows → SQL; posts/feeds → wide-column or document; sessions → key-value; media → object storage + CDN), plus "replicas for reads, shard by user_id for writes".

## Exam recipe

1. **Pick a database:** does the data need transactions or joins (money, orders, seats, users)? → SQL. Otherwise by shape: varying fields → document; lookup by key / expiry → key-value; huge write stream → wide-column; relationships → graph. Write the reason.
2. **Index question:** reads get about log N instead of N; every write updates every index; index only WHERE/JOIN/ORDER BY columns of frequent queries. Composite (a, b): helps a, and a + b; not b alone.
3. **Replication written answer (4 lines):**
   1. All writes go to the leader, which streams changes to followers that serve reads; scales reads, gives failover.
   2. Replication lag = delay between a write committing on the leader and appearing on a follower (ms to seconds; async copying).
   3. Bug: read-after-write: user edits profile, reload hits a lagging follower, edit seems gone, user resubmits.
   4. Fix: read the user's own recent writes from the leader (or a caught-up replica).
4. **Sharding question:** name the shard key; range → range queries local, hot newest shard; hash → even, range queries hit all; hot partition → better key / split / suffix; adding shards with mod N moves ~80%, consistent hashing ~1/N. Shard last.

## Traps

- "More indexes = faster" → indexes tax every write; too many slow a write-heavy table. "Indexes force full scans" is the opposite of the truth.
- Composite index (status, created_at) for a **date-only** query → no help (leftmost column missing).
- "Add read replicas" for a **write** overload → replicas scale reads only; every write still hits the leader.
- Stale-for-a-second after your own update → replication lag, not the CDN, not a dropped index, not "out of storage".
- Async replication is fast but can lose acknowledged writes on a leader crash; sync never loses them but every write waits.
- Range sharding with auto-increment ids → the newest shard takes every write. Hashing fixes it but costs range queries.
- "Big data, so NoSQL" → no; transactions decide first. Payments are SQL.
- Self-joins in a relational table for friends-of-friends "work" but are slow; the fast fit is a graph DB.
- Sharding first → wrong order; climb the ladder (index → cache → replicas → bigger machine → partition → shard).

## Practice

1. A sports app logs 50,000 sensor readings a second from players' wearables, and also stores ticket payments. Pick a store for each, with a reason.

<details><summary>Answer</summary>

Sensor readings → wide-column store (Cassandra): a huge, steady write stream of time-series rows, no joins or transactions needed. Ticket payments → SQL (PostgreSQL/MySQL): money needs all-or-nothing ACID transactions and strong consistency.

</details>

2. A `users` table has 1,000,000 rows. About how many comparisons does a B-tree lookup by email need, and how many rows does a full table scan read in the worst case?

<details><summary>Answer</summary>

About log₂ 1,000,000 ≈ 20 comparisons (in only 3–4 tree levels). A full table scan reads up to all 1,000,000 rows.

</details>

3. An `orders` table has a composite index on (city, created_at). Which of these queries can use it well: (a) city = 'Pune'; (b) city = 'Pune' AND created_at in December; (c) created_at in December?

<details><summary>Answer</summary>

(a) and (b). The index is sorted by city first, then by date inside each city, so (b) is the best case and (a) uses the leftmost column. (c) skips the leftmost column: December rows are scattered under every city.

</details>

4. A user posts a comment, the page reloads, and the comment is not there; a second later it appears. Reads go to followers. Name the cause, the bug, and one fix.

<details><summary>Answer</summary>

Cause: replication lag (the reload read a follower that had not yet received the write). Bug: read-after-write (read-your-own-writes) inconsistency. Fix: read the user's own recent writes from the leader, e.g. for 10 s after they write.

</details>

5. Keys are placed with id mod 4. A fifth shard is added (id mod 5). For ids 20, 21, 22, 23, 24, which move?

<details><summary>Answer</summary>

20: 0 → 0 stays; 21: 1 → 1 stays; 22: 2 → 2 stays; 23: 3 → 3 stays; 24: 0 → 4 moves. Only 24 moves here, but these ids were chosen where id mod 20 < 4; over all ids, a key stays only 1 time in 5, so about 80% move. Consistent hashing would move only about 1/N.

</details>

## One-day revision

- **SQL** (relational, PostgreSQL/MySQL): tables, fixed schema, joins, ACID transactions, strong consistency; scales vertically + read replicas. Use for money, orders, bookings, users/follows, inventory.
- **NoSQL**: flexible schema, horizontal scale, huge writes, usually eventual/tunable consistency. Document (MongoDB, varying fields) · key-value (Redis/DynamoDB, lookups, TTL) · wide-column (Cassandra, write streams, time series) · graph (Neo4j, friends-of-friends).
- Worksheet picks: payments → SQL; doctor profiles → document; OTP 5-min → key-value (Redis TTL); heart-rate stream → wide-column; referral network → graph.
- **Index** (B-tree): about log₂ N steps (20 for 1 M rows) instead of a full scan of N; a few levels deep. Every insert/update/delete updates every index → slower writes, more disk; too many = slow writes, wasted storage, poor optimiser choices. Index WHERE/JOIN/ORDER BY columns of frequent queries.
- **Composite (status, created_at):** helps status, and status + date range; not date alone (phone book).
- **Replication:** writes → leader; followers serve reads; scales reads, failover, backups. Scales reads, not writes.
- **Lag:** follower behind the leader (ms–s). Bugs: read-after-write ("my edit disappeared"), double booking, non-monotonic reads. Fixes: own recent writes from the leader (10 s), sticky replica, critical reads from the leader, wait for catch-up.
- **Async** = fast writes, can lose acknowledged writes on leader crash; **sync** = no loss, every write waits.
- **Sharding:** partition = split into parts; shard = parts on different servers; shard key decides placement. Range: range queries local, hot newest shard. Hash (mod N): even, range queries hit all, changing N moves most keys (4 → 5 ≈ 80%). Directory/geo: flexible, lookup bottleneck, uneven.
- **Hot partition:** celebrity / newest range / big city. Fix: better key (hash user_id), split shard, random suffix.
- **Ladder:** index → cache → read replicas → vertical → partition → shard last.

## Two-hour revision

- Too many indexes → every insert must also update each index (Demo Q13).
- B-tree → steps down a few levels (≈ log₂ N, 20 for 1 M rows).
- Composite (status, created_at) → filter by status, then date; not date alone.
- Writes → leader. Reload shows old value → lagging follower → read own recent writes from the leader.
- Sync → async: writes faster, leader crash can lose recent writes.
- Range-sharded auto-increment ids overload the last shard → hash the key; range queries hit every shard.
- Uneven shard load → hot partition. hash % N with a new node → nearly all keys remapped (≈ 80% for 4 → 5).
- Friends-of-friends → graph DB. Money → SQL.
- Written Q7: leader/followers → lag definition → read-after-write bug → fix.

## Thirty-minute revision

- Indexes: reads fast (log N), writes pay one extra write per index.
- Composite (a, b): a ✓, a + b ✓, b alone ✗.
- Writes → leader; reads → followers; replicas scale reads, not writes.
- Lag bug = "my edit vanished"; fix = read own writes from the leader.
- Async fast but can lose writes; sync safe but slow.
- Range shards → hot newest shard; hash → even but range queries everywhere.
- Hot partition = one shard far busier; mod N 4 → 5 moves ~80%.
- Money → SQL; friends-of-friends → graph; OTP → Redis; sensor stream → Cassandra.
