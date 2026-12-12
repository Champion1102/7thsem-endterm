window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-01-01', block: '01', topic: 'Polymorphism (compile-time and run-time)',
    skill: 'produce', type: 'mcq',
    prompt: 'Assume the call at Line X (<code>a.wagTail()</code>) is uncommented. Which statement is TRUE?<pre>class Animal {\n    void sound() { System.out.println("Animal sound"); }\n}\nclass Dog extends Animal {\n    void sound() { System.out.println("Bark"); }\n    void wagTail() { System.out.println("Wagging tail"); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog();\n        a.sound();\n        // a.wagTail(); // Line X\n    }\n}</pre>',
    options: [
      'It compiles successfully and invokes the wagTail() method on the actual Dog object at runtime, producing the output "Wagging tail"',
      'It compiles successfully but the method call is ignored because wagTail() is specific to Dog',
      'It causes a compile-time error because wagTail() is not defined in Animal',
      'It compiles successfully but throws a NoSuchMethodException at runtime'
    ],
    answer: 2,
    why: 'Step 1 (compile time) checks the call against the reference type Animal. Animal has no wagTail(), so the compiler stops. Step 2, where the Dog object would matter, never happens. Fix: ((Dog) a).wagTail().',
    wrong: {
      0: 'The object is a Dog, but the compiler only reads the reference type Animal, which has no wagTail().',
      1: 'Java never silently ignores a call: it either compiles and runs or it is an error.',
      3: 'This is caught at compile time, so there is no runtime exception.'
    },
    source: 'Mid-sem Q19'
  },
  {
    id: 'sd-01-02', block: '01', topic: 'Polymorphism (compile-time and run-time)',
    skill: 'produce', type: 'mcq',
    prompt: 'What will be the output?<pre>class Animal {\n    void sound() { System.out.println("Animal"); }\n    void sound(Animal a) { System.out.println("Animal-Arg"); }\n}\nclass Dog extends Animal {\n    @Override void sound() { System.out.println("Dog"); }\n    @Override void sound(Animal a) { System.out.println("Dog-Arg"); }\n}\nAnimal a = new Dog();\nDog d = new Dog();\na.sound();\na.sound(d);\nd.sound(a);</pre>',
    options: ['Dog / Dog-Arg / Dog-Arg', 'Dog / Animal-Arg / Dog-Arg', 'Animal / Animal-Arg / Dog-Arg', 'Dog / Dog-Arg / Animal-Arg'],
    answer: 0,
    why: 'For each call, compile time picks the shape: sound() or sound(Animal) (a Dog argument fits Animal). Run time picks the version in the actual object, a Dog every time, and Dog overrides both shapes.',
    wrong: {
      1: 'a.sound(d) runs in the Dog object; the argument d only helps choose the shape sound(Animal), not the class.',
      2: 'This uses the reference type Animal at run time. Overridden methods run in the object type, Dog.',
      3: 'd.sound(a) runs on a Dog object, which overrides sound(Animal), so it prints Dog-Arg.'
    },
    source: 'Mid-sem Q20'
  },
  {
    id: 'sd-01-03', block: '01', topic: 'Polymorphism (compile-time and run-time)',
    skill: 'recognize', type: 'mcq',
    prompt: 'What type of polymorphism is achieved through method overriding?',
    options: ['Compile-time polymorphism', 'Runtime polymorphism', 'Static polymorphism', 'Ad-hoc polymorphism'],
    answer: 1,
    why: 'An overridden method is chosen while the program runs, from the actual object (dynamic dispatch). That is runtime polymorphism; overloading is the compile-time kind.',
    wrong: {
      0: 'Compile-time polymorphism is overloading: the compiler picks by declared parameter types.',
      2: 'Static polymorphism is another name for compile-time polymorphism (overloading).',
      3: 'Ad-hoc polymorphism names overloading-style choice by argument types, not overriding.'
    },
    source: 'Mid-sem Q6'
  },
  {
    id: 'sd-01-04', block: '01', topic: 'Classes and objects',
    skill: 'produce', type: 'mcq',
    prompt: 'What is the output?<pre>public class Test {\n    public static void main(String[] args) {\n        String s1 = "Hello";\n        String s2 = new String("Hello");\n        System.out.println(s1 == s2);\n        System.out.println(s1.equals(s2));\n    }\n}</pre>',
    options: ['true, false', 'true, true', 'false, false', 'false, true'],
    answer: 3,
    why: '== compares references: s1 points at the pooled literal, s2 at a brand-new object from new String, so false. equals() compares the letters, which match, so true.',
    wrong: {
      0: 'This swaps the two: == is the one that is false here, equals() is true.',
      1: '== never calls equals(). new String always builds a separate object, so == is false.',
      2: 'equals() compares content, and both hold "Hello", so it is true.'
    },
    source: 'Mid-sem Q1'
  },
  {
    id: 'sd-01-05', block: '01', topic: 'Classes and objects',
    skill: 'produce', type: 'mcq',
    prompt: 'What will be printed?<pre>String a = "Java";\nString b = "Ja" + "va";\nString c = "Ja";\nString d = c + "va";\nSystem.out.println(a == b);\nSystem.out.println(a == d);</pre>',
    options: ['true, true', 'true, false', 'false, true', 'false, false'],
    answer: 1,
    why: '"Ja" + "va" is two literals, a compile-time constant joined by the compiler and pooled, so b is the same object as a (true). c + "va" uses a variable, so it is built at run time as a new object (false).',
    wrong: {
      0: 'd is built at run time from the variable c, so it is a new object and a == d is false.',
      2: 'This swaps them: the literal-only join is pooled, the variable join is new.',
      3: 'a == b is true because "Ja" + "va" is joined at compile time and pooled.'
    },
    source: 'Mid-sem re-exam Q8 (no portal key; Practice Bank A.3)'
  },
  {
    id: 'sd-01-06', block: '01', topic: 'Classes and objects',
    skill: 'recognize', type: 'mcq',
    prompt: 'What is the default value of an <code>int</code> instance variable in Java?',
    options: ['0', 'null', '1', 'undefined'],
    answer: 0,
    why: 'Fields (instance variables) get default values when the object is created: 0 for every number type, false for boolean, null for objects. Only local variables get no default.',
    wrong: {
      1: 'null is the default for object fields such as String, not for the primitive int.',
      2: 'Java never starts a field at 1.',
      3: 'undefined is a JavaScript value; Java has no such thing.'
    },
    source: 'Mid-sem Q9'
  },
  {
    id: 'sd-01-07', block: '01', topic: 'Classes and objects',
    skill: 'produce', type: 'mcq',
    prompt: 'What will be printed?<pre>public class Test {\n    public static void main(String[] args) {\n        int x;\n        System.out.println(x);\n    }\n}</pre>',
    options: ['0', 'null', 'Compilation error', 'Runtime exception'],
    answer: 2,
    why: 'x is a local variable. Local variables get no default value, and reading one before it is assigned is a compile error ("variable x might not have been initialized").',
    wrong: {
      0: '0 would be printed only if x were a field of a class; locals get no default.',
      1: 'int is a primitive and can never be null, and a local gets no default anyway.',
      3: 'The program never runs; the compiler rejects it first.'
    },
    source: 'Mid-sem re-exam Q12 (no portal key; Practice Bank A.4)'
  },
  {
    id: 'sd-01-08', block: '01', topic: 'Classes and objects',
    skill: 'produce', type: 'mcq',
    prompt: 'What will be the output?<pre>class Coach { String strategy = "defensive"; }\nclass Team {\n    Coach coach;\n    Team(Coach coach) { this.coach = coach; }\n}\nCoach c = new Coach();\nTeam barcelona = new Team(c);\nTeam realMadrid = new Team(c);\nbarcelona.coach.strategy = "attacking";\nSystem.out.println(realMadrid.coach.strategy);</pre>',
    options: ['defensive', 'attacking', 'null', 'Compilation error'],
    answer: 1,
    why: 'There is one new Coach(), so one Coach object. Both teams store a copy of the same reference, so the change made through barcelona is seen through realMadrid.',
    wrong: {
      0: 'defensive would need two Coach objects; passing c copies the reference, not the object.',
      2: 'strategy is set to "defensive" and then changed; it is never null.',
      3: 'Every line is legal Java.'
    },
    source: 'Demo Q1'
  },
  {
    id: 'sd-01-09', block: '01', topic: 'Inheritance',
    skill: 'produce', type: 'mcq',
    prompt: 'What happens?<pre>class Animal {\n    String name;\n    Animal(String name) { this.name = name; }\n}\nclass Dog extends Animal {\n    Dog(String name) {\n        // No explicit super(...) call\n        System.out.println("Dog constructor");\n    }\n}\nDog d = new Dog("Bruno");</pre>',
    options: [
      'Compilation fails',
      'It compiles fine, since Java automatically passes a default name value into the parent constructor',
      'It compiles fine, because a subclass is never actually required to call its parent\'s constructor',
      'It runs, but the Animal part stays fully uninitialized until super() is later called by hand'
    ],
    answer: 0,
    why: 'With no super(...), Java inserts super() with no arguments. Animal has only Animal(String), so there is nothing to call and compilation fails. Fix: super(name); as the first line.',
    wrong: {
      1: 'Java never invents arguments; it inserts exactly super().',
      2: 'Every subclass constructor calls a parent constructor, written or inserted.',
      3: 'The code never runs; the error is at compile time, and the parent part is always built first.'
    },
    source: 'Portal: SDSE Contest 1 Q5'
  },
  {
    id: 'sd-01-10', block: '01', topic: 'Polymorphism (compile-time and run-time)',
    skill: 'produce', type: 'mcq',
    prompt: 'What will be printed?<pre>class A { static String who() { return "A"; } }\nclass B extends A { static String who() { return "B"; } }\npublic class Test {\n    public static void main(String[] args) {\n        A obj = new B();\n        System.out.println(obj.who());\n    }\n}</pre>',
    options: ['A', 'B', 'Compilation Error', 'Runtime Exception'],
    answer: 0,
    why: 'Static methods are hidden, not overridden. A static call is decided by the reference type (A) at compile time, so A.who() runs.',
    wrong: {
      1: 'B would print only if who() were an instance method overridden by B.',
      2: 'Calling a static method through an object variable is legal (just poor style).',
      3: 'Nothing fails at run time; the call is fixed at compile time.'
    },
    source: 'Mid-sem re-exam Q17 (no portal key; Practice Bank A.1)'
  },
  {
    id: 'sd-01-11', block: '01', topic: 'Inheritance',
    skill: 'produce', type: 'mcq',
    prompt: 'What will be printed?<pre>class Base {\n    Base() { init(); }\n    void init() { System.out.println("Base init"); }\n}\nclass Derived extends Base {\n    int x = 10;\n    @Override void init() { System.out.println("Derived init x=" + x); }\n}\nnew Derived();</pre>',
    options: ['Base init', 'Derived init x=10', 'Derived init x=0', 'Compilation error'],
    answer: 2,
    why: 'Order: fields zeroed, Base() runs and calls init(); the object is a Derived, so the overridden init() runs; only after Base() returns is x = 10 assigned. So x is still 0.',
    wrong: {
      0: 'Dynamic dispatch works inside a constructor: the object is a Derived.',
      1: 'The field initialiser x = 10 runs after the parent constructor finishes.',
      3: 'Calling an overridable method from a constructor is legal, though risky.'
    },
    source: 'Mid-sem re-exam Q19 (no portal key; Practice Bank A.4)'
  },
  {
    id: 'sd-01-12', block: '01', topic: 'Encapsulation',
    skill: 'recognize', type: 'mcq',
    prompt: 'What is encapsulation primarily concerned with?',
    options: [
      'Creating multiple forms of a method',
      'Hiding internal state and requiring interaction through methods',
      'Inheriting from multiple parent classes',
      'Defining common behavior and structure through abstract classes that can be extended by multiple subclasses'
    ],
    answer: 1,
    why: 'Encapsulation bundles data with its methods and hides the data (private), so it changes only through methods that check the rules.',
    wrong: {
      0: 'Many forms of a method is polymorphism.',
      2: 'Java classes cannot inherit from multiple parent classes at all; this is not encapsulation.',
      3: 'That describes abstraction with abstract classes, the mid-sem\'s wrong pick.'
    },
    source: 'Mid-sem Q11'
  },
  {
    id: 'sd-01-13', block: '01', topic: 'Encapsulation',
    skill: 'recognize', type: 'mcq',
    prompt: 'A stock-trading app has a <code>Stock</code> class with a field <code>sharePrice</code>. The <code>Stock</code> class itself and any subclass such as <code>TechStock</code> should access <code>sharePrice</code> directly. Unrelated classes that are not subclasses and are outside the package should not. Which access modifier should be used?',
    options: ['protected', 'public', 'private', 'None of the above'],
    answer: 0,
    why: 'protected opens a member to the class, its package and its subclasses (even in other packages), and blocks unrelated outside classes.',
    wrong: {
      1: 'public lets every class in, including unrelated outside ones.',
      2: 'private blocks TechStock too.',
      3: 'protected fits exactly.'
    },
    source: 'Portal: SDSE Contest 1 Q11'
  },
  {
    id: 'sd-01-14', block: '01', topic: 'Abstraction',
    skill: 'explain', type: 'mcq',
    prompt: 'A payment system has a <code>PaymentProcessor</code> interface. Different classes implement it for UPI, credit cards and net banking. The checkout service only interacts with <code>PaymentProcessor</code> and does not know how each payment method works internally. What is the main benefit of this design?',
    options: [
      'It hides implementation details from the client',
      'It prevents all runtime errors',
      'It removes the need for concrete implementations and allows the interface to handle all payment processing internally.',
      'It guarantees faster payment processing'
    ],
    answer: 0,
    why: 'This is abstraction: the checkout depends on a contract, and each payment method\'s details stay inside its own class, so new methods can be added without changing the checkout.',
    wrong: {
      1: 'No design prevents all runtime errors; "all" is a warning word.',
      2: 'The interface has no processing code here; the concrete classes still do the work.',
      3: 'Abstraction is about hiding details and easy change, not speed.'
    },
    source: 'Demo Q2'
  },
  {
    id: 'sd-01-15', block: '01', topic: 'Polymorphism (compile-time and run-time)',
    skill: 'explain', type: 'mcq',
    prompt: 'Classes <code>UPI</code> and <code>CreditCard</code> both extend <code>Payment</code> and override <code>process()</code>. <code>Payment p = new UPI(); p.process();</code> prints "UPI Payment". The last two lines are replaced with <code>Payment p = new CreditCard(); p.process();</code> and it prints "Card Payment". Which statement best explains the behavior?',
    options: [
      'The method is selected using the reference type.',
      'The method is selected using the object type at runtime.',
      'The child method is called only after casting.',
      'The parent method always executes before the child method.'
    ],
    answer: 1,
    why: 'This is dynamic method dispatch: the reference type Payment never changed, but the object did, and the overridden process() of the actual object ran.',
    wrong: {
      0: 'The reference type stayed Payment in both cases, yet the output changed, so it cannot be the decider.',
      2: 'No cast is needed: process() exists in Payment, so the call compiles and dispatches.',
      3: 'Overriding replaces the parent method; the parent version does not also run.'
    },
    source: 'Demo Q3'
  },
  {
    id: 'sd-01-16', block: '01', topic: 'Interfaces and abstract classes',
    skill: 'produce', type: 'mcq',
    prompt: 'What does this print?<pre>interface Greeter {\n    String hello(); // abstract method by default\n}\nabstract class Base {\n    public String hello() { return "abstract"; }\n}\nclass Child extends Base implements Greeter {\n    // no override\n}\nSystem.out.println(new Child().hello());</pre>',
    options: ['interface', 'abstract', 'Compilation error — ambiguous hello()', 'Runtime exception'],
    answer: 1,
    why: 'Child inherits a public hello() from Base, and that concrete method satisfies Greeter\'s contract. So Base.hello() runs and prints "abstract".',
    wrong: {
      0: 'An interface method has no body here, so there is nothing that could print "interface".',
      2: 'There is only one implementation, Base\'s, so nothing is ambiguous.',
      3: 'The call is an ordinary inherited method; nothing fails at run time.'
    },
    source: 'Mid-sem Q14'
  },
  {
    id: 'sd-01-17', block: '01', topic: 'Interfaces and abstract classes',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which of the following is NOT allowed inside a Java interface?',
    options: ['A default method with a body', 'A static method with a body', 'A private helper method', 'A protected instance method'],
    answer: 3,
    why: 'Interface members are public by design, because a contract is for everyone. Default and static methods (Java 8) and private helpers (Java 9) are allowed; protected is not.',
    wrong: {
      0: 'Default methods with bodies are allowed since Java 8.',
      1: 'Static methods with bodies are allowed since Java 8.',
      2: 'Private helper methods are allowed since Java 9.'
    },
    source: 'Mid-sem re-exam Q15 (no portal key; Practice Bank A.7)'
  },
  {
    id: 'sd-01-18', block: '01', topic: 'Composition vs inheritance',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which example shows a weak use of inheritance?',
    options: ['Car is a Vehicle', 'Dog is an Animal', 'Engine is a Car', 'Bicycle is a Vehicle'],
    answer: 2,
    why: 'An engine is not a kind of car; it is a part of a car. That is has-a, so Car should hold an Engine field (composition).',
    wrong: {
      0: 'A car really is a vehicle: a valid is-a.',
      1: 'A dog really is an animal: a valid is-a.',
      3: 'A bicycle really is a vehicle: a valid is-a.'
    },
    source: 'Portal: System Design Milestone Q10'
  },
  {
    id: 'sd-01-19', block: '01', topic: 'Polymorphism (compile-time and run-time)',
    skill: 'produce', type: 'mcq',
    prompt: 'What does this print?<pre>class P {\n    String n = "P";\n    void show() { System.out.println("P.show"); }\n}\nclass C extends P {\n    String n = "C";\n    void show() { System.out.println("C.show"); }\n}\nP o = new C();\nSystem.out.println(o.n);\no.show();</pre>',
    options: ['P then C.show', 'C then C.show', 'P then P.show', 'C then P.show'],
    answer: 0,
    why: 'Fields are not polymorphic: o.n uses the reference type P, so it prints P. show() is an overridden instance method, so the object type C\'s version runs: C.show.',
    wrong: {
      1: 'A field does not follow the object: o is declared P, so o.n reads P\'s field.',
      2: 'show() is overridden, so the object (a C) decides at run time.',
      3: 'This reverses both rules: fields follow the reference type, overridden methods follow the object.'
    },
    source: 'new (adapted from Guide 1.5 drill 3)'
  },
  {
    id: 'sd-01-20', block: '01', topic: 'Encapsulation',
    skill: 'explain', type: 'mcq',
    prompt: 'A <code>Rectangle</code> must always have width &gt; 0 and height &gt; 0. Which design best keeps this rule true?',
    options: [
      'Public fields width and height, with a comment asking callers to use positive values',
      'Private fields, plus a constructor and setters that reject non-positive values, plus getters',
      'Private fields with plain getters and setters for both, with no checks',
      'Make Rectangle abstract so nobody can create an invalid one'
    ],
    answer: 1,
    why: 'The rule is a class invariant. Encapsulation protects it: hide the fields and check every way in (constructor and setters). This is the coding round\'s Valid Rectangle idea.',
    wrong: {
      0: 'A comment enforces nothing; any class can still write a negative value.',
      2: 'Unchecked getters and setters for every field effectively recreate public fields.',
      3: 'An abstract class cannot be instantiated at all, but its subclasses could still hold invalid values; it does not check anything.'
    },
    source: 'new (related: demo coding Valid Rectangle; Guide 1.2)'
  }
);
