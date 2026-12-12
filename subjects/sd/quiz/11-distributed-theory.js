window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-11-01', block: '11', topic: 'CAP theorem', skill: 'recognize', type: 'mcq',
    prompt: 'During a <b>network partition</b>, the wallet service refuses transactions rather than risk a wrong balance. Which choice is it making?',
    options: ['CP', 'AP', 'CA', 'BASE'],
    answer: 0,
    why: 'Refusing requests to keep every copy correct means keeping Consistency and giving up Availability during the Partition: CP. Money is the classic CP case.',
    wrong: { 1: 'AP would keep accepting transactions on both sides and risk a wrong balance, the opposite of what the wallet does.', 2: 'CA is not a real option during a partition: partition tolerance is not optional, so the choice is CP or AP.', 3: 'BASE is an availability-first database style (answer now, converge later), not a refusal to answer.' },
    source: 'Portal: Contest Placement Q7'
  },
  {
    id: 'sd-11-02', block: '11', topic: 'CAP theorem', skill: 'recognize', type: 'mcq',
    prompt: 'You add a firewall rule that blocks all traffic between two running database nodes, leaving both powered on and serving their own clients. Each node now reports the other as unreachable, yet both keep accepting writes.<br>The configuration is behaving as:',
    options: ['AP', 'CP', 'CA', 'A design that has lost partition tolerance and can no longer function at all'],
    answer: 0,
    why: 'The firewall creates a partition. Both nodes keep answering instead of refusing, accepting that their copies will diverge: the availability-first side of the CAP trade, AP.',
    wrong: { 1: 'CP would make at least one side refuse writes so the copies cannot disagree; here both sides accept.', 2: 'CA is impossible during a partition, and this is a partition.', 3: 'Both sides are clearly still working: the system tolerates the partition by choosing availability.' },
    source: 'Portal: SDSE Quiz Contest Q9'
  },
  {
    id: 'sd-11-03', block: '11', topic: 'CAP theorem', skill: 'recognize', type: 'mcq',
    prompt: 'During a network partition, a distributed system must choose between which two properties?',
    options: ['Consistency and Availability', 'Consistency and Partition Tolerance', 'Availability and Partition Tolerance', 'Latency and Throughput'],
    answer: 0,
    why: 'Partition tolerance is required during a partition (it is the situation you are in), so the real choice is between Consistency (refuse or wait) and Availability (answer, maybe stale).',
    wrong: { 1: 'P is not something you can give up during a partition; this pair skips the real trade-off between C and A.', 2: 'Same problem: P is not on the table, the choice is C or A.', 3: 'Latency and throughput are performance measures (block 05), not the CAP properties.' },
    source: 'Portal: System Design Milestone Q11'
  },
  {
    id: 'sd-11-04', block: '11', topic: 'CAP theorem', skill: 'explain', type: 'mcq',
    prompt: 'A college attendance app runs on exactly one server with one database. Which <code>CAP</code> trade-off does its design force it to make?',
    options: ['It must be AP', 'It must be CP', 'None, because there is no partition to tolerate', 'It must be CA, the only combination that a single machine is able to offer under the theorem'],
    answer: 2,
    why: 'CAP describes what a distributed store must give up when its copies are split by a partition. With one server and one database there is no second copy and no network between replicas, so no partition can happen and nothing is forced.',
    wrong: { 0: 'AP is a choice made during a partition; a single machine never faces one.', 1: 'CP is also a partition-time choice; there is nothing to refuse for here.', 3: 'Some texts call a single machine "CA", but the question asks what trade-off is forced: none is, because there is no partition.' },
    source: 'Portal: DB Sharding and Distributed Revision Q1'
  },
  {
    id: 'sd-11-05', block: '11', topic: 'CAP theorem', skill: 'produce', type: 'mcq',
    prompt: 'A <code>metro-card system</code> keeps 5 replicas of each balance and changes a balance only when a majority of replicas agree. A partition splits the replicas into a group of 3 and a group of 2.<br>What happens?',
    options: ['The group of 3 keeps accepting changes and the group of 2 refuses them', 'The group of 2 is promoted because it has fewer machines to coordinate', 'Both groups keep accepting changes and merge their results after the partition heals', 'Both groups refuse all changes until the partition heals and all five replicas can reach each other again'],
    answer: 0,
    why: 'A majority of 5 is ⌊5/2⌋ + 1 = 3. The group of 3 can still gather 3 agreeing replicas, so it keeps working; the group of 2 cannot, so it refuses. Only one side can hold a majority, so balances never conflict.',
    wrong: { 1: 'Size 2 is not a majority of 5, so that group must refuse; fewer machines is no advantage.', 2: 'Both sides accepting is AP behaviour, which the majority rule exists to prevent.', 3: 'The group of 3 still has a majority, so the system stays partly available.' },
    source: 'Portal: DB Sharding and Distributed Revision Q2'
  },
  {
    id: 'sd-11-06', block: '11', topic: 'CAP theorem', skill: 'explain', type: 'mcq',
    prompt: 'During a network partition, which feature of a social app should most clearly choose <b>availability</b> over consistency?',
    options: ['Password change and account ban', 'Wallet balance used for in-app payments', 'The like count shown under each post', 'Deleting a sensitive post'],
    answer: 2,
    why: 'A like count that is off by a few for some seconds harms nobody, and the app must stay up, so it is AP. Credentials, money and deleted content must not show a wrong or old state, so they lean CP.',
    wrong: { 0: 'A ban or new password must apply everywhere at once: CP for credentials.', 1: 'Money: a wrong balance or double spend is unacceptable, so CP.', 3: 'A deleted, maybe sensitive, post must stop showing: the guide says lean CP.' },
    source: 'new (Guide 7.1 table)'
  },
  {
    id: 'sd-11-07', block: '11', topic: 'Strong vs eventual consistency', skill: 'recognize', type: 'mcq',
    prompt: 'A system chooses <code>Availability</code> over <code>Consistency</code> during a network failure.<br>Which behavior is expected?',
    options: ['The system stops responding', 'Requests may return stale data', 'Data remains fully synchronized', 'Transactions stop completely'],
    answer: 1,
    why: 'Choosing availability means every node keeps answering from its own copy, even if that copy missed recent writes. Responses can be stale for a while; the copies converge later (eventual consistency).',
    wrong: { 0: 'Stopping is the consistency-first (CP) behaviour on the cut-off side.', 2: 'Staying fully synchronized during a failure needs coordination, which is the consistency choice.', 3: 'Refusing transactions is again CP; AP keeps accepting them.' },
    source: 'Portal: System Design Milestone Q22'
  },
  {
    id: 'sd-11-08', block: '11', topic: 'Strong vs eventual consistency', skill: 'explain', type: 'mcq',
    prompt: 'A leader tells the user "saved" only after both followers have copied the write. Compared with replying first and copying later, this gives:',
    options: ['Strong consistency, with slower writes', 'Eventual consistency, with faster writes', 'Strong consistency, with faster writes', 'No consistency guarantee at all'],
    answer: 0,
    why: 'Waiting for every copy before confirming means any reader, on any copy, sees the write once it completes: strong consistency. The price is that every write waits for the slowest copy, and fails or stalls if one is unreachable.',
    wrong: { 1: 'Eventual consistency is the other design: reply at once and copy later, so readers on followers may briefly see old data.', 2: 'Waiting for copies can only make writes slower, never faster.', 3: 'This is the strongest of the two designs, not the absence of a guarantee.' },
    source: 'new (Guide 7.2)'
  },
  {
    id: 'sd-11-09', block: '11', topic: 'ACID vs BASE', skill: 'recognize', type: 'mcq',
    prompt: 'BASE, the relaxed cousin of ACID, deliberately favours:',
    options: ['Strict, immediate consistency on every single read', 'Locking all rows until each write fully finishes', 'Availability now, with replicas converging later', 'Blocking any request that might return slightly stale data'],
    answer: 2,
    why: 'BASE = Basically Available, Soft state, Eventually consistent: keep answering requests and let the copies catch up over time, trading strict consistency for availability and scale.',
    wrong: { 0: 'Strict, immediate consistency is exactly what BASE gives up.', 1: 'Row locking until writes finish is ACID-style strictness.', 3: 'Blocking possibly stale reads is the consistency-first choice; BASE accepts stale reads.' },
    source: 'Demo Q14'
  },
  {
    id: 'sd-11-10', block: '11', topic: 'ACID vs BASE', skill: 'recognize', type: 'mcq',
    prompt: 'Which <code>ACID</code> property ensures that a transaction is either fully completed or completely rolled back?',
    options: ['Consistency', 'Isolation', 'Atomicity', 'Durability'],
    answer: 2,
    why: 'Atomicity = all or nothing. A transfer that debits ₹200 from Asha and then crashes before crediting Ravi is rolled back, so the total stays ₹600.',
    wrong: { 0: 'Consistency means the rules (like no negative balance) hold; it does not itself undo half-done work.', 1: 'Isolation stops concurrent transactions from seeing each other\'s half-done work; it is about overlap, not rollback.', 3: 'Durability means committed data survives a crash; it says nothing about unfinished transactions.' },
    source: 'Portal: System Design Milestone Q13'
  },
  {
    id: 'sd-11-11', block: '11', topic: 'ACID vs BASE', skill: 'explain', type: 'mcq',
    prompt: 'A student writes: "ACID and CAP both promise consistency, so an ACID database is automatically CP." What is wrong?',
    options: ['Nothing; the two Cs mean the same thing', 'ACID\'s C means rules and constraints always hold; CAP\'s C means every read gets the latest write across copies', 'ACID has no C; it stands for Atomicity, Concurrency, Isolation, Durability', 'CAP\'s C means the data is encrypted'],
    answer: 1,
    why: 'Same letter, different meaning. ACID consistency: a transaction never breaks the rules (balance never below 0). CAP consistency: every read on any copy sees the latest write. A single database can have perfect ACID and have nothing to do with CAP.',
    wrong: { 0: 'The guide notes explicitly that the C in ACID is not the C in CAP.', 2: 'ACID is Atomicity, Consistency, Isolation, Durability.', 3: 'CAP consistency is about reading the latest value, not encryption.' },
    source: 'new (Guide 7.3 note)'
  },
  {
    id: 'sd-11-12', block: '11', topic: 'Network partitions, double-booking and overselling', skill: 'produce', type: 'mcq',
    prompt: 'A distributed inventory system stores stock information across three replicas: A, B and C. Initially all replicas have 1 item available. A network partition separates C from A and B. During the partition:<br>- A and B successfully process a purchase, reducing their stock to 0.<br>- C receives another purchase request and still has the old stock value of 1.<br>- The system must never confirm more purchases than the actual available stock.<br>Which design decision correctly handles this situation while prioritizing consistency?',
    options: ['Allow C to process its purchase independently.', 'Queue C\'s purchase until connectivity returns.', 'Accept the purchase and reconcile stock later.', 'Replicate C\'s purchase asynchronously to A and B.'],
    answer: 1,
    why: 'C\'s stock value may be stale, so it must not confirm. Deferring the purchase keeps consistency and gives up availability on C for a while (CP). When the link heals, C sees stock 0 and declines.',
    wrong: { 0: 'C would confirm with stale stock: two confirmations for one item, an oversell.', 2: 'Reconciling later still confirms now, so a buyer is promised an item that does not exist.', 3: 'Asynchronous replication happens after the confirmation, so the oversell has already happened.' },
    source: 'Demo Q19'
  },
  {
    id: 'sd-11-13', block: '11', topic: 'Network partitions, double-booking and overselling', skill: 'explain', type: 'mcq',
    prompt: 'Two users tap "book" for seat 14C at the same moment. The database runs:<pre>UPDATE seats SET owner = :user\nWHERE seat = \'14C\' AND owner IS NULL;</pre>What happens?',
    options: ['Both updates succeed and the seat has two owners', 'The first update changes 1 row; the second finds owner already set, changes 0 rows, and that user is told the seat is taken', 'Both updates fail because of the race', 'The second user overwrites the first owner'],
    answer: 1,
    why: 'This is a conditional update: the write happens only if the seat is still free. Inside one database the two updates run one after the other, so only the first changes the row. The second sees 0 rows changed and reports "taken": no double-booking.',
    wrong: { 0: 'The WHERE owner IS NULL condition stops the second write, so the seat cannot get two owners.', 2: 'The first update finds the seat free and succeeds; only the second changes nothing.', 3: 'An overwrite would need a plain UPDATE without the owner IS NULL condition.' },
    source: 'new (Guide 7.4 conditional update)'
  },
  {
    id: 'sd-11-14', block: '11', topic: 'Consistent hashing and virtual nodes', skill: 'recognize', type: 'mcq',
    prompt: 'A system assigns keys to shards using <code>hash(key) % N</code>.<br>What happens when a node is added, changing N to N+1?',
    options: ['Only a few keys move', 'Nearly all keys are remapped', 'No keys need to move', 'Only hot keys are remapped'],
    answer: 1,
    why: 'The remainder by N+1 differs from the remainder by N for most numbers. Going from 4 to 5 servers, a key stays only if hash % 20 is 0–3, so about 80% of keys move. Consistent hashing reduces this.',
    wrong: { 0: 'Moving only a few keys is what consistent hashing achieves, not % N.', 2: 'Changing N changes the formula\'s answer, so keys must move.', 3: 'The formula does not know which keys are hot; it remaps by remainder.' },
    source: 'Portal: System Design Milestone Q25'
  },
  {
    id: 'sd-11-15', block: '11', topic: 'Consistent hashing and virtual nodes', skill: 'produce', type: 'input',
    prompt: 'Keys hash to 22, 23, 24, 25, 26, 27, 28 and 29. They are placed by <code>hash % 4</code>. A fifth server is added and placement becomes <code>hash % 5</code>. How many of the 8 keys move to a different server?',
    accept: ['6'],
    why: '% 4 gives 2, 3, 0, 1, 2, 3, 0, 1 and % 5 gives 2, 3, 4, 0, 1, 2, 3, 4. Only 22 and 23 keep their server, so 6 of 8 keys move.',
    source: 'new (Guide 7.5, mod 4 → mod 5)'
  },
  {
    id: 'sd-11-16', block: '11', topic: 'Consistent hashing and virtual nodes', skill: 'recognize', type: 'mcq',
    prompt: 'A distributed cache has four servers: A, B, C and D. Each key is assigned to the first server clockwise from its hash position. Server C is removed, and no replication is used. Assume the hash ring positions of A, B and D remain unchanged. Which statement is correct?',
    options: ['Every key must be reassigned because the cluster membership changed.', 'Only keys previously owned by C need reassignment; they move to the next clockwise server.', 'All keys owned by B move to D, regardless of their hash positions.', 'Keys previously owned by C are permanently lost from the hash ring and cannot be reassigned.'],
    answer: 1,
    why: 'Consistent hashing keeps the owner of every key whose server is unaffected. C\'s keys walk clockwise to the next server. Without replication their cached values are fetched again from the data store, but the keys are not lost.',
    wrong: { 0: 'Reassigning every key is the hash % N problem consistent hashing avoids.', 2: 'B\'s keys still reach B first going clockwise, so their owner does not change.', 3: 'The keys get a new owner (the next server clockwise); only their cached copies must be refilled.' },
    source: 'Demo Q18'
  },
  {
    id: 'sd-11-17', block: '11', topic: 'Consistent hashing and virtual nodes', skill: 'produce', type: 'input',
    prompt: 'Ring positions run 0–99 clockwise. Servers: P at 20, Q at 50, R at 80. Each key goes to the first server at or after its position, wrapping past 99 to 0. Server Q is removed. Which server now owns key 30? (one letter)',
    accept: ['R'],
    why: 'Before removal, key 30 walks clockwise to Q at 50. With Q gone, it walks on to the next server clockwise, R at 80. Keys 10 and 90 (P) and 60 (R) do not move.',
    source: 'new (Guide 7.5)'
  },
  {
    id: 'sd-11-18', block: '11', topic: 'Consistent hashing and virtual nodes', skill: 'recognize', type: 'mcq',
    prompt: 'A distributed cache uses <code>consistent hashing</code> to distribute keys across servers. The team adds another server to increase capacity.<br>What is the primary advantage of consistent hashing?',
    options: ['It eliminates cache misses.', 'It replicates every key automatically.', 'It minimizes key redistribution.', 'It prevents all server failures.'],
    answer: 2,
    why: 'The new server takes only the keys between its predecessor and itself; every other key keeps its server. About 1/N of keys move instead of nearly all of them with hash % N.',
    wrong: { 0: 'The keys that do move still miss once on their new server; "eliminates" is too strong.', 1: 'Placement is not replication; copies need a separate replication scheme.', 3: 'Nothing prevents all failures; consistent hashing only limits what moves when one happens.' },
    source: 'Portal: Traffic, LB and Gateway Revision Q2'
  },
  {
    id: 'sd-11-19', block: '11', topic: 'Consistent hashing and virtual nodes', skill: 'explain', type: 'mcq',
    prompt: 'A cache cluster uses consistent hashing. Each physical server is assigned one position on the ring, and one server receives a disproportionately large share of keys.<br>The team wants to improve key distribution without changing the basic hashing approach. Which change is most appropriate?',
    options: ['Use a single shared cache server.', 'Assign multiple virtual nodes to each physical server.', 'Route requests using basic Round Robin.', 'Replicate every key to all physical servers.'],
    answer: 1,
    why: 'With one point each, arcs are uneven (for example 50%, 10% and 40%). Many virtual nodes per server split each share into small arcs that average out (33%, 33%, 34% with three each), and a failed server\'s load spreads over all the others.',
    wrong: { 0: 'One shared server removes the distribution and becomes a single point of failure.', 2: 'Round robin ignores the key, so the same key lands on different servers and the cache keeps missing.', 3: 'Copying every key everywhere wastes memory and does not change how ownership is split.' },
    source: 'Portal: Traffic, LB and Gateway Revision Q5'
  },
  {
    id: 'sd-11-20', block: '11', topic: 'Consistent hashing and virtual nodes', skill: 'explain', type: 'mcq',
    prompt: 'An online multiplayer game uses a load balancer to distribute players across game servers. Each player\'s temporary game-room state is stored only in the local memory of the server handling that player\'s session. During peak traffic, a new server is added to the pool. The system must keep existing players connected to the same server whenever possible while minimizing session remapping as the server pool scales. Which solution best addresses this problem while allowing the server pool to scale?',
    options: ['Use Round Robin with equal weights.', 'Use consistent hashing for session routing.', 'Use random routing with retries.', 'Increase health-check frequency for faster failure detection.'],
    answer: 1,
    why: 'Consistent hashing maps each player\'s session key to a server on a ring. When a server is added, only the sessions between it and its predecessor move; everyone else stays on the server that holds their game-room state.',
    wrong: { 0: 'Round robin ignores the player, so the next request can land on a server without their state.', 2: 'Random routing also ignores where the state lives; retries do not bring the state along.', 3: 'Health checks find dead servers faster but do not decide which server a player belongs to.' },
    source: 'Demo Q17'
  }
);
