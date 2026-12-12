# SD block 05 · HLD 1 Fundamentals: walkthrough plan

Written before the JSON (block-brief Phase A; `research/system-design/walk-brief.md`).
Content checklist: `sources/system-design/guide/p5_hld1_4.html` HLD 1 (1.1–1.4 and "How a request
reaches a server", "Web basics"), `pr_mcq_hld.html` A.21–A.22. Questions:
`portal/quiz-classroom-hld-intro.md` (7), `portal/quiz-postclass-hld-intro.md` (7),
`portal/quiz-sdse-quiz-contest.md` Q6–Q7, `portal/quiz-contest-placement.md` Q1,
`portal/quiz-system-design-milestone.md` Q4, `portal/demo-contest-section1-quiz.md` Q20.

## 1. What the exam asks

- **MCQ, 1–2 per paper** (guide: "one is always a capacity calculation"). Demo Q20: 7,200
  requests/hour, 5 s each, one at a time → 10 workers (Little's law). Pattern A.22.
- **Request path MCQs** (pattern A.21): the order DNS → connect → HTTP request → response
  (classroom Q1 = quiz contest Q6), what an IP address is for (classroom Q2), what DNS does
  (placement Q1), DNS caching until the TTL expires (post-class Q4), the client (post-class Q1),
  API (classroom Q5), HTTPS certificate and what HTTPS protects (classroom Q4, quiz contest Q7),
  REST URL (post-class Q5), PATCH (post-class Q6), 200 (classroom Q3), 502 (post-class Q7).
- **Latency vs throughput**: classroom Q7 (more workers, same 100 ms → throughput doubled),
  milestone Q4 (latency = time taken for a response).
- **Diagram question** parts 1–2 (`demo-contest-coding-sections.md` Section 4, AI-evaluated):
  5 FRs + pick 2 for v1; 4 NFRs each with a number. The model answer is in `p8_hld11_written.html` 11.1.
- No demo written question is from HLD 1, so there is no 4-step written `exam` scene; the
  diagram-question parts 1–2 get the built model answer instead.
- Not in this block: classroom Q6 (vertical scaling), post-class Q2 (single point of failure)
  and Q3 (shared session store) are HLD intro quiz questions but belong to block 06.

## 2. The beginner's starting point

Knows web apps, HTTP verbs from a backend course, SQL. Has never named DNS steps in order, never
computed workers or QPS, never written an NFR with a number.

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | Client, server and API | — |
| c02 | DNS, IP addresses and DNS caching (TTL) | c01 |
| c03 | The request path in order; HTTP, TCP, HTTPS | c02 |
| c04 | HTTP methods and REST URLs | c03 |
| c05 | Status codes | c04 |
| c06 | Latency vs throughput (the highway) | c03 |
| c07 | Percentiles: p50 and p99 | c06 |
| c08 | Capacity of one worker; workers needed, round up | c06 |
| c09 | Little's law (demo Q20, the workers filling up) | c08 |
| c10 | QPS, peak and storage from DAU | c09 |
| c11 | Functional vs non-functional requirements (+ diagram parts 1–2) | c06, c10 |
| c12 | Design trade-offs | c11 |
| c13 | Recap and exam card | all |

## 4. Per concept

- **c01** Core: whoever sends the request is the client. Analogy: a customer and a waiter's
  kitchen; picked the restaurant counter (customer orders from a menu card = API). Build: app
  box → request → service box → response. Trap: a server calling another service is the client
  in that call. Check: post-class Q1 (weather app).
- **c02** Core: names are for people, numbers for machines. Analogy: phone contacts (name →
  number). Build: the browser asks the resolver for `chaichain.in`, gets `192.0.2.25`; the
  resolver keeps the answer until its TTL runs out; the record changes but the cached answer
  still sends users to the old server. Trap: DNS does not deliver pages, encrypt, or spread
  load (placement Q1 options). Check: post-class Q4.
- **c03** Core: find the address, connect, ask, get the answer. Build: request travelling
  across the stage with `copy` moves: name → resolver → IP back → TCP/TLS handshake →
  `GET /menu` → `200 OK + page`. Trap: what HTTPS does and does not do (quiz contest Q7,
  classroom Q4). Check: classroom Q1 / quiz contest Q6 in full.
- **c04** Build (table): five methods on `/books/815`. Trap: `POST /fetchBook815` (verb in the
  URL), PUT vs PATCH, POST not safe to repeat. Check: post-class Q6 (PATCH).
- **c05** Build (table): the families 2xx/3xx/4xx/5xx, then the codes. Trap: 401 vs 403,
  502 vs 503, 429 is the client's fault. Check: post-class Q7 (502).
- **c06** Analogy: the highway. Build: one car crosses in 5 s (fly); a second lane: two cars
  cross in the same 5 s → twice the cars per hour, each car still 5 s. Name latency,
  throughput. Trap: "1.2 s" vs "400 requests per second". Check: classroom Q7.
- **c07** Build: 100 requests, 98 at 100 ms and 2 at 3,000 ms: average 158 ms looks fine, p50
  100 ms, p99 3,000 ms. Check: meaning of "p99 < 200 ms".
- **c08** Build: 50 ms → 20 per second; 8 workers → 160; 2,000 ÷ 160 = 12.5 → 13. Trap: 12
  servers give 1,920 < 2,000; headroom (N+1). Check: round-up question.
- **c09** Build: the stack of busy workers fills 2 per second for 5 seconds and stays at 10.
  Then the three-line written method (rate per second, one worker's rate, divide; check
  720 × 10 = 7,200). Trap: not converting per hour to per second. Check: demo Q20 in full.
- **c10** Build: Instagram: 500M × 10 ÷ 86,400 ≈ 58,000/s, peak ≈ 150,000/s, uploads ≈ 1,200/s,
  200 TB a day, read:write ≈ 50:1. Check: 1M DAU × 20 ÷ 86,400 ≈ 230.
- **c11** Build: six chips fly into FR / NFR columns. Trap: "should be fast" is not an NFR.
  Exam scene: diagram parts 1–2 for Instagram, line by line.
- **c12** Build (table): gain vs pay for cache, read copies, splitting data, strong
  consistency, queues, indexes, fan-out, microservices, in plain words (later blocks name them).
  Check: read copies' cost.
- **c13** Recap (2 screens) and exam card with A.21–A.22 and the finish-screen PDFs.

## 5. Try-it widgets

None fits (the engine's widgets are for compilers). The machines are animated instead.
Engine wish: a "slider" widget (arrival rate, time per request → workers).

## 6. How the block ends

Little's law is fully worked (demo Q20), then the Instagram numbers reuse the same "convert to per
second" step with less help, then the learner does the 1M DAU check alone.

## 7. Phase D: cold self-review (fixes)

See the end of this file.

### Fixes after the cold read

- c01's real check (post-class Q1) has an option naming "DNS resolver" before DNS is taught. The question is quoted verbatim, so its options are exempt from the term lint; the explanation of that option describes the component in plain words ("only looks up the number for a name, next concept").
- c02's watch-out named HTTPS before c03 taught it: now "the secure connection's job (next concept)".
- "NFR" appeared in c07 and c10 before c11 spelled it out: reworded to "requirement targets" / "requirements part".
- "URL" appeared in c04-build before c04-name spelled it out: now "no verbs inside the address".
- HTTPS had no full form at first use: "HTTPS (HTTP Secure)". "AI marker" spelled out as artificial intelligence.
- c02's "when the record changes" and c09's "written method" were build scenes after Name-it (spec order): the first became a watch-out, the second moved before Little's law is named (its text no longer uses the name).
- Name-it stages showed the term (p50/p99, capacity formulas, the QPS formula) before the reveal that names it: those elements now appear with the naming reveal.
- The trade-off table was too wide to render at 24 px: cells shortened to two or three words; the text carries the detail.
- Every quoted real check (post-class Q1, Q4, Q6, Q7; classroom Q1, Q7; demo Q20) is compared word for word with the portal files by the verifier, and against the instructor's key where one exists (demo Q20 → C, quiz contest Q6 → B).
