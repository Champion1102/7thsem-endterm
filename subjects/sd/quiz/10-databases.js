window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-10-01', block: '10', topic: 'Indexing: faster reads, slower writes', skill: 'explain', type: 'mcq',
    prompt: 'Why can too many indexes hurt a write-heavy table?',
    options: ['Every insert must also update each index', 'They make the table unreadable to queries', 'They stop the table from ever being cached', 'They force all reads to scan the full table first'],
    answer: 0,
    why: 'Each index is a sorted copy of a column, so every insert, update and delete must also update every index (plus extra disk). A write-heavy table pays that tax on every write; that is why you index only the columns you filter and sort by.',
    wrong: { 1: 'Indexes never block reading; queries still run, usually faster.', 2: 'Indexes and caching are unrelated; an indexed table can still be cached.', 3: 'This is the opposite of what an index does: it lets reads skip the full table scan.' },
    source: 'Demo Q13'
  },
  {
    id: 'sd-10-02', block: '10', topic: 'Indexing: faster reads, slower writes', skill: 'recognize', type: 'mcq',
    prompt: 'On a 50-million-row table, a <code>B-tree</code> index finds a row by:',
    options: ['Stepping down a few index levels to the row', 'Re-reading the entire table in sorted order first', 'Asking every shard for its own copy', 'Loading the whole table into the cache'],
    answer: 0,
    why: 'A B-tree is a balanced tree of boxes, each holding hundreds of sorted keys. The lookup goes top box → child → bottom box → row: about log₂ N ≈ 26 comparisons over only 3–4 levels for 50 million rows.',
    wrong: { 1: 'Re-reading the whole table is the full table scan the index exists to avoid.', 2: 'Shards are parts of a table on different machines; an index works inside one database.', 3: 'A cache keeps hot data in memory; the index finds the row without loading the table.' },
    source: 'Portal: Database Design Revision Q1'
  },
  {
    id: 'sd-10-03', block: '10', topic: 'Indexing: faster reads, slower writes', skill: 'recognize', type: 'mcq',
    prompt: 'A composite index on <code>(status, created_at)</code> helps most when you:',
    options: ['Filter by order date alone, with no status given', 'Filter by status and then by order date', 'Filter by total amount between two values', 'Sort by order date when no status is filtered at all'],
    answer: 1,
    why: 'The index is sorted by status first and by created_at inside each status, like a phone book sorted by surname then first name. A status filter lands on one block, and the date range inside it is already in order.',
    wrong: { 0: 'Date alone skips the leftmost column (status); matching dates are scattered under every status.', 2: 'The amount column is not in this index at all.', 3: 'Sorting by date across all statuses also skips the leftmost column, so the index order does not match.' },
    source: 'Portal: Database Design Revision Q3'
  },
  {
    id: 'sd-10-04', block: '10', topic: 'Replication, replication lag and read-your-writes', skill: 'recognize', type: 'mcq',
    prompt: 'In <code>leader–follower</code> replication, write operations are accepted by:',
    options: ['Any follower that happens to be closest', 'A random replica chosen per request', 'The leader', 'The load balancer sitting in front of the cluster'],
    answer: 2,
    why: 'All writes go to the single leader (primary), which streams the changes to its followers. Followers serve reads only. One writer keeps the copies in agreement.',
    wrong: { 0: 'Followers only copy the leader and answer reads; writes on them would make copies disagree.', 1: 'Random replicas would split writes across copies that do not sync with each other.', 3: 'A load balancer only forwards requests; it stores no data.' },
    source: 'Portal: Database Design Revision Q2'
  },
  {
    id: 'sd-10-05', block: '10', topic: 'Replication, replication lag and read-your-writes', skill: 'explain', type: 'mcq',
    prompt: 'An e-commerce buyer adds an item to their wishlist, reloads, and it\'s missing for a second. Most likely cause:',
    options: ['The wishlist index was dropped overnight', 'The database is completely out of storage', 'The reload was served by a lagging follower', 'A faraway CDN edge server returned an old cached page'],
    answer: 2,
    why: '"Missing briefly, then back" is the fingerprint of replication lag: the write reached the leader, but the reload read a follower that had not caught up yet.',
    wrong: { 0: 'A dropped index makes queries slower; it does not hide a row for one second and then show it.', 1: 'Out of storage would make the write fail, not appear a second later.', 3: 'A wishlist is personal data, which a CDN does not cache; CDNs hold static files such as images.' },
    source: 'Portal: Database Design Revision Q4'
  },
  {
    id: 'sd-10-06', block: '10', topic: 'Replication, replication lag and read-your-writes', skill: 'explain', type: 'mcq',
    prompt: 'A multi-region service switches from synchronous to asynchronous replication. Which single statement is true?',
    options: ['Writes speed up, but a leader crash can lose recent writes', 'Writes slow down, yet no write is ever lost', 'Reads stop working during the whole switchover window', 'Every follower instantly holds each write the moment it commits'],
    answer: 0,
    why: 'Asynchronous replication replies "saved" without waiting for a follower, so writes are faster. A write the leader confirmed but had not yet copied is lost if the leader crashes and a follower is promoted.',
    wrong: { 1: 'That describes synchronous replication, the setting being left.', 2: 'Reads keep working from followers; the switch changes how writes are copied.', 3: 'With asynchronous copying followers lag behind; "instantly" is never true.' },
    source: 'Portal: Database Design Revision Q5'
  },
  {
    id: 'sd-10-07', block: '10', topic: 'Replication, replication lag and read-your-writes', skill: 'produce', type: 'mcq',
    prompt: 'Reads go to <code>followers</code>. A user updates her profile, refreshes, and briefly sees the old value. Which fix addresses this?',
    options: ['Shard the table by user ID', 'Add a second index on the profile table\'s primary key column', 'Read the user\'s own recent writes from the leader', 'Lower the cache TTL'],
    answer: 2,
    why: 'The stale value comes from replication lag. The leader always has the latest write, so routing her reads to the leader for a short time after she writes guarantees she sees her own change (read-your-writes).',
    wrong: { 0: 'Sharding spreads data across machines; it does not make followers copy faster.', 1: 'An index speeds up finding rows; the row was found, it was just an old copy.', 3: 'There is no cache in the story; the old value came from a follower.' },
    source: 'Portal: Contest Placement Q6'
  },
  {
    id: 'sd-10-08', block: '10', topic: 'Sharding: range vs hash, hotspots, rebalancing', skill: 'produce', type: 'mcq',
    prompt: 'Orders are sharded by ranges of an auto-incrementing order ID. One <code>shard</code> is overloaded with writes while the others sit idle. Which change fixes the imbalance, and what does it cost?',
    options: ['Add read replicas; replication lag appears', 'Add an index on order ID; every write then becomes slightly slower', 'Hash the key; range queries now hit every shard', 'Use LRU eviction; hit ratio drops'],
    answer: 2,
    why: 'New orders always get the highest IDs, so they all land on the last range. Hashing scatters consecutive IDs evenly across shards; the price is that a range query can no longer be answered by one shard.',
    wrong: { 0: 'Replicas help reads; every write still goes to the overloaded shard\'s leader.', 1: 'An index moves no data; the last shard still receives every new order.', 3: 'LRU (least recently used) is a cache eviction rule; there is no cache in this problem.' },
    source: 'Portal: Contest Placement Q10'
  },
  {
    id: 'sd-10-09', block: '10', topic: 'SQL vs NoSQL and choosing a database', skill: 'recognize', type: 'mcq',
    prompt: 'You need "which users follow people who follow Rahul?" answered fast. Best-fit store:',
    options: ['Key-value store (e.g., Redis)', 'Wide-column store (e.g., Cassandra)', 'Graph database (e.g., Neo4j)', 'A relational table queried with repeated self-joins'],
    answer: 2,
    why: 'The query walks two hops along follow links. A graph database stores relationships as first-class edges, so each hop is a cheap, native step: exactly the friends-of-friends query graphs are built for.',
    wrong: { 0: 'A key-value store finds one value by its exact key; it knows nothing about links between users.', 1: 'Wide-column stores are for huge write streams such as sensor data, not relationship walks.', 3: 'It works, but each hop is another join over a large table, which gets slow; the question asks for fast.' },
    source: 'Portal: SDSE Quiz Contest Q10'
  },
  {
    id: 'sd-10-10', block: '10', topic: 'Sharding: range vs hash, hotspots, rebalancing', skill: 'recognize', type: 'mcq',
    prompt: '<code>Partitioning</code> in databases means:',
    options: ['Dividing data into smaller parts', 'Removing duplicate records', 'Encrypting database tables', 'Increasing CPU frequency'],
    answer: 0,
    why: 'Partitioning divides a large dataset into smaller logical or physical parts. Putting those parts on different database servers is sharding.',
    wrong: { 1: 'Removing duplicates is de-duplication or normalisation, not partitioning.', 2: 'Encryption protects data; it does not split it.', 3: 'CPU (central processing unit) speed is hardware, not how data is divided.' },
    source: 'Portal: System Design Milestone Q3'
  },
  {
    id: 'sd-10-11', block: '10', topic: 'Sharding: range vs hash, hotspots, rebalancing', skill: 'recognize', type: 'mcq',
    prompt: '<code>Sharding</code> is primarily used to:',
    options: ['Encrypt database records', 'Split data across databases', 'Improve code readability', 'Compress network packets'],
    answer: 1,
    why: 'Sharding divides one table\'s rows across several database machines, so storage and write load spread out. The shard key decides which machine holds each row.',
    wrong: { 0: 'Encryption hides data from readers; it does not spread it over machines.', 2: 'Sharding is about where data lives, not how code reads.', 3: 'Compression shrinks data in transit; sharding moves rows to different databases.' },
    source: 'Portal: System Design Milestone Q8'
  },
  {
    id: 'sd-10-12', block: '10', topic: 'Sharding: range vs hash, hotspots, rebalancing', skill: 'recognize', type: 'mcq',
    prompt: 'A system uses <code>database sharding</code> but experiences uneven load because some users generate significantly more traffic than others. This problem is called:',
    options: ['Cache Hit', 'Strong Consistency', 'Data Replication', 'Hot Partition'],
    answer: 3,
    why: 'A shard that receives far more traffic than the others is a hot partition (hotspot). Fixes: a better shard key, splitting the hot shard, or a random suffix on hot keys.',
    wrong: { 0: 'A cache hit means the data was found in the cache: a good event, not uneven load.', 1: 'Strong consistency is about reads seeing the latest write, not about load.', 2: 'Replication keeps copies of the same data; the problem here is one part getting too much traffic.' },
    source: 'Portal: System Design Milestone Q24'
  },
  {
    id: 'sd-10-13', block: '10', topic: 'Sharding: range vs hash, hotspots, rebalancing', skill: 'explain', type: 'mcq',
    prompt: 'A system assigns keys to shards using <code>hash(key) % N</code>. What happens when a node is added, changing N to N+1?',
    options: ['Only a few keys move', 'Nearly all keys are remapped', 'No keys need to move', 'Only hot keys are remapped'],
    answer: 1,
    why: 'Changing N changes the remainder for most keys. Going from 4 to 5 shards, a key keeps its shard only when key mod 4 = key mod 5, which happens 1 time in 5, so about 80% of keys move. Consistent hashing reduces this to about 1/N.',
    wrong: { 0: '"Only a few keys move" is what consistent hashing achieves, not plain mod N.', 2: 'Keys whose remainder changes must move to their new shard.', 3: 'The formula does not know which keys are hot; the remainder changes for most keys.' },
    source: 'Portal: System Design Milestone Q25'
  },
  {
    id: 'sd-10-14', block: '10', topic: 'SQL vs NoSQL and choosing a database', skill: 'produce', type: 'mcq',
    prompt: 'A login service stores a one-time password (OTP) per phone number that must expire after 5 minutes, with millions of lookups a day by phone number. Best-fit store?',
    options: ['Graph database (Neo4j)', 'Key-value store with TTL (Redis)', 'Wide-column store (Cassandra)', 'Relational table with a nightly clean-up job'],
    answer: 1,
    why: 'Each lookup is by one exact key (the phone number), and the value must vanish after 5 minutes. A key-value store such as Redis does both natively with a TTL (time to live). This is one of the worksheet picks.',
    wrong: { 0: 'There are no relationships to walk; a graph adds nothing here.', 2: 'Wide-column stores suit huge append streams such as sensor readings, not short-lived single-key lookups.', 3: 'A nightly job leaves expired OTPs valid for hours; the 5-minute expiry would not hold.' },
    source: 'new (Guide HLD 6.1 worksheet picks)'
  },
  {
    id: 'sd-10-15', block: '10', topic: 'Indexing: faster reads, slower writes', skill: 'produce', type: 'input',
    prompt: 'An <code>orders</code> table has 5 indexes (on user_id, status, created_at, city and amount). How many writes does the database do for ONE <code>INSERT</code> of a new order? Type a number.',
    accept: ['6'],
    why: 'One write puts the row into the table, and each of the 5 indexes must also get the new entry in its sorted place: 1 + 5 = 6 writes. That tax on every write is why too many indexes hurt a write-heavy table.',
    source: 'new (Guide HLD 6.2; related: Demo Q13)'
  },
  {
    id: 'sd-10-16', block: '10', topic: 'Indexing: faster reads, slower writes', skill: 'produce', type: 'input',
    prompt: 'A B-tree lookup on a table of 1,000,000 rows takes about log₂ N comparisons. Roughly how many is that? Type a whole number.',
    accept: ['20'],
    why: 'log₂ 1,000,000 ≈ 19.93, so about 20 comparisons (2²⁰ = 1,048,576). A full table scan could read all 1,000,000 rows.',
    source: 'new (Guide HLD 6.2: "20 for a million rows")'
  },
  {
    id: 'sd-10-17', block: '10', topic: 'Replication, replication lag and read-your-writes', skill: 'explain', type: 'mcq',
    prompt: 'A flash sale floods the orders database with writes; CPU on the leader is at 100% while its 3 followers are nearly idle. The team proposes adding 3 more followers. Will this fix the write overload?',
    options: ['Yes, followers share the write load equally', 'No, every write still goes to the one leader; replication scales reads, not writes', 'Yes, if replication is switched to synchronous', 'No, because followers cannot serve reads during a sale'],
    answer: 1,
    why: 'In leader–follower replication only the leader accepts writes. More followers add read capacity (and even more copying work for the leader). A write-bound database needs sharding (after cheaper steps on the scaling ladder).',
    wrong: { 0: 'Followers never accept writes; they only copy the leader.', 2: 'Synchronous replication makes each write wait for a follower, so writes get slower, not faster.', 3: 'Followers serve reads at any time; the problem is that they cannot take writes.' },
    source: 'new (Guide HLD 6.3: "Replication scales reads, not writes"; related: Contest Placement Q10 option A)'
  },
  {
    id: 'sd-10-18', block: '10', topic: 'Sharding: range vs hash, hotspots, rebalancing', skill: 'produce', type: 'input',
    prompt: 'Order ids 102, 103, 104, 105, 106, 107, 108, 109 are placed with <code>shard = id mod 4</code>. A fifth shard is added, so the rule becomes <code>id mod 5</code>. How many of these 8 ids move to a different shard? Type a number.',
    accept: ['6'],
    why: 'Only 102 (2 → 2) and 103 (3 → 3) keep their shard; the other 6 get a new remainder. Over many ids a key stays only 1 time in 5, so about 80% move: the problem consistent hashing solves.',
    source: 'new (Guide HLD 6.4: "6 of 8 ids moved")'
  },
  {
    id: 'sd-10-19', block: '10', topic: 'Indexing: faster reads, slower writes', skill: 'explain', type: 'mcq',
    prompt: 'A table has a composite index on <code>(city, created_at)</code>. Which query gets NO help from it?',
    options: ['WHERE city = \'Pune\'', 'WHERE city = \'Pune\' AND created_at > \'2026-12-01\'', 'WHERE created_at > \'2026-12-01\'', 'WHERE city = \'Pune\' ORDER BY created_at'],
    answer: 2,
    why: 'The index is sorted by city first, then by date inside each city. A date-only filter skips the leftmost column, so matching rows are scattered under every city, like finding every "Neha" in a phone book sorted by surname.',
    wrong: { 0: 'City alone uses the leftmost column, so the index helps.', 1: 'City then a date range is the best case: one city block, dates already in order.', 3: 'Inside the Pune block the rows are already sorted by created_at, so the index serves both the filter and the sort.' },
    source: 'new (Guide HLD 6.2 composite index (city, date))'
  },
  {
    id: 'sd-10-20', block: '10', topic: 'SQL vs NoSQL and choosing a database', skill: 'explain', type: 'mcq',
    prompt: 'A payments table will grow to 50 million rows. A teammate says "it is big, so use a NoSQL store". What is the best reply?',
    options: ['Agree: SQL databases cannot hold more than a million rows', 'Disagree: payments need all-or-nothing transactions, so SQL, scaled with indexes, replicas and later sharding', 'Agree: NoSQL is always faster for every workload', 'Disagree: use a graph database because payments link two users'],
    answer: 1,
    why: 'Size alone never decides. Money needs ACID transactions (all-or-nothing, strong consistency), which is what SQL gives; 50 million rows is well within reach of SQL with indexes and read replicas. Payments → SQL is the worksheet pick.',
    wrong: { 0: 'SQL databases routinely hold tens of millions of rows and more.', 2: '"Always faster" is an elimination-rule word; NoSQL trades transactions and joins for scale.', 3: 'A payment touches two users, but the need is transactions, not multi-hop relationship walks.' },
    source: 'new (Guide HLD 6.1 "Use for" row and worksheet picks)'
  }
);
