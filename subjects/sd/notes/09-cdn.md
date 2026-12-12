# 09 · HLD 5 · CDN

> Sources: Syllabus & Exam Guide HLD 5 (CDN and edge delivery, 5.1 purge and invalidation), Practice Bank pattern A.28 and Part B (CDN model answer), demo contest Section 1 Q16, demo contest Section 3 written Q3, Portal: Caching and CDN Revision Q1 and Q4.
> Exam weight evidence: one demo MCQ (Q16, stale CDN video → invalidate, 2 marks), one demo written question (Q3, "What is a CDN? Which kinds of content benefit most?", part of the 30 HLD marks), two portal revision MCQs (Q1 Delhi origin / Chennai users, Q4 pull CDN miss). CDN also appears in the design question (photos and videos for Instagram, a news app for a global audience).

## Big picture

A web page far from its server is slow because every file makes a long round trip, and light cannot go faster. A **CDN (Content Delivery Network)** solves this by keeping copies of content on servers spread across the world, so each user is served from a nearby copy instead of the far origin. It suits static content that is the same for everyone (images, video, JavaScript, CSS) and not personal or fast-changing data. The one classic problem is a stale copy after an update, fixed by purging the edge copies or by using versioned file names.

> **Analogy:** a chain of local warehouses instead of one factory. Shops get popular items next day from a nearby warehouse; the factory still makes everything and ships the rare items.

## Concepts

### What a CDN is and which content suits it

- **Plain meaning:** a CDN is a set of servers spread across the world that keep copies of content near users. A user in Mumbai gets the file from a Mumbai server, not from the origin server in the US.
- **Terms:**
  - **Origin server:** the server that holds the master copy of the files.
  - **Edge server (edge):** a CDN server near users that holds copies and answers requests.
  - **PoP (point of presence):** one CDN site in a city; guides use "edge" and "PoP" for the same idea.
- **What suits a CDN (static content):** static, read-many, the same for everyone: images, video streaming segments, JavaScript, CSS (Cascading Style Sheets), fonts, downloads, software updates, public news articles.
- **What does not suit it (dynamic content):** personalised or private data (your feed, cart, bank balance), frequently changing data (payment status, live inventory), and writes (uploads, orders), which always go to the origin.
- **Test to apply:** can one copy serve many users, and does it stay correct for a while? Both yes → CDN.
- **Benefits (list all four):**
  1. Lower latency for far-away users.
  2. Offloads the origin: most requests never reach it.
  3. Absorbs traffic spikes and **DDoS (distributed denial-of-service)** attacks, because the load is spread over many edges.
  4. Higher availability: edges can serve cached copies even if the origin is down.
- **Exam tip:** "popular" is not the same as "cacheable". A cart page is opened by millions, but each cart is private, so one copy helps nobody.

### Pull vs push CDN and geographic latency

- **Geographic latency:** extra delay caused only by distance. Light in fibre needs about 100 ms or more for a round trip across the world, and a page needs many round trips.
- **Worksheet maths:** 10 photos × 300 ms from a far origin = 3,000 ms; from a nearby edge 10 × 20 ms = 200 ms (15 times faster).
- **Pull CDN:** the edge fetches a file from the origin on the first miss, caches it with a TTL (time to live) and serves it. Later users in that region get a hit. The first user in each region is slow. Good for many files that are each viewed rarely.
- **Push CDN:** you upload content to the edges in advance. Good for big files known to be popular (a 2 GB release expected to get millions of downloads), so even the first request in each region is a hit.

| | Pull CDN | Push CDN |
|---|---|---|
| Who copies | the edge, on a miss | you, in advance |
| First request | slow (a miss) | fast (already there) |
| Best for | many rarely seen files | big, known-popular files |
| Example | a photo library | a 2 GB game release |

- **Exam tip:** the pull recipe has three verbs after the miss: fetch, cache, serve. "Forward the request to the origin" without keeping a copy is not caching.

### Edge cache purge and invalidation

