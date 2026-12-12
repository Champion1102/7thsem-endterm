# 06 · HLD 2 · Scaling

> Sources: Syllabus & Exam Guide HLD 2 (2.1 vertical vs horizontal, 2.2 stateful vs stateless and the Riya worksheet trace, 2.3 autoscaling), Practice Bank pattern A.23 and Part B (model answers: vertical vs horizontal, stateless servers, sticky sessions, autoscaling), demo contest Section 3 written Q1 and Q5, Portal: Contest Placement Q5, Portal: Post-class HLD intro Q2 and Q3.
> Exam weight evidence: two of the ten demo written questions (Q1 "difference between vertical and horizontal scaling, one limitation of each"; Q5 "why should application servers be stateless, where does session data go?"), part of the 30 HLD marks. MCQs: Placement Q5 (sticky sessions + crash → cart lost, instructor key A), Post-class Q2 (four app servers, one database → SPOF), Post-class Q3 (any server next → shared session store). Scaling choices also feed the design question (every design needs a stateless app tier behind a load balancer).

## Big picture

One server eventually runs out of room: its CPU (central processing unit) sits at 95% and requests time out. There are two ways to grow: make the one machine bigger (**vertical scaling**) or add more machines behind a load balancer (**horizontal scaling**). Adding machines only works if any server can serve any request, so the user's **session** (login, cart) must not live inside one server's memory: it goes to a shared **session store** (Redis), a database or a signed token. With stateless servers, a load balancer and **autoscaling**, the app tier grows and shrinks with traffic. The standard horizontal tier is: stateless servers + shared session store + load balancer with health checks + autoscaling.

> **Analogy:** a food shop with one delivery rider. Buying the rider a stronger bike is vertical scaling; hiring more riders, with a person at the order desk handing out orders, is horizontal scaling.

## Concepts

### Vertical vs horizontal scaling and their limits

- **Vertical scaling (scale up):** make one machine bigger: more CPU, more RAM (random access memory), a faster disk.
  - Pros: simple, no code change, none of the problems of many machines.
  - Limits: a **hardware ceiling** (the largest machine on sale), cost grows faster than power, usually **downtime** to upgrade, and it is **still one machine**: a single point of failure.
  - Pick when: a small app, a quick fix tonight, a database at 90% CPU, no need to survive a crash.
- **Horizontal scaling (scale out):** add more machines behind a **load balancer (LB)**, which spreads requests and skips dead servers (block 07).
  - Pros: near-unlimited growth, **fault tolerance** (one dies, the others serve).
  - Limits: needs a load balancer and **stateless servers**; adds complexity: data consistency, network failures, operations work.
  - Pick when: 10× traffic, a state-wide rollout, "one failure must not take the site down".
- **SPOF (single point of failure):** one component whose failure takes everything down. Spot it by asking of each box: "if this one dies, does everything stop?" Typical SPOFs: a lone database with no replica, a single load balancer. Fix: a **replica** (an up-to-date copy ready to take over), or an active-standby pair.

| | Vertical (scale up) | Horizontal (scale out) |
|---|---|---|
| How | bigger machine: more CPU, RAM, disk | more machines behind a load balancer |
| Pros | simple, no code change, no distributed issues | near-unlimited growth, fault tolerance |
| Limit | hardware ceiling, cost grows faster than power, still a SPOF, often downtime to upgrade | needs a load balancer and stateless servers; consistency, network and ops complexity |
| Pick when | small app, quick fix tonight, DB at 90% CPU | 10× traffic, state-wide rollout, "one failure must not take the site down" |

- **Exam tip:** a bigger machine gives more power, not more safety. Only extra machines remove the one-machine risk.

### Stateful vs stateless servers and session storage

- **Session:** the data about one user that must survive from one request to the next (login, cart).
- **Stateful server:** keeps sessions in its own memory or disk. The user is tied to that machine, like a bank clerk who keeps your file in his own drawer, so you must always queue at his counter.
- **Stateless server:** keeps nothing about the user between requests; every request carries or fetches what it needs, so any counter can serve you (the bank keeps your file in a shared cabinet).
- **Stateless does not mean no data.** The data lives **outside** the app server:
  1. a shared **session store**: Redis or Memcached (fast in-memory key-value stores), replicated;
  2. a database;
  3. a signed token, a **JWT (JSON Web Token)**, that the client sends with each request.
