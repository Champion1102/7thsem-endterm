# 13 · HLD 9 · Architecture and communication

> Sources: Syllabus & Exam Guide HLD 9 (§9.1–9.4) [guide p7]; Practice Bank patterns A.34 (microservices: fault isolation and database per service) and A.35 (real-time updates); Practice Bank Part B variants "Monolith vs microservices?", "Responsibilities of an API gateway?", "Polling vs long polling vs WebSockets vs SSE?"; Demo Q15; Portal: Contest Placement Q3, Q4; System Design Milestone Q12, Q17, Q19; Traffic/Load Balancers/API Gateways Revision Q4; Post-class Quiz HLD Introduction Q7.
> Exam weight evidence: Demo MCQ Q15 (fault isolation, 2 marks) is the instructor's own mock. The placement and milestone quizzes asked database per service, WebSocket, long polling and the API gateway as an entry point. No demo written question comes from this block, but three Part B variants do (monolith vs microservices, gateway duties, the four real-time techniques), and the Instagram / live-scores design questions need the gateway and SSE.

## Big picture

This block answers two questions. First, how do you cut a big application into parts: one program (a **monolith**), one program with strict walls inside (a **modular monolith**), or many small independently deployed **microservices** that each own their data? Second, how do those parts talk to clients: one front door (the **API gateway**, API = Application Programming Interface) doing authentication, rate limiting and routing once; designs that keep one failure from sinking everything (**fault isolation**); and four ways to push news to a browser (short polling, long polling, WebSockets, SSE = Server-Sent Events).

> **Analogy:** A monolith is one big shop with one billing counter. Microservices are a food court: separate stalls with their own kitchens; if the pizza oven breaks you can still buy a dosa. The API gateway is the building's reception desk.

> **Yaad rakho:** Pehle modular monolith; gateway = pehchaan + ginti + rasta; ek service gire, baaki chalein = fault isolation; dono bolein → WebSocket, sirf server → SSE.

## Concepts

### Monolith vs modular monolith vs microservices

**Plain meaning.** A **monolith** is one codebase, built and deployed as one unit, usually with one database. A **modular monolith** is still one deployable, but with strict internal modules (orders, payments, users) that talk only through clear interfaces. **Microservices** are many small services, each owning its data, deployed and scaled independently, talking over the network [guide §9.1].

|  | Monolith | Modular monolith | Microservices |
|---|---|---|---|
| Shape | One codebase, one deployable, one DB | One deployable, strict internal modules | Many small services, each owning its data |
| Analogy | One big shop | One building, departments with doors | A food court, separate stalls |
| Pros | Simple to build, test, deploy; fast in-process calls; easy transactions | Monolith simplicity + clean boundaries; easy to split later | Independent scaling and deploys; team autonomy; fault isolation; tech freedom |
| Cons | Scale all or nothing; one bug can crash all; big-team deploy conflicts | Still one deploy; one process can still crash all | Network latency and failures; distributed transactions; data consistency; heavy ops (monitoring, tracing, CI/CD = continuous integration / continuous delivery) |
| Choose when | Startup, small team, early product | Growing product, medium team: the usual best first step | Large org, parts with very different load, need independent releases |

**Database per service.** In microservices each service owns its own data; other services ask through its API (or listen to its events), never by reading its tables [guide §9.1; Placement Q3].

A **distributed transaction** is an all-or-nothing change spanning several services and their separate databases: hard, and one of the main costs of microservices.

> **Exam tip:** "Start with a modular monolith" is the guide's takeaway. Microservices are chosen for a large organisation, very uneven load between parts, or independent releases.

### API gateway responsibilities

**Plain meaning.** A single entry point for all clients in front of the microservices [guide §9.2]. Analogy: the reception desk of an office building: you show your pass once, get a badge, and are sent to the right floor.

Responsibilities:

