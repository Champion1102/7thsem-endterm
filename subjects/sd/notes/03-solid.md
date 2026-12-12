# 03 · LLD 2 · SOLID principles

> Sources: Syllabus & Exam Guide "LLD 2 · SOLID" (smell/fix table and trap boxes); Practice Bank A.14–A.17; instructor's "SOLID Principles" student notes (Invoice, DiscountCalculator, Bird/Penguin, Worker/Robot, OrderService/EmailService); Demo contest Q7–Q9 and Section 2 (Student Result); Mid-sem Q5, Q16–Q18; re-exam Q2, Q4, Q16, Q18; portal quizzes "SOLID, SRP, OCP – Revision", "LSP, ISP, DIP – Revision", SDSE quiz contest Q3–Q5.
> Exam weight evidence: 3 demo MCQs (Q7 DIP definition, Q8 SRP, Q9 DIP + OCP), 4 mid-sem questions (Q5 OCP 2 marks, Q16 LSP 4 marks, Q17 OCP 4 marks, Q18 DIP 6 marks), 4 re-exam questions, and the demo coding problem Student Result (an SRP split, part of the 30-mark coding round).

## Big picture

SOLID is five rules for designing classes so that code stays cheap and safe to change. Each letter fixes one **code smell** (a warning sign in code that still works but will hurt to change): S = Single Responsibility, O = Open/Closed, L = Liskov Substitution, I = Interface Segregation, D = Dependency Inversion. The rules were popularised by Robert C. Martin ("Uncle Bob"). In the exam you are shown a snippet or a story and asked which principle is broken, or which change fixes it; in the coding round you are graded on SRP/OCP/DIP structure.

> **Analogy:** a restaurant where one person cooks, bills and cleans. Any change to billing stops the cooking. Give each job its own person and a change touches only that person.

> **Yaad rakho:** smell dekho, letter pehchano, refactor batao.

## Concepts

### Single Responsibility Principle (SRP)

- **Plain meaning:** a class should have only one **reason to change**, meaning one kind of change request from one group of people. It may have many methods.
- **Instructor's example** [SOLID notes p. 2]: `Invoice` has `calculateTotal()` (business rules), `print()` (presentation) and `saveToDatabase()` (storage): three reasons to change (tax rules, print format, database). Fix: `Invoice` (data + `getTotal()`), `InvoicePrinter`, `InvoiceRepository`. `new InvoicePrinter().print(new Invoice(1000, 180))` prints `Invoice total: 1180.0`.
- **Test:** "Who would ask me to change this class?" More than one kind of person → split.
- **Benefit:** each class can be tested alone and a change stays in one class (portal SRP/OCP revision Q4).
- **Exam tip:** SRP is *not* "one method per class" and *not* "one class per file". Judge by a single, cohesive reason to change (Demo Q8). Extracting methods that still share the same data and rules can just add coupling.

### Open/Closed Principle (OCP)

