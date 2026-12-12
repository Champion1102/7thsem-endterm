# SDSE Contest - 1 | Quiz (30 marks)

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/cqcodiixr9nd
Questions: 15 (max marks 29 per API). Portal status: marked completed/closed (no learner answers recorded); the portal exposes correct answers and explanations.
Tags: [correct] = correct answer per portal.

Q1. You have been given the following code:

```java
class A {
    void greet() {
        System.out.println("Hello, " + name());
    }

    String name() {
        return "A";
    }
}

class B extends A {
    @Override
    String name() {
        return "B";
    }
}

public class Main {
    public static void main(String[] args) {
        B obj = new B();
        obj.greet();
    }
}
```

When you call `greet()` on a `B` object, which `name()` runs?
A. A's name() runs
B. B's name() runs [correct]
C. Neither version runs at all
D. Both versions run one after the other
Explanation: Even though `greet()` lives in class `A`, the call to `name()` inside it is dispatched at runtime based on the actual object type, which is `B`. So `B`'s overridden `name()` runs — dynamic dispatch (runtime polymorphism), even when the calling method itself was not overridden.

Q2. In an Uber database, the `TRIP` table has a column `driver_id` that refers to the `driver_id` primary key in the `DRIVER` table.

In ER/relational terms, what is `driver_id` inside the `TRIP` table called, and what does it enforce?
A. A primary key, which enforces that each TRIP row is unique and cannot ever be duplicated
B. A foreign key, which enforces that every driver_id in TRIP matches a real driver in DRIVER [correct]
C. A composite key, which enforces that TRIP depends on two columns and has no key of its own
D. A candidate key, which enforces uniqueness and fully replaces the primary key of DRIVER
Explanation: A column in one table that points to the primary key of another is a foreign key, and it enforces referential integrity — every `driver_id` stored in `TRIP` must correspond to a real, existing row in `DRIVER`.

Q3. Which of the following is the best example of aggregation?
A. A College and its Students [correct]
B. A Human and its Heart
C. A Book and its chapters
D. A House and its Rooms
Explanation: Aggregation is a weak "has-a" relationship where the part can exist independently of the whole. A `College` has `Students`, but if the college shuts down the students still exist and can join another college.

Q4. In a UML class diagram, there is a line between `Order` and `Product` with a hollow (empty) diamond on the `Order` end. What does this represent?
A. `Order` inherits from `Product`
B. `Order` has-a `Product` [correct]
C. `Order` cannot exist without `Product` (strong ownership)
D. There is no relationship between `Order` and `Product`
Explanation: A hollow diamond represents aggregation — a "has-a" relationship where the part (`Product`) can exist even after the parent (`Order`) is destroyed.

Q5. You have been given the following code:

```java
class Animal {
    String name;

    Animal(String name) {
        this.name = name;
    }
}

class Dog extends Animal {
    Dog(String name) {
        // No explicit super(...) call
        System.out.println("Dog constructor");
    }
}

public class Main {
    public static void main(String[] args) {
        Dog d = new Dog("Bruno");
    }
}
```

What happens?
A. Compilation fails [correct]
B. It compiles fine, since Java automatically passes a default name value into the parent constructor
C. It compiles fine, because a subclass is never actually required to call its parent's constructor
D. It runs, but the Animal part stays fully uninitialized until super() is later called by hand
Explanation: If a subclass constructor doesn't call `super(...)` explicitly, Java inserts a call to the parent's no-argument constructor. `Animal` only has a parameterized constructor, so the implicit `super()` has nothing to match and compilation fails.

Q6. Look at this GTA-style code:

```java
class Weapon {
    String name = "Pistol";
}

class Player {
    private Weapon weapon = new Weapon();

    String getWeapon() {
        return weapon.name;
    }
}

public class Main {
    public static void main(String[] args) {
        Player cj = new Player();
        System.out.println(cj.getWeapon());
    }
}
```

What is the output, and why?
A. `Compilation error` — weapon is private and cannot be accessed
B. `Pistol` — Player has a Weapon and accesses it through its method [correct]
C. `null` — the Weapon object is declared but never initialized
D. `Weapon` — getWeapon() returns the Weapon object instead of its name
Explanation: `Player` has-a `Weapon` created with `new Weapon()`, so `name` holds `"Pistol"`. The private field is accessed through `Player`'s own method `getWeapon()`, which is valid, so the output is `Pistol`.

Q7. Study the ATM sequence diagram above. Notice two things: the arrow from `Account` back to `Bank` labeled active is drawn as a dashed line with an open arrowhead, and `ATM` has an arrow that loops back to itself for `dispenseCash()`.

[Image: UML sequence diagram with lifelines Customer, ATM, Bank, Account. Customer -> ATM: insertCard(), enterPIN(). ATM -> Bank: validatePIN(). An `opt [PIN Valid]` fragment: Bank -> Account: checkStatus(); dashed return Account -> Bank: "active". An `alt [Handle Invalid Status]` fragment: dashed Bank -> ATM: "valid"; solid green Bank -> ATM: "invalid"; dashed Account -> Bank: "inactive or locked"; ATM self-loop arrow labelled dispenseCash(0); dashed ATM -> Customer: ejectCard(), displayErrorMessage() with note "Error: Invalid PIN. Try again."]

