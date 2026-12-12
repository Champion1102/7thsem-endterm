# System Design Milestone - Quiz

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/x5nw9zulcfj5
Questions: 25 (max marks 60). Portal status: marked completed/closed (no learner answers recorded); the portal exposes correct answers and explanations.
Tags: [correct] = correct answer per portal.

Q1. Which principle states that a class should have only one reason to change?
A. Open/Closed Principle
B. Liskov Substitution Principle
C. Single Responsibility Principle [correct]
D. Interface Segregation Principle
Explanation: Single Responsibility Principle - A class should have one, and only one, reason to change.

Q2. Rishav is discussing with his friend about a Class Diagram that he recently studied. During the exam, he remembers the diagram but forgets what real-world relationship it represents.

He recalls that the diagram looked like this:
[Image: UML class diagram. A `Vehicle` class box at the top; `Car` and `Bike` class boxes below. Solid lines from Car and Bike join and point up to Vehicle with a single hollow triangle arrowhead (generalization). No attributes shown.]

Rishav asks you to help him identify the correct interpretation of this diagram. Choose the correct answer:
A. A Car has-a Vehicle and a Bike has-a Vehicle
B. A Car is-a Vehicle and a Bike is-a Vehicle [correct]
C. A Vehicle uses Car and Bike
D. A Vehicle is composed of Car and Bike
Explanation: The arrow with a hollow triangle represents inheritance (generalization). `Vehicle` is the parent class; `Car` and `Bike` are child classes. This is an IS-A relationship: Car is a Vehicle, Bike is a Vehicle.

Q3. `Partitioning` in databases means:
A. Dividing data into smaller parts [correct]
B. Removing duplicate records
C. Encrypting database tables
D. Increasing CPU frequency
Explanation: Partitioning divides a large dataset into smaller logical or physical sections.

Q4. `Latency` in a distributed system refers to:
A. Amount of stored data
B. Number of supported users
C. Time taken for a response [correct]
D. Number of available servers
Explanation: Latency is the time taken for a request to receive a response.

Q5. Which principle focuses on exposing only essential functionality to users?
A. Abstraction [correct]
B. Aggregation
C. Instantiation
D. Association
Explanation: Abstraction focuses on showing only relevant features while hiding unnecessary implementation details.

Q6. What is the primary purpose of `caching` in a system?
A. Increase database performance by reducing database operations.
B. Remove the need for servers
C. Increase network latency
D. Reduce response time and backend load [correct]
Explanation: Caching stores frequently accessed data closer to the application, reducing response time and backend load.

Q7. When a subclass defines a method with the same signature as its parent, this is known as:
A. Method overriding [correct]
B. Constructor chaining
C. Method hiding
D. Parameter binding
Explanation: Method overriding allows a subclass to provide its own implementation of a parent class method.

Q8. `Sharding` is primarily used to:
A. Encrypt database records
B. Split data across databases [correct]
C. Improve code readability
D. Compress network packets
Explanation: Sharding divides data across multiple database nodes to distribute storage and load.

Q9. What is the key difference between an abstract class and an interface?
A. An abstract class can be instantiated directly, while an interface cannot be instantiated at all
B. An abstract class only defines method signatures, while an interface can hold shared implementations
C. An abstract class can maintain instance state and shared logic, while an interface primarily defines a contract [correct]
D. An abstract class provides only shared implementations, while an interface can maintain instance state and constructors
Explanation: An abstract class is useful when related classes need to share common state and behavior, such as instance fields, constructors, and implemented methods. An interface is primarily used to define a common contract that different classes can follow, while still allowing default or static method implementations when needed.

Q10. Which example shows a weak use of inheritance?
A. Car is a Vehicle
B. Dog is an Animal
C. Engine is a Car [correct]
D. Bicycle is a Vehicle
Explanation: An engine is not a type of car; it is a part of a car, so composition is more suitable.

Q11. During a network partition, `a distributed system` must choose between which two properties?
A. Consistency and Availability [correct]
B. Consistency and Partition Tolerance
C. Availability and Partition Tolerance
D. Latency and Throughput
Explanation: According to the CAP theorem, when a network partition occurs, a distributed system must choose between Consistency and Availability, since Partition Tolerance is required during a partition.

Q12. `Long polling` is a technique where:
A. Clients repeatedly send requests
B. Data remains stored on clients
C. Servers hold requests for updates [correct]
D. Databases directly notify users
Explanation: In long polling, the server keeps the request open until new data is available or a timeout occurs.

