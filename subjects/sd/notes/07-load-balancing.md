# 07 · HLD 3 · Load balancing

> Sources: Syllabus & Exam Guide HLD 3 (3.1 sticky sessions, 3.2 reverse proxy / API gateway), Practice Bank A.24 (load balancers and API gateways) and A.25 (consistent hashing, routing part), written answer bank (least connections vs round robin; sticky sessions; API gateway).
> Exam weight evidence: Demo written Q2 "When would you prefer least-connections over round-robin?" (AI-evaluated short answer); Demo MCQ Q17 (game-room sessions → consistent hashing); Portal: LB revision Q1, Q3, Q4; Contest Placement Q2; Quiz Contest Q8; Milestone Q15, Q17, Q19. Every MCQ is 2 marks.

## Big picture

Block 06 said: to grow, add more servers (scale out) and make them stateless. But users know one web address, so something must stand in front of the servers and decide which one gets each request. That is the load balancer (LB). It is the single public entry point, it spreads requests by an algorithm (round robin, weighted, least connections, IP hash), it runs health checks and skips dead servers, and it hides the servers' private addresses. In front of many different services sits an API gateway (API = Application Programming Interface), which handles login checks, rate limits and routing once.

> **Analogy:** the host at a restaurant door. Guests never walk to a table on their own; the host seats each one at a free table and simply stops using a table with a broken chair.

> **Yaad rakho:** gateway decides *kaunsi service*, load balancer decides *us service ki kaunsi copy*.

## Concepts

### Load balancing algorithms: round robin, weighted, least connections, IP hash

A **load balancer** spreads incoming requests over a pool of servers, is the one public address, runs health checks and stops sending traffic to dead servers. It is itself a single point of failure (SPOF: one part whose failure takes everything down), so production systems run an **active-standby pair**: one balancer works, an identical one takes over if it fails. [Guide HLD 3]

| Algorithm | How | Best when |
|---|---|---|
| Round robin | A, B, C, A, B, C … in turn | identical servers, similar short requests |
| Weighted round robin | turns in proportion to capacity; A = 2: A, A, B, C, A, A, B, C | servers of different power (16-core vs 4-core) |
| Least connections | send to the server with the fewest active connections now | requests of very different length (5 ms vs 5 s; uploads, reports, video, WebSockets) |
| IP hash | server = hash(client IP) % N → same server each time | needs stickiness (in-memory sessions) |

- **Round robin** never looks at how busy a server is. Equal turns are not equal work when servers differ in power or requests differ in length.
- **Weighted round robin**: share = traffic × (capacity ÷ total capacity). A 1,000 req/s (requests per second), B 500 req/s, load 900 → A 600, B 300.
- **Least connections** counts connections open *right now*, not requests served since morning.
- **IP hash** (IP = Internet Protocol address): same address → same server, with no table to store. Weaknesses: many users behind one shared IP (a college network) all land on one server; changing N reshuffles almost everyone.

Exam tip: "least busy", "requests take different times", "long-lived connections" → least connections. "Servers of different capacity" → weighted. "Same user, same server" → IP hash (or sticky cookie).

### Health checks

Every few seconds the balancer sends each server a small test request (for example `GET /health`). A server that fails a few in a row is taken **out of rotation** (the list of servers currently receiving requests), so no user is sent to a dead machine. When it passes again, it is put back. [Guide HLD 3; Contest Placement Q2]

Exam tip: "a crashed server still receives requests" → **health checks**. Sticky sessions, compression and URL (Uniform Resource Locator) rewriting are the distractors.

### Sticky sessions and state loss

**Sticky sessions** (session affinity) pin a user to one server so an in-memory session keeps working. The balancer does it by a cookie (`server=B`, sent back with every request) or by IP hash. [Guide 3.1]

Problems:

- if that server dies, the session is lost: the user is logged out and the cart is gone;
- load becomes uneven, because heavy users stay pinned;
- autoscaling and deploys get harder: new servers get no old users, restarting a server logs its users out.

Fix: stateless servers + an external session store (Redis, a database, or a signed token). Sticky sessions are acceptable only as a temporary or low-stakes fix.

**Session routing when servers are added (Demo Q17).** If state must stay in server memory (a game room) and the pool grows, route by **consistent hashing** on the session or player key: servers and keys sit on a hash ring, each key goes to the next server clockwise, and a new server takes only the keys just before it, about 1/N of the sessions. With `hash(key) % N`, going from N to N + 1 servers remaps almost every key. [Guide HLD 3 Demo MCQ box; Practice Bank A.25]

### L4 vs L7, reverse proxy and API gateway as a single entry point

- **L4** (layer 4, transport layer: TCP = Transmission Control Protocol, UDP = User Datagram Protocol) balancers see only IP addresses and ports: fast, any traffic (raw TCP to databases, UDP).
- **L7** (layer 7, application layer: HTTP = HyperText Transfer Protocol) balancers read the request: path, headers, host, cookies. Needed to route `/payments` vs `/events`.

