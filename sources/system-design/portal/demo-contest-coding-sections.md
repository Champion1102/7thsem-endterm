# System Design Demo Contest — Sections 2, 3, 4 (Coding / Subjective)

Released 10 Dec 2026, deadline 12 Dec 2026 12:00 PM IST. Section 1 is the quiz (see demo-contest-section1-quiz.md).
Learner status: none solved (0 XP in all three sections).
Note: Section 2 problems are the same as the Mid-Sem coding (Valid Rectangle, Student Result System) plus Discount Processing System from the Mid-Sem re-exam.

## Section 2 (Coding) — LLD
Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/9tveazmnr4r1

### Valid Rectangle
Coding, 30 marks (portal "easy", 40 XP). Topic: Classes & Objects (invariants).

Write a Rectangle class that models a rectangle with a strictly positive length and width.

Your class must have:
- State: Two int fields: length and width.
- Constructor: A constructor that takes length and width as parameters (in that order).
- Invariant: Both length and width must always be greater than 0. If either value is less than or equal to 0, the constructor must throw new IllegalArgumentException with the message: `Invalid dimensions`
- Behaviour: Implement an area() method that returns the area of the rectangle (length * width) as an int.

If the length or width is not positive, an exception should be thrown, and the output will display: `Invalid dimensions`

Task: You only need to implement the Rectangle class. The driver code for input/output and exception handling has already been provided.

Input: A single line containing two space-separated integers: length and width.
Output: If the values are valid, print the area of the rectangle. Otherwise, print Invalid dimensions.

Example:
```
Input
5 10
Output
50

Input
4 -1
Output
Invalid dimensions
```
Explanation: the width is negative, therefore the output is Invalid dimensions.

### Student Result System
Coding, 30 marks (portal "easy", 40 XP). Topic: SRP.

You are designing a Student Result System that must follow the Single Responsibility Principle (SRP). You have been given this Student class:

```java
class Student {
    String name;
    int marks1;
    int marks2;
    int marks3;

    Student(String name, int marks1, int marks2, int marks3) {
        this.name = name;
        this.marks1 = marks1;
        this.marks2 = marks2;
        this.marks3 = marks3;
    }

    void calculateResult() {
        int total = marks1 + marks2 + marks3;
        double percentage = total / 3.0;

        System.out.println("Name: " + name);
        System.out.println("Total: " + total);
        System.out.printf("Percentage: %.2f%n", percentage);
    }

    void printResult() {
        System.out.println("Result generated for: " + name);
    }
}
```

The given Student class violates SRP because one class is doing multiple tasks: storing student information, calculating the result, and printing the result. Refactor the code by creating separate classes where each class has only one responsibility.

- **Student** — Responsibility: store student information.
  - Fields: `String name`, `int marks1`, `int marks2`, `int marks3`
  - Constructor: `Student(String name, int marks1, int marks2, int marks3)` initialises all four fields.
  - Getters: `String getName()`, `int getMarks1()`, `int getMarks2()`, `int getMarks3()`.
- **ResultCalculator** — Responsibility: calculate the student's result.
  - `int calculateTotal(Student student)` — returns the sum of all three marks.
  - `double calculatePercentage(Student student)` — returns `(marks1 + marks2 + marks3) / 3.0`.
- **ResultPrinter** — Responsibility: print the student's result.
  - `void printResult(Student student, int total, double percentage)` — prints exactly:
    ```
    Name: <name>
    Total: <total>
    Percentage: <percentage>
    ```
    Percentage rounded to 2 decimal places.
- **StudentResult** — Responsibility: coordinate the result generation process.
  - `StudentResult()` default constructor; must create a ResultCalculator and a ResultPrinter.
  - `void generateResult(Student student)` — calculate total (ResultCalculator), calculate percentage (ResultCalculator), print (ResultPrinter).
  - Important: StudentResult should not contain calculation or printing logic; it only coordinates calls.

Driver code (provided) reads input, creates a Student, creates StudentResult via default constructor, calls generateResult(student), and verifies output.
Rounding note: `Math.round(percentage * 100.0) / 100.0`.

