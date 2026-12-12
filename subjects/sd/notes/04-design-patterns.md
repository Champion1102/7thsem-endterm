# 04 · LLD 3 · Design patterns

> Sources: Guide p3 sections 3.1–3.8 and the look-alike table; Practice Bank A.18–A.20 and the "underline the verb" box; lectures: Singleton & Factory student notes, Composite and Adapter lecture, Observer/Strategy/Template Method guide, Strategy vs Template Method handout; Coding Guide C.2, C.5, C.7.
> Exam weight evidence: 4–5 MCQs per paper ("which pattern fits?", "what is the intent of X?", code to name). Demo Q10 (Singleton intent), Q11 (Adapter), Q12 (Composite); mid-sem Q8 (Singleton), Q10 (Adapter, missed), Q12 (Strategy, missed), Q13 (Factory, missed); re-exam Q3, Q10, Q11, Q14. The demo coding problem Discount Processing (30-mark section) is Strategy + Factory.

## Big picture

A **design pattern** (GoF = Gang of Four, the 1994 book that named them) is a named, reusable solution to a design problem that keeps coming back. It is an idea, like a recipe, not a library. The syllabus has eight, in three families: **creational** (how objects are made: Singleton, Factory), **structural** (how objects are joined: Composite, Decorator, Adapter) and **behavioural** (how objects talk: Observer, Strategy, Template Method). In the exam the question describes a situation and you name the pattern, so for each one learn its family, its one-line intent, its keyword cue and its code fingerprint.

> **Analogy:** a recipe book. "Dal tadka" names a whole method; you cook it in your own kitchen with your own pot.

> **Yaad rakho:** banana = creational, jodna = structural, baat karna = behavioural.

## Concepts

### Singleton

Plain meaning: a class that can have only one object, and everyone gets that same object. Without it, two `new Config()` calls make two settings objects that drift apart (one says dark, the other light) [Singleton & Factory notes p. 2].

Analogy: a school has one principal; everyone goes to the same office.

The recipe (three parts):

    class Logger {
        private static Logger instance;          // 1. private static holder
        private Logger() {}                      // 2. PRIVATE constructor: no new outside
        public static synchronized Logger getInstance() {   // 3. global access point
            if (instance == null) instance = new Logger();  // lazy creation
            return instance;
        }
    }
    Logger a = Logger.getInstance(), b = Logger.getInstance();   // a == b → true

- **Lazy initialisation**: create on the first call (above). Without `synchronized`, two threads can both see null and create two objects.
- **Eager initialisation**: `private static final Config INSTANCE = new Config();` created when the class loads; simple and thread-safe. Other safe forms: double-checked locking with a `volatile` field, the holder class, an enum.
- Uses: configuration, logger, database connection pool. Downsides: hidden global state, hard to unit-test.
- Exam tip: the constructor must be **private** (default and protected still allow `new` inside the package).

### Factory

Plain meaning: one place creates the objects; the client says what it wants (a type string) and never writes `new ConcreteClass()`.

Analogy: a pizza counter. You say "margherita"; the kitchen decides how to make it.

**Simple factory** (one class, one method, a switch):

    class PaymentFactory {
        static Payment getPayment(String type) {
            if (type.equals("CARD")) return new CardPayment();
            if (type.equals("UPI"))  return new UPIPayment();
            throw new IllegalArgumentException("Invalid payment type");
        }
    }
    Payment p = PaymentFactory.getPayment("UPI");   // client depends only on Payment

**Factory Method** (GoF): "define an interface for creating an object, but let subclasses decide which class to instantiate". The parent declares an abstract create method and uses the product; each subclass returns its own concrete class [Singleton & Factory notes p. 7]:

    abstract class Logistics {
        abstract Transport createTransport();          // the factory method
        void planDelivery() { Transport t = createTransport(); t.deliver(); }
    }
    class RoadLogistics extends Logistics { Transport createTransport() { return new Truck(); } }
    class SeaLogistics  extends Logistics { Transport createTransport() { return new Ship(); } }
    // new RoadLogistics().planDelivery() → Delivering by road in a truck

- The object returned is the **product**; the client depends only on the abstract product type.
- Benefit: creation lives in one place; adding a type changes only the factory (or adds a subclass, which is OCP).
- Exam tip: MCQ options call both kinds just "Factory" (re-exam Q10). Abstract Factory (families of matching objects) is only a distractor.

### Composite

