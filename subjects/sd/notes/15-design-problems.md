# 15 · HLD 11 · End-to-end design problems

> Sources: Syllabus & Exam Guide HLD 11 (11.0 method, 11.1 Instagram, 11.2.1–11.2.5 the other five systems) [guide p8]; HLD 1.2 capacity maths [guide p5]; demo end-sem Section 4 (Instagram diagram question) [portal demo-contest-coding-sections.md]; Demo Q15, Q16, Q19, Q20; Placement Q4, Q9.
> Exam weight evidence: the demo end-sem's HLD diagram question (Section 4) is one story + one diagram + 5 numbered parts, evaluated by AI, and shares the 30 HLD marks with the 10 written questions. The syllabus names six systems; all six are solved here in the exam's format.

## Big picture

The diagram question gives you a short story (product, users, numbers), usually a high-level design (HLD) diagram (boxes = components, arrows = how a request travels), and 5 numbered parts. An AI (artificial intelligence) marker checks that each part is answered, that you use the correct terms, that requirements have numbers, and that every choice has a reason. A clever design with no numbers and no reasons scores low. This block teaches one method that works for any system, then applies it to the six syllabus systems.

> **Analogy:** a college canteen at lunch. What a student can do (menu, order, pay) is part 1. "Serve 2,000 students in 20 minutes" is part 2. The bill must be exact but the "orders waiting" board may lag: part 3. Milk in the fridge, cups on the shelf, cash in the locker: part 4. The lunch bell, when everyone arrives at once, is part 5. (new example)

## Concepts

### How to answer a design question

**The five parts** [guide 11.0]:

| Part | What it really asks | A full-mark answer |
|---|---|---|
| 1. Functional requirements (FR) | What can a user do? Features, not technology. | 5 lines starting "User can …", then pick the 2 for version 1 (v1): the smallest set that makes the product useful, with one line why. |
| 2. Non-functional requirements (NFR) | How well must it work? | 4 qualities, each with a number: availability (99.9% / 99.99%), latency (p99 < 200 ms), scale (DAU, requests/s at peak), durability / consistency ("visible within 5 s"). |
| 3. Consistency vs availability | If the network splits, refuse (C) or answer with maybe-stale data (A)? | One word + one reason per feature. Money, stock, seats, login/security → C. Feeds, counts, display, browsing → A. |
| 4. Database choice | Which store for each kind of data? | Relational with transactions → SQL. Huge write stream, timeline by user → wide-column (Cassandra). Photos/videos → object storage + CDN (DB keeps only the URL). Hot or pre-computed data → Redis. Text search → search index. One reason each. |
| 5. The hard problem | The one thing that breaks this system at scale. | What goes wrong (with a number) → the fix → its trade-off. |

