window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-08-01', block: '08', topic: 'Cache-aside (lazy loading)', skill: 'recognize', type: 'mcq',
    prompt: 'An application requests a user\'s profile information, but the requested information is not available in the <code>cache</code>.<br><br>What is this situation called?',
    options: ['Cache eviction', 'Cache invalidation', 'Cache hit', 'Cache miss'],
    answer: 3,
    why: 'Not finding the key in the cache is a cache miss. In cache-aside the app then reads the database, stores the value in the cache with a TTL, and returns it, so the next request is a hit.',
    wrong: { 0: 'Eviction is removing an item because a full cache needs space; nothing was removed here.', 1: 'Invalidation is deliberately deleting or updating a cached copy because the source changed.', 2: 'A hit means the data was found in the cache, the opposite of this situation.' },
    source: 'Portal: Caching and CDN revision Q2'
  },
  {
    id: 'sd-08-02', block: '08', topic: 'Eviction policies: LRU, LFU, FIFO', skill: 'produce', type: 'mcq',
    prompt: 'An <code>LRU</code> cache holds 3 items. Requests arrive in this order: Chai, Samosa, Maggi, Chai, Poha. Which item is evicted when Poha arrives?',
    options: ['Chai', 'Samosa', 'Maggi', 'Nothing is evicted'],
    answer: 1,
    why: 'Oldest-used to newest-used after three requests: Chai, Samosa, Maggi. The second Chai is a hit and moves Chai to the newest end: Samosa, Maggi, Chai. Poha needs space, so the least recently used item, Samosa, is evicted.',
    wrong: { 0: 'Chai came in first, but the second Chai request made it the most recently used. Evicting Chai is the FIFO answer.', 2: 'Maggi was used after Samosa, so Samosa has gone longer without use.', 3: 'Three items fill a 3-item cache and Poha is a fourth item, so something must leave.' },
    source: 'Portal: Contest Placement Q8'
  },
  {
    id: 'sd-08-03', block: '08', topic: 'Cache stampede', skill: 'explain', type: 'mcq',
    prompt: 'A popular menu key has a <code>60-second TTL</code>. At peak, database CPU spikes for a few seconds every minute.<br><br>Which change targets the cause most directly?',
    options: ['Let one request rebuild the key while others wait', 'Double the number of app servers behind the load balancer tier', 'Switch eviction to FIFO', 'Shorten the TTL to 10 s'],
    answer: 0,
    why: 'A spike every 60 s with a 60 s TTL is a cache stampede: the hot key expires and many requests miss together and all query the database. A lock (single-flight) lets one request rebuild the key, so the database does the work once per expiry.',
    wrong: { 1: 'More app servers send even more simultaneous misses to the same database.', 2: 'Eviction policy decides which item leaves a full cache; the menu expires on its TTL, it is not evicted.', 3: 'A 10 s TTL makes the stampede happen every 10 s instead of every 60 s.' },
    source: 'Portal: Contest Placement Q9'
  },
  {
    id: 'sd-08-04', block: '08', topic: 'Cache stampede', skill: 'recognize', type: 'mcq',
    prompt: 'An application stores frequently accessed product information in a cache.<br><br>When a popular <code>cache entry</code> expires, thousands of requests arrive simultaneously. All these requests try to fetch the same data from the database.<br><br>Which technique can help prevent this problem?',
    options: ['Increasing the number of database tables to distribute the data across them.', 'Disabling cache expiration', 'Increasing the size of every cache entry', 'Using request coalescing or a lock so that only one request fetches the data'],
    answer: 3,
    why: 'This is a cache stampede (thundering herd). Request coalescing or a lock lets one request fetch from the database and refill the cache while the others wait for that one result.',
    wrong: { 0: 'More tables do not reduce the number of identical queries arriving at the same moment.', 1: 'Never expiring everything leaves data stale for ever; the guide allows "never expire" only for truly hot keys that are refreshed on write.', 2: 'Entry size has nothing to do with how many requests miss at once.' },
    source: 'Portal: Caching and CDN revision Q5'
  },
  {
    id: 'sd-08-05', block: '08', topic: 'Eviction policies: LRU, LFU, FIFO', skill: 'recognize', type: 'mcq',
    prompt: 'A cache has limited storage capacity and uses the <code>LFU (Least Frequently Used)</code> eviction policy.<br><br>Which item will be removed when space is required?',
    options: ['The item that was inserted most recently', 'The item that was accessed most recently', 'The item that has been accessed fewest times', 'The item that occupies the most memory in size'],
    answer: 2,
    why: 'LFU keeps a use count per item and evicts the one with the smallest count (on a tie, the one inserted first).',
    wrong: { 0: 'No standard policy evicts the newest insert; FIFO keeps it longest.', 1: 'The most recently accessed item is what LRU protects.', 3: 'LFU counts uses, not bytes.' },
    source: 'Portal: Caching and CDN revision Q3'
  },
  {
    id: 'sd-08-06', block: '08', topic: 'TTL and stale data', skill: 'recognize', type: 'mcq',
    prompt: 'A user requests the latest profile information but receives an older version from <code>cache</code>.<br><br>The data is best described as:',
    options: ['Cache Miss', 'Cache Eviction', 'Stale Data', 'Data Sharding'],
    answer: 2,
    why: 'A cached value older than the latest value in the database is stale data. Fix: delete (or update) the key when writing the database, and keep a TTL as a safety net.',
    wrong: { 0: 'A miss returns nothing from the cache; here the cache did return a value.', 1: 'An evicted item is gone from the cache and could not be returned.', 3: 'Sharding splits a database across machines; it does not describe an old copy.' },
    source: 'Portal: System Design milestone Q20'
  },
  {
    id: 'sd-08-07', block: '08', topic: 'Eviction policies: LRU, LFU, FIFO', skill: 'recognize', type: 'mcq',
    prompt: 'A cache uses the <code>Least Recently Used (LRU)</code> eviction strategy.<br><br>When the cache becomes full, it removes:',
    options: ['The least recently used item', 'The oldest inserted item in the cache', 'A randomly selected item in the cache', 'The largest cached item in the cache'],
    answer: 0,
    why: 'LRU removes the item that has not been accessed for the longest time. Every access, insert or hit, makes an item the most recent.',
    wrong: { 1: 'Oldest inserted is FIFO: it ignores hits and can throw out the most popular item.', 2: 'Random eviction is a separate, simple policy.', 3: 'Size-based eviction is a different policy; LRU looks only at the time of last use.' },
    source: 'Portal: System Design milestone Q23'
  },
  {
    id: 'sd-08-08', block: '08', topic: 'Eviction policies: LRU, LFU, FIFO', skill: 'produce', type: 'input',
    prompt: 'An LRU cache has room for 3 items. Requests: Sports, Tech, Sports, World, Business, Sports, Tech, World. How many requests are hits? Type a number.',
    accept: ['2'],
    why: 'Row oldest-used → newest-used: S; S T; hit → T S; T S W; B evicts T → S W B; hit → W B S; T evicts W → B S T; W evicts B → S T W. Hits: the 3rd and 6th requests, so 2.',
    source: 'adapted from guide HLD 4.5 simulation'
  },
  {
    id: 'sd-08-09', block: '08', topic: 'Eviction policies: LRU, LFU, FIFO', skill: 'produce', type: 'input',
    prompt: 'A FIFO cache has room for 3 items. Requests: Sports, Tech, Sports, World, Business, Sports, Tech, World. How many requests are hits? Type a number.',
    accept: ['1'],
    why: 'FIFO keeps arrival order and hits change nothing. S T; hit (3rd); S T W; B evicts S (first in) → T W B; S evicts T; T evicts W; W evicts B. Only 1 hit, and FIFO threw out Sports, the most popular item.',
    source: 'adapted from guide HLD 4.5 simulation'
  },
  {
    id: 'sd-08-10', block: '08', topic: 'Eviction policies: LRU, LFU, FIFO', skill: 'produce', type: 'mcq',
    prompt: 'A cache has room for 2 items. Requests: A, A, B, C. Which item is evicted when C arrives under <b>LFU</b> (tie → the one inserted first)?',
    options: ['A', 'B', 'C', 'Nothing'],
    answer: 1,
    why: 'Use counts before C: A = 2, B = 1. LFU evicts the fewest uses, so B leaves. (LRU would evict A, because B was used more recently.)',
    wrong: { 0: 'A has 2 uses, the most. Evicting A is the LRU answer, since A was last used before B.', 2: 'C is the new item being inserted, not a candidate for eviction.', 3: 'Two items fill a 2-item cache, so one must leave for C.' },
    source: 'new'
  },
  {
    id: 'sd-08-11', block: '08', topic: 'Cache-aside (lazy loading)', skill: 'produce', type: 'input',
    prompt: 'A service receives 10,000 requests per second and its cache has a 95% hit ratio. How many requests per second reach the database? Type a number.',
    accept: ['500'],
    why: 'Only misses reach the database: 10,000 × (1 − 0.95) = 10,000 × 0.05 = 500 req/s. (At 90% it would be 1,000; at 99%, 100.)',
    source: 'new (pattern of guide HLD 4 intro)'
  },
  {
    id: 'sd-08-12', block: '08', topic: 'Cache-aside (lazy loading)', skill: 'explain', type: 'mcq',
    prompt: 'In the cache-aside (lazy loading) pattern, what does the application do when it <b>updates</b> a product\'s price?',
    options: ['Writes the new price into the cache only, and the cache updates the database later', 'Updates the database, then deletes the product\'s key from the cache', 'Writes the new price into the cache and the database at the same time, and only then returns success', 'Does nothing to the cache; the old price stays until the server restarts'],
    answer: 1,
    why: 'Cache-aside writes go to the database, and the app deletes (invalidates) the cache key. The next read misses, loads the fresh price from the database and refills the cache.',
    wrong: { 0: 'That is write-back: fast, but a cache crash before the flush loses the change.', 2: 'That is write-through: both stores updated synchronously.', 3: 'Leaving the key would serve stale data until the TTL ends, not until a restart.' },
    source: 'adapted from Demo contest Section 3 Q4'
  },
  {
    id: 'sd-08-13', block: '08', topic: 'Cache-aside (lazy loading)', skill: 'explain', type: 'mcq',
    prompt: 'In cache-aside, which sequence happens on a cache <b>miss</b>?',
    options: ['The cache reads the database itself and returns the value to the app', 'The app reads the database, stores the value in the cache with a TTL, and returns it', 'The app returns an error and retries later', 'The app writes the value to the database, then reads it back'],
    answer: 1,
    why: 'On a miss the application does the work: (1) read the database, (2) store the result in the cache with a TTL, (3) return it. The next request for that key is a hit.',
    wrong: { 0: 'The cache loading from the database by itself is read-through, not cache-aside.', 2: 'A miss is normal, not an error: the data is simply fetched from the database.', 3: 'Nothing is written to the database on a read.' },
    source: 'adapted from Demo contest Section 3 Q4'
  },
  {
    id: 'sd-08-14', block: '08', topic: 'Write-through vs write-back', skill: 'explain', type: 'mcq',
    prompt: 'A view counter is cached at 500. Then 20 more views arrive and the cache node crashes before its next flush. Which strategy loses those 20 views?',
    options: ['Write-through', 'Write-back (write-behind)', 'Cache-aside with delete on write', 'Write-around'],
    answer: 1,
    why: 'Write-back writes only to the cache and flushes to the database later. Just before the flush: cache 520, database 500. A crash now loses the 20 views. Write-through and cache-aside have already written 520 to the database.',
    wrong: { 0: 'Write-through writes the cache and the database synchronously, so the database already has 520: slower, but nothing is lost.', 2: 'Cache-aside updates the database (520) and deletes the key; nothing exists only in the cache.', 3: 'Write-around writes the database directly, so the database has 520.' },
    source: 'adapted from guide HLD 4.1 worksheet trace and Demo contest Section 3 Q6'
  },
  {
    id: 'sd-08-15', block: '08', topic: 'Write-through vs write-back', skill: 'recognize', type: 'mcq',
    prompt: 'Which data suits write-back caching best?',
    options: ['Customer orders', 'Bank transfers', 'Video view counts and likes', 'Paid subscriptions'],
    answer: 2,
    why: 'Write-back is very fast and absorbs write bursts, but may lose the last few updates if the cache crashes before the flush. That is acceptable only for data like view counts, likes and votes.',
    wrong: { 0: 'Losing an order is not acceptable: use write-through.', 1: 'Money must never be lost: write-through to the database.', 3: 'A lost subscription payment is a real loss: use write-through.' },
    source: 'new (pr_written write-through vs write-back)'
  },
  {
    id: 'sd-08-16', block: '08', topic: 'TTL and stale data', skill: 'produce', type: 'mcq',
    prompt: 'A key is stored at 10:00:00 with a TTL of 60 seconds. It gets hits at 10:00:20 and 10:00:50. A request arrives at exactly 10:01:00. What happens?',
    options: ['Hit: the 10:00:50 hit extended the expiry to 10:01:50', 'Hit: it expires one second later, at 10:01:01', 'Miss: the key expired at 10:01:00, so the app reads the database', 'Miss: TTL counts from the last hit, which was 10:00:50'],
    answer: 2,
    why: 'Expiry = stored time + TTL = 10:01:00. At exactly t + TTL the key is already expired, and hits never extend the expiry. So the request misses and reloads from the database.',
    wrong: { 0: 'Hits do not extend the TTL; the expiry was fixed when the key was stored.', 1: 'At t + 60 the key is already expired, not one second away from expiring.', 3: 'TTL counts from when the value was stored, not from the last hit.' },
    source: 'new (guide HLD 4.2)'
  },
  {
    id: 'sd-08-17', block: '08', topic: 'TTL and stale data', skill: 'explain', type: 'mcq',
    prompt: 'A news headline is cached with a 1-hour TTL at 9:00. At 9:01 an editor fixes a typo in the database. Readers keep seeing the typo. Which change fixes this most directly without overloading the database?',
    options: ['Set every TTL to 1 second', 'Delete (invalidate) the headline\'s cache key when the database is updated, keeping the TTL as a safety net', 'Add more app servers', 'Switch the eviction policy to LFU'],
    answer: 1,
    why: 'The cause is that the write did not touch the cache, so the copy is stale until 10:00. Deleting the key on write makes the next read load the fixed headline; the TTL stays as a safety net.',
    wrong: { 0: 'A 1-second TTL makes almost every request miss and floods the database.', 2: 'More app servers still read the same stale cached copy.', 3: 'Eviction policy decides what leaves a full cache; it does not refresh changed data.' },
    source: 'new (guide HLD 4.2)'
  },
  {
    id: 'sd-08-18', block: '08', topic: 'Cache invalidation', skill: 'explain', type: 'mcq',
    prompt: 'Two admins update the same price at almost the same time (₹100, then ₹120). The database ends at ₹120. Why is deleting the cache key on write safer than writing the new value into the cache?',
    options: ['Deleting is faster than writing', 'If the two cache updates arrive out of order, the cache can end at ₹100 while the database says ₹120; a delete just forces the next read to load ₹120', 'Deleting keeps the old value for the TTL', 'Updating the cache never works with Redis'],
    answer: 1,
    why: 'Concurrent updates can reach the cache in the wrong order and leave the older value there. A delete has no value to get wrong: the next read misses and loads the current database value.',
    wrong: { 0: 'Speed is not the point; correctness under concurrent writes is.', 2: 'Deleting removes the old value at once; it does not keep it.', 3: 'Redis can store updates fine; the problem is ordering, not the tool.' },
    source: 'new (guide HLD 4.3)'
  },
  {
    id: 'sd-08-19', block: '08', topic: 'TTL and stale data', skill: 'recognize', type: 'mcq',
    prompt: 'A company updates the DNS record for <code>portal.example.org</code> to point to a new server. A user continues reaching the previous server because a DNS resolver still has an unexpired cached record. What is the most appropriate explanation?',
    options: ['HTTP responses automatically override DNS records.', 'The browser must use POST to refresh the domain.', 'IP addresses cannot change after a domain is registered.', 'The cached DNS answer remains usable until it expires or is refreshed.'],
    answer: 3,
    why: 'DNS answers are cached with a TTL. Until the TTL ends (or the record is refreshed) the resolver keeps returning the old address: the same stale-until-expiry behaviour as an application cache.',
    wrong: { 0: 'HTTP does not rewrite DNS records.', 1: 'POST is an HTTP method for sending data; it does not refresh DNS.', 2: 'The company just changed the address; the user sees the old one only because of the cached record.' },
    source: 'Portal: Post-class quiz, HLD introduction Q4'
  }
);
