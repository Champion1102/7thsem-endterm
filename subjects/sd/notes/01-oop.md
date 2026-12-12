# 01 · LLD 1 · Object-Oriented Programming

> Sources: Syllabus & Exam Guide "LLD 1 · OOP" sections 1.1–1.7 (with the two golden rules and the output drills); Practice Bank patterns A.1–A.9; Mid-sem Q1, Q4, Q6, Q9, Q11, Q14, Q15, Q19, Q20; Demo contest Q1–Q3; Mid-sem re-exam Q1, Q5, Q8, Q9, Q12, Q15, Q17, Q19, Q20; SDSE Contest 1 Q1, Q5, Q6, Q9–Q15; System Design Milestone Q5, Q7, Q9, Q10; SDSE quiz contest Q2; portal revision quizzes (OOP classes and objects, encapsulation and polymorphism, inheritance, abstraction and interface, lecture 0).
> Exam weight evidence: about 6–8 of the 20 MCQs (2 marks each) are OOP or Java output. The demo end-sem opens with three (Q1 shared object, Q2 abstraction, Q3 dynamic dispatch). In the mid-sem, 4 of the learner's 9 misses were here (Q1 `==`, Q6 overriding, Q9 defaults, Q11 encapsulation) plus the 6-mark Q19. The 30-mark coding round needs private fields, validating constructors, interfaces and composition.

## Big picture

LLD (Low-Level Design) is designing the classes, methods and relationships inside one program; OOP (Object-Oriented Programming) is its toolkit. A **class** is a design written once; an **object** is one real thing built from it with `new`. Four ideas make designs safe to change: **encapsulation** (hide data behind checked methods), **abstraction** (show what, hide how), **inheritance** (reuse a parent, is-a) and **polymorphism** (one call, many forms). Most marks in this block are lost on "what does this print?" questions, which all follow two rules: the compiler checks the **reference type** (left of `=`), and the JVM (Java Virtual Machine) runs the **object type**'s override (right of `=`).

> **Analogy:** a cookie cutter (class) and cookies (objects). One cutter, many cookies, each with its own dough. A variable is a finger pointing at a cookie: two fingers can point at the same cookie.

> **Yaad rakho:** compile time left dekhta hai, run time right chalata hai. Fields aur static hamesha left.

## Concepts

### Classes and objects

- **Plain meaning:** a class is a blueprint listing **fields** (data, such as `String color`) and **methods** (actions, such as `drive()`). Each `new Car()` builds a separate object with its own memory [Guide 1.1].
- **Constructor:** has the class's name and no return type; runs exactly once, when `new` builds the object. Use it to demand valid values (`new Student(name, roll)` instead of defaults). Write no constructor and Java gives a free no-argument one; write any constructor and the free one disappears.
- **State, behaviour, identity:** state = current field values (500 ml of water); behaviour = methods; identity = which object it is. Two 500 ml bottles have the same state but different identities. A phone's IMEI (International Mobile Equipment Identity) survives a factory reset: identity [portal OOP revision Q2, Q3].
- **References:** a variable of a class type holds a **reference** (an arrow), not the object. `b = a` copies the arrow; passing an object to a constructor or method copies the arrow too. Two `new` calls = two objects (Contest 1 Q14); one `new` shared by two teams = one object (Demo Q1).
- **Defaults:** fields get default values: `int`/`long` 0, `double` 0.0, `boolean` false, `char` `'\u0000'`, any object (String too) `null`. **Local variables** (inside a method) get no default; reading one before assigning it is a compile error [Mid-sem Q9, re-exam Q12].
- **Java platform:** `javac` compiles `.java` to **bytecode** (`.class`), the same on every OS (operating system). The JVM runs bytecode and is different for each OS. JRE (Java Runtime Environment) = JVM + libraries; JDK (Java Development Kit) = JRE + tools such as `javac`. "Java is platform-independent, the JVM is platform-dependent" is true. Typical speed: C++ > Java > Python. `byte b = 127; b++;` gives −128 (overflow wraps) [lecture-0 quiz].
- **String comparison:** `==` on objects asks "same object?"; `equals()` asks "same content?". Equal literals share one object in the **string pool**. `new String("Hello")` always makes a new object. `"Ja" + "va"` (two literals) is a compile-time constant, joined by the compiler and pooled; `c + "va"` (a variable) is joined at run time into a new object [Mid-sem Q1, re-exam Q8].
- **Exam tip:** Java has no "undefined" (that is JavaScript). The learner lost Mid-sem Q9 on this.

