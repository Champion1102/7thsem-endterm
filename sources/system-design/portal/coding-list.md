# SDSE — All coding / assignment problems on the portal

Subject: Newton School of Technology'23 (RU) - System Design and Software Engineering (SDSE), subject hash te5l6ruv5mv7.
Extracted 13 Dec 2026. 51 unique problems across 10 contest assignments and 14 lecture/practice assignments.
Assignment URL pattern: https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/<assignment hash>
Difficulty is as the portal labels it (easy / medium / hard). Status: solved, opened (opened but not solved), not started.
Learner status: only Valid Rectangle and Student Result System are solved (in the Mid-Sem). Everything else is unsolved.

## A. Most exam-relevant LLD problems (with summaries)

| # | Problem | Pattern / principle | Difficulty | Where it appears (assignment hash) |
|---|---|---|---|---|
| 1 | Discount Processing System | Strategy + Factory | medium | Demo Contest S2 (9tveazmnr4r1), Mid-Sem Re-exam (wuut1fjna8ht) |
| 2 | Student Result System | SRP refactor | easy | Demo Contest S2 (9tveazmnr4r1), Mid-Sem Coding (lp8pgp5vn4i5), solved |
| 3 | Valid Rectangle | Class invariant | easy | Demo Contest S2 (9tveazmnr4r1), Mid-Sem Coding (lp8pgp5vn4i5), solved |
| 4 | Payment Processing System & Gateway | Factory + Singleton + Strategy | medium | Mid-Sem Coding (lp8pgp5vn4i5), not solved |
| 5 | Meta Social Media Platform | LSP refactor | easy | Mid-Sem Re-exam (wuut1fjna8ht), Placement Coding (5q900rqkr61y) |
| 6 | Traffic Light | Invariant / encapsulation | easy | Mid-Sem Re-exam (wuut1fjna8ht) |
| 7 | Real-time System Alerts | Observer + Singleton | hard | Milestone Contest (xt1ewqov9srq) |
| 8 | Cloud Storage Provider | Factory | medium | Contest-2 (5whsopt7c8xf), Practice LLD (oe8g5ezb3ui2) |
| 9 | Fix Notification Service | OCP refactor | medium | Practice LLD (oe8g5ezb3ui2) |
| 10 | Report Generation System | SRP refactor | medium | Practice LLD (oe8g5ezb3ui2) |
| 11 | Flight Booking System / Order Management System | DIP | medium / easy | LSP-ISP-DIP Post Class (olzzokvoqest) / SOLID In Class (td2rq6bh4q7d) |
| 12 | Ride Sharing Platform / Design Vehicle System | ISP | easy | olzzokvoqest / td2rq6bh4q7d |
| 13 | Temperature Adapter / Graphic System with Composite | Adapter / Composite | easy | Practice LLD, Composite-Adapter In Class (77q6lo3btqac) |
| 14 | Singleton & Factory – Theme Manager | Singleton + Factory | easy | Practice LLD, Post Class (ueb16zouqze5) |

Full statements of 1-3 are in demo-contest-coding-sections.md. Summaries:

