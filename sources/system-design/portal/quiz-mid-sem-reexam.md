# SDSE Mid-Semester Re-Examination for Practice | Quiz

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/9f4gmxrblah6
Questions: 20 (max marks 50). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. `Inheritance` in Java primarily models which kind of relationship?
A. A "has-a" relationship
B. A "uses-a" relationship
C. An "is-a" relationship
D. A "part-of" relationship

Q2. Adding a new payment type to the method below requires editing existing, already-tested `code`:

```java
double fee(String type, double amt) {
    if (type.equals("CARD")) return amt * 0.02;
    else if (type.equals("UPI")) return amt * 0.005;
    return 0;
}
```

This is a violation of which principle, and why?
A. LSP — subtypes cannot substitute the base type
B. SRP — the method performs more than one responsibility and performs more than one task
C. OCP — the code is not closed against modification when new behavior is added
D. DIP — the method depends on a concrete class

Q3. A system has an existing `PaymentGateway` class with a `makePayment()` method, but the application expects a `PaymentProcessor` interface with a `processPayment()` method.

Which design pattern is most appropriate for making the existing class work with the expected interface?
A. Adapter
B. Singleton
C. Observer
D. Composite

Q4. Which of the following best describes the `Dependency Inversion Principle`?
A. High-level modules should depend directly on low-level modules
B. High-level and low-level modules should both depend on abstractions
C. A class should have only one reason to change
D. A class should be open for extension but closed for modification

Q5. `Method overloading` is resolved based on the ______, whereas method overriding is resolved based on the ______.
A. runtime object type; compile-time reference type
B. compile-time reference type; runtime object type
C. runtime object type; runtime object type
D. compile-time reference type; compile-time reference type

Q6. In a UML `sequence diagram`, the vertical dashed line running downward from an object's box represents:
A. A message being sent to the object
B. The object's lifeline
C. The object being destroyed
D. A return value from the object

Q7. In an ER diagram, an attribute drawn inside a `dashed (dotted) ellipse` represents:
A. A multivalued attribute
B. A key attribute
C. A derived attribute
D. A composite attribute

Q8. What will be printed in the `output`?

```java
public class Test {
    public static void main(String[] args) {
        String a = "Java";
        String b = "Ja" + "va";
        String c = "Ja";
        String d = c + "va";
        System.out.println(a == b);
        System.out.println(a == d);
    }
}
```
A. true, true
B. true, false
C. false, true
D. false, false

Q9. Which `OOP` principle is demonstrated when a `class` inherits properties and methods from another class?
A. Encapsulation
B. Abstraction
C. Polymorphism
D. Inheritance

Q10. Which `design pattern` provides an interface for creating an object but lets subclasses decide which concrete class to instantiate?
A. Builder
B. Factory
C. Prototype
D. Singleton

Q11. Which `design pattern` is demonstrated by this code?

```java
class Logger {
    private static Logger instance;
    private Logger() { }

    static Logger getInstance() {
        if (instance == null)
            instance = new Logger();
        return instance;
    }
    void log(String msg) { System.out.println(msg); }
}
```
A. Factory — it returns different Logger objects depending on the input type
B. Singleton — the private constructor and static accessor allow only one instance
C. Builder — it assembles the Logger step by step through chained method calls
D. Adapter — it wraps Logger to make it fit an incompatible target interface

Q12. Consider the following code:

```java
public class Test {
    public static void main(String[] args) {
        int x;
        System.out.println(x);
    }
}
```

What will be printed in the `output`?
A. 0
B. null
C. Compilation error
D. Runtime exception

Q13. A UML class diagram shows `University ◇──── Department`, with a hollow diamond on the University end.

Which relationship does the hollow diamond represent?
A. Composition; a Department cannot exist without its University
B. Aggregation; Departments can exist independently of the University
C. Inheritance; Department is a kind of University
D. Dependency; University temporarily uses Department

Q14. Which `design pattern` best describes this code?

```java
interface MediaPlayer { void play(String file); }

class Mp3Player {
    void playMp3(String f) { System.out.println("MP3: " + f); }
}
class Mp3Adapter implements MediaPlayer {
    private Mp3Player mp3 = new Mp3Player();
    public void play(String file) { mp3.playMp3(file); }
}
```
A. Decorator — it adds new behavior to Mp3Player at runtime
B. Strategy — it swaps playback algorithms dynamically
C. Adapter — it lets an incompatible Mp3Player work
D. None of these

Q15. Which of the following is NOT allowed inside a `Java interface`?
A. A default method with a body
B. A static method with a body
C. A private helper method
D. A protected instance method

Q16. Consider the following `code`:

```java
class MyList {
    void add(int x) { /* stores x */ }
}
class ReadOnlyList extends MyList {
    @Override void add(int x) {
        throw new UnsupportedOperationException();
    }
}
```

A method receives a `MyList` and calls `add()` on it. Which SOLID principle is violated?
A. SRP, because MyList mixes storage and validation
B. OCP, because MyList cannot support new list types
C. LSP, because ReadOnlyList cannot safely supports add()
D. ISP, because ReadOnlyList depends on an unused method

Q17. What will be printed in the `output`?

```java
class A { static String who() { return "A"; } }
class B extends A { static String who() { return "B"; } }

public class Test {
    public static void main(String[] args) {
        A obj = new B();
        System.out.println(obj.who());
    }
}
```
A. A
B. B
C. Compilation Error
D. Runtime Exception

Q18. The `code` below is a refactored version of an earlier tightly-coupled design:

```java
interface MessageSender { void send(String msg); }
class EmailSender implements MessageSender {
    public void send(String m) { System.out.println("Email: " + m); }
}
class AlertService {
    private final MessageSender sender;
    AlertService(MessageSender sender) { this.sender = sender; }
    void alert(String m) { sender.send(m); }
}
```

Which `SOLID` improvement does this refactoring demonstrate?
A. AlertService now depends on abstraction (DIP)
B. AlertService now has a single responsibility (SRP)
C. EmailSender can now substitute any of its subclasses (LSP)
D. A large interface has been split into smaller ones (ISP)

Q19. What will be printed in the `output`?

```java
class Base {
    Base() { init(); }
    void init() { System.out.println("Base init"); }
}
class Derived extends Base {
    int x = 10;
    @Override void init() { System.out.println("Derived init x=" + x); }
}
public class Test {
    public static void main(String[] args) {
        new Derived();
    }
}
```
A. Base init
B. Derived init x=10
C. Derived init x=0
D. Compilation error

Q20. Consider the following `code`:

```java
Object o = "hello";
System.out.println(o.length()); // Line 1
System.out.println(((String) o).length()); // Line 2
```
A. Both lines compile and print 5 then 5
B. Line 1 causes a compile-time error because Object has no length()
C. Both lines throw a runtime exception
D. Line 2 throws a ClassCastException
