# System Design Demo Contest - Section 1 (Quiz)

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/85558pombris
Released 10 Dec 2026, deadline 12 Dec 2026 12:00 PM IST. Questions: 20 (max 40 marks). Score: 0/40.
Status on the portal: marked completed (late), 0 of 20 answered — the learner did not answer any question, so there is no "learner's answer" for any item.
Tags: [correct] = correct answer.

Topic spread: Q1-12 LLD (OOP, UML, ER, SOLID, Singleton/Adapter/Composite), Q13-20 HLD (indexing, BASE, fault isolation, CDN, consistent hashing, CAP, capacity math).

Q1. Given this code:

```java
class Coach {
String strategy = "defensive";
}
class Team {
Coach coach;
Team(Coach coach) { this.coach = coach; }
}
public class Main {
public static void main(String[] args) {
Coach c = new Coach();
Team barcelona = new Team(c);
Team realMadrid = new Team(c);
barcelona.coach.strategy = "attacking";
System.out.println(realMadrid.coach.strategy);
}
}
```
What will be the output of the above code?
A. defensive
B. attacking [correct]
C. null
D. Compilation error
Explanation: Both barcelona and realMadrid reference the same Coach object. Changing the strategy through barcelona updates that shared object, so realMadrid also sees the updated value. Therefore, the output is attacking.

Q2. A developer is building a payment system with a PaymentProcessor interface. Different classes implement it for UPI, credit cards, and net banking. The checkout service only interacts with PaymentProcessor and does not know how each payment method works internally. What is the main benefit of this design?
A. It hides implementation details from the client [correct]
B. It prevents all runtime errors
C. It removes the need for concrete implementations and allows the interface to handle all payment processing internally.
D. It guarantees faster payment processing
Explanation: Abstraction exposes essential operations while hiding the internal implementation. The checkout service depends on a common contract rather than payment-specific details.

Q3. Consider the following code:

```java
class Payment {
void process() {
System.out.println("Generic Payment");
}
}

class UPI extends Payment {
void process() {
System.out.println("UPI Payment");
}

void verify() {
System.out.println("UPI Verified");
}
}

class CreditCard extends Payment {
void process() {
System.out.println("Card Payment");
}
}

Payment p = new UPI();
p.process();
```
Now consider replacing the last two lines with:
```java
Payment p = new CreditCard();
p.process();
```
Which statement best explains the behavior?
A. The method is selected using the reference type.
B. The method is selected using the object type at runtime. [correct]
C. The child method is called only after casting.
D. The parent method always executes before the child method.
Explanation: This is runtime polymorphism (dynamic method dispatch). The overridden method is selected based on the actual object, not the reference type.

Q4. In a UML sequence diagram, the vertical dashed line running downward from an object's box represents:
A. A message being sent to the object
B. The object's lifeline [correct]
C. The object being destroyed
D. A return value from the object
Explanation: In a UML sequence diagram, the vertical dashed line extending downward from an object represents its lifeline, indicating the object's presence during the interaction as time progresses from top to bottom.

Q5. A university has a Department class and a Professor class. A professor can exist independently of a department and may move from one department to another. A department can have multiple professors. Which UML relationship best represents this scenario?
A. Composition
B. Aggregation [correct]
C. Inheritance
D. Realization
Explanation: A professor can exist independently of a department. The department groups professors, but does not control their lifecycle. This represents aggregation.

Q6. In an ER diagram, a student can enroll in multiple courses, and each course can have multiple students. Which type of relationship exists between Student and Course?
A. One-to-One
B. One-to-Many
C. Many-to-Many [correct]
D. Recursive
Explanation: A student can enroll in several courses, and each course can have several students. This represents a many-to-many relationship.

Q7. Which of the following best describes the Dependency Inversion Principle?
A. High-level modules should depend directly on low-level modules
B. High-level and low-level modules should both depend on abstractions [correct]
C. A class should have only one reason to change
D. A class should be open for extension but closed for modification
Explanation: The Dependency Inversion Principle states that high-level modules should not depend directly on low-level modules; instead, both should depend on abstractions. This reduces tight coupling and makes the design easier to change and maintain.

Q8. A developer designs an OrderService class with the following methods:
- placeOrder() – validates and places an order.
- calculateDiscount() – applies discount rules.
- generateInvoice() – creates an invoice.
- sendNotification() – sends order updates.

The team proposes extracting calculateDiscount() and generateInvoice() into separate classes. However, both extracted classes still need to access order data and business rules. Which consideration is most important when deciding whether this refactoring genuinely improves SRP?
A. Whether each class has a single, cohesive reason to change. [correct]
B. Whether every class contains an equal number of methods.
C. Whether all extracted classes implement a common interface.
D. Whether the original service has fewer dependencies.
Explanation: SRP is about grouping functionality around a single reason to change, not simply reducing the number of methods or splitting a large class. Extracting methods without considering responsibility boundaries can create unnecessary coupling rather than improve the design.

Q9. An airline booking system supports multiple payment providers. Initially, FlightBookingService directly creates a StripePayment object. Later, the team introduces PaymentGateway as an interface and injects its implementation. However, the team also wants to add a new payment provider without modifying the existing booking service. Which design best achieves this while following DIP?
A. The booking service selects providers using conditional statements.
B. Each payment provider extends the booking service.
C. The booking service depends on PaymentGateway, with providers implementing it. [correct]
D. The booking service creates payment provider objects dynamically at runtime whenever a new payment option is required.
Explanation: The high-level booking logic depends on an abstraction, not a concrete payment provider. New providers can implement the same interface and be injected without changing the booking service.