- **Why stateless:** any server can handle any request → the load balancer spreads traffic freely; servers can be added or removed (autoscaling); a crash loses no user data; rolling deploys are easy.
- **The store is the new SPOF** → run it with replicas.
- **Sticky sessions (session affinity):** the load balancer pins a user to one server (by cookie or IP hash) so an in-memory session keeps working. Problems: if that server dies the session is lost (logged out, cart gone); load becomes uneven; autoscaling and deploys get harder. Acceptable only as a temporary or low-stakes fix (block 07 covers how the LB does it).
- **Exam tip:** "the cart is in Server A's memory" + "A crashes" → the cart is lost. A load balancer stores no carts; DNS only maps names to IP addresses.

### Autoscaling under traffic spikes

- **Autoscaling:** an **autoscaling group** adds servers when a metric crosses a **threshold** (CPU > 70%, request queue length, latency) and removes them when it falls. You set a **minimum**, a **maximum** and a **cooldown** (the wait after each change, so the group does not flap).
- **Requires:** stateless servers, a load balancer with health checks, a fast-booting machine image.
- **Limits:**
  1. New servers take **minutes** to boot, so a sudden spike hits before they arrive → **pre-scale** before known events (sale at 12:00) and put a queue in front of slow work.
  2. Scaling app servers does **not** scale the database, which becomes the next bottleneck → cache, read replicas, sharding (blocks 08 and 10).

> **Analogy:** a restaurant manager calling in extra waiters when the queue at the door grows, and sending some home when it is quiet, with a minimum and maximum number of waiters.

> **Yaad rakho:** vertical = ek machine ko bada karo (ceiling tak); horizontal = machines ki ginti badhao. Stateless = server bhool jaata hai, store yaad rakhta hai.

## Worked examples

### Example 1: Riya's five requests on three servers (guide 2.2 worksheet)

Three servers A, B, C behind a load balancer that takes turns (round robin). Riya sends: 1 login, 2 search, 3 add T-shirt, 4 add hoodie, 5 view cart. Round robin sends them to A, B, C, A, B.

    (a) Stateful, no stickiness
        1 login    -> A   A's memory: [login]
        2 search   -> B   B has no login  -> "please log in"   BROKEN
        3 T-shirt  -> C   C has no login  -> not added
        4 hoodie   -> A   A knows her     -> A's memory: [login, hoodie]
        5 cart     -> B   "please log in"

    (b) Sticky sessions (all to A), A crashes after request 3
        1, 2, 3    -> A   A's memory: [login, T-shirt]
        A crashes         memory wiped
        4, 5       -> B   B has never seen her -> logged out, cart lost
        also: A carried all her load while B and C idled (uneven load)

    (c) Stateless servers + shared Redis session store
        1 -> A, 2 -> B, 3 -> C, 4 -> A, 5 -> B; every server reads/writes Redis
        Redis: [login, T-shirt, hoodie]  -> all 5 requests work, cart shows both items
        A crashes -> nothing lost; new SPOF = Redis -> run it with replicas

### Example 2: the exam platform SPOF (Post-class HLD intro Q2)

Four application servers behind a load balancer, one database instance with no replica or failover. Crash one app server: the other three serve. Crash the database: every request fails, so the whole platform is down. The database is the single point of failure. Fix: a replica that takes over (failover).

### Example 3: autoscaling arithmetic (new example)

Each server handles 100 req/s (requests per second). Rules: add a server above 70% average CPU, remove one below 35%, min 2, max 6.

    120 req/s on 2 servers: 120 / 200 = 60%          fine
    12:00 sale, 240 req/s:  240 / 200 = 120%  -> add  (3 servers)
                            240 / 300 =  80%  -> add  (4 servers)
                            240 / 400 =  60%         stop
    sale ends, 100 req/s:   100 / 400 =  25%  -> remove (3 servers)
                            100 / 300 ≈  33%  -> remove (2 servers)
                            100 / 200 =  50%         stop (and 2 is the minimum)

