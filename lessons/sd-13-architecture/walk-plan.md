# SD block 13 walkthrough v2: plan (HLD 9 · Architecture and communication)

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/system-design/walk-brief.md`. Content checklist: guide `p7_hld8_10.html` HLD 9
(§9.1–9.4), Practice Bank A.34–A.35, Part B variants. Numbers are rechecked in `verify_walk.mjs`.

## 1. What the exam asks

- **Demo Q15** (`portal/demo-contest-section1-quiz.md`, 2 marks): payments down during a
  festival, browsing and carts still work → Fault isolation. Distractors: data normalization,
  strong consistency, centralized processing.
- **Placement Q3** (`portal/quiz-contest-placement.md`): database per service → each service
  owns its own data (trap: one shared database).
- **Placement Q4**: persistent two-way channel → WebSocket (trap: SSE is persistent but one-way).
- **Milestone Q12** (`portal/quiz-system-design-milestone.md`): long polling → servers hold
  requests for updates (trap: "clients repeatedly send requests" = short polling).
- **Milestone Q17, Q19**: entry point for multiple backends → API Gateway; advantage → one
  entry point for clients (traps: DB index, message queue, "replaces databases").
- **Traffic/LB/Gateway Revision Q4** (no portal key): authenticate every request once → centralized
  authentication at the API gateway.
- **Post-class HLD Intro Q7** (no portal key): invalid upstream response → 502 Bad Gateway.
- **Written (Part B variants):** "Monolith vs microservices?", "Responsibilities of an API
  gateway?", "Polling vs long polling vs WebSockets vs SSE?" (4-step shape).
- **Design question:** live sports scores → SSE + pub/sub fan-out (guide §9.4 trap box).

## 2. Starting point

Learners know HTTP requests/responses, a backend with a database, load balancers (block 07),
caching, replication and CAP (blocks 08–11), and message queues and pub/sub (block 12). They
have never compared architecture styles or heard of circuit breakers, long polling or SSE.

## 3. Concepts (teaching order, prerequisite)

1. **c01 Monolith** (none) — one program, one deploy, one DB; one bug sinks all.
2. **c02 Microservices + database per service** (c01) — split by business line; ask via API, never peek.
3. **c03 Modular monolith and choosing** (c02) — costs of splitting; middle path; table + written answer.
4. **c04 API gateway** (c02) — one front door: auth, rate limit, routing once; TLS termination,
   aggregation, SPOF; 502; written answer.
5. **c05 Fault isolation** (c02) — Demo Q15 built on stage.
6. **c06 Tools for fault isolation** (c05) — timeout, bulkhead, circuit breaker, backoff + jitter, graceful degradation.
7. **c07 Short vs long polling** (HTTP) — timelines on a time axis.
8. **c08 WebSocket vs SSE** (c07) — two-way vs one-way timelines; cricket at scale.
9. **c09 Choosing a real-time technique** (c07, c08) — table, rule, written answer.
10. **c10 Recap** — two recap screens, exam card (A.34, A.35, PDFs on the finish screen).

## 4. Per concept

| | Core idea | Analogy (chosen of 2–3) | Animation | Trap | Check |
|---|---|---|---|---|---|
| c01 | one codebase, one deploy, one DB | one big shop with one billing counter (vs. a single kitchen, a one-man band) | three module chips flow into one program box; payments goes red, then the whole box | — | none (concept is simple) |
| c02 | each service owns its data | food court stalls (vs. departments, flats) | three services + three DBs appear; orders → users-data shortcut (trap) then orders → users via API | shared DB distractor | Placement Q3 (real) |
| c03 | split only when needed | — | three cost lines appear; walled modules inside one deploy | "microservices always" | new: 40 teams → microservices |
| c04 | auth + rate limit + routing once | reception desk (vs. airport security, toll plaza) | phone → front door; checks 1–3 appear; route to Posts; extra jobs around the door | index/queue distractors; 502 vs 400 | Traffic Q4 (real) |
| c05 | one failure stays local | ship compartments | Demo Q15: payments red, browse/cart turn green | three distractors | Demo Q15 (real) |
| c06 | tools that contain failure | home trip switch | workers turn red one by one; pools 4/16; closed → open → half-open | instant retries | new: circuit breaker |
| c07 | who starts the exchange | "are we there yet?" | short polling 0–25 s with news at 12 s seen at 15 s; long polling held request | "clients repeatedly send" | Milestone Q12 (real) |
| c08 | persistent two-way vs one-way | phone call vs radio | upgrade then hi/hey both ways; score stream 45/1 → 52/2 | SSE is not two-way; 10 million polls/s | Placement Q4 (real) |
| c09 | "who sends, how often?" | — | table rows appear one technique at a time | — | new: stock ticker → SSE |

Every check is answerable from the scenes before it. Real past questions are quoted word for word
and compared with the portal files by the verifier.

## 5. Try-it widgets

None: the engine's widgets (tokenizer, regex, dfa, grammar) do not fit this block. The timelines
are the interactive part (one reveal per message).

## 6. How the block ends

The three written variants are built line by line in exam scenes (c03-exam2, c04-exam, c09-exam)
in the 4-step shape (definition → how it works → example → trade-off), after the learner has seen
each piece built. The exam card lists every MCQ form from the past papers.

## Phase D: cold self-review (fixes made)

- Name-it scenes first drew all their labels at once, so the term showed on stage before the text
  named it: every label now appears on the reveal that names it.
- c03-exam2's first answer line ran off the stage: split into two lines.
- The two comparison tables only fitted at 18 px: cells now break over two lines (fit ≥ 22 px).
- c05-build: the "still works" label sat on the cart → orders arrow; moved beside the chips.
- c06-build2: "closed" for a switch can read as "blocked" to a beginner; added "like a closed
  circuit that lets current flow".
- c06-watch used "idempotency key" (taught only in block 14); replaced with plain words.
- Trimmed c01-build and c04-build2 under 90 words; lengthened c05-picture above 40.