Which statement correctly interprets both notations?
A. The dashed arrow is an asynchronous message, and the self-loop creates a new ATM object
B. The dashed arrow is a return message, and the self-loop shows ATM invoking its own method [correct]
C. The dashed arrow shows object destruction, and the self-loop shows ATM calling the Bank object
D. The dashed arrow shows inheritance, and the self-loop shows ATM inheriting from itself
Explanation: A dashed line with an open arrowhead is a return message — the reply from `Account` to `Bank` after `checkStatus()` completes — and an arrow that starts and ends on the same lifeline is a self-message, where `ATM` calls its own method `dispenseCash()`.

Q8. Study the Chen-notation ER diagram below. Look at the places diamond between `CUSTOMER` and `ORDER` — it is marked 1 on the `CUSTOMER` side and N on the `ORDER` side.

[Image: Chen ER diagram. Entity CUSTOMER (attributes: customer_id underlined = key, name) --1-- <places> --N-- ORDER. ORDER --M-- <contains> --N-- PRODUCT.]

What does this 1:N cardinality mean?
A. One customer can place many orders, while each order is placed by only one customer [correct]
B. One order can be jointly placed by many customers, all sharing that same single order
C. Each customer is limited to placing exactly one order, and never more than that one
D. Customers and orders are unrelated here, so the diamond between them means nothing
Explanation: The 1 on the `CUSTOMER` side and N on the `ORDER` side of the places diamond means one customer can be linked to many orders, while each order links back to just one customer — one-to-many.

Q9. In Java, a class declares `static final int MAX = 100;`.

Which statement about `MAX` is correct?
A. It is a per-object constant, so every single instance of the class ends up getting its own separate copy of MAX
B. It is a class-level constant shared by all objects, and its value cannot change after assignment [correct]
C. It can later be reassigned through a static method, because static fields always stay modifiable while the program runs
D. It has to be given a fresh value inside the constructor, since every final field is initialized separately per object
Explanation: `static` means the field belongs to the class and is shared by all objects (one copy), while `final` means its value cannot be changed once assigned — together a single, shared, unchangeable class-level constant.

Q10. You have been given the following code:

```java
class Main {
    public static void main(String[] args) {
        String x = "hello";
        String y = "hello";

        System.out.println(System.identityHashCode(x));
        System.out.println(System.identityHashCode(y));
        System.out.println(x == y);
    }
}
```

What is true about `x` and `y`?
A. x and y contain equal values, but they must refer to different String objects
B. x == y is true because Java's equals() method is automatically called for String comparison
C. x and y are primitive variables, so identityHashCode() compares their memory addresses
D. x and y refer to the same String object from the String Pool, so x == y is true [correct]
Explanation: Both `x` and `y` refer to the same `"hello"` object in the String Pool, so `x == y` compares the same reference and returns `true`. `System.identityHashCode()` returns the same identity hash for both.

Q11. In Java, a stock-trading app has a `Stock` class with a field `sharePrice` for NVIDIA shares.

The designers want this rule: the `Stock` class itself and any subclass such as `TechStock` should be able to access `sharePrice` directly. Unrelated classes that are not subclasses and are outside the package should not be able to access it directly.

Which access modifier should be used for `sharePrice`?
A. protected [correct]
B. public
C. private
D. None of the above
Explanation: `protected` gives access to the class itself, its subclasses (including across packages, like `TechStock`), and other classes in the same package — while hiding it from unrelated outside classes.

Q12. In Java, which keyword is used to make one class inherit the fields and methods of another class?
A. implements
B. extends [correct]
C. inherits
D. super
Explanation: A subclass inherits from a superclass using `extends` (e.g. `class Dog extends Animal`).

Q13. A `BankAccount` class keeps its balance as a `private double balance`. The developer wants other classes to read the balance but never change it directly.

Which approach is correct?
A. Provide a public getBalance() method, but do not provide any public setter for the balance field [correct]
B. Declare the balance field as public so that other classes are able to read its value whenever they need it
C. Provide both a public getBalance() and a public setBalance() so any class can freely read and update it
D. Remove the getter and the setter completely, and let every other class access the balance field on its own
Explanation: Keep the field `private` and expose only a getter (`getBalance()`) with no public setter — controlled read-only access.

Q14. In a GTA-style game, you have a class `Character`. The developer writes:

```java
Character cj = new Character();

Character franklin = new Character();
```

Which statement is correct?
A. cj and franklin are two classes created from the same object
B. cj and franklin are two objects created from same class [correct]
C. cj and franklin share the same memory and are the same object
D. Only one object is created, and franklin is just another name for cj
Explanation: `Character` is the class (blueprint); `cj` and `franklin` are two independent objects created with `new`. Each `new` allocates separate memory, so changing one does not affect the other.

Q15. On Facebook, when you tap the `"Like"` button, you instantly see the count go up — but you have no idea whether the backend updated a SQL row, a cache, or a distributed counter.

This is a real-world example of abstraction. In Java, which design choice best represents this same principle?
A. Declaring every field of the LikeButton class as public so that any other class can read and change them directly
B. Exposing a simple like() method to the user while hiding complex internal logic of how a like is stored and counted [correct]
C. Copying the entire like-counting logic into every single class that needs it so that each one keeps its own version
D. Making the LikeButton class extend a Database class so that it can automatically inherits all of its storage methods
Explanation: Abstraction exposes only the essential, simple interface while hiding the complex inner workings — a clean `like()` method whose callers don't know how the like is stored or counted.