Each added server needs minutes to boot, so for a sale at a known time, pre-scale before it.

## How it is asked

- **Written (AI-evaluated, part of 30 HLD marks), demo Q1:** "What is the difference between vertical and horizontal scaling? Give one limitation of each." Write the four-step answer (definition → how it works → example → trade-off), naming one limitation for each side.

  Model answer: Vertical scaling (scale up) makes one machine bigger: more CPU, RAM or faster disk. It is simple and needs no code changes. Limitation: there is a hardware ceiling, cost rises steeply, it usually needs downtime to upgrade, and it remains a single point of failure. Horizontal scaling (scale out) adds more machines behind a load balancer. It gives near-unlimited capacity and fault tolerance. Limitation: the application must be stateless (or share state), and it adds complexity: load balancing, data consistency across nodes, network failures and operations work. Example: a database at 90% CPU tonight → upgrade it; 10× traffic → add servers.

- **Written, demo Q5:** "Why should application servers be stateless? Where does session data go instead?"

  Model answer: A stateless app server keeps no user-specific data in its own memory or disk between requests. Then any server can handle any request, so the load balancer can spread traffic freely (no sticky sessions), servers can be added or removed by autoscaling, and a crash or deploy loses no sessions or carts. With stateful servers a user is tied to one machine; if it dies they are logged out and lose their cart, and load becomes uneven. Session data goes to a shared external store, usually an in-memory store like Redis or Memcached (replicated), or a database, or into a signed token (JWT) the client sends with each request. Trade-off: an extra network call per request, and the store must be replicated.

- **MCQ (2 marks), pattern A.23**, forms seen:
  - Sticky sessions + the server crashes → the cart is lost (Placement Q5).
  - Four app servers, one database without replica → the database is a SPOF (Post-class Q2).
  - The next request may reach any of three servers → shared session store (Post-class Q3).
  - One server at 95% CPU, quick fix, no high availability needed → upgrade the server (vertical).
- **Likely written variants:** "What are sticky sessions and why are they a problem?", "Autoscaling: how, and its limits?"

## Exam recipe

1. **Vertical or horizontal?** Quick fix, no code change, crash survival not needed → vertical. 10× traffic or "must survive a failure" → horizontal.
2. **Find the SPOF:** for each box ask "if this dies, does everything stop?" The box that exists once (DB, LB) is the SPOF; fix = replica / standby pair.
3. **Session question:** if the session is in one server's memory → stateful; any server next → shared store (Redis / Memcached, DB, JWT).
4. **Sticky + crash:** the data in that server's memory is lost; the LB and DNS hold nothing.
5. **Autoscaling answer:** metric + threshold → add/remove within min and max, cooldown; needs stateless + LB with health checks + fast image; limits: boot minutes (pre-scale), DB does not autoscale.
6. **Written answers:** four steps: definition → how it works → example → trade-off/limitation.

## Traps

- "We bought the biggest server, so we are safe" → a bigger machine is still one machine (SPOF).
- "Four app servers, so no SPOF" → look behind them: one database with no replica is the SPOF.
- "Stateless means the app has no data" → the data lives outside the server (store, DB, token).
- "The load balancer rebuilds the cart" / "the cart moves to B" / "DNS restores it" → nobody else had a copy; the cart is lost.
- Forgetting that the shared session store is a new SPOF → replicate it.
- "Autoscaling handles any spike instantly" → new servers take minutes; pre-scale known events.
- "Autoscaling fixes the database too" → it scales app servers only; the DB becomes the bottleneck.
- Writing only one limitation in demo Q1 → the question asks for one limitation **of each**.

## Practice

1. Your only server runs at 95% CPU the night before results; you need a fix tonight and do not need to survive a crash. Which scaling do you choose and why?

<details><summary>Answer</summary>

Vertical scaling: swap in a bigger machine. It needs no code change and is the quickest fix; its limits (ceiling, cost, single point of failure) do not matter for tonight.

</details>

