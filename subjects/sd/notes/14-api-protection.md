# 14 · HLD 10 · API protection

> Sources: Syllabus & Exam Guide HLD 10 (10.1 rate limiting, 10.2 idempotency and retries, 10.3 seat locking and payment failure), Practice Bank Part B written variants ("Why rate limiting? How?", "What is idempotency? Why does it matter for retries?", "How do you prevent double-booking of a seat?"), last-hour sheet lines "Gateway: auth, rate limit (429), routing" and "Idempotency key for retries; seat hold atomic + expiry".
> Exam weight evidence: no demo, mid-sem or portal MCQ targets HLD 10 directly, and the Practice Bank has no A.n pattern for it. It matters in three ways: as likely written variants (the three above), as MCQ stories about 429, idempotent methods and retries, and inside the design question (block 15: the flash sale and movie-ticket booking need rate limiting, idempotency keys and seat holds). Related: Demo Q19 (never oversell during a partition) is block 11's CP question.

## Big picture

A public API (Application Programming Interface) must survive three everyday dangers. **Too many requests** from one client (bots, attackers, buggy retry loops) can starve everyone else: **rate limiting** refuses the extra with HTTP 429. **Retries** after a lost reply can repeat an action, such as a payment: an **idempotency key** makes the repeat harmless. **Two users at once** can grab the same seat: an **atomic hold with an expiry** makes sure only one wins, and a clear plan for payment success, failure and "unknown" keeps both the seat and the money safe.

> **Analogy:** a cinema entrance. A turnstile lets only so many people through per minute (rate limiting); a stamped ticket cannot be used twice (idempotency key); a seat with a "reserved for 10 minutes" card on it cannot be taken by a second person (seat hold with expiry).

> **Yaad rakho:** 429 at the gateway, same key = same result, seat hold atomic + expiry.

## Concepts

### Rate limiting

- **Plain meaning:** count how many requests each client makes in a time window and refuse the extra. The client is identified by an **API key**, a **user ID (identifier)** or an **IP (Internet Protocol) address**.
- **The refusal:** HTTP (HyperText Transfer Protocol) status **429 Too Many Requests**, plus a **Retry-After** header saying how many seconds to wait.
- **Why (list these in a written answer):**
  1. stops abuse and bots (ticket scalping);
  2. protects against **DoS (Denial of Service)** attacks and accidental retry storms;
  3. fair use between clients (one client cannot starve the rest);
  4. controls cost.
- **Where:** at the **API gateway**, before any service does work, with the counters in a **shared store like Redis**, so every gateway node sees the same count.
- **Analogy:** a metro turnstile that lets 10 people through per minute per ticket. It only counts, so refusing is cheap.

**Algorithms** [Guide 10.1]:

| Algorithm | How | Note |
|---|---|---|
| Token bucket | Bucket refills at r tokens/s up to capacity b; each request takes a token; empty → 429 | Allows short bursts up to b; **most common** |
| Leaky bucket | Requests queue and leave at a fixed rate | Smooth output, no bursts |
| Fixed window counter | Count per minute, reset at :00 | Simple; a burst of 2× at the window edge |
| Sliding window log / counter | Count over the last 60 s, exactly or by weighted estimate | Accurate; more memory |

> **Exam tip:** match the clue. "Allows bursts up to a size" → token bucket. "Smooth, fixed output rate" → leaky bucket. "Twice the limit at the boundary" → fixed window. "Accurate over the last minute" → sliding window.

### Idempotency and safe retries

- **Plain meaning:** an operation is **idempotent** if doing it many times has the same effect as doing it once.
- **Analogy:** a lift button. Pressing it five times calls the lift once.
- **HTTP methods:** GET, PUT and DELETE are idempotent by design. **POST is not**: two `POST /payments` = two charges.
- **Effect, not reply:** a second DELETE may reply 404 instead of 200, but the server state is the same, so DELETE is still idempotent.
- **The problem:** the client sends "pay ₹500", the server charges, but the response is lost (timeout). The client retries → charged twice.
- **The fix, idempotency key:** the client generates a unique key (a **UUID, Universally Unique Identifier**) per logical operation and sends it with every retry (`Idempotency-Key: 7f3a…`). The server stores key → result; if the key was already processed it returns the saved result instead of charging again. A **unique constraint** on the key in the DB (database) stops two parallel retries from both acting.
- **The key belongs to the operation, not the attempt:** make it once, before the first try, and reuse it. A new key per retry brings back the double charge.
- **Safe retries:**
  - retry only on **transient errors** (timeouts, 503 Service Unavailable), not on 400 Bad Request;
  - **exponential backoff**: wait 1 s, 2 s, 4 s … (doubling);
  - plus **jitter** (a random extra) so clients don't retry in sync;
  - a **maximum retry count**;
  - only for idempotent operations, or with an idempotency key;
  - after a 429, wait for Retry-After.

