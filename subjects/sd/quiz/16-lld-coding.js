window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-16-01', block: '16', topic: 'Strategy + Factory problems (Discount, Payment)', skill: 'produce',
    type: 'mcq',
    prompt: 'Discount Processing System (Strategy + Factory). Input:<pre>4\nDISCOUNT 1000 PERCENTAGE\nDISCOUNT 500 FLAT\nDISCOUNT 750 NONE\nDISCOUNT 800 CASH</pre>PERCENTAGE is 10% off with <code>(int) Math.round(amount * 0.90)</code>, FLAT is 100 off, NONE is no discount, and the factory throws <code>IllegalArgumentException("Invalid discount type")</code> for any other type. What is printed?',
    options: [
      '900<br>400<br>750<br>Invalid discount type',
      '900<br>400<br>750<br>800',
      '100<br>400<br>750<br>Invalid discount type',
      '900<br>400<br>750<br>Invalid Discount Type',
    ],
    answer: 0,
    why: '1000 × 0.90 = 900, 500 − 100 = 400, 750 unchanged. CASH matches no case, so the factory throws and the driver prints the exception message exactly as written: Invalid discount type.',
    wrong: { 1: 'An unknown type must not fall back to no discount; the factory throws and the message is printed.', 2: '100 is the discount amount, not the final amount; applyDiscount returns what the customer pays.', 3: 'The capital D and T make the line differ from the expected text, so that test fails.' },
    source: 'Demo Section 2: Discount Processing System (portal: Mid-Sem Re-exam coding, Q3)'
  },
  {
    id: 'sd-16-02', block: '16', topic: 'Reading the driver code and the exact output format', skill: 'recognize',
    type: 'mcq',
    prompt: 'The Discount driver contains:<pre>DiscountProcessor p = new DiscountProcessor();\np.setStrategy(DiscountFactory.getStrategy(t[2]));\nSystem.out.println(p.calculateFinalAmount(amount));</pre>A student submits DiscountStrategy, PercentageDiscount, FlatDiscount, NoDiscount and DiscountFactory only. What happens?',
    options: [
      'The program does not compile because DiscountProcessor is missing, so every test case fails',
      'It runs; the factory is used in place of the processor',
      'Only the PERCENTAGE test fails',
      'It compiles but throws NullPointerException on the first command',
    ],
    answer: 0,
    why: 'The driver creates DiscountProcessor and calls setStrategy and calculateFinalAmount on it. A class the driver names but you never wrote is a compile error, so no test runs at all.',
    wrong: { 1: 'Java never substitutes one class for another; a missing class name is a compile error.', 2: 'Nothing runs, so all tests fail, not one.', 3: 'A NullPointerException needs a running program; this one never compiles.' },
    source: 'new (Demo Section 2 driver)'
  },
  {
    id: 'sd-16-03', block: '16', topic: 'Strategy + Factory problems (Discount, Payment)', skill: 'explain',
    type: 'mcq',
    prompt: 'In the Discount factory, a student writes <code>default: return null;</code> instead of throwing. The driver is<pre>try {\n  p.setStrategy(DiscountFactory.getStrategy(t[2]));\n  System.out.println(p.calculateFinalAmount(amount));\n} catch (IllegalArgumentException e) {\n  System.out.println(e.getMessage());\n}</pre>What happens on <code>DISCOUNT 800 CASH</code>?',
    options: [
      'It prints Invalid discount type',
      'It prints 800',
      'calculateFinalAmount calls applyDiscount on null; the NullPointerException is not caught, so the program crashes',
      'It prints null',
    ],
    answer: 2,
    why: 'setStrategy(null) stores null, then strategy.applyDiscount(800) throws NullPointerException. The catch only handles IllegalArgumentException, so the program stops and the expected message never prints. Throw in the default branch.',
    wrong: { 0: 'The message prints only if your code throws IllegalArgumentException with that text.', 1: 'No strategy exists to return the amount; the call on null fails first.', 3: 'println never runs, because calculateFinalAmount crashes before returning.' },
    source: 'new (walk brief: factory returning null)'
  },
  {
    id: 'sd-16-04', block: '16', topic: 'Java and Python syntax for OOP', skill: 'recognize',
    type: 'mcq',
    prompt: 'The Java solution uses <code>(int) Math.round(amount * 0.90)</code>. Which Python expression gives the same result for every positive amount, including 1005 (1005 × 0.90 = 904.5)?',
    options: ['round(amount * 0.90)', 'int(amount * 0.90)', 'int(amount * 0.90 + 0.5)', 'amount * 9 // 10'],
    answer: 2,
    why: 'Math.round adds 0.5 and rounds down, so 904.5 becomes 905. int(x + 0.5) does the same for positive x: int(905.0) = 905. This is the formula the demo statement gives for Python.',
    wrong: { 0: 'Python round() is banker\'s rounding: round(904.5) = 904, the even neighbour.', 1: 'int() truncates: int(904.5) = 904.', 3: 'Floor division drops the remainder: 1005 * 9 // 10 = 904.' },
    source: 'Demo Section 2: Discount Processing System (rounding line)'
  },
  {
    id: 'sd-16-05', block: '16', topic: 'Java and Python syntax for OOP', skill: 'produce',
    type: 'input',
    prompt: 'What does Python 3 print for <code>print(round(904.5), int(904.5 + 0.5))</code>? Type the two numbers separated by a space.',
    accept: ['904 905'],
    why: 'round() sends an exact half to the even neighbour (banker\'s rounding), so 904.5 → 904. int(905.0) = 905, which is what Java\'s Math.round gives.',
    source: 'new (Coding Guide C.1)'
  },
  {
    id: 'sd-16-06', block: '16', topic: 'SRP split problems (Student Result)', skill: 'recognize',
    type: 'mcq',
    prompt: 'Student Result System: <code>StudentResult</code> must "only coordinate". Which line inside <code>StudentResult</code> breaks SRP?',
    options: [
      'int total = calculator.calculateTotal(student);',
      'System.out.println("Total: " + total);',
      'printer.printResult(student, total, pct);',
      'calculator = new ResultCalculator();  (in the default constructor)',
    ],
    answer: 1,
    why: 'Printing is ResultPrinter\'s job. A println inside StudentResult gives the coordinator a second reason to change (the output format). Calling the calculator and printer, and creating them in the constructor, is what the statement asks.',
    wrong: { 0: 'This only calls the calculator: coordination.', 2: 'This only calls the printer: coordination.', 3: 'The statement says the default constructor must create a ResultCalculator and a ResultPrinter.' },
    source: 'Demo Section 2: Student Result System (portal: Mid-Sem coding, Q2)'
  },
  {
    id: 'sd-16-07', block: '16', topic: 'SRP split problems (Student Result)', skill: 'produce',
    type: 'mcq',
    prompt: 'Student Result System, input <pre>Rahul\n80 75 85</pre>The printer prints <code>Name</code>, <code>Total</code> and the percentage with <code>String.format("%.2f", p)</code>. What is the output?',
    options: [
      'Name: Rahul<br>Total: 240<br>Percentage: 80.00',
      'Name: Rahul<br>Total: 240<br>Percentage: 80.0',
      'Name: Rahul<br>Total: 240<br>Percentage: 80',
      'Rahul<br>240<br>80.00',
    ],
    answer: 0,
    why: 'Total = 80 + 75 + 85 = 240, percentage = 240 / 3.0 = 80.0, and %.2f prints exactly two decimals: 80.00. The labels "Name: ", "Total: " and "Percentage: " are part of the expected text.',
    wrong: { 1: '80.0 is what println prints for a double; %.2f prints two digits after the point.', 2: 'The percentage is a double formatted with %.2f, never a bare 80.', 3: 'The statement requires the labels on each line.' },
    source: 'Demo Section 2: Student Result System (sample)'
  },
  {
    id: 'sd-16-08', block: '16', topic: 'SRP split problems (Student Result)', skill: 'produce',
    type: 'input',
    prompt: 'What does this Java code print?<pre>int total = 242;\ndouble p = total / 3;\nSystem.out.printf("%.2f%n", p);</pre>',
    accept: ['80.00'],
    why: 'total / 3 is int ÷ int, so Java does integer division: 80, remainder thrown away. Then 80 is stored as 80.0 and %.2f prints 80.00. With / 3.0 it would print 80.67.',
    source: 'new (Coding Guide C.3: "/ 3.0 not / 3")'
  },
  {
    id: 'sd-16-09', block: '16', topic: 'Invariant and validation problems (Valid Rectangle)', skill: 'produce',
    type: 'mcq',
    prompt: 'Valid Rectangle: a student\'s constructor is<pre>Rectangle(int length, int width) {\n  if (length &lt; 0 || width &lt; 0)\n    throw new IllegalArgumentException("Invalid dimensions");\n  this.length = length; this.width = width;\n}</pre>The driver prints <code>area()</code>, or the message if the constructor throws. What is printed for input <code>0 7</code>?',
    options: ['Invalid dimensions', '0', '7', 'Nothing: compile error'],
    answer: 1,
    why: '0 < 0 and 7 < 0 are both false, so no exception: the rectangle is built and area() = 0 × 7 = 0 is printed. The statement says length and width must be strictly positive, so the check must be <= 0 and the expected output is Invalid dimensions.',
    wrong: { 0: 'That is the expected output, but this check does not fire for 0.', 2: 'The driver prints the area, not the width.', 3: 'The code compiles; the bug is in the logic.' },
    source: 'Demo Section 2: Valid Rectangle (portal: Mid-Sem coding, Q1)'
  },
  {
    id: 'sd-16-10', block: '16', topic: 'Invariant and validation problems (Valid Rectangle)', skill: 'recognize',
    type: 'mcq',
    prompt: 'You solve Valid Rectangle in Python. The Python driver wraps the constructor call in <code>try ... except ValueError as e: print(e)</code>. What should your <code>__init__</code> do for a non-positive side?',
    options: [
      'raise ValueError("Invalid dimensions") before assigning the fields',
      'raise IllegalArgumentException("Invalid dimensions")',
      'print("Invalid dimensions") and continue',
      'set the side to 1 and continue',
    ],
    answer: 0,
    why: 'The driver catches ValueError and prints its message, so you raise ValueError with the exact text, before the fields are set, so no invalid rectangle ever exists. Python has no IllegalArgumentException; that is the Java name in the statement.',
    wrong: { 1: 'IllegalArgumentException does not exist in Python: NameError, and the program crashes.', 2: 'Printing does not stop the object being built; the driver would then also print an area.', 3: 'Silently fixing the value hides the error; the expected output is the message.' },
    source: 'Coding Guide C.4 (Python note)'
  },
  {
    id: 'sd-16-11', block: '16', topic: 'Java and Python syntax for OOP', skill: 'recognize',
    type: 'mcq',
    prompt: 'Given <code>interface Shape { double area(); }</code>, which line inside <code>class Square implements Shape</code> stops the file from compiling?',
    options: ['public double area() { return s * s; }', 'double area() { return s * s; }', 'private double s;', 'Square(double s) { this.s = s; }'],
    answer: 1,
    why: 'Interface methods are public automatically. Implementing one without public makes it package-private, a weaker access level, so Java reports "attempting to assign weaker access privileges".',
    wrong: { 0: 'This is the correct implementation.', 2: 'A private field is normal encapsulation.', 3: 'A constructor using this.s = s is valid.' },
    source: 'Coding Guide C.1 ("Compile errors that cost full marks")'
  },
  {
    id: 'sd-16-12', block: '16', topic: 'Java and Python syntax for OOP', skill: 'explain',
    type: 'mcq',
    prompt: '<code>int applyDiscount(int amount) { return Math.round(amount * 0.90); }</code> fails to compile with "possible lossy conversion from long to int". Why?',
    options: [
      'Math.round(double) returns a long, which cannot be returned as an int without a cast',
      'Math.round only accepts int arguments',
      'amount * 0.90 is an int',
      'Methods of an interface implementation must return double',
    ],
    answer: 0,
    why: 'Math.round on a double returns long. Narrowing long to int needs an explicit cast, so write return (int) Math.round(amount * 0.90);',
    wrong: { 1: 'Math.round takes a double (or float); amount * 0.90 is a double.', 2: 'Multiplying an int by 0.90 gives a double.', 3: 'The interface fixes int as the return type.' },
    source: 'Coding Guide C.1'
  },
  {
    id: 'sd-16-13', block: '16', topic: 'Strategy + Factory problems (Discount, Payment)', skill: 'produce',
    type: 'mcq',
    prompt: 'Payment Processing System & Gateway: <code>pay(amount)</code> returns <code>"Paid " + amount + " using UPI"</code> (similarly "Credit Card", "Wallet"); <code>PaymentFactory</code> maps CARD/UPI/WALLET and otherwise throws <code>IllegalArgumentException("Invalid payment method")</code>. Input commands: <code>PAY 200 UPI</code>, <code>PAY 10 CASH</code>. Output?',
    options: [
      'Paid 200 using UPI<br>Invalid payment method',
      'Paid 200 via UPI<br>Invalid payment method',
      '200<br>Invalid payment method',
      'Paid 200 using UPI<br>Invalid payment type',
    ],
    answer: 0,
    why: 'UPI → UPIPayment.pay(200) returns "Paid 200 using UPI". CASH → the factory throws and the driver prints the message "Invalid payment method".',
    wrong: { 1: 'The text is " using UPI", not " via UPI".', 2: 'pay returns a sentence, not the bare amount.', 3: '"Invalid payment type" is not the statement\'s message; it mixes up Discount\'s wording.' },
    source: 'Mid-sem coding: Payment Processing System & Gateway (portal: Mid-Sem coding, Q3)'
  },
  {
    id: 'sd-16-14', block: '16', topic: 'Strategy + Factory problems (Discount, Payment)', skill: 'recognize',
    type: 'mcq',
    prompt: 'In Payment Processing System & Gateway, which code makes <code>PaymentGateway</code> a Singleton?',
    options: [
      'private static PaymentGateway instance; private PaymentGateway() {} and a static getInstance() that creates it once',
      'A public constructor and a static counter',
      'Making processPayment static',
      'Declaring the class final',
    ],
    answer: 0,
    why: 'The private constructor blocks new PaymentGateway() from outside, and getInstance() creates the one object the first time and returns it every time after. That is the Singleton the statement asks for.',
    wrong: { 1: 'A public constructor lets anyone create more gateways.', 2: 'A static method does not stop objects from being created.', 3: 'final stops subclassing, not extra instances.' },
    source: 'Coding Guide C.7'
  },
  {
    id: 'sd-16-15', block: '16', topic: 'Reading the driver code and the exact output format', skill: 'recognize',
    type: 'mcq',
    prompt: 'A driver contains <code>Shape s = ShapeFactory.create(parts[0]);</code> where <code>parts[0]</code> is a String, then <code>System.out.println(s.area());</code> inside <code>catch (IllegalArgumentException e)</code>. Which declaration must you write?',
    options: [
      'static Shape create(String type) in class ShapeFactory',
      'Shape create(int type) in class Shape',
      'static void create(String type) in class ShapeFactory',
      'static Shape Create(String type) in class ShapeFactory',
    ],
    answer: 0,
    why: 'Called on the class name → static, in ShapeFactory. Its argument is a String, and its result goes into a Shape variable, so it returns Shape. The name create must match exactly.',
    wrong: { 1: 'The call is ShapeFactory.create with a String argument.', 2: 'void returns nothing, but the result is stored in Shape s.', 3: 'Create with a capital C is a different name in Java.' },
    source: 'new (Coding Guide routine step 1)'
  },
  {
    id: 'sd-16-16', block: '16', topic: 'Invariant and validation problems (Valid Rectangle)', skill: 'produce',
    type: 'mcq',
    prompt: 'Traffic Light: the color may only be RED, GREEN or YELLOW. <code>changeTo(newColor)</code> must throw <code>IllegalArgumentException("Invalid color")</code> for any other value and leave the current color unchanged. Which body is correct?',
    options: [
      'if (!newColor.equals("RED") &amp;&amp; !newColor.equals("GREEN") &amp;&amp; !newColor.equals("YELLOW")) throw new IllegalArgumentException("Invalid color"); this.color = newColor;',
      'this.color = newColor; if (!valid(newColor)) throw new IllegalArgumentException("Invalid color");',
      'if (newColor == "RED" || newColor == "GREEN" || newColor == "YELLOW") this.color = newColor;',
      'if (!valid(newColor)) System.out.println("Invalid color"); this.color = newColor;',
    ],
    answer: 0,
    why: 'Protect the invariant: check first, throw the exact message, and assign only after the check passes, so a bad value never reaches the field. Strings are compared with equals in Java.',
    wrong: { 1: 'It assigns before checking, so the invalid color is stored even though an exception is thrown.', 2: '== compares references, not text, and an invalid color is silently ignored instead of throwing.', 3: 'Printing does not stop the assignment, and the driver expects an exception it can catch.' },
    source: 'Mid-sem re-exam coding: Traffic Light (portal: Mid-Sem Re-exam coding, Q1)'
  }
);