- **The stale-video problem (Demo Q16):** the origin file is replaced, but edges keep serving the old copy until their TTL ends. On a hit, the edge never asks the origin, so it does not know the file changed.
- **Fixes:**
  1. **Purge / invalidate** the path on the CDN through its API (application programming interface) after updating: every edge deletes its copy, the next request misses and fetches the new file.
  2. **Versioned file names** (`logo.v2.png`, `app.3f9a.js`): the new URL is a guaranteed miss, so no purge or waiting is needed. The cleanest fix. (The page that names the file must itself be fresh, so keep it on a short TTL.)
  3. **Shorter TTL** for content that changes often: old copies die sooner, but users still see them until the TTL ends.
- **Not fixes:** increasing origin capacity, adding application servers, enabling database replication. The origin is already correct; the old copy sits at the edge.
- **Exam tip:** in a "most directly solves" question, pick the fix aimed at the stated cause.

## Worked examples

### Example 1: why the far page is slow (guide worksheet)

    far origin:   10 photos × 300 ms = 3,000 ms
    nearby edge:  10 photos × 20 ms  =   200 ms
    speed-up:     3,000 ÷ 200 = 15 times

Only the distance changed. You cannot make light faster, so you move the copy.

### Example 2: a pull CDN, three users (new example)

    User A (Mumbai) → Mumbai edge: miss → fetch from origin → cache (TTL 1 day) → serve   origin asked: 1
    User B (Mumbai) → Mumbai edge: hit                                                    origin asked: 1
    User C (London) → London edge: miss → fetch → cache → serve                           origin asked: 2

Each region's first user pays the far trip once; everyone after is fast.

### Example 3: Demo Q16, the stale video

The origin has video v2. The Mumbai edge holds v1 with 20 hours of TTL left. A viewer asks the edge: hit, v1 is served, and the origin is never asked. Fix: invalidate (purge) the cached CDN content, so the next request misses and fetches v2. Bigger origin, more app servers, DB replication: none of these touches the edge copy.

## How it is asked

- **MCQ, scenario form (Demo Q16):** "after a video is replaced, some users still get the old version even though the origin has the new file; which action most directly solves this?" Answer: invalidate the cached CDN content. Distractors add capacity elsewhere.
- **MCQ, distance form (Portal Caching and CDN Revision Q1):** "origin in Delhi, users in Chennai see slow images; how can a CDN help?" Answer: serve images from a nearby edge server. Distractors: move the origin database, bigger browser cache, send every request to the origin.
- **MCQ, mechanism form (Portal Q4):** "pull-based CDN, image not at the nearest edge; what happens next?" Answer: the CDN retrieves it from the origin, caches it, and serves it.
- **Written (demo Section 3 Q3):** "What is a CDN? Which kinds of content benefit most from it?" Short answer, AI-evaluated: needs the definition, how it works with benefits, the content with examples, and the limit (not personal or changing data; purge on change).
- **Design question:** put photos and video segments behind a CDN (Instagram, news app); say "CDN for static media" with a reason.

## Exam recipe

1. **Written CDN answer (4 steps):**
   1. Definition: geographically distributed edge servers that cache copies of content close to users.
   2. How it works: request served by the nearest edge instead of the far origin → lower latency, origin offloaded, spikes and DDoS absorbed, higher availability.
   3. What suits it: static, large, same for everyone: images, video segments, audio, JavaScript, CSS, fonts, downloads, public pages.
   4. Limit: personalised, private or fast-changing data (cart, balance, live inventory) does not suit it; when content changes, purge or use versioned file names.
2. **Stale content MCQ:** cause = old copy at the edge → purge / invalidate or version the URL; reject capacity options.
3. **Pull vs push:** first miss → fetch, cache, serve (pull); big known-popular file → upload in advance (push).

## Traps

- "Move the origin database closer" is not what a CDN does, and it makes other cities far. Fix: a CDN serves copies from nearby edges.
- "Bigger browser cache" helps only repeat visits by the same person. Fix: a CDN helps the first visit too.
- "Forward the request to the origin" on a miss is not the pull recipe. Fix: fetch, cache, serve.
- Putting a cart, a feed or a balance on a CDN because it is popular. Fix: ask whether one copy can serve many users.
- "Increase origin capacity" for a stale video. Fix: the origin is already right; purge the edges.
- Saying a CDN speeds up writes. Fix: writes always go to the origin; a CDN serves reads.

## Practice