### Encapsulation

- **Plain meaning:** bundle data with the methods that use it, keep the data `private`, and let others change it only through methods that check the rules [Guide 1.2].
- **Analogy:** an ATM (automated teller machine): you never touch the cash box, only the PIN pad and the withdraw button, which check the rules.
- **Example:** `private double balance;` with `withdraw(amt)` rejecting `amt <= 0 || amt > balance` and a `getBalance()` getter. A rule that must always hold (balance ≥ 0, length > 0) is a class **invariant**: check it in the constructor and in every setter. This is the coding round's Valid Rectangle problem.
- **Access modifiers:**

| Modifier | Same class | Same package | Subclass (other package) | Everyone |
|---|---|---|---|---|
| private | yes | no | no | no |
| (no keyword, package-private) | yes | yes | no | no |
| protected | yes | yes | yes | no |
| public | yes | yes | yes | yes |

- "Class and its subclasses can use it, unrelated outside classes cannot" → `protected` [Contest 1 Q11]. Read-only field → private + getter, no setter [Contest 1 Q13]. `- salary : double` with only a getter → others can read, not change.
- `static` = one copy shared by the class; `final` = cannot be reassigned; `static final int MAX = 100` = one shared constant [Contest 1 Q9]. A final class cannot be extended; a final method cannot be overridden.
- **Exam tip:** a plain getter and setter for every field, with no checks, "recreates public fields" (a pitfall). Encapsulation is data hiding + controlled access; abstraction is hiding complexity. MCQs swap the two (Mid-sem Q11, missed).

### Abstraction

- **Plain meaning:** show what an object does, hide how [Guide 1.3]. Car pedals; Facebook's Like button (`like()` hides whether a SQL row, a cache or a counter changes) [Contest 1 Q15].
- **In Java:** an **interface** (a pure contract) or an **abstract class**. A checkout that talks only to a `PaymentProcessor` interface, implemented by UPI, card and net banking classes, "hides implementation details from the client" [Demo Q2].
- **Exam tip:** options with "prevents all errors" or "guarantees faster" are wrong. "Exposing only essential functionality" → abstraction [Milestone Q5].

### Inheritance

- **Plain meaning:** a child class reuses and extends a parent with `extends`: an **is-a** link (`Dog extends Animal`) [Guide 1.4]. Java allows one parent class (no multiple inheritance of classes, to avoid the diamond problem) but many interfaces.
- **Overriding:** the child redefines a parent method with the same signature (`@Override` asks the compiler to check). A child that does not override uses the inherited version: no error [inheritance revision Q2].
- **Constructor order:** the parent constructor runs first, then the child's. `super(...)` must be the first line of a child constructor; if missing, Java inserts `super()`, which fails to compile when the parent has no no-arg constructor [Contest 1 Q5]. Constructors are not inherited.
- `super.method()` calls the parent's version; `this.x` means this object's field `x` (used when a parameter has the same name). Private members are not visible to the child and cannot be overridden.
- **Exam tip:** "Which principle lets a class take another's properties and methods?" → inheritance (Mid-sem Q4); "Inheritance models which relationship?" → is-a (re-exam Q1); keyword → `extends` (Contest 1 Q12).

### Polymorphism (compile-time and run-time)

- **Plain meaning:** one name, many forms [Guide 1.5].

| | Compile-time (static) | Run-time (dynamic) |
|---|---|---|
| Mechanism | Overloading: same name, different parameter list | Overriding: child redefines a parent method, same signature |
| Decided by | The compiler, from declared (reference) types | The JVM, from the actual object built with `new` |
| Return type alone different? | Not allowed (compile error) | Must be the same or a subtype (covariant) |
| Also called | Early binding | Late binding, dynamic method dispatch |

- **The two golden rules** for `Animal a = new Dog();` (reference type Animal, object type Dog):
    1. **Can I call it?** The compiler looks only at the reference type. `a.wagTail()` with no `wagTail()` in Animal → compile-time error, even though the object is a Dog. Fix: cast, `((Dog) a).wagTail()`.
    2. **Which version runs?** For an overridden instance method, the object type's version: `a.sound()` prints Bark.
