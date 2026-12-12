# SD block 07 (HLD 3 · Load balancing) walkthrough v2: plan

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/system-design/walk-brief.md`. Content checklist and source of truth:
`sources/system-design/guide/p5_hld1_4.html` HLD 3 (with 3.1, 3.2), Practice Bank A.24
and A.25 (routing part), `pr_written.html`. Every number is recomputed in `verify_walk.mjs`.

## 1. What the exam asks

- **Demo written Q2** (`portal/demo-contest-coding-sections.md`, Section 3, AI-evaluated):
  "When would you prefer least-connections over round-robin?" Model answer in
  `pr_written.html` (there labelled "DEMO Q9"): definition → round robin assumes equal
  cost → examples (uploads, streaming, reports, WebSockets) → trade-off (round robin fine
  for short uniform requests). Built reveal by reveal in `c04-exam`.
- **Demo MCQ Q17** (`portal/demo-contest-section1-quiz.md`): game-room state only in server
  memory, servers added → consistent hashing for session routing. Check `c08-check`.
- **Portal LB revision** (`quiz-traffic-lb-gateway-revision.md`): Q1 health checks
  (= Quiz Contest Q8, keyed), Q3 1,000 : 500 with 900 → 600 / 300, Q4 centralised auth at
  the API gateway. Checks `c07-check`, `c03-check`, `c10-check`.
- **Contest Placement Q2** (keyed): why health checks → stop sending to failed servers.
- **Milestone Q15** (keyed): L4 routes on IP addresses and ports → `c09-check`;
  Q17, Q19: API gateway as entry point (exam line of c10, quiz bank).
- Practice Bank patterns: **A.24** (load balancers and API gateways), **A.25** (routing:
  Demo Q17; the ring itself is block 11's).

## 2. The beginner's starting point

- Knows from block 06: vertical vs horizontal scaling, single point of failure (SPOF),
  stateful vs stateless servers, the shared session store (Redis), the Riya trace and
  Priya's lost cart. These are prior terms here (glossary, spelled out, not re-taught).
- Does not know: what stands in front of the servers, the four algorithms, how to split
  traffic by capacity, why round robin fails with slow requests, how a balancer pins users,
  health checks, why `% N` routing breaks when servers are added, L4 vs L7, proxies, gateway.

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | What a load balancer does (+ active-standby pair) | block 06 scaling out, SPOF |
| c02 | Round robin | c01 |
| c03 | Weighted round robin, the 600 / 300 split | c02 |
| c04 | Least connections (+ written Demo Q2) | c02 |
| c05 | IP hash | c02, block 06 stateful |
| c06 | Sticky sessions and state loss | c05 |
| c07 | Health checks | c01 (placed after c06 because its real check has "Sticky Sessions" as an option) |
| c08 | Session routing as the pool grows: consistent hashing (Demo Q17) | c05, c06, c07 (Q17 options name round robin and health checks) |
| c09 | L4 vs L7 | c01, c06 (cookies) |
| c10 | Forward proxy, reverse proxy, API gateway, single entry point | c09 |
| c11 | Recap ×2 + exam card | all |

## 4. Per concept

- **c01.** Core: one box in front is the only public address and spreads requests.
  Analogy chosen: host at a restaurant door (guide's own); considered a bank token
  machine and a traffic police officer. Build: users → "front box" → three servers with
  private addresses; it stops using a silent server; it is a SPOF → standby copy.
  Trap: forgetting the balancer itself fails. No check (no real question tests it alone).
- **c02.** Core: take turns. Build on the "farm" stage: an incoming `stack` R8…R1 pops into
  three server trays (`stack` + `push`) while `trace` lights balancer → server. Result
  A B C A B C A B → 3, 3, 2. Watch-out: 16-core vs 4-core get equal shares. Check (new,
  same pattern): 10 requests → A gets 4.
- **c03.** Core: turns in proportion to capacity. Build 1: A weight 2 → A A B C A A B C,
  trays 4 / 2 / 2. Build 2: ratio method 1,000 : 500 → 2 : 1 → 3 parts of 300 → 600 / 300.
  Watch-out: the three wrong splits of LB revision Q3 (450/450 plain round robin, 300/600
  reversed, 900/0). Check: LB revision Q3 in full.
- **c04.** Core: pick the server with the fewest active connections now. Build 1: round
  robin with every third request 5 s → all slow jobs pile on A while B, C idle. Build 2:
  guide simulation A = 6, B = 2, C = 3, ties alphabetical → B, B, C → 6, 4, 4. Watch-out:
  not "always better"; counts open connections, not lifetime requests. Check (new):
  A = 5, B = 3, C = 3 → B, C, B, C. Exam scene: the Demo Q2 written answer in 4 steps.
- **c05.** Core: hash(IP) % N → same server, no table. Build: three IPs → hash →
  remainder → A/B/C. Watch-out: a college behind one IP lands on one server; % 3 → % 4
  reshuffles. No check (no real question).
- **c06.** Core: pin by cookie (or IP hash); costs: crash loses the session, uneven load,
  harder scaling/deploys. Build: cookie `server=B`, D added gets no old users, B crashes.
  Watch-out: sticky is a patch; real fix = stateless + shared store (Priya's cart from 06).
  No check here (Placement Q5 is block 06's check).
- **c07.** Core: ping every few seconds, failing servers leave rotation and return when
  healthy. Why: a dead server keeps receiving one in three requests. Build: OK/OK/OK →
  C no answer → dimmed, R1–R4 go A B A B → C back. Watch-out: sticky / compression /
  URL rewriting. Check: LB revision Q1 = Quiz Contest Q8.
- **c08.** Core: consistent hashing moves about 1/N of sessions; `% N` moves nearly all.
  Build 1 (table): 8 player hashes, % 4 vs % 5 → 7 of 8 move. Build 2 (number line bent
  into a ring): A 20, B 45, C 70, D 92; E joins at 38 → only 24 and 33 move. Watch-out:
  the Q17 distractors. Check: Demo Q17 in full.
- **c09.** Core: L4 reads the envelope (IP + port), L7 the letter (HTTP path, headers,
  host, cookies). Analogy: envelope and letter. Watch-out: Milestone Q15 "HTTP headers and
  URLs". Check: Milestone Q15.
- **c10.** Core: gateway in front of many services handles shared concerns once and picks
  the service; a balancer per service picks the instance. Analogy: office reception desk
  (Practice Bank A.24's own). Name scene: table forward proxy / reverse proxy / LB / API
  gateway. Watch-out: gateway vs balancer (LB revision Q4 distractors). Check: LB revision Q4.

## 5. Try-it widgets

None: the engine's widgets (tokenizer, regex, dfa, grammar) do not fit load balancing.
The stacks and traces carry the motion instead.

## 6. How the block ends

c04-exam builds the written answer line by line; c11 recaps the algorithms with their
numbers, the failure handling, and the exam card (MCQ list, written Q2, diagram note,
A.24 / A.25, the PDFs on the finish screen).

## 7. Phase D: cold self-review (fixes made)

- Terms shown on the stage before their Name-it reveal (load balancer box, `weight`,
  `active connections`, `sticky sessions`, `health check`, `consistent hashing`, `L4`) are
  now hidden and appear with the bolded term.
- Health checks moved after sticky sessions, and the Demo Q17 routing concept split out of
  sticky sessions, so no real-question option names a term before it is taught.
- c08-build2: the sentence about which players E takes named "B's neighbour A"; rewritten
  as "between A (20) and itself: players 24 and 33, who were B's".
- c09-why: the request chip overlapped the path label; moved.
- c09-exam said "L7 balancer or gateway" before the gateway is named; reworded.
- c10-build: the "mobile app" chip left the stage on the left; moved right.
- c10-name: "Each is an entry point" was ambiguous; now "All of these are entry points,
  so each must be replicated".
- Trimmed 16 scenes that ran over 90 words; the written-answer scene keeps the 4-step
  shape with shorter lines.