2. Three servers sit behind a round-robin load balancer and store sessions in memory. A user logs in, then searches. What does the user see, and what are two fixes?

<details><summary>Answer</summary>

The login lands on server A; the search lands on B, which has no session, so the user is asked to log in again. Fixes: sticky sessions (temporary, loses the session if A dies) or, properly, stateless servers with the session in a shared store such as Redis, a database or a JWT.

</details>

3. Write the demo Q5 answer in five lines: why stateless, and where does the session go?

<details><summary>Answer</summary>

A stateless server keeps no user data between requests. So any server can serve any request: the LB spreads load freely, servers can be added or removed, and a crash loses nothing. With stateful servers, a crash of Server A logs the user out and loses the cart. The session goes to a shared store (Redis or Memcached, replicated), a database, or a signed JWT. Trade-off: an extra network hop, and the store must be replicated.

</details>

4. Each server handles 100 req/s; the group adds a server above 70% CPU and removes one below 35% (min 2, max 6). Traffic goes from 120 to 240 req/s on 2 servers. How many servers does the group end with?

<details><summary>Answer</summary>

240/200 = 120% → add → 240/300 = 80% → add → 240/400 = 60% → stop. It ends with 4 servers.

</details>

5. A ticket sale opens at exactly 18:00 and the site is slow for the first minutes although autoscaling is on. Why, and what is the fix?

<details><summary>Answer</summary>

Autoscaling reacts only after CPU is high, and new servers take minutes to boot. The time is known, so pre-scale: add servers before 18:00 (and queue slow work).

</details>

## One-day revision

- **Vertical (scale up):** bigger machine (CPU, RAM, disk). + simple, no code change. − hardware ceiling, cost grows faster than power, downtime to upgrade, still a SPOF. Pick for a quick fix or a DB at 90% CPU.
- **Horizontal (scale out):** more machines behind a load balancer. + near-unlimited, fault tolerant. − needs stateless servers + LB; consistency, network, ops complexity. Pick for 10× traffic or "must survive a failure".
- **SPOF:** one box whose crash stops everything (lone DB, single LB). Fix: replica, active-standby pair.
- **Session:** a user's login and cart across requests. **Stateful** server keeps it in its own memory → user tied to that machine. **Stateless** server keeps nothing → session in Redis/Memcached (replicated), a DB or a JWT; any server serves any request; crash loses nothing; store = new SPOF → replicas.
- **Sticky sessions (session affinity):** LB pins the user (cookie / IP hash). Server dies → session and cart lost; load uneven; scaling and deploys harder.
- **Riya trace:** round robin A B C A B; stateful → request 2 on B "please log in"; sticky + A crash after request 3 → logged out, cart lost; Redis → all 5 work, cart has both items.
- **Autoscaling:** threshold (CPU > 70%, queue, latency) → add; low → remove; min, max, cooldown. Needs stateless + LB with health checks + fast image. Limits: boot minutes → pre-scale; DB does not autoscale.
- **Written shape:** definition → how → example → trade-off.

## Two-hour revision

- Vertical = bigger box: simple; ceiling, cost, downtime, SPOF.
- Horizontal = more boxes + LB: near-unlimited, fault tolerant; needs stateless, adds complexity.
- SPOF = the box that exists once (lone DB) → replica.
- Stateless: session in Redis / DB / JWT, not in server memory → any server serves any request.
- Sticky + crash → cart lost (Placement Q5, key A); LB and DNS store nothing.
- Autoscaling: threshold, min, max, cooldown; boot takes minutes (pre-scale); DB does not autoscale.
- Demo written Q1 (one limitation **each**) and Q5 (why stateless + where the session goes).

## Thirty-minute revision

- Scale up = bigger machine: ceiling + cost + downtime + still one machine.
- Scale out = more machines + LB: fault tolerant, needs stateless servers.
- SPOF = lone DB / single LB → replica or standby.
- Stateless ≠ no data: session lives in Redis, a DB or a JWT.
- Sticky session + server crash → cart lost.
- Autoscaling: CPU > 70% → add; minutes to boot → pre-scale; DB is the next bottleneck.
- Pattern A.23 in the Practice Bank.