### Seat locking and payment failure

Movie or flight seat booking flow [Guide 10.3]:

1. **User selects seat 14C** → the system places a **temporary hold** (a lock with an expiry, e.g. 5–10 minutes). The seat shows "held" to everyone else.
2. **The hold must be atomic** so two users can't both get it. Read-then-write code ("if AVAILABLE, set HELD") has a gap: both requests can read AVAILABLE before either writes, a **race condition**. Ways to make it atomic:
   - **Pessimistic locking:** `SELECT … FOR UPDATE` inside a transaction; the second user waits, then fails.
   - **Optimistic locking:** a version column:

         UPDATE seats SET status='HELD', version=version+1
         WHERE id='14C' AND status='AVAILABLE' AND version=7;

     0 rows updated → someone else won → tell the user "seat taken".
   - **Distributed lock / atomic set in Redis:** `SET seat:14C user42 NX EX 600` (NX = only if Not eXists; EX = expire after 600 s = 10 minutes).
   - **A unique constraint on (show_id, seat_id)** in the bookings table as the last line of defence.
3. **User pays** (with an idempotency key).
4. **Payment succeeds** → mark the seat BOOKED in **one transaction**, release the hold, send the ticket asynchronously.
5. **Payment fails or the user leaves** → the hold expires automatically (its TTL, time to live) or is released at once → seat AVAILABLE again. If money was taken but booking failed → automatic **refund / compensation** (the **saga** pattern), never a silent loss.
6. **Payment status unknown (timeout)** → mark "pending", check with the payment provider or wait for its **webhook**; **don't charge again; don't release the seat** until the status is known.

- **Why not lock at "view seat map"?** Locks would block thousands of browsers. Lock only at "select", and keep it short-lived.
- This is a **CP choice** (block 11): refuse rather than risk two owners of one seat.

## Worked examples

### Token bucket trace (new example)

Capacity b = 3, refill r = 1 token per second, starts full.

    t = 0 s   4 requests  → tokens 3,2,1,0 → served, served, served, 429 (Retry-After: 1)
    t = 1 s   1 token in  → request 5 served → tokens 0
    t = 1–6 s quiet       → tokens 1, 2, 3, then full (extra tokens spill away)
    t = 6 s   burst of 3 allowed at once

### Count the 429s (new example)

b = 5, r = 1/s, full at t = 0. 8 requests at t = 0, 3 at t = 2 s.

    t = 0: 5 served, 3 refused; bucket 0
    t = 2: 2 tokens refilled; 2 served, 1 refused
    total refused = 3 + 1 = 4

### Fixed-window edge [Guide 10.1]

Limit 100/min. 100 requests at 12:00:59, 100 at 12:01:00 → two windows, both allowed → **200 requests in 2 seconds (2× the limit)**. A sliding window at 12:01:00 still counts the 100 from one second ago and refuses the second batch.

### Per-node counters (new example)

Limit 100/min, three gateway copies each counting in its own memory → the client gets 3 × 100 = **300**/min. Fix: one shared counter in Redis.

### Retried payment with a key [Guide 10.2]

    try 1: POST /payments ₹500, Idempotency-Key: 7f3a → charge ₹500, save 7f3a → paid, R1 → reply lost
    retry: POST /payments ₹500, Idempotency-Key: 7f3a → key found → return "paid, R1", no charge
    total charged: ₹500 (without the key: ₹1,000)

### Exponential backoff (new example)

Waits 1 s, 2 s, 4 s → tries at 0, 1, 3, 7 s; stop after 3 retries. With jitter, another client might try at 0, 1.3, 3.4, 6.8 s.