1. **Discount Processing System** (Strategy + Factory): interface `DiscountStrategy.applyDiscount(int)`; `PercentageDiscount` (10% off, `Math.round(amount*0.90)`), `FlatDiscount` (−100), `NoDiscount`. `DiscountProcessor` holds a strategy (`setStrategy`, `calculateFinalAmount`). `DiscountFactory.getStrategy(type)` maps PERCENTAGE/FLAT/NONE and throws `IllegalArgumentException("Invalid discount type")`. Input: q lines `DISCOUNT amount type`.
2. **Student Result System** (SRP): split a god-class `Student` into `Student` (data + getters), `ResultCalculator` (`calculateTotal`, `calculatePercentage` = sum/3.0), `ResultPrinter` (`printResult(student,total,pct)` prints Name/Total/Percentage to 2 dp), and `StudentResult` (default constructor creates calculator+printer; `generateResult` only coordinates).
3. **Valid Rectangle** (invariant): `Rectangle(int length, int width)`; both must be > 0, else the constructor throws `IllegalArgumentException("Invalid dimensions")`; `int area()`.
4. **Payment Processing System & Gateway** (Factory + Singleton + Strategy): `PaymentMethod.pay(int)` returns "Paid {amount} using Credit Card/UPI/Wallet" for `CreditCardPayment`, `UPIPayment`, `WalletPayment`. `PaymentFactory.getPaymentMethod(type)` maps CARD/UPI/WALLET, else throws `IllegalArgumentException("Invalid payment method")`. `PaymentGateway` is a Singleton (`static getInstance()`), `processPayment(amount,type)` uses the factory and returns the string. Input: q lines `PAY amount type`.
5. **Meta Social Media Platform** (LSP): `MetaPlatform` forces `startLiveStream()` on WhatsApp, which throws. Refactor: `MetaPlatform.postContent`; `LiveStreamPlatform extends MetaPlatform` adds `startLiveStream`; Facebook/Instagram extend `LiveStreamPlatform`; WhatsApp extends `MetaPlatform` only; `MetaService.post(MetaPlatform,…)` and `startLive(LiveStreamPlatform,…)`. No subclass may throw for an unsupported inherited operation.
6. **Traffic Light** (invariant): a String color that is only RED/GREEN/YELLOW; `changeTo(newColor)` updates only for a valid color, otherwise throws `IllegalArgumentException("Invalid color")` and leaves the state unchanged; `getColor()`.
7. **Real-time System Alerts** (Observer + Singleton): `Subscriber` (name, `notify(alertType, severity)` returns "Notify {name}: {alertType} {severity}"). `AlertCenter` singleton via `static accessCenter()`; `subscribe` (ignore duplicate names), `unsubscribe(name)`, `publish` returns messages in subscription order (a resubscriber goes to the end), `reset()`. Commands: ACCESS/SUB/UNSUB/PUBLISH/RESET; prints "No subscribers" when empty.
8. **Cloud Storage Provider** (Factory): `CloudStorage` interface (upload/download/delete) implemented by Google Drive, Amazon S3 and Azure Blob providers; a `CloudStorageFactory` only creates the right provider, so the client never depends on concrete classes.
9. **Fix Notification Service** (OCP): replace if/else in `send()` with a `Notifier` interface and `EmailNotifier`/`SmsNotifier`/`PushNotifier`/`WhatsAppNotifier` printing "Email: <msg>" and so on; `NotificationService` coordinates via the interface, so adding a type means adding a class.
10. **Report Generation System** (SRP): split `ReportGenerator` into `DataFetcher.fetchData(source)` (returns "raw data from " + source), `HtmlFormatter.formatHtml(data)` (returns the data unchanged), a `FileWriter` that saves, plus a coordinator.
11. **DIP pair**: *Flight Booking System*: `BookingService` depends only on the interfaces `BookingRepository.save`, `Inventory.reserve`, `PaymentGateway.charge` and `Notifier.send`, injected rather than created with `new`. *Order Management System*: `Database` interface (`save`, `findById`) with `MySQLDatabase` and `MockDatabase`, injected into `OrderService`.
12. **ISP pair**: *Ride Sharing Platform* splits a fat `UberPartner` into `OnlinePartner`/`RideCapable`/`FoodDeliveryCapable`/`FreightCapable`. *Design Vehicle System*: `Vehicle.startEngine()`, `Refuelable.refuel()`, `Chargeable.charge()`; PetrolCar/ElectricCar/HybridCar implement only what they support.
13. **Adapter / Composite**: *Temperature Adapter*: `TemperatureService.getTemperature(city)` in Celsius; `FahrenheitAdapter` and `KelvinAdapter` wrap `FahrenheitAPI.getTemperatureF` and `KelvinAPI.getTemperatureK` and convert. *Graphic System*: `Graphic.draw()`; leaves Circle ("Drawing Circle") and Square; `GraphicGroup` holds children (including other groups) and delegates draw().
14. **Theme Manager** (Singleton + Factory): `Theme.apply()`; LightTheme/DarkTheme; `ThemeFactory.createTheme("light"|"dark")`; `ThemeManager` singleton with a private static instance, `setTheme`, and an apply method.

## B. Contest assignments (10)

