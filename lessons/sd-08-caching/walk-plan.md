# SD block 08 (HLD 4 · Caching) walkthrough v2: plan

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/system-design/walk-brief.md`. Content checklist and source of truth:
`sources/system-design/guide/p5_hld1_4.html`, HLD 4 (4.1–4.5 and "Where to cache").
Every number and trace is recomputed in `verify_walk.mjs`.

## 1. What the exam asks

- **Demo contest Section 3 (written, AI-evaluated)**, `portal/demo-contest-coding-sections.md`:
  - Q4 "Explain cache-aside (lazy loading). What happens on a cache miss?"
  - Q6 "Compare write-through and write-back caching. Which risks data loss, and when?"
  - Model answers: `guide/pr_written.html` (there numbered DEMO Q7 and DEMO Q5).
- **MCQ pattern A.26** (hit, miss, eviction, LRU trace), `guide/pr_mcq_hld.html`:
  - Placement Q8: LRU, 3 items, Chai, Samosa, Maggi, Chai, Poha → Samosa (`quiz-contest-placement.md`, key given).
  - Caching revision Q2 (miss), Q3 (LFU) (`quiz-caching-cdn-revision.md`, no key; answers per A.26).
  - Milestone Q20 (stale data), Q23 (LRU definition) (`quiz-system-design-milestone.md`, key given).
- **MCQ pattern A.27** (stampede): Placement Q9 (60 s TTL, CPU spike every minute → lock), Caching revision Q5 (request coalescing).
- Post-class HLD intro Q4 (DNS cached record valid until it expires) is the TTL idea in another setting; used as the TTL check.
- **Diagram question** (block 15): what to cache, where, with what TTL, and what never to cache.

## 2. The beginner's starting point

- Knows: a web app, a database, HTTP requests, app servers behind a load balancer (blocks 05–07).
- Does not know: why a copy helps, hit/miss/hit ratio, who fills the cache, write strategies, expiry,
  stale copies, the herd effect, eviction rules. Expected weak spots: "a miss is an error";
  t + TTL "still has a second"; hits renewing TTL; write-through being "the risky one" because it is slow;
  LRU vs FIFO on a hit (the Chai trap).

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | Cache, key, Redis; hit, miss, hit ratio | DB, request |
| c02 | TTL (expiry timer); choosing a TTL | c01 |
| c03 | Stale data; fix = delete on write + TTL net | c02 |
| c04 | Cache invalidation: four ways; delete beats update | c03 |
| c05 | Cache-aside (lazy loading), read-through; written Q4 | c01–c04 |
| c06 | Write-through, write-back (flush), write-around; written Q6 | c05 |
| c07 | Cache stampede, hot key, single-flight lock, request coalescing, TTL jitter | c02, c05 |
| c08 | Eviction, LRU (stack traces) | c01 |
| c09 | FIFO and LFU (same trace), policy table | c08 |
| c10 | Where to cache: browser cache, CDN, Redis, DB buffer | c01 |
| c11 | Recap ×2 and exam card | all |

TTL is taught before cache-aside so the miss path can say "store with a TTL"; stale data and
invalidation come before cache-aside so its write rule ("delete the key") is already motivated.

## 4. Per concept

- **c01.** Core: a small fast copy in front of the slow DB. Analogy: notes on your desk vs the library
  (also considered: fridge vs market; a shop counter vs the warehouse). Build: a request flies
  App → fast store (empty) → DB, a copy lands in the store, a second request is served from it; then ten
  requests R1–R10, nine found → 90%. Name: cache, key, Redis; hit, miss, hit ratio with 10,000 req/s →
  1,000 / 100. Trap: a miss is normal (portal Q2 near-misses). Check: Caching revision Q2.
- **c02.** Core: every copy has an expiry timer. Build: timeline t = 0, 20, 59 (hits), 60 (miss, refill → 120);
  hits at 10/30/50 do not move the expiry; short vs long. Name: TTL; TTL guide table. Trap: 10:01:00 is a
  miss; hits do not extend. Check: post-class Q4 (DNS).
- **c03.** Core: the DB changed, the cache did not. Build: 9:00 cached (1 h TTL), 9:01 DB fixed, 9:30 old hit,
  10:00 expiry. Name: stale data, fix. Trap: TTL = 1 s floods the DB. Check: Milestone Q20.
- **c04.** Core: retiring old copies. Build: four ways appear. Name: cache invalidation, event-driven.
  Trap (animated): two concurrent updates leave ₹100 in the cache while the DB has ₹120; delete fixes it.
- **c05.** Build: miss path (4 steps, 3 trips), hit path (1 trip), write path (update DB, delete key, refill).
  Name: cache-aside, read-through. Trap: "the cache reads the DB" = read-through; writes delete, not update.
  Exam scene: the Q4 answer built line by line (definition → how → example → trade-off).
- **c06.** Build: rule one (both, then OK), rule two (cache now, batch later), the worksheet counter table
  (500 + 20: 520/(deleted)/0, 520/520/0, 520/500/20), the crash. Name: write-through, write-back, flush,
  write-around. Trap: slow ≠ unsafe. Exam scene: the Q6 answer built line by line.
- **c07.** Why: DB CPU spike every minute with a 60 s TTL (Placement Q9 story). Build: six requests all miss and
  fly to the DB; then a "rebuilding" flag lets R1 alone go and R2–R6 hit the refilled cache. Name: hot key,
  stampede, single-flight lock, request coalescing; TTL jitter (60 → 57/61/64) and three more fixes.
  Watch-out: Q9's distractors. Check: Placement Q9.
- **c08.** Build on a `stack` (floor/left = used longest ago, top/right = just used): Dosa, Idli, Vada, Dosa, Upma
  (same pattern as the Chai question, so the check is not a replay); the guide's news trace in two scenes
  (2 hits; evicts Tech, World, Business). Name: eviction, LRU. Trap: "came in first" is FIFO. Check: Placement Q8.
- **c09.** Build: FIFO on the same news sequence (1 hit, evicts Sports first); LFU with counts in the chips
  (Sports×3 …), tie → inserted first (2 hits; evicts Tech, World, Business). Name: FIFO, LFU. Watch-out: the
  guide's policy table, FIFO threw out the favourite. Check: Caching revision Q3.
- **c10.** Build: four layers, nearest first. Name: browser cache, CDN. Trap: never cache a balance at payment.
- **c11.** Recap (reading and writing), recap (expiry, eviction, PDFs on the finish screen, A.26, A.27), exam card.

## 5. Try-it widgets

None: the engine's widgets (tokenizer, regex, dfa, grammar) do not fit caching. The traces are animated
instead. A small "cache simulator" widget (type a request sequence, pick LRU/LFU/FIFO, watch the tray)
would earn its place here; reported to the lead.

## 6. How the block ends

The learner has seen each trace fully worked (Dosa, news LRU), then the same sequence under a different
rule (FIFO, LFU), then solves the Chai check alone; the two written answers are built line by line in
the exam shape, and the exam card lists what the paper asks.

## Stack technique

The engine has no "move a chip from the middle" or "remove the floor chip" move. `tray()` in
`build_walk.mjs` pops back to the common prefix and pushes the new order, so the tray always shows the
exact list; `verify_walk.mjs` replays every push/pop/set and compares the tray after each reveal with the
LRU/FIFO/LFU simulators.

## Phase D: cold self-review (fixes made)

- The LRU build used the exact Chai question, which made the later Check a replay; switched the build to a
  new sequence of the same pattern (Dosa, Idli, Vada, Dosa, Upma) and removed the answer from the watch-out.
- "hit ratio" was on the stage before it was named; now it appears with its naming reveal.
- The famous "two hard things" quote contains "invalidation"; moved from the Why scene to the Name-it scene.
- "FIFO" and "eviction" appeared in the stampede watch-out before c08/c09; rewritten in plain words
  ("change who leaves a full cache"); the real question keeps its wording, and its wrong-option reason spells
  FIFO out (first in, first out).
- Removed "CDN" from a check line before c10 names it.
- c05 exam scene was 97 words; trimmed. One 37-word sentence split.
- Request chips overlapped value chips in the three-box picture; moved the waypoints and values apart.
- Check options and per-option reasons may name later terms (eviction, invalidation, sharding) because the
  real questions are quoted verbatim; the reasons explain each such term in plain words.