### Two users, seat 14C [Guide 10.3]

    Asha: SET seat:14C asha NX EX 600 → OK      (holds 14C for 10 minutes)
    Ravi: SET seat:14C ravi NX EX 600 → (nil)   → "seat taken"

Optimistic version: seat at version 7; Asha's UPDATE → 1 row, version 8; Ravi's UPDATE (still "version=7") → 0 rows → "seat taken".

## How it is asked

- **No past MCQ** in the demo, mid-sem or portal quizzes targets this block directly, and the Practice Bank has no A.n pattern for it. Expect new stories of these shapes (2 marks each):
  - "A client exceeds its limit. Which status code?" → 429 Too Many Requests (+ Retry-After).
  - "Which algorithm allows bursts?" → token bucket; "smooth fixed rate" → leaky bucket; "2× at the boundary" → fixed window.
  - "Which request is unsafe to retry blindly?" → POST.
  - "Retry with the same idempotency key, first attempt already charged?" → return the saved result, don't charge.
  - "UPDATE … AND version=7 returns 0 rows" → someone else won; seat taken.
  - "Payment times out, status unknown?" → pending; ask the provider/webhook; don't charge again; don't release the seat.
- **Written (part of the 30 HLD marks), likely variants:** "Why rate limiting? How?", "What is idempotency? Why does it matter for retries?", "How do you prevent double-booking of a seat?". Write 5–8 lines: definition → how it works → example → trade-off.
- **Design question (block 15):** flash sale (rate limit at the gateway, idempotent orders, never oversell) and movie tickets (seat hold, payment outcomes).

## Exam recipe

**Rate-limiting answer**
1. Define: cap requests per client (API key / user / IP) per time window.
2. Refuse the extra with 429 Too Many Requests + Retry-After.
3. Why: abuse/bots, DoS and retry storms, fairness, cost.
4. How: at the API gateway, token bucket (bursts up to b) or sliding window, counters in Redis.

**Idempotency answer**
1. Define idempotent (many times = once); GET/PUT/DELETE yes, POST no.
2. Problem: lost reply → retry → double charge.
3. Fix: idempotency key per operation, sent on every retry; server stores key → result; unique constraint.
4. Retries: transient errors only, exponential backoff + jitter, max count.

**Double-booking answer**
1. Hold at select, atomic, with expiry (5–10 min).
2. Atomic via SELECT FOR UPDATE / version column / Redis SET NX EX + unique (show_id, seat_id).
3. Pay with an idempotency key; success → BOOKED in one transaction; fail → release, refund if charged; unknown → pending.
4. CP choice: refuse rather than two owners.

## Traps

- Answering 503 or 500 for "too many requests" → it is **429**; 503 means the server itself is unavailable.
- Per-node counters → N gateway copies let N × the limit through. Use a shared store (Redis).
- Thinking the fixed window is exact → up to 2× the limit passes at the window edge.
- Saying PUT is not idempotent or POST is → GET, PUT, DELETE are; POST is not.
- Thinking a different reply (404 on the second DELETE) breaks idempotency → idempotency is about the effect.
- Generating a new idempotency key on each retry → the server sees two payments. One key per logical operation.
- Retrying instantly, forever, or on 400 errors → backoff + jitter, a cap, transient errors only.
- "Check then set" in two steps → race condition. The hold must be atomic.
- Locking seats when users only view the map → blocks thousands. Lock at select, short-lived.
- On a payment timeout, releasing the seat or charging again → mark pending and ask the provider.

## Practice

1. A login API allows 5 attempts per minute per IP. What should the 6th attempt in the same minute receive, and why is this useful?

<details><summary>Answer</summary>

429 Too Many Requests with a Retry-After header. It stops password-guessing bots and protects the service from floods, while normal users are rarely affected.

</details>

2. A token bucket has b = 4, r = 2 tokens per second and starts full. 6 requests arrive at t = 0 and 3 at t = 1 s. How many are refused?

<details><summary>Answer</summary>

t = 0: 4 served, 2 refused; bucket 0. By t = 1 s, 2 tokens: 2 served, 1 refused. Total refused = 3.

</details>

3. Why is `PUT /users/7/email` safe to retry after a timeout but `POST /payments` is not? How do you make the POST safe?

<details><summary>Answer</summary>