Input: first line name; second line three integers marks1 marks2 marks3.
Example:
```
Input
Rahul
80 75 85
Output
Name: Rahul
Total: 240
Percentage: 80.00
```

### Discount Processing System
Coding, 30 marks (portal "medium", 80 XP). Topics: Strategy (+ Factory).

You are building a Discount Processing System where different discount strategies can be applied to an order.

- **Interface DiscountStrategy** — all discount strategies implement it; method `int applyDiscount(int amount)`.
- **Implementations**
  - `PercentageDiscount` — implements DiscountStrategy; applies a 10% discount; returns the discounted amount.
  - `FlatDiscount` — applies a flat discount of 100; returns the discounted amount.
  - `NoDiscount` — no discount; returns the original amount.
- **Class DiscountProcessor** — uses the Strategy Pattern; maintains a DiscountStrategy.
  - `void setStrategy(DiscountStrategy strategy)` — sets the strategy.
  - `int calculateFinalAmount(int amount)` — uses the current strategy, calls applyDiscount(amount), returns the final amount.
- **Discount types**: PERCENTAGE → PercentageDiscount, FLAT → FlatDiscount, NONE → NoDiscount.
- **Additional requirement**: a `DiscountFactory` with `DiscountStrategy getStrategy(String type)` returning the corresponding strategy. If the type is invalid, throw `IllegalArgumentException` with message `Invalid discount type`.
- Round the final amount to the nearest integer. Java: `Math.round(amount * 0.90)` (Python `int(amount * 0.90 + 0.5)`, C++ `round(amount * 0.90)`, TS `Math.round(amount * 0.90)`).

Input: first line integer q; next q lines `DISCOUNT amount discountType`.
Output: for each command print the final amount, or the error message for invalid types.
Example:
```
Input
4
DISCOUNT 1000 PERCENTAGE
DISCOUNT 500 FLAT
DISCOUNT 750 NONE
DISCOUNT 800 CASH
Output
900
400
750
Invalid discount type
```

## Section 3 — HLD short answers (Subjective Text, AI-evaluated)
Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/nwqsc8so1drz

1. **Vertical and Horizontal Scaling** — What is the difference between vertical and horizontal scaling? Give one limitation of each.
2. **Load Balancing Algorithms** — When would you prefer least-connections over round-robin?
3. **Content Delivery Network** — What is a CDN? Which kinds of content benefit most from it?
4. **Cache Aside** — Explain cache-aside (lazy loading). What happens on a cache miss?
5. **Stateless Server** — Why should application servers be stateless? Where does session data go instead?
6. **Write-Through and Write-Back Caching** — Compare write-through and write-back caching. Which risks data loss, and when?
7. **Database Replication** (portal "medium", 80 XP) — What is database replication (leader–follower)? What is replication lag, and give one user-visible bug it can cause.
8. **CAP** — State the CAP theorem. For a banking ledger and for a social media "likes" counter, which two would you prioritise and why?
9. **Consistent Hashing** — Explain consistent hashing. Why is it preferred over hash(key) mod N, and what do virtual nodes add?
10. **Message Queue** — Why put a message queue (Kafka, RabbitMQ, SQS) between two services? Give two benefits and one new problem it introduces.

## Section 4 — HLD Diagram Question (Subjective Text, AI-evaluated)
Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/eyf3wo2rzzxt

You are the backend engineer at a startup building a photo-sharing app like Instagram. Users can sign up, follow other users, upload photos and short videos with a caption, like and comment on posts, and scroll a home feed of recent posts from people they follow. The app has 500M daily active users and 100M new photos a day. Feed views far outnumber uploads.

Study the high-level design diagram given above and answer the following questions:
[image: HLD diagram — not extracted]

1. Functional requirements: list 5, and pick 2 for a first version.
2. Non-functional requirements: list 4, each with a target number.
3. Consistency vs availability: choose one and explain why for the feed, like counts, login and deleting a post.
4. Database choice: pick and justify a database for users and follows, post details, media, and the home feed.
5. Celebrity problem: what goes wrong when someone with 100M followers posts, and how to change the design.