- **routing** (/posts → Post service);
- **authentication / authorisation** (check the JWT, JSON Web Token, once);
- **rate limiting and throttling** (excess → HTTP 429 Too Many Requests; block 14);
- **TLS termination** (decrypting HTTPS once at the gateway; TLS = Transport Layer Security);
- request/response transformation and **aggregation** (one call fans out to 3 services for a mobile screen);
- caching, logging, metrics, API versioning (/v1, /v2).

It should **not** hold business logic. It must be **replicated**, because it is a potential **single point of failure** (SPOF) and bottleneck.

**502 Bad Gateway.** When the gateway forwards a request upstream and gets an invalid response from that service, the status is 502 Bad Gateway: the gateway is fine, the service behind it failed [Post-class HLD Intro Q7]. 400 Bad Request = the client's request was wrong; 201 Created and 204 No Content are successes.

> **Exam tip:** Gateway = auth + rate limit + routing, done once. Its MCQ advantage is "one entry point for clients", not storing data or replacing databases [Milestone Q17, Q19].

### Fault isolation

**Plain meaning.** A failure in one part must not sink the whole system [guide §9.3]. Analogy: watertight compartments (bulkheads) in a ship.

Demo Q15: during a festival the payment service is down, but users can still browse restaurants and fill carts → **fault isolation**.

Techniques that make it real:

- separate services and resource pools (**bulkheads**);
- **timeouts** on every remote call;
- **circuit breaker**: after repeated failures, stop calling the sick service for a while (open) and fail fast or show a fallback; later let one test call through (half-open); if it works, close again;
- retries with **exponential backoff** (1 s, 2 s, 4 s…) and **jitter** (random extra wait), with a maximum count;
- **graceful degradation**: hide recommendations instead of failing the page;
- queues between services (block 12).

### Polling, long polling, WebSockets and SSE

In plain HTTP (HyperText Transfer Protocol) the client asks and the server answers; the server cannot start a conversation. Four ways to get news to the client [guide §9.4]:

| Technique | How | Analogy | Good for | Cost |
|---|---|---|---|---|
| Short polling | Client asks every N seconds "anything new?" | Kid asking "are we there yet?" every minute | Simple, rare updates (inbox every 60 s) | Many empty requests, delay up to N s |
| Long polling | Client asks; server holds the request open until there is data or a timeout; then client asks again | Waiting on the phone until the shop has news | Moderate real time where WebSockets are blocked | Held connections, reconnect after each message |
| WebSockets | One persistent two-way (full-duplex) TCP (Transmission Control Protocol) connection after an HTTP upgrade | An open phone call | Chat, multiplayer games, collaborative editing, live trading | Stateful connections; load balancer must support them; harder to scale |
| SSE (Server-Sent Events) | One long HTTP connection, server → client only, auto-reconnect built in | A radio broadcast | Live sports scores, news tickers, notifications, stock prices | One direction; text only |

> **Exam tip (trap box):** Live cricket score to millions of viewers who only read → SSE (or WebSockets), with a pub/sub fan-out behind it, not short polling every second (10 million viewers × 1 poll/s = 10 million mostly empty requests every second). Chat, where both sides send → WebSockets.

## Worked examples

### Demo Q15 · fault isolation

    Food delivery app: services for orders, payments, delivery tracking.
    Festival: payment service unavailable.
    Users can still browse restaurants and add items to carts.
    → one service failed, the others kept working → Fault isolation (B)

Wrong options: A data normalization is schema design; C strong consistency is about data agreement; D centralized processing is the opposite of separate services [Practice Bank A.34].

### Short polling vs long polling on a timeline (new example)

    Short polling, ask every 5 s, news reaches the server at 12 s:
      asks at 0, 5, 10, 15, 20, 25 s → 6 requests, 5 empty
      the 12 s news is seen at 15 s (3 s late; worst case 5 s)
    Long polling:
      ask at 0 s → server holds → news at 12 s → answered at once (no delay)
      client asks again immediately → held until next news or a timeout

