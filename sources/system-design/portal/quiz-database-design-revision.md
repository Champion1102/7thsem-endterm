# Database Design Fundamentals, Introduction to SQL, NoSQL, DB Indexing, Database ... - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/602tveg7nivv
Questions: 5 (max marks 14). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. On a 50-million-row table, a `B-tree` index finds a row by:
A. Stepping down a few index levels to the row
B. Re-reading the entire table in sorted order first
C. Asking every shard for its own copy
D. Loading the whole table into the cache

Q2. In `leader–follower` replication, write operations are accepted by:
A. Any follower that happens to be closest
B. A random replica chosen per request
C. The leader
D. The load balancer sitting in front of the cluster

Q3. A composite index on `(status, created_at)` helps most when you:
A. Filter by order date alone, with no status given
B. Filter by status and then by order date
C. Filter by total amount between two values
D. Sort by order date when no status is filtered at all

Q4. An `e-commerce` buyer adds an item to their wishlist, reloads, and it's missing for a second.

Most likely cause:
A. The wishlist index was dropped overnight
B. The database is completely out of storage
C. The reload was served by a lagging follower
D. A faraway CDN edge server returned an old cached page

Q5. A multi-region service switches from synchronous to asynchronous replication.

Which single `statement` is true?
A. Writes speed up, but a leader crash can lose recent writes
B. Writes slow down, yet no write is ever lost
C. Reads stop working during the whole switchover window
D. Every follower instantly holds each write the moment it commits