| Component | Sits in front of | Job |
|---|---|---|
| Forward proxy | clients | hides clients (office VPN, college blocking sites) |
| Reverse proxy | servers | one public address; TLS (Transport Layer Security) termination; caching, compression; hides internal servers (Nginx) |
| Load balancer | copies of one service | spread load, skip dead instances |
| API gateway | many services | authentication, rate limiting, routing `/orders` vs `/payments`, API keys, logging |

Order: the gateway decides whether and to which service; the load balancer picks which instance. The gateway is a potential single point of failure too, so replicate it. (VPN = virtual private network.)

> **Analogy:** an API gateway is the reception desk of an office building: it checks your ID once and sends you to the right floor, so no floor checks IDs itself. [Practice Bank A.24]

Takeaway: stateless servers + shared session store + load balancer with health checks + autoscaling = the standard horizontal tier.

## Worked examples

### Round robin: 8 requests over A, B, C [Guide HLD 3 simulation]

    request:  R1 R2 R3 R4 R5 R6 R7 R8
    server:   A  B  C  A  B  C  A  B
    totals:   A = 3, B = 3, C = 2

### Weighted round robin: A weight 2, B and C weight 1 [Guide HLD 3]

    order:    A A B C A A B C
    8 requests → A 4, B 2, C 2   (shares follow 2 : 1 : 1)

### Proportional split: A 1,000 req/s, B 500 req/s, traffic 900 req/s [Portal: LB revision Q3]

    capacity ratio   1,000 : 500 = 2 : 1  → 3 parts
    one part         900 ÷ 3 = 300
    A = 2 × 300 = 600      B = 1 × 300 = 300      (600 + 300 = 900; both at 60%)

### Least connections: start A = 6, B = 2, C = 3, ties alphabetical [Guide HLD 3 simulation]

    request 1: fewest = B (2)          → B = 3
    request 2: tie B = 3, C = 3 → B    → B = 4
    request 3: fewest = C (3)          → C = 4
    final: A 6, B 4, C 4

### Why round robin fails with slow requests (new example)

    every third request takes 5 s, the others 5 ms
    round robin: slow → A, fast → B, fast → C, slow → A, ...
    after 9 requests: A holds three 5 s jobs, B and C are idle
    least connections would send the next request to B or C

### hash % N vs consistent hashing, 4 → 5 servers (new example)

    hash:     13 24 33 41 58 66 77 96
    % 4:       1  0  1  1  2  2  1  0
    % 5:       3  4  3  1  3  1  2  1
    7 of 8 keys change server

    ring 0–99: A=20, B=45, C=70, D=92; owner = next server clockwise (96 wraps to A)
    add E at 38 → only keys 24 and 33 move (B → E); the other 6 stay

## How it is asked

- **Written (Demo Q2, AI-evaluated):** "When would you prefer least-connections over round-robin?" Write 5–8 lines in four steps:
  1. *Definition:* round robin sends requests to servers in turn; least connections sends each new request to the server with the fewest active connections.
  2. *How:* round robin assumes every request costs about the same; with slow requests it keeps piling new work on a server still busy while others sit idle; least connections adapts to current load.
  3. *Example:* prefer least connections when request durations vary a lot or connections are long-lived: file uploads and downloads, video streaming, report generation, WebSockets or chat, database-heavy calls.
  4. *Trade-off:* round robin is fine, and simpler, when servers are identical and requests are short and uniform.
- **MCQ (Practice Bank A.24):** crashed server still gets requests → health checks; L4 routes on → IP addresses and ports; authenticate every request without repeating logic → centralised auth at the API gateway; entry point for many services → API gateway; 1,000 : 500 with 900 → 600 / 300.
- **MCQ (Practice Bank A.25, routing):** Demo Q17, state in server memory + servers added → consistent hashing for session routing.
- **Written variants:** "What are sticky sessions and why are they a problem?"; "Responsibilities of an API gateway?"
- **Diagram question:** draw clients → API gateway → a load balancer per service (active-standby) → stateless instances; say "health checks remove dead instances".

## Exam recipe

1. **Pick the algorithm from the clue:** different capacity → weighted; different request length / long connections → least connections; same user same server → IP hash or sticky cookie; identical and short → round robin.
2. **Proportional split:** reduce the capacity ratio, add the parts, traffic ÷ parts = one part, multiply, check the sum.
3. **Least-connections trace:** pick the smallest count (ties as the question says), add 1, repeat; write the counts after each request.
4. **Round-robin trace:** write the server letters in a cycle under the request numbers, then count.
5. **Crashed server still hit** → health checks. **Pool grows, sessions in memory** → consistent hashing. **Many services, shared auth** → API gateway. **Layer 4** → IP + port.
6. **Every load balancer in a design** → "active-standby pair, health checks".