Q10. What is the primary intent of the Singleton design pattern?
A. Allow a class to have multiple named instances
B. Ensure a class has exactly one instance [correct]
C. Create families of related objects without specifying their concrete classes
D. Separate the construction of an object from its representation
Explanation: Singleton restricts instantiation to one object and exposes it via a static accessor like getInstance().

Q11. A photo-editing application expects images through a ImageReader interface with a read() method. However, an old image library provides only a loadImage() method. Its source code cannot be modified. What should the developer introduce?
A. A Factory
B. An Adapter [correct]
C. A Decorator
D. A Singleton
Explanation: The Adapter translates calls to read() into calls to loadImage(), allowing incompatible interfaces to work together.

Q12. A graphics editor allows users to group shapes. A group can contain individual shapes as well as other groups. When a user moves a group, every element inside it must move by the same offset. Which design best avoids writing separate movement logic for shapes and nested groups?
A. Use inheritance for every shape type.
B. Use a common component interface. [correct]
C. Use a factory for grouped objects.
D. Use observers for movement events.
Explanation: In the Composite Pattern, both individual shapes and groups implement the same interface, such as move(). A group delegates the movement operation to its children, supporting nested structures without special handling at each level.

Q13. Why can too many indexes hurt a write-heavy table?
A. Every insert must also update each index [correct]
B. They make the table unreadable to queries
C. They stop the table from ever being cached
D. They force all reads to scan the full table first
Explanation: Each index has to be maintained on every insert, update, and delete, so a table with many indexes pays a write tax on each operation (plus extra disk) — which is why you only index the columns you actually filter and sort by.

Q14. BASE, the relaxed cousin of ACID, deliberately favours:
A. Strict, immediate consistency on every single read
B. Locking all rows until each write fully finishes
C. Availability now, with replicas converging later [correct]
D. Blocking any request that might return slightly stale data
Explanation: BASE stands for Basically Available, Soft state, Eventually consistent — it keeps answering requests and lets the copies catch up over time, trading strict consistency for scale and availability.

Q15. A food delivery application has separate services for order management, payments, and delivery tracking. During a festival, the payment service becomes unavailable, but users can still browse restaurants and add items to their carts. Which property of a distributed system does this architecture demonstrate?
A. Data normalization
B. Fault isolation [correct]
C. Strong consistency
D. Centralized processing
Explanation: A failure in one service does not necessarily bring down the entire application. Other independent services can continue operating.

Q16. A video streaming platform serves users across multiple countries. It stores popular video segments on CDN edge servers. After a video is replaced with a newer version, some users continue receiving the old version even though the origin server has the updated file. Which action would most directly solve this issue?
A. Increase the origin server capacity
B. Invalidate the cached CDN content [correct]
C. Add more application servers
D. Enable database replication
Explanation: CDN edge servers may continue serving stale content until its cache expires. Cache invalidation removes the outdated version so users can fetch the updated content from the origin.

Q17. An online multiplayer game uses a load balancer to distribute players across game servers. Each player's temporary game-room state is stored only in the local memory of the server handling that player's session. During peak traffic, a new server is added to the pool. The system must keep existing players connected to the same server whenever possible while minimizing session remapping as the server pool scales. Which solution best addresses this problem while allowing the server pool to scale?
A. Use Round Robin with equal weights.
B. Use consistent hashing for session routing. [correct]
C. Use random routing with retries.
D. Increase health-check frequency for faster failure detection.
Explanation: Consistent hashing maps a player's session key to a server. When servers are added or removed, only a subset of sessions need remapping, reducing disruption compared with ordinary hashing.

Q18. A distributed cache has four servers: A, B, C, and D. Each key is assigned to the first server clockwise from its hash position. Server C is removed, and no replication is used. Assume the hash ring positions of A, B, and D remain unchanged. Which statement is correct?
A. Every key must be reassigned because the cluster membership changed.
B. Only keys previously owned by C need reassignment; they move to the next clockwise server. [correct]
C. All keys owned by B move to D, regardless of their hash positions.
D. Keys previously owned by C are permanently lost from the hash ring and cannot be reassigned.
Explanation: Consistent hashing preserves the ownership of keys assigned to unaffected servers. Keys previously assigned to C are reassigned to their next clockwise successor. Without replication, cached values may need to be fetched again from the underlying data store.

Q19. A distributed inventory system stores stock information across three replicas: A, B, and C. Initially, all replicas have 1 item available. A network partition separates C from A and B. During the partition:
- A and B successfully process a purchase, reducing their stock to 0.
- C receives another purchase request and still has the old stock value of 1.
- The system must never confirm more purchases than the actual available stock.

Which design decision correctly handles this situation while prioritizing consistency?
A. Allow C to process its purchase independently.
B. Queue C's purchase until connectivity returns. [correct]
C. Accept the purchase and reconcile stock later.
D. Replicate C's purchase asynchronously to A and B.
Explanation: C cannot safely confirm the purchase because its information may be stale. Deferring the operation preserves consistency at the cost of availability during the partition. Asynchronous reconciliation could cause overselling.

Q20. A payment-processing service must handle 7,200 requests per hour. Assume each worker processes one request at a time, takes exactly 5 seconds per request, and operates continuously at full capacity. What is the minimum number of workers required to meet this average workload, ignoring overhead and traffic spikes?
A. 5 workers
B. 8 workers
C. 10 workers [correct]
D. 12 workers
Explanation: 7,200 requests/hour ÷ 3,600 s/hour = 2 requests/second. Each worker handles 1 request per 5 s = 0.2 requests/second. 2 ÷ 0.2 = 10 workers. This is Little's Law: concurrent workers = arrival rate × processing time = 2 req/s × 5 s = 10. Check: 10 workers × 720 requests/hour = 7,200 requests/hour.
