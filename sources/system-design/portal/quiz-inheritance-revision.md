# Inheritance - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/hkhlaomryryn
Questions: 2 (max marks 4). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. Which of the following statements about inheritance in Java is `TRUE`?
A. If a subclass constructor does not explicitly call `super(...)`, Java inserts a call to the parent's no-arg constructor, and compilation fails if no accessible no-arg constructor exists.
B. Constructors are inherited by a subclass just like ordinary methods, so every subclass automatically receives all of its parent's constructors and can call them directly by the parent's name without using super.
C. A subclass can override a parent's private method, and the overridden version is selected at runtime through dynamic dispatch whenever it is accessed via a parent-type reference variable.
D. Subclass fields vanish when the object is held in a parent-type reference.

Q2. A Dog extends Animal but does not override the parent's `speak()` method.

What happens when `speak()` is called on a Dog object?
A. A compile error, because Dog must override every parent method
B. Nothing is printed
C. The inherited Animal version of speak() runs
D. Java throws a runtime exception
