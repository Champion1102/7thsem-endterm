window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-15-01', block: '15', topic: 'How to answer a design question', skill: 'recognize', type: 'mcq',
    prompt: 'In part 2 of the diagram question ("Non-functional requirements: list 4, each with a target number"), which line earns the mark?',
    options: ['The system should be fast and scalable', 'Home feed loads with p99 latency under 200 ms', 'Users can upload photos with a caption', 'Use Redis for the home feed'],
    answer: 1,
    why: 'An NFR (non-functional requirement) says how well the system works, with a measurable target: a number and a unit. "p99 < 200 ms" means 99 of every 100 feed loads finish within 200 ms.',
    wrong: { 0: 'No number, so it is not a testable NFR; the AI marker gives it nothing.', 2: 'That is a functional requirement (what a user can do), which belongs in part 1.', 3: 'That is a database choice, part 4, not a quality with a target.' },
    source: 'Guide HLD 11.0 and HLD 1.3 (new question)'
  },
  {
    id: 'sd-15-02', block: '15', topic: 'How to answer a design question', skill: 'produce', type: 'mcq',
    prompt: 'An app has 500M daily active users, and each opens the feed 10 times a day. About how many feed reads per second is that on average?',
    options: ['About 5,800', 'About 58,000', 'About 580,000', 'About 1,400,000'],
    answer: 1,
    why: '500,000,000 × 10 = 5,000,000,000 views a day. A day has 86,400 seconds, so 5,000,000,000 ÷ 86,400 ≈ 57,870, about 60k reads/s. The peak is about 2–3× that, roughly 150k/s.',
    wrong: { 0: 'That is ten times too small: it divides by 864,000 instead of 86,400.', 2: 'That is ten times too big: it multiplies by 100 views a day, or divides by 8,640.', 3: 'That divides by 3,600 (the seconds in an hour), not by 86,400 (the seconds in a day).' },
    source: 'Guide HLD 1.2 and 11.1 (Instagram numbers)'
  },
  {
    id: 'sd-15-03', block: '15', topic: 'How to answer a design question', skill: 'produce', type: 'mcq',
    prompt: 'A payment-processing service must handle 7,200 requests per hour. Assume each worker processes one request at a time, takes exactly 5 seconds per request, and operates continuously at full capacity. What is the minimum number of workers required to meet this average workload, ignoring overhead and traffic spikes?',
    options: ['5 workers', '8 workers', '10 workers', '12 workers'],
    answer: 2,
    why: '7,200 ÷ 3,600 = 2 requests per second. One worker does 1 ÷ 5 = 0.2 per second, so 2 ÷ 0.2 = 10 workers. Little\'s law gives the same: 2 per second × 5 s = 10 busy at once.',
    wrong: { 0: '5 workers × 720 per hour = 3,600, only half the load.', 1: '8 workers × 720 per hour = 5,760, short of 7,200.', 3: '12 workers (8,640 per hour) are enough but not the minimum.' },
    source: 'Demo Q20'
  },
  {
    id: 'sd-15-04', block: '15', topic: 'How to answer a design question', skill: 'recognize', type: 'mcq',
    prompt: 'An NFR says "availability 99.99%". About how much downtime per year does that allow?',
    options: ['About 8.76 hours', 'About 4.38 hours', 'About 52 minutes', 'About 5 minutes'],
    answer: 2,
    why: 'A year has 525,600 minutes. 0.01% of that is 52.56 minutes, so 99.99% allows about 52 minutes down a year. Each extra nine divides the downtime by 10.',
    wrong: { 0: '8.76 hours is 99.9% (three nines): 0.1% of a year.', 1: '4.38 hours is 99.95%.', 3: 'About 5 minutes is 99.999% (five nines).' },
    source: 'Guide 11.1 part 2 ("~52 min downtime per year")'
  },
  {
    id: 'sd-15-05', block: '15', topic: 'How to answer a design question', skill: 'recognize', type: 'mcq',
    prompt: 'Which pairing of system and hard problem matches the syllabus map?',
    options: ['Live sports scores: millions of clients polling every second', 'Movie ticket booking: celebrity posts causing 100M feed writes', 'News app: two users booking the same seat', 'Online bookstore: overselling 1,000 phones in a 50× spike'],
    answer: 0,
    why: 'Live scores have one writer and millions of readers, so polling every second becomes 10M mostly empty requests a second; the fix is publish once and push. Each syllabus system has one such hard problem.',
    wrong: { 1: 'The 100M feed writes are Instagram\'s celebrity problem.', 2: 'Two users on one seat is the movie-ticket problem; the news app\'s is far readers and stale corrections.', 3: 'The 50× spike and overselling belong to the flash sale; the bookstore\'s is the read flood and the cache stampede.' },
    source: 'Guide HLD 11.0 hard-problem map (new question)'
  },
  {
    id: 'sd-15-06', block: '15', topic: 'Photo-sharing app (Instagram-style)', skill: 'recognize', type: 'mcq',
    prompt: 'For the Instagram-style app, which feature should choose <b>consistency</b> (refuse rather than answer with stale data) during a network partition?',
    options: ['The home feed', 'Like counts', 'Login (password change, banned account)', 'View counts on a video'],
    answer: 2,
    why: 'A changed password, revoked session or banned account must be enforced everywhere at once; security beats uptime. Login, money, stock and seats choose C.',
    wrong: { 0: 'A feed a few seconds old is fine; an error page is not, so the feed chooses availability.', 1: '1,203 vs 1,205 likes harms nobody; counts converge later, so availability.', 3: 'Counts are display data, like likes: availability.' },
    source: 'Demo Section 4 part 3 (guide 11.1 answer)'
  },
  {
    id: 'sd-15-07', block: '15', topic: 'Photo-sharing app (Instagram-style)', skill: 'recognize', type: 'mcq',
    prompt: 'Which store best fits Instagram\'s <b>home feed</b> (read 60k times a second, must load in under 200 ms)?',
    options: ['A Redis list of the last ~500 post IDs per user', 'Object storage (S3)', 'PostgreSQL with a join over follows and posts on every request', 'A full-text search index'],
    answer: 0,
    why: 'The feed is read-heavy and must be fast, so it is pre-computed and kept in memory: a Redis list of post IDs per user, trimmed, and rebuildable from the database if lost.',
    wrong: { 1: 'S3 holds the media files themselves, not the per-user list of post IDs.', 2: 'A join on every feed open is far too slow at 60k reads a second.', 3: 'A search index answers word searches, not "newest posts of the people I follow".' },
    source: 'Demo Section 4 part 4 (guide 11.1 answer)'
  },
  {
    id: 'sd-15-08', block: '15', topic: 'Photo-sharing app (Instagram-style)', skill: 'explain', type: 'mcq',
    prompt: 'A photo app copies every new post into each follower\'s feed list (fan-out on write). A user with 100M followers posts and feeds everywhere fall behind. What is the best change?',
    options: ['Add more fan-out workers', 'Hybrid fan-out: push for normal users; for celebrities, merge their recent posts into the feed at read time', 'Switch every user to fan-out on read', 'Store the feed lists in PostgreSQL instead of Redis'],
    answer: 1,
    why: 'One celebrity post means 100M writes under push. Pulling only celebrities\' posts at read time removes those writes while normal users keep fast pre-built feeds. Trade-off: a small merge on each feed read.',
    wrong: { 0: 'More workers still do 100M writes, mostly for offline followers.', 2: 'Pull for everyone makes every one of ~150k reads a second merge many users\' posts: slow reads for all.', 3: 'A slower store makes 100M writes worse, not better.' },
    source: 'Demo Section 4 part 5 (guide 11.1 answer)'
  },
  {
    id: 'sd-15-09', block: '15', topic: 'Online bookstore catalog under peak load', skill: 'explain', type: 'mcq',
    prompt: 'A popular menu key has a 60-second TTL. At peak, database CPU spikes for a few seconds every minute. Which change targets the cause most directly?',
    options: ['Let one request rebuild the key while others wait', 'Double the number of app servers behind the load balancer tier', 'Switch eviction to FIFO', 'Shorten the TTL to 10 s'],
    answer: 0,
    why: 'A spike every 60 s matches the TTL: when the key expires, thousands of requests miss at once and all query the database (a cache stampede). A lock so a single request rebuilds the entry means the database does that work once per expiry.',
    wrong: { 1: 'More app servers send even more identical queries at the moment of expiry.', 2: 'Eviction decides what leaves a full cache; this key leaves because its TTL ends.', 3: 'A 10 s TTL makes the stampede happen six times as often.' },
    source: 'Portal: Contest Placement Q9'
  },
  {
    id: 'sd-15-10', block: '15', topic: 'Online bookstore catalog under peak load', skill: 'explain', type: 'mcq',
    prompt: 'A bookstore catalog normally gets 2,000 page views per second; at a festival sale it gets 20,000/s, and 95% are reads. Last year the single database crashed at the start of the sale. What should the design do first?',
    options: ['Shard the orders table by order ID', 'Keep reads away from the database: CDN for covers, Redis cache-aside for hot books, read replicas for misses, autoscaled stateless servers', 'Make every page read go to the SQL leader for freshness', 'Replace SQL with a search index for all data'],
    answer: 1,
    why: '19,000 of the 20,000 requests a second are reads. With a CDN and a cache above 90% hit ratio, at most about 1,900 reads a second reach the replicas, so the database survives.',
    wrong: { 0: 'Sharding spreads writes, but only 5% of requests are writes; the reads melted the database.', 2: 'Sending every read to the leader is exactly what crashed it last year.', 3: 'Orders and stock need transactions in SQL; a search index is only for text search.' },
    source: 'Guide 11.2.1 (question in the demo\'s format)'
  },
  {
    id: 'sd-15-11', block: '15', topic: 'E-commerce sale traffic', skill: 'explain', type: 'mcq',
    prompt: 'A distributed inventory system stores stock information across three replicas: A, B, and C. Initially, all replicas have 1 item available. A network partition separates C from A and B. During the partition, A and B successfully process a purchase, reducing their stock to 0. C receives another purchase request and still has the old stock value of 1. The system must never confirm more purchases than the actual available stock. Which design decision correctly handles this situation while prioritizing consistency?',
    options: ['Allow C to process its purchase independently.', 'Queue C\'s purchase until connectivity returns.', 'Accept the purchase and reconcile stock later.', 'Replicate C\'s purchase asynchronously to A and B.'],
    answer: 1,
    why: 'C\'s value may be stale, so it cannot safely confirm a sale. Deferring the purchase keeps consistency at the cost of availability during the partition: inventory chooses C.',
    wrong: { 0: 'C would sell its stale 1, selling the item twice.', 2: 'Reconciling later means confirming an impossible sale first: overselling.', 3: 'Asynchronous replication still confirms first, so it oversells too.' },
    source: 'Demo Q19'
  },
  {
    id: 'sd-15-12', block: '15', topic: 'E-commerce sale traffic', skill: 'produce', type: 'mcq',
    prompt: 'One phone is left (qty = 1). Two order workers handle two orders at the same moment. Which statement guarantees the phone is sold only once?',
    options: ['<code>SELECT qty</code>, and if it is above 0, then <code>UPDATE stock SET qty = qty - 1</code>', '<code>UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty &gt; 0</code>, then check the rows updated', 'Cache qty in each worker\'s memory and decrement it there', '<code>UPDATE stock SET qty = 0</code> after each sale'],
    answer: 1,
    why: 'The check and the change happen in one atomic statement, and the database applies them one at a time on the row. The first update changes 1 row (sold); the second changes 0 rows (sold out).',
    wrong: { 0: 'Check-then-act: both workers read 1 before either writes, both sell, and qty becomes −1.', 2: 'Each worker has its own copy, so both think a phone is left.', 3: 'This ignores the real stock; with more than one phone left it would wipe it out, and it still races.' },
    source: 'Guide 11.2.2 parts 4–5 (new question)'
  },
  {
    id: 'sd-15-13', block: '15', topic: 'E-commerce sale traffic', skill: 'recognize', type: 'mcq',
    prompt: 'In the flash sale, a payment call times out and the order worker retries it. What stops the customer being charged twice?',
    options: ['A longer timeout', 'An idempotency key sent with every payment request', 'A read replica for the payments table', 'A CDN in front of the payment service'],
    answer: 1,
    why: 'The key identifies the order\'s payment. The payment service remembers processed keys, so a retry with the same key returns the first result instead of charging again.',
    wrong: { 0: 'A longer timeout makes retries rarer but cannot make a retry safe.', 2: 'Replicas copy data for reads; they do not stop a second charge.', 3: 'A CDN caches static content; payments must never be cached.' },
    source: 'Guide 11.2.2 part 5 (new question)'
  },
  {
    id: 'sd-15-14', block: '15', topic: 'Live sports score updates', skill: 'recognize', type: 'mcq',
    prompt: 'Which technique gives a persistent, two-way channel between client and server?',
    options: ['Short polling', 'Long polling', 'WebSocket', 'Server-sent events'],
    answer: 2,
    why: 'A WebSocket upgrades an HTTP connection into a full-duplex channel where either side can send at any time. SSE is persistent but one-way, which is enough for live scores.',
    wrong: { 0: 'Short polling opens a new request each time; nothing stays open.', 1: 'Long polling holds one request until there is news, then closes and starts again.', 3: 'Server-sent events stay open but only the server sends.' },
    source: 'Portal: Contest Placement Q4'
  },
  {
    id: 'sd-15-15', block: '15', topic: 'Live sports score updates', skill: 'explain', type: 'mcq',
    prompt: '10 million viewers follow one cricket final and must see each new score within 2 s. Push servers hold their connections open for hours. Which design is right?',
    options: ['Every app polls the score API once a second; the load balancer uses round robin', 'The score service publishes each ball once to a pub/sub topic; subscribed push servers forward it over SSE; the load balancer uses least connections', 'Every app polls every 10 seconds to cut the load', 'The scorer app sends the score directly to all 10M phones'],
    answer: 1,
    why: 'Polling at 1/s from 10M clients is 10M requests a second of mostly empty answers. Publish once and push: each push server forwards the one message to its own viewers. Long-lived connections are balanced by least connections.',
    wrong: { 0: '10M requests a second, nearly all "no change"; round robin also ignores how many connections each server already holds.', 2: 'Polling every 10 s breaks the 2-second requirement.', 3: 'One scorer app cannot hold 10M connections; that is what the push servers are for.' },
    source: 'Guide 11.2.3 (question in the demo\'s format)'
  },
  {
    id: 'sd-15-16', block: '15', topic: 'News app serving a global audience', skill: 'recognize', type: 'mcq',
    prompt: 'A video streaming platform serves users across multiple countries. It stores popular video segments on CDN edge servers. After a video is replaced with a newer version, some users continue receiving the old version even though the origin server has the updated file. Which action would most directly solve this issue?',
    options: ['Increase the origin server capacity', 'Invalidate the cached CDN content', 'Add more application servers', 'Enable database replication'],
    answer: 1,
    why: 'Edges keep serving the old copy until its TTL ends. Invalidating (purging) it makes the next request fetch the new file from the origin. A news correction uses the same fix, or a versioned URL.',
    wrong: { 0: 'The origin already has the new file; the edges are not asking it.', 2: 'Application servers are not serving the cached segments.', 3: 'Database replication does not touch files cached at CDN edges.' },
    source: 'Demo Q16'
  },
  {
    id: 'sd-15-17', block: '15', topic: 'News app serving a global audience', skill: 'recognize', type: 'mcq',
    prompt: 'A news site\'s origin servers are in Mumbai. Readers in Sydney see slow page and image loads. How does a CDN help?',
    options: ['By moving the origin database to Sydney', 'By serving pages and images from a CDN edge server near Sydney', 'By making the readers\' browser cache bigger', 'By sending every request to the Mumbai origin'],
    answer: 1,
    why: 'The slow part is the long trip to Mumbai for every file. A nearby edge already holds copies (GeoDNS sends the reader to it), so the trip is short; only misses go to the origin.',
    wrong: { 0: 'Pages and images still travel from wherever they are served; moving the database does not shorten the reader\'s trip for each file.', 2: 'The browser cache helps only on repeat visits and cannot hold pages the reader has never loaded.', 3: 'That is the current slow situation.' },
    source: 'adapted from Portal: Caching and CDN revision Q1 (Delhi/Chennai)'
  },
  {
    id: 'sd-15-18', block: '15', topic: 'Movie ticket booking (concurrency and double-booking)', skill: 'produce', type: 'mcq',
    prompt: 'Priya and Rahul both send <code>SET seat:14C &lt;user&gt; NX EX 600</code> to Redis at nearly the same moment, and Priya\'s arrives first. What happens?',
    options: ['Both get OK, and Rahul\'s overwrites Priya\'s hold', 'Priya gets OK and holds 14C for 600 seconds; Rahul gets nil and sees "seat taken"', 'Both get nil because the commands clashed', 'Rahul gets OK because NX keeps the newest value'],
    answer: 1,
    why: 'Redis runs commands one at a time. NX sets the key only if it does not exist, and EX 600 expires it after 10 minutes. The unique constraint on (show_id, seat_id) in SQL is the last defence.',
    wrong: { 0: 'That is a plain SET; NX refuses to overwrite.', 2: 'Redis never runs two commands at once; one is simply first.', 3: 'NX keeps the first value: "only if not exists".' },
    source: 'Guide 11.2.5 part 5 (new question)'
  },
  {
    id: 'sd-15-19', block: '15', topic: 'Movie ticket booking (concurrency and double-booking)', skill: 'explain', type: 'mcq',
    prompt: 'A user holds seat 14C (10-minute hold) and the payment is charged, but writing the booking then fails. What should the system do?',
    options: ['Keep the money and let the hold expire', 'Refund the payment (a compensation step) and release the seat; retries carry the same idempotency key', 'Book the seat for the next user in the queue with the same payment', 'Retry the payment with a new idempotency key'],
    answer: 1,
    why: 'Money taken without a booking must be returned: the refund is a compensation that undoes the finished charge. The same idempotency key on any retry prevents a second charge.',
    wrong: { 0: 'The user paid and got nothing: that is the worst outcome.', 2: 'The payment belongs to this user, not to someone else.', 3: 'A new key makes the retry look like a new payment, so the card can be charged twice.' },
    source: 'Guide 11.2.5 part 5 (new question)'
  },
  {
    id: 'sd-15-20', block: '15', topic: 'How to answer a design question', skill: 'recognize', type: 'mcq',
    prompt: 'A food delivery application has separate services for order management, payments, and delivery tracking. During a festival, the payment service becomes unavailable, but users can still browse restaurants and add items to their carts. Which property of a distributed system does this architecture demonstrate?',
    options: ['Data normalization', 'Fault isolation', 'Strong consistency', 'Centralized processing'],
    answer: 1,
    why: 'A failure in one service (payments) does not bring down the others. In a design answer, mention it when a part such as the payment provider fails: browsing keeps working.',
    wrong: { 0: 'Normalization is a table-design idea, not about service failures.', 2: 'Strong consistency is about every read seeing the latest write.', 3: 'Separate services are the opposite of centralized processing.' },
    source: 'Demo Q15'
  }
);