### Circuit breaker (new example numbers)

    closed  : calls go through
    5 failures in a row → open : fail fast, show fallback ("pay on delivery")
    after 30 s → half-open : let one test call through
    test call works → closed ; fails → open again

### Choosing the real-time technique

    both sides send (chat, games)         → WebSocket
    server only, constant (scores, prices) → SSE
    rare updates, keep it simple (inbox)  → short polling
    near real time, WebSockets blocked    → long polling

## How it is asked

- **MCQ (2 marks), story form.** "One service is down but users can still do X" → fault isolation [Demo Q15]. "Database per service means…" → each service owns its own data [Placement Q3]. "Persistent, two-way channel" → WebSocket [Placement Q4]. "Long polling is where…" → servers hold requests for updates [Milestone Q12]. "Entry point for multiple backend services" / "major advantage of an API gateway" → API gateway / one entry point for clients [Milestone Q17, Q19]. "Authenticate every request without repeating it in every service" → centralized authentication at the API gateway [Traffic Revision Q4]. "Gateway gets an invalid response from upstream" → 502 Bad Gateway [Post-class Q7].
- **Written (short answer, AI-evaluated).** Likely variants from Part B: "Monolith vs microservices?", "Responsibilities of an API gateway?", "Polling vs long polling vs WebSockets vs SSE?". Write definition → how it works → example → trade-off, 5–8 lines.
- **Design question.** Live sports scores → SSE + pub/sub fan-out; any microservice design → gateway in front, database per service, circuit breakers.

## Exam recipe

1. **Architecture story:** large org / uneven load / independent releases → microservices; growing product → modular monolith; startup → monolith (or modular monolith).
2. **Microservices answer:** each service owns its data (database per service), talks over APIs/events; pros: independent scaling and deploys, team autonomy, fault isolation; cons: latency, distributed transactions, consistency, ops.
3. **Gateway answer:** single entry point → routing, authentication, rate limiting (429), TLS termination, aggregation, caching, logging, versioning → no business logic → replicate (else SPOF).
4. **Fault isolation answer:** name it → timeouts, bulkheads, circuit breaker + fallback, backoff + jitter, graceful degradation, queues.
5. **Real-time answer:** ask "who sends, how often?" → WebSocket / SSE / short polling / long polling, and state the cost of each.

## Traps

- "All services share one large database" is **not** database per service. Fix: each service owns its data.
- SSE is persistent but **one-way**: it is not the "persistent two-way channel" (that is WebSocket).
- "Clients repeatedly send requests" describes **short** polling, not long polling. Long polling = the server holds the request.
- An API gateway is not a database index or a message queue, and it does not store data or replace databases.
- 502 is Bad **Gateway** (upstream failed); 400 is the client's bad request; 201/204 are successes.
- Don't put business logic in the gateway; don't run a single copy of it.
- Microservices are not the default for a small team: start with a modular monolith.
- Data normalization, strong consistency and centralized processing are the distractors for fault isolation.
- Retrying instantly and in sync makes an outage worse: use exponential backoff, jitter and a retry limit.
- Short polling for millions of live-score viewers = millions of empty requests per second; use SSE + pub/sub.

## Practice

1. A ride-hailing app has separate services for trips, payments and ratings. The ratings service crashes, but riders can still book and pay. Which property is shown, and name two techniques that help keep it?

<details><summary>Answer</summary>

Fault isolation. Techniques: timeouts on every remote call, bulkheads (separate worker pools), a circuit breaker with a fallback (show the trip page without ratings), retries with exponential backoff and jitter, graceful degradation.

</details>

2. Which technique suits a multiplayer game where players and the server send moves many times a second? Why not SSE?

<details><summary>Answer</summary>

WebSocket: one persistent full-duplex connection, so both sides can send at any time. SSE is one-way (server → client), so the players' moves could not travel on it.

</details>

3. Write a 5-line answer: "Responsibilities of an API gateway?"

<details><summary>Answer</summary>

