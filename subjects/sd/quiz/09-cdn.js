window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-09-01', block: '09', topic: 'Edge cache purge and invalidation', skill: 'recognize', type: 'mcq',
    prompt: 'A video streaming platform serves users across multiple countries. It stores popular video segments on CDN edge servers. After a video is replaced with a newer version, some users continue receiving the old version even though the origin server has the updated file. Which action would most directly solve this issue?',
    options: ['Increase the origin server capacity', 'Invalidate the cached CDN content', 'Add more application servers', 'Enable database replication'],
    answer: 1,
    why: 'The origin is already correct. The stale copies sit on the edge servers and are served until their TTL (time to live) ends. Invalidating (purging) them makes the next request miss and fetch the new version.',
    wrong: { 0: 'The origin already has the new file; more capacity there does not remove the old copies at the edges.', 2: 'Application servers are not where the old video is stored; the edges keep serving it.', 3: 'The video comes from the origin and the CDN, not from a database replica, so replication changes nothing.' },
    source: 'Demo Q16'
  },
  {
    id: 'sd-09-02', block: '09', topic: 'What a CDN is and which content suits it', skill: 'recognize', type: 'mcq',
    prompt: 'A news website has its origin server located in Delhi. Users accessing the website from Chennai experience slow image loading. How can a <code>CDN</code> help?',
    options: ['By moving the origin database to Chennai', 'By serving images from a nearby CDN edge server', 'By increasing the size of the user\'s browser cache', 'By sending every image request to the origin server'],
    answer: 1,
    why: 'The delay is distance: every image travels between Delhi and Chennai. A CDN keeps copies on an edge server near Chennai, so most requests are answered nearby and never reach Delhi.',
    wrong: { 0: 'A CDN does not move the origin or its database, and moving it would make Delhi users far instead. Images are files, not database rows.', 2: 'A browser cache helps only repeat visits by the same person; the first load is still slow, and no CDN is involved.', 3: 'Sending every request to the origin is the slow situation already described.' },
    source: 'Portal: Caching and CDN Revision Q1'
  },
  {
    id: 'sd-09-03', block: '09', topic: 'Pull vs push CDN and geographic latency', skill: 'recognize', type: 'mcq',
    prompt: 'A website uses a <code>pull-based CDN</code>. A user requests an image that is not currently available at the nearest CDN edge server. What happens next?',
    options: ['The CDN retrieves the image from the origin server, caches it, and serves it.', 'The CDN receives the request and forwards it to the origin server for processing.', 'The CDN checks its cache and removes expired image files before responding.', 'The CDN redirects the user\'s request to the origin server for every image request.'],
    answer: 0,
    why: 'That is the pull recipe: on a miss the edge fetches from the origin, stores a copy with a TTL, and serves it. The next user in that region gets a hit.',
    wrong: { 1: 'Forwarding without keeping a copy is plain proxying: the next user would miss again.', 2: 'Removing expired files is housekeeping; it does not deliver the missing image.', 3: 'Redirecting every request to the origin defeats the CDN; a pull CDN goes to the origin only on a miss.' },
    source: 'Portal: Caching and CDN Revision Q4'
  },
  {
    id: 'sd-09-04', block: '09', topic: 'What a CDN is and which content suits it', skill: 'recognize', type: 'mcq',
    prompt: 'An online shop is choosing what to serve from its CDN. Which of these is the <b>worst</b> fit for a CDN?',
    options: ['Product photos', 'The site\'s JavaScript file', 'Each user\'s cart total', 'A public blog post about a sale'],
    answer: 2,
    why: 'A cart total is personal and changes whenever the user edits the cart, so one cached copy cannot serve anyone else and goes stale quickly. The other three are static content, the same for every visitor.',
    wrong: { 0: 'Product photos are the same for everyone and rarely change: ideal CDN content.', 1: 'The JavaScript file is identical for all visitors until the next release: ideal CDN content.', 3: 'A public post is the same for every reader and changes rarely, so it suits a CDN.' },
    source: 'new (pattern A.28)'
  },
  {
    id: 'sd-09-05', block: '09', topic: 'Pull vs push CDN and geographic latency', skill: 'explain', type: 'mcq',
    prompt: 'A studio will release a 2 GB update that millions of players are expected to download on launch night, in every region. Which CDN approach fits best?',
    options: ['A pull CDN, so each edge fetches the file on its first miss', 'A push CDN: upload the file to the edges before the launch', 'No CDN: serve everything from a bigger origin server', 'Rely on each player\'s browser cache'],
    answer: 1,
    why: 'Big and known in advance to be popular: push it to every edge before launch, so even the first request in each region is a hit and the origin is not hit by every edge at midnight.',
    wrong: { 0: 'Pull works, but every edge misses at launch together and fetches 2 GB from the origin at the worst moment.', 2: 'A bigger origin is still far from most players and still one place for millions of downloads.', 3: 'The browser cache is empty for a brand-new file, so it cannot help the first download.' },
    source: 'new (guide HLD 5 push CDN example)'
  },
  {
    id: 'sd-09-06', block: '09', topic: 'Pull vs push CDN and geographic latency', skill: 'produce', type: 'input',
    prompt: 'A page needs 10 photos, fetched one after another. From the far origin each round trip takes 300 ms; from a nearby CDN edge it takes 20 ms. How many milliseconds does the CDN save for the 10 photos? (number only)',
    accept: ['2800', '2,800', '2800 ms'],
    why: 'Far: 10 × 300 = 3,000 ms. Near: 10 × 20 = 200 ms. Saving: 3,000 − 200 = 2,800 ms, and the page is 15 times faster.',
    source: 'adapted from the guide HLD 5 worksheet maths'
  },
  {
    id: 'sd-09-07', block: '09', topic: 'Edge cache purge and invalidation', skill: 'explain', type: 'mcq',
    prompt: 'Why are versioned file names (for example <code>logo.v2.png</code> or <code>app.3f9a.js</code>) called the cleanest fix for stale CDN copies?',
    options: ['They make the CDN refresh every file every minute', 'The new version has a new URL, so every edge is guaranteed to miss and fetch it', 'They delete the old file from every browser', 'They make the origin push the file to every edge automatically'],
    answer: 1,
    why: 'Edges store copies by URL. A new name has never been cached anywhere, so the first request is a sure miss and fetches the new file. No purge call and no waiting for the TTL; the old copy simply stops being requested.',
    wrong: { 0: 'Nothing refreshes every minute; the TTL is unchanged. The fix works because the URL is new.', 2: 'Browsers are not cleared; they simply ask for a different URL.', 3: 'Versioning does not turn a pull CDN into a push CDN; the edge still fetches on the first miss.' },
    source: 'new (guide 5.1 fixes)'
  },
  {
    id: 'sd-09-08', block: '09', topic: 'What a CDN is and which content suits it', skill: 'recognize', type: 'mcq',
    prompt: 'Which of these is <b>not</b> a benefit of putting a CDN in front of a website?',
    options: ['Lower latency for users far from the origin', 'Fewer requests reaching the origin', 'Faster processing of orders and payments', 'Absorbing traffic spikes and DDoS attacks'],
    answer: 2,
    why: 'A CDN serves cached copies of static content. Orders and payments are writes with personal data; they always go to the origin, so a CDN does not speed them up.',
    wrong: { 0: 'Lower latency is the main benefit: the nearest edge answers.', 1: 'Offloading the origin is a benefit: most requests stop at the edges.', 3: 'A crowd or a DDoS (distributed denial-of-service) flood is spread over many edges: a real benefit.' },
    source: 'new (guide HLD 5 benefits)'
  },
  {
    id: 'sd-09-09', block: '09', topic: 'What a CDN is and which content suits it', skill: 'explain', type: 'mcq',
    prompt: 'A site\'s origin server crashes for 20 minutes. Users can still load the home page images and the logo. Which CDN benefit does this show?',
    options: ['Lower latency', 'Higher availability: edges serve their cached copies while the origin is down', 'Strong consistency of every copy', 'Faster writes'],
    answer: 1,
    why: 'Edges still hold copies whose TTL has not ended, so they keep answering. That is higher availability, one of the four CDN benefits.',
    wrong: { 0: 'Latency is about speed; the story is about staying up while the origin is down.', 2: 'Edge copies can be stale; a CDN does not promise every copy is the latest.', 3: 'A CDN does not handle writes; they go to the origin, which is down here.' },
    source: 'new (guide HLD 5 benefits)'
  },
  {
    id: 'sd-09-10', block: '09', topic: 'Pull vs push CDN and geographic latency', skill: 'explain', type: 'mcq',
    prompt: 'With a pull CDN, users in Mumbai say the first load of a new image is slow but later loads are fast. Why?',
    options: ['The Mumbai edge had no copy, so the first request fetched it from the far origin; later requests were hits', 'The browser was compressing the image', 'The origin was replicating its database', 'The edge purges every file after one request'],
    answer: 0,
    why: 'In a pull CDN the first user in a region causes a miss: the edge fetches from the origin (a long round trip), caches the file and serves it. Everyone after gets a hit from the nearby edge.',
    wrong: { 1: 'Compression is unrelated to the first-load pattern; the extra time is the trip to the origin.', 2: 'Images come from the origin\'s files, and replication does not explain first-slow, then-fast.', 3: 'If the edge purged after every request, every load would be slow, not only the first.' },
    source: 'new (guide HLD 5: first user in a region is slow)'
  },
  {
    id: 'sd-09-11', block: '09', topic: 'Edge cache purge and invalidation', skill: 'explain', type: 'mcq',
    prompt: 'A team sets a TTL of 5 minutes instead of 1 day for its CSS file so updates show up faster. What is the cost?',
    options: ['None at all', 'Edges re-fetch from the origin far more often, so origin load and first-request latency go up', 'The file can no longer be cached', 'Users in far regions can no longer reach the site'],
    answer: 1,
    why: 'A shorter TTL makes old copies die sooner, but each edge must fetch the file again every 5 minutes: more misses, more origin traffic. It is a trade-off, which is why purge or versioned names are preferred.',
    wrong: { 0: 'Every TTL choice is a trade-off between freshness and origin load.', 2: 'It is still cached, just for 5 minutes at a time.', 3: 'Reachability does not change; only how often edges refresh.' },
    source: 'new (guide 5.1: shorter TTL)'
  },
  {
    id: 'sd-09-12', block: '09', topic: 'What a CDN is and which content suits it', skill: 'recognize', type: 'mcq',
    prompt: 'In CDN language, what is a <b>PoP</b>?',
    options: ['A point of presence: a CDN site in a city where edge servers answer nearby users', 'A push-or-pull setting on the origin', 'A popup shown when a file is stale', 'The origin server\'s primary database'],
    answer: 0,
    why: 'PoP = point of presence. CDNs place edge servers at many PoPs around the world; "edge" and "PoP" name the same idea, the place near you that answers.',
    wrong: { 1: 'Push and pull describe how content reaches the edges, not what a PoP is.', 2: 'Not a user-interface term; PoP is a location in the CDN.', 3: 'The origin holds the master copy; a PoP is out at the edge, near users.' },
    source: 'new (guide HLD 5 definition)'
  },
  {
    id: 'sd-09-13', block: '09', topic: 'Edge cache purge and invalidation', skill: 'produce', type: 'mcq',
    prompt: 'Right after a team purges <code>/video/42</code> on its CDN, the first viewer in London asks for it. What does the London edge do?',
    options: ['Serves the old copy it still has', 'Misses, fetches the new version from the origin, caches it and serves it', 'Returns an error until the TTL ends', 'Forwards every later request to the origin as well'],
    answer: 1,
    why: 'A purge deletes the edge copy. The next request is therefore a miss, and the edge follows the normal pull recipe with the fresh file from the origin; later London viewers get hits again.',
    wrong: { 0: 'The purge removed the old copy; there is nothing old left to serve.', 2: 'A purge does not block the file; the edge simply fetches it again.', 3: 'Only the first request misses; after caching the new copy the edge serves hits again.' },
    source: 'new (guide 5.1 purge)'
  },
  {
    id: 'sd-09-14', block: '09', topic: 'What a CDN is and which content suits it', skill: 'explain', type: 'mcq',
    prompt: 'Demo written Q3 asks: "What is a CDN? Which kinds of content benefit most from it?" Which outline earns full marks?',
    options: ['"A CDN is a big database that stores all user data close to users."', '"A CDN is a faster origin server. Everything benefits."', '"Edge servers near users cache copies; the nearest edge answers (latency, offload, spikes/DDoS, availability). Best: static, same-for-all content such as images, video, JS, CSS. Not: personal or changing data; purge on change."', '"A CDN is a load balancer that sends requests to the least busy server."'],
    answer: 2,
    why: 'It follows the four steps: definition, how it works with the benefits, which content suits it with examples, and the limit. Each claim has its reason, which the AI-evaluated marking looks for.',
    wrong: { 0: 'A CDN holds copies of static content, not all user data; personal data is exactly what does not suit it.', 1: 'A CDN is many edge servers in front of the origin, and personal or changing data does not benefit.', 3: 'That describes a load balancer (block 07), not a CDN.' },
    source: 'adapted from Demo written Q3'
  }
);
