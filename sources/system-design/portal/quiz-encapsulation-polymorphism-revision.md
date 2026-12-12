# Encapsulation, Getters & Setters, Polymorphism, Method Overriding, Method Overlo ... - Revision

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/0xj8270f3139
Questions: 5 (max marks 10). Portal status: not submitted; no answers selected. The portal does not expose correct answers before submission.

Q1. You have been given this `code`:

```java
class Animal {
    protected String name;

    public Animal(String name) {
        this.name = name;
    }

    public void speak() {
        System.out.println(name + " makes a sound.");
    }
}

class Dog extends Animal {
    public Dog(String name) {
        super(name);
    }

    @Override
    public void speak() {
        System.out.println(name + " barks.");
    }
}

class Cat extends Animal {
    public Cat(String name) {
        super(name);
    }

    @Override
    public void speak() {
        System.out.println(name + " meows.");
    }
}

Animal[] animals = new Animal[2];

animals[0] = new Dog("Bruno");
animals[1] = new Cat("Whiskers");

for (Animal a : animals) {
    a.speak();
}
```

You have an Animal[] array holding a Dog and a Cat, and you loop through calling `speak()` on each. What happens?
A. Both print "makes a sound" because the array type is Animal
B. Each prints its own version — the Dog barks and the Cat meows
C. It throws a compile error because the array type doesn't match
D. Only the first element's speak() runs

Q2. A Employee class has a private field salary with only a getter, no setter. In UML, salary is shown as:

`- salary: double`

What does this design communicate?
A. salary can be freely changed by any other class
B. salary is package-private and editable within the package
C. Outside classes can read salary but cannot change it directly
D. The missing setter is a syntax error that won't compile

Q3. Given this `code`:

```java
class Printer {
    void print(int x) { System.out.println("int: " + x); }
    void print(double x) { System.out.println("double: " + x); }
    void print(String x) { System.out.println("String: " + x); }
}
public class Main {
    public static void main(String[] args) {
        Printer p = new Printer();
        p.print(10);
    }
}
```

What will be the `output` of the above code?
A. int: 10
B. double: 10.0
C. String: 10
D. Compilation error — ambiguous method call.

Q4. You have been given the following `code`:

```java
class Animal {
    public void speak() { System.out.println(name + " makes a sound."); }
}
class Cat extends Animal {
    // Cat does NOT override speak()
}
```

When `speak()` is called on a Cat object, which version runs?
A. A compile error, because Cat must override speak()
B. The inherited Animal version — "makes a sound."
C. Nothing runs; Cat has no speak()
D. Java picks one at random

Q5. A teammate makes a field `private` but then adds a plain getter and a plain setter with no validation for every single field in the class.

Why is this considered a pitfall?
A. It is a compile error to have both a getter and a setter for one field
B. It effectively recreates public fields
C. Private fields cannot have setters in Java
D. It makes the fields package-private instead of private
