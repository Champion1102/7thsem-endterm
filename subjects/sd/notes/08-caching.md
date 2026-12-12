# 08 · HLD 4 · Caching

> Sources: Syllabus & Exam Guide HLD 4 (4.1 read and write strategies with the worksheet counter trace, 4.2 TTL and stale data, 4.3 cache invalidation, 4.4 cache stampede, 4.5 eviction policies with the capacity-3 simulation, "Where to cache"), Practice Bank patterns A.26 and A.27 and Part B (cache-aside, write-through vs write-back, stampede model answers), demo contest Section 3 written Q4 and Q6, Portal: Contest Placement Q8 and Q9, Caching and CDN Revision Q2, Q3 and Q5, System Design Milestone Q20 and Q23, Post-class HLD introduction Q4.
> Exam weight evidence: two of the ten demo written questions (Q4 cache-aside, Q6 write-through vs write-back, part of the 30 HLD marks); MCQ patterns A.26 (hit, miss, stale, LRU/LFU traces) and A.27 (stampede), which appear in the placement, revision and milestone quizzes; caching choices (what, where, which TTL, what never to cache) are graded in the diagram question.

## Big picture

A database keeps data safely on disk, so every read is a slow trip, and at 10,000 requests per second the same questions hit it again and again. A **cache** is a small, fast, in-memory store (Redis or Memcached) in front of the slow store. It holds copies of read-heavy data: read many times, changed rarely. Found in the cache is a **hit**; not found (go to the DB) is a **miss**. Everything else in this block answers four questions: who fills the cache (cache-aside, read-through), what happens on a write (write-through, write-back, write-around), how long a copy lives (TTL, stale data, invalidation, stampede), and who leaves when the cache is full (LRU, LFU, FIFO).

> **Analogy:** keeping today's notes on your desk instead of walking to the library each time. The desk is small, so it holds only what you use most.

> **Yaad rakho:** cache = desk ki copy, DB = library. Pehle desk dekho.

## Concepts

### Cache-aside (lazy loading)

- **Basics first:** a cache stores values under **keys** (for example `product:42`). **Hit ratio** = hits ÷ total. Only misses reach the database (DB): DB load = total × (1 − hit ratio). At 10,000 req/s (requests per second) with 90% hits, 1,000 req/s reach the DB; at 99%, only 100. Going from 90% to 99% cuts DB load ten times.
- **Cache-aside:** the application manages the cache itself.
  - **Read:** check the cache. Hit → return the value. Miss → (1) read the DB, (2) store the result in the cache with a TTL (time to live), (3) return it. The next request for that key is a hit. A miss costs three trips (cache, DB, cache).
  - **Write:** update the DB, then **delete the cache key** (invalidate it). The next read misses and reloads the fresh value.
  - "Lazy" because a value is cached only after someone asks for it.
- **Good:** only requested data is cached; if the cache fails the app still works from the DB.
- **Bad:** the first request for each key is slow; data can be stale until TTL or invalidation; a hot key expiring can cause a stampede.
- **Read-through:** the cache library itself loads from the DB on a miss. Simpler app code, same first-miss cost.
- **Exam tip:** "on a miss the cache fetches from the DB" describes read-through, not cache-aside. In cache-aside the *app* does it, and on a write it *deletes* the key rather than writing the new value into the cache.

### Write-through vs write-back

| Strategy | How it works | Good | Bad |
|---|---|---|---|
| Write-through | Every write goes to cache and DB synchronously; success only when both done | Cache always fresh; no data loss | Slower writes; caches data that may never be read |
| Write-back (write-behind) | Write to cache only; acknowledge; flush to DB later in batches | Very fast writes; absorbs write bursts (view counters, likes, votes) | Data loss if the cache node crashes before the flush |
| Write-around | Write to DB only; cache fills on later reads | Avoids filling cache with write-once data | Recent writes miss |

- **Flush:** the later batch copy of changed values from the cache to the DB. Twenty views become one DB write.
- **Which risks data loss?** Write-back, and only in the window between the acknowledgement and the flush.
- **Exam tip:** slow is not unsafe. Write-through is slower but never loses data. Use write-through for orders and subscriptions; write-back only where losing a few updates is acceptable.

### TTL and stale data

