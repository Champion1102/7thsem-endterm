# Post-Class Quiz - HLD Introduction

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/2m84nxwh5b8k
Questions: 7 (max marks 14). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. A `weather application` displays the current temperature for a city. The application sends a request to a remote service, which retrieves the temperature data and sends it back.

Which component acts as the client in this interaction?
A. The remote database storing temperature records.
B. The application sending the request.
C. The server processing the request.
D. The DNS resolver translating the service domain.

Q2. An online examination platform runs on `four application servers` behind a load balancer. All four servers depend on `one database instance`, which has no replica or failover mechanism.

What is the main architectural risk?
A. The database can become a single point of failure.
B. The application cannot use horizontal scaling.
C. The load balancer must store every user session.
D. Each application server must process identical requests.

Q3. A shopping application has `three application servers` behind a load balancer. A user's next request may reach any of these servers.

Which design allows the application to handle the request without depending on which server handled the previous request?
A. Keep the user's cart only in the memory of the first server.
B. Send every request to the server with the highest CPU usage.
C. Store the cart in a shared session store accessible to all servers.
D. Restart all servers whenever a user submits a new request.

Q4. A company updates the DNS record for `portal.example.org` to point to a new server. A user continues reaching the previous server because a DNS resolver still has an unexpired cached record. What is the most appropriate explanation?
A. HTTP responses automatically override DNS records.
B. The browser must use POST to refresh the domain.
C. IP addresses cannot change after a domain is registered.
D. The cached DNS answer remains usable until it expires or is refreshed.

Q5. An online library provides an `API` to retrieve information about book `815`. Which request most clearly follows resource-oriented REST conventions?
A. GET /books/815
B. POST /fetchBook815
C. DELETE /books
D. PATCH /searchBooks

Q6. A project management application allows users to update only the title of an existing task while leaving its other fields unchanged. Which `HTTP` method is conventionally suited to this partial update?
A. GET
B. PATCH
C. DELETE
D. TRACE

Q7. An `API gateway` forwards a request to an upstream service but receives an invalid response from that service.

Which HTTP status code most directly represents this gateway-side problem?
A. 201 Created
B. 400 Bad Request
C. 502 Bad Gateway
D. 204 No Content