**The numbers** [guide HLD 1.2, 11.0]:

    seconds a day        = 24 × 60 × 60 = 86,400   (≈ 10^5 for mental maths)
    QPS (queries/s)      = DAU × actions per user per day ÷ 86,400
    peak QPS             = average × 2 to 3        (state the factor)
    storage per day      = items per day × size of one item
    workers needed       = load ÷ capacity of one, ROUND UP   (Little's law: rate × time)
    downtime per year    = 525,600 min × (1 − availability)

| Availability | Down per year |
|---|---|
| 99.9% | 8.76 hours |
| 99.95% | 4.38 hours |
| 99.99% | 52.56 minutes (≈ 52 min) |
| 99.999% | 5.26 minutes |

DAU = daily active users. QPS = queries (requests) per second. p99 = 99th percentile: 99 of every 100 requests are faster than this.

**Reading the given diagram.** Trace it twice. The **write path** is what happens when a user creates something (upload, book, pay); the **read path** is what happens when a user views something (feed, page, score). Use the diagram's box names in every part ("Feed service reads the Feed cache"), never generic words ("the database"). The highlighted box is the heart of the hard problem.

**The hard-problem map** [guide 11.0]:

| System | What breaks | Key fix |
|---|---|---|
| Instagram | Celebrity posts → 100M feed writes | Hybrid fan-out (push for normal users, pull for celebrities) |
| Bookstore | Read flood melts the DB; hot key expiry → stampede | CDN + cache-aside + read replicas; lock / jitter on hot keys |
| Flash sale | 50× spike in one second; overselling; double charge | Rate limit + queue; atomic stock decrement; idempotency key |
| Live scores | Millions polling every second | Publish once → pub/sub → push servers (SSE / WebSocket) |
| News app | Far-away readers are slow; corrections stay stale in caches | CDN edges + GeoDNS; purge / versioned URLs on correction |
| Movie tickets | Two users book the same seat | Atomic seat hold with expiry + unique constraint in SQL |

Takeaway: CDN + cache for reads, queue for spikes and fan-out, SQL + locks for money and seats, push for live data, hybrid fan-out for celebrities.

Exam tip: write under the numbers 1–5 in the order asked, never merged; "because …" after every choice; a number on every NFR; end part 5 with the trade-off.

### Photo-sharing app (Instagram-style)

The demo question, the diagram (12 boxes) and the full answer are in Worked examples below. Key ideas:

- **Write path:** Client → API gateway → Post service → Posts DB (Cassandra) + a "new post" event on the Queue (Kafka) → Fan-out workers write the post ID into each follower's list in the Feed cache (Redis). The media file goes to object storage (S3); the post row keeps only its URL.
- **Read path:** Client → API gateway → Feed service → Feed cache (list of post IDs) → post details; media from the CDN, which pulls from S3 on a miss.
- **Push vs pull.** Fan-out on write (push): copy each post into every follower's list at write time; fast reads, slow and costly writes, breaks for celebrities. Fan-out on read (pull): build the feed at read time; cheap writes, slow reads. Hybrid fan-out: push for most, pull for celebrities.

### Online bookstore catalog under peak load

2,000 page views/s, 10× at a festival sale (20,000/s), 95% reads; the DB crashed last year. Keep reads away from the database: CDN for covers and static pages, Redis cache-aside for hot book pages, SQL read replicas for misses, stateless autoscaled Catalog servers. A bestseller's key expiring sends every request to the database at once (**cache stampede**): fix with a lock so one request rebuilds (**single-flight**), **TTL jitter**, and refreshing hot keys early; invalidate the key when a price changes.

### E-commerce sale traffic

A 12:00 flash sale of 1,000 phones: 2,000 → 100,000 requests/s (50×). Pre-scale, CDN for static pages, gateway rate limiting (429 Too Many Requests) and a virtual waiting room; a queue absorbs the burst so the database sees a steady rate; an **atomic decrement** (`UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty > 0`) prevents overselling; **idempotency keys** stop double charges on retries; a circuit breaker isolates a failed payment provider.

### Live sports score updates

10 million viewers of one match, one scorer, a new score within 2 s. Polling every second = 10M requests/s of mostly "no change". Instead: the Score service saves each ball in SQL, writes the latest score to Redis and **publishes once** to a pub/sub topic; every push server is subscribed and forwards it over SSE (server-sent events, one-way) or WebSocket (two-way) to its connected viewers. Scale push servers horizontally, balance with least connections (long-lived connections), and on reconnect read the latest score from Redis.

### News app serving a global audience

Readers in India, the US, Europe and Australia; origin in Mumbai; 20× breaking-news spikes; corrections must spread fast. Serve from CDN edges near readers (GeoDNS picks the nearest region), TTL by type (old articles hours, headlines ~1–5 min), and on a correction trigger a CDN **purge** or use **versioned URLs**. The CDN absorbs the spike; origin cache + autoscaling protect the origin.

### Movie ticket booking (concurrency and double-booking)

5,000 bookings/s at a big release, many users on the same seats. Everything is cached except the seat. Two users click 14C: an atomic hold (`SET seat:14C <user> NX EX 600` in Redis; or `SELECT … FOR UPDATE`, a **pessimistic lock**; or a version column, an **optimistic lock**, where 0 rows updated means you lost) plus a **unique constraint** on (show\_id, seat\_id) as the last defence. Payment failure: the hold expires and the seat is released; charged but booking failed → refund (a **compensation**); timeout → "pending", confirm via webhook; an idempotency key stops double charges; notifications go async via a queue.

## Worked examples

### Instagram (demo end-sem Section 4, exact question)

> You are the backend engineer at a startup building a photo-sharing app like Instagram. Users can sign up, follow other users, upload photos and short videos with a caption, like and comment on posts, and scroll a home feed of recent posts from people they follow. The app has 500M daily active users and 100M new photos a day. Feed views far outnumber uploads. Study the high-level design diagram given above and answer: (1) Functional requirements: list 5, and pick 2 for a first version. (2) Non-functional requirements: list 4, each with a target number. (3) Consistency vs availability: choose one and explain why for the feed, like counts, login and deleting a post. (4) Database choice: pick and justify a database for users and follows, post details, media, and the home feed. (5) Celebrity problem: what goes wrong when someone with 100M followers posts, and how to change the design.

The diagram (guide's redraw, 12 boxes):

    Client ──► API gateway ──► Post service ──► Posts DB (Cassandra)
      │            │  │             │
      ▼            │  └─GET /feed┐  ▼ new post
     CDN           ▼             │ Queue (Kafka) ──► Fan-out workers
      │ on miss  User service    │                        │ push to followers
      ▼            ▼             ▼                        ▼
    Object storage Users DB    Feed service ─────────► Feed cache (Redis: post IDs)
    (S3)           (PostgreSQL)

**1. Functional requirements.** (1) Sign up / log in. (2) Upload a photo or short video with a caption. (3) Follow / unfollow users. (4) View a home feed of recent posts from people I follow. (5) Like and comment on posts. V1 = upload a post + view the home feed (with follow, which the feed needs), because without upload there is no content and without the feed nobody consumes it; likes and comments can follow.

**2. Non-functional requirements.**

- Availability 99.99% for feed reads (~52 min downtime per year).
- Latency: home feed p99 < 200 ms; first image < 500 ms; upload acknowledged < 2 s.
- Scale: 500M DAU × 10 feed views ÷ 86,400 ≈ 58,000 ≈ 60k feed reads/s average, ~150k/s peak; 100M uploads ÷ 86,400 ≈ 1,157 ≈ 1,200 writes/s; read:write ≈ 50:1.
- Durability: uploaded media never lost, 99.999999999% (S3 "11 nines"); 100M × 2 MB = ~200 TB new media per day.
- Consistency: a new post appears in followers' feeds within ~5 s (eventual).

**3. Consistency vs availability.**

| Feature | Choose | Why |
|---|---|---|
| Home feed | A | A feed a few seconds old is fine; an error page is not. Serve from cache/replicas during a partition. |
| Like counts | A | 1,203 vs 1,205 harms nobody; counters converge (aggregated asynchronously). |
| Login | C | A changed password, revoked session or banned account must be enforced everywhere at once. |
| Deleting a post | C (strong on the delete) | The user expects it gone everywhere. Delete in the Posts DB, then invalidate feed caches and purge the CDN copy. |

**4. Database choice.**

| Data | Store | Why |
|---|---|---|
| Users and follows | PostgreSQL (SQL) + read replicas; shard by `user_id` later | Relational, unique usernames, transactions, moderate size |
| Post details | Cassandra (wide-column), partition key `user_id`, sorted by time | 1,200+ writes/s, horizontal scale, fast "newest posts of user X"; eventual consistency is fine |
| Media | Object storage (S3) + CDN; the DB stores only the URL | ~200 TB/day of big blobs; cheap, durable, served near users |
| Home feed | Redis list of the last ~500 post IDs per user, trimmed / TTL | Read-heavy, must be < 200 ms; pre-computed, rebuildable from the DB |

**5. The celebrity problem.** Fan-out on write turns one celebrity post into 100M Redis writes. The Kafka queue backs up, fan-out workers saturate, followers see the post minutes or hours late, normal users' posts wait behind it (hot partition), and the cost is huge (most followers are offline). Fix: hybrid fan-out. Users under ~10k followers keep push; celebrities' posts are not pushed: when a user opens the feed, the Feed service merges the pushed list with the latest posts of the few celebrities they follow (a heavily cached "celebrity recent posts" list). Also push only to active followers, use a separate queue for celebrity posts, and cache the celebrity's post at the CDN/cache. Trade-off: a small merge on each feed read for people who follow celebrities.

### The other five, in the same layout (guide 11.2)

**Bookstore.** (1) Browse categories, search by title/author, view details, add to cart, place order; v1 = search + view details. (2) 99.95%; page p99 < 300 ms; 10× peak = 20,000 views/s (× 95% = 19,000 reads/s); cache hit ratio > 90% (so ≤ 1,900 reads/s reach the DB); price and stock ≤ 60 s stale. (3) Browsing/search A; displayed stock A with short TTL; checkout stock and price C (re-read from the leader inside the order transaction). (4) Books, prices, stock, orders → SQL + read replicas; hot pages → Redis cache-aside with TTL; full-text search → search index; covers → object storage + CDN. (5) Read flood → CDN + cache + replicas + autoscaled stateless servers; stampede → lock/single-flight, TTL jitter, early refresh; price update → invalidate the key on write.

**Flash sale.** (1) View sale products, add to cart, checkout and pay, see order status, get confirmation; v1 = view product + checkout/pay. (2) Survive 50× (100k req/s) with no downtime; zero overselling; order acknowledged p99 < 1 s (processed within 30 s); 99.99% for browsing; no double charge. (3) Product page, price display A (cached); inventory decrement and payment C; order status eventual (pending → confirmed). (4) Inventory, orders, payments → SQL (ACID; `UPDATE … WHERE qty > 0`) or Redis atomic DECR as a fast gate then SQL; carts/sessions → Redis; product pages → CDN + cache. (5) Pre-scale, autoscale, CDN; rate limiting (429) + virtual waiting room; queue to a steady rate; atomic stock update; idempotency keys; circuit breaker on payment.

**Live scores.** (1) Live score, ball-by-ball commentary, match list/schedule, key-event notifications, scorecard history; v1 = live score + match list. (2) Update within 2 s; 10M concurrent viewers; 99.99% during matches; writes ≈ 1/s per match → extremely read/fan-out heavy. (3) Viewer score A; official record C (single writer, SQL); notifications eventual. (4) Match events → SQL; latest score → Redis; distribution → pub/sub; static → CDN. (5) Polling = 10M req/s mostly empty → server push via SSE/WebSocket; publish once, every push server subscribed; scale push servers; least connections; reconnect reads Redis.

**News app.** (1) Top headlines, read article, browse by category/region, search, breaking-news push; v1 = headlines + read article. (2) Page < 1 s in every region (edge p99 < 100 ms); 99.99%; 20× spike; correction worldwide within 1 min; CDN hit ratio > 95%. (3) Reading A; publishing/corrections C at the origin then spread fast; subscriptions/accounts C. (4) Articles → document store or SQL at origin + read replica per region; rendered pages and images → CDN; hot headlines → Redis; media → object storage. (5) CDN edges + GeoDNS; TTL by type; correction → purge or versioned URL; spike absorbed by the CDN.

**Movie tickets.** (1) Browse movies and shows, view seat map, select and hold seats, pay and confirm, get/cancel ticket; v1 = seat map + book (hold → pay → confirm). (2) Zero double-booking; hold lasts 10 min; confirmed p99 < 2 s after payment; 5k bookings/s; 99.95%; no double charge. (3) Movie list, show times A; seat map display A (re-checked on select); seat hold, booking, payment C. (4) Shows, seats, bookings, payments → SQL (unique on (show\_id, seat\_id)); seat holds → Redis with TTL; catalog → cache + CDN. (5) Atomic hold (pessimistic, optimistic or `SET NX EX 600`) + unique constraint; payment failure → hold expires; charged but failed → refund; timeout → pending + webhook; idempotency key.

## How it is asked

- **Demo end-sem Section 4** (the instructor's mock): the Instagram story above, "Study the high-level design diagram given above", 5 numbered parts, subjective text, AI-evaluated. Part 5 is named for the system's hard problem ("Celebrity problem").
- Expect a different system from the same syllabus list (bookstore, flash sale, live scores, news app, movie tickets) or a new one, with the same 5 parts. Parts 3 and 4 name the features and data types to cover: answer every one of them, in a row each.
- MCQs from other blocks test the same fixes: Demo Q20 (capacity: 7,200 req/h at 5 s each → 10 workers), Demo Q19 (partitioned inventory → queue the purchase, CP), Demo Q16 (stale CDN video → invalidate), Demo Q15 (payment down, browsing works → fault isolation), Placement Q9 (60 s TTL key, DB spikes every minute → one request rebuilds), Placement Q4 (persistent two-way channel → WebSocket).

## Exam recipe

1. Read the story twice. Underline the numbers (users, uploads, spike) and the verbs (upload, follow, book, pay); the verbs become your FRs.
2. Do the maths in one line: DAU × actions ÷ 86,400; × 2–3 for the peak; items × size for storage. Write the assumption (e.g. 10 feed views a day).
3. Trace the diagram: the write path and the read path, with its box names.
4. Write under 1–5 in the order asked:
    1. 5 × "User can …" + v1 pick (2 features) + one line why.
    2. 4 NFRs, each with a number (availability %, p99 latency, scale in req/s, durability/consistency).
    3. One row per named feature: C or A + because.
    4. One row per named data type: store + because.
    5. What breaks (with a number) → fix → trade-off.
5. Put "because …" after every choice.
6. End part 5 with the cost of your fix.

## Traps

- **Merging the parts into one essay.** The marker looks under each number. Fix: headings 1–5, in the order asked.
- **"The system should be fast / scalable."** Not an NFR. Fix: "feed p99 < 200 ms", "150k reads/s at peak".
- **A store with no reason** ("use Cassandra"). Fix: "Cassandra, because it takes 1,200+ writes/s and serves newest-first per user".
- **Dividing a daily number by 3,600** (seconds in an hour). Fix: ÷ 86,400. And state the assumption: 10 views/day gives ~60k reads/s, 20 views/day gives ~115k (the guide's method line); both are fine if written.
- **Celebrity fix = "more fan-out workers".** Still 100M writes. **"Pull for everyone"** makes every read slow. Fix: hybrid fan-out.
- **Stampede fix = "shorter TTL" or "more app servers".** Both make it worse. Fix: single-flight lock, TTL jitter, early refresh.
- **Overselling fix = "read the stock, then update".** Two buyers both read 1. Fix: one atomic `UPDATE … WHERE qty > 0`; never "accept and reconcile later".
- **Live updates = "poll faster"; balancing push servers with round robin.** Fix: server push; least connections for long-lived connections.
- **Stale news = "add origin capacity" / "move the DB nearer".** Fix: purge or versioned URL for staleness; CDN edges for distance.
- **Seat booking = "check if free, then book".** Fix: check and book in one atomic step + a unique constraint underneath.
- **Choosing C for a feed or A for payments.** Rule: money, stock, seats, login → C; feeds, counts, display, browsing → A.

## Practice

1. A food-delivery app has 10M orders a day; at the dinner peak 500,000 riders each send a GPS location every 4 seconds. Give the per-second orders (average and peak) and location writes.

    <details><summary>Answer</summary>

    10,000,000 ÷ 86,400 ≈ 116 orders/s; at a peak factor of 3 ≈ 350 orders/s. Location writes: 500,000 ÷ 4 = 125,000 writes/s. The location stream, not the orders, is the hard problem.

    </details>

2. For the same app, choose C or A for: placing an order and paying, the rider's position on the map, the ETA (estimated time of arrival). Then choose a store for orders/payments, latest rider location, location history, menus/photos.

    <details><summary>Answer</summary>

    Order and payment → C (money must be exact). Rider position → A (a point 4 s old is fine). ETA → A (an estimate anyway). Orders/payments → SQL (transactions). Latest location → Redis, overwritten every 4 s (never grows). History → wide-column store such as Cassandra, written in batches. Menus/photos → object storage + CDN.

    </details>

3. Hard problem of the food-delivery app: what breaks, the fix, its trade-off.

    <details><summary>Answer</summary>

    What breaks: 125,000 location writes/s would swamp a SQL database if every point were a new row, and customers polling for the map add more load. Fix: keep only the latest point per rider in Redis (overwrite), batch-write the history to Cassandra, push each new point over WebSocket/SSE to the one customer watching. Trade-off: history lags a few seconds; many open connections to manage.

    </details>

4. A celebrity with 80M followers posts on a photo app that copies every post into each follower's Redis feed list. Explain what goes wrong and the fix in 4 lines.

    <details><summary>Answer</summary>

    Fan-out on write makes 80M writes for one post; the queue backs up, posts (including normal users') arrive late, and most writes go to offline users. Fix: hybrid fan-out: push for users under ~10k followers, pull for celebrities: the Feed service merges the follower's pushed list with the celebrity's cached recent posts at read time. Trade-off: a small merge on each feed read.

    </details>

5. A movie site holds seats with `SET seat:<id> <user> NX EX 600`. Priya and Rahul request 14C at the same moment and Priya's arrives first. What does each get, and what if Priya's payment fails?

    <details><summary>Answer</summary>

    Priya gets OK and holds 14C for 600 s (10 min); Rahul gets nil (key exists) and is told the seat is taken. If Priya's payment fails, the key expires after 600 s and the seat returns to sale; if she was charged but the booking failed, refund her (compensation). The unique constraint on (show\_id, seat\_id) in SQL is the last defence.

    </details>

## One-day revision

- **The question:** story + diagram + 5 parts, AI-evaluated: terms, numbers, a reason for every choice.
- **Parts:** (1) 5 FRs "User can …" + v1 = 2 features + why; (2) 4 NFRs with numbers; (3) C or A + reason per feature; (4) store + reason per data type; (5) what breaks (number) → fix → trade-off.
- **C vs A rule:** money, stock, seats, login → C; feeds, counts, display, browsing → A.
- **Store rule:** relational + transactions → SQL; huge writes per user → Cassandra; media → object storage + CDN (URL in DB); hot/pre-computed → Redis; text search → search index.
- **Maths:** QPS = DAU × actions ÷ 86,400; peak × 2–3; storage = items × size; 99.9% ≈ 8.76 h, 99.95% ≈ 4.38 h, 99.99% ≈ 52 min, 99.999% ≈ 5 min a year. Workers: round up; Little's law (7,200/h at 5 s → 2/s × 5 = 10).
- **Instagram:** 60k reads/s (150k peak), 1,200 writes/s, 50:1, 200 TB/day, 11 nines, feed p99 < 200 ms, new post within 5 s. Feed A, likes A, login C, delete C. PostgreSQL, Cassandra, S3 + CDN, Redis. Celebrity: 100M writes → hybrid fan-out.
- **Bookstore:** 20k views/s, 95% reads → CDN + Redis cache-aside + replicas + autoscale; stampede → single-flight, jitter, early refresh.
- **Flash sale:** 50× → pre-scale, 429 + waiting room, queue, atomic `qty > 0` decrement, idempotency key, circuit breaker.
- **Live scores:** 10M × 1/s polls → publish once → push servers (SSE/WebSocket), least connections, Redis on reconnect.
- **News:** CDN edges + GeoDNS, TTL by type, purge/versioned URL, CDN absorbs 20×.
- **Movie:** atomic hold (SET NX EX 600 / FOR UPDATE / version) + unique (show\_id, seat\_id); expiry, refund, webhook, idempotency key.

## Two-hour revision

- Answer under 1–5, in order; "because" after every choice; a number on every NFR; part 5 ends with the trade-off.
- Instagram numbers: 500M × 10 ÷ 86,400 ≈ 60k reads/s; peak ≈ 150k; 100M ÷ 86,400 ≈ 1,200 writes/s; 100M × 2 MB = 200 TB/day; 99.99% ≈ 52 min/yr.
- Hard problems: celebrity → hybrid fan-out; stampede → single-flight + jitter; spike/oversell/double charge → queue + atomic decrement + idempotency key; polling → publish once + push servers; far/stale → CDN edges + purge; seat race → atomic hold + unique constraint.
- Traps: more workers, pull for all, shorter TTL, check-then-act, poll faster, round robin for long-lived connections, more origin capacity for stale edges.

## Thirty-minute revision

- 5 parts: FR + v1 · NFR + numbers · C/A + reason · store + reason · breaks → fix → cost.
- ÷ 86,400 per second; × 2–3 peak; 99.99% ≈ 52 min/yr.
- Money, stock, seats, login → C; feeds, counts, browsing → A.
- SQL / Cassandra / S3 + CDN / Redis / search index.
- Celebrity → hybrid fan-out. Stampede → one rebuilds. Flash sale → queue + `qty > 0`. Scores → push. News → edge + purge. Seat 14C → `SET NX EX 600` + unique.
- Trace write path and read path with the diagram's box names.
