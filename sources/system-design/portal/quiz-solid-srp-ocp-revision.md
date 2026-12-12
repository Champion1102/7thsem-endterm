# SOLID Principles, SRP, OCP - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/0decnevgydzr
Questions: 5 (max marks 10). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. A `Shape` class has one method with if/else branches computing area for `circle`, `square`, `triangle`.

To add a new shape you must edit this method. Which principle is violated, and why?
A. SRP — the method is too long
B. OCP — adding a shape forces modification of existing, working code
C. Neither — the design allows shapes to be handled in one method
D. OCP — each shape should be replaceable without changing the method

Q2. A developer adds a new if block to an existing `PaymentProcessor` class to handle a new payment method.

Which principle does this violate?
A. OCP — existing code is modified to add new behaviour
B. SRP — the class now has one responsibility
C. No principle — adding a payment method requires no design change
D. SRP — the method now has too few parameters for its behaviour

Q3. Which statement about `SRP` is correct?
A. A class following SRP must contain exactly one method
B. SRP means one class per file, regardless of its behaviour
C. SRP means one reason to change, even with several methods
D. SRP and OCP are the same principle with different names

Q4. After splitting a `bloated Chef` class into GarlicBreadChef, VegPizzaChef, etc., what is one concrete benefit?
A. The program runs at a faster CPU clock speed
B. Each class can be tested alone, with changes isolated to one class
C. The program no longer needs interfaces anywhere in the design
D. The inheritance depth automatically increases across all chef classes

Q5. A teammate claims the code below follows the `Open/Closed Principle`:

```java
interface Shape {
    double area();
}

class Circle implements Shape {
    double r;
    public double area() { return 3.14 * r * r; }
}

class AreaCalculator {
    double totalArea(Shape[] shapes) {
        double sum = 0;
        for (Shape s : shapes) {
            sum += s.area();
        }
        return sum;
    }
}
```

Is this claim correct and why?
A. No — AreaCalculator must be edited every time a new shape is added
B. No — OCP requires inheritance instead of interface-based design
C. Yes — a new shape just implements Shape; AreaCalculator never changes
D. Yes, but only if Circle is marked final