An API gateway is the single entry point in front of backend services. It routes each request to the right service (/posts → Post service), authenticates it once (validates the JWT), applies rate limiting (excess → 429), terminates TLS, can aggregate several service calls into one response, caches, logs and collects metrics, and handles API versioning. Clients need one endpoint and services stay simpler. It must hold no business logic and must be replicated, as it is a potential single point of failure and bottleneck.

</details>

4. An orders service calls a slow payments service with no time limit, and soon orders stops answering too. Explain why, and give two fixes.

<details><summary>Answer</summary>

Every orders worker waits on payments, so all workers get stuck and new orders find no free worker: the failure spreads. Fixes: a timeout on the call (e.g. 2 s), a bulkhead (only 4 of 20 workers may call payments), and a circuit breaker that stops calling payments after repeated failures and shows a fallback.

</details>

5. A team of 4 is building its first product. Microservices, modular monolith, or monolith? Give one reason.

<details><summary>Answer</summary>

A monolith or, better, a modular monolith: one deploy and fast in-process calls keep it simple for a small team, and clean module boundaries let you split out services later. Microservices would add network latency, distributed transactions and heavy operations work with little benefit.

</details>

## One-day revision

- **Monolith:** one codebase, one deployable, one DB. Pros: simple, fast in-process calls, easy transactions. Cons: scale all or nothing, one bug crashes all, big-team deploy conflicts. For startups.
- **Modular monolith:** one deployable, strict internal modules with clear interfaces; easy to split later; still one deploy, one process can crash all. Usual best first step.
- **Microservices:** small services, own data, independent deploys and scaling, network calls. Pros: independent scaling/deploys, team autonomy, fault isolation, tech freedom. Cons: latency, network failures, distributed transactions, consistency, heavy ops (monitoring, tracing, CI/CD). For large orgs, uneven load, independent releases.
- **Database per service:** each service owns its data; others go through its API/events, never its tables.
- **API gateway:** single entry point; routing, authentication (JWT once), rate limiting (429), TLS termination, aggregation, caching, logging, metrics, versioning. No business logic. Replicate (SPOF, bottleneck). 502 Bad Gateway = invalid response from the service behind it.
- **Fault isolation:** one failure doesn't sink the system (Demo Q15). Tools: bulkheads, timeouts, circuit breaker (closed → open after failures → half-open test → closed), exponential backoff + jitter + max retries, graceful degradation, queues.
- **Short polling:** ask every N s; empty requests, up to N s delay; rare updates.
- **Long polling:** server holds the request until data or timeout; client re-asks; when WebSockets are blocked.
- **WebSocket:** persistent full-duplex TCP connection after HTTP upgrade; chat, games, editing, trading; stateful, LB must support it.
- **SSE:** one long HTTP connection, server → client, auto-reconnect; live scores, tickers, notifications; one-way, text only.
- Live cricket for millions → SSE + pub/sub fan-out; chat → WebSocket.

## Two-hour revision

- Start with a modular monolith; microservices when large org / uneven load / independent releases. Database per service = each owns its data.
- Gateway = auth + rate limit + routing, done once; also TLS termination, aggregation; no business logic; replicate.
- Payments down, browsing works → fault isolation. Circuit breaker, timeouts, bulkheads, backoff + jitter, graceful degradation.
- Long polling = server holds requests. Persistent two-way = WebSocket. SSE = one-way. 502 = upstream failed.

## Thirty-minute revision

- Monolith = 1 codebase, 1 deploy; microservices = own data, own deploys; modular monolith first.
- Database per service = each service owns its own data.
- API gateway = single entry point: auth + rate limit (429) + routing; replicate it.
- One service down, rest works → fault isolation (Demo Q15).
- Circuit breaker: stop calling a failing service, fail fast, fallback.
- Long polling → servers hold requests for updates.
- Persistent + two-way → WebSocket; persistent + one-way → SSE.
- 502 Bad Gateway → the service behind the gateway sent an invalid response.