## Traps

- Choosing sticky sessions to "keep data safe": they make the data depend on one server staying alive. Fix: stateless + shared session store.
- "HTTP headers and URLs" for layer 4: that is layer 7.
- 450 / 450 for the 1,000 : 500 split: that is plain round robin; 300 / 600 is reversed.
- "Least connections is always better": with short uniform requests round robin is equal and simpler. "Always" options are usually wrong.
- Least connections counts connections open now, not total requests served.
- Faster health checks or round robin for the Demo Q17 game rooms: neither keeps players on their server; consistent hashing does.
- Confusing gateway and load balancer: gateway = many services, shared concerns; LB = copies of one service.
- Forgetting the load balancer (and gateway) is itself a single point of failure.

## Practice

1. Servers A, B and C have weights 3, 1, 1. Ten requests arrive. How many does each get?

<details><summary>Answer</summary>

One round is A A A B C (5 requests). Two rounds = 10 requests: A 6, B 2, C 2.

</details>

2. Least connections, ties alphabetical, A = 5, B = 3, C = 3, no connection finishes. Where do the next 4 requests go?

<details><summary>Answer</summary>

B (B = 4), C (C = 4), B (B = 5), C (C = 5): order B, C, B, C.

</details>

3. Server A handles 1,200 req/s and B 400 req/s. Traffic is 800 req/s, split by capacity. Give each share.

<details><summary>Answer</summary>

Ratio 3 : 1 → 4 parts of 200. A = 600, B = 200 (both at 50% of capacity).

</details>

4. Write the 4-step answer: "When would you prefer least-connections over round-robin?"

<details><summary>Answer</summary>

Round robin sends requests to servers in turn and assumes each request costs about the same; least connections sends each new request to the server with the fewest active connections, so it adapts to current load. Prefer least connections when request durations vary a lot or connections are long-lived (uploads, video streaming, reports, WebSockets): there round robin keeps piling work on a busy server while others idle. Round robin is fine, and simpler, when servers are identical and requests are short and uniform.

</details>

5. A ticket site must send `/payments` to one server group and `/events` to another. L4 or L7 balancer? Why?

<details><summary>Answer</summary>

L7. The path is inside the HTTP request; an L4 balancer sees only IP addresses and ports.

</details>

## One-day revision

- **Load balancer:** spreads requests over servers; single public entry point; health checks skip dead servers; hides private addresses; itself a SPOF → active-standby pair.
- **Round robin:** in turn, A B C A B C …; 8 over 3 → 3, 3, 2. Best for identical servers, short similar requests; ignores load.
- **Weighted round robin:** turns ∝ capacity; A = 2 → A A B C; 1,000 : 500 with 900 → 600 / 300.
- **Least connections:** fewest active connections now; A 6, B 2, C 3 → B, B (tie), C → 6, 4, 4. For varying request lengths and long connections.
- **IP hash:** hash(client IP) % N → same server; uneven with shared IPs; N change reshuffles.
- **Health checks:** test every few seconds; fail → out of rotation; pass → back in.
- **Sticky sessions:** cookie or IP hash pins user; crash loses session, uneven load, harder scaling/deploys; fix = stateless + Redis session store.
- **Session routing as pool grows (Demo Q17):** consistent hashing on the session key, ~1/N move; hash % N moves almost all.
- **L4** = IP + port (TCP/UDP), fast. **L7** = HTTP path, headers, host, cookies; route /payments vs /events.
- **Forward proxy** fronts clients; **reverse proxy** fronts servers (TLS, caching, hides them); **LB** fronts copies of one service; **API gateway** fronts many services (auth, rate limit, routing, logging). Gateway picks service, LB picks instance.
- **Written Q2 shape:** definition → how (round robin assumes equal cost) → examples (uploads, streaming, reports, chat) → trade-off (round robin fine for short uniform).

## Two-hour revision

- Algorithm by clue: capacity → weighted; duration → least connections; same user → IP hash / sticky; identical short → round robin.
- 600 / 300 split; 3, 3, 2 round robin; B, B, C least connections.
- Crashed server still hit → health checks. Layer 4 → IP and ports. Shared auth → API gateway.
- Sticky sessions lose the session on a crash; fix with a shared session store.
- Demo Q17 → consistent hashing for session routing.
- LB and gateway are SPOFs → replicate (active-standby).

## Thirty-minute revision

- Round robin = turns; weighted = by capacity (900 → 600 / 300); least connections = least busy now; IP hash = same IP same server.
- Health checks take dead servers out of rotation.
- Sticky = pinned; server dies → cart gone.
- Game rooms in memory + new server → consistent hashing.
- L4 IP + port; L7 HTTP path.
- Gateway = many services (auth, rate limit, route); LB = copies of one.
- Written Q2: least connections when request lengths vary or connections are long; round robin for short uniform.