Plain meaning: a single item and a group of items implement the same interface, so a group can hold items and other groups, and the client treats them alike.

Analogy: folders and files. "How big is this?" works on both.

    interface FileSystemItem { int getSize(); }                        // COMPONENT
    class File implements FileSystemItem {                             // LEAF
        public int getSize() { return size; } }
    class Folder implements FileSystemItem {                           // COMPOSITE
        private List<FileSystemItem> children = new ArrayList<>();
        void add(FileSystemItem i) { children.add(i); }
        public int getSize() { int t = 0; for (FileSystemItem i : children) t += i.getSize(); return t; }
    }

Structure: Component → Leaf and Composite. Smell it removes: `if (isGroup) … else …` [Composite and Adapter lecture].

### Decorator

Plain meaning: wrap an object in another object of the same interface that adds behaviour and then passes the call inward. Wrappers stack, chosen at runtime.

Analogy: coffee + milk + sugar; each addition keeps it "a coffee" and adds cost.

    interface Coffee { double cost(); }
    class SimpleCoffee implements Coffee { public double cost() { return 50; } }
    abstract class CoffeeDecorator implements Coffee {     // IS-A Coffee AND HAS-A Coffee
        protected Coffee inner;
        CoffeeDecorator(Coffee c) { inner = c; }
    }
    class Milk extends CoffeeDecorator {
        Milk(Coffee c) { super(c); }
        public double cost() { return inner.cost() + 20; } // add, then delegate
    }
    Coffee c = new Milk(new Milk(new SimpleCoffee()));     // 90.0

Avoids a subclass explosion (3 optional extras → 2 × 2 × 2 = 8 combinations). Respects OCP.

### Adapter

Plain meaning: a small class that implements the interface the client expects (the target), holds the old object (the **adaptee**) and translates each call. It makes incompatible interfaces work together; it adds nothing new.

Analogy: a travel plug converter between a USB-C laptop and a Micro-USB cable.

    interface PaymentProcessor { void pay(int amount); }          // TARGET
    class LegacyGateway { void makePayment(double rupees) {...} }  // ADAPTEE (can't change)
    class GatewayAdapter implements PaymentProcessor {             // ADAPTER
        private LegacyGateway legacy = new LegacyGateway();
        public void pay(int amount) { legacy.makePayment(amount); }  // translate
    }

Exam tip: "legacy / third-party", "different method name", "cannot modify source" → Adapter.

### Observer

Plain meaning: one object (the **subject**) keeps a list of listeners (observers); when its state changes it calls `update()` on each. One-to-many, loosely coupled. Same idea as publish–subscribe (pub/sub) in HLD (high-level design).

Analogy: subscribe + bell on a video channel.

    interface Observer { void update(float temperature); }
    class WeatherStation {
        private List<Observer> observers = new ArrayList<>();
        void registerObserver(Observer o) { observers.add(o); }
        void removeObserver(Observer o)   { observers.remove(o); }
        void setTemperature(float t) { temperature = t; for (Observer o : observers) o.update(t); }
    }
    // register Phone, TV; setTemperature(24.5f) → Phone: 24.5C / TV: 24.5C

### Strategy

Plain meaning: a family of interchangeable algorithms, each in its own class behind one interface; a **context** class holds one (has-a) and delegates to it; it can be swapped at runtime. Removes an if-else on type.

Analogy: a maps app: car, bike or walk behind the same "Get route" button.

    interface DiscountStrategy { int applyDiscount(int amount); }
    class FlatDiscount implements DiscountStrategy { public int applyDiscount(int a) { return a - 100; } }
    class DiscountProcessor {                          // CONTEXT
        private DiscountStrategy strategy;             // HAS-A
        void setStrategy(DiscountStrategy s) { strategy = s; }
        int calculateFinalAmount(int amt) { return strategy.applyDiscount(amt); }
    }

Java's `Comparator` passed to a sort is a real strategy.

### Template Method

Plain meaning: an abstract parent has a `final` method that fixes the order of steps; common steps are written once in the parent; varying steps are abstract and subclasses fill them in. The parent calls the child (the **Hollywood principle**: "don't call us, we'll call you").

Analogy: tea vs coffee: boil, brew, pour, add extras; only brew and extras differ.

    abstract class CaffeineBeverage {
        public final void makeBeverage() { boilWater(); brew(); pourInCup(); addCondiments(); }
        private void boilWater() { System.out.println("Boiling water"); }
        private void pourInCup() { System.out.println("Pouring into cup"); }
        protected abstract void brew();
        protected abstract void addCondiments();
    }
    class Tea extends CaffeineBeverage {
        protected void brew() { System.out.println("Steeping the tea bag"); }
        protected void addCondiments() { System.out.println("Adding lemon"); }
    }