- **Plain meaning:** software should be open for extension but closed for modification: add new behaviour by writing a new class, not by editing tested code.
- **Smell:** an `if / else-if` (or `switch`) on a type string that you must edit for every new type.
- **Instructor's example** [SOLID notes pp. 3–4]: `DiscountCalculator.apply(type, price)` with `regular` → `price * 0.95`, `premium` → `price * 0.80`. Fix: `interface Discount { double apply(double price); }`, `RegularDiscount`, `PremiumDiscount`, and `Checkout.finalPrice(price, discount)` returning `discount.apply(price)`. A festival discount is a new class `FestivalDiscount` (`price * 0.70`); zero existing classes are edited. `finalPrice(1000, new PremiumDiscount())` → `800.0`; with `FestivalDiscount` → `700.0`.
- **Tools:** an interface plus polymorphism (this is the Strategy pattern's shape, block 04). A factory can pick the right class.
- **Exam tip:** "closed" does not mean "never edit for any reason" (Mid-sem Q5 option B); bug fixes are fine. One method per type inside the same class (`sendEmail()`, `sendSMS()`) is still an edit per type (Mid-sem Q17 option C).

### Liskov Substitution Principle (LSP)

- **Plain meaning:** objects of a child class must be usable wherever the parent is expected, without breaking the program.
- **Instructor's example** [SOLID notes pp. 4–5]: `Bird.fly()` prints "Flying"; `Penguin extends Bird` overrides `fly()` to throw `UnsupportedOperationException`. `release(Bird b) { b.fly(); }` is fine for a Bird and crashes for a Penguin.
- **Second example:** `Square extends Rectangle`. Code for a rectangle does `setWidth(5); setHeight(4);` and expects area 20; a Square sets both sides each time, so the area is 4 × 4 = 16.
- **Red flags:** a child that throws "not supported", does nothing where the parent does something, or needs an `instanceof` check before use.
- **Fix:** redesign the hierarchy. For birds: `Bird` keeps `eat()`; `interface Flyable { void fly(); }`; `Sparrow extends Bird implements Flyable`; `Penguin extends Bird` with `swim()`; `release(Flyable f)`. Passing a Penguin no longer compiles.
- **Exam tip:** the cue is "a method receives a Bird (the parent) and calls fly()" → LSP (Mid-sem Q16, commonly missed).

### Interface Segregation Principle (ISP)

- **Plain meaning:** clients should not be forced to depend on methods they do not use. Many small interfaces beat one **fat interface**.
- **Example** [SOLID notes p. 5; portal LSP-ISP-DIP Q5]: `interface Worker { work(); eat(); sleep(); }`. `Robot implements Worker` must write `eat()` and `sleep()`, left empty. Fix: `Workable`, `Eatable`, `Sleepable`; `Human` implements all three, `Robot` only `Workable`. A Java class can implement many interfaces, so splitting costs nothing.
- **Other forms:** `Printer` with `print()`, `scan()`, `fax()` and `BasicPrinter` leaving two empty; the portal's Vehicle System (`Refuelable`, `Chargeable`) and Ride Sharing (`RideCapable`, `FoodDeliveryCapable`) coding problems.
- **Exam tip:** empty bodies are still an ISP violation ("no exception, no problem" is wrong). "ISP is SRP applied to interfaces": like a class, an interface should have one focused purpose.

### Dependency Inversion Principle (DIP)

- **Plain meaning:** high-level modules (business rules, e.g. `OrderService`) should not depend on low-level modules (details, e.g. `EmailService`, `MySQLDatabase`); both should depend on abstractions (interfaces).
- **Smell:** `private EmailService service = new EmailService();` inside a business class: tight coupling. Switching to SMS (Short Message Service) means editing `OrderService`, and a unit test sends a real email.
- **Instructor's fix** [SOLID notes pp. 6–7]: `interface MessageService { void send(String msg); }`, `EmailService` and `SmsService` implement it, and `OrderService(MessageService service)` receives it (constructor injection). `new OrderService(new SmsService()).placeOrder()` prints `Order placed` then `SMS: Your order is confirmed`.

        BAD : OrderService ──new──▶ EmailService
        GOOD: OrderService ──▶ «interface» MessageService ◀── EmailService, SmsService

- **Exam tip:** DIP is the principle; dependency injection is the technique used to follow it. DIP makes OCP possible: new implementations plug in without editing high-level code (LSP-ISP-DIP Q4).

## Worked examples

### Student Result System (demo coding, SRP split)

Given a god class `Student` that stores data, calculates and prints. Write four classes [Demo contest Section 2]:

    class Student {                       // data only
        private String name; private int marks1, marks2, marks3;
        Student(String name, int m1, int m2, int m3) { ... }
        String getName() ... int getMarks1() ... int getMarks2() ... int getMarks3() ...
    }
    class ResultCalculator {              // maths only
        int calculateTotal(Student s) { return s.getMarks1() + s.getMarks2() + s.getMarks3(); }
        double calculatePercentage(Student s) { return (s.getMarks1() + s.getMarks2() + s.getMarks3()) / 3.0; }
    }
    class ResultPrinter {                 // printing only
        void printResult(Student s, int total, double pct) {
            System.out.println("Name: " + s.getName());
            System.out.println("Total: " + total);
            System.out.printf("Percentage: %.2f%n", pct);
        }
    }
    class StudentResult {                 // coordinator: only calls the others
        private ResultCalculator calc; private ResultPrinter printer;
        StudentResult() { calc = new ResultCalculator(); printer = new ResultPrinter(); }
        void generateResult(Student s) {
            int total = calc.calculateTotal(s);
            double pct = calc.calculatePercentage(s);
            printer.printResult(s, total, pct);
        }
    }

Input `Rahul` / `80 75 85` → `Name: Rahul`, `Total: 240`, `Percentage: 80.00` (240 / 3.0 = 80.0). With 80 75 86: total 241, 241 / 3.0 = 80.333… → `80.33`; dividing by `3` (int) would give 80 → `80.00`, a wrong answer.

### Mid-sem Q18 (6 marks): DIP refactor

`OrderService` has `private MySQLDatabase db = new MySQLDatabase();` and must support MySQL, MongoDB and PostgreSQL without being modified. Answer: create a `Database` interface, make each database implement it, and inject `Database` into `OrderService` (option B). Not "extend MySQLDatabase + if-else" (A: brings back the OCP chain), not three save methods (C), not a singleton (D: still one concrete class).

### Mid-sem Q16 (commonly missed): Penguin

`Penguin extends Bird` and its `fly()` throws. "A method receives a Bird object and calls fly() on it." Answer **C, LSP**: Penguin cannot safely substitute a Bird. D (ISP) is the trap: the code has no interface, and the story is a caller breaking on substitution.

### Demo Q9: airline payments (DIP + OCP)

`FlightBookingService` first creates `StripePayment` itself. To add providers without modifying the booking service: the service depends on a `PaymentGateway` interface and providers implement it (option C). Conditionals (A) are the OCP smell; creating provider objects inside the service (D) is the DIP smell.

## How it is asked

- **"Which principle is violated?"** with a snippet: if-else on type (OCP: mid-sem Q17, re-exam Q2, portal Shape/PaymentProcessor), Penguin or ReadOnlyList throwing (LSP: mid-sem Q16, re-exam Q16), Robot with empty `eat()` (ISP), `new MySQLDatabase()` in a service (DIP: LSP-ISP-DIP Q1). 2–4 marks each.
- **Definition questions:** OCP (mid-sem Q5), DIP (demo Q7, re-exam Q4: "both depend on abstractions"), LSP (SDSE quiz contest Q3: "a subtype should replace its parent type without breaking correctness"), SRP ("one reason to change, even with several methods").
- **"Which refactor best fixes it?"** (mid-sem Q17, Q18; demo Q9; LSP-ISP-DIP Q2: the Penguin's cleanest fix is a separate `Flyable` interface).
- **"Which improvement does this refactor show?"** (re-exam Q18: `AlertService` receiving a `MessageSender` in its constructor → DIP, not SRP).
- **Coding round:** Student Result (SRP) in the demo and mid-sem; portal practice: Report Generation (SRP), Fix Notification Service (OCP), Meta Social Media (LSP), Vehicle System / Ride Sharing (ISP), Order Management / Flight Booking (DIP).

## Exam recipe

1. Underline the story's key phrase ("requires editing existing code", "a method receives a Bird", "forced to implement", "without modifying OrderService").
2. Find the smell: several jobs → **S**; if-else on a type → **O**; child throws / does nothing → **L**; forced empty methods → **I**; `new ConcreteClass()` in a service → **D**.
3. If two letters fit, the story decides: caller breaks → L; class forced to write methods → I.
4. Pick the fix that removes that smell: split by job (+ coordinator); interface + one class per type; redesign the hierarchy (Flyable); split into role interfaces; interface injected through the constructor.
5. Coding SRP split: exact class and method names from the spec; coordinator only calls; `/ 3.0`; `printf("%.2f")`.

## Traps

- SRP ≠ one method per class; judge by reasons to change (Demo Q8, portal SRP Q3).
- Penguin: "which is violated" → **LSP**; "cleanest fix" → move `fly()` to a `Flyable` interface (an ISP-style split).
- Empty bodies are still an ISP violation.
- OCP vs DIP: OCP = add behaviour without edits (if-else smell); DIP = depend on an abstraction (`new` smell). An option saying "depend on an interface injected via constructor" = DIP.
- DIP ≠ dependency injection (principle vs technique). A singleton does not fix DIP.
- "Closed for modification" does not mean a class can never be edited (bug fixes are allowed).
- `fee()` with branches computes one thing: it is OCP, not SRP (re-exam Q2).
- Coding: integer division (`/ 3`) loses the decimals; maths inside the coordinator loses structure marks.

## Practice

1. A `Report` class fetches data, formats it as PDF and emails it. Which principle is broken and what is the fix?

<details><summary>Answer</summary>

SRP: three reasons to change (data source, format, delivery). Split into a data fetcher, a formatter and a sender, plus a coordinator that calls them in order.

</details>

2. `ElectricCar extends Car`, and its `refuel()` throws an exception. A method receives a `Car` and calls `refuel()`. Which principle?

<details><summary>Answer</summary>

LSP: a caller written for `Car` breaks when given the child. Fix: move `refuel()` into a `Refuelable` interface (and `charge()` into `Chargeable`) so only cars that can refuel promise to.

</details>

3. `class UserService { private MySQLDatabase db = new MySQLDatabase(); }` must later use MongoDB without editing `UserService`. Write the fixed shape.

<details><summary>Answer</summary>

    interface Database { void save(String data); }
    class MySQLDatabase implements Database { public void save(String d) { ... } }
    class MongoDatabase implements Database { public void save(String d) { ... } }
    class UserService {
        private final Database db;
        UserService(Database db) { this.db = db; }   // constructor injection (DIP)
    }
    new UserService(new MongoDatabase());

</details>

4. Student Result input `Asha` / `90 85 82`. Write the exact output.

<details><summary>Answer</summary>

    Name: Asha
    Total: 257
    Percentage: 85.67

(257 / 3.0 = 85.666…, rounded to 2 decimals.)

</details>

5. A `Printer` interface has `print()`, `scan()`, `fax()`; `BasicPrinter` leaves `scan()` and `fax()` empty. Is that fine since nothing throws?

<details><summary>Answer</summary>

No. It is an ISP violation: BasicPrinter is forced to implement methods it does not use. Split into `Printable`, `Scannable`, `Faxable`.

</details>

**Practise on the course portal** (login needed; open the assignment, scroll to the question number, click Attempt Now):

- [Student Result System (SRP): SDSE Mid-Semester Examination | Coding, Q2](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/lp8pgp5vn4i5)
- [Fix Notification Service (OCP): Practice Questions - LLD, Q4](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/oe8g5ezb3ui2)
- [Report Generation System (SRP): Practice Questions - LLD, Q10](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/oe8g5ezb3ui2)
- [Meta Social Media Platform (LSP): SDSE Mid-Semester Re-examination for Practice | Coding, Q2](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/wuut1fjna8ht)
- [Design Vehicle System (ISP): SOLID Principles, SRP, OCP - In Class, Q1](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/td2rq6bh4q7d)
- [Order Management System (DIP): SOLID Principles, SRP, OCP - In Class, Q2](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/td2rq6bh4q7d)
- [Ride Sharing Platform (ISP): LSP, ISP, DIP - Post Class, Q1](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/olzzokvoqest)
- [Flight Booking System (DIP): LSP, ISP, DIP - Post Class, Q2](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/olzzokvoqest)

## One-day revision

- **SOLID** = SRP, OCP, LSP, ISP, DIP (Robert C. Martin). Each letter fixes one smell.
- **SRP** (Single Responsibility): one reason to change. Invoice → Invoice + InvoicePrinter + InvoiceRepository. Not "one method". Benefit: test alone, change stays in one class.
- **OCP** (Open/Closed): open for extension, closed for modification. if-else on type → `interface Discount` + one class per type; `Checkout.finalPrice(price, d)` never changes (1000 → 800.0 premium, 700.0 festival).
- **LSP** (Liskov Substitution): a child must work wherever the parent is expected. Penguin.fly() throws; Square changes height (5×4 expected 20, got 16). Red flags: throws, does nothing, needs instanceof. Fix: `Flyable` only for fliers.
- **ISP** (Interface Segregation): no forced unused methods. Worker{work,eat,sleep} → Workable/Eatable/Sleepable; Robot implements Workable only. Empty bodies still violate. ISP = SRP for interfaces.
- **DIP** (Dependency Inversion): high-level and low-level both depend on abstractions. `new EmailService()` inside OrderService → `MessageService` interface injected via constructor. DIP ≠ dependency injection; DIP enables OCP.
- **Coding SRP split:** Student (data), ResultCalculator (total, total/3.0), ResultPrinter (Name/Total/Percentage %.2f), StudentResult (coordinator only). Rahul 80 75 85 → 240, 80.00.

## Two-hour revision

- Smell → letter: several jobs S · if-else on type O · child throws L · forced empty methods I · `new Concrete()` in a service D.
- Penguin: violated → LSP (Mid-sem Q16, key C); cleanest fix → Flyable interface.
- DIP definition: "both depend on abstractions" (Demo Q7, key B). Fix: interface + constructor injection (Mid-sem Q18, key B; Demo Q9, key C).
- SRP: "single, cohesive reason to change" (Demo Q8, key A).
- OCP: "Notification interface with separate implementations" (Mid-sem Q17, key B).
- Coding: `/ 3.0`, `%.2f`, coordinator has no maths.

## Thirty-minute revision

- S one reason to change · O add classes, not if-else · L no throwing overrides · I small interfaces · D inject interfaces.
- "A method receives a Bird and calls fly()" → LSP, not ISP.
- Empty methods still break ISP.
- `new MySQLDatabase()` inside a service → DIP; fix = interface injected through the constructor.
- SRP is not "one method per class".
- Student Result: Name / Total / Percentage to 2 decimals, divide by 3.0.
