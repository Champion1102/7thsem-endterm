# SESD Mid-Semester Examination | Quiz (40 marks)

Source: https://my.newtonschool.co/course/te5l6ruv5mv7/assessment/jutewfwwnmyx
Date: 15 Oct 2026. Questions: 20 (40 marks). Score: 29/40 marks (36/64 XP); 11 of 20 correct.
Scores per question are in XP as shown by the portal (Q1-11: 2 XP each, Q12-17: 4 XP, Q18-20: 6 XP).
Tags: [correct] = correct answer; [learner's answer] = learner's choice; [learner's answer, incorrect] where the learner chose wrongly.

Wrong (9): Q1, Q6, Q9, Q10, Q11, Q12, Q13, Q16, Q19.

Q1. What is the output of the following code:

```java
public class Test {
public static void main(String[] args) {
String s1 = "Hello";
String s2 = new String("Hello");
System.out.println(s1 == s2);
System.out.println(s1.equals(s2));
}
}
```
(scored 0/2)
A. true, false
B. true, true [learner's answer, incorrect]
C. false, false
D. false, true [correct]
Explanation: == compares object references, so s1 and s2 are different objects. equals() compares their contents, which are the same: "Hello".

Q2. In standard ER Chen Notation diagram, what does a double-lined rectangle represent?
(scored 2/2)
A. A weak entity [correct; learner's answer]
B. A relationship
C. A multivalued attribute
D. A primary key
Explanation: A double-lined rectangle represents a weak entity in an ER diagram.

Q3. A Restaurant has Drivers. If a restaurant shuts down, the drivers still exist in the platform's overall fleet.
Which relationship is this, and where does the diamond sit?
(scored 2/2)
A. Composition — filled diamond on the Driver side
B. Aggregation — hollow diamond on the Restaurant side [correct; learner's answer]
C. Dependency — dashed arrow from Restaurant to Driver
D. Association — plain solid line, no diamond
Explanation: Aggregation describes a weak "has-a" relationship where the child objects (Drivers) can exist independently of the parent object's (Restaurant) lifecycle. In UML, this is represented by a hollow diamond placed on the side of the parent or "whole" class to signify that it groups the independent parts.

Q4. Which OOP principle is demonstrated when a class inherits properties and methods from another class?
(scored 2/2)
A. Encapsulation
B. Abstraction
C. Polymorphism
D. Inheritance [correct; learner's answer]
Explanation: Inheritance allows a class to acquire the properties and methods of another class.

Q5. Which of the following best describes the Open/Closed Principle?
(scored 2/2)
A. A class should be open to everyone and closed to no one
B. Once written, a class can never be edited for any reason
C. Software entities should be open for extension but closed for modification [correct; learner's answer]
D. Classes should always be split until each has one method
Explanation: (none given on the portal)

Q6. What type of polymorphism is achieved through method overriding?
(scored 0/2)
A. Compile-time polymorphism
B. Runtime polymorphism [correct]
C. Static polymorphism [learner's answer, incorrect]
D. Ad-hoc polymorphism
Explanation: Method overriding is resolved at runtime based on the actual object being referred to.

Q7. Study the ATM sequence diagram above. Notice two things: the arrow from Account back to Bank labeled active is drawn as a dashed line with an open arrowhead, and ATM has an arrow that loops back to itself for dispenseCash().
[image: ATM sequence diagram]
Which statement correctly interprets both notations?
(scored 2/2)
A. The dashed arrow is an asynchronous message, and the self-loop creates a new ATM object
B. The dashed arrow is a return message, and the self-loop shows ATM invoking its own method [correct; learner's answer]
C. The dashed arrow shows object destruction, and the self-loop shows ATM calling the Bank object
D. The dashed arrow shows inheritance, and the self-loop shows ATM inheriting from itself
Explanation: In a UML sequence diagram, a dashed line with an open arrowhead is a return message — the reply flowing back from Account to Bank after checkStatus() completes — and an arrow that starts and ends on the same lifeline is a self-message, where ATM calls its own method dispenseCash().

Q8. Which design pattern ensures that a class has only one instance and provides a global point of access to it?
(scored 2/2)
A. Factory
B. Singleton [correct; learner's answer]
C. Observer
D. Adapter
Explanation: The Singleton pattern ensures that a class has only one instance throughout the application and provides a global point of access to that instance. It is commonly used when exactly one shared object is required, such as a configuration manager or logging service.

Q9. What is the default value of an int instance variable in Java?
(scored 0/2)
A. 0 [correct]
B. null
C. 1
D. undefined [learner's answer, incorrect]
Explanation: In Java, an int instance variable gets the default value 0 if no value is assigned.

Q10. The Adapter design pattern is primarily used to:
(scored 0/2)
A. Create objects without specifying their concrete classes [learner's answer, incorrect]
B. Allow incompatible interfaces to work together [correct]
C. Notify dependents when an object changes state
D. Compose objects into tree structures
Explanation: The Adapter pattern allows two otherwise incompatible interfaces to work together by converting the interface of an existing class into the interface expected by the client. It acts as a bridge between the client and the existing class without modifying the existing class itself.

Q11. What is encapsulation primarily concerned with?
(scored 0/2)
A. Creating multiple forms of a method
B. Hiding internal state and requiring interaction through methods [correct]
C. Inheriting from multiple parent classes
D. Defining common behavior and structure through abstract classes that can be extended by multiple subclasses [learner's answer, incorrect]
Explanation: Encapsulation bundles data and methods together while controlling direct access to the object's internal state.

Q12. Which statement best describes the design used in this code?

```java
interface Discount {
double calculate(double price);
}

class RegularDiscount implements Discount {
public double calculate(double price) {
return price * 0.9;
}
}

class PremiumDiscount implements Discount {
public double calculate(double price) {
return price * 0.8;
}
}

class Order {
private Discount discount;

Order(Discount discount) {
this.discount = discount;
}

double finalPrice(double price) {
return discount.calculate(price);
}
}
```
(scored 0/4)
A. Order uses the Factory Pattern because it creates different Discount objects based on the customer's type.
B. Order uses the Singleton Pattern because a single Discount object is maintained inside the order. [learner's answer, incorrect]
C. Order uses the Strategy Pattern because different discount algorithms can be supplied without changing Order. [correct]
D. Order uses the Observer Pattern because Order automatically receives updates from different discount implementations.
Explanation: The Strategy pattern allows different algorithms to be encapsulated behind a common interface and supplied to a class at runtime. Here, Order depends on the Discount interface, so different discount strategies such as RegularDiscount and PremiumDiscount can be used without modifying Order.

Q13. What is the primary design-pattern purpose of PaymentFactory in this code?

```java
interface Payment {
void pay();
}

class Card implements Payment {
public void pay() {
System.out.println("Card");
}
}

class UPI implements Payment {
public void pay() {
System.out.println("UPI");
}
}

class PaymentFactory {
static Payment create(String type) {
if (type.equals("CARD"))
return new Card();
return new UPI();
}
}
```
(scored 0/4)
A. It ensures that only one Payment object exists throughout the application.
B. It hides the creation logic of concrete Payment objects from the client code. [correct]
C. It allows multiple Payment objects to notify each other when their state changes.
D. It allows additional behaviour to be dynamically attached to existing Payment objects. [learner's answer, incorrect]
Explanation: The Factory pattern encapsulates object creation logic and hides the instantiation details of concrete classes from the client. The client only depends on the Payment interface and does not need to know which concrete class (Card or UPI) is created.

Q14. What does this print?

```java
interface Greeter {
String hello(); // abstract method by default
}

abstract class Base {
public String hello() {
return "abstract";
}
}

class Child extends Base implements Greeter {
// no override
}

public class Test {
public static void main(String[] args) {
System.out.println(new Child().hello());
}
}
```
(scored 4/4)
A. interface
B. abstract [correct; learner's answer]
C. Compilation error — ambiguous hello()
D. Runtime exception
Explanation: Child inherits hello() from Base and also implements Greeter, which requires a hello() method. The concrete method from Base satisfies the interface contract, so no override is needed. Therefore, Base.hello() is called and the output is "abstract".

Q15. Which of the following statements about interfaces in Java is correct?
(scored 4/4)
A. A class can implement only one interface.
B. A class can skip implementing the abstract methods of an interface without being declared abstract
C. A class can implement multiple interfaces. [correct; learner's answer]
D. An interface can be instantiated using the new keyword.
Explanation: A Java class can implement multiple interfaces, allowing multiple inheritance of type. However, a class can extend only one class.

Q16. Consider the following code:

```java
class Bird {
void fly() {
System.out.println("Flying");
}
}

class Penguin extends Bird {
@Override
void fly() {
throw new UnsupportedOperationException();
}
}
```

A method receives a Bird object and calls fly() on it. Which SOLID principle is violated?
(scored 0/4)
A. SRP, because Bird contains behavior that should be separated
B. OCP, because Bird cannot support additional types of birds
C. LSP, because Penguin cannot safely substitute a Bird that is expected to fly [correct]
D. ISP, because Penguin is forced to depend on behavior that belongs to another interface [learner's answer, incorrect]
Explanation: The Liskov Substitution Principle (LSP) is violated because Penguin changes the expected behavior of its parent class by throwing an exception when fly() is called.

Q17. Consider the following code:

```java
class NotificationService {
void send(String type, String message) {
if (type.equals("EMAIL"))
System.out.println("Sending Email: " + message);
else if (type.equals("SMS"))
System.out.println("Sending SMS: " + message);
else if (type.equals("PUSH"))
System.out.println("Sending Push: " + message);
}
}
```

The application needs to support more notification types such as WHATSAPP and SLACK in the future. Which design would make the system easier to extend without modifying the existing notification-sending logic?
(scored 4/4)
A. Add a new else-if condition inside send() whenever a new notification type is introduced.
B. Create a common Notification interface with separate implementations for each notification type, and let the service work with the interface. [correct; learner's answer]
C. Add separate methods such as sendEmail(), sendSMS(), and sendPush() inside NotificationService for each supported notification type.
D. Create a separate NotificationService class for every notification type and let each service contain its own notification-sending implementation.
Explanation: This follows the Open/Closed Principle (OCP) because new notification types can be added through new implementations without modifying the existing service logic.

Q18. Consider the following code:

```java
class MySQLDatabase {
void save(String data) {
System.out.println("Saved to MySQL");
}
}

class OrderService {
private MySQLDatabase db = new MySQLDatabase();

void placeOrder(String order) {
db.save(order);
}
}
```

The application now needs to support MySQL, MongoDB, and PostgreSQL without modifying OrderService whenever a new database is introduced. Which change most appropriately addresses the SOLID violation?
(scored 6/6)
A. Create MongoDB and PostgreSQL classes that extend MySQLDatabase and select one using conditional logic
B. Create a Database interface, make each database implementation implement it, and inject Database into OrderService [correct; learner's answer]
C. Add saveMySQL(), saveMongoDB(), and savePostgreSQL() methods inside OrderService and call the required method
D. Make MySQLDatabase a singleton and add configuration inside it to dynamically switch between different database implementations
Explanation: OrderService directly depends on the concrete MySQLDatabase, creating tight coupling. By introducing a Database interface and injecting it into OrderService, the service depends on an abstraction rather than a specific database. This allows MySQL, MongoDB, PostgreSQL, or any future database to be added without modifying OrderService.

Q19. Consider the following code:

```java
class Animal {
void sound() { System.out.println("Animal sound"); }
}
class Dog extends Animal {
void sound() { System.out.println("Bark"); }
void wagTail() { System.out.println("Wagging tail"); }
}
public class Main {
public static void main(String[] args) {
Animal a = new Dog();
a.sound();
// a.wagTail(); // Line X
}
}
```

Assume the call at Line X (a.wagTail()) is uncommented. Which of the following statements is TRUE about this code?
(scored 0/6)
A. It compiles successfully and invokes the wagTail() method on the actual Dog object at runtime, producing the output "Wagging tail" [learner's answer, incorrect]
B. It compiles successfully but the method call is ignored because wagTail() is specific to Dog
C. It causes a compile-time error because wagTail() is not defined in Animal [correct]
D. It compiles successfully but throws a NoSuchMethodException at runtime
Explanation: Method access is checked using the reference type (Animal). Since Animal doesn't have wagTail(), the call cannot compile.

Q20. What will be the output of this code?

```java
class Animal {
void sound() {
System.out.println("Animal");
}

void sound(Animal a) {
System.out.println("Animal-Arg");
}
}

class Dog extends Animal {
@Override
void sound() {
System.out.println("Dog");
}

@Override
void sound(Animal a) {
System.out.println("Dog-Arg");
}
}

class Main {
public static void main(String[] args) {
Animal a = new Dog();
Dog d = new Dog();

a.sound();
a.sound(d);
d.sound(a);
}
}
```
(scored 6/6)
A. Dog / Dog-Arg / Dog-Arg [correct; learner's answer]
B. Dog / Animal-Arg / Dog-Arg
C. Animal / Animal-Arg / Dog-Arg
D. Dog / Dog-Arg / Animal-Arg
Explanation: Method overriding is resolved at runtime based on the actual object. Both a and d refer to Dog objects, so all three calls execute the overridden methods in Dog.