## Worked examples

### Composite: the instructor's folder tree [Composite and Adapter lecture]

root holds Pictures and notes.txt (5 KB); Pictures holds cat.png (120 KB) and dog.png (200 KB).

    root.getSize()
      → Pictures.getSize() = cat 120 + dog 200 = 320
      → notes.txt = 5
      = 320 + 5 = 325          prints: Total: 325 KB

### Observer: weather station [Observer/Strategy/Template guide, Part 1]

    station.registerObserver(new PhoneDisplay());
    station.registerObserver(new TVDisplay());
    station.setTemperature(24.5f);
    Output:  Phone: 24.5C
             TV: 24.5C          (in registration order)

### Strategy: shopping cart [same guide, Part 2]

    cart.setStrategy(new CreditCardPayment()); cart.checkout(49.99);   → Paid $49.99 with Credit Card
    cart.setStrategy(new PayPalPayment());     cart.checkout(15.00);   → Paid $15.0 with PayPal

Java prints the double 15.00 as 15.0.

### Template Method: tea [same guide, Part 3]

    tea.makeBeverage()  →  Boiling water / Steeping the tea bag / Pouring into cup / Adding lemon

### Factory Method: Dialog (portal revision Q5)

`Dialog.render()` calls `createButton()`, then `onClick()`, then `render()`. `new HtmlDialog().render()` uses `HtmlDialog.createButton()` → `HtmlButton`, so it prints `HTML click` then `HTML render`.

### Strategy vs Template Method: the same sorter twice [Strategy vs Template handout]

- Strategy: `Sorter` holds a `SortStrategy` (Bubble or Quick) and calls `strategy.sort(arr)` between the timing lines; `setStrategy()` swaps it on the same object at runtime (composition).
- Template: `AbstractSorter` has `final sort()` that times and calls abstract `doSort()`; `BubbleSortSorter` and `QuickSortSorter` override `doSort()`; to change, create a different subclass (inheritance, chosen at creation).

### Coding round: Discount Processing (Strategy + Factory) [Demo Section 2; Coding Guide C.2]

    interface DiscountStrategy { int applyDiscount(int amount); }
    class PercentageDiscount implements DiscountStrategy {
        public int applyDiscount(int amount) { return (int) Math.round(amount * 0.90); } }
    class FlatDiscount implements DiscountStrategy {
        public int applyDiscount(int amount) { return amount - 100; } }
    class NoDiscount implements DiscountStrategy {
        public int applyDiscount(int amount) { return amount; } }
    class DiscountFactory {
        static DiscountStrategy getStrategy(String type) {
            switch (type) {
                case "PERCENTAGE": return new PercentageDiscount();
                case "FLAT":       return new FlatDiscount();
                case "NONE":       return new NoDiscount();
                default: throw new IllegalArgumentException("Invalid discount type");
            }
        }
    }
    class DiscountProcessor {
        private DiscountStrategy strategy;
        void setStrategy(DiscountStrategy s) { strategy = s; }
        int calculateFinalAmount(int amount) { return strategy.applyDiscount(amount); }
    }
    // main: for each line: try { p.setStrategy(DiscountFactory.getStrategy(type));
    //                            System.out.println(p.calculateFinalAmount(amount)); }
    //                      catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }

Sample: `1000 PERCENTAGE` → 900, `500 FLAT` → 400, `750 NONE` → 750, `800 CASH` → Invalid discount type.

## How it is asked

- **Intent definition (2 marks):** "The Adapter pattern is primarily used to…" (mid-sem Q10, missed: the learner chose "create objects without specifying concrete classes", which is Factory). "Primary intent of Singleton?" (demo Q10). "Which pattern provides an interface for creating an object but lets subclasses decide?" → Factory (re-exam Q10).
- **Scenario → pattern:** old library with `loadImage()`, app expects `read()`, cannot modify → Adapter (demo Q11, re-exam Q3 `makePayment()` vs `processPayment()`). Groups of shapes inside groups moved together → common component interface, Composite (demo Q12).
- **Code → pattern (4 marks):** `Order` holding a `Discount` field passed in the constructor → Strategy, not Singleton (mid-sem Q12, missed). `PaymentFactory.create(type)` → hides creation logic, not Decorator (mid-sem Q13, missed). `Logger` with private constructor + static instance → Singleton (re-exam Q11). `Mp3Adapter implements MediaPlayer` calling `playMp3()` → Adapter (re-exam Q14).
- **Code output:** factory with `toUpperCase()` (portal revision Q3 → prints Push); Factory Method Dialog (revision Q5 → HTML click, HTML render).
- **Coding (30-mark section):** Strategy + Factory (Discount, Payment Gateway with a Singleton). Exact names, exact exception message, exact output.
- Decorator, Observer and Template Method have not been asked directly yet; they appear as distractors, so know their intent sentences to cross them out.

