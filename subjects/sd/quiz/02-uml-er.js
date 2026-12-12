window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-02-01', block: '02',
    topic: 'ER diagrams: entities, attributes, relationships, cardinality, weak entities',
    skill: 'recognize', type: 'mcq',
    prompt: 'In standard ER Chen Notation diagram, what does a double-lined rectangle represent?',
    options: ['A weak entity', 'A relationship', 'A multivalued attribute', 'A primary key'],
    answer: 0,
    why: 'A rectangle is an entity; a double rectangle is an entity that cannot be identified on its own, only through its owner (a seat inside a venue). That is a weak entity, joined to its owner by a double diamond.',
    wrong: {
      1: 'A relationship is a diamond (a double diamond for an identifying relationship), not a rectangle.',
      2: 'A multivalued attribute is a double ellipse, not a double rectangle.',
      3: 'A primary key is an underlined attribute name inside an ellipse.'
    },
    source: 'Mid-sem Q2'
  },
  {
    id: 'sd-02-02', block: '02',
    topic: 'UML class diagrams: relationships, visibility, multiplicity',
    skill: 'explain', type: 'mcq',
    prompt: 'A Restaurant has Drivers. If a restaurant shuts down, the drivers still exist in the platform\'s overall fleet.<br>Which relationship is this, and where does the diamond sit?',
    options: ['Composition — filled diamond on the Driver side', 'Aggregation — hollow diamond on the Restaurant side', 'Dependency — dashed arrow from Restaurant to Driver', 'Association — plain solid line, no diamond'],
    answer: 1,
    why: 'Restaurant has Drivers (has-a) and the drivers survive the restaurant, so it is aggregation. The hollow diamond always sits at the whole, which is Restaurant.',
    wrong: {
      0: 'Wrong twice: a filled diamond means the drivers die with the restaurant, and a diamond never sits on the part\'s side.',
      2: 'Dependency is a brief use inside one method (a parameter or local variable). A restaurant keeps its drivers over time.',
      3: 'A plain line says only "knows about". The story describes a has-a grouping, which needs a diamond.'
    },
    source: 'Mid-sem Q3 (also SDSE Quiz Contest Q1)'
  },
  {
    id: 'sd-02-03', block: '02',
    topic: 'Sequence diagrams',
    skill: 'recognize', type: 'mcq',
    prompt: 'Study the ATM sequence diagram. Notice two things: the arrow from Account back to Bank labeled <code>active</code> is drawn as a dashed line with an open arrowhead, and ATM has an arrow that loops back to itself for <code>dispenseCash()</code>.<br>Which statement correctly interprets both notations?',
    options: ['The dashed arrow is an asynchronous message, and the self-loop creates a new ATM object', 'The dashed arrow is a return message, and the self-loop shows ATM invoking its own method', 'The dashed arrow shows object destruction, and the self-loop shows ATM calling the Bank object', 'The dashed arrow shows inheritance, and the self-loop shows ATM inheriting from itself'],
    answer: 1,
    why: 'A dashed line with an open arrowhead back to the caller is a return message: Account replies "active" after Bank\'s checkStatus(). An arrow that starts and ends on the same lifeline is a self message: ATM calls its own dispenseCash().',
    wrong: {
      0: 'An asynchronous message is a solid line with an open head, and a self-loop never creates an object.',
      2: 'Destruction is a big X at the end of a lifeline, and a self-loop stays on ATM\'s own lifeline.',
      3: 'Inheritance is a class-diagram triangle; a sequence diagram shows calls over time.'
    },
    source: 'Mid-sem Q7 (also SDSE Contest 1 Q7)'
  },
  {
    id: 'sd-02-04', block: '02',
    topic: 'Sequence diagrams',
    skill: 'recognize', type: 'mcq',
    prompt: 'In a UML sequence diagram, the vertical dashed line running downward from an object\'s box represents:',
    options: ['A message being sent to the object', 'The object\'s lifeline', 'The object being destroyed', 'A return value from the object'],
    answer: 1,
    why: 'The dashed vertical line under each participant is its lifeline: the object exists as time runs down the page. Messages cross between lifelines as horizontal arrows.',
    wrong: {
      0: 'A message is a horizontal arrow from one lifeline to another, not the vertical line.',
      2: 'Destruction is drawn as a big X at the bottom of a lifeline.',
      3: 'A return is a horizontal dashed arrow back to the caller, not a vertical line.'
    },
    source: 'Demo Q4 (also Re-exam Q6)'
  },
  {
    id: 'sd-02-05', block: '02',
    topic: 'UML class diagrams: relationships, visibility, multiplicity',
    skill: 'recognize', type: 'mcq',
    prompt: 'A university has a Department class and a Professor class. A professor can exist independently of a department and may move from one department to another. A department can have multiple professors. Which UML relationship best represents this scenario?',
    options: ['Composition', 'Aggregation', 'Inheritance', 'Realization'],
    answer: 1,
    why: 'The department groups professors but does not control their life: a professor can move or outlive it. Has-a with a surviving part is aggregation, a hollow diamond at Department.',
    wrong: {
      0: 'Composition would mean the professor dies with the department; the question says the professor exists independently.',
      2: 'Inheritance needs "is a kind of". A Professor is not a kind of Department.',
      3: 'Realization is a class implementing an interface; neither class is an interface.'
    },
    source: 'Demo Q5'
  },
  {
    id: 'sd-02-06', block: '02',
    topic: 'ER diagrams: entities, attributes, relationships, cardinality, weak entities',
    skill: 'recognize', type: 'mcq',
    prompt: 'In an ER diagram, a student can enroll in multiple courses, and each course can have multiple students. Which type of relationship exists between Student and Course?',
    options: ['One-to-One', 'One-to-Many', 'Many-to-Many', 'Recursive'],
    answer: 2,
    why: 'Read it as two sentences: a student enrolls in many courses; a course has many students. Many on both sides is many-to-many (M:N), which becomes a junction table.',
    wrong: {
      0: 'One-to-one would limit each student to one course and each course to one student.',
      1: 'One-to-many needs one side limited to one (each order has one customer). Here both sides are many.',
      3: 'Recursive means an entity related to itself (an employee manages employees). Here two different entities are linked.'
    },
    source: 'Demo Q6'
  },
  {
    id: 'sd-02-07', block: '02',
    topic: 'ER diagrams: entities, attributes, relationships, cardinality, weak entities',
    skill: 'recognize', type: 'mcq',
    prompt: 'In an ER diagram, an attribute drawn inside a <code>dashed (dotted) ellipse</code> represents:',
    options: ['A multivalued attribute', 'A key attribute', 'A derived attribute', 'A composite attribute'],
    answer: 2,
    why: 'A dashed ellipse is a derived attribute: computed from other data and not stored, like age from date of birth. (Guide key; the re-exam portal shows no key.)',
    wrong: {
      0: 'A multivalued attribute (several phone numbers) is a double ellipse, not a dashed one.',
      1: 'A key attribute is drawn with its name underlined.',
      3: 'A composite attribute is an ellipse with smaller sub-ellipses (name = first + last).'
    },
    source: 'Re-exam Q7'
  },
  {
    id: 'sd-02-08', block: '02',
    topic: 'Mapping an ER diagram to tables',
    skill: 'explain', type: 'mcq',
    prompt: 'In an Uber database, the <code>TRIP</code> table has a column <code>driver_id</code> that refers to the <code>driver_id</code> primary key in the <code>DRIVER</code> table.<br>In ER/relational terms, what is <code>driver_id</code> inside the <code>TRIP</code> table called, and what does it enforce?',
    options: ['A primary key, which enforces that each TRIP row is unique and cannot ever be duplicated', 'A foreign key, which enforces that every driver_id in TRIP matches a real driver in DRIVER', 'A composite key, which enforces that TRIP depends on two columns and has no key of its own', 'A candidate key, which enforces uniqueness and fully replaces the primary key of DRIVER'],
    answer: 1,
    why: 'A column that points at another table\'s primary key is a foreign key; it enforces referential integrity. One driver has many trips, so the FK sits on the N side, TRIP.',
    wrong: {
      0: 'TRIP\'s own primary key is its trip id. Many trips share one driver_id, so it cannot be unique in TRIP.',
      2: 'A composite key is made of two or more columns; driver_id is a single column pointing elsewhere.',
      3: 'A candidate key could serve as this table\'s own key; driver_id repeats across trips and replaces nothing in DRIVER.'
    },
    source: 'SDSE Contest 1 Q2'
  },
  {
    id: 'sd-02-09', block: '02',
    topic: 'UML class diagrams: relationships, visibility, multiplicity',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which of the following is the best example of aggregation?',
    options: ['A College and its Students', 'A Human and its Heart', 'A Book and its chapters', 'A House and its Rooms'],
    answer: 0,
    why: 'Aggregation is a weak has-a where the part survives the whole. If a college shuts down, its students still exist and can join another college.',
    wrong: {
      1: 'A heart does not outlive its human in this model: strong ownership, composition.',
      2: 'Chapters belong to one book and go with it: composition.',
      3: 'Rooms are destroyed with the house: the classic composition example.'
    },
    source: 'SDSE Contest 1 Q3'
  },
  {
    id: 'sd-02-10', block: '02',
    topic: 'ER diagrams: entities, attributes, relationships, cardinality, weak entities',
    skill: 'recognize', type: 'mcq',
    prompt: 'A Chen-notation ER diagram shows CUSTOMER —1— &lt;places&gt; —N— ORDER: the <code>places</code> diamond is marked 1 on the <code>CUSTOMER</code> side and N on the <code>ORDER</code> side.<br>What does this 1:N cardinality mean?',
    options: ['One customer can place many orders, while each order is placed by only one customer', 'One order can be jointly placed by many customers, all sharing that same single order', 'Each customer is limited to placing exactly one order, and never more than that one', 'Customers and orders are unrelated here, so the diamond between them means nothing'],
    answer: 0,
    why: 'Read it as two sentences: one customer, many orders (N on the ORDER side); each order, one customer (1 on the CUSTOMER side). That is one-to-many.',
    wrong: {
      1: 'This reverses the labels: it would need N on the CUSTOMER side.',
      2: 'N on the ORDER side means many orders per customer, not exactly one.',
      3: 'A diamond with cardinality labels is exactly a relationship between the two entities.'
    },
    source: 'SDSE Contest 1 Q8 (image described in words)'
  },
  {
    id: 'sd-02-11', block: '02',
    topic: 'UML class diagrams: relationships, visibility, multiplicity',
    skill: 'recognize', type: 'mcq',
    prompt: 'A class diagram shows <code>Vehicle</code> with <code>-name: string</code>, <code>Car</code> with <code>+model: string</code> and <code>Bike</code> with <code>#cc: number</code>; Car and Bike inherit from Vehicle. What do the symbols <code>+</code>, <code>-</code> and <code>#</code> before the attributes represent?',
    options: ['They represent different types of relationships between classes', 'They represent visibility of attributes and methods', 'They represent data types of attributes', 'They represent multiplicity between classes'],
    answer: 1,
    why: 'They are visibility marks, UML\'s access modifiers: + public, - private, # protected (and ~ package).',
    wrong: {
      0: 'Relationships are drawn as lines between boxes, never as symbols inside them.',
      2: 'The data type is written after the colon: string, number.',
      3: 'Multiplicity is written as numbers (1, 0..1, *, 1..*) at the ends of a line.'
    },
    source: 'System Design Milestone Q14 (image described in words)'
  },
  {
    id: 'sd-02-12', block: '02',
    topic: 'UML class diagrams: relationships, visibility, multiplicity',
    skill: 'recognize', type: 'mcq',
    prompt: 'An <code>OrderProcessor</code> uses a <code>PaymentGateway</code> only temporarily to complete a single transaction, without keeping a permanent reference to it.<br>Which relationship and notation is correct?',
    options: ['Composition — solid line with a filled diamond', 'Aggregation — solid line with a hollow diamond', 'Dependency — dashed arrow', 'Inheritance — solid line with a hollow triangle'],
    answer: 2,
    why: 'Using another class briefly (as a parameter or local variable) with no stored field is a dependency, drawn as a dashed line with an open arrow. (Guide key; the portal shows none.)',
    wrong: {
      0: 'Composition needs a field that owns the part; here no reference is kept.',
      1: 'Aggregation is also a kept has-a field; the question says no permanent reference.',
      3: 'Inheritance needs "is a kind of"; an OrderProcessor is not a kind of PaymentGateway.'
    },
    source: 'Portal: Data Modeling / UML class diagram revision Q3'
  },
  {
    id: 'sd-02-13', block: '02',
    topic: 'UML class diagrams: relationships, visibility, multiplicity',
    skill: 'produce', type: 'mcq',
    prompt: 'In a UML diagram, a <code>Customer</code> can place zero or many <code>Orders</code>, and each <code>Order</code> belongs to exactly one <code>Customer</code>.<br>Which multiplicity correctly labels the <code>Order</code> end and the <code>Customer</code> end respectively?',
    options: ['* on the Order end, 1 on the Customer end', '1 on the Order end, * on the Customer end', '0..1 on both ends', '1..* on the Order end, 0..1 on the Customer end'],
    answer: 0,
    why: 'Each number sits beside the class it counts. Orders per customer: zero or many, so * beside Order. Customers per order: one, so 1 beside Customer.',
    wrong: {
      1: 'The numbers are at the wrong ends: this says one order has many customers.',
      2: '0..1 allows at most one order per customer, but a customer can place many.',
      3: '1..* forces at least one order and 0..1 lets an order have no customer; the story says zero or many, and exactly one.'
    },
    source: 'Portal: Data Modeling / UML class diagram revision Q4'
  },
  {
    id: 'sd-02-14', block: '02',
    topic: 'Sequence diagrams',
    skill: 'recognize', type: 'mcq',
    prompt: 'A background notification is sent while the app immediately continues its next step without waiting for any response.<br>Which <code>message</code> type and notation is correct?',
    options: ['Synchronous message — solid arrow with a filled arrowhead', 'Return message — dashed arrow back to the caller', 'Asynchronous message — solid arrow with an open arrowhead', 'Self message — an arrow looping back to the same lifeline'],
    answer: 2,
    why: 'The app does not wait, so the message is asynchronous: a solid line with an open arrowhead. (Guide key; the portal shows none.)',
    wrong: {
      0: 'Synchronous means the caller waits for a reply; here the app carries on.',
      1: 'A return is the reply coming back, not the notification being sent.',
      3: 'A self message is an object calling its own method; the notification goes to another object.'
    },
    source: 'Portal: UML sequence diagram revision Q5'
  },
  {
    id: 'sd-02-15', block: '02',
    topic: 'Use case diagrams',
    skill: 'explain', type: 'mcq',
    prompt: 'How does a use case diagram relate to a <code>sequence diagram</code>?',
    options: ['They both describe the same system behavior', 'A use case shows what the system does; a sequence shows how', 'A use case shows method calls; a sequence shows class structure', 'A sequence replaces use cases when modeling system behavior'],
    answer: 1,
    why: 'A use case diagram lists who can do what (the what). A sequence diagram takes one use case and shows the messages between objects in time order (the how).',
    wrong: {
      0: 'They work at different levels: goals versus the step-by-step messages of one goal.',
      2: 'Method calls are in sequence diagrams and class structure is in class diagrams; this mixes them up.',
      3: 'A sequence diagram details a use case; it does not replace it.'
    },
    source: 'Portal: UML sequence diagram revision Q4'
  },
  {
    id: 'sd-02-16', block: '02',
    topic: 'Use case diagrams',
    skill: 'produce', type: 'mcq',
    prompt: 'In a library system, every "Borrow Book" always checks the member\'s fines first, and "Pay Fine" happens only sometimes, when a book is returned late. How are these drawn in a use case diagram?',
    options: ['Borrow Book ┄«include»┄&gt; Check Fines, and Pay Fine ┄«extend»┄&gt; Return Book', 'Check Fines ┄«include»┄&gt; Borrow Book, and Return Book ┄«extend»┄&gt; Pay Fine', 'Borrow Book ┄«extend»┄&gt; Check Fines, and Pay Fine ┄«include»┄&gt; Return Book', 'Both are drawn as solid lines from the Member actor, with no stereotype'],
    answer: 0,
    why: '«include» is a step that always happens, with the arrow from the base (Borrow Book) to the included step. «extend» is an optional add-on, with the arrow from the extension (Pay Fine) to the base (Return Book).',
    wrong: {
      1: 'Both arrows are reversed: include points from the base to the included step, and extend points from the add-on to the base.',
      2: 'The labels are swapped: the always-step is «include» and the sometimes-step is «extend».',
      3: 'Actor lines show who uses a goal; dependencies between use cases need «include» or «extend».'
    },
    source: 'new (Guide 1.11 example)'
  },
  {
    id: 'sd-02-17', block: '02',
    topic: 'ER diagrams: entities, attributes, relationships, cardinality, weak entities',
    skill: 'explain', type: 'mcq',
    prompt: 'An <code>OrderItem</code> cannot exist without its parent <code>Order</code>, and its <code>lineNumber</code> is only unique within a specific Order.<br>How should <code>OrderItem</code> be modelled?',
    options: ['As a strong entity with a single rectangle', 'As weak entity with an identifying relationship', 'As a multivalued attribute belonging to Order', 'As a derived attribute calculated from Order'],
    answer: 1,
    why: '"Cannot exist without" and "unique only within" both define a weak entity: a double rectangle joined by a double diamond, with lineNumber as a partial key. (Guide key; the portal shows none.)',
    wrong: {
      0: 'A strong entity has a full key of its own; lineNumber is unique only inside one order.',
      2: 'OrderItem has its own attributes (product, quantity), so it is an entity, not one attribute.',
      3: 'Nothing is computed; OrderItem holds stored data.'
    },
    source: 'Portal: ER cardinality and weak entities revision Q3'
  },
  {
    id: 'sd-02-18', block: '02',
    topic: 'Mapping an ER diagram to tables',
    skill: 'produce', type: 'mcq',
    prompt: 'An ER diagram has STUDENT (studentId) M —ENROLLS IN— N COURSE (courseId), and the relationship carries <code>grade</code>. Which tables correctly implement it?',
    options: ['Student(studentId, courseId, grade) and Course(courseId)', 'Student(studentId), Course(courseId, studentId, grade)', 'Student(studentId), Course(courseId), Enrollment(studentId, courseId, grade) with PK = (studentId, courseId)', 'Student(studentId, grades), where grades holds a comma-separated list of course:grade pairs'],
    answer: 2,
    why: 'An M:N relationship becomes a junction table holding both foreign keys plus the relationship\'s own attribute (grade); its primary key is the pair of keys. Grade describes the pair, so it lives there.',
    wrong: {
      0: 'A courseId column in Student allows only one course per student, but students take many courses.',
      1: 'A studentId column in Course allows only one student per course; that is a 1:N mapping, not M:N.',
      3: 'A list in one cell breaks first normal form and cannot be searched or joined.'
    },
    source: 'new (Guide 1.12 ER → tables; related: ER revision Q5)'
  }
);
