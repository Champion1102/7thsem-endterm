# 02 · LLD 1 · UML, class, sequence and ER diagrams

> Sources: Guide 1.8–1.12 (`p2_uml.html`), Practice Bank patterns A.10–A.13 (`pr_mcq_lld.html`), Mid-sem Q2, Q3, Q7; Demo Q4–Q6; Re-exam Q6, Q7, Q13; SDSE Contest 1 Q2, Q3, Q4, Q7, Q8; Milestone Q2, Q14, Q18; SDSE Quiz Contest Q1; UML class, sequence and ER revision quizzes.
> Exam weight evidence: 2–4 of the 20 MCQs (2 marks each) are symbol or relationship-choice questions. The mid-sem asked three (Q2 double rectangle, Q3 Restaurant–Drivers, Q7 ATM sequence diagram), the demo paper three (Q4 lifeline, Q5 Department–Professor, Q6 Student–Course). No written or coding question draws a diagram, but the coding round's classes follow class-diagram thinking.

## Big picture

LLD (Low-Level Design) plans the classes of one program; this block is about the **drawings** used for that plan. UML (Unified Modeling Language) is the standard picture language of software design: a **class diagram** shows the structure of the code (classes and the lines between them), a **sequence diagram** shows one scenario as messages in time order, and a **use case diagram** shows who can do what. An ER (Entity–Relationship) diagram, in **Chen notation**, shows the data a database will store, and a fixed set of rules turns it into tables. Every MCQ here is recognition: see a symbol, name its meaning; read a story, pick the line and the end it goes on.

> **Analogy:** A map legend. A map is useless until you know that a blue line is a river and a dashed line is a border. Learn the legend once and you can read any map; learn these symbols once and you can read any diagram the paper draws.

> **Yaad rakho:** Triangle parent ki taraf (dashed = interface). Diamond owner ki taraf (bhara = saath marta hai). Number us class ke paas jise woh ginta hai.

## Concepts

### UML class diagrams: relationships, visibility, multiplicity

**The class box** [Guide 1.8]. Three compartments, top to bottom: **name → attributes → methods**.

    ┌──────────────────────────┐
    │   «abstract» Shape       │  ← name (italic or «abstract» = abstract)
    ├──────────────────────────┤
    │ - id : int               │  ← attributes, name : type
    │ # color : String         │
    ├──────────────────────────┤
    │ + area() : double        │  ← methods, with return type
    │ + count() : int          │  ← underlined in the drawing = static
    └──────────────────────────┘

| Mark | Meaning |
|---|---|
| + | public (everyone) |
| - | private (this class only) |
| # | protected (class + subclasses) |
| ~ | package (default) |
| underlined | static |
| italic / «abstract» | abstract class |
| «interface» | interface |

The marks before members are **visibility**, not relationships, data types or multiplicity [Milestone Q14]. A private field with only a getter (`- salary : double`) means outsiders can read but not change it.

**The six relationships** [Guide 1.9, A.10]:

| Relationship | Drawn as | Means | Example |
|---|---|---|---|
| Generalization (inheritance) | solid line, **hollow triangle at the parent** | is-a, `extends` | Dog → Animal |
| Realization | **dashed** line, hollow triangle at the interface | `implements` | UPI ⇢ Payment |
| Composition | **filled diamond at the whole** | strong has-a: part dies with the whole | House ◆— Room |
| Aggregation | **hollow diamond at the whole** | weak has-a: part survives | Department ◇— Professor |
| Association | plain solid line (arrow = who knows whom) | knows about, no ownership | Teacher — Student |
| Dependency | dashed line, open arrow | uses briefly (parameter, local variable) | Printer ⇢ Document |

**Decision order** (stop at the first yes):

1. "X is a kind of Y"? → generalization (solid △ at Y).
2. "X does what interface Y promises"? → realization (dashed △ at Y).
3. "X keeps Y as a field"? Ask: if X is deleted, does Y die too? Yes → composition (Hotel–Room, Order–OrderLine, Cart–CartItem, House–Room, Human–Heart, Book–Chapters). No → aggregation (Department–Professor, Shelter–Animal, Team–Player, Playlist–Song, College–Students, Restaurant–Drivers).
4. Only uses Y inside one method → dependency (Dog uses Leash, OrderProcessor uses PaymentGateway for one transaction).
5. Otherwise just knows/talks to → association (Teacher–Student, CartItem–Product, User–Order, Student–Course many-to-many).

