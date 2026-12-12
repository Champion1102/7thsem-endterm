window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-04-01', block: '04', topic: 'Singleton', skill: 'recognize', type: 'mcq',
    prompt: 'Which design pattern ensures that a class has only one instance and provides a global point of access to it?',
    options: ['Factory', 'Singleton', 'Observer', 'Adapter'],
    answer: 1,
    why: 'Singleton = exactly one instance plus a global access point (a static getInstance()). Typical uses: a configuration manager, a logger, a connection pool.',
    wrong: { 0: 'A Factory creates objects of different classes by type; it does not limit how many exist.', 2: 'Observer notifies a list of subscribers when something changes.', 3: 'Adapter makes an incompatible interface fit the one the client expects.' },
    source: 'Mid-sem Q8'
  },
  {
    id: 'sd-04-02', block: '04', topic: 'Singleton', skill: 'recognize', type: 'mcq',
    prompt: 'What is the primary intent of the Singleton design pattern?',
    options: ['Allow a class to have multiple named instances', 'Ensure a class has exactly one instance', 'Create families of related objects without specifying their concrete classes', 'Separate the construction of an object from its representation'],
    answer: 1,
    why: 'Singleton restricts instantiation to one object and exposes it through a static accessor such as getInstance().',
    wrong: { 0: 'Multiple named instances is the opposite: the private constructor exists to stop a second object.', 2: 'Families of related objects is the Abstract Factory intent (which objects, not how many).', 3: 'Separating construction from representation is the Builder intent.' },
    source: 'Demo Q10'
  },
  {
    id: 'sd-04-03', block: '04', topic: 'Singleton', skill: 'recognize', type: 'mcq',
    prompt: 'Which design pattern is demonstrated by this code?<pre>class Logger {\n    private static Logger instance;\n    private Logger() { }\n    static Logger getInstance() {\n        if (instance == null)\n            instance = new Logger();\n        return instance;\n    }\n    void log(String msg) { System.out.println(msg); }\n}</pre>',
    options: ['Factory — it returns different Logger objects depending on the input type', 'Singleton — the private constructor and static accessor allow only one instance', 'Builder — it assembles the Logger step by step through chained method calls', 'Adapter — it wraps Logger to make it fit an incompatible target interface'],
    answer: 1,
    why: 'The three Singleton fingerprints are all here: a private constructor, a private static instance, and a static getInstance() that creates the object only on the first call (lazy initialisation).',
    wrong: { 0: 'getInstance() takes no type and always returns the same object, never different classes.', 2: 'There are no chained calls building parts of an object.', 3: 'Logger wraps nothing and implements no target interface.' },
    source: 'Re-exam Q11 (no instructor key; answer from Guide 3.1)'
  },
  {
    id: 'sd-04-04', block: '04', topic: 'Singleton', skill: 'recognize', type: 'mcq',
    prompt: 'Which access modifier must the constructor of a Singleton have so external classes cannot instantiate it with <code>new</code>?',
    options: ['default (package-private)', 'public', 'protected', 'private'],
    answer: 3,
    why: 'Only private stops every other class from calling new. Then the only way to get the object is the static getInstance() method.',
    wrong: { 0: 'Package-private still lets any class in the same package call new and make a second object.', 1: 'Public lets everyone call new.', 2: 'Protected allows subclasses and classes in the same package to call new.' },
    source: 'Portal: Design Patterns, Singleton, Factory revision Q1 (no instructor key)'
  },
  {
    id: 'sd-04-05', block: '04', topic: 'Factory', skill: 'recognize', type: 'mcq',
    prompt: 'What is the primary design-pattern purpose of PaymentFactory in this code?<pre>interface Payment { void pay(); }\nclass Card implements Payment { public void pay() { System.out.println("Card"); } }\nclass UPI implements Payment { public void pay() { System.out.println("UPI"); } }\nclass PaymentFactory {\n    static Payment create(String type) {\n        if (type.equals("CARD")) return new Card();\n        return new UPI();\n    }\n}</pre>',
    options: ['It ensures that only one Payment object exists throughout the application.', 'It hides the creation logic of concrete Payment objects from the client code.', 'It allows multiple Payment objects to notify each other when their state changes.', 'It allows additional behaviour to be dynamically attached to existing Payment objects.'],
    answer: 1,
    why: 'create() builds a Card or UPI from a type string and returns it as Payment. The client never writes new Card(); it depends only on the Payment interface. That is the Factory pattern.',
    wrong: { 0: 'Each call makes a new object; "only one" is Singleton, and there is no private constructor or static instance.', 2: 'Notifying others on a state change is Observer; nothing here keeps a list of listeners.', 3: 'Attaching behaviour by wrapping an existing object is Decorator; create() builds new objects. (The learner chose this in the mid-sem.)' },
    source: 'Mid-sem Q13 (commonly missed)'
  },
  {
    id: 'sd-04-06', block: '04', topic: 'Factory', skill: 'produce', type: 'mcq',
    prompt: 'What does the program print?<pre>class NotificationFactory {\n    public Notification createNotification(String channel) {\n        if (channel == null || channel.isEmpty()) return null;\n        switch (channel.toUpperCase()) {\n            case "EMAIL": return new EmailNotification();\n            case "SMS":   return new SMSNotification();\n            case "PUSH":  return new PushNotification();\n            default:      return null;\n        }\n    }\n}\n// each class prints its own name: "Email", "SMS", "Push"\nNotificationFactory f = new NotificationFactory();\nNotification n = f.createNotification("Push");\nn.notifyUser();</pre>',
    options: ['Email', 'SMS', 'Push', 'NullPointerException at runtime'],
    answer: 2,
    why: 'toUpperCase() turns "Push" into "PUSH" before the switch, so the PUSH case returns a PushNotification and notifyUser() prints Push.',
    wrong: { 0: 'The EMAIL case does not match "PUSH".', 1: 'The SMS case does not match "PUSH".', 3: 'The default (null) is reached only for an unknown channel; "Push" is upper-cased first and matches.' },
    source: 'Portal: Design Patterns, Singleton, Factory revision Q3 (no instructor key)'
  },
  {
    id: 'sd-04-07', block: '04', topic: 'Factory', skill: 'explain', type: 'mcq',
    prompt: 'Consider this classic Factory Method setup:<pre>abstract class Dialog {\n    public void render() {\n        Button okButton = createButton();\n        okButton.onClick();\n        okButton.render();\n    }\n    protected abstract Button createButton();\n}\ninterface Button { void render(); void onClick(); }\nclass HtmlButton implements Button {\n    public void render()  { System.out.println("HTML render"); }\n    public void onClick() { System.out.println("HTML click"); }\n}\nclass HtmlDialog extends Dialog {\n    protected Button createButton() { return new HtmlButton(); }\n}\n// main: Dialog dialog = new HtmlDialog(); dialog.render();</pre>Which statement is TRUE?',
    options: ['Dialog.render() violates the Factory Method pattern because it calls createButton() directly instead of creating the product itself.', 'Dialog depends only on the Button abstraction, while its subclass chooses the concrete Button; the program prints HTML click followed by HTML render.', 'The program will fail to compile because createButton() is protected and is called from render() without being overridden by the calling class.', 'Because Dialog is abstract, calling dialog.render() will throw an AbstractMethodError at runtime unless render() is also overridden in HtmlDialog.'],
    answer: 1,
    why: 'render() is written once in Dialog and calls the abstract factory method; the object is an HtmlDialog, so it returns an HtmlButton. onClick() then render() print HTML click and HTML render. The parent knows only Button: Factory Method.',
    wrong: { 0: 'Calling the abstract create method from the parent is exactly how the Factory Method works.', 2: 'A protected method may be called inside its class, and HtmlDialog overrides it, so it compiles.', 3: 'HtmlDialog is concrete and implements every abstract method; the inherited render() runs normally.' },
    source: 'Portal: Design Patterns, Singleton, Factory revision Q5 (no instructor key; answer from Guide 3.2)'
  },
  {
    id: 'sd-04-08', block: '04', topic: 'Factory', skill: 'recognize', type: 'mcq',
    prompt: 'Which design pattern provides an interface for creating an object but lets subclasses decide which concrete class to instantiate?',
    options: ['Builder', 'Factory', 'Prototype', 'Singleton'],
    answer: 1,
    why: 'That sentence is the GoF definition of the Factory Method; the options call it just Factory. The parent declares an abstract create method, and subclasses return the concrete class.',
    wrong: { 0: 'Builder constructs one complex object step by step; it is not in the syllabus.', 2: 'Prototype creates objects by copying an existing one; not in the syllabus.', 3: 'Singleton controls how many instances exist, not which subclass is created.' },
    source: 'Re-exam Q10 (no instructor key; answer from Guide 3.2)'
  },
  {
    id: 'sd-04-09', block: '04', topic: 'Composite', skill: 'recognize', type: 'mcq',
    prompt: 'A graphics editor allows users to group shapes. A group can contain individual shapes as well as other groups. When a user moves a group, every element inside it must move by the same offset. Which design best avoids writing separate movement logic for shapes and nested groups?',
    options: ['Use inheritance for every shape type.', 'Use a common component interface.', 'Use a factory for grouped objects.', 'Use observers for movement events.'],
    answer: 1,
    why: 'Composite: shapes (leaves) and groups (composites) implement the same interface with move(). A group calls move() on each child, nested groups included, so no special handling is needed at any level.',
    wrong: { 0: 'Inheritance gives you shape types, but a group is still a special case with its own movement logic.', 2: 'A factory only creates objects; it says nothing about moving a tree of them.', 3: 'Nobody subscribes to anything here; the problem is a part-whole tree, not notification.' },
    source: 'Demo Q12'
  },
  {
    id: 'sd-04-10', block: '04', topic: 'Composite', skill: 'explain', type: 'mcq',
    prompt: 'Why can a <code>Team</code> contain both <code>Developer</code> objects and other <code>Team</code> objects?<pre>interface Employee { int getSalary(); }\nclass Developer implements Employee {\n    private int salary;\n    Developer(int salary) { this.salary = salary; }\n    public int getSalary() { return salary; }\n}\nclass Team implements Employee {\n    private List&lt;Employee&gt; members = new ArrayList&lt;&gt;();\n    public void add(Employee employee) { members.add(employee); }\n    public int getSalary() {\n        int total = 0;\n        for (Employee employee : members) total += employee.getSalary();\n        return total;\n    }\n}</pre>',
    options: ['Team extends Developer', 'Both Developer and Team implement Employee', 'Developer converts Team into Employee', 'Team automatically inherits all Developer objects'],
    answer: 1,
    why: 'The list holds Employee, and both the leaf (Developer) and the composite (Team) implement Employee. That shared component interface is what lets a team hold developers and whole teams.',
    wrong: { 0: 'Team implements Employee; it does not extend Developer.', 2: 'Nothing converts types; both classes already are Employees.', 3: 'Inheritance passes on methods and fields, never objects; members are added with add().' },
    source: 'Portal: Composite Design Pattern, Adapter revision Q4 (no instructor key)'
  },
  {
    id: 'sd-04-11', block: '04', topic: 'Adapter', skill: 'recognize', type: 'mcq',
    prompt: 'The Adapter design pattern is primarily used to:',
    options: ['Create objects without specifying their concrete classes', 'Allow incompatible interfaces to work together', 'Notify dependents when an object changes state', 'Compose objects into tree structures'],
    answer: 1,
    why: 'An Adapter converts the interface of an existing class into the one the client expects, by implementing the target and translating calls to the wrapped adaptee, without modifying either side.',
    wrong: { 0: 'Creating objects without naming the class is Factory. (The learner chose this in the mid-sem.)', 2: 'Notifying dependents is Observer.', 3: 'Tree structures of parts and wholes are Composite.' },
    source: 'Mid-sem Q10 (commonly missed)'
  },
  {
    id: 'sd-04-12', block: '04', topic: 'Adapter', skill: 'recognize', type: 'mcq',
    prompt: 'A photo-editing application expects images through an <code>ImageReader</code> interface with a <code>read()</code> method. However, an old image library provides only a <code>loadImage()</code> method. Its source code cannot be modified. What should the developer introduce?',
    options: ['A Factory', 'An Adapter', 'A Decorator', 'A Singleton'],
    answer: 1,
    why: 'Two incompatible method names and an old class you cannot edit: an Adapter implements ImageReader and its read() calls loadImage() on the wrapped library object.',
    wrong: { 0: 'A Factory only creates objects; it does not translate read() into loadImage().', 2: 'A Decorator keeps the same interface and adds behaviour; here the interface itself does not match.', 3: 'A Singleton limits the number of instances; it does not fix a mismatch.' },
    source: 'Demo Q11'
  },
  {
    id: 'sd-04-13', block: '04', topic: 'Adapter', skill: 'recognize', type: 'mcq',
    prompt: 'Which design pattern best describes this code?<pre>interface MediaPlayer { void play(String file); }\nclass Mp3Player {\n    void playMp3(String f) { System.out.println("MP3: " + f); }\n}\nclass Mp3Adapter implements MediaPlayer {\n    private Mp3Player mp3 = new Mp3Player();\n    public void play(String file) { mp3.playMp3(file); }\n}</pre>',
    options: ['Decorator — it adds new behavior to Mp3Player at runtime', 'Strategy — it swaps playback algorithms dynamically', 'Adapter — it lets an incompatible Mp3Player work', 'None of these'],
    answer: 2,
    why: 'MediaPlayer is the target, Mp3Player the adaptee with a different method name, and Mp3Adapter implements the target, holds the adaptee and translates play() into playMp3(). It adds nothing new.',
    wrong: { 0: 'A Decorator keeps the same interface on both sides; here play() becomes playMp3().', 1: 'There is no family of algorithms and no way to swap one.', 3: 'It is a textbook Adapter.' },
    source: 'Re-exam Q14 (no instructor key; answer from Guide A.19)'
  },
  {
    id: 'sd-04-14', block: '04', topic: 'Adapter', skill: 'produce', type: 'mcq',
    prompt: 'An app expects <code>interface Notification { void send(String message); }</code>. An existing class has <code>void sendSMS(String message) { System.out.println("SMS: " + message); }</code> in <code>LegacySMS</code>. The code <code>Notification n = new SMSAdapter(new LegacySMS()); n.send("Hello");</code> is used. What should <code>SMSAdapter.send()</code> do?',
    options: ['Create another Notification object', 'Call sendSMS() on the wrapped LegacySMS object', 'Add LegacySMS as a child component', 'Replace the Notification interface'],
    answer: 1,
    why: 'An object adapter holds a reference to the adaptee and forwards each call under the adaptee\'s method name: send(msg) calls legacy.sendSMS(msg), which prints SMS: Hello.',
    wrong: { 0: 'The adapter translates calls; it does not create new Notification objects.', 2: 'Child components belong to Composite, not Adapter.', 3: 'The whole point is that the client\'s interface stays unchanged.' },
    source: 'Portal: Composite Design Pattern, Adapter revision Q5 (no instructor key)'
  },
  {
    id: 'sd-04-15', block: '04', topic: 'Strategy', skill: 'recognize', type: 'mcq',
    prompt: 'Which statement best describes the design used in this code?<pre>interface Discount { double calculate(double price); }\nclass RegularDiscount implements Discount {\n    public double calculate(double price) { return price * 0.9; }\n}\nclass PremiumDiscount implements Discount {\n    public double calculate(double price) { return price * 0.8; }\n}\nclass Order {\n    private Discount discount;\n    Order(Discount discount) { this.discount = discount; }\n    double finalPrice(double price) { return discount.calculate(price); }\n}</pre>',
    options: ['Order uses the Factory Pattern because it creates different Discount objects based on the customer\'s type.', 'Order uses the Singleton Pattern because a single Discount object is maintained inside the order.', 'Order uses the Strategy Pattern because different discount algorithms can be supplied without changing Order.', 'Order uses the Observer Pattern because Order automatically receives updates from different discount implementations.'],
    answer: 2,
    why: 'Discount is the strategy interface, the two classes are interchangeable algorithms, and Order is the context: it holds one Discount and delegates. A new discount is a new class, with no change to Order.',
    wrong: { 0: 'Order never calls new or looks at a customer type; it receives a ready Discount.', 1: 'Holding one object in a field is not Singleton: no private constructor, no static instance, many Discounts can exist. (The learner chose this in the mid-sem.)', 3: 'There is no list of listeners and no notify loop.' },
    source: 'Mid-sem Q12 (commonly missed)'
  },
  {
    id: 'sd-04-16', block: '04', topic: 'Strategy', skill: 'produce', type: 'mcq',
    prompt: 'In the demo Discount Processing solution, <code>DiscountFactory.getStrategy(type)</code> switches on the exact strings PERCENTAGE / FLAT / NONE (default: <code>throw new IllegalArgumentException("Invalid discount type")</code>), PercentageDiscount returns <code>(int) Math.round(amount * 0.90)</code>, FlatDiscount returns <code>amount - 100</code>, and main prints <code>e.getMessage()</code> in a catch. What are the outputs for the lines <code>DISCOUNT 999 PERCENTAGE</code>, <code>DISCOUNT 50 FLAT</code>, <code>DISCOUNT 300 flat</code>?',
    options: ['899, -50, Invalid discount type', '899, 0, 200', '900, -50, 200', '899.1, -50, Invalid discount type'],
    answer: 0,
    why: '999 × 0.90 = 899.1, which rounds to 899. FLAT has no floor, so 50 − 100 = -50. "flat" in lowercase matches no case, so the factory throws and the catch prints the message.',
    wrong: { 1: 'There is no floor at 0, and lowercase "flat" is not FLAT.', 2: '899.1 rounds down to 899, and lowercase "flat" throws.', 3: 'Math.round plus the (int) cast gives an int, so no decimals are printed.' },
    source: 'new (adapted from Demo Section 2, Discount Processing System)'
  },
  {
    id: 'sd-04-17', block: '04', topic: 'Decorator', skill: 'produce', type: 'mcq',
    prompt: '<code>SimpleCoffee.cost()</code> returns 50. <code>Milk</code> and <code>Sugar</code> extend <code>CoffeeDecorator</code> (which implements Coffee and holds <code>protected Coffee inner</code>); Milk returns <code>inner.cost() + 20</code> and Sugar returns <code>inner.cost() + 10</code>, all <code>double</code>. What does <code>System.out.println(new Milk(new Sugar(new SimpleCoffee())).cost());</code> print?',
    options: ['80.0', '70.0', '30.0', '20.0'],
    answer: 0,
    why: 'The call goes inward to SimpleCoffee (50); on the way back Sugar adds 10 (60) and Milk adds 20 (80). A double prints with .0, so 80.0.',
    wrong: { 1: '70.0 forgets Sugar, which is a wrapper too.', 2: '30.0 forgets the base coffee at the centre.', 3: '20.0 is Milk alone, as if it did not delegate inward.' },
    source: 'new (built on Guide 3.5)'
  },
  {
    id: 'sd-04-18', block: '04', topic: 'Decorator', skill: 'explain', type: 'mcq',
    prompt: 'A café app must let customers add any mix of milk, sugar and caramel to any drink at order time, and new extras will be added later. Which pattern fits, and why not one subclass per combination?',
    options: ['Decorator: each extra wraps the drink (same interface) and adds its cost; subclasses for 3 extras would already need 2 × 2 × 2 = 8 combinations', 'Adapter: each extra converts the drink to a new interface', 'Composite: a drink holds a list of child drinks', 'Singleton: one shared drink object for all customers'],
    answer: 0,
    why: 'Decorators wrap an object of the same interface, add behaviour and delegate, and stack in any order at runtime. One subclass per combination doubles with every new extra and cannot change at runtime.',
    wrong: { 1: 'An Adapter changes the interface; every extra here keeps the Drink interface.', 2: 'Composite holds many children and treats a group like one item; an extra wraps exactly one inner drink.', 3: 'Each order needs its own drink; one shared object would mix customers\' orders.' },
    source: 'new (Guide 3.5 and the look-alike table)'
  },
  {
    id: 'sd-04-19', block: '04', topic: 'Observer', skill: 'produce', type: 'mcq',
    prompt: '<code>WeatherStation</code> keeps <code>List&lt;Observer&gt; observers</code>; <code>setTemperature(float t)</code> stores t and calls <code>update(t)</code> on each observer in order. PhoneDisplay prints <code>"Phone: " + t + "C"</code> and TVDisplay prints <code>"TV: " + t + "C"</code>. What is printed?<pre>station.registerObserver(phone);\nstation.registerObserver(tv);\nstation.removeObserver(phone);\nstation.setTemperature(30f);</pre>',
    options: ['Phone: 30.0C then TV: 30.0C', 'TV: 30.0C', 'TV: 30C', 'Nothing, because phone was removed'],
    answer: 1,
    why: 'After removeObserver(phone) the list holds only tv, so the notify loop calls tv.update(30.0f). Java prints a float as 30.0, giving TV: 30.0C.',
    wrong: { 0: 'phone left the list before the change, so it is not notified.', 2: 'A float prints with a decimal point: 30.0, not 30.', 3: 'Only phone was removed; tv is still subscribed.' },
    source: 'new (adapted from the Observer guide\'s WeatherStation)'
  },
  {
    id: 'sd-04-20', block: '04', topic: 'Template Method', skill: 'explain', type: 'mcq',
    prompt: 'A data importer always runs <code>open() → parse() → close()</code>; only <code>parse()</code> differs for CSV and JSON. The team writes <code>abstract class DataParser { public final void run() { open(); parse(); close(); } abstract void parse(); }</code> with CSVParser and JSONParser overriding <code>parse()</code>. Which statement is TRUE?',
    options: ['This is Template Method: the final run() fixes the order, and the parent calls the subclass\'s parse() (inheritance).', 'This is Strategy: the parser object is swapped at runtime through composition.', 'CSVParser should override run() to call its own steps in a different order.', 'This is Factory Method because parse() returns a new object.'],
    answer: 0,
    why: 'A final method in an abstract parent fixing the sequence, with abstract steps filled by subclasses, is Template Method. The parent calls the child (Hollywood principle); variation is chosen by picking the subclass.',
    wrong: { 1: 'There is no context holding a parser object; the variation lives in a subclass override (inheritance), not a swapped object.', 2: 'run() is final; overriding it does not compile, and fixing the order is the point.', 3: 'parse() returns nothing; Factory Method is a create method that returns a product.' },
    source: 'new (Guide 3.8 data parser; Strategy vs Template handout)'
  }
);
