# SDSE Quiz Contest

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/61twa6frx9eu
Questions: 10 (max marks 21). Portal status: marked completed/closed (no learner answers recorded); the portal exposes correct answers and explanations.
Tags: [correct] = correct answer per portal.

Q1. A Restaurant has `Drivers`. If a restaurant shuts down, the `drivers` still exist in the platform's overall fleet.

Which relationship is this, and where does the `diamond` sit?
A. Composition — filled diamond on the Driver side
B. Aggregation — hollow diamond on the Restaurant side [correct]
C. Dependency — dashed arrow from Restaurant to Driver
D. Association — plain solid line, no diamond
Explanation: Aggregation describes a weak "has-a" relationship where the child objects (Drivers) can exist independently of the parent object's (Restaurant) lifecycle. In UML, this is represented by a hollow diamond placed on the side of the parent or "whole" class to signify that it groups the independent parts.

Q2. Given these three methods in the same class:

```java
void speak() { ... }

void speak(String mood) { ... }

void speak(int times) { ... }
```

How does Java decide which `speak()` to call when you write `speak(3)`?
A. It runs all three methods in sequence
B. It chooses one method randomly at runtime
C. It matches the function signature at compile time [correct]
D. It calls the no-argument method before the others
Explanation: Java uses method overloading to decide which `speak()` method to call. Each overloaded method has a different signature. When `speak(3)` is written, Java matches the `int` argument to `void speak(int times)`. This matching happens at compile time.

Q3. Which statement best captures the `Liskov Substitution Principle`?
A. A subclass must provide more methods than its parent class
B. A subtype should replace its parent type without breaking correctness [correct]
C. A class should have only one reason to change its behaviour and contains only one method
D. High-level modules should depend on suitable abstractions
Explanation: LSP means that objects of a subtype should be usable wherever objects of the parent type are expected — without breaking the correctness of the program.

Q4. Which fix best resolves an `SRP violation`?
A. Delete the extra methods
B. Split into multiple focused classes [correct]
C. Add more parameters to combine calls
D. Use deeper inheritance

Q5. Which statement about `SRP` is correct?
A. A class following SRP must contain exactly one method
B. SRP means one class per file, regardless of its behaviour
C. SRP means one reason to change, even with several methods [correct]
D. SRP and OCP are the same principle with different names
Explanation: SRP means a class should have one reason to change, not necessarily one method. A class can contain several methods as long as they support the same responsibility.

Q6. A student navigates to `chaichain.in/menu` in a browser. The DNS cache is empty, the domain has a single A record, and the browser has no cached copy of the page.

In what order do the main network steps occur for the browser to retrieve the menu?
A. The browser sends an HTTP request to the domain name, the server resolves DNS, and the browser receives an IP address.
B. The browser resolves the domain using DNS, connects to the server's IP address, sends an HTTP request, and receives an HTTP response. [correct]
C. The browser connects to the server first, receives an IP address, and then asks DNS to retrieve the menu.
D. The browser downloads the menu from DNS, then contacts the server to verify the page.
Explanation:
- DNS lookup: with an empty cache, the browser asks a DNS resolver for `chaichain.in`. The single A record returns the server's IP address.
- Connection: the browser opens a TCP connection to that IP (and does a TLS handshake if it's HTTPS).
- HTTP request: it sends something like `GET /menu` with `Host: chaichain.in`.
- HTTP response: the server returns the menu content, and the browser renders it.

Q7. A developer uses `HTTPS` to send confidential information to a website. A network observer captures the encrypted traffic but does not possess the necessary session secrets.

Which statement best describes the protection provided by `HTTPS`?
A. The observer can read the complete plaintext request from the captured TLS records.
B. The observer can change encrypted application data without detection.
C. The observer is prevented from learning any network metadata whatsoever.
D. An observer can neither read nor secretly modify the data. [correct]
Explanation: HTTPS is HTTP over TLS. TLS provides confidentiality (data encrypted with session keys negotiated during the handshake, so an observer without them sees only ciphertext) and integrity (authenticated encryption such as AES-GCM or ChaCha20-Poly1305, so tampering is detected and the connection fails). TLS also provides server authentication via certificates.

Q8. A load balancer distributes traffic across four application servers. One server crashes, but requests continue reaching it.

Which feature would help prevent this?
A. Sticky Sessions
B. Health Checks [correct]
C. Compression
D. URL Rewriting
Explanation: Health checks help identify unhealthy servers so the load balancer can stop sending requests to them.

Q9. You add a `firewall` rule that blocks all traffic between two running database nodes, leaving both powered on and serving their own clients. Each node now reports the other as unreachable, yet both keep accepting writes.

The configuration is behaving as:
A. AP [correct]
B. CP
C. CA
D. A design that has lost partition tolerance and can no longer function at all
Explanation: Both reachable nodes keep answering requests instead of refusing them, accepting that their copies will diverge, which is the availability-first side of the CAP trade.

Q10. You need "which users follow people who follow Rahul?" answered fast.

Best-fit store:
A. Key-value store (e.g., Redis)
B. Wide-column store (e.g., Cassandra)
C. Graph database (e.g., Neo4j) [correct]
D. A relational table queried with repeated self-joins
Explanation: Graph databases store relationships as first-class edges, so traversing "hops" (friends-of-friends, shortest path) is a native, cheap operation — exactly the kind of connected query they're built for.