- **Not polymorphic:** fields use the reference type (`P o = new C(); o.n` → P); static methods are hidden, not overridden (`A x = new B(); x.who()` → A); private methods are not overridden.
- **Overload choice:** exact match wins at compile time: `print(10)` with `print(int)`, `print(double)`, `print(String)` → `int: 10`; `speak(3)` → `speak(int)` [revision Q3; quiz contest Q2].
- **Calls inside a parent method still dispatch on the object:** `A.greet()` calls `name()`; B overrides `name()`; `new B().greet()` → B's `name()` runs [Contest 1 Q1].
- **Exam tip:** "Overriding gives which polymorphism?" → runtime, not static (Mid-sem Q6, missed). "Overloading is resolved by the compile-time reference type; overriding by the runtime object type" (re-exam Q5).

### Interfaces and abstract classes

| Point | Abstract class | Interface |
|---|---|---|
| Keyword | `abstract class A`; child uses `extends` | `interface I`; class uses `implements` |
| How many | A class extends only one | A class implements many; an interface can extend many interfaces |
| Fields | Any (instance state allowed) | Only constants: automatically `public static final` |
| Methods | Abstract and concrete, any access | `public abstract` by default; `default` and `static` with a body (Java 8), `private` (Java 9); never `protected` |
| Constructor | Yes (runs via `super()`), but you cannot `new` it | No |
| Use when | Related classes share code and state (is-a) | Unrelated classes share a capability (can-do), or you want to swap implementations |

- **Analogy:** abstract class = a half-built house (some rooms done); interface = a job contract ("whoever signs must be able to do X").
- A concrete method in an abstract class may call an abstract one; the concrete subclass supplies it at run time [abstraction revision Q3]. `new Shape()` on an abstract class → compile error; `Shape s = new Circle();` is fine. A class that skips an abstract method must itself be abstract.
- Implementing an interface method with weaker access (no `public`) → compile error. An inherited public method can satisfy an interface: `Child extends Base implements Greeter` with `hello()` only in Base prints `abstract` [Mid-sem Q14].
- A new class implementing an existing interface works in existing loops unchanged (`Drone implements Movable`) [abstraction revision Q5].
- **Exam tip:** "Abstract class can maintain instance state and shared logic, while an interface primarily defines a contract" [Milestone Q9]. Not allowed in an interface: a protected method [re-exam Q15].

### Composition vs inheritance

- **Plain meaning:** say it as a sentence. "Car is a Vehicle" → inheritance. "Car has an Engine" → **composition** (a field) [Guide 1.7].
- Inheritance: tight coupling, fixed at compile time; a parent change can break every child (fragile base class). Composition: loose coupling; swap the part at run time (`car.setEngine(new ElectricEngine())`). Basis of Strategy, Decorator and DIP (Dependency Inversion Principle) in later blocks.
- **Rule:** favour composition over inheritance; use inheritance only for a true, permanent is-a that passes the LSP (Liskov Substitution Principle) test (block 03).
- **Exam tip:** "Engine is a Car" is the weak use of inheritance [Milestone Q10]. A Player with a private Weapon read through its own `getWeapon()` is legal and prints Pistol [Contest 1 Q6].

## Worked examples

### Mid-sem Q19 (6 marks): Line X

    class Animal { void sound() { System.out.println("Animal sound"); } }
    class Dog extends Animal {
        void sound() { System.out.println("Bark"); }
        void wagTail() { System.out.println("Wagging tail"); }
    }
    Animal a = new Dog();
    a.sound();
    // a.wagTail(); // Line X

Step 1 (compile time) for Line X: reference type Animal has no `wagTail()` → **compile-time error** (option C). Step 2 never happens. `a.sound()` alone prints Bark.

### Mid-sem Q20 (6 marks): overloading + overriding

    class Animal { void sound() {"Animal"}  void sound(Animal a) {"Animal-Arg"} }
    class Dog extends Animal { void sound() {"Dog"}  void sound(Animal a) {"Dog-Arg"} }
    Animal a = new Dog();  Dog d = new Dog();
    a.sound();  a.sound(d);  d.sound(a);

| Call | Step 1: signature chosen | Step 2: object | Prints |
|---|---|---|---|
| `a.sound()` | `sound()` | Dog | Dog |
| `a.sound(d)` | `sound(Animal)` (a Dog fits Animal) | Dog | Dog-Arg |
| `d.sound(a)` | `sound(Animal)` | Dog | Dog-Arg |

Answer: **Dog / Dog-Arg / Dog-Arg** (option A).

### Mid-sem Q1 and re-exam Q8: strings

    String s1 = "Hello"; String s2 = new String("Hello");
    s1 == s2        → false (two objects)
    s1.equals(s2)   → true  (same letters)

    String a = "Java"; String b = "Ja" + "va"; String c = "Ja"; String d = c + "va";
    a == b → true  (compile-time constant, pooled)
    a == d → false (built at run time)

