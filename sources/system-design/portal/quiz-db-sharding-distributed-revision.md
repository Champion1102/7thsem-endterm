# DB Sharding, Distributed Systems, Distributed System Basics - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/cd735y7rg90e
Questions: 2 (max marks 7). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. A college attendance app runs on exactly one server with one database. Which `CAP` trade-off does its design force it to make?
A. It must be AP
B. It must be CP
C. None, because there is no partition to tolerate
D. It must be CA, the only combination that a single machine is able to offer under the theorem

Q2. A `metro-card system` keeps 5 replicas of each balance and changes a balance only when a majority of replicas agree. A partition splits the replicas into a group of 3 and a group of 2.

What happens?
A. The group of 3 keeps accepting changes and the group of 2 refuses them
B. The group of 2 is promoted because it has fewer machines to coordinate
C. Both groups keep accepting changes and merge their results after the partition heals
D. Both groups refuse all changes until the partition heals and all five replicas can reach each other again
