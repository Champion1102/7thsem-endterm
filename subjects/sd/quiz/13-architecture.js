window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-13-01', block: '13', topic: 'Fault isolation', skill: 'recognize', type: 'mcq',
    prompt: 'A food delivery application has separate services for order management, payments, and delivery tracking. During a festival, the payment service becomes unavailable, but users can still browse restaurants and add items to their carts. Which property of a distributed system does this architecture demonstrate?',
    options: ['Data normalization', 'Fault isolation', 'Strong consistency', 'Centralized processing'],
    answer: 1,
    why: 'One service (payments) failed and the other independent services kept working. A failure that stays inside one part instead of bringing down the whole application is fault isolation, like watertight compartments in a ship.',
    wrong: {
      0: 'Data normalization is a schema-design idea (splitting tables to avoid repeated data); it says nothing about surviving failures.',
      2: 'Strong consistency means every read sees the latest write; the story is about staying up, not data agreement.',
      3: 'Centralized processing is the opposite of separate services: with one central part, the payment failure would stop everything.'
    },
    source: 'Demo Q15'
  },
  {
    id: 'sd-13-02', block: '13', topic: 'Monolith vs modular monolith vs microservices', skill: 'recognize', type: 'mcq',
    prompt: 'In microservices, <code>database per service</code> means…',
    options: ['All services share one large database to keep queries simple', 'Each service is deployed to every region', 'Every service uses the same schema', 'Each service owns its own data'],
    answer: 3,
    why: 'Each service is the sole owner of its data; other services reach it only through that service\'s API or its events, never by reading its tables. That keeps services independent.',
    wrong: {
      0: 'A shared database couples every service to the same tables, the opposite of database per service.',
      1: 'Deploying to every region is about geography and latency, not data ownership.',
      2: 'A shared schema again ties services together; each service chooses its own schema.'
    },
    source: 'Portal: Contest Placement Q3'
  },
  {
    id: 'sd-13-03', block: '13', topic: 'Polling, long polling, WebSockets and SSE', skill: 'recognize', type: 'mcq',
    prompt: 'Which technique gives a persistent, two-way channel between <code>client</code> and <code>server</code>?',
    options: ['Short polling', 'Long polling', 'WebSocket', 'Server-sent events'],
    answer: 2,
    why: 'A WebSocket upgrades an HTTP connection into a full-duplex channel that stays open, so either side can send a message at any time.',
    wrong: {
      0: 'Short polling is a new one-off request every few seconds; nothing stays open and the server cannot speak first.',
      1: 'Long polling holds one request, but each answer ends it and the client must ask again; it is not a lasting two-way channel.',
      3: 'Server-sent events are persistent but one-way (server to client only): the near miss.'
    },
    source: 'Portal: Contest Placement Q4'
  },
  {
    id: 'sd-13-04', block: '13', topic: 'Polling, long polling, WebSockets and SSE', skill: 'recognize', type: 'mcq',
    prompt: '<code>Long polling</code> is a technique where:',
    options: ['Clients repeatedly send requests', 'Data remains stored on clients', 'Servers hold requests for updates', 'Databases directly notify users'],
    answer: 2,
    why: 'In long polling the server keeps the request open until new data is available or a timeout occurs; then the client asks again. The holding on the server side is what makes it "long".',
    wrong: {
      0: 'Repeated requests on a timer describe short polling, the trap option.',
      1: 'Where data is stored is unrelated; the news comes from the server.',
      3: 'Databases do not notify users directly; the server answers the held request.'
    },
    source: 'Portal: System Design Milestone Q12'
  },
  {
    id: 'sd-13-05', block: '13', topic: 'API gateway responsibilities', skill: 'recognize', type: 'mcq',
    prompt: 'Which <code>component</code> is commonly used as an entry point for multiple backend services?',
    options: ['API Gateway', 'Database Index', 'Compiler', 'Message Queue'],
    answer: 0,
    why: 'An API gateway is the single entry point for clients: it receives every request and routes it to the right backend service, after checks like authentication and rate limiting.',
    wrong: {
      1: 'A database index speeds up lookups inside one database; clients never enter through it.',
      2: 'A compiler turns source code into machine code; it is not part of request handling.',
      3: 'A message queue carries work between services asynchronously; it is not the client-facing front door.'
    },
    source: 'Portal: System Design Milestone Q17'
  },
  {
    id: 'sd-13-06', block: '13', topic: 'API gateway responsibilities', skill: 'recognize', type: 'mcq',
    prompt: 'What is a major advantage of using an <code>API Gateway</code> in a microservices architecture?',
    options: ['Provides one entry point for clients', 'Replaces application databases', 'Eliminates service communication', 'Stores application data centrally'],
    answer: 0,
    why: 'Clients talk to one address; the gateway handles shared concerns such as authentication, routing, rate limiting and logging, so services stay simpler.',
    wrong: {
      1: 'Each service still has its own database; a gateway stores no application data.',
      2: 'Services still call each other; the gateway only sits between clients and services.',
      3: 'Central data storage is a database\'s job, and it would contradict database per service.'
    },
    source: 'Portal: System Design Milestone Q19'
  },
  {
    id: 'sd-13-07', block: '13', topic: 'API gateway responsibilities', skill: 'recognize', type: 'mcq',
    prompt: 'A company wants every incoming <code>API request</code> to be authenticated before reaching its backend services. The same validation logic should not need to be independently implemented in every service.<br><br>Which approach best fits this requirement?',
    options: ['Configure centralized authentication at the API Gateway.', 'Use Round Robin across all application instances.', 'Increase the database connection pool size.', 'Assign each user a permanent backend server.'],
    answer: 0,
    why: 'Every request passes through the gateway, so validating the token there authenticates each request once, before any service, and no service repeats the logic. Gateway = auth + rate limit + routing, done once.',
    wrong: {
      1: 'Round robin only spreads requests across servers; it checks nothing about the caller.',
      2: 'A bigger connection pool lets the database accept more connections; it does not authenticate.',
      3: 'Pinning users to servers is sticky sessions, a load-balancing choice, not a shared login check.'
    },
    source: 'Portal: Traffic Distribution, Load Balancers, API Gateways Revision Q4 (no portal key; our answer)'
  },
  {
    id: 'sd-13-08', block: '13', topic: 'API gateway responsibilities', skill: 'recognize', type: 'mcq',
    prompt: 'An <code>API gateway</code> forwards a request to an upstream service but receives an invalid response from that service.<br><br>Which HTTP status code most directly represents this gateway-side problem?',
    options: ['201 Created', '400 Bad Request', '502 Bad Gateway', '204 No Content'],
    answer: 2,
    why: '502 Bad Gateway means the gateway (or proxy) itself worked but got an invalid response from the server behind it.',
    wrong: {
      0: '201 Created is a success code for a new resource.',
      1: '400 Bad Request blames the client\'s request, but here the client did nothing wrong.',
      3: '204 No Content is a success with an empty body.'
    },
    source: 'Portal: Post-class Quiz HLD Introduction Q7 (no portal key; our answer)'
  },
  {
    id: 'sd-13-09', block: '13', topic: 'Monolith vs modular monolith vs microservices', skill: 'produce', type: 'mcq',
    prompt: 'A large company has 40 teams. Its search feature gets far more traffic than checkout, and each team wants to release on its own schedule. Which architecture fits best?',
    options: ['A monolith', 'A modular monolith', 'Microservices', 'One much bigger server running the same monolith'],
    answer: 2,
    why: 'All three "choose when" signals for microservices are present: a large organisation, parts with very different load, and independent releases. Search can scale on its own and teams deploy without waiting for each other.',
    wrong: {
      0: 'A monolith fits a startup or small team; 40 teams would collide in one deploy and search could not scale alone.',
      1: 'A modular monolith is still one deploy, so teams cannot release independently.',
      3: 'A bigger server adds capacity to everything at once; it gives neither independent releases nor separate scaling.'
    },
    source: 'new (pattern of Practice Bank A.34)'
  },
  {
    id: 'sd-13-10', block: '13', topic: 'Monolith vs modular monolith vs microservices', skill: 'recognize', type: 'mcq',
    prompt: 'Which description fits a <b>modular monolith</b>?',
    options: ['Many small services, each with its own database, deployed independently', 'One deployable application with strict internal modules that talk only through clear interfaces', 'One codebase with no internal structure and one shared database', 'A set of serverless functions triggered by events'],
    answer: 1,
    why: 'A modular monolith keeps the monolith\'s single deploy and fast in-process calls but draws hard boundaries between modules (orders, payments, users), so a module can be split into a service later. The guide calls it the usual best first step.',
    wrong: {
      0: 'That is microservices: separate deploys and separate data.',
      2: 'That is a plain (unstructured) monolith; the "modular" part is exactly the strict boundaries.',
      3: 'Serverless functions are a different deployment style, not covered by this comparison.'
    },
    source: 'new (guide §9.1)'
  },
  {
    id: 'sd-13-11', block: '13', topic: 'Monolith vs modular monolith vs microservices', skill: 'explain', type: 'mcq',
    prompt: 'A team moves from a monolith to microservices. Which new problem are they most likely to face?',
    options: ['They can no longer scale any part independently', 'An order and its payment now live in different databases, so keeping them all-or-nothing needs a distributed transaction or compensation', 'A single bug in one module now crashes every feature', 'Function calls between modules become faster'],
    answer: 1,
    why: 'Splitting the data across services makes a change that spans them hard: no single database can commit both. Distributed transactions, network latency and failures, consistency and heavy operations work are the costs of microservices.',
    wrong: {
      0: 'Independent scaling is a benefit of microservices, not a new problem.',
      2: 'One bug crashing everything is the monolith\'s problem; microservices contain failures (fault isolation).',
      3: 'Calls get slower, not faster: in-process calls become network calls.'
    },
    source: 'new (guide §9.1 cons)'
  },
  {
    id: 'sd-13-12', block: '13', topic: 'Fault isolation', skill: 'recognize', type: 'mcq',
    prompt: 'A recommendations service keeps failing. After 5 failures in a row, the product page stops calling it for 30 seconds and shows the page without recommendations. Which technique stops the calls?',
    options: ['Circuit breaker', 'Sticky sessions', 'Database per service', 'Vertical scaling'],
    answer: 0,
    why: 'Counting failures and then refusing to call the sick service for a while is a circuit breaker going from closed to open; the page without recommendations is the fallback (graceful degradation). After 30 s it goes half-open and tests one call.',
    wrong: {
      1: 'Sticky sessions pin a user to one server; they have nothing to do with failing dependencies.',
      2: 'Database per service is about data ownership, not about when to stop calling another service.',
      3: 'Vertical scaling makes one machine bigger; it does not stop calls after failures.'
    },
    source: 'new (guide §9.3)'
  },
  {
    id: 'sd-13-13', block: '13', topic: 'Fault isolation', skill: 'explain', type: 'mcq',
    prompt: 'An orders service calls a slow payments service with no time limit. Soon orders stops answering even for requests that never touch payments. Which pair of fixes targets this directly?',
    options: ['A timeout on the payments call and a separate worker pool (bulkhead) for payment calls', 'A bigger database index and a CDN', 'Sticky sessions and IP hash load balancing', 'Short polling and a longer cache TTL'],
    answer: 0,
    why: 'All orders workers got stuck waiting on payments. A timeout frees each worker after a fixed wait, and a bulkhead limits payment calls to a few workers so the rest keep serving other requests: the failure stays contained.',
    wrong: {
      1: 'Indexes and a CDN speed up reads and static content; they do not stop workers from waiting on a slow service.',
      2: 'These decide which server gets a request; every server would still hang on payments.',
      3: 'Polling and cache expiry are unrelated to a slow downstream call.'
    },
    source: 'new (guide §9.3)'
  },
  {
    id: 'sd-13-14', block: '13', topic: 'API gateway responsibilities', skill: 'explain', type: 'mcq',
    prompt: 'Which of these should <b>not</b> be done in the API gateway?',
    options: ['Validating the login token (JWT) once per request', 'Rejecting a client over its limit with 429', 'Calculating the discount and final price of an order', 'Terminating TLS (decrypting HTTPS)'],
    answer: 2,
    why: 'Pricing is business logic and belongs in the order or pricing service. The gateway handles cross-cutting concerns only: routing, authentication, rate limiting, TLS termination, aggregation, caching, logging and versioning.',
    wrong: {
      0: 'Authentication once at the gateway is a core gateway job.',
      1: 'Rate limiting with HTTP 429 is a core gateway job.',
      3: 'TLS termination at the gateway is a standard gateway job.'
    },
    source: 'new (guide §9.2)'
  },
  {
    id: 'sd-13-15', block: '13', topic: 'Polling, long polling, WebSockets and SSE', skill: 'produce', type: 'mcq',
    prompt: 'A live cricket score page has 10 million viewers who only read the score. Which design is best?',
    options: ['Short polling every second from each viewer', 'Server-Sent Events, with a pub/sub fan-out behind the servers', 'Each viewer opens a WebSocket and sends the score back to the server', 'Long polling with a 1-second timeout'],
    answer: 1,
    why: 'Only the server sends, constantly, to many readers: a one-way SSE stream per viewer fed by a pub/sub fan-out fits (WebSockets would also work). Short polling every second would mean 10 million mostly empty requests every second.',
    wrong: {
      0: '10 million viewers × 1 poll per second = 10 million requests per second, almost all empty, and still up to 1 s late.',
      2: 'Viewers never need to send; a two-way channel adds state and cost for nothing, and sending the score back makes no sense.',
      3: 'A 1-second timeout turns long polling back into near short polling, with constant reconnects.'
    },
    source: 'new (guide §9.4 trap box)'
  },
  {
    id: 'sd-13-16', block: '13', topic: 'Polling, long polling, WebSockets and SSE', skill: 'produce', type: 'input',
    prompt: 'A client short-polls a server every 5 seconds, starting at 0 s. How many requests does it send in the first 30 seconds (times 0 s up to and including 25 s)?',
    accept: ['6'],
    why: 'Requests at 0, 5, 10, 15, 20 and 25 s: 6 requests. If one piece of news arrives (say at 12 s), it is picked up at 15 s and the other 5 replies are empty: the cost of short polling.',
    source: 'new'
  },
  {
    id: 'sd-13-17', block: '13', topic: 'Polling, long polling, WebSockets and SSE', skill: 'explain', type: 'mcq',
    prompt: 'Why is SSE a poor choice for a multiplayer game?',
    options: ['SSE cannot stay open longer than one response', 'SSE carries data from server to client only, but players must send moves to the server constantly', 'SSE needs a new request every N seconds', 'SSE does not work over HTTP'],
    answer: 1,
    why: 'SSE (Server-Sent Events) is one long HTTP connection in one direction, server to client. A game needs both sides to send at any time, which is the full-duplex WebSocket.',
    wrong: {
      0: 'SSE does stay open: it is persistent, just one-way.',
      2: 'A new request every N seconds is short polling, not SSE.',
      3: 'SSE runs over a normal long-lived HTTP connection.'
    },
    source: 'new (Practice Bank A.35)'
  }
);
