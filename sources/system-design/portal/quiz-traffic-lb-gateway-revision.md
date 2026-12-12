# Traffic Distribution and Request Routing, Load Balancers, API Gateways, Consiste ... - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/sd9by6z6ed8c
Questions: 5 (max marks 13). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. A load balancer distributes traffic across four application servers. One server crashes, but requests continue reaching it.

Which feature would help prevent this?
A. Sticky Sessions
B. Health Checks
C. Compression
D. URL Rewriting

Q2. A distributed cache uses consistent hashing to distribute keys across servers. The team adds another server to increase capacity.

What is the primary advantage of `consistent hashing`?
A. It eliminates cache misses.
B. It replicates every key automatically.
C. It minimizes key redistribution.
D. It prevents all server failures.

Q3. An application has two servers with different capacities:

- Server A can handle 1,000 requests per second.
- Server B can handle 500 requests per second.

The incoming traffic is 900 requests per second. Assume requests have similar processing costs and the goal is to distribute traffic proportionally to capacity.

Which `allocation` best matches the servers' capacities?
A. A receives 450 and B receives 450.
B. A receives 300 and B receives 600.
C. A receives 900 and B receives 0.
D. A receives 600 and B receives 300.

Q4. A company wants every incoming `API request` to be authenticated before reaching its backend services. The same validation logic should not need to be independently implemented in every service.

Which approach best fits this requirement?
A. Configure centralized authentication at the API Gateway.
B. Use Round Robin across all application instances.
C. Increase the database connection pool size.
D. Assign each user a permanent backend server.

Q5. A cache cluster uses consistent hashing. Each physical server is assigned one position on the ring, and one server receives a disproportionately large share of keys.

The team wants to improve key distribution without changing the basic hashing approach.

Which change is most appropriate?
A. Use a single shared cache server.
B. Assign multiple virtual nodes to each physical server.
C. Route requests using basic Round Robin.
D. Replicate every key to all physical servers.