### System Design Demo Contest - Section 4 (Coding) — eyf3wo2rzzxt (10-12 Dec 2026)
| Problem | Type | Difficulty | Topics | Status |
|---|---|---|---|---|
| HLD Diagram Question (Instagram-like photo app) | Subjective (AI) | easy | HLD | opened |

### System Design Demo Contest - Section 3 (Coding) — nwqsc8so1drz (10-12 Dec 2026)
All are short subjective HLD answers, easy, status opened: Vertical and Horizontal Scaling; Load Balancing Algorithms; Content Delivery Network; Cache Aside; Stateless Server; Write-Through and Write-Back Caching; Database Replication (medium); CAP; Consistent Hashing; Message Queue.

### System Design Demo Contest - Section 2 (Coding) — 9tveazmnr4r1 (10-12 Dec 2026)
| Problem | Difficulty | Topics | Status |
|---|---|---|---|
| Valid Rectangle | easy | Classes & Objects (invariant) | opened |
| Student Result System | easy | SRP | opened |
| Discount Processing System | medium | Strategy (+ Factory) | opened |

### SDSE Contest Placement Coding — 5q900rqkr61y (4 Dec 2026)
| Meta Social Media Platform | easy | LSP | not started |
|---|---|---|---|
| Caching and Its Advantages (subjective: "What is caching, and how does it improve system performance?") | easy | Caching | not started |

### SDSE Contest-2 Examination — 5whsopt7c8xf (30 Oct 2026)
| Problem | Difficulty | Topics | Status |
|---|---|---|---|
| Jerry's Cheese Vault (TypeScript; constructor validations: "Invalid owner", "Invalid cheeseCount", "Invalid capacity", "Vault overflow"; addCheese and other methods) | easy | Classes & Objects, OOP in TS, Constructors & invariants | not started |
| Medical Services (abstract `MedicalService` with `calculateBill()`; Consultation, LabTest, Surgery bills) | medium | Abstraction | not started |
| Cloud Storage Provider | medium | Factory | not started |

### SDSE Mid-Semester Re-examination for Practice | Coding — wuut1fjna8ht (29 Oct 2026)
| Traffic Light | easy | Constructors & invariants | not started |
|---|---|---|---|
| Meta Social Media Platform | easy | LSP | not started |
| Discount Processing System | medium | Strategy | not started |

### SDSE Mid-Semester Examination | Coding (30 marks) — lp8pgp5vn4i5 (15 Oct 2026)
| Problem | Difficulty | Topics | Status |
|---|---|---|---|
| Valid Rectangle | easy | Classes & Objects | solved (40/40 XP) |
| Student Result System | easy | SRP | solved (40/40 XP) |
| Payment Processing System & Gateway | medium | Factory, Singleton, Strategy | opened, not solved (0/80) |

### System Design Milestone Contest - Coding — xt1ewqov9srq (3 Oct 2026)
| Problem | Difficulty | Topics | Status |
|---|---|---|---|
| Bank Transfers and Account Merging (Account and Ledger with an ArrayList; openAccount, transfer prints FAILED on insufficient funds, merge) | easy | Classes & Objects | not started |
| FitTrack System (Workout; CalorieStrategy.calculate(duration) per workout type; separate storage and summary classes) | medium | SOLID (SRP+OCP+Strategy) | not started |
| Real-time System Alerts | hard | Observer, Singleton | not started |

### System Design Milestone Contest 1 - Coding — ixb5m6vzb7nl (23 Sep 2026)
| Problem | Difficulty | Topics | Status |
|---|---|---|---|
| Jerry's Cheese Vault | easy | Constructors & invariants (TS) | not started |
| Multi Authentication System (AuthProvider interface; Google, GitHub and Email providers chosen by a registration key, no if/else) | medium | OCP | not started |
| Hogwarts House Cup Scoreboard (single shared HouseCup: addPoints, getScore, resetScores, accessScoreboard) | hard | Singleton | not started |

### SDSE Contest -1 | Coding (70 marks) — zx8fuv24gz1z (18 Sep 2026)
| Problem | Difficulty | Topics | Status |
|---|---|---|---|
| Track Food Delivery (fix `DeliveryOrder.updateStatus`; only PLACED → PREPARING → OUT_FOR_DELIVERY → DELIVERED in order) | easy | Constructors & invariants | not started |
| Courier Service At Lowest Price (Carrier interface: name, and quote(weight, distance) returning −1 if the carrier cannot take it; capacity shrinks; ShippingService books the cheapest) | medium | Interfaces, Abstraction, Encapsulation | not started |

