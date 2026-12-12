# SD block 06 (HLD 2 · Scaling) walkthrough v2: plan

Written before any JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/system-design/walk-brief.md`. Content checklist: guide `p5_hld1_4.html`
HLD 2 (2.1–2.3), Practice Bank pattern A.23, `pr_written.html` (vertical vs
horizontal, stateless, sticky, autoscaling). Every number is recomputed in
`verify_walk.mjs`.

## 1. What the exam asks

- **Demo written Q1** (`portal/demo-contest-coding-sections.md`, Section 3, AI-evaluated):
  "What is the difference between vertical and horizontal scaling? Give one limitation of each."
- **Demo written Q5** (same file): "Why should application servers be stateless? Where does
  session data go instead?" (`pr_written.html` numbers these DEMO Q10 and DEMO Q6; `subject.js`
  evidence says Q5 and Q10. We cite the portal file's numbering.)
- **Portal Contest Placement Q5** (instructor key: A): Priya's cart in Server A's memory,
  sticky sessions, A crashes → her cart is lost.
- **Portal Post-class HLD intro Q2** (no key; our answer A): four app servers, one DB with no
  replica → the DB is a single point of failure.
- **Portal Post-class HLD intro Q3** (no key; our answer C): next request may reach any of
  three servers → shared session store.
- **Practice Bank A.23** "other forms": one server at 95% CPU, quick fix, no high availability
  needed → vertical.
- Written variant (pr_written): "Autoscaling: how, and its limits?"

## 2. The beginner's starting point

Knows: a web app has a browser, a server and a database; HTTP requests; what CPU and RAM are;
block 05's latency, throughput and requests per second. Does not know: why one server stops
being enough, the two ways to grow, why "remembering" users breaks spreading, where sessions
should live, and how servers are added automatically.

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | Vertical scaling (scale up) | server, CPU, RAM |
| c02 | Horizontal scaling (scale out), load balancer, fault tolerance | c01 |
| c03 | Single point of failure (SPOF) and replicas | c02 |
| c04 | Written answer: vertical vs horizontal (4-step shape) | c01–c03 |
| c05 | Stateful servers and the session (Riya trace part 1) | c02 |
| c06 | Sticky sessions and the crash (Riya part 2) | c05 |
| c07 | Stateless servers + shared session store (Riya part 3) | c06 |
| c08 | Autoscaling under traffic spikes | c07 |
| c09 | Recap and exam card | all |

## 4. Each concept

**c01 Vertical scaling.** Core: make the one machine bigger. Analogies considered: a bigger
delivery bike (guide), a bigger kitchen, a taller building; pick the bike (the guide's, and it
pairs with "more bikes" in c02). Build: a server box "4 cores · 16 GB", a CPU meter at 95%;
upgrade → "16 cores · 64 GB", meter 40%; then the traffic keeps rising to the largest machine
→ ceiling label; the upgrade needs a restart (downtime); still one machine. Traps: "bigger
machine = no failure risk". Check (new, A.23 other form): 95% CPU, quick fix tonight → upgrade.

**c02 Horizontal scaling.** Core: add more machines and split the traffic. Analogy: more
delivery bikes. Build: users → a splitter box → A, B, C; B crashes, A and C keep serving; add D.
Name: horizontal scaling, scale out, load balancer (LB, named here, taught in block 07),
fault tolerance. Watch-out: it only works if any server can serve any request (sets up c05).

**c03 SPOF.** Core: one part whose failure stops everything. Build: four app servers all
wired to one database; the DB goes down → every server fails; add a replica → standby takes
over. Check = Post-class Q2 (real). Trap: "we have four servers, so we are safe".

**c04 Written answer.** Build the comparison table row by row (How, Pros, Limit, Pick when),
then the 4-step model answer (definition → how → example → limitation of each) reveal by reveal.

**c05 Stateful.** Analogy: a clerk who remembers you, so you must queue at that counter.
Build (worksheet trace): Riya's five requests (login, search, add T-shirt, add hoodie, view
cart) go A, B, C, A, B in turn; login is stored in A's memory; request 2 lands on B → "please
log in". Name: session, stateful server.

**c06 Sticky sessions.** Build: all requests pinned to A; after request 3, A crashes; 4 and 5
go to B → logged out, T-shirt gone; meanwhile A carried all of Riya's load. Name: sticky
sessions = session affinity. Watch-out = Priya's near-miss options (the LB rebuilds the cart;
the cart moves to B). Check = Placement Q5 (real, instructor key A).

**c07 Stateless.** Analogy: a bank where any counter serves you because your file is in a
shared cabinet. Build: a Redis store; requests go A, B, C, A, B; each server reads/writes the
session in the store; A crashes → nothing lost; cart shows both items. Name: stateless server,
session store (Redis, Memcached), JWT (JSON Web Token). Watch-out: stateless ≠ no data; the
store is the new SPOF → replicas. Check = Post-class Q3 (real). Exam scene: Demo written Q5
model answer in 4 steps.

**c08 Autoscaling.** Analogy: a restaurant calling in extra waiters when the queue grows.
Build (new example, numbers verified): each server handles 100 req/s; min 2, max 6;
add a server when average CPU > 70% (guide), remove one when < 35% (our example). Traffic
120 → 60% (fine); sale 240 → 120% → 3 servers 80% → 4 servers 60% (stops); after the sale
100 → 25% → 3 → 33.3% → 2 → 50% (stops at min). Name: autoscaling group, threshold, min/max,
cooldown, pre-scaling. Watch-out: boot takes minutes (pre-scale for 12:00), the database does
not autoscale. Check (new): spike at exactly 12:00 → pre-scale. Exam line: written variant.

## 5. Try-it widgets

None. The engine's widgets are compiler widgets (tokenizer, regex, dfa, grammar); none fits
scaling. Stage animation carries the teaching.

## 6. How the block ends

Recap (two screens) and the exam card: the two written answers in 4-step shape, the A.23
MCQ shapes, and the links to the three PDFs on the finish screen.

## 7. Phase D: cold self-review (fixes made)

See the bottom of this file after the review pass.

### Phase D results (cold read of walk.json)

- c01-exam used "horizontal" before c02 names it: reworded to "a written question that compares the two ways to grow".
- c03-check `wrong` text used "session" before c05 names it: reworded ("users' login data"). The verbatim portal options keep "user session"; the verifier exempts verbatim prompts and options of real questions only.
- c06-check `why` used "stateless" before c07 names it: reworded to "a shared place every server can read".
- c08-build1 showed "average CPU 120%", which a beginner may read as impossible: now "demand 120%: overloaded" and the text says "of their capacity".
- Ten scenes were over 90 words (c01-build, c02-build, c03-name, c04-build, c05-build, c05-name, c06-build, c06-name, c07-build, c07-name): trimmed without losing a step of the traces.
- The model answers (Demo written Q1 and Q5) did not fit 90 words in one scene: each is split over two `exam` scenes (steps 1–2, steps 3–4).
- Numbering note: the demo contest file numbers the written questions Q1 (vertical vs horizontal) and Q5 (stateless); `pr_written.html` calls them DEMO Q10 and DEMO Q6, and `subject.js` evidence says Q5 and Q10. The walk cites the contest file.