- **TTL (time to live)** is the expiry timer on each key. Stored at time t with TTL 60 → expires at t + 60. At exactly t + 60 it is **already expired**. A hit does **not** extend the expiry.
- **Trade-off:** short TTL = fresher data, more misses, more DB load. Long TTL = more hits, staler data.
- **TTL guide:** logo, CSS (Cascading Style Sheets), old article → hours or a day; headlines, weather → minutes; live score → seconds; payment status, wallet balance → don't cache.
- **Stale data:** a cached value older than the latest value in the DB. The DB was changed but the cache still holds the old value until the TTL ends (headline edited at 9:00, 1-hour TTL → readers see the old one till 10:00).
- **Fix:** invalidate (delete) or update the key when you write; keep the TTL as a safety net.
- **Trap:** setting TTL = 1 s for everything is not a fix: almost every request misses and floods the DB.

### Cache invalidation

> "There are only two hard things in computer science: cache invalidation and naming things."

- **Meaning:** removing or updating a cached copy because the source data changed.
- **Four options:**
  1. TTL expiry.
  2. Delete the key on write (cache-aside).
  3. Write-through update.
  4. Event-driven: the DB change publishes an event and subscribers delete keys (needed when many caches or a CDN, content delivery network, hold copies).
- **Delete is safer than update:** two concurrent updates can leave the older value in the cache. Example (new): W1 sets ₹100, W2 sets ₹120, DB ends at ₹120; if W2's cache update lands first and W1's second, the cache says ₹100. With delete, order does not matter: the next read loads ₹120.

### Cache stampede

