# Abstraction, Interface in Java - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/zp4htai5b25d
Questions: 5 (max marks 10). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. What is the core idea of `abstraction` in OOP?
A. Storing all fields as public so they are easy to access
B. Focusing on what an object does while hiding how it does it
C. Copying methods from one class into another to avoid inheritance
D. Making sure every class has exactly one method

Q2. An abstract class Shape contains an abstract method `getArea()` (no body) and a fully-written concrete method `printDetails()`.

Which statement is correct?
A. Both methods must be abstract, since the class is abstract
B. An abstract class cannot contain any concrete methods
C. An abstract class can mix abstract methods with concrete, ready-made methods
D. printDetails() must be overridden by every subclass

Q3. You have been given the following `code`:

```java
interface Printable {
    void printDetails();
}

abstract class Shape implements Printable {
    abstract double getArea();

    public void printDetails() {
        System.out.println("Area: " + getArea());
    }
}
```

Why can `printDetails()` call `getArea()` even though `getArea()` has no body in Shape?
A. Because the concrete subclass provides getArea() at runtime.
B. Because abstract methods run as empty methods returning 0
C. Because interfaces automatically implement all abstract methods
D. It cannot — this code fails to compile

Q4. When should you prefer an `interface` over an `abstract` class?
A. When you want to share ready-made method implementations and fields among closely related classes
B. When completely unrelated classes need to share only a common set of behaviours (a capability), with no shared code
C. When you want to prevent a class from ever being extended
D. When you need the class to store private state

Q5. A Drone class is added and it implements the existing Movable interface. The main method loops over a `Movable[]` array calling `move()` on each element.

```java
interface Movable {
    void move();
}

class Car implements Movable {
    public void move() {
        System.out.println("Car is moving");
    }
}

class Bike implements Movable {
    public void move() {
        System.out.println("Bike is moving");
    }
}

class Drone implements Movable {
    public void move() {
        System.out.println("Drone is flying");
    }
}

public class Main {
    public static void main(String[] args) {
        Movable[] vehicles = {
            new Car(),
            new Bike(),
            new Drone()
        };

        for (Movable m : vehicles) {
            m.move();
        }
    }
}
```

What must change in main to support the new Drone?
A. main must add an if (m instanceof Drone) branch
B. Nothing — Drone just implements Movable and works through the existing loop
C. Movable must be converted into an abstract class first
D. Every existing class must be edited to know about Drone
