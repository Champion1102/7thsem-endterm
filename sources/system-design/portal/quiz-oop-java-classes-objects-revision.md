# OOP in Java, Classes & Objects, State in OOP, Behaviour in OOP, Identity in OOP, ... - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/n2fqr0050bvk
Questions: 5 (max marks 10). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. You write `Student s = new Student()` with no arguments and both `name` and `roll` are left at default values (null and 0). What's the best fix?
A. Add default values in the class body
B. Make all fields public so they can be set later
C. Add a constructor that requires name and roll as parameters
D. Add a UML class diagram

Q2. A phone's `IMEI` number stays the same even after you factory-reset it, change its wallpaper, and update its software.

In OOP terms, the `IMEI` represents the object's:
A. State
B. Behaviour
C. Identity
D. Invariant

Q3. Two bottles are both filled to exactly `500 ml` and are the same model.

Which statement is correct?
A. They can share the same state but still have different identities
B. They must be the same object, since their state is identical
C. Two objects can never have the same state
D. They automatically share the same identity because their state matches

Q4. How many times does a `constructor` run for a single object, and when?
A. Every time any method of the object is called
B. Exactly once, at the moment the object is created
C. Once when the class is first loaded into memory
D. Only when a field's value is changed

Q5. Consider the following code:

```java
class MovieTicket {
    String seatNumber;

    MovieTicket(String seatNumber) {
        this.seatNumber = seatNumber;
    }
}
```

The intended invariant is "seatNumber must never be empty," but a ticket can still be created as `new MovieTicket("")`. What is the correct fix?
A. Make seatNumber public for later correction
B. Validate seatNumber in the constructor
C. Remove the constructor from the class
D. Change seatNumber from String to int
