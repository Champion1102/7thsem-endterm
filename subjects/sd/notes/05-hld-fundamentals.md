# 05 · HLD 1 · Fundamentals

> Sources: Syllabus & Exam Guide HLD 1 (1.1 latency vs throughput, 1.2 capacity estimation, 1.3 FR vs NFR, 1.4 trade-offs, "How a request reaches a server", "Web basics"); Practice Bank A.21–A.22; Classroom Quiz and Post-Class Quiz - HLD Introduction; SDSE Quiz Contest Q6–Q7; Contest Placement Q1; Milestone Q4; demo Q20; demo Section 4 (Instagram diagram question).
> Exam weight evidence: 1–2 MCQs per paper, one usually a capacity calculation (demo Q20: 7,200 requests/hour × 5 s → 10 workers); the diagram question's parts 1–2 ask for 5 functional requirements and 4 non-functional requirements with numbers.

## Big picture

HLD (high-level design) is about whole systems: many programs on many machines talking over the internet. This block gives the vocabulary and arithmetic every later block uses: how one request travels (DNS, IP, TCP, HTTP, REST, status codes), how to measure speed (latency, throughput, percentiles), how to size a system (capacity, Little's law, QPS from DAU), how to state requirements (FR vs NFR with numbers), and how to justify choices (trade-offs).

> **Analogy:** opening a web page is like posting a letter: first find the address (DNS), then send it (HTTP over a TCP connection). Speed is a highway: latency is how long one car takes; throughput is how many cars pass per hour.

> **Yaad rakho:** workers = rate × time; round up; har NFR ke saath number.

## Concepts

### How a request travels: DNS, IP, HTTP, REST and status codes

- **Client** = whoever sends the request (an app, a browser, or a server calling another service). **Server** = the side that answers. "Client" is a role in one conversation.
- **API** (application programming interface) = the documented contract: endpoints, parameters, response format, for software talking to software.
- **DNS** (Domain Name System) = the internet's phone book: domain name → **IP address** (Internet Protocol address), the network address of the destination (`192.0.2.25`).
- DNS resolvers cache answers until their **TTL** (time to live) expires, so after a DNS change some users still reach the old server for a while.
- The order (Practice Bank A.21): (1) DNS lookup → (2) **TCP** (Transmission Control Protocol) connection to the IP, plus the TLS (Transport Layer Security) handshake for **HTTPS** → (3) **HTTP** (HyperText Transfer Protocol) request `GET /menu` → (4) HTTP response, rendered.
- HTTPS = HTTP over TLS: an observer without the session keys can neither read nor secretly modify the data; the certificate check proves the server's identity for that domain. It does not hide which IP you talk to, guarantee uptime, or make content accurate.
- **REST** (Representational State Transfer): URLs (Uniform Resource Locators) name **resources** (nouns); the HTTP method is the verb.

| Method | Example | Does |
|---|---|---|
| GET | `GET /books/815` | read (safe to repeat, cacheable) |
| POST | `POST /books` | create (not safe to repeat) |
| PUT | `PUT /books/815` | replace the whole resource |
| PATCH | `PATCH /books/815` | partial update (only the title) |
| DELETE | `DELETE /books/815` | remove |

Not `POST /fetchBook815` (verb in the URL).

- **Status codes** (first digit = family): 2xx success, 3xx go elsewhere, 4xx the client's fault, 5xx the server failed on a valid request.

| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created (new reservation) |
| 204 | No content (cancel done) |
| 301 | Moved permanently |
| 400 | Bad request |
| 401 | Not logged in |
| 403 | Logged in but not allowed |
| 404 | Not found |
| 429 | Too many requests (rate limit; client's fault) |
| 500 | Server bug |
| 502 | Bad gateway: a gateway/proxy got an invalid response from the upstream service |
| 503 | Unavailable: overloaded or temporarily down |

### Latency vs throughput

- **Latency** = time for one request (ms, s). **Throughput** = requests completed per unit time (requests/s, orders/min).
- Highway: more lanes (workers) raise throughput; each car still takes the same time. A faster road lowers latency.
- Phrases: "page took 1.2 s", "order takes 80 ms", "feels slow" → latency. "400 req/s", "50 orders/min", "1,000 orders/hr" → throughput.
- **Percentiles:** p50 (50th percentile = median, the typical user); p99 (99% of requests are faster; shows the slowest 1%). Averages hide spikes: 98 requests at 100 ms + 2 at 3,000 ms → average 158 ms, p50 100 ms, p99 3,000 ms (new example).
- Exam tip: more workers, same time per item → throughput doubled, latency unchanged [Classroom Quiz Q7]. "Latency means" → time taken for a response [Milestone Q4].

### Capacity estimation

    Capacity of one worker     = 1 ÷ time per request          (50 ms → 1 ÷ 0.05 = 20 req/s)
    Workers (servers) needed   = total load ÷ capacity of one   → ALWAYS ROUND UP
    Busy workers at once       = arrival rate × time per request   (Little's law)
    QPS                        = DAU × requests per user per day ÷ 86,400   (86,400 ≈ 10^5)
    Peak QPS                   = average QPS × 2 to 5   (state the factor)
    Storage per day            = items per day × size of one item

- QPS = queries (requests) per second; DAU = daily active users.
- **Little's law:** requests in the system at once = arrival rate × time each stays (L = λ × W). Convert to per second first.
- Provision above the minimum: headroom for spikes and server failures (N+1: one spare), maintenance, and because latency shoots up as utilisation nears 100%.

### Functional vs non-functional requirements

| | Functional requirement (FR) | Non-functional requirement (NFR) |
|---|---|---|
| Meaning | What the system does (features) | How well it does it (qualities) |
| Test | "The user can …" | A measurable target: number + unit |
| Examples | sign up, follow, upload photo, like, comment, view feed, search, book seat, pay | availability 99.99%; feed p99 latency < 200 ms; upload < 2 s; durability 99.999999999% (no photo lost); scale to 500M DAU / 60k reads/s; eventual consistency within 5 s; security (HTTPS, auth) |

- Trap: "The system should be fast" is not an NFR in an exam answer. "Home feed loads in under 200 ms at p99" is.
- 99.99% availability ≈ 52 minutes of downtime a year (0.01% of 525,600 minutes); 99.9% ≈ 8.8 hours.

### Design trade-offs

| You gain | You pay |
|---|---|
| Cache → speed, less DB load | stale data, invalidation work, extra memory |
| Replicas → read scale, availability | replication lag, stale reads |
| Sharding → write scale, huge data | cross-shard joins/transactions, rebalancing, hotspots |
| Strong consistency → correct data | higher latency, lower availability during partitions |
| Queues/async → spike absorption, decoupling | delay, duplicates, ordering issues, harder debugging |
| Microservices → independent scaling and deploys | network calls, distributed failures, ops complexity |
| Indexes → fast reads | slower writes, extra storage |
| Fan-out on write → fast feed reads | slow and costly writes for users with many followers |

(DB = database. Each row is taught in depth in blocks 08–13.) Exam tip: write every choice as "we gain … because …, and we pay …".

## Worked examples

### Demo Q20: how many workers? [demo contest Section 1, Q20]

7,200 payment requests per hour, each takes exactly 5 s, one request at a time per worker.

    rate        = 7,200 ÷ 3,600 = 2 requests/s
    one worker  = 1 ÷ 5 = 0.2 requests/s
    workers     = 2 ÷ 0.2 = 10          (Little's law: 2 req/s × 5 s = 10)
    check       = one worker does 3,600 ÷ 5 = 720/hr; 10 × 720 = 7,200 ✓

If each took 30 s → 2 × 30 = 60 workers.

### Servers for a load [Syllabus & Exam Guide 1.2]

    one worker  : 50 ms → 1 ÷ 0.05 = 20 req/s
    one server  : 8 workers × 20 = 160 req/s
    load 2,000 req/s ÷ 160 = 12.5 → 13 servers   (12 × 160 = 1,920 < 2,000)

Volunteers: orders take 2 minutes → one volunteer does 30 per hour; 600 orders/hr ÷ 30 = 20 volunteers.

### Instagram numbers [Syllabus & Exam Guide 1.2; demo Section 4]

    feed reads : 500M DAU × 10 opens = 5 × 10^9 / day ÷ 86,400 ≈ 58,000 reads/s; peak (× 2.5) ≈ 150,000/s
    uploads    : 100M photos/day ÷ 86,400 ≈ 1,200 writes/s
    storage    : 100M × 2 MB = 200 TB new media per day
    read:write ≈ 50 : 1  → read-heavy → cache and CDN (content delivery network)

### Diagram question parts 1–2 (Instagram model answer) [Syllabus & Exam Guide 11.1]

1. FRs: (1) sign up / log in; (2) upload a photo or short video with a caption; (3) follow / unfollow; (4) view a home feed of recent posts from people I follow; (5) like and comment. V1 = upload + home feed (with follow, which the feed needs): without upload there is no content; without the feed nobody consumes it.
2. NFRs: availability 99.99% for feed reads (~52 min downtime/year); latency: home feed p99 < 200 ms, first image < 500 ms, upload acknowledged < 2 s; scale: 500M DAU → ~60k feed reads/s average, ~150k/s peak, ~1,200 writes/s; durability: media never lost (99.999999999%), ~200 TB/day; consistency: a new post appears in followers' feeds within ~5 s (eventual).

## How it is asked

- **Request path MCQ (A.21):** "In what order do the main network steps occur?" (Classroom Q1 = SDSE Quiz Contest Q6) → DNS, connect to IP, HTTP request, HTTP response. "Purpose of an IP address?" → identifies a network destination (Classroom Q2). "What does DNS do?" → name → IP (Placement Q1). Stale DNS after a change → cached answer usable until TTL expires (Post-Class Q4).
- **Who / what:** client = the app sending the request (Post-Class Q1); documented endpoints + parameters + response format = API (Classroom Q5); HTTPS certificate → verifies the server's identity for the domain (Classroom Q4); HTTPS protection → observer can neither read nor secretly modify (Quiz Contest Q7).
- **REST and codes:** `GET /books/815` (Post-Class Q5), PATCH for partial update (Post-Class Q6), 200 OK for success (Classroom Q3), 502 Bad Gateway for an invalid upstream reply (Post-Class Q7).
- **Speed and capacity (A.22):** latency = time taken for a response (Milestone Q4); more workers, same per-item time → throughput doubled (Classroom Q7); workers = rate × time (Demo Q20).
- **Diagram question (AI-evaluated):** part 1 "list 5 FRs, pick 2 for v1"; part 2 "list 4 NFRs, each with a target number". The marker looks for terms, numbers and a reason for every choice.

## Exam recipe

Capacity / Little's law:
1. Convert the load to per second (÷ 3,600 for per hour, ÷ 86,400 for per day).
2. Convert the time per request to seconds (ms ÷ 1,000).
3. Workers = rate per second × seconds per request (or load ÷ (1 ÷ time)).
4. Round up. Write the check line (capacity × workers ≥ load).

Request path: DNS → TCP (+ TLS) → HTTP request → HTTP response.

FR / NFR answer:
1. Underline the story's verbs → 5 lines "The user can …"; pick 2 for v1 with one line why.
2. Underline the story's numbers → QPS (÷ 86,400), peak (× 2–5, stated), storage/day.
3. Write 4 NFRs, each with a number and unit: availability %, p99 latency, scale (DAU, req/s), durability / consistency window.

## Traps

- DNS does not encrypt, cache images near users, balance load or serve the page. Fix: DNS only maps a name to an IP.
- Connecting or sending HTTP before the DNS lookup. Fix: the order is fixed.
- HTTPS "hides all metadata" or "guarantees uptime". Fix: it protects content and proves identity; the IP is still visible.
- PUT for "update only the title". Fix: PATCH. Verbs in URLs (`/fetchBook815`). Fix: noun URL + method.
- 401 vs 403 swapped; 502 vs 503 swapped; 429 called a server error. Fix: 401 no identity, 403 no permission; 502 bad upstream reply, 503 overloaded; 429 is 4xx.
- "Latency has halved" when only workers were added. Fix: more workers → throughput up, latency same.
- Using an average for latency. Fix: p99.
- Multiplying per-hour rates by seconds (7,200 × 5). Fix: convert to per second first.
- Rounding 12.5 servers down to 12. Fix: always round up.
- NFR without a number ("fast", "highly available"). Fix: "p99 < 200 ms", "99.99%".
- Naming only the benefit of a design choice. Fix: name the cost too.

## Practice

1. A video-encoding service receives 1,800 jobs per hour; each job takes 40 s on one worker, one job at a time. Minimum workers?

<details><summary>Answer</summary>

1,800 ÷ 3,600 = 0.5 jobs/s. Little's law: 0.5 × 40 = 20 workers. Check: one worker does 3,600 ÷ 40 = 90 jobs/hr; 20 × 90 = 1,800 ✓.

</details>

2. One request takes 25 ms; a server runs 4 workers. The load is 1,000 req/s. How many servers?

<details><summary>Answer</summary>

One worker: 1 ÷ 0.025 = 40 req/s; one server: 4 × 40 = 160 req/s. 1,000 ÷ 160 = 6.25 → 7 servers (6 × 160 = 960 < 1,000).

</details>

3. An app has 20M DAU; each user makes 50 requests a day. Average and peak QPS (peak factor 3)?

<details><summary>Answer</summary>

20,000,000 × 50 = 10^9 requests/day ÷ 86,400 ≈ 11,600 QPS average; peak ≈ 3 × 11,600 ≈ 35,000 QPS.

</details>

4. Rewrite as proper NFRs: "the site should be fast", "the site should always be up", "no data should be lost".

<details><summary>Answer</summary>

"Product page loads in < 300 ms at p99"; "99.99% availability (~52 min downtime a year)"; "durability: no confirmed order is ever lost (replicated to 3 copies)".

</details>

5. Order the steps when a browser opens `https://chaichain.in/menu` with an empty cache, and say what HTTPS adds.

<details><summary>Answer</summary>

DNS lookup → IP address → TCP connection → TLS handshake → HTTP `GET /menu` → HTTP response (200 OK) → render. HTTPS adds encryption, integrity (tampering detected) and server authentication via the certificate; the IP address is still visible.

</details>

## One-day revision

- Client sends, server answers; API = documented endpoints, parameters, response format.
- DNS (Domain Name System): name → IP address (network destination). Resolvers cache answers until the TTL (time to live) expires → old server after a change.
- Request path: DNS → TCP (+ TLS for HTTPS) → HTTP request → HTTP response.
- HTTPS: confidentiality + integrity + server identity (certificate). Not: hiding the IP, uptime, accuracy.
- REST: noun URLs, method verbs. GET read, POST create, PUT replace, PATCH partial, DELETE remove.
- Status codes: 2xx ok (200, 201, 204), 3xx redirect (301), 4xx client (400, 401 not logged in, 403 forbidden, 404, 429 rate limit), 5xx server (500 bug, 502 bad gateway, 503 unavailable).
- Latency = time per request; throughput = requests per second. More workers → throughput up, latency same. Use p50/p99, not averages.
- Capacity of one = 1 ÷ time; servers = load ÷ capacity, round up. 50 ms → 20/s; 8 workers → 160/s; 2,000 ÷ 160 → 13.
- Little's law: busy = rate × time. Demo Q20: 7,200/hr = 2/s × 5 s = 10 workers (check 10 × 720 = 7,200).
- QPS = DAU × requests/user/day ÷ 86,400; peak × 2–5; storage = items × size. Instagram: ~58k reads/s, ~150k peak, ~1,200 uploads/s, 200 TB/day, read:write ≈ 50:1.
- FR = "user can …"; NFR = quality + number (99.99%, p99 < 200 ms, 500M DAU, 11 nines durability, visible within 5 s).
- Trade-offs: cache → stale; replicas → lag; sharding → cross-shard joins; strong consistency → latency/availability; queues → delay/duplicates; indexes → slower writes; fan-out on write → celebrity cost; microservices → network failures.

## Two-hour revision

- DNS → TCP (+TLS) → HTTP request → response.
- DNS = name → IP; cached until TTL.
- PATCH = partial update; `GET /books/815`.
- 401 / 403 / 429 / 502 / 503.
- Latency vs throughput (highway); p99.
- Workers = rate/s × time; round up; demo Q20 → 10.
- QPS = DAU × per-user ÷ 86,400; peak × 2–5.
- FR "user can"; NFR with number.
- Every choice: gain + cost.

## Thirty-minute revision

- DNS first, then connect, request, response.
- Client = sender; API = contract.
- PATCH partial; 502 bad gateway; 429 client.
- More workers → throughput up, latency same.
- 7,200/hr × 5 s → 2 × 5 = 10 workers.
- Round up servers.
- ÷ 86,400 for per-second.
- NFR needs a number.
