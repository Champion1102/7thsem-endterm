# SDSE Contest Placement Quiz

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/w45silgmupia
Questions: 10 (max marks 28). Portal status: marked completed/closed (no learner answers recorded); the portal exposes correct answers and explanations.
Tags: [correct] = correct answer per portal.

Q1. What does `DNS` do?
A. Encrypts data between the browser and the server
B. Translates a domain name into an IP address [correct]
C. Stores copies of images close to users in many cities
D. Distributes requests across servers
Explanation: DNS is the internet's directory: you give it a name like chaichain.in and it returns the numeric address of the server.

Q2. Why does a `load balancer` run health checks?
A. To cache popular responses
B. To encrypt traffic between the client and each backend server
C. To assign IP addresses
D. To stop sending traffic to failed servers [correct]
Explanation: The balancer probes each server periodically and removes any server that fails from rotation, so users never reach a dead machine.

Q3. In microservices, `database per service` means…
A. All services share one large database to keep queries simple
B. Each service is deployed to every region
C. Every service uses the same schema
D. Each service owns its own data [correct]
Explanation: Each service is the sole owner of its data, and other services reach it only through that service's API or events.

Q4. Which technique gives a persistent, two-way channel between `client` and `server`?
A. Short polling
B. Long polling
C. WebSocket [correct]
D. Server-sent events
Explanation: A WebSocket upgrades an HTTP connection into a full-duplex channel where either side can send a message at any time.

Q5. Priya's cart is kept in Server A's memory, and sticky sessions pin her to Server A. Server A crashes.

What happens?
A. Her cart is lost [correct]
B. The load balancer rebuilds her cart from its own memory
C. Her cart moves to Server B
D. DNS restores the cart
Explanation: The cart existed only in Server A's memory, so when that server dies the state dies with it.

Q6. Reads go to `followers`. A user updates her profile, refreshes, and briefly sees the old value.

Which fix addresses this?
A. Shard the table by user ID
B. Add a second index on the profile table's primary key column
C. Read the user's own recent writes from the leader [correct]
D. Lower the cache TTL
Explanation: The stale value comes from replication lag. The leader always has the latest write, so routing a user's reads to it for a short time after she writes guarantees she sees her own change.

Q7. During a `network partition`, the wallet service refuses transactions rather than risk a wrong balance. Which choice is it making?
A. CP [correct]
B. AP
C. CA
D. BASE
Explanation: Refusing requests to keep every copy correct means keeping consistency and giving up availability during the partition.

Q8. An `LRU` cache holds 3 items. Requests arrive in this order: Chai, Samosa, Maggi, Chai, Poha. Which item is evicted when poha arrives?
A. Chai
B. Samosa [correct]
C. Maggi
D. Nothing is evicted
Explanation: The second chai request makes chai recently used, leaving samosa as the item untouched for the longest time when poha needs a slot.

Q9. A popular menu key has a `60-second TTL`. At peak, database CPU spikes for a few seconds every minute.

Which change targets the cause most directly?
A. Let one request rebuild the key while others wait [correct]
B. Double the number of app servers behind the load balancer tier
C. Switch eviction to FIFO
D. Shorten the TTL to 10 s
Explanation: The spikes are a cache stampede: when the key expires, thousands of requests miss at once and all query the database. A lock that lets a single request rebuild the entry means the database does that work once per expiry.

Q10. Orders are sharded by ranges of an auto-incrementing order ID. One `shard` is overloaded with writes while the others sit idle.

Which change fixes the imbalance, and what does it cost?
A. Add read replicas; replication lag appears
B. Add an index on order ID; every write then becomes slightly slower
C. Hash the key; range queries now hit every shard [correct]
D. Use LRU eviction; hit ratio drops
Explanation: New orders always get the highest IDs, so they all land on the last range. Hashing scatters consecutive IDs evenly across shards, and the price is that a range query can no longer be answered by a single shard.
