# 16 · LLD coding round

> Sources: Coding Guide C.1–C.9 (`p4_coding.html`), demo contest Section 2 (Discount Processing, Student Result, Valid Rectangle), mid-sem coding paper (Valid Rectangle, Student Result, Payment Processing System & Gateway), mid-sem re-exam coding (Traffic Light, Meta Social Media Platform, Discount Processing), portal coding list (51 problems).
> Exam weight evidence: 30 of 100 marks. The demo had three problems: Strategy + Factory (medium), an SRP (Single Responsibility Principle) refactor (easy) and a class invariant (easy). The final paper reuses these shapes with new names.

## Big picture

The coding round gives you three small LLD (low-level design) problems. Each comes with a statement in Java words, a given `main` (the driver code) and sample input and output. The logic is always a few lines. Marks are lost on four things: a wrong class or method name, a wrong exception message, wrong rounding and a wrong output format, because the portal compares your printed text with the expected text character by character.

> **Analogy:** the airport gate. The name on your ticket must match your ID card exactly; one extra letter and you do not board, even though everyone can see it is you. The checker is that gate officer.

> **Yaad rakho:** pehle main padho, phir likho. Names, message, rounding, format.

## Concepts

### Reading the driver code and the exact output format

- The **driver code** is the given `main` (in Python, the block at the bottom of the file). It reads input, creates your objects, calls your methods and prints what they return. It was written before your code, so it decides every name.
- From each driver line, read off a requirement. From the Discount driver:

        DiscountProcessor p = new DiscountProcessor();          // class DiscountProcessor, no-arg constructor
        p.setStrategy(DiscountFactory.getStrategy(t[2]));       // static getStrategy(String) in DiscountFactory
        System.out.println(p.calculateFinalAmount(amount));     // int calculateFinalAmount(int), returns, does not print
        } catch (IllegalArgumentException e) {                  // throw exactly this type
            System.out.println(e.getMessage());                 // your message IS the output line

- A **method signature** is the name, parameter types and return type. Copy them; do not improve them.
- The **exception message** is the text you pass to the exception; the driver prints it, so it is part of the output.
- The **exact output** is the expected text: same words, capitals, spaces and decimal places. `80.0` ≠ `80.00`; `Total : 240` ≠ `Total: 240`; `Invalid Discount Type` ≠ `Invalid discount type`.
- If the driver is commented out at the bottom, uncomment it, or write a `main` that reads the stated input format.
- Exam tip: the checker can also inspect your classes' method names automatically (a reflection check), so keep the statement's names exactly.

### Strategy + Factory problems (Discount, Payment)

- Shape: an interface, one class per rule, a **context class** that holds a strategy in a private field of the interface type and delegates to it, and a **static factory method** that maps a type word to an object and throws for an unknown word.
- Why: an if-else chain on the type word must be edited for every new rule, breaking OCP (Open/Closed Principle). With Strategy you add one class; the context never changes.
- Discount: `PercentageDiscount` → `(int) Math.round(amount * 0.90)`, `FlatDiscount` → `amount - 100`, `NoDiscount` → `amount`; `DiscountFactory.getStrategy(type)` maps PERCENTAGE / FLAT / NONE and throws `IllegalArgumentException("Invalid discount type")`.
- Payment Processing System & Gateway (mid-sem): the same skeleton plus a Singleton. `PaymentMethod.pay(int)` returns a String `"Paid {amount} using Credit Card"` / `UPI` (Unified Payments Interface) / `Wallet`; `PaymentFactory.getPaymentMethod(type)` maps CARD / UPI / WALLET, else `"Invalid payment method"`; `PaymentGateway` has a **private constructor**, a private static instance and `static getInstance()`.
- Exam tip: never return `null` from the factory. Throw in the default branch.

### SRP split problems (Student Result)

- SRP: a class should have one **reason to change**. The given `Student` stores data, calculates and prints: three reasons.
- Split: `Student` (fields, constructor, getters only), `ResultCalculator` (`calculateTotal`, `calculatePercentage` = total / 3.0), `ResultPrinter` (`printResult(student, total, percentage)` prints three lines), `StudentResult` (default constructor creates the calculator and the printer; `generateResult` only calls them).
- A **coordinator** is a class whose methods only call other objects: no arithmetic, no printing. "Should not contain calculation or printing logic" means exactly this.
- **Integer division:** in Java `241 / 3` is `80`. Write `/ 3.0`.
- **Format specifier:** `%.2f` prints exactly two digits after the point: `String.format("%.2f", p)` or `printf("%.2f%n", p)`; Python `f"{p:.2f}"`.
- Same shape: Report Generation (fetch / format / save), invoices, payroll.

### Invariant and validation problems (Valid Rectangle)

- An **invariant** is a rule about an object's fields that holds for its whole life (length > 0 and width > 0).
- Protect it in the constructor: check first, throw with the exact message, assign only valid values; keep the fields `private final`.
- "Strictly positive" / "less than or equal to 0 is invalid" → the check is `<= 0`, not `< 0`.
- Python raises `ValueError`, because the Python driver catches `ValueError` (there is no `IllegalArgumentException` in Python).
- Same shape: Traffic Light (only RED / GREEN / YELLOW, else `"Invalid color"`, state unchanged), bank account (no negative deposit), Jerry's Cheese Vault.

### Java and Python syntax for OOP

| Need | Java | Python |
|---|---|---|
| Interface | `interface Shape { double area(); }` | `class Shape:` + `def area(self): raise NotImplementedError` (or an **abstract base class**: inherit `ABC`, `@abstractmethod`) |
| Implement | `class Sq implements Shape { public double area() {...} }` | `class Sq(Shape):` |
| Constructor | `Sq(int s) { this.s = s; }` | `def __init__(self, s): self.s = s` |
| Static method | `static DiscountStrategy get(String t)` | `@staticmethod` above `def get(t):` |
| Throw | `throw new IllegalArgumentException("msg");` | `raise ValueError("msg")` |
| Catch | `catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }` | `except ValueError as e: print(e)` |
| Round to int | `(int) Math.round(x)` | `int(x + 0.5)` (not `round()`) |
| 2 decimals | `String.format("%.2f", p)` | `f"{p:.2f}"` |
| Compare strings | `type.equals("FLAT")` | `type == "FLAT"` |

- **Truncation:** `(int) x` and Python `int(x)` drop the decimals (904.5 → 904).
- **Banker's rounding:** Python `round()` sends an exact .5 to the even neighbour: `round(904.5)` = 904, `round(2.5)` = 2. Java `Math.round` sends .5 up (905).

## Worked examples

### Discount Processing System (demo Section 2, medium)

Java:

    import java.util.*;

    interface DiscountStrategy {
        int applyDiscount(int amount);
    }
    class PercentageDiscount implements DiscountStrategy {
        public int applyDiscount(int amount) { return (int) Math.round(amount * 0.90); }
    }
    class FlatDiscount implements DiscountStrategy {
        public int applyDiscount(int amount) { return amount - 100; }
    }
    class NoDiscount implements DiscountStrategy {
        public int applyDiscount(int amount) { return amount; }
    }
    class DiscountFactory {
        static DiscountStrategy getStrategy(String type) {
            switch (type) {
                case "PERCENTAGE": return new PercentageDiscount();
                case "FLAT":       return new FlatDiscount();
                case "NONE":       return new NoDiscount();
                default: throw new IllegalArgumentException("Invalid discount type");
            }
        }
    }
    class DiscountProcessor {
        private DiscountStrategy strategy;
        void setStrategy(DiscountStrategy strategy) { this.strategy = strategy; }
        int calculateFinalAmount(int amount) { return strategy.applyDiscount(amount); }
    }
    public class Main {
        public static void main(String[] args) {
            Scanner sc = new Scanner(System.in);
            int q = Integer.parseInt(sc.nextLine().trim());
            DiscountProcessor p = new DiscountProcessor();
            for (int i = 0; i < q; i++) {
                String[] t = sc.nextLine().trim().split("\\s+");
                int amount = Integer.parseInt(t[1]);
                try {
                    p.setStrategy(DiscountFactory.getStrategy(t[2]));
                    System.out.println(p.calculateFinalAmount(amount));
                } catch (IllegalArgumentException e) {
                    System.out.println(e.getMessage());
                }
            }
        }
    }

Python (run on the sample: prints 900, 400, 750, Invalid discount type):

    class DiscountStrategy:
        def applyDiscount(self, amount):
            raise NotImplementedError

    class PercentageDiscount(DiscountStrategy):
        def applyDiscount(self, amount):
            return int(amount * 0.90 + 0.5)

    class FlatDiscount(DiscountStrategy):
        def applyDiscount(self, amount):
            return amount - 100

    class NoDiscount(DiscountStrategy):
        def applyDiscount(self, amount):
            return amount

    class DiscountFactory:
        @staticmethod
        def getStrategy(type):
            if type == "PERCENTAGE": return PercentageDiscount()
            if type == "FLAT": return FlatDiscount()
            if type == "NONE": return NoDiscount()
            raise ValueError("Invalid discount type")

    class DiscountProcessor:
        def __init__(self):
            self.strategy = None
        def setStrategy(self, strategy):
            self.strategy = strategy
        def calculateFinalAmount(self, amount):
            return self.strategy.applyDiscount(amount)

    q = int(input())
    p = DiscountProcessor()
    for _ in range(q):
        _, amt, typ = input().split()
        try:
            p.setStrategy(DiscountFactory.getStrategy(typ))
            print(p.calculateFinalAmount(int(amt)))
        except ValueError as e:
            print(e)

Sample trace:

| Input | Strategy | Computation | Output |
|---|---|---|---|
| DISCOUNT 1000 PERCENTAGE | PercentageDiscount | 1000 × 0.90 = 900.0 → 900 | 900 |
| DISCOUNT 500 FLAT | FlatDiscount | 500 − 100 | 400 |
| DISCOUNT 750 NONE | NoDiscount | 750 | 750 |
| DISCOUNT 800 CASH | (factory throws) | — | Invalid discount type |

Rounding check (new example): 1005 × 0.90 = 904.5 → Java `Math.round` 905, Python `int(x + 0.5)` 905, Python `round()` 904 ✗, `(int)` cast 904 ✗.

### Student Result System (demo Section 2 and mid-sem, easy)

    class Student {
        private String name;
        private int marks1, marks2, marks3;
        Student(String name, int m1, int m2, int m3) {
            this.name = name; this.marks1 = m1; this.marks2 = m2; this.marks3 = m3;
        }
        String getName() { return name; }
        int getMarks1() { return marks1; }
        int getMarks2() { return marks2; }
        int getMarks3() { return marks3; }
    }
    class ResultCalculator {
        int calculateTotal(Student s) { return s.getMarks1() + s.getMarks2() + s.getMarks3(); }
        double calculatePercentage(Student s) { return calculateTotal(s) / 3.0; }
    }
    class ResultPrinter {
        void printResult(Student s, int total, double percentage) {
            double p = Math.round(percentage * 100.0) / 100.0;
            System.out.println("Name: " + s.getName());
            System.out.println("Total: " + total);
            System.out.println("Percentage: " + String.format("%.2f", p));
        }
    }
    class StudentResult {
        private ResultCalculator calculator;
        private ResultPrinter printer;
        StudentResult() {
            calculator = new ResultCalculator();
            printer = new ResultPrinter();
        }
        void generateResult(Student student) {
            int total = calculator.calculateTotal(student);
            double pct = calculator.calculatePercentage(student);
            printer.printResult(student, total, pct);
        }
    }

Python printer and calculator (the rest mirrors Java with `self`):

    class ResultCalculator:
        def calculateTotal(self, s):
            return s.getMarks1() + s.getMarks2() + s.getMarks3()
        def calculatePercentage(self, s):
            return self.calculateTotal(s) / 3.0

    class ResultPrinter:
        def printResult(self, s, total, pct):
            print(f"Name: {s.getName()}")
            print(f"Total: {total}")
            print(f"Percentage: {pct:.2f}")

Sample `Rahul / 80 75 85` → `Name: Rahul`, `Total: 240`, `Percentage: 80.00`. With marks 80 80 81 (total 241) it must print `Percentage: 80.33`; `/ 3` would print `80.00`.

### Valid Rectangle (demo Section 2 and mid-sem, easy)

    class Rectangle {
        private final int length, width;
        Rectangle(int length, int width) {
            if (length <= 0 || width <= 0)
                throw new IllegalArgumentException("Invalid dimensions");
            this.length = length;
            this.width = width;
        }
        int area() { return length * width; }
    }

    class Rectangle:
        def __init__(self, length, width):
            if length <= 0 or width <= 0:
                raise ValueError("Invalid dimensions")
            self.length = length
            self.width = width
        def area(self):
            return self.length * self.width

`5 10` → `50`; `4 -1` → `Invalid dimensions`; `0 7` → `Invalid dimensions` (with a wrong `< 0` check it prints `0`).

### Payment Processing System & Gateway (mid-sem coding, medium)

    interface PaymentMethod { String pay(int amount); }
    class CreditCardPayment implements PaymentMethod {
        public String pay(int amount) { return "Paid " + amount + " using Credit Card"; } }
    class UPIPayment implements PaymentMethod {
        public String pay(int amount) { return "Paid " + amount + " using UPI"; } }
    class WalletPayment implements PaymentMethod {
        public String pay(int amount) { return "Paid " + amount + " using Wallet"; } }
    class PaymentFactory {
        static PaymentMethod getPaymentMethod(String type) {
            if (type.equals("CARD"))   return new CreditCardPayment();
            if (type.equals("UPI"))    return new UPIPayment();
            if (type.equals("WALLET")) return new WalletPayment();
            throw new IllegalArgumentException("Invalid payment method");
        }
    }
    class PaymentGateway {
        private static PaymentGateway instance;
        private PaymentGateway() {}
        static PaymentGateway getInstance() {
            if (instance == null) instance = new PaymentGateway();
            return instance;
        }
        String processPayment(int amount, String type) {
            return PaymentFactory.getPaymentMethod(type).pay(amount);
        }
    }

`PAY 200 UPI` → `Paid 200 using UPI`; `PAY 10 CASH` → `Invalid payment method`. Python singleton: class attribute `_instance = None` and a `@staticmethod getInstance()` that creates it once.

### Meta Social Media Platform (re-exam and placement, LSP refactor)

    abstract class MetaPlatform { abstract void postContent(String content); }
    abstract class LiveStreamPlatform extends MetaPlatform { abstract void startLiveStream(); }
    class Facebook  extends LiveStreamPlatform { ... }
    class Instagram extends LiveStreamPlatform { ... }
    class WhatsApp  extends MetaPlatform { ... }          // no live stream, no exception
    class MetaService {
        void post(MetaPlatform p, String c)  { p.postContent(c); }
        void startLive(LiveStreamPlatform p) { p.startLiveStream(); }
    }

Rule (LSP, Liskov Substitution Principle): never override a method just to throw; move the capability into a narrower parent (as Bird / FlyingBird).

## How it is asked

- **Demo contest Section 2** (and the final paper): three problems with driver code, statement in Java words, sample input/output, hidden test cases. Marks per hidden test, all-or-nothing on the printed text.
- Statement phrases map to code (Coding Guide C.6):

| The statement says | You write |
|---|---|
| "All X must implement this interface" | `interface X` (Python: parent class with `NotImplementedError` or `ABC`) |
| "Common code shared, some steps differ" / "cannot be instantiated" | `abstract class` |
| "should maintain a X" / has-a | a private field of type X + a setter or constructor parameter |
| "The constructor must create objects of A and B" | `this.a = new A();` inside the constructor |
| "returns the corresponding strategy" / "based on type" | static factory method with switch / if, throw in the default |
| "must always be greater than 0" / invariant | check in the constructor, throw before assigning |
| "should not contain calculation or printing logic" | a coordinator that only calls other objects |
| parameter has the same name as the field | `this.name = name;` / `self.name = name` |

- The portal has no Decorator or Template Method coding problem, so those two are MCQ-only.

## Exam recipe

1. Read the driver code first. Copy class names, method names, argument order, return types and the caught exception type (Java `IllegalArgumentException`, Python `ValueError`).
2. List the classes: one per bullet. Write empty shells.
3. Mark the interface, the implementations, and the context / coordinator.
4. Fill the methods. Use the statement's exact rounding formula and message.
5. If the driver is commented out, uncomment it or write a `main` for the stated input.
6. Run the sample. Compare every character. Then test one edge case: an amount ending in .5 (1005), a total not divisible by 3 (241), a zero side (0 7), an unknown type.

## Traps

- Wrong name or capital letter (`getstrategy`, `DiscountFactor`) → compile error → every test fails. Fix: copy from the driver.
- Message text differs (`Invalid Discount Type`, `Invalid dimensions!`) → test fails. Fix: copy from the statement.
- Throwing `RuntimeException` / `Exception` instead of `IllegalArgumentException` → not caught → crash. Python: raise `ValueError`.
- Factory returns `null` (Python `None`) → `NullPointerException` (`AttributeError`) in the processor → crash, message never printed. Fix: throw in the default.
- Python `round(904.5)` = 904 (banker's), Java gives 905. Fix: `int(x + 0.5)`. A bare `(int)` cast truncates.
- `Math.round` returns `long`: `return Math.round(...)` from an int method → "possible lossy conversion". Fix: `(int) Math.round(...)`.
- Interface method implemented without `public` → "attempting to assign weaker access privileges".
- More than one `public` class in the file → compile error. Only `Main` is public.
- `total / 3` (integer division) → `80.00` for 241. Fix: `/ 3.0`.
- `println(p)` prints `80.0`, not `80.00`. Fix: `String.format("%.2f", p)`.
- `< 0` instead of `<= 0` in the invariant → zero passes.
- Coordinator doing maths or printing, or `Student` still holding `calculateResult` → SRP marks lost.
- Comparing strings with `==` in Java → use `.equals`.
- Python: forgetting `self` as the first parameter or before a field.

## Practice

Portal practice list, ranked by exam likelihood (Coding Guide C.9). Links open the assignment page on the course portal (login needed); scroll to the question number and click Attempt Now.

1. [Discount Processing System — Mid-Sem Re-exam coding, Q3](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/wuut1fjna8ht) (Strategy + Factory, medium; also demo Section 2)
2. [Payment Processing System & Gateway — Mid-Sem coding, Q3](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/lp8pgp5vn4i5) (Factory + Singleton + Strategy, medium)
3. [Meta Social Media Platform — Mid-Sem Re-exam coding, Q2](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/wuut1fjna8ht) (LSP, easy; also Placement Coding 5q900rqkr61y)
4. [Traffic Light — Mid-Sem Re-exam coding, Q1](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/wuut1fjna8ht) (invariant, easy)
5. [Fix Notification Service — Practice Questions - LLD, Q4](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/oe8g5ezb3ui2) (OCP, medium)
6. [Report Generation System — Practice Questions - LLD, Q10](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/oe8g5ezb3ui2) (SRP twin of Student Result)
7. [Flight Booking System — LSP, ISP, DIP Post Class, Q2](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/olzzokvoqest) and [Order Management System — SOLID In Class, Q2](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/td2rq6bh4q7d) (DIP: constructor injection)
8. [Ride Sharing Platform — LSP, ISP, DIP Post Class, Q1](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/olzzokvoqest) and [Design Vehicle System — SOLID In Class, Q1](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/td2rq6bh4q7d) (ISP)
9. [Real-time System Alerts — Milestone Contest coding, Q3](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/xt1ewqov9srq) (Observer + Singleton, hard; if time allows)
10. [Graphic System with Composite Pattern, Q1, and Temperature Adapter, Q2 — Composite/Adapter In Class](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/77q6lo3btqac) (short; two patterns)
11. [Cloud Storage Provider, Q7, and Theme Manager, Q5 — Practice Questions - LLD](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/oe8g5ezb3ui2) (Factory, Singleton drills)
12. Already solved in the mid-sem, worth one re-run: [Valid Rectangle, Q1, and Student Result System, Q2 — Mid-Sem coding](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/lp8pgp5vn4i5)

Minimum set if short of time: 1–5.

Exam-style questions:

1. A driver contains `Shape s = ShapeFactory.create(parts[0]); System.out.println(s.area());` inside `catch (IllegalArgumentException e)`. Write the factory's declaration and its default branch.

<details><summary>Answer</summary>

    class ShapeFactory {
        static Shape create(String type) {
            switch (type) {
                // case "CIRCLE": return new Circle(); ...
                default: throw new IllegalArgumentException("<exact message from the statement>");
            }
        }
    }

Static (called on the class), String parameter, returns `Shape`, name `create` with a lowercase c, throws the caught type.

</details>

2. What does Python print for `int(1005 * 0.90 + 0.5)`, `round(1005 * 0.90)` and `int(1005 * 0.90)`? Which matches Java's `(int) Math.round(1005 * 0.90)`?

<details><summary>Answer</summary>

905, 904, 904. Only `int(x + 0.5)` matches Java's 905; `round()` is banker's rounding (904 is even) and `int()` truncates.

</details>

3. In Student Result, `generateResult` contains `double pct = total / 3.0;`. The output is correct. Is the solution correct?

<details><summary>Answer</summary>

No. The coordinator now calculates, which breaks SRP; the statement says StudentResult must not contain calculation logic. Call `calculator.calculatePercentage(student)` instead.

</details>

4. A Traffic Light class must hold only RED, GREEN or YELLOW; `changeTo(newColor)` throws `IllegalArgumentException("Invalid color")` for anything else and keeps the old color. Write `changeTo`.

<details><summary>Answer</summary>

    void changeTo(String newColor) {
        if (!newColor.equals("RED") && !newColor.equals("GREEN") && !newColor.equals("YELLOW"))
            throw new IllegalArgumentException("Invalid color");
        this.color = newColor;          // assign only after the check
    }

</details>

5. `int total = 242; double p = total / 3; System.out.printf("%.2f%n", p);` prints what?

<details><summary>Answer</summary>

`80.00`. `242 / 3` is integer division (80) before it is stored in the double. `total / 3.0` would print `80.67`.

</details>

## One-day revision

- **Round:** 3 problems, 30 marks, hidden tests compare printed text exactly. Logic is easy; names, messages, rounding and format lose marks.
- **Driver code:** the given `main`; read it first; it fixes class names, method signatures (name + parameter types + return type) and the caught exception type. `catch (IllegalArgumentException e) { println(e.getMessage()) }` → your exception message is the output line.
- **Routine:** driver → shells (one class per bullet) → mark interface / implementations / context or coordinator → fill with the given formula → main if missing → run the sample, compare every character.
- **Strategy + Factory (Discount):** `interface DiscountStrategy { int applyDiscount(int amount); }`; Percentage `(int) Math.round(amount * 0.90)`, Flat `amount - 100`, None `amount`; `DiscountProcessor` = context class (private interface field, `setStrategy`, `calculateFinalAmount` delegates); `DiscountFactory.getStrategy(type)` static, switch, `default: throw new IllegalArgumentException("Invalid discount type")`. Sample → 900 / 400 / 750 / Invalid discount type.
- **Payment Gateway:** same + Singleton: `private static PaymentGateway instance; private PaymentGateway() {}; static getInstance()`; `pay` returns `"Paid 200 using UPI"`; message `"Invalid payment method"`.
- **SRP (Student Result):** Student (data + getters), ResultCalculator (total, total / 3.0), ResultPrinter (3 lines, `%.2f`), StudentResult (constructor creates both; generateResult only calls). Rahul 80 75 85 → Name: Rahul / Total: 240 / Percentage: 80.00.
- **Invariant (Valid Rectangle):** `if (length <= 0 || width <= 0) throw new IllegalArgumentException("Invalid dimensions");` before assigning; `private final` fields; `area()` returns `length * width`. 5 10 → 50; 4 -1 and 0 7 → Invalid dimensions.
- **LSP (Meta):** MetaPlatform (postContent) ← LiveStreamPlatform (startLiveStream) ← Facebook, Instagram; WhatsApp extends MetaPlatform only.
- **Syntax pairs:** interface ↔ class + `NotImplementedError`/ABC; `implements` + `public` ↔ subclass; `this` ↔ `self`; `static` ↔ `@staticmethod`; `throw` ↔ `raise ValueError`; `catch` ↔ `except ValueError as e`; `.equals` ↔ `==`.
- **Rounding:** Java `(int) Math.round(x)` (half up); Python `int(x + 0.5)`; never `round()` (banker's: 904.5 → 904) or a bare cast (truncation).

## Two-hour revision

- Read the driver code first; copy names, signatures, exception type.
- Exact message strings: `Invalid discount type`, `Invalid dimensions`, `Invalid payment method`, `Invalid color`.
- Factory default branch throws; never returns null.
- `(int) Math.round(amount * 0.90)` / Python `int(amount * 0.90 + 0.5)`.
- `/ 3.0` and `%.2f` (Python `f"{p:.2f}"`).
- `<= 0` for "strictly positive"; check before assigning.
- `public` on interface methods; one public class; Python `self` and `ValueError`.
- Coordinator: only calls. Context class: private interface field + setter + delegate.

## Thirty-minute revision

- Driver first: names, signatures, caught exception.
- Messages copied exactly; output compared character by character.
- Factory: switch + `default: throw`.
- Java `(int) Math.round`; Python `int(x + 0.5)`, not `round()`.
- `/ 3.0` then `%.2f` → `80.00`.
- Invariant: `<= 0` → throw, then assign.
- Coordinator has no maths, no print.
- Python raises `ValueError`.