### Re-exam Q19: creation order

    class Base { Base() { init(); } void init() { print("Base init"); } }
    class Derived extends Base { int x = 10; void init() { print("Derived init x=" + x); } }
    new Derived();

Order: (1) memory, fields zeroed (x = 0); (2) `Base()` runs and calls `init()`; the object is a Derived, so Derived's `init()` runs and prints **Derived init x=0**; (3) only now `x = 10`; (4) rest of `Derived()`.

### Demo Q1: shared object

    Coach c = new Coach();               // strategy = "defensive"
    Team barcelona = new Team(c); Team realMadrid = new Team(c);
    barcelona.coach.strategy = "attacking";
    System.out.println(realMadrid.coach.strategy);   → attacking

One `new Coach()` = one object; both teams hold the same reference.

### Contest 1 Q5: implicit super()

    class Animal { String name; Animal(String name) { this.name = name; } }
    class Dog extends Animal { Dog(String name) { System.out.println("Dog constructor"); } }

Java inserts `super()`; Animal has no no-arg constructor → **compilation fails**. Fix: `super(name);` as the first line.

## How it is asked

- **"What does this print?"** (Mid-sem Q1, Q14, Q19, Q20; re-exam Q8, Q12, Q17, Q19, Q20; Demo Q1; Contest 1 Q5, Q6): 2–6 marks. Options always include a compile error, a runtime exception and the tempting "the object decides everything" answer. Do step 1 then step 2 on paper for every call.
- **Definitions in one line** (Mid-sem Q4, Q6, Q9, Q11; re-exam Q1, Q5, Q9; Milestone Q5, Q7): which principle, which polymorphism, which default.
- **Story → keyword** (Contest 1 Q9, Q11, Q13; Demo Q2): stock price for subclasses → protected; read-only balance → getter, no setter; checkout knowing only an interface → hides implementation.
- **Interface rules** (Mid-sem Q14, Q15; re-exam Q15; Milestone Q9; abstraction revision quiz).
- **Is-a vs has-a** (Milestone Q10; Contest 1 Q6).
- **Coding round:** private fields, validating constructors, interfaces with implementations, composition (block 16).

## Exam recipe

**Java output (every call):**

1. Write the reference type (left) and object type (right) of the variable.
2. Step 1, compile time: does the reference type (or its parents) have a method with this name and a parameter list that fits the declared argument types? None → compile error. Several → the exact match wins. Note the chosen signature.
3. Is it a field, a static method or a private method? → stop: the reference type's version is the answer.
4. Step 2, run time: from the object type upward, the first class that defines that signature runs.
5. Constructors: defaults first, parent constructor, child field initialisers, rest of the child constructor.
6. Strings: literal or literal + literal → pooled (`==` true); `new String` or variable + literal → new object (`==` false); `equals` compares text.

**Concept MCQ:** underline the cue words: "hiding internal state" → encapsulation; "what not how / only essential" → abstraction; "is a" → inheritance; "has a / part of" → composition; "class + subclasses" → protected; "same signature in subclass" → overriding (runtime).

## Traps

- `a.wagTail()` on an Animal reference → compile-time error, not "Wagging tail" (Mid-sem Q19). Fix: cast.
- Overriding = **runtime** polymorphism; "static polymorphism" is overloading (Mid-sem Q6).
- Default of an int field is 0, never "undefined" (Mid-sem Q9); an unset local is a compile error (re-exam Q12).
- `"Hello" == new String("Hello")` is false; `==` never calls `equals()` (Mid-sem Q1; Contest 1 Q10).
- Fields and static methods use the reference type (re-exam Q17 prints A).
- A parent constructor calling an overridden method sees child fields at their defaults (re-exam Q19: x=0).
- No `super(...)` + no no-arg parent constructor → compile error (Contest 1 Q5).
- Encapsulation ≠ abstraction (Mid-sem Q11 picked the abstract-class definition).
- A cast to the object's real type does not throw (re-exam Q20 Line 2 prints 5).
- A class that skips interface methods must be abstract; a class can implement many interfaces (Mid-sem Q15); `protected` is not allowed in an interface (re-exam Q15).
- Getters and setters for everything with no checks recreate public fields.

## Practice

