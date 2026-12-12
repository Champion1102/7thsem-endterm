# Caching and CDN, Caching, Caching Strategies, Cache Eviction, Content Delivery N ... - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/x960pxqyuf64
Questions: 5 (max marks 13). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. A news website has its origin server located in Delhi. Users accessing the website from Chennai experience slow image loading.

How can a `CDN` help?
A. By moving the origin database to Chennai
B. By serving images from a nearby CDN edge server
C. By increasing the size of the user's browser cache
D. By sending every image request to the origin server

Q2. An application requests a user's profile information, but the requested information is not available in the `cache`.

What is this situation called?
A. Cache eviction
B. Cache invalidation
C. Cache hit
D. Cache miss

Q3. A cache has limited storage capacity and uses the `LFU (Least Frequently Used)` eviction policy.

Which item will be removed when space is required?
A. The item that was inserted most recently
B. The item that was accessed most recently
C. The item that has been accessed fewest times
D. The item that occupies the most memory in size

Q4. A website uses a `pull-based CDN`. A user requests an image that is not currently available at the nearest CDN edge server.

What happens next?
A. The CDN retrieves the image from the origin server, caches it, and serves it.
B. The CDN receives the request and forwards it to the origin server for processing.
C. The CDN checks its cache and removes expired image files before responding.
D. The CDN redirects the user's request to the origin server for every image request.

Q5. An application stores frequently accessed product information in a cache.

When a popular `cache entry` expires, thousands of requests arrive simultaneously. All these requests try to fetch the same data from the database.

Which technique can help prevent this problem?
A. Increasing the number of database tables to distribute the data across them.
B. Disabling cache expiration
C. Increasing the size of every cache entry
D. Using request coalescing or a lock so that only one request fetches the data