Note: in block 01 "composition" meant any has-a field; in UML the word means only the strong, dies-with-the-whole kind.

**Multiplicity** [Guide 1.9, A.11]: written at both ends of a line. `1` exactly one, `0..1` zero or one, `*` or `0..*` zero or more, `1..*` one or more. **The number sits next to the class it counts.** Read it as two sentences: "one Guest makes `0..*` Bookings; each Booking belongs to exactly `1` Guest" → `0..*` beside Booking, `1` beside Guest.

Exam tip: diamond at the owner (whole), never at the part; triangle at the parent; dashed + triangle = implements, solid + triangle = extends.

### Sequence diagrams

One scenario, objects across the top, **time running top to bottom** [Guide 1.10, A.12]. A class diagram shows structure (who exists); a sequence diagram shows behaviour (who calls whom, in what order, and whether the caller waits).

    :User          :BookingApp        :SeatService
      ┆  bookSeat(id) ━━▶ ┃                ┆      sync: User waits
      ┆                  ┃ lockSeat(id) ━━▶ ┃      sync
      ┆                  ┃ <┄┄┄┄ locked     ┃      return (dashed)
      ┆                  ┃ ↻ generateId()   ┆      self message
      ┆                  ┃ sendConfirmation() ━━>  async (open head)
      ┆ <┄┄┄┄ ticket     ┃                  ┆      return

| Element | Drawn as | Meaning |
|---|---|---|
| Participant | box on top, `name:Class` | who takes part |
| Lifeline | **vertical dashed line** under the box | the object exists over time |
| Activation bar | thin rectangle on the lifeline | object is busy processing a message |
| Synchronous message | solid line, **filled** arrowhead | caller waits (checkStock, charge) |
| Asynchronous message | solid line, **open** arrowhead | caller continues (email, push notification, encode video) |
| Return message | **dashed** line, open arrowhead, back to the caller | the reply |
| Self message | arrow looping back to the same lifeline | object calls its own method (hashPassword, validateToken) |
| Destroy | big X at the end of a lifeline | object deleted |
| Fragments | frame labelled alt / opt / loop | if-else / optional / repetition |

Classic design mistakes the worksheets ask you to spot: telling the user "Booking confirmed!" before payment's result returns; drawing `charge()` as async (the flow depends on its result, so it must be sync); missing return messages or activation bars; a message with no matching method in the class diagram. Sync-when-should-be-async: the user waits on slow work (email), timeouts. Async-when-should-be-sync: you proceed without knowing the result. One use case can need several sequence diagrams, one per scenario (happy path, failure path).

### Use case diagrams

The **what**, not the how [Guide 1.11]. **Actor** = stick figure outside the **system boundary** (rectangle). Primary actor starts a goal (Member, Patient), usually on the left; secondary actor = an external system we rely on (PaymentGateway, MailService, SMSService), on the right, outside the boundary because we do not build it. **Use case** = oval with a verb phrase (Borrow Book).

- **«include»**: always happens as part of the base (Borrow Book includes Check Fines). Arrow from base → included.
- **«extend»**: optional, conditional add-on (Pay Fine extends Return Book). Arrow from extension → base.

Use case = who can do what. Sequence = in what order objects talk. Class = the structure that must support every message.

### ER diagrams: entities, attributes, relationships, cardinality, weak entities

Chen notation [Guide 1.12, A.13]:

| Shape | Meaning | Example |
|---|---|---|
| Rectangle | (strong) entity | Attendee, Venue, Event |
| Double rectangle | **weak entity** (no full key of its own) | Seat (A12 is unique only inside a venue), Room in Building, OrderItem in Order |
| Diamond | relationship | BOOKS, WRITES, PLACES |
| Double diamond | identifying relationship (owner → weak entity) | Venue HAS Seat |
| Ellipse | attribute | title |
| Underlined name | primary key | eventId |
| Dashed underline | partial key (of a weak entity) | seatNo, lineNumber |
| Double ellipse | multivalued attribute | phoneNumbers, emailAddresses |
| Dashed ellipse | derived attribute (computed, not stored) | age from DOB, duration, loyaltyPoints, readingTime |
| Ellipse with sub-ellipses | composite attribute | name = first + last; address |
| Double line | total participation (every one must take part) | every Event must be held at a Venue |
| 1 / N / M labels | cardinality | Author 1:N Article; Student M:N Course |

