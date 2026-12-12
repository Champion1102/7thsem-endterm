# SD block 09 (HLD 5 · CDN) walkthrough v2: plan

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/system-design/walk-brief.md`. Content checklist: guide `p6_hld5_7.html`
HLD 5 and 5.1, Practice Bank A.28, Part B CDN answer. Every number and decision on
the stage is recomputed in `verify_walk.mjs`.

## 1. What the exam asks

- **Demo Section 1 Q16** (`portal/demo-contest-section1-quiz.md`, 2 marks): video replaced,
  some users still get the old version though the origin has the new file → "Invalidate the
  cached CDN content" (key B). Distractors: bigger origin, more app servers, DB replication.
- **Demo Section 3 written Q3** (`portal/demo-contest-coding-sections.md`, AI-evaluated):
  "What is a CDN? Which kinds of content benefit most from it?" Model answer in
  `guide/pr_written.html` (there numbered "DEMO Q8"; the portal numbers it Q3, which
  `subject.js` follows).
- **Portal: Caching and CDN Revision Q1** (no key; guide A.28 "other forms" gives B):
  Delhi origin, Chennai users slow → serve images from a nearby edge.
- **Portal: Caching and CDN Revision Q4** (no key; A.28 gives A): pull CDN miss →
  retrieve from origin, cache, serve.
- Design question: CDN for photos/videos (Instagram), global news app (block 15).

## 2. The beginner's starting point

- Knows: HTTP request/response, latency (block 05), cache, hit, miss, TTL, stale data,
  invalidation (block 08). These are PRIOR glossary terms, reminded in plain words.
- Does not know: why distance itself costs time, edges/PoPs, what content can be shared,
  how copies reach an edge (pull/push), why an edge keeps serving an old file.
- Likely confusions: CDN vs moving the server; popular vs cacheable; forwarding vs caching;
  "add capacity" as a fix for staleness.

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | Distance is delay (origin, round trip, geographic latency) | latency (block 05) |
| c02 | What a CDN is (CDN, edge server, PoP) | c01 |
| c03 | Which content suits a CDN (static vs dynamic) | c02 |
| c04 | Four benefits (offload, DDoS, availability) | c02, cache hit/miss |
| c05 | Pull CDN: fetch on the first miss | c02, TTL |
| c06 | Push CDN and the pull/push comparison | c05 |
| c07 | Edge cache purge and invalidation (purge, versioned file name) | c05, stale data |
| c08 | Writing the CDN answer (demo written Q3) | all |
| c09 | Recap and exam card | all |

## 4. Per concept

- **c01 Distance is delay.** Core: every file makes a round trip, and far = slow on every
  trip. Analogies considered: post office vs local shop, one factory vs local warehouses
  (guide's own), library branch. Picked the factory/warehouse one (the guide's). Build: the
  worksheet maths 10 × 300 = 3,000 ms vs 10 × 20 = 200 ms (15×), light-in-fibre limit.
  Trap: thinking a faster server fixes distance. Exam line: "far users slow → nearby copy".
- **c02 What a CDN is.** Core: servers in many cities hold copies; each user goes to the
  nearest. Build: world stage, origin → three city copies, users → nearest copy. Watch-out
  from Portal Q1's options (move DB, browser cache, send all to origin). Check: Portal Q1.
- **c03 Which content suits.** Core: one copy must serve many users and stay correct.
  Build: a table sorted cell by cell with two questions (same for all? changes often?).
  Watch-out: popular ≠ cacheable (cart). Check: new "worst fit" (cart total).
- **c04 Benefits.** Core: latency, offload, spikes/DDoS, availability. Build: five users,
  one origin fetch (counter), then the origin crashes and the edge still serves.
- **c05 Pull CDN.** Core: miss → fetch → cache (TTL) → serve; first user per region slow.
  Build: User A miss with copy moves (file flies origin → edge slot → user); User B hit;
  User C London miss. Watch-out: Portal Q4's distractors (forward, redirect, cleanup).
  Check: Portal Q4.
- **c06 Push CDN.** Core: upload in advance for big known-popular files. Build: launch
  night, file copied to three edges at 23:00, all first requests hit at 00:00. Name: the
  pull/push table. Check: new 2 GB release question.
- **c07 Purge and invalidation.** Core: edge serves its copy on a hit and never asks the
  origin, so an update stays invisible until TTL ends. Builds: stale hit (v1 served while
  origin has v2), purge (copy deleted, next request misses and fetches v2), versioned name
  (new URL is a sure miss). Name: the fix table. Watch-out: Demo Q16's capacity
  distractors. Check: Demo Q16 quoted in full.
- **c08 The written answer.** Build the 4-step skeleton, name the key words the checker
  looks for, then two exam scenes that write the model answer reveal by reveal.
- **c09 Recap** (two screens) and the exam card; the last recap names pattern A.28 and the
  finish-screen PDFs.

## 5. Try-it widgets

None. The engine's widgets (tokenizer, regex, dfa, grammar) do not fit a CDN; the pull and
purge animations carry the "machine". (Wished for: a small "request router" widget where the
learner fires requests at edges and sees hit/miss/origin counts.)

## 6. How the block ends

The learner has seen the definition, the content rule, the benefits, pull vs push and the
stale-copy fixes built on the stage; c08 assembles them into the written answer step by
step, then shows the full model answer. The exam card lists the three MCQ forms and the
written question.

## 7. Phase D: cold self-review fixes

Read `walk.json` alone as a beginner:
- `c07-build2` used the word "purge" (stage code and title) before the Name-it scene: the
  stage now says "delete /video at all edges" and the title "delete the old copies".
- Several Name-it scenes ran past 90 words (c01, c02, c04, c06, c07) and the c03 build
  ran to 105: trimmed repeated sentences.
- The pull/push table rendered below 24 px: shortened its cells.
- Arrow label "miss" in `c05-build2` sat on the London edge box, and the launch-clock label
  left the stage after its text changed: label removed, text shortened.
- Checked that every abbreviation is spelled out at first use (ms, CDN, PoP, TTL, DDoS,
  API, URL, MCQ, CSS, GB, AI); the verifier now enforces it.