1. What does this print?

        class P { String n = "P"; void show() { System.out.println("P.show"); } }
        class C extends P { String n = "C"; void show() { System.out.println("C.show"); } }
        P o = new C();
        System.out.println(o.n);
        o.show();

    <details><summary>Answer</summary>

    `P` then `C.show`. The field `n` uses the reference type P (fields are not polymorphic). `show()` is an overridden instance method, so the object type C's version runs.

    </details>

2. `class Shape { abstract double area(); }` (no `abstract` on the class). Does it compile?

    <details><summary>Answer</summary>

    No. A class with an abstract method must itself be declared abstract. Fix: `abstract class Shape`.

    </details>

3. A `Temperature` class must never hold a value below −273.15. Which design keeps the rule true?

    <details><summary>Answer</summary>

    Encapsulation with an invariant: `private double celsius;`, a constructor and a setter that both reject values below −273.15 (throw `IllegalArgumentException`), and a getter. No public field, and no unchecked setter.

    </details>

4. What does this print?

        String x = "hi"; String y = "h"; String z = y + "i";
        System.out.println(x == z);
        System.out.println(x.equals(z));
        System.out.println(x == "h" + "i");

    <details><summary>Answer</summary>

    `false`, `true`, `true`. `y + "i"` uses a variable, so it is built at run time (new object). `"h" + "i"` is a compile-time constant, pooled, so it is the same object as `x`.

    </details>

5. `Animal a = new Cat(); a.sound(5);` where Animal has `sound()` and `sound(int n)`, and Cat overrides only `sound()`. Which method runs?

    <details><summary>Answer</summary>

    Step 1: Animal has `sound(int)`, chosen at compile time. Step 2: Cat does not override `sound(int)`, so the inherited Animal version runs.

    </details>

## One-day revision

- **Class** = design; **object** = one thing from `new`; fields = data, methods = actions; constructor runs once at `new`, no return type, free no-arg one only if you write none.
- State (field values), behaviour (methods), identity (which object). Two `new` = two objects; `b = a` copies the reference; shared object → changes seen by both (Demo Q1 attacking).
- Field defaults 0 / 0.0 / false / '\u0000' / null; locals: none, compile error. byte 127 + 1 = −128. Bytecode portable, JVM per OS; JRE = JVM + libraries; JDK = JRE + javac.
- `==` same object; `equals` same text; literals pooled; `new String` new; literal + literal pooled; variable + literal new.
- Encapsulation = private data + checked methods; invariant checked in constructor and setters; read-only = getter, no setter. private < package-private < protected < public. static = one shared copy; final = cannot change.
- Abstraction = what, not how (interface / abstract class). Demo Q2: hides implementation details.
- Inheritance = extends, is-a, one parent; overriding = same signature in child; parent constructor first; missing `super(...)` → `super()`.
- Golden rules: compile time checks the reference type (missing → compile error); run time runs the object type's override. Fields, static, private → reference type.
- Overloading = compile-time polymorphism (exact match wins); overriding = runtime polymorphism.
- Creation order: defaults → parent constructor → child initialisers → child body (Derived init x=0).
- Abstract class: state, constructor, extend one; interface: constants, public methods (abstract/default/static/private), implement many, no protected.
- Composition (has-a, field, swappable, loose coupling) over inheritance (is-a, tight). Engine is a Car = weak inheritance.

## Two-hour revision

- Output method: step 1 reference type (can I call it? which overload?), step 2 object type (which override?). Fields/static/private stop at step 1.
- Mid-sem answers: Q1 false, true · Q6 runtime · Q9 0 · Q11 hiding internal state · Q14 abstract · Q19 compile-time error · Q20 Dog / Dog-Arg / Dog-Arg.
- Re-exam: Q8 true, false · Q12 compilation error · Q15 protected method · Q17 A · Q19 Derived init x=0 · Q20 Line 1 compile error.
- Demo: Q1 attacking · Q2 hides implementation details · Q3 object type at runtime.
- protected = class + subclasses; static final = shared constant; getter without setter = read-only.
- Composition over inheritance; is-a vs has-a sentence test.

## Thirty-minute revision

- Left decides "can I call it", right decides "which version runs".
- Fields and static: left. Overloading: compiler. Overriding: runtime.
- Defaults 0/false/null; unset local = compile error.
- `==` = same object; literals pooled; `new String` is new.
- Parent constructor first; child fields are 0 during it.
- Encapsulation = hide + check; abstraction = what not how.
- Interface: many, constants, no protected. Abstract class: one, state, constructor.
- Has-a → composition; Engine is not a Car.