**Cardinality** is read as two sentences: "one customer places many orders; each order is placed by one customer" → 1:N (one-to-many). Student–Course, both sides many → M:N (many-to-many) [Demo Q6]. An attribute that describes the pair (a student's grade in a course) belongs **on the relationship** [ER revision Q5].

A double rectangle is an ER symbol, not a UML class-diagram symbol.

### Mapping an ER diagram to tables

[Guide 1.12, Lab 7]. A **foreign key** (FK) is a column that points to another table's primary key (PK) and enforces referential integrity (every `TRIP.driver_id` must be a real driver) [Contest 1 Q2].

| ER part | Becomes |
|---|---|
| Strong entity | its own table, key = PK |
| Composite attribute | split into columns (`first_name`, `last_name`) |
| Derived attribute | not stored (store DOB, compute age; a stored age goes stale every birthday) |
| Multivalued attribute | separate table, e.g. `AttendeeContact(attendeeId FK, phone)`, PK = both. A list in one column breaks first normal form (1NF) and cannot be searched or joined |
| 1:N relationship | FK on the **N side** (`Event.venueId → Venue`); no new table |
| M:N relationship | **junction table** with both keys + its own attributes: `Booking(attendeeId, eventId, bookingDate, numTickets)`, PK = (attendeeId, eventId) |
| Weak entity | table whose PK = owner's key + partial key: `Seat(venueId, seatNo)` |

External systems (a payment provider) are not entities: they are outside the data boundary; store only a `paymentRef` if needed.

**Which diagram?** ER = data to store (attributes, no methods) → database design. Class = code (attributes + methods + inheritance). Sequence = message order. Use case = roles and features. "Decide what data to store before creating tables" → ER. "Define classes, methods, inheritance" → class. "Exact order of calls at checkout" → sequence. "Which roles can use which features" → use case.

## Worked examples

### Restaurant and Drivers (Mid-sem Q3)

"A Restaurant has Drivers. If a restaurant shuts down, the drivers still exist in the platform's overall fleet."

1. Is a Driver a kind of Restaurant? No.
2. Does Restaurant keep Drivers (has-a)? Yes.
3. If the Restaurant is deleted, do the Drivers die? No, they stay in the fleet → **aggregation**.
4. Diamond at the whole → **hollow diamond on the Restaurant side**.

The line:

    Restaurant ◇━━━━━━━━━━ Driver

### Customer and Order multiplicity (UML class revision Q4)

"A Customer can place zero or many Orders; each Order belongs to exactly one Customer."

    Customer 1 ━━━━━━━━━━ * Order

How many orders per customer? Zero or many → `*` beside Order. How many customers per order? One → `1` beside Customer. Answer: `*` on the Order end, `1` on the Customer end.

### The ATM sequence diagram (Mid-sem Q7)

Account → Bank "active" is dashed with an open arrowhead → **return message** (the reply to `checkStatus()`). ATM's arrow looping to itself for `dispenseCash()` → **self message** (ATM calls its own method). Not async (that is solid with an open head), not destruction (an X), not inheritance (class diagrams only).

### Event booking: ER to tables (Guide 1.12, Lab 7)

Entities: ATTENDEE (attendeeId, name = first + last, dob, derived age, multivalued phone), VENUE (venueId, name, city), EVENT (eventId, title, date), SEAT (weak; partial key seatNo). Relationships: EVENT N —HELD AT— 1 VENUE (total participation on EVENT), ATTENDEE M —BOOKS— N EVENT (bookingDate, numTickets), VENUE —HAS— SEAT (identifying).

    Attendee(attendeeId PK, first_name, last_name, dob)          -- age not stored
    AttendeeContact(attendeeId FK, phone)        PK = (attendeeId, phone)
    Venue(venueId PK, name, city)
    Event(eventId PK, title, date, venueId FK → Venue)            -- 1:N, FK on N side
    Booking(attendeeId FK, eventId FK, bookingDate, numTickets)   PK = (attendeeId, eventId)
    Seat(venueId FK, seatNo, row)                PK = (venueId, seatNo)

## How it is asked

- **Symbol → meaning** (most common, 2 marks): "double-lined rectangle in Chen notation?" (Mid-sem Q2 → weak entity); "vertical dashed line from an object's box?" (Demo Q4, Re-exam Q6 → lifeline); "dashed ellipse?" (Re-exam Q7 → derived); "activation bar?" (→ object processing a message); "+, -, # before attributes?" (Milestone Q14 → visibility); "1..\*?" (Milestone Q18 → one or more); "how is a primary key shown?" (→ underlined).
- **Story → relationship and end**: Restaurant–Drivers (Mid-sem Q3, Quiz Contest Q1), Department–Professor (Demo Q5), University ◇— Department (Re-exam Q13), best example of aggregation (Contest 1 Q3 → College and Students, not Human–Heart, Book–Chapters, House–Rooms), hollow diamond at Order (Contest 1 Q4 → Order has-a Product), OrderProcessor uses PaymentGateway once (→ dependency), DeliveryOrder/PickupOrder extend Order (→ solid line, hollow triangle), Car and Bike → Vehicle with a triangle (Milestone Q2 → is-a).
- **Message types**: waits for payment → synchronous; background notification → asynchronous, solid line open head; AuthService calls its own validateToken() → arrow back to its own lifeline.
- **Cardinality and weak entities**: Student–Course → M:N (Demo Q6); CUSTOMER 1 —places— N ORDER (Contest 1 Q8); Professor teaches many Courses, each Course one Professor → 1:N; OrderItem with lineNumber unique only within an Order → weak entity with identifying relationship; grade → on the ENROLLS IN relationship.
- **Keys**: TRIP.driver_id → foreign key, enforces referential integrity (Contest 1 Q2).
- **Diagram relationships**: use case = what, sequence = how (sequence revision Q4).

## Exam recipe

1. **Relationship line:** is-a? → solid △ at parent. implements? → dashed △ at interface. keeps as field? → dies with whole? filled ◆ : hollow ◇, diamond at the whole. uses in one method? → dashed open arrow. else → plain line.
2. **Multiplicity:** for each end ask "how many of THIS class per one of the other?" and write it beside THIS class.
3. **Sequence arrow:** dashed vertical = lifeline; filled head = sync (waits); open head, solid = async; dashed back = return; loop = self; X = destroy; thin rectangle = activation.
4. **Chen shape:** doubled rectangle/diamond = weak entity / identifying relationship; double ellipse = multivalued; dashed ellipse = derived; underline = PK; dashed underline = partial key; double line = total participation.
5. **Cardinality:** say two sentences, one from each side; both "many" → M:N.
6. **ER → tables:** entity → table; composite → split; derived → drop; multivalued → own table; 1:N → FK on N; M:N → junction table, PK = both keys; weak → PK = owner key + partial key.

## Traps

- Diamond on the part's side → wrong. It always sits at the whole (owner).
- Filled vs hollow swapped → ask "does the part die with the whole?"
- Dashed + triangle for `extends` → wrong; dashed is only for interfaces (realization).
- A triangle read as has-a → wrong; a triangle is always is-a.
- Student–Course drawn as aggregation → it is a many-to-many association.
- Multiplicity at the wrong end → the number sits beside the class it counts.
- Dashed arrow read as asynchronous → dashed is a return; async is solid with an open head.
- Payment drawn async, or "Booking confirmed!" before the payment reply → ordering bug.
- «include» vs «extend» arrow directions: include base → included; extend extension → base.
- Double ellipse (multivalued) vs dashed ellipse (derived) mixed up.
- Double rectangle called a UML symbol → it is ER (weak entity).
- FK put on the 1 side of 1:N → a list in one cell; the FK goes on the N side.
- Storing a derived age, or a comma list of phones in one column.
- Methods drawn in an ER diagram → that would be a class diagram.

## Practice

1. A `Library` has `Book`s; when the library closes, its books are sold to other libraries. Which line, and where is the diamond?

<details><summary>Answer</summary>

Aggregation: the books survive the library. Hollow diamond at the Library end (the whole).

</details>

2. In a sequence diagram, `OrderService` sends `publishOrderPlaced()` to a message broker and immediately returns to the user. How is this message drawn?

<details><summary>Answer</summary>

Asynchronous message: solid line with an open arrowhead. The caller does not wait.

</details>

3. An `Employee` can have several `skills`, and each employee's `yearsOfService` is computed from the joining date. Which Chen shapes?

<details><summary>Answer</summary>

`skills` is multivalued: double ellipse. `yearsOfService` is derived: dashed ellipse (not stored; store the joining date).

</details>

4. Map to tables: AUTHOR (authorId, name) 1 —WRITES— N ARTICLE (articleId, title).

<details><summary>Answer</summary>

    Author(authorId PK, name)
    Article(articleId PK, title, authorId FK → Author)

1:N → the FK goes on the N side (Article). No new table.

</details>

5. STUDENT M —ENROLLS IN— N COURSE with attribute grade. Map to tables.

<details><summary>Answer</summary>

    Student(studentId PK, ...)
    Course(courseId PK, ...)
    Enrollment(studentId FK, courseId FK, grade)   PK = (studentId, courseId)

M:N → junction table with both keys and the relationship's own attribute.

</details>

6. A `Room` is numbered 101, 102 … inside each `Building`; room 101 exists in every building. How is Room drawn, and what is its table's key?

<details><summary>Answer</summary>

Weak entity (double rectangle) linked by an identifying relationship (double diamond); roomNo is a partial key (dashed underline). Table `Room(buildingId FK, roomNo, ...)`, PK = (buildingId, roomNo).

</details>

## One-day revision

- **Class box:** name → attributes → methods. + public, - private, # protected, ~ package; underlined = static; italic/«abstract» = abstract; «interface» = interface.
- **Lines:** generalization = solid + hollow △ at parent (extends). Realization = dashed + hollow △ (implements). Composition = filled ◆ at whole, part dies (House–Room). Aggregation = hollow ◇ at whole, part survives (Department–Professor, Restaurant–Drivers, College–Students). Association = plain line (Teacher–Student, Student–Course M:N). Dependency = dashed open arrow, brief use (Printer uses Document as a parameter).
- **Decision order:** is-a → implements → has-a (dies?) → uses once → knows.
- **Multiplicity:** `1`, `0..1`, `*`/`0..*`, `1..*`; beside the class it counts. Customer `1` —— `*` Order.
- **Sequence:** time downward; lifeline = dashed vertical; activation bar = busy; sync = solid filled head (waits); async = solid open head (continues); return = dashed back; self = loop; X = destroy; alt/opt/loop frames. Payment must be sync; confirm only after the reply.
- **Use case:** actor outside the boundary (primary left, secondary external system right); oval = goal; «include» always (base → included); «extend» optional (extension → base). Use case = what; sequence = how.
- **Chen ER:** rectangle entity; double rectangle weak entity; diamond relationship; double diamond identifying; ellipse attribute; underline PK; dashed underline partial key; double ellipse multivalued; dashed ellipse derived; sub-ellipses composite; double line total participation; 1/N/M cardinality. Grade goes on the relationship.
- **ER → tables:** entity → table; composite → split; derived → not stored; multivalued → own table (PK = owner key + value); 1:N → FK on N side; M:N → junction table, PK = both keys; weak → PK = owner key + partial key. FK enforces referential integrity.
- **Which diagram:** data → ER; classes/methods → class; order of calls → sequence; roles/features → use case.

## Two-hour revision

- Triangle at the parent: solid = extends, dashed = implements.
- Diamond at the whole: filled = dies with it (composition), hollow = survives (aggregation).
- Multiplicity beside the class it counts; `1..*` = one or more.
- Dashed vertical = lifeline; filled head = sync; open head = async; dashed back = return; loop = self.
- Double rectangle = weak entity; double ellipse = multivalued; dashed ellipse = derived; underline = PK.
- 1:N → FK on N side; M:N → junction table; FK = referential integrity.
- Real ones: Mid-sem Q2 (weak entity), Q3 (aggregation, hollow at Restaurant), Q7 (return + self); Demo Q4 (lifeline), Q5 (aggregation), Q6 (M:N).

## Thirty-minute revision

- △ points at the parent; dashed △ = interface.
- ◆ dies with the whole, ◇ survives; diamond at the owner.
- Count goes beside the class it counts.
- Dashed vertical = lifeline; dashed arrow back = return.
- Double rectangle = weak entity (ER, not UML).
- Dashed ellipse = derived; double ellipse = multivalued.
- M:N = junction table; 1:N = FK on the N side.