## Exam recipe

1. **Underline the verb** in the question: only one → Singleton; create by type, hide new → Factory; convert an incompatible/old interface → Adapter; tree, group of groups → Composite; add behaviour on top, wrap → Decorator; notify subscribers → Observer; swap an algorithm → Strategy; fixed steps, some overridden → Template Method.
2. **Confirm with the code's shape:** private constructor + static instance → Singleton; `return new X()` by type → Factory; parent with abstract `createX()` → Factory Method; list of the same interface inside an implementer → Composite; implements interface + holds the same interface + adds → Decorator; implements target + holds a different class + renames the call → Adapter; list + register/remove + loop `update()` → Observer; interface-typed field received from outside + delegate → Strategy; `final` method calling abstract steps → Template Method.
3. **Cross out the look-alike** with the table in Traps.
4. **Coding:** interface + one class per type → factory with a switch and a throwing default (exact message) → context with `setStrategy` and a delegating method → main loop with try/catch printing `e.getMessage()` → run the sample by hand.

## Traps

- One object kept in a field is **not** a Singleton (mid-sem Q12 B). Singleton needs a private constructor and a static instance.
- A class that receives an object in its constructor is **not** a Factory; a Factory calls `new` and returns.
- "Additional behaviour dynamically attached" is Decorator's intent, not Factory's (mid-sem Q13 D).
- Adapter **changes** the interface and adds nothing; Decorator **keeps** the interface and adds behaviour; Composite holds **many** children, Decorator **one** inner object.
- Strategy = composition, swap at runtime on the same object; Template Method = inheritance, chosen by picking the subclass. Strategy vs State: the client picks the strategy; a State object changes itself.
- Observer needs a list and a notify loop; "receives updates" in an option is not enough.
- Factory vs Strategy: factory **creates** (creational), strategy **is used** (behavioural); they combine.
- Singleton constructor must be **private**; default/protected still allow `new` in the package.
- A factory that returns `null` for an unknown type causes a `NullPointerException` later; throw `IllegalArgumentException` with the exact message.
- `Math.round(double)` returns `long`: cast `(int)` for an `int` method. Strings in a `switch` match exactly: "flat" ≠ "FLAT".
- Template method is `final`: a subclass overriding it does not compile; subclasses override only the abstract steps.
- Java prints a whole `double`/`float` with `.0` (90.0, 30.0C) and drops trailing zeros (15.00 → 15.0).

## Practice

1. A logging library has `log(String)`; your app expects `Logger.write(String)` and you cannot edit the library. Which pattern, and what does the new class hold?

<details><summary>Answer</summary>

Adapter. The adapter implements your `Logger` interface, holds a reference to the library object (the adaptee) and its `write(msg)` calls `library.log(msg)`.

</details>

2. `new Sugar(new Milk(new SimpleCoffee())).cost()` with base 50, Milk +20, Sugar +10 (doubles). Output?

<details><summary>Answer</summary>

80.0. SimpleCoffee 50 → Milk 70 → Sugar 80; a double prints as 80.0.

</details>

3. A Subject registers A, B, C (observers printing their name), removes B, then notifies. Output?

<details><summary>Answer</summary>

A then C, in registration order; B was removed from the list.

</details>

4. Discount program: input lines `DISCOUNT 999 PERCENTAGE`, `DISCOUNT 50 FLAT`, `DISCOUNT 300 flat`. Output?

<details><summary>Answer</summary>

899 (999 × 0.90 = 899.1 → 899), -50 (no floor), Invalid discount type ("flat" matches no case).

</details>

5. "A report generator always opens the file, reads the header, parses the body and closes; only the body parsing differs for CSV and JSON." Which pattern? Which method is `final`?

<details><summary>Answer</summary>