## C. Lecture / practice assignments (14)

| Assignment (hash) | Problems (difficulty; topic) |
|---|---|
| Practice Questions - LLD (oe8g5ezb3ui2), 28 Oct | Battery in a Cycle (easy; Polymorphism, Composition); Jerry's Cheese Vault (easy; invariants); Bank Transfers and Account Merging (easy; Classes & Objects); Fix Notification Service (medium; OCP); Singleton & Factory – Theme Manager (easy; Factory, Singleton); Temperature Adapter for Weather APIs (easy; Adapter); Cloud Storage Provider (medium; Factory); Medical Services (medium; Abstraction); Graphic System with Composite Pattern (easy; Composite); Report Generation System (medium; SRP); BookMyShow Loyalty Program (hard; DIP: inject the reward calculator, tier calculator, store and audit logger into LoyaltyProcessor); Uber Ride (medium; Inheritance: UberGo, UberXL and UberBlack override calculateFare() using base fare, distance, duration and surge) |
| SDSE - In Class Revision (kqrycf3689ah), 5 Oct | Scoreboard Showdown (easy; Classes & Objects: addPoints prints "Invalid player" for an unknown name); Medical Services (medium; Abstraction) |
| Composite Design Pattern, Adapter - In Class (77q6lo3btqac), 28 Sep | Graphic System with Composite Pattern (easy); Temperature Adapter for Weather APIs (easy) |
| Design Patterns, Singleton, Factory - Post Class (ueb16zouqze5), 22 Sep | Singleton & Factory Pattern – Theme Manager (easy) |
| Design Patterns, Singleton, Factory - In Class (vr6ttxf6x9qi), 21 Sep | Apple Payment Processing System (medium; Factory + Singleton: a factory creates ApplePay, Credit Card or UPI; PaymentManager is a singleton that tracks activity) |
| LSP, ISP, DIP - Post Class (olzzokvoqest), 16 Sep | Ride Sharing Platform (easy; ISP); Flight Booking System (medium; DIP) |
| SOLID Principles, SRP, OCP - In Class (td2rq6bh4q7d), 16 Sep | Design Vehicle System (easy; ISP); Order Management System (easy; DIP) |
| SOLID Principles, SRP, OCP - In Class (on12bjxh4lr3), 14 Sep | Traffic Signal System (easy; OCP: one class per signal with a registry, no edits to existing code); User Registration DataBase (medium; SRP: User, PasswordHasher returns "hashed_"+pw, singleton UserRepository with a duplicate check, plus an email or registration service) |
| Abstraction, Interface in Java - Post Class (try6pmd875gg), 31 Aug | Medical Services (medium; Abstraction); Emergency Management (medium; Interface: AlertChannel.sendAlert for SMS, Email and Push) |
| Abstraction, Interface in Java - In Class (4wqjyikbfuaw), 31 Aug | Shape Inspector (easy; abstract Shape with getArea and getName, Printable.describe, Circle and Rectangle) |
| Encapsulation … Method Overloading - Post Class (8gs67w6e6uv2), 26 Aug | Multi-Mode Payment System (medium; overriding pay() in CashPayment and CardPayment); Cashier at Counter (hard; five overloaded bill(...) methods, a per-account ledger, WALK-IN, a loyalty rule) |
| Encapsulation … - In Class (ksx3zxln6tff), 26 Aug | Battery in a Cycle (easy; inheritance vs composition); Speaking Animals (easy; overriding speak()) |
| Inheritance - Post Class (ankmjluyedfd), 24 Aug | Area of Shape and Circle (easy; Shape.area() overridden by Circle as 3.14*r*r) |
| OOP in Java, Classes & Objects … - Post Class (czkaxez0s84i), 19 Aug | Scoreboard Showdown (easy); Song Library (easy; ArrayList, swapSongs, a StringBuilder playlist joined by " -> ", removeSong); Bank Transfers and Account Merging (easy) |

Patterns with no dedicated coding problem on the portal: Decorator, Template Method (Decorator appears only as a distractor option in quizzes).
