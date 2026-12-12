window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-14-01', block: '14', topic: 'Rate limiting', skill: 'recognize', type: 'mcq',
    prompt: 'A public <code>API</code> allows 60 requests per minute per API key. A client sends its 61st request inside the same minute. What should the API gateway return?',
    options: ['200 OK, after holding the request until the next minute', '429 Too Many Requests, with a Retry-After header', '500 Internal Server Error', '503 Service Unavailable'],
    answer: 1,
    why: 'The client is over its limit, so the gateway refuses the request cheaply with 429 Too Many Requests. Retry-After tells the client how many seconds to wait.',
    wrong: { 0: 'Holding requests open ties up the gateway, the very load rate limiting exists to prevent. The extra request is refused.', 2: '500 means the server itself broke. The server is fine; the client is over its limit.', 3: '503 means the service is down or overloaded for everyone. A per-client limit is signalled with 429.' },
    source: 'new'
  },
  {
    id: 'sd-14-02', block: '14', topic: 'Rate limiting', skill: 'recognize', type: 'mcq',
    prompt: 'A ticket site wants to stop scalper bots from flooding its booking API, while normal users are rarely affected. Where should the rate limit be enforced, and where should its counters live?',
    options: ['In every backend service, with counters in each service\'s memory', 'At the API gateway, with counters in a shared store like Redis', 'In the database, with one row per request', 'In the CDN, with counters in the browser cache'],
    answer: 1,
    why: 'The gateway is the single entry point, so it can refuse extra requests before any service does work. A shared store like Redis lets every gateway copy see the same count.',
    wrong: { 0: 'Repeating the limit in every service duplicates logic, and per-process counters let a client get N times the limit across N copies.', 2: 'Writing a database row per request adds load to the very system being protected.', 3: 'The browser cache belongs to the client, which a bot controls; and dynamic booking calls do not go through the CDN cache.' },
    source: '(related: Portal: System Design Milestone Q19, gateway responsibilities)'
  },
  {
    id: 'sd-14-03', block: '14', topic: 'Rate limiting', skill: 'produce', type: 'mcq',
    prompt: 'The limit is 100 requests per minute. There are 3 API gateway copies behind a load balancer, and each copy counts requests in its own memory. Roughly how many requests per minute can one client get through?',
    options: ['100', '33', '300', '103'],
    answer: 2,
    why: 'The load balancer spreads the client\'s requests across the copies, and each copy allows 100 on its own counter: 3 × 100 = 300. The fix is one shared counter in Redis.',
    wrong: { 0: '100 would hold only with one shared counter that all copies read.', 1: 'Each copy allows the full 100, not a third of it; nothing splits the limit.', 3: 'The counters are independent, so the excess is a whole 100 per extra copy, not 3.' },
    source: 'new'
  },
  {
    id: 'sd-14-04', block: '14', topic: 'Rate limiting', skill: 'recognize', type: 'mcq',
    prompt: 'Which rate-limiting algorithm allows a client that has been quiet to send a short burst of requests, while holding the long-run average to a fixed rate?',
    options: ['Token bucket', 'Leaky bucket', 'Fixed window counter', 'Round robin'],
    answer: 0,
    why: 'The token bucket refills at r tokens per second up to capacity b. A quiet client builds up to b tokens and can spend them at once; a busy client gets only the refill rate.',
    wrong: { 1: 'A leaky bucket releases requests at a fixed rate: smooth output, no bursts.', 2: 'A fixed window counts per minute and resets; its known flaw is up to 2× the limit at the window edge, not a controlled burst.', 3: 'Round robin is a load-balancing order, not a rate limiter.' },
    source: 'new'
  },
  {
    id: 'sd-14-05', block: '14', topic: 'Rate limiting', skill: 'produce', type: 'input',
    prompt: 'A token bucket has capacity 5 and refills 1 token per second. It starts full. 8 requests arrive together at t = 0, and 3 more arrive together at t = 2 s. How many of the 11 requests get <code>429</code>? Type a number.',
    accept: ['4'],
    why: 't = 0: 5 tokens serve 5 requests, 3 get 429, bucket empty. By t = 2 s, 2 tokens have refilled: 2 of the 3 new requests are served, 1 gets 429. Total 3 + 1 = 4.',
    source: 'new'
  },
  {
    id: 'sd-14-06', block: '14', topic: 'Rate limiting', skill: 'explain', type: 'mcq',
    prompt: 'A fixed window counter allows 100 requests per minute, resetting at :00. A client sends 100 requests at 12:00:59 and another 100 at 12:01:00. What happens?',
    options: ['All 200 are allowed: twice the limit within 2 seconds', 'Only the first 100 are allowed', 'All 200 are refused', 'The second 100 wait in a queue and leave one per second'],
    answer: 0,
    why: 'The two batches fall in two different windows, each with its own fresh count of 100, so all 200 pass in 2 seconds. A sliding window would count the last 60 seconds and refuse the second batch.',
    wrong: { 1: 'That is what a sliding window does. The fixed window resets at 12:01:00 and forgets the first batch.', 2: 'Each batch is within its own window\'s limit of 100, so none is refused.', 3: 'Queuing and leaking at a fixed rate is the leaky bucket, a different algorithm.' },
    source: 'new'
  },
  {
    id: 'sd-14-07', block: '14', topic: 'Idempotency and safe retries', skill: 'recognize', type: 'mcq',
    prompt: 'Each request below timed out, and the client cannot tell whether it ran on the server. Which one is NOT safe to send again as it is?',
    options: ['GET /orders/42', 'PUT /users/7/email with the same new email', 'POST /payments with amount ₹500', 'DELETE /cart/items/3'],
    answer: 2,
    why: 'POST is not idempotent: each POST /payments creates a new payment, so repeating it after an unseen success charges again. GET, PUT and DELETE have the same effect however many times they run.',
    wrong: { 0: 'GET only reads; reading twice changes nothing.', 1: 'PUT sets the same value again, so the effect is the same as once.', 3: 'The second DELETE finds the item already gone; the server state is the same even if the reply is 404.' },
    source: 'new'
  },
  {
    id: 'sd-14-08', block: '14', topic: 'Idempotency and safe retries', skill: 'recognize', type: 'mcq',
    prompt: 'A client retries <code>POST /payments</code> after a timeout, sending the same <code>Idempotency-Key</code> it used the first time. The first attempt had in fact charged the card. What should the server do?',
    options: ['Charge again, since it is a new HTTP request', 'Return the saved result of the first attempt without charging', 'Reply 429 Too Many Requests', 'Refund the first charge, then charge again'],
    answer: 1,
    why: 'The server stored key → result when it charged. The same key means the same payment, so it returns the saved result and charges nothing. The user pays exactly once.',
    wrong: { 0: 'That is the double charge the idempotency key exists to prevent.', 2: '429 is for a client over a rate limit; one retry is not that, and the client still would not know if it paid.', 3: 'Refund and recharge moves money for nothing and can fail halfway; the saved result already answers.' },
    source: 'new'
  },
  {
    id: 'sd-14-09', block: '14', topic: 'Idempotency and safe retries', skill: 'explain', type: 'mcq',
    prompt: 'A mobile app generates a fresh idempotency key every time it sends a request, including retries. Users still get charged twice after timeouts. Why?',
    options: ['Idempotency keys only work for GET requests', 'The server sees a different key on the retry, so it treats it as a new payment', 'The keys are too short to be unique', 'The server should have returned 429'],
    answer: 1,
    why: 'The key must name the logical operation, not the attempt. Make it once, before the first try, and send the same key on every retry; then the server finds it and returns the saved result.',
    wrong: { 0: 'Keys exist precisely for non-idempotent requests like POST payments; GET is already safe to repeat.', 2: 'A UUID is unique enough; the problem is that each retry deliberately uses a new one.', 3: 'Rate limiting has nothing to do with recognising a repeated payment.' },
    source: 'new'
  },
  {
    id: 'sd-14-10', block: '14', topic: 'Idempotency and safe retries', skill: 'recognize', type: 'mcq',
    prompt: 'A mobile app\'s <code>POST /orders</code> request, sent with an idempotency key, times out. Which retry policy is the safest?',
    options: ['Retry immediately in a loop until it succeeds', 'Retry up to 3 times, waiting 1 s, 2 s, then 4 s, each plus a small random extra', 'Retry exactly every 1 second, with no limit', 'Retry with a new idempotency key each time'],
    answer: 1,
    why: 'A timeout is a transient error and the key makes the POST safe to repeat. Exponential backoff with jitter gives the server room to recover and spreads clients out; the cap stops endless load.',
    wrong: { 0: 'Instant retries in a loop are the retry storm that keeps a struggling server down.', 2: 'Fixed 1-second retries from many clients land in sync, and with no limit they never stop.', 3: 'A new key makes every retry look like a new order, so duplicates appear.' },
    source: 'new'
  },
  {
    id: 'sd-14-11', block: '14', topic: 'Idempotency and safe retries', skill: 'recognize', type: 'mcq',
    prompt: 'Which of these errors is NOT worth retrying automatically?',
    options: ['A request timeout', '503 Service Unavailable', '400 Bad Request', 'A dropped connection before any reply'],
    answer: 2,
    why: '400 means the request itself is wrong, so it will fail the same way every time. Timeouts, 503 and dropped connections are transient: they may pass on their own, so a retry with backoff can succeed.',
    wrong: { 0: 'A timeout is transient; the server may simply have been slow.', 1: '503 means the service is temporarily unavailable, the classic transient error.', 3: 'A dropped connection is a network blip, transient by nature.' },
    source: 'new'
  },
  {
    id: 'sd-14-12', block: '14', topic: 'Seat locking and payment failure', skill: 'explain', type: 'mcq',
    prompt: 'The booking code is: <code>if seat.status == \'AVAILABLE\': seat.status = \'HELD\'</code>. Two users\' requests run it for the same seat at the same moment. What can happen?',
    options: ['Only the first request can win, because the code checks the status', 'Both can read AVAILABLE before either writes, so both users are told they hold the seat', 'The database always rejects the second write', 'The seat goes straight to BOOKED'],
    answer: 1,
    why: 'The read and the write are separate steps with a gap between them, a race condition. Both requests can pass the check before either writes. The hold must be atomic.',
    wrong: { 0: 'The check protects only if nothing happens between check and write; here both checks can run first.', 2: 'A plain status update is accepted both times; only an atomic hold or a unique constraint would stop it.', 3: 'The code only sets HELD; booking comes after payment.' },
    source: '(related: Demo Q19, never oversell)'
  },
  {
    id: 'sd-14-13', block: '14', topic: 'Seat locking and payment failure', skill: 'recognize', type: 'mcq',
    prompt: '<code>UPDATE seats SET status=\'HELD\', version=version+1 WHERE id=\'14C\' AND status=\'AVAILABLE\' AND version=7</code> reports 0 rows updated. What does that mean?',
    options: ['The database is down; send the same UPDATE again', 'Someone else changed the seat first; tell the user the seat is taken', 'The seat is now held for this user', 'The UPDATE is waiting for a row lock'],
    answer: 1,
    why: 'Optimistic locking: the row changes only if it is still AVAILABLE at version 7. Zero rows means another request already updated it, so this user lost and should see "seat taken".',
    wrong: { 0: 'A down database returns an error, not a row count; resending gives 0 rows again.', 2: 'The seat is held only when the UPDATE reports 1 row updated.', 3: 'Optimistic locking takes no lock and does not wait; it returns a row count at once.' },
    source: 'new'
  },
  {
    id: 'sd-14-14', block: '14', topic: 'Seat locking and payment failure', skill: 'recognize', type: 'mcq',
    prompt: 'Which Redis command places an atomic 10-minute hold on seat 14C for user42, failing if someone already holds it?',
    options: ['<code>SET seat:14C user42</code>', '<code>SET seat:14C user42 NX EX 600</code>', '<code>GET seat:14C</code>, then <code>SET seat:14C user42</code> if empty', '<code>SET seat:14C user42 EX 10</code>'],
    answer: 1,
    why: 'NX sets the key only if it does not exist, and EX 600 expires it after 600 seconds = 10 minutes. Redis runs the whole command at once, so a second user gets nil.',
    wrong: { 0: 'Without NX, the second SET simply overwrites the first holder.', 2: 'GET then SET is two steps: both users can GET an empty key before either SETs, a race condition.', 3: 'EX counts seconds, so this is a 10-second hold, and without NX it overwrites an existing holder.' },
    source: 'new'
  },
  {
    id: 'sd-14-15', block: '14', topic: 'Seat locking and payment failure', skill: 'recognize', type: 'mcq',
    prompt: 'A user pays for held seat 14C. The payment call times out, and the payment status is unknown. What should the booking system do?',
    options: ['Release the seat at once so others can buy it', 'Charge the card again to be sure', 'Mark the booking pending, keep the hold, and get the status from the payment provider or its webhook', 'Mark the seat BOOKED straight away'],
    answer: 2,
    why: 'The money may or may not have moved. Pending keeps the seat safe and charges nothing new; once the provider\'s status arrives, the system books or releases the seat.',
    wrong: { 0: 'If the payment did succeed, the seat could be sold to someone else while this user has paid.', 1: 'If the first payment did succeed, this charges the user twice.', 3: 'If the payment failed, the seat would be booked for someone who never paid.' },
    source: 'new'
  },
  {
    id: 'sd-14-16', block: '14', topic: 'Seat locking and payment failure', skill: 'explain', type: 'mcq',
    prompt: 'The card was charged, but the step that marks the seat BOOKED then failed. What should the system do?',
    options: ['Keep the money; the user can contact support', 'Refund automatically (a compensating step), so the money is never silently kept', 'Charge again and retry the booking', 'Mark the seat BOOKED for whoever selects it next'],
    answer: 1,
    why: 'When a later step of the flow fails, an earlier step is undone by a compensating step, here a refund. This chain of steps with undo steps is the saga pattern: never a silent loss.',
    wrong: { 0: 'Keeping money without a ticket is the silent loss the design must avoid.', 2: 'Charging again doubles the money taken; the booking can be retried without a new charge.', 3: 'The user who paid would lose the seat and the money.' },
    source: 'new'
  },
  {
    id: 'sd-14-17', block: '14', topic: 'Seat locking and payment failure', skill: 'explain', type: 'mcq',
    prompt: 'Why should a movie site place the seat hold when the user selects a seat, and not when the user opens the seat map?',
    options: ['Holds at view time would block thousands of browsers who never buy', 'Redis cannot store more than one hold per show', 'Seat maps are served from a CDN, which cannot hold locks', 'Holding at view time makes payment slower'],
    answer: 0,
    why: 'Thousands of people browse a popular show. Locking at view would mark seats held for people who are only looking. Lock only at select, and keep the hold short (5–10 minutes).',
    wrong: { 1: 'Redis holds one key per seat, many per show; that is not the reason.', 2: 'Where the map image is served from is unrelated to when the hold is placed.', 3: 'Payment speed is not affected; the problem is seats blocked by people who never buy.' },
    source: 'new'
  }
);