Q13. Which `ACID` property ensures that a transaction is either fully completed or completely rolled back?
A. Consistency
B. Isolation
C. Atomicity [correct]
D. Durability
Explanation: Atomicity ensures that a transaction is completed entirely or not applied at all.

Q14. Rishav was revising Class Diagrams with his friend before the exam. While discussing, his friend showed him the following diagram but didn't explain what the symbols before the attributes meant.

Now during the exam, Rishav remembers the diagram but is confused about the meaning of the symbols `+`, `-`, and `#` used before the attributes.

He asks you to help him identify what these symbols represent in a class diagram.

[Image: UML class diagram. `Vehicle` with attribute `-name: string`; `Car` with `+model: string`; `Bike` with `#cc: number;`. Car and Bike inherit from Vehicle (hollow triangle arrowhead pointing to Vehicle).]
A. They represent different types of relationships between classes
B. They represent visibility of attributes and methods [correct]
C. They represent data types of attributes
D. They represent multiplicity between classes
Explanation: The symbols are access modifiers (visibility): `+` public (accessible from anywhere), `-` private (only within the class), `#` protected (within the class and its subclasses). They do not represent relationships, data types, or multiplicity.

Q15. A Load Balancer working at `Layer 4` primarily makes routing decisions based on:
A. HTTP headers and URLs
B. Application data
C. Database queries
D. IP addresses and ports [correct]
Explanation: Layer 4 operates at the transport layer and uses information such as IP addresses and TCP/UDP ports.

Q16. You are asked to add a new payment method (UPI) to an existing system without changing the existing payment processing code, only by adding new classes. Which principle are you following?
A. Single Responsibility Principle
B. Open/Closed Principle [correct]
C. Liskov Substitution Principle
D. Dependency Inversion Principle
Explanation: OCP: add new features by writing new code, not by changing existing code.

Q17. Which `component` is commonly used as an entry point for multiple backend services?
A. API Gateway [correct]
B. Database Index
C. Compiler
D. Message Queue
Explanation: An API Gateway acts as an entry point and routes requests to the appropriate backend services.

Q18. In a class diagram, multiplicity 1..* indicates:
A. One or more instances [correct]
B. Zero or more instances
C. Exactly one instance
D. Zero or one instance
Explanation: The notation 1..* means at least one and potentially many instances can participate in the relationship.

Q19. What is a major advantage of using an `API Gateway` in a microservices architecture?
A. Provides one entry point for clients [correct]
B. Replaces application databases
C. Eliminates service communication
D. Stores application data centrally
Explanation: An API Gateway provides a single entry point and can handle concerns such as authentication, routing, rate limiting, and logging.

Q20. A user requests the latest profile information but receives an older version from `cache`.

The data is best described as:
A. Cache Miss
B. Cache Eviction
C. Stale Data [correct]
D. Data Sharding
Explanation: Stale data means the cached value is older than the latest available value.

Q21. If object creation logic appears in several unrelated classes, what is the primary issue?
A. Object creation not centralized [correct]
B. Methods overloaded excessively
C. Fields not properly encapsulated
D. Interfaces missing constructors
Explanation: Scattered creation logic makes code harder to maintain and violates the separation of concerns principle.

Q22. A system chooses `Availability` over `Consistency` during a network failure.

Which behavior is expected?
A. The system stops responding
B. Requests may return stale data [correct]
C. Data remains fully synchronized
D. Transactions stop completely
Explanation: An availability-focused system continues serving requests, but some responses may contain stale data.

Q23. A cache uses the `Least Recently Used (LRU)` eviction strategy.

When the cache becomes full, it removes:
A. The least recently used item [correct]
B. The oldest inserted item in the cache
C. A randomly selected item in the cache
D. The largest cached item in the cache
Explanation: LRU removes the item that has not been accessed for the longest time.

Q24. A system uses `database sharding` but experiences uneven load because some users generate significantly more traffic than others.

This problem is called:
A. Cache Hit
B. Strong Consistency
C. Data Replication
D. Hot Partition [correct]
Explanation: A hot partition occurs when one shard receives significantly more traffic or requests than other shards.

Q25. A system assigns keys to shards using `hash(key) % N`.

What happens when a node is added, changing N to N+1?
A. Only a few keys move
B. Nearly all keys are remapped [correct]
C. No keys need to move
D. Only hot keys are remapped
Explanation: Changing `N` alters the hash result for most keys, causing significant data movement. Consistent hashing reduces this problem.
