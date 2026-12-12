# LSP, ISP, DIP - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/akbdig9bhnh7
Questions: 5 (max marks 10). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. Consider:

```java
class OrderService {
    private MySQLDatabase db = new MySQLDatabase();
    void placeOrder(Order o) {
        db.save(o);
    }
}
```

Which principle does this violate, and what's the right fix?
A. DIP — depend on a database abstraction instead of MySQLDatabase
B. LSP — ensure MySQLDatabase preserves expected database behaviour
C. SRP — separate order processing from database persistence logic
D. No violation — directly creating the database keeps the design simple

Q2. A Penguin extends Bird overrides `fly()` to throw an exception because penguins can't fly.

What's the cleanest `SOLID`-aligned fix?
A. LSP — keep fly() and allow exceptions for non-flying birds
B. ISP — separate flying behaviour into a Flyable interface
C. SRP — remove fly() and give each bird fewer responsibilities
D. OCP — make Bird concrete and extend it for flying behaviour

Q3. The lecture notes that "`ISP` is essentially `SRP` applied to interfaces."

What does this mean?
A. Interfaces should contain exactly one method for every implementation
B. Like a class, an interface should have one focused purpose
C. SRP and ISP are unrelated principles
D. Every interface must be implemented by exactly one class

Q4. How does `DIP` support the Open/Closed Principle?
A. By depending on abstractions, new implementations can be added without changing high-level code
B. By deleting all interfaces so there's less code to change
C. By making every field public for easy access
D. By using inheritance, new implementations can extend existing classes without changing interfaces

Q5. A developer writes:

```java
interface Worker {
    void work();
    void eat();
    void sleep();
}

class Robot implements Worker {
    public void work() {
        System.out.println("Working");
    }
    public void eat() { }
    public void sleep() { }
}
```

They say: "I left `eat()` and `sleep()` empty — no exception, no problem." Is this still an ISP violation?
A. No — empty methods mean there's no violation
B. No — as long as nothing throws, ISP is satisfied
C. Yes — Robot is forced to implement methods it does not actually need
D. Yes — but only because Robot should extend Worker, not implement it
