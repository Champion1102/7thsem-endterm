// Subject manifest for System Design (SESD / SDSE), end-semester exam 2026-12-14.
// Same shape as subjects/nlp/subject.js; see subjects/AUTHORING.md and
// research/system-design/brief.md. Topic names are the official syllabus bullets
// (LLD 1–3, HLD 1–11) in the instructor's numbering; block 16 is the LLD coding round.
window.registerSubject({
  id: 'sd',
  title: 'System Design',
  long: 'System Design (LLD + HLD)',
  mark: '⌘',
  goal: 'Score high: 40 MCQ marks, 30 LLD coding marks, 30 HLD written + diagram marks.',
  motto: 'Know each pattern the paper repeats: Java output rules, UML symbols, SOLID smells, pattern verbs, and the HLD trade-off behind every choice.',
  quizPrefix: 'sd',
  // Online exam, 10:00–13:00: 20 MCQs (40), 3 LLD coding problems (30), 10 short HLD
  // answers + 1 HLD diagram question, AI-evaluated (30). research/system-design/brief.md.
  examDate: '2026-12-14',
  finalWalks: ['01','02','03','04','05','06','07','08','09','10','11','12','13','14','15','16'],
  recommendedOrder: [
    { block: '01', film: '', why: 'Java output questions (reference vs object type, overloading, == vs equals, defaults) were 4 of the 9 mid-sem misses and recur in every quiz.', needs: [] },
    { block: '03', film: '', why: 'SOLID: 3 demo MCQs plus mid-sem Q16–Q18, and the coding round grades SRP/OCP/DIP structure.', needs: ['01'] },
    { block: '04', film: '', why: 'Design patterns: 3 demo MCQs, 3 mid-sem misses (Adapter, Strategy, Factory) and the demo coding problem (Strategy + Factory).', needs: ['03'] },
    { block: '16', film: '', why: 'The 30-mark coding round: Discount (Strategy + Factory), Student Result (SRP), Valid Rectangle (invariant), with exact output formats.', needs: ['04'] },
    { block: '02', film: '', why: 'UML, sequence and ER symbols: 3 demo MCQs and 3 mid-sem questions, pure recognition marks.', needs: ['01'] },
    { block: '05', film: '', why: 'Latency, throughput and Little\'s law (demo Q20), and FR/NFR, which the diagram question grades.', needs: [] },
    { block: '06', film: '', why: 'Vertical vs horizontal and stateless servers: 2 demo written questions and several portal MCQs.', needs: ['05'] },
    { block: '07', film: '', why: 'Load balancing algorithms, health checks and consistent-hashing routing: demo written Q2 and MCQ Q17.', needs: ['06'] },
    { block: '08', film: '', why: 'Caching: 2 demo written questions (cache-aside, write-through vs write-back) plus LRU and stampede MCQs.', needs: ['06'] },
    { block: '11', film: '', why: 'CAP, ACID/BASE and consistent hashing: demo MCQs Q14, Q18, Q19 and written Q8, Q9.', needs: ['10'] },
    { block: '10', film: '', why: 'Indexes, replication lag and sharding: demo Q13 and written Q4, plus many portal MCQs.', needs: ['05'] },
    { block: '15', film: '', why: 'The HLD diagram question (Instagram in the demo): 5 numbered parts, AI-evaluated. The six syllabus systems.', needs: ['08', '11', '12'] },
    { block: '12', film: '', why: 'Message queues: demo written Q10 (two benefits, one problem) and queue vs pub/sub.', needs: ['06'] },
    { block: '09', film: '', why: 'CDN: demo MCQ Q16 and written Q8.', needs: ['08'] },
    { block: '13', film: '', why: 'Monolith vs microservices, API gateway, fault isolation (demo Q15), polling vs WebSocket vs SSE.', needs: ['07'] },
    { block: '14', film: '', why: 'Rate limiting, idempotency keys and seat locking: needed for the flash-sale and movie-ticket design problems.', needs: ['13'] },
  ],
  blocks: [
    {
      id: '01', slug: '01-oop', title: 'LLD 1 · Object-Oriented Programming', priority: 'top',
      evidence: 'Mid-sem Q1, Q4, Q6, Q9, Q11, Q14, Q15, Q19, Q20; demo Q1–Q3; re-exam Q1, Q5, Q8, Q12, Q15, Q17, Q19, Q20; all OOP revision quizzes.',
      lessons: [],
      topics: [
        'Classes and objects', 'Encapsulation', 'Abstraction', 'Inheritance',
        'Polymorphism (compile-time and run-time)', 'Interfaces and abstract classes', 'Composition vs inheritance',
      ],
    },
    {
      id: '02', slug: '02-uml-er', title: 'LLD 1 · UML, class, sequence and ER diagrams', priority: 'high',
      evidence: 'Mid-sem Q2, Q3, Q7; demo Q4–Q6; re-exam Q6, Q7, Q13; UML, sequence and ER revision quizzes.',
      lessons: [],
      topics: [
        'UML class diagrams: relationships, visibility, multiplicity', 'Sequence diagrams', 'Use case diagrams',
        'ER diagrams: entities, attributes, relationships, cardinality, weak entities', 'Mapping an ER diagram to tables',
      ],
    },
    {
      id: '03', slug: '03-solid', title: 'LLD 2 · SOLID principles', priority: 'top',
      evidence: 'Demo Q7–Q9; mid-sem Q5, Q16–Q18; re-exam Q2, Q4, Q16, Q18; demo coding Student Result (SRP).',
      lessons: [],
      topics: [
        'Single Responsibility Principle (SRP)', 'Open/Closed Principle (OCP)', 'Liskov Substitution Principle (LSP)',
        'Interface Segregation Principle (ISP)', 'Dependency Inversion Principle (DIP)',
      ],
    },
    {
      id: '04', slug: '04-design-patterns', title: 'LLD 3 · Design patterns', priority: 'top',
      evidence: 'Demo Q10–Q12; mid-sem Q8, Q10, Q12, Q13; re-exam Q3, Q10, Q11, Q14; demo coding Discount (Strategy + Factory).',
      lessons: [],
      topics: ['Singleton', 'Factory', 'Composite', 'Decorator', 'Adapter', 'Observer', 'Strategy', 'Template Method'],
    },
    {
      id: '05', slug: '05-hld-fundamentals', title: 'HLD 1 · Fundamentals', priority: 'high',
      evidence: 'Demo Q20 (7,200 req/hr, 5 s → 10 workers); HLD intro quizzes; FR/NFR graded in the diagram question.',
      lessons: [],
      topics: [
        'How a request travels: DNS, IP, HTTP, REST and status codes', 'Latency vs throughput',
        'Capacity estimation', 'Functional vs non-functional requirements', 'Design trade-offs',
      ],
    },
    {
      id: '06', slug: '06-scaling', title: 'HLD 2 · Scaling', priority: 'high',
      evidence: 'Demo written Q1 (vertical vs horizontal) and Q5 (stateless); placement quiz sticky-session crash; HLD intro quizzes.',
      lessons: [],
      topics: ['Vertical vs horizontal scaling and their limits', 'Stateful vs stateless servers and session storage', 'Autoscaling under traffic spikes'],
    },
    {
      id: '07', slug: '07-load-balancing', title: 'HLD 3 · Load balancing', priority: 'high',
      evidence: 'Demo written Q2 (least-connections vs round-robin) and MCQ Q17; load-balancer revision quiz; milestone Q15, Q17, Q19.',
      lessons: [],
      topics: [
        'Load balancing algorithms: round robin, weighted, least connections, IP hash', 'Health checks',
        'Sticky sessions and state loss', 'L4 vs L7, reverse proxy and API gateway as a single entry point',
      ],
    },
    {
      id: '08', slug: '08-caching', title: 'HLD 4 · Caching', priority: 'top',
      evidence: 'Demo written Q4 (cache-aside) and Q6 (write-through vs write-back); placement Q8 (LRU trace), Q9 (stampede); caching revision quiz.',
      lessons: [],
      topics: [
        'Cache-aside (lazy loading)', 'Write-through vs write-back', 'TTL and stale data', 'Cache invalidation',
        'Cache stampede', 'Eviction policies: LRU, LFU, FIFO',
      ],
    },
    {
      id: '09', slug: '09-cdn', title: 'HLD 5 · CDN', priority: 'core',
      evidence: 'Demo Q16 (stale CDN video → invalidate) and written Q3; caching/CDN revision quiz.',
      lessons: [],
      topics: ['What a CDN is and which content suits it', 'Pull vs push CDN and geographic latency', 'Edge cache purge and invalidation'],
    },
    {
      id: '10', slug: '10-databases', title: 'HLD 6 · Databases', priority: 'high',
      evidence: 'Demo Q13 (too many indexes) and written Q7 (replication lag); placement Q6, Q10; database revision quiz; milestone Q3, Q8, Q24.',
      lessons: [],
      topics: [
        'SQL vs NoSQL and choosing a database', 'Indexing: faster reads, slower writes',
        'Replication, replication lag and read-your-writes', 'Sharding: range vs hash, hotspots, rebalancing',
      ],
    },
    {
      id: '11', slug: '11-distributed-theory', title: 'HLD 7 · Distributed-systems theory', priority: 'top',
      evidence: 'Demo Q14 (BASE), Q18 (ring removal), Q19 (partition, never oversell); written Q8 (CAP), Q9 (consistent hashing); placement Q7; quiz contest Q9.',
      lessons: [],
      topics: [
        'CAP theorem', 'Strong vs eventual consistency', 'ACID vs BASE',
        'Network partitions, double-booking and overselling', 'Consistent hashing and virtual nodes',
      ],
    },
    {
      id: '12', slug: '12-messaging', title: 'HLD 8 · Messaging', priority: 'core',
      evidence: 'Demo written Q10 (why a queue: two benefits, one problem).',
      lessons: [],
      topics: ['Why a message queue: decoupling and absorbing spikes', 'Duplicates, ordering and idempotent consumers', 'Queue vs pub/sub'],
    },
    {
      id: '13', slug: '13-architecture', title: 'HLD 9 · Architecture and communication', priority: 'core',
      evidence: 'Demo Q15 (fault isolation); placement Q3 (database per service), Q4 (WebSocket); milestone Q12 (long polling).',
      lessons: [],
      topics: [
        'Monolith vs modular monolith vs microservices', 'API gateway responsibilities', 'Fault isolation',
        'Polling, long polling, WebSockets and SSE',
      ],
    },
    {
      id: '14', slug: '14-api-protection', title: 'HLD 10 · API protection', priority: 'core',
      evidence: 'Needed by the flash-sale and movie-ticket design problems; 429 and idempotency appear in the worksheets.',
      lessons: [],
      topics: ['Rate limiting', 'Idempotency and safe retries', 'Seat locking and payment failure'],
    },
    {
      id: '15', slug: '15-design-problems', title: 'HLD 11 · End-to-end design problems', priority: 'top',
      evidence: 'Demo Section 4: Instagram diagram question, 5 numbered parts, AI-evaluated. The syllabus lists six systems.',
      lessons: [],
      topics: [
        'How to answer a design question', 'Photo-sharing app (Instagram-style)', 'Online bookstore catalog under peak load',
        'E-commerce sale traffic', 'Live sports score updates', 'News app serving a global audience',
        'Movie ticket booking (concurrency and double-booking)',
      ],
    },
    {
      id: '16', slug: '16-lld-coding', title: 'LLD coding round', priority: 'top',
      evidence: 'Demo Section 2: Discount Processing System (Strategy + Factory), Student Result System (SRP), Valid Rectangle (invariant); 51 portal practice problems.',
      lessons: [],
      topics: [
        'Reading the driver code and the exact output format', 'Strategy + Factory problems (Discount, Payment)',
        'SRP split problems (Student Result)', 'Invariant and validation problems (Valid Rectangle)', 'Java and Python syntax for OOP',
      ],
    },
  ],
});