1. A site's origin is in Frankfurt. Users in Singapore wait about 3 seconds for 10 product photos fetched one after another. Estimate the per-photo round trip and say what a CDN changes.

<details><summary>Answer</summary>

About 3,000 ms ÷ 10 = 300 ms per photo. With a Singapore edge holding copies, each photo needs a short round trip (about 20 ms), so the 10 photos take about 200 ms. The origin is asked only on the first miss.

</details>

2. Which of these should go on a CDN: (a) the site logo, (b) a user's order history, (c) a public product video, (d) the live seat map of a cinema show? Give the reason for each.

<details><summary>Answer</summary>

(a) Yes: same for everyone, rarely changes. (b) No: private and personal. (c) Yes: one file, same for everyone, large. (d) No: it changes with every booking, so a copy goes stale at once.

</details>

3. A studio releases a 2 GB patch at midnight, expected to be downloaded by millions in every region. Pull or push CDN? Why?

<details><summary>Answer</summary>

Push. The file is big and known to be popular. With pull, every edge would miss at midnight together and fetch 2 GB from the origin at the worst moment. Pushing it in advance makes even the first request in each region a hit.

</details>

4. A company updates `app.js`, but users keep running the old script for a day. Give two fixes and the one that is cleanest.

<details><summary>Answer</summary>

Purge (invalidate) `/app.js` on the CDN through its API, or publish the new script under a versioned name such as `app.3f9a.js` and point the page at it. The versioned name is cleanest: the new URL is a guaranteed miss, with no purge call and no waiting for the TTL.

</details>

5. Write the full answer to demo written Q3: "What is a CDN? Which kinds of content benefit most from it?"

<details><summary>Answer</summary>

A Content Delivery Network is a geographically distributed set of edge servers that cache copies of content close to users. A user's request is served from the nearest edge instead of the far origin, which cuts latency (fewer long round trips), offloads the origin, absorbs traffic spikes and DDoS, and improves availability. Content that benefits most is static, large and the same for everyone: images, video segments, audio, JavaScript, CSS, fonts, downloads and public pages or articles. Personalised, private or rapidly changing data (cart, balance, live inventory) does not suit it. When content changes, purge or invalidate it at the edge, or use versioned file names.

</details>

## One-day revision

- **CDN (Content Delivery Network):** servers (edges, PoPs = points of presence) spread across the world, keeping copies of content near users. The **origin server** holds the master copy.
- **Why:** distance = latency. 10 photos × 300 ms = 3,000 ms far away; 10 × 20 ms = 200 ms from a nearby edge. Light in fibre needs ~100+ ms for a round trip across the world.
- **Suits:** static, read-many, same for everyone: images, video segments, JavaScript, CSS, fonts, downloads, software updates, public articles.
- **Does not suit:** personalised/private (feed, cart, balance), fast-changing (payment status, live inventory), writes.
- **Benefits:** lower latency; offloads the origin; absorbs spikes and DDoS (distributed denial-of-service); higher availability (serves copies if the origin is down).
- **Pull CDN:** miss → fetch from origin → cache with TTL → serve; first user per region is slow; good for many rarely viewed files.
- **Push CDN:** upload to edges in advance; good for big known-popular files (2 GB release).
- **Stale after update:** edges serve the old copy until TTL ends. Fixes: purge/invalidate via the CDN API; versioned file names (logo.v2.png) = cleanest; shorter TTL. Not: bigger origin, more app servers, DB replication.
- **Written Q3 shape:** definition → how it works (+ benefits) → content that suits (examples) → limit (not personal data; purge on change).

## Two-hour revision

- CDN = edge copies near users; origin = master copy.
- Static, same for everyone → CDN. Personal, private, changing, writes → origin.
- Benefits: latency, offload, spikes/DDoS, availability.
- Pull: miss → fetch, cache, serve. Push: upload before launch.
- Stale video after update → invalidate the CDN cache (Demo Q16) or version the URL.

## Thirty-minute revision

- CDN: edges near users keep copies; the nearest edge answers.
- 3,000 ms far vs 200 ms near for 10 photos.
- Images, video, JS, CSS, fonts: yes. Cart, balance, live stock: no.
- Pull = fetch on first miss; push = upload in advance.
- Stale after update → purge the edge copies or logo.v2.png. Never "more servers".
