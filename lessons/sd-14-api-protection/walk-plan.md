# System Design block 14 (HLD 10 · API protection) walkthrough v2: plan

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/system-design/walk-brief.md`. Content checklist: guide `p7_hld8_10.html`
HLD 10 (10.1–10.3) and the written-answer variants in `pr_written.html`. Every number
is recomputed in `verify_walk.mjs` (`facts()`).

## 1. What the exam asks

- No demo MCQ, mid-sem or portal question targets HLD 10 directly. The Practice Bank has
  no A.n pattern for it (patterns A.34–A.35 belong to block 13).
- The last-hour sheet (`p9_traps_checklist.html`) has two lines from this block:
  "Gateway: auth, rate limit (429), routing" and "Idempotency key for retries; seat hold
  atomic + expiry". The syllabus checklist lists 10.1 rate limiting, 10.2 idempotency and
  retries, 10.3 seat locking and payment failure.
- `pr_written.html` "Likely variants" has three written answers from this block:
  "Why rate limiting? How?", "What is idempotency? Why does it matter for retries?",
  "How do you prevent double-booking of a seat?". Each gets an exam scene built in the
  4-step shape (definition → how it works → example → trade-off).
- The block feeds the design question (block 15): the flash-sale and movie-ticket
  systems need 429 at the gateway, idempotency keys and seat holds. Demo Q19 (never
  oversell during a partition) is block 11's, related only.
- So the MCQs will be new stories of: which status code (429), which algorithm (token
  bucket bursts, fixed-window edge, leaky smooth), which method is idempotent (POST is
  not), what a retry with the same key does, what "0 rows updated" means, what to do
  when the payment status is unknown.

## 2. Starting point

The learner knows HTTP requests and status codes, SQL UPDATE/SELECT, and from earlier
blocks the load balancer (07), Redis as a shared store and TTL (06, 08), CAP (11) and
the API gateway (13). This is their first look at protecting an API.

## 3. Concepts (teaching order, prerequisite in brackets)

1. **c01 Rate limiting and 429** [gateway, load balancer] — count per client per window, refuse the extra with 429 + Retry-After; five reasons; at the gateway with Redis counters.
2. **c02 Token bucket and the other algorithms** [c01] — bucket animated as a `stack`; leaky bucket, fixed window (edge burst), sliding window in a table; written answer 1.
3. **c03 Idempotency** [HTTP methods] — the lost reply that charges twice; GET/PUT/DELETE vs POST.
4. **c04 Idempotency key** [c03] — key 7f3a, saved result, retry returns it; unique constraint for parallel retries; written answer 2 (first half).
5. **c05 Safe retries** [c04] — transient errors only, backoff 1-2-4 s, jitter, max retries.
6. **c06 Seat hold race** [c04 unique constraint] — check-then-set race; Redis SET NX EX 600; atomic, temporary hold, TTL.
7. **c07 Ways to make the hold atomic** [c06] — optimistic version column, pessimistic FOR UPDATE, unique (show_id, seat_id); don't lock at view.
8. **c08 Payment outcomes** [c06, c04] — success, failure/leave, unknown; compensation, saga, webhook; written answer 3.
9. **c09 Recap** — three recap screens and the exam card.

## 4. Per concept

| | Core idea | Analogy | Build / animation | Trap | Check |
|---|---|---|---|---|---|
| c01 | Count each client's requests per window; refuse the rest cheaply | metro turnstile, 10 per minute | counter user42 0→5/5, request #6 refused, reset | per-node counters: 3 × 100 = 300 | 61st request → 429 + Retry-After |
| c02 | Tokens refill at r up to b; a request needs a token | — (the bucket is the picture) | stack pops 3 tokens, #4 → 429; refill push, quiet 5 s → full at 3 | fixed window edge: 100 + 100 = 200 in 2 s | b=5, r=1: 8 at t=0, 3 at t=2 → 4 refused |
| c03 | Many times = once (effect) | lift button | table of 4 methods, row by row | DELETE replies differ (200, 404) but the effect is the same | which request is unsafe to repeat → POST /payments |
| c04 | One key per logical operation; server saves key → result | — | key 7f3a flies with request, store fills, retry returns saved result | new key on every retry = double charge | same key retry → return saved result |
| c05 | Retry only transient errors, wait 1-2-4 s + random, cap it | — | timeline: client A at 0, 1, 3, 7 s; client B jittered | retrying a 429 at once | safest policy |
| c06 | Check-and-set as one step | — | two-column race; then SET NX EX 600 → OK / nil | — | the if-then-set code race |
| c07 | DB ways: version (optimistic), FOR UPDATE (pessimistic), unique constraint | — | UPDATE lines, 1 row vs 0 rows; lock queue | lock at view blocks thousands | "0 rows updated" meaning |
| c08 | Success → BOOKED in one transaction; fail → expire/refund; unknown → pending | — | three flows, box by box | releasing or recharging on timeout | unknown status → pending |

## 5. Try-it widgets

None. The engine's widgets (tokenizer, regex, dfa, grammar) do not fit; the token bucket is
animated with a `stack` instead. Wished for: a small "rate limiter" widget where the learner
fires requests and watches tokens.

## 6. How the block ends

Each of the three written variants is built on the stage line by line in the 4-step shape
(c02-exam, c04-exam, c08-exam), after the full worked animation. The recap names the
PDFs on the finish screen, and the exam card lists the question shapes.

## Phase D: cold self-review (fixes made)

- Read `walk.json` cold. The first use of "API", "HTTP", "ID", "IP" was in c01-name;
  all spelled out there, and nowhere earlier (c01-why says "booking server").
- c02-why showed the fixed-window edge problem before the term existed: kept, since
  the term is named in c02-name2 and the watch-out returns to the same numbers.
- The idempotency written answer needs "backoff with jitter", which is only taught in
  c05; that last line of the model answer moved to c05-exam, which says so.
- "CP" in the double-booking answer is spelled out (Consistency and Partition
  tolerance) with a pointer to block 11.
- The token bucket build split "a token drops in" and "request 5 takes it" into two
  reveals, so the push and the pop are not one blurred move.