- **The problem (thundering herd):** a **hot key** (home page, a celebrity's profile, the sale product) expires. Thousands of requests miss at the same moment, all hit the database together, and the DB falls over. It repeats every TTL ("DB CPU spikes every minute" with a 60-second TTL).
- **Fixes:**
  1. Lock / single-flight (request coalescing): only the first request rebuilds the value; others wait or get the old value.
  2. Early / background refresh before expiry.
  3. TTL jitter (random ± seconds) so keys don't expire together (60 → 57, 61, 64).
  4. Serve stale while revalidating.
  5. Never expire truly hot keys; refresh them on write.
- **Exam tip:** more servers, a different eviction policy or a shorter TTL do not stop the herd. More servers = more callers; eviction is unrelated (the key expires, it is not evicted); a shorter TTL makes the stampede more frequent.

### Eviction policies: LRU, LFU, FIFO

When the cache is full, an item must leave (eviction).

| Policy | Evicts | Good for |
|---|---|---|
| LRU (least recently used) | the key not used for the longest time | default choice; recent = likely again |
| LFU (least frequently used) | the key with the fewest uses (tie → older one) | stable popularity (top products) |
| FIFO (first in, first out) | the oldest inserted, even if popular | rarely good: can throw out the most popular item |
| TTL-based / random | expired first / random | simple cases |

- **How to trace LRU:** keep a list from oldest-used to newest-used. On every access (insert or hit), move the item to the newest end. When full, remove from the oldest end.
- **FIFO:** list in arrival order; hits change nothing; remove the first inserted.
- **LFU:** keep a use count; remove the smallest count; on a tie remove the one inserted first (in our traces "inserted first" and "least recently used" pick the same item).

### Where to cache

Browser cache (logo, CSS for the same user) → CDN (photos, videos, static files for everyone) → app cache, Redis (sessions, personalised feed, DB query results) → DB buffer cache. Never cache data that must be exact at the moment of use (balance during payment).

## Worked examples

### Hit ratio and DB load [guide HLD 4 intro]

    total = 10,000 req/s
    90% hits → misses = 10,000 × 0.10 = 1,000 req/s to the DB
    99% hits → misses = 10,000 × 0.01 =   100 req/s to the DB

### TTL arithmetic [guide 4.2]

    stored 10:00:00, TTL 60 s → expires 10:01:00
    10:00:20 hit · 10:00:50 hit (expiry stays 10:01:00)
    10:01:00 miss (already expired) → read DB, store again, new expiry 10:02:00

### Worksheet counter trace: cached at 500, then 20 more views [guide 4.1]

    strategy        cache      DB    lost if the cache crashes now
    cache-aside     (deleted)  520   0
    write-through   520        520   0
    write-back      520        500   20   ← only write-back loses data

### LRU, capacity 3, Chai · Samosa · Maggi · Chai · Poha [Contest Placement Q8]

    Chai            [Chai]
    Samosa          [Chai, Samosa]
    Maggi           [Chai, Samosa, Maggi]
    Chai   (hit)    [Samosa, Maggi, Chai]
    Poha   (full)   evict Samosa → [Maggi, Chai, Poha]
    (list = oldest-used → newest-used)

### News simulation, capacity 3: Sports, Tech, Sports, World, Business, Sports, Tech, World [guide 4.5]

    LRU  (oldest-used → newest-used)
    S        [S]
    T        [S, T]
    S hit    [T, S]
    W        [T, S, W]
    B        evict T → [S, W, B]
    S hit    [W, B, S]
    T        evict W → [B, S, T]
    W        evict B → [S, T, W]          2 hits

    FIFO (arrival order; hits change nothing)
    S T      [S, T]
    S hit    [S, T]
    W        [S, T, W]
    B        evict S (oldest!) → [T, W, B]
    S        evict T → [W, B, S]
    T        evict W → [B, S, T]
    W        evict B → [S, T, W]          1 hit

    LFU (count of uses; tie → inserted first)  (new example)
    S T, S hit     [S×2, T×1]
    W              [S×2, T×1, W×1]
    B              tie T/W at 1, T inserted first → evict T → [S×2, W×1, B×1]
    S hit          [S×3, W×1, B×1]
    T              tie W/B, W first → evict W → [S×3, B×1, T×1]
    W              tie B/T, B first → evict B → [S×3, T×1, W×1]   2 hits

FIFO threw out Sports, the most popular item. That is the standard argument for LRU.

## How it is asked

- **Written (demo Section 3, AI-evaluated, part of 30 marks):** Q4 "Explain cache-aside (lazy loading). What happens on a cache miss?" and Q6 "Compare write-through and write-back caching. Which risks data loss, and when?" Answer in 5–8 lines: definition → how it works → example → trade-off.
- **MCQ pattern A.26:** name the situation (miss, stale data), define LRU/LFU/FIFO, or trace an LRU cache (Placement Q8, Milestone Q20, Q23, Caching revision Q2, Q3).
- **MCQ pattern A.27:** "spike every TTL" → stampede → lock / request coalescing (Placement Q9, Caching revision Q5). Distractors: more servers, FIFO, shorter TTL, bigger entries, more tables, disabling expiry.
- **Diagram question:** say what you cache, where (CDN for media, Redis for feeds/sessions), with which TTL and invalidation, and what you never cache.

### Model answer: cache-aside (demo written Q4)

In cache-aside the application manages the cache itself. On a read it first checks the cache; on a hit it returns the value directly. On a miss: (1) the application reads the data from the database, (2) writes it into the cache, usually with a TTL, and (3) returns it; the next request for that key is a hit. On a write the application updates the database and deletes (invalidates) the cache key so the next read reloads fresh data. Example: a product page; the first view misses and later views hit. Pros: only data that is actually requested is cached, and if the cache fails the app still works from the DB. Cons: the first request for each key is slow (a miss costs 3 trips), data can be stale until TTL or invalidation, and a hot key expiring can cause a cache stampede.

### Model answer: write-through vs write-back (demo written Q6)

Write-through: every write is written to the cache and to the database synchronously, and success is returned only after both. The cache is always fresh and no data is lost, but writes are slower. Write-back (write-behind): the write goes only to the cache, success returns immediately, and the cache flushes to the database later, often in batches. Writes are very fast and absorb bursts (view counters, likes), but the DB is temporarily behind. Write-back risks data loss: if the cache node crashes or is evicted before the dirty data is flushed, those writes are lost (e.g. cache shows 520 views, DB still 500, crash loses 20). Use write-through for critical data (orders, subscriptions) and write-back only where losing a few updates is acceptable.

## Exam recipe

1. **DB load:** total × (1 − hit ratio).
2. **TTL question:** expiry = stored time + TTL; request ≥ expiry → miss; hits never extend.
3. **LRU trace:** list oldest-used → newest-used; every access moves the item to the newest end; when full remove from the oldest end; count hits.
4. **FIFO trace:** arrival order; hits change nothing; remove the first inserted.
5. **LFU trace:** counts; remove the smallest count; tie → inserted first.
6. **Stampede MCQ:** spike with the same beat as the TTL → lock / single-flight / request coalescing; reject more servers, FIFO, shorter TTL.
7. **Written answer:** definition → how it works (number the steps) → example with numbers → trade-off (+ and −).

## Traps

- A miss is not an error: the app reads the DB and fills the cache.
- "The cache fetches from the DB on a miss" is read-through, not cache-aside.
- Cache-aside writes delete the key; they do not write the new value into the cache.
- At exactly t + TTL the key is already expired; a hit does not extend the TTL.
- TTL = 1 s for everything floods the DB; the fix for stale data is invalidation on write.
- Updating the cache on write can leave the older value under concurrent writes; delete is safer.
- Write-through is slower, but write-back is the one that loses data (crash before the flush).
- Stampede: more servers, FIFO or a shorter TTL do not fix it; a lock does.
- LRU vs FIFO: a hit renews an item in LRU; FIFO ignores hits (Chai is the FIFO answer, Samosa the LRU answer).
- Never cache data that must be exact at the moment of use (balance during payment).

## Practice

1. A cache serves 20,000 req/s at an 85% hit ratio. How many req/s reach the DB?

<details><summary>Answer</summary>

20,000 × (1 − 0.85) = 20,000 × 0.15 = 3,000 req/s.

</details>

2. LRU, capacity 2. Requests: A, B, A, C, B. Which requests are hits, and what is in the cache at the end?

<details><summary>Answer</summary>

    A [A]; B [A, B]; A hit [B, A]; C evict B → [A, C]; B evict A → [C, B]

One hit (the third request). Final cache: C, B.

</details>

3. A like counter uses write-back. It is 1,000 in the cache and 960 in the DB when the cache node crashes. How many likes are lost, and which strategy would have lost none?

<details><summary>Answer</summary>

40 likes are lost (1,000 − 960). Write-through (or cache-aside, which writes the DB) would have lost none, at the cost of slower writes.

</details>

4. Explain cache stampede and two ways to prevent it (5 lines).

<details><summary>Answer</summary>

When a very popular key expires, thousands of concurrent requests miss together and all query the database at once, overloading it; it repeats every TTL. Prevent it by letting only one request rebuild the value while others wait or get the old value (lock / single-flight / request coalescing), refreshing hot keys before they expire, adding random jitter to TTLs so keys don't expire together, and serving stale data while revalidating.

</details>

5. LFU, capacity 2, tie → inserted first. Requests: X, Y, Y, Z, X. What is evicted at Z and at the final X?

<details><summary>Answer</summary>

    X [X×1]; Y [X×1, Y×1]; Y hit [X×1, Y×2]
    Z: fewest uses X×1 → evict X → [Y×2, Z×1]
    X: fewest uses Z×1 → evict Z → [Y×2, X×1]

</details>

## One-day revision

- **Cache:** small fast in-memory store (Redis, Memcached) in front of the DB, for read-heavy data. Hit = found; miss = go to the DB. Hit ratio = hits ÷ total; DB load = total × (1 − hit ratio): 10,000 req/s at 90% → 1,000; at 99% → 100.
- **Cache-aside (lazy loading):** app checks cache → miss → read DB → store with TTL → return; write = update DB + delete key. + only requested data, cache failure not fatal; − slow first miss (3 trips), stale until TTL/invalidation, stampede on hot-key expiry. **Read-through:** the cache library loads on a miss.
- **Write-through:** cache + DB synchronously; fresh, no loss, slower writes. **Write-back:** cache only, flush later in batches; fast, absorbs bursts; crash before flush loses data (500 → 520 in cache, DB 500, 20 lost). **Write-around:** DB only; cache fills on reads.
- **TTL:** expiry = t + TTL, expired at exactly t + TTL, hits don't extend. Short = fresher, more misses; long = more hits, staler. Guide: logo hours/day, headline minutes, score seconds, wallet don't cache.
- **Stale data:** cache older than DB (headline 9:00, 1 h TTL → old till 10:00). Fix: delete/update on write + TTL safety net; not TTL = 1 s.
- **Invalidation:** TTL, delete on write, update on write, event-driven. Delete beats update (concurrent updates can leave the older value).
- **Stampede:** hot key expires → herd of misses → DB. Fix: lock/single-flight/request coalescing, early refresh, TTL jitter, stale-while-revalidate, never expire hot keys.
- **Eviction:** LRU (longest since use, default), LFU (fewest uses, tie → older), FIFO (first inserted, even if popular). News trace: LRU 2 hits, FIFO 1 (threw out Sports).
- **Where:** browser → CDN → Redis → DB buffer cache. Never cache exact-at-use data.

## Two-hour revision

- Hit/miss, DB load = total × (1 − hit ratio).
- Cache-aside miss: read DB → store with TTL → return; write: update DB, delete key.
- Write-through safe but slow; write-back fast but loses data if the cache crashes before the flush.
- TTL: expired at exactly t + TTL; hits don't extend. Stale → delete on write.
- Stampede → lock / single-flight; not more servers, FIFO or shorter TTL.
- LRU trace: move to newest end on every access; evict from the oldest end. Chai…Poha → Samosa.

## Thirty-minute revision

- Miss = not found → DB → fill. Stale = old copy after DB change.
- Cache-aside: app does it; delete key on write.
- Write-back loses data (crash before flush); write-through doesn't.
- t + TTL = already expired.
- Spike every TTL = stampede → lock.
- LRU evicts least recently used; FIFO ignores hits; LFU fewest uses.
- Never cache a balance during payment.
