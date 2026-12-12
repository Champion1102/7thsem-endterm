window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-03-01', block: '03', topic: 'Single Responsibility Principle (SRP)', skill: 'explain', type: 'mcq',
    prompt: 'A developer designs an OrderService class with the following methods:<br>- placeOrder() – validates and places an order.<br>- calculateDiscount() – applies discount rules.<br>- generateInvoice() – creates an invoice.<br>- sendNotification() – sends order updates.<br><br>The team proposes extracting calculateDiscount() and generateInvoice() into separate classes. However, both extracted classes still need to access order data and business rules. Which consideration is most important when deciding whether this refactoring genuinely improves SRP?',
    options: ['Whether each class has a single, cohesive reason to change.', 'Whether every class contains an equal number of methods.', 'Whether all extracted classes implement a common interface.', 'Whether the original service has fewer dependencies.'],
    answer: 0,
    why: 'SRP is about grouping work around one reason to change, not about method counts. Extracting methods that still share the same order data and rules can add coupling instead of improving the design.',
    wrong: { 1: 'Equal method counts say nothing about responsibilities; a class may have many methods and one reason to change.', 2: 'A common interface is a tool for OCP/DIP; it does not decide how many jobs a class has.', 3: 'Fewer dependencies can be a side effect, but a class with few dependencies can still do three unrelated jobs.' },
    source: 'Demo Q8'
  },
  {
    id: 'sd-03-02', block: '03', topic: 'Single Responsibility Principle (SRP)', skill: 'recognize', type: 'mcq',
    prompt: 'Which statement about <b>SRP</b> is correct?',
    options: ['A class following SRP must contain exactly one method', 'SRP means one class per file, regardless of its behaviour', 'SRP means one reason to change, even with several methods', 'SRP and OCP are the same principle with different names'],
    answer: 2,
    why: 'SRP (Single Responsibility Principle) means a class has one reason to change. It can have several methods as long as they all serve the same responsibility.',
    wrong: { 0: 'Method count is not the rule: the split Invoice class keeps a constructor and getTotal().', 1: 'Files are a packaging choice; SRP is about responsibilities.', 3: 'OCP (Open/Closed Principle) is about adding behaviour without editing code, a different rule.' },
    source: 'Portal: SDSE quiz contest Q5'
  },
  {
    id: 'sd-03-03', block: '03', topic: 'Single Responsibility Principle (SRP)', skill: 'explain', type: 'mcq',
    prompt: 'After splitting a bloated <code>Chef</code> class into GarlicBreadChef, VegPizzaChef, etc., what is one concrete benefit?',
    options: ['The program runs at a faster CPU clock speed', 'Each class can be tested alone, with changes isolated to one class', 'The program no longer needs interfaces anywhere in the design', 'The inheritance depth automatically increases across all chef classes'],
    answer: 1,
    why: 'The benefit of an SRP split is that each class can be tested on its own and a change request touches only the class responsible for it.',
    wrong: { 0: 'Design principles do not change the CPU (central processing unit) clock speed.', 2: 'Splitting classes does not remove the need for interfaces; often you add one.', 3: 'SRP is not about inheritance depth, and splitting does not increase it automatically.' },
    source: 'Portal: SOLID SRP/OCP revision Q4 (no key; answer from Practice Bank A.14)'
  },
  {
    id: 'sd-03-04', block: '03', topic: 'Open/Closed Principle (OCP)', skill: 'recognize', type: 'mcq',
    prompt: 'Which of the following best describes the Open/Closed Principle?',
    options: ['A class should be open to everyone and closed to no one', 'Once written, a class can never be edited for any reason', 'Software entities should be open for extension but closed for modification', 'Classes should always be split until each has one method'],
    answer: 2,
    why: 'OCP: add new behaviour by adding new code (a new class behind an interface), not by modifying code that already works and is tested.',
    wrong: { 0: 'OCP is not about access or visibility.', 1: 'Too strong: bug fixes are allowed. OCP is about adding new behaviour without editing tested code.', 3: 'That is a misreading of SRP, not OCP.' },
    source: 'Mid-sem Q5'
  },
  {
    id: 'sd-03-05', block: '03', topic: 'Open/Closed Principle (OCP)', skill: 'produce', type: 'mcq',
    prompt: '<pre>class NotificationService {\n  void send(String type, String message) {\n    if (type.equals("EMAIL"))\n      System.out.println("Sending Email: " + message);\n    else if (type.equals("SMS"))\n      System.out.println("Sending SMS: " + message);\n    else if (type.equals("PUSH"))\n      System.out.println("Sending Push: " + message);\n  }\n}</pre>The application needs to support more notification types such as WHATSAPP and SLACK in the future. Which design would make the system easier to extend without modifying the existing notification-sending logic?',
    options: ['Add a new else-if condition inside send() whenever a new notification type is introduced.', 'Create a common Notification interface with separate implementations for each notification type, and let the service work with the interface.', 'Add separate methods such as sendEmail(), sendSMS(), and sendPush() inside NotificationService for each supported notification type.', 'Create a separate NotificationService class for every notification type and let each service contain its own notification-sending implementation.'],
    answer: 1,
    why: 'An interface with one class per type means a new type is a new class and the service never changes: open for extension, closed for modification (OCP).',
    wrong: { 0: 'Another else-if edits the tested send() method for every new type, the exact OCP smell.', 2: 'Separate methods still live inside NotificationService, so each new type still edits it.', 3: 'A whole service per type duplicates the service and gives callers no common type.' },
    source: 'Mid-sem Q17'
  },
  {
    id: 'sd-03-06', block: '03', topic: 'Open/Closed Principle (OCP)', skill: 'recognize', type: 'mcq',
    prompt: 'Adding a new payment type to the method below requires editing existing, already-tested code:<pre>double fee(String type, double amt) {\n  if (type.equals("CARD")) return amt * 0.02;\n  else if (type.equals("UPI")) return amt * 0.005;\n  return 0;\n}</pre>This is a violation of which principle, and why?',
    options: ['LSP — subtypes cannot substitute the base type', 'SRP — the method performs more than one responsibility and performs more than one task', 'OCP — the code is not closed against modification when new behavior is added', 'DIP — the method depends on a concrete class'],
    answer: 2,
    why: '"Requires editing existing code" for every new type is the OCP signal. The fix is a payment interface with one class per type.',
    wrong: { 0: 'There are no subclasses, so nothing fails to substitute.', 1: 'Computing a fee is one job; branches of one calculation are not several reasons to change.', 3: 'No concrete class is created or used inside fee().' },
    source: 'Mid-sem re-exam Q2 (no key; answer from Practice Bank A.15)'
  },
  {
    id: 'sd-03-07', block: '03', topic: 'Open/Closed Principle (OCP)', skill: 'explain', type: 'mcq',
    prompt: 'A teammate claims the code below follows the Open/Closed Principle:<pre>interface Shape { double area(); }\nclass Circle implements Shape {\n  double r;\n  public double area() { return 3.14 * r * r; }\n}\nclass AreaCalculator {\n  double totalArea(Shape[] shapes) {\n    double sum = 0;\n    for (Shape s : shapes) sum += s.area();\n    return sum;\n  }\n}</pre>Is this claim correct and why?',
    options: ['No — AreaCalculator must be edited every time a new shape is added', 'No — OCP requires inheritance instead of interface-based design', 'Yes — a new shape just implements Shape; AreaCalculator never changes', 'Yes, but only if Circle is marked final'],
    answer: 2,
    why: 'AreaCalculator only calls s.area() through the Shape interface. A new shape is a new class implementing Shape, and AreaCalculator is never edited: that is OCP.',
    wrong: { 0: 'AreaCalculator has no type checks; it works for any Shape without edits.', 1: 'Interfaces plus polymorphism are the main tool for OCP; inheritance is not required.', 3: 'final on Circle has nothing to do with whether AreaCalculator must change.' },
    source: 'Portal: SOLID SRP/OCP revision Q5 (no key; answer from Practice Bank A.15)'
  },
  {
    id: 'sd-03-08', block: '03', topic: 'Open/Closed Principle (OCP)', skill: 'recognize', type: 'mcq',
    prompt: 'A <code>Shape</code> class has one method with if/else branches computing area for circle, square, triangle. To add a new shape you must edit this method. Which principle is violated, and why?',
    options: ['SRP — the method is too long', 'OCP — adding a shape forces modification of existing, working code', 'Neither — the design allows shapes to be handled in one method', 'OCP — each shape should be replaceable without changing the method'],
    answer: 1,
    why: 'An if/else on a type that grows with each new type forces edits to working code: the OCP smell. Fix: a Shape interface with area() and one class per shape.',
    wrong: { 0: 'Length is not the SRP test; the method has one job (area).', 2: 'It works, but each new shape edits tested code, which is exactly what OCP warns against.', 3: 'Right letter, wrong reason: "replaceable" describes LSP (substitution), not the edit-to-extend problem.' },
    source: 'Portal: SOLID SRP/OCP revision Q1 (no key; answer from Practice Bank A.15)'
  },
  {
    id: 'sd-03-09', block: '03', topic: 'Liskov Substitution Principle (LSP)', skill: 'recognize', type: 'mcq',
    prompt: '<pre>class Bird {\n  void fly() { System.out.println("Flying"); }\n}\nclass Penguin extends Bird {\n  @Override\n  void fly() { throw new UnsupportedOperationException(); }\n}</pre>A method receives a Bird object and calls fly() on it. Which SOLID principle is violated?',
    options: ['SRP, because Bird contains behavior that should be separated', 'OCP, because Bird cannot support additional types of birds', 'LSP, because Penguin cannot safely substitute a Bird that is expected to fly', 'ISP, because Penguin is forced to depend on behavior that belongs to another interface'],
    answer: 2,
    why: 'A method written for Bird breaks when handed a Penguin: the child cannot safely replace its parent. That is the Liskov Substitution Principle. Key phrase: "a method receives a Bird".',
    wrong: { 0: 'Bird has one small job; nothing mixes responsibilities.', 1: 'New birds can be added as subclasses; the problem is that one breaks callers.', 3: 'The commonly missed trap: there is no interface here, and the story is a caller breaking on substitution, not a fat interface.' },
    source: 'Mid-sem Q16 (commonly missed)'
  },
  {
    id: 'sd-03-10', block: '03', topic: 'Liskov Substitution Principle (LSP)', skill: 'recognize', type: 'mcq',
    prompt: 'Which statement best captures the <b>Liskov Substitution Principle</b>?',
    options: ['A subclass must provide more methods than its parent class', 'A subtype should replace its parent type without breaking correctness', 'A class should have only one reason to change its behaviour and contains only one method', 'High-level modules should depend on suitable abstractions'],
    answer: 1,
    why: 'LSP: objects of a subtype must be usable wherever the parent type is expected, without breaking the program.',
    wrong: { 0: 'The number of methods is irrelevant; behaviour must match the parent\'s promises.', 2: 'This is a garbled SRP (and SRP does not require one method).', 3: 'This is DIP (Dependency Inversion Principle).' },
    source: 'Portal: SDSE quiz contest Q3'
  },
  {
    id: 'sd-03-11', block: '03', topic: 'Liskov Substitution Principle (LSP)', skill: 'recognize', type: 'mcq',
    prompt: '<pre>class MyList {\n  void add(int x) { /* stores x */ }\n}\nclass ReadOnlyList extends MyList {\n  @Override void add(int x) {\n    throw new UnsupportedOperationException();\n  }\n}</pre>A method receives a <code>MyList</code> and calls <code>add()</code> on it. Which SOLID principle is violated?',
    options: ['SRP, because MyList mixes storage and validation', 'OCP, because MyList cannot support new list types', 'LSP, because ReadOnlyList cannot safely supports add()', 'ISP, because ReadOnlyList depends on an unused method'],
    answer: 2,
    why: 'Same pattern as the Penguin: a caller written for MyList breaks when given ReadOnlyList, whose add() throws. A child that cannot safely replace its parent violates LSP.',
    wrong: { 0: 'MyList does one thing (stores items); there is no mixed responsibility.', 1: 'New list types can be added as subclasses; the issue is one of them breaking callers.', 3: 'There is no interface, and the story is a caller breaking on substitution.' },
    source: 'Mid-sem re-exam Q16 (no key; answer from Practice Bank A.16)'
  },
  {
    id: 'sd-03-12', block: '03', topic: 'Liskov Substitution Principle (LSP)', skill: 'explain', type: 'mcq',
    prompt: 'A Penguin extends Bird overrides <code>fly()</code> to throw an exception because penguins can\'t fly. What\'s the cleanest SOLID-aligned fix?',
    options: ['LSP — keep fly() and allow exceptions for non-flying birds', 'ISP — separate flying behaviour into a Flyable interface', 'SRP — remove fly() and give each bird fewer responsibilities', 'OCP — make Bird concrete and extend it for flying behaviour'],
    answer: 1,
    why: 'The violation is LSP, but the cleanest fix is ISP-style: move fly() into a separate Flyable interface so only birds that fly promise to fly. Penguin then never has to throw.',
    wrong: { 0: 'Allowing exceptions is the violation itself; callers that trust Bird still crash.', 2: 'Removing fly() everywhere breaks birds that fly; the problem is not several jobs in one class.', 3: 'Extending a concrete Bird keeps the inheritance that caused the problem.' },
    source: 'Portal: LSP, ISP, DIP revision Q2 (no key; answer from guide p3 "Penguin fix")'
  },
  {
    id: 'sd-03-13', block: '03', topic: 'Liskov Substitution Principle (LSP)', skill: 'produce', type: 'mcq',
    prompt: 'Square extends Rectangle, and Square overrides setWidth() and setHeight() so both sides always stay equal. What does this code return, and which principle does it show?<pre>Rectangle r = new Square();\nr.setWidth(5);\nr.setHeight(4);\nreturn r.area();</pre>',
    options: ['20, no violation', '16, an LSP violation: code written for Rectangle expected 20', '25, an OCP violation', '16, an ISP violation: Square is forced to have setWidth()'],
    answer: 1,
    why: 'setHeight(4) on a Square also sets the width to 4, so the area is 4 × 4 = 16. Code written for Rectangle expected 5 × 4 = 20. A child that surprises its parent\'s callers breaks LSP.',
    wrong: { 0: '20 is what a real Rectangle gives; the Square changes both sides on each set.', 2: '25 would need both sides to be 5, but the last call sets them to 4. And nothing needs editing, so it is not OCP.', 3: 'Square uses setWidth(); it is not an unused forced method. The problem is the surprising behaviour.' },
    source: 'new (instructor\'s Square/Rectangle example, SOLID notes p. 5)'
  },
  {
    id: 'sd-03-14', block: '03', topic: 'Interface Segregation Principle (ISP)', skill: 'explain', type: 'mcq',
    prompt: '<pre>interface Worker {\n  void work();\n  void eat();\n  void sleep();\n}\nclass Robot implements Worker {\n  public void work() { System.out.println("Working"); }\n  public void eat() { }\n  public void sleep() { }\n}</pre>They say: "I left <code>eat()</code> and <code>sleep()</code> empty — no exception, no problem." Is this still an ISP violation?',
    options: ['No — empty methods mean there\'s no violation', 'No — as long as nothing throws, ISP is satisfied', 'Yes — Robot is forced to implement methods it does not actually need', 'Yes — but only because Robot should extend Worker, not implement it'],
    answer: 2,
    why: 'ISP is broken when a class is forced to implement methods it does not need. Empty bodies only hide it. Split Worker into Workable, Eatable and Sleepable; Robot implements only Workable.',
    wrong: { 0: 'An empty body is still a forced method that callers can call and silently get nothing.', 1: 'Throwing or not does not matter for ISP; being forced to write the method is the violation.', 3: 'A class implements an interface; the problem is the interface\'s size, not extends vs implements.' },
    source: 'Portal: LSP, ISP, DIP revision Q5 (no key; answer from Practice Bank A.16)'
  },
  {
    id: 'sd-03-15', block: '03', topic: 'Interface Segregation Principle (ISP)', skill: 'explain', type: 'mcq',
    prompt: 'The lecture notes that "ISP is essentially SRP applied to interfaces." What does this mean?',
    options: ['Interfaces should contain exactly one method for every implementation', 'Like a class, an interface should have one focused purpose', 'SRP and ISP are unrelated principles', 'Every interface must be implemented by exactly one class'],
    answer: 1,
    why: 'SRP gives a class one reason to change; ISP gives an interface one focused purpose (a role such as Flyable or Workable), so no implementer is forced to carry unrelated methods.',
    wrong: { 0: 'An interface may have several methods if they serve one purpose; "one method" is the same misreading as for SRP.', 2: 'They are closely related; that is the point of the phrase.', 3: 'Small interfaces are meant to be implemented by many classes (Human and Robot both implement Workable).' },
    source: 'Portal: LSP, ISP, DIP revision Q3 (no key; answer from guide p3)'
  },
  {
    id: 'sd-03-16', block: '03', topic: 'Dependency Inversion Principle (DIP)', skill: 'recognize', type: 'mcq',
    prompt: 'Which of the following best describes the Dependency Inversion Principle?',
    options: ['High-level modules should depend directly on low-level modules', 'High-level and low-level modules should both depend on abstractions', 'A class should have only one reason to change', 'A class should be open for extension but closed for modification'],
    answer: 1,
    why: 'DIP: high-level modules (business rules) should not depend on low-level modules (details); both depend on abstractions such as interfaces. This removes tight coupling.',
    wrong: { 0: 'This is the smell DIP removes, stated as if it were the rule.', 2: 'This is SRP.', 3: 'This is OCP.' },
    source: 'Demo Q7 (also re-exam Q4)'
  },
  {
    id: 'sd-03-17', block: '03', topic: 'Dependency Inversion Principle (DIP)', skill: 'produce', type: 'mcq',
    prompt: '<pre>class MySQLDatabase {\n  void save(String data) { System.out.println("Saved to MySQL"); }\n}\nclass OrderService {\n  private MySQLDatabase db = new MySQLDatabase();\n  void placeOrder(String order) { db.save(order); }\n}</pre>The application now needs to support MySQL, MongoDB, and PostgreSQL without modifying OrderService whenever a new database is introduced. Which change most appropriately addresses the SOLID violation?',
    options: ['Create MongoDB and PostgreSQL classes that extend MySQLDatabase and select one using conditional logic', 'Create a Database interface, make each database implementation implement it, and inject Database into OrderService', 'Add saveMySQL(), saveMongoDB(), and savePostgreSQL() methods inside OrderService and call the required method', 'Make MySQLDatabase a singleton and add configuration inside it to dynamically switch between different database implementations'],
    answer: 1,
    why: 'OrderService is tightly coupled to a concrete MySQLDatabase. Introduce a Database interface and inject it through the constructor; OrderService depends on the abstraction and never changes for a new database.',
    wrong: { 0: 'Conditional selection brings back the OCP if-else chain, and MongoDB is not a kind of MySQL.', 2: 'Three save methods mean editing OrderService for every database.', 3: 'A singleton keeps the dependency on one concrete class and adds global state.' },
    source: 'Mid-sem Q18'
  },
  {
    id: 'sd-03-18', block: '03', topic: 'Dependency Inversion Principle (DIP)', skill: 'explain', type: 'mcq',
    prompt: 'An airline booking system supports multiple payment providers. Initially, FlightBookingService directly creates a StripePayment object. Later, the team introduces PaymentGateway as an interface and injects its implementation. However, the team also wants to add a new payment provider without modifying the existing booking service. Which design best achieves this while following DIP?',
    options: ['The booking service selects providers using conditional statements.', 'Each payment provider extends the booking service.', 'The booking service depends on PaymentGateway, with providers implementing it.', 'The booking service creates payment provider objects dynamically at runtime whenever a new payment option is required.'],
    answer: 2,
    why: 'The high-level booking logic depends on the PaymentGateway abstraction. New providers implement it and are injected, so the booking service is never edited (DIP, which also gives OCP).',
    wrong: { 0: 'Conditionals mean editing the service for each provider: the OCP smell.', 1: 'A provider is not a kind of booking service; this inheritance makes no sense.', 3: 'Creating provider objects inside the service means naming concrete classes, the smell DIP removes.' },
    source: 'Demo Q9'
  },
  {
    id: 'sd-03-19', block: '03', topic: 'Dependency Inversion Principle (DIP)', skill: 'recognize', type: 'mcq',
    prompt: 'The code below is a refactored version of an earlier tightly-coupled design:<pre>interface MessageSender { void send(String msg); }\nclass EmailSender implements MessageSender {\n  public void send(String m) { System.out.println("Email: " + m); }\n}\nclass AlertService {\n  private final MessageSender sender;\n  AlertService(MessageSender sender) { this.sender = sender; }\n  void alert(String m) { sender.send(m); }\n}</pre>Which SOLID improvement does this refactoring demonstrate?',
    options: ['AlertService now depends on abstraction (DIP)', 'AlertService now has a single responsibility (SRP)', 'EmailSender can now substitute any of its subclasses (LSP)', 'A large interface has been split into smaller ones (ISP)'],
    answer: 0,
    why: 'What changed is where the sender comes from: AlertService depends on the MessageSender interface and receives it through its constructor (constructor injection). That is DIP.',
    wrong: { 1: 'Tempting because the class is small, but its responsibility did not change; its dependency did.', 2: 'LSP is about children replacing parents; nothing here concerns subclass behaviour.', 3: 'MessageSender has one method; no large interface was split.' },
    source: 'Mid-sem re-exam Q18 (no key; answer from Practice Bank A.17)'
  },
  {
    id: 'sd-03-20', block: '03', topic: 'Dependency Inversion Principle (DIP)', skill: 'explain', type: 'mcq',
    prompt: 'How does <b>DIP</b> support the Open/Closed Principle?',
    options: ['By depending on abstractions, new implementations can be added without changing high-level code', 'By deleting all interfaces so there\'s less code to change', 'By making every field public for easy access', 'By using inheritance, new implementations can extend existing classes without changing interfaces'],
    answer: 0,
    why: 'When a high-level class depends on an injected interface, a new implementation is just a new class plugged in from outside. The high-level class is never edited, which is OCP.',
    wrong: { 1: 'DIP adds interfaces; deleting them would bring back concrete dependencies.', 2: 'Public fields break encapsulation and have nothing to do with DIP.', 3: 'DIP works through abstractions and injection, not by extending concrete classes.' },
    source: 'Portal: LSP, ISP, DIP revision Q4 (no key; answer from guide p3)'
  }
);