Template Method. The `generate()` (template) method in the abstract parent is `final`; `parseBody()` is abstract and CSV/JSON subclasses override it.

</details>

Practise the coding problems on the course portal (login needed; open the assignment, scroll to the question number, click Attempt Now):

- [Discount Processing System (Strategy + Factory): SDSE Mid-Semester Re-examination for Practice | Coding, Q3](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/wuut1fjna8ht)
- [Payment Processing System & Gateway (Factory + Singleton + Strategy): SDSE Mid-Semester Examination | Coding, Q3](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/lp8pgp5vn4i5)
- [Real-time System Alerts (Observer + Singleton): System Design Milestone Contest - Coding, Q3](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/xt1ewqov9srq)
- [Singleton & Factory Pattern – Theme Manager: Design Patterns, Singleton, Factory - Post Class, Q1](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/ueb16zouqze5)
- [Graphic System with Composite Pattern: Composite Design Pattern, Adapter - In Class, Q1](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/77q6lo3btqac)
- [Temperature Adapter for Weather APIs: Composite Design Pattern, Adapter - In Class, Q2](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/77q6lo3btqac)
- [Cloud Storage Provider (Factory): Practice Questions - LLD, Q7](https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/oe8g5ezb3ui2)

## One-day revision

- **Design pattern** = named reusable solution (GoF, 1994). Families: creational (Singleton, Factory), structural (Composite, Decorator, Adapter), behavioural (Observer, Strategy, Template Method).
- **Singleton**: exactly one instance + global access. Private constructor, private static instance, public static `getInstance()`. Lazy (first call; needs `synchronized` for threads) vs eager (`private static final`). Use: config, logger, connection pool. Cons: global state, hard to test.
- **Factory**: hides creation; client depends on the interface (product). Simple factory = one class + switch. Factory Method = parent's abstract `createX()`, subclass decides (`RoadLogistics` → `Truck`). MCQs call both "Factory".
- **Composite**: Component → Leaf and Composite; composite loops over children (folder 120 + 200 = 320, + 5 = 325 KB).
- **Decorator**: is-a and has-a the same interface; adds then delegates; stacks at runtime (Milk(Milk(50)) = 90.0); avoids subclass explosion.
- **Adapter**: implements target, holds adaptee, translates (`read()` → `loadImage()`); makes incompatible interfaces work together.
- **Observer**: subject keeps a list; register/remove; on change loops `update()` (Phone: 24.5C, TV: 24.5C). One-to-many, pub/sub.
- **Strategy**: context holds an interface-typed algorithm and delegates; swap at runtime; removes if-else (Order + Discount).
- **Template Method**: `final` skeleton in abstract parent; abstract steps in children; parent calls child (Hollywood principle).
- **Look-alikes**: Strategy (composition, runtime) vs Template (inheritance); Adapter (new interface) vs Decorator (same + extra); Factory (creates) vs Singleton (one) vs Strategy (uses).
- **Coding**: Discount = interface + 3 classes, factory with `throw new IllegalArgumentException("Invalid discount type")`, processor with `setStrategy`, try/catch printing `e.getMessage()`; 900 / 400 / 750 / Invalid discount type.

## Two-hour revision

- Underline the verb: one → Singleton; create by type → Factory; convert interface → Adapter; group of groups → Composite; add on top → Decorator; notify → Observer; swap algorithm → Strategy; fixed steps → Template Method.
- Mid-sem misses: Q10 Adapter = incompatible interfaces work together; Q12 field + delegate = Strategy (not Singleton); Q13 create(type) = Factory hides creation (not Decorator).
- Singleton constructor is private; `a == b` is true.
- Factory: throw with the exact message, never return null.
- Strategy vs Template: composition at runtime vs inheritance at creation.
- Adapter changes the interface; Decorator keeps it.

## Thirty-minute revision

- Creational: Singleton, Factory · Structural: Composite, Decorator, Adapter · Behavioural: Observer, Strategy, Template Method.
- Singleton = private ctor + static instance + getInstance().
- Factory = create by type, client sees the interface; Factory Method = subclass decides.
- Adapter = translate an incompatible interface (Q10).
- Strategy = holds an interface field and delegates (Q12), not Singleton.
- Composite = Component → Leaf and Composite (group of groups).
- Decorator = wrap, same interface, add; Observer = list + notify loop; Template = final skeleton.
- Coding: exact names, "Invalid discount type", `(int) Math.round(amount * 0.90)`.