PUT sets the same value again, so repeating it has the same effect as once (idempotent). POST creates a new payment each time, so a retry after an unseen success charges twice. Make it safe with an idempotency key: the client sends one unique key per payment on every retry; the server stores key → result and returns the saved result for a repeat.

</details>

4. A client retries every 1 second, forever, on any error. List three things wrong with this policy.

<details><summary>Answer</summary>

It retries non-transient errors (e.g. 400) that will never succeed; fixed 1-second retries from many clients arrive in sync (no exponential backoff, no jitter); and there is no maximum, so it adds load forever. It is also unsafe for non-idempotent operations unless they carry an idempotency key.

</details>

5. Explain how you would stop two users booking seat 14C for the same show, and what happens if the payment times out.

<details><summary>Answer</summary>

On select, place an atomic temporary hold with an expiry: `SET seat:14C user42 NX EX 600` in Redis, or an optimistic UPDATE with a version column (0 rows → seat taken), or SELECT FOR UPDATE; back it with a unique constraint on (show_id, seat_id). The second user is told "seat taken". The user pays with an idempotency key. If the payment times out, mark the booking pending, keep the hold, and check with the payment provider or wait for its webhook; do not charge again and do not release the seat until the status is known.

</details>

## One-day revision

- **Rate limiting:** cap requests per client (API key / user ID / IP) per window; refuse with **429 Too Many Requests** + **Retry-After**. Why: abuse and bots, DoS and retry storms, fairness, cost. Where: the **API gateway**, counters in **Redis** (shared, else N copies = N × limit).
- **Algorithms:** token bucket (refill r/s up to b, a request takes a token, empty → 429, bursts up to b, most common); leaky bucket (fixed output rate, smooth, no bursts); fixed window (count per minute, reset at :00, 2× burst at the edge: 100 at 12:00:59 + 100 at 12:01:00 = 200 in 2 s); sliding window (last 60 s, accurate, more memory).
- **Mini example:** b = 3, r = 1/s, 4 requests at t = 0 → 3 served, 1 × 429 (Retry-After: 1).
- **Idempotent:** many times = once. GET, PUT, DELETE yes; POST no. Effect, not reply.
- **Idempotency key:** UUID per logical operation, sent on every retry; server stores key → result, returns it on a repeat; unique constraint stops parallel duplicates. ₹500 once instead of ₹1,000.
- **Safe retries:** transient errors only (timeouts, 503), exponential backoff 1, 2, 4 s + jitter, max retries, idempotent or keyed; respect Retry-After.
- **Seat hold:** at select, temporary hold with expiry (5–10 min), atomic: SELECT FOR UPDATE (pessimistic), version column with 0 rows = lost (optimistic), Redis `SET seat:14C user42 NX EX 600`, unique (show_id, seat_id). Not at view.
- **Payment:** success → BOOKED + release hold in one transaction, ticket async; fail/leave → hold expires (TTL) or released → AVAILABLE; charged but not booked → refund (compensation, saga); unknown → pending, ask provider / webhook, no second charge, no release.

## Two-hour revision

- 429 Too Many Requests + Retry-After; rate limit at the API gateway; counters in Redis.
- Token bucket = bursts up to b, most common; leaky = smooth; fixed window = 2× at the edge; sliding = accurate.
- Idempotent = many times = once; POST is not; idempotency key → saved result, no double charge.
- Retries: transient only, backoff 1-2-4 s + jitter, max count.
- Seat: atomic hold + expiry (NX EX 600 / version / FOR UPDATE / unique constraint); lock at select.
- Payment unknown → pending; don't charge again, don't release.

## Thirty-minute revision

- Too many requests → **429** + Retry-After, at the gateway, Redis counters.
- **Token bucket** allows bursts up to b; fixed window lets 2× through at the edge.
- **POST is not idempotent**; GET, PUT, DELETE are.
- Same **idempotency key** → server returns the saved result, charges once.
- Retry: timeouts/503 only, **1 s, 2 s, 4 s + jitter**, max retries.
- Seat: **atomic hold with expiry** — `SET seat:14C user42 NX EX 600`; 0 rows updated = someone else won.
- Payment success → BOOKED in one transaction; fail → expire/release, refund if charged; unknown → **pending**.
