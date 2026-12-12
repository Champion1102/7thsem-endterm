window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-05-01', block: '05', topic: 'How a request travels: DNS, IP, HTTP, REST and status codes', skill: 'recognize',
    type: 'mcq',
    prompt: 'A student navigates to <code>chaichain.in/menu</code> in a browser. The DNS cache is empty, the domain has a single A record, and the browser has no cached copy of the page. In what order do the main network steps occur for the browser to retrieve the menu?',
    options: [
      'The browser sends an HTTP request to the domain name, the server resolves DNS, and the browser receives an IP address.',
      'The browser resolves the domain using DNS, connects to the server\'s IP address, sends an HTTP request, and receives an HTTP response.',
      'The browser connects to the server first, receives an IP address, and then asks DNS to retrieve the menu.',
      'The browser downloads the menu from DNS, then contacts the server to verify the page.',
    ],
    answer: 1,
    why: 'DNS (Domain Name System) comes first: with an empty cache the browser asks a resolver for chaichain.in and gets the IP address from the A (address) record. Then it opens a TCP connection to that IP (plus a TLS handshake for HTTPS), sends GET /menu, and receives the HTTP response.',
    wrong: { 0: 'No request can be sent before the IP address is known, and the server does not do the browser\'s lookup.', 2: 'You cannot connect to a server before you know its IP address.', 3: 'DNS only returns addresses, never page content.' },
    source: 'Portal: Classroom Quiz - HLD Introduction Q1 (= SDSE Quiz Contest Q6, key B)'
  },
  {
    id: 'sd-05-02', block: '05', topic: 'How a request travels: DNS, IP, HTTP, REST and status codes', skill: 'recognize',
    type: 'mcq',
    prompt: 'A developer configures a server with the IP address <code>192.0.2.25</code>. What is the primary purpose of this address in network communication?',
    options: ['It specifies the HTTP method used by a browser.', 'It identifies the format of the server\'s response.', 'It identifies a network destination for communication.', 'It encrypts data exchanged with the server.'],
    answer: 2,
    why: 'An IP (Internet Protocol) address is the network address of a destination: messages are delivered to it, the way letters go to a house number. DNS turns a name into this number.',
    wrong: { 0: 'The method (GET, POST) is part of the HTTP request, not the address.', 1: 'The response format is set by the API and HTTP headers, not the IP address.', 3: 'Encryption is done by TLS in HTTPS, not by the address.' },
    source: 'Portal: Classroom Quiz - HLD Introduction Q2'
  },
  {
    id: 'sd-05-03', block: '05', topic: 'How a request travels: DNS, IP, HTTP, REST and status codes', skill: 'recognize',
    type: 'mcq',
    prompt: 'What does <code>DNS</code> do?',
    options: ['Encrypts data between the browser and the server', 'Translates a domain name into an IP address', 'Stores copies of images close to users in many cities', 'Distributes requests across servers'],
    answer: 1,
    why: 'DNS (Domain Name System) is the internet\'s directory: you give it a name like chaichain.in and it returns the numeric IP address of the server.',
    wrong: { 0: 'Encryption is HTTPS (TLS).', 2: 'Copies of images near users are a CDN (content delivery network).', 3: 'Distributing requests is a load balancer\'s job.' },
    source: 'Portal: Contest Placement Q1'
  },
  {
    id: 'sd-05-04', block: '05', topic: 'How a request travels: DNS, IP, HTTP, REST and status codes', skill: 'explain',
    type: 'mcq',
    prompt: 'A company updates the DNS record for <code>portal.example.org</code> to point to a new server. A user continues reaching the previous server because a DNS resolver still has an unexpired cached record. What is the most appropriate explanation?',
    options: ['HTTP responses automatically override DNS records.', 'The browser must use POST to refresh the domain.', 'IP addresses cannot change after a domain is registered.', 'The cached DNS answer remains usable until it expires or is refreshed.'],
    answer: 3,
    why: 'Resolvers keep each DNS answer for its TTL (time to live). Until it expires or is refreshed, they keep returning the old IP address, so some users reach the old server for a while.',
    wrong: { 0: 'HTTP runs after the lookup and never changes DNS records.', 1: 'The request method has nothing to do with name lookups.', 2: 'A record can point to a new IP at any time; that is what the company did.' },
    source: 'Portal: Post-Class Quiz - HLD Introduction Q4'
  },
  {
    id: 'sd-05-05', block: '05', topic: 'How a request travels: DNS, IP, HTTP, REST and status codes', skill: 'recognize',
    type: 'mcq',
    prompt: 'A <code>weather application</code> displays the current temperature for a city. The application sends a request to a remote service, which retrieves the temperature data and sends it back. Which component acts as the client in this interaction?',
    options: ['The remote database storing temperature records.', 'The application sending the request.', 'The server processing the request.', 'The DNS resolver translating the service domain.'],
    answer: 1,
    why: 'The client is whoever sends the request and receives the response: here the weather application. The remote service is the server.',
    wrong: { 0: 'The database stores data for the service; it does not send this request.', 2: 'The server receives and answers the request: the opposite role.', 3: 'The resolver only looks up the IP address; it does not ask for the temperature.' },
    source: 'Portal: Post-Class Quiz - HLD Introduction Q1'
  },
  {
    id: 'sd-05-06', block: '05', topic: 'How a request travels: DNS, IP, HTTP, REST and status codes', skill: 'recognize',
    type: 'mcq',
    prompt: 'A <code>fitness application</code> needs to retrieve step counts from a remote service. The service exposes documented endpoints and defines the request parameters and response format. What does this interface represent?',
    options: ['A DNS record mapping a domain to an IP address.', 'A network route that carries packets between two physical machines.', 'An API defining how software components communicate.', 'A TLS certificate proving the server\'s identity.'],
    answer: 2,
    why: 'Documented endpoints, parameters and response format are an API (application programming interface): the contract for how software talks to software.',
    wrong: { 0: 'A DNS record only maps a name to an IP address.', 1: 'A route moves packets; it defines no endpoints or formats.', 3: 'A certificate proves identity; it defines no requests or responses.' },
    source: 'Portal: Classroom Quiz - HLD Introduction Q5'
  },
  {
    id: 'sd-05-07', block: '05', topic: 'How a request travels: DNS, IP, HTTP, REST and status codes', skill: 'recognize',
    type: 'mcq',
    prompt: 'A browser connects to a website over <code>HTTPS</code> and validates the server\'s certificate. What is the primary purpose of this certificate validation?',
    options: ['To help verify the server\'s identity for requested domain.', 'To guarantee that every page on the website is very accurate.', 'To ensure that the server never experiences downtime.', 'To confirm that the website stores no user information.'],
    answer: 0,
    why: 'The certificate, signed by a trusted authority, proves that the server really owns the domain you asked for, so you are not talking to an impostor.',
    wrong: { 1: 'HTTPS says nothing about whether the content is correct.', 2: 'Uptime is about servers and redundancy, not certificates.', 3: 'A certificate says nothing about what data the site stores.' },
    source: 'Portal: Classroom Quiz - HLD Introduction Q4'
  },
  {
    id: 'sd-05-08', block: '05', topic: 'How a request travels: DNS, IP, HTTP, REST and status codes', skill: 'explain',
    type: 'mcq',
    prompt: 'A developer uses <code>HTTPS</code> to send confidential information to a website. A network observer captures the encrypted traffic but does not possess the necessary session secrets. Which statement best describes the protection provided by HTTPS?',
    options: ['The observer can read the complete plaintext request from the captured TLS records.', 'The observer can change encrypted application data without detection.', 'The observer is prevented from learning any network metadata whatsoever.', 'An observer can neither read nor secretly modify the data.'],
    answer: 3,
    why: 'HTTPS is HTTP over TLS (Transport Layer Security): data is encrypted with session keys (confidentiality) and authenticated, so tampering is detected (integrity).',
    wrong: { 0: 'Without the session keys the observer sees only ciphertext.', 1: 'Authenticated encryption detects any change and the connection fails.', 2: 'Metadata such as the IP addresses talking is still visible.' },
    source: 'Portal: SDSE Quiz Contest Q7'
  },
  {
    id: 'sd-05-09', block: '05', topic: 'How a request travels: DNS, IP, HTTP, REST and status codes', skill: 'recognize',
    type: 'mcq',
    prompt: 'An online library provides an <code>API</code> to retrieve information about book <code>815</code>. Which request most clearly follows resource-oriented REST conventions?',
    options: ['GET /books/815', 'POST /fetchBook815', 'DELETE /books', 'PATCH /searchBooks'],
    answer: 0,
    why: 'REST (Representational State Transfer): the URL names the resource (book 815 in the books collection) and the HTTP method is the verb: GET reads it.',
    wrong: { 1: 'POST creates, and "fetch" is a verb hidden in the URL.', 2: 'DELETE on the collection would remove books, not read one.', 3: 'PATCH partially updates, and "search" is a verb in the URL.' },
    source: 'Portal: Post-Class Quiz - HLD Introduction Q5'
  },
  {
    id: 'sd-05-10', block: '05', topic: 'How a request travels: DNS, IP, HTTP, REST and status codes', skill: 'recognize',
    type: 'mcq',
    prompt: 'A project management application allows users to update only the title of an existing task while leaving its other fields unchanged. Which <code>HTTP</code> method is conventionally suited to this partial update?',
    options: ['GET', 'PATCH', 'DELETE', 'TRACE'],
    answer: 1,
    why: 'PATCH is the partial update: the request carries only the changed field (the title) and the server leaves the rest. PUT would replace the whole task.',
    wrong: { 0: 'GET only reads.', 2: 'DELETE removes the whole task.', 3: 'TRACE is a diagnostic echo; it updates nothing.' },
    source: 'Portal: Post-Class Quiz - HLD Introduction Q6'
  },
  {
    id: 'sd-05-11', block: '05', topic: 'How a request travels: DNS, IP, HTTP, REST and status codes', skill: 'recognize',
    type: 'mcq',
    prompt: 'An <code>API gateway</code> forwards a request to an upstream service but receives an invalid response from that service. Which HTTP status code most directly represents this gateway-side problem?',
    options: ['201 Created', '400 Bad Request', '502 Bad Gateway', '204 No Content'],
    answer: 2,
    why: '502 Bad Gateway: a server acting as a gateway or proxy got an invalid response from the service behind it. The client\'s request was fine, so it is a 5xx code.',
    wrong: { 0: '201 means something was created successfully.', 1: '400 blames the client\'s request; here the upstream reply was bad.', 3: '204 is success with no body.' },
    source: 'Portal: Post-Class Quiz - HLD Introduction Q7'
  },
  {
    id: 'sd-05-12', block: '05', topic: 'How a request travels: DNS, IP, HTTP, REST and status codes', skill: 'recognize',
    type: 'mcq',
    prompt: 'An online learning platform successfully processes a request to retrieve a course description. Which <code>status code</code> most directly indicates that the request succeeded?',
    options: ['201 Created', '403 Forbidden', '502 Bad Gateway', '200 OK'],
    answer: 3,
    why: '200 OK is the standard success code for a request that returns what was asked for, such as a course description.',
    wrong: { 0: '201 is for a request that created a new resource; this one only read.', 1: '403 means the user is not allowed.', 2: '502 is a gateway getting an invalid upstream reply.' },
    source: 'Portal: Classroom Quiz - HLD Introduction Q3'
  },
  {
    id: 'sd-05-13', block: '05', topic: 'Latency vs throughput', skill: 'explain',
    type: 'mcq',
    prompt: 'A document-processing service completes each document in <code>100 milliseconds</code>. After adding more workers, the service processes twice as many documents per second, but the processing time for an individual document remains unchanged. Which metric has improved?',
    options: ['Latency has halved.', 'Throughput has doubled.', 'Request size has halved.', 'Response time has doubled.'],
    answer: 1,
    why: 'Twice as many documents per second means throughput doubled. Each document still takes 100 ms, so latency is unchanged: more lanes on the highway, not a faster road.',
    wrong: { 0: 'Latency is the time per document, still 100 ms.', 2: 'Nothing changes the request size.', 3: 'The time per document did not change.' },
    source: 'Portal: Classroom Quiz - HLD Introduction Q7'
  },
  {
    id: 'sd-05-14', block: '05', topic: 'Latency vs throughput', skill: 'recognize',
    type: 'mcq',
    prompt: '<code>Latency</code> in a distributed system refers to:',
    options: ['Amount of stored data', 'Number of supported users', 'Time taken for a response', 'Number of available servers'],
    answer: 2,
    why: 'Latency is the time a request takes to get its response, measured in milliseconds or seconds; report it as a percentile such as p99.',
    wrong: { 0: 'That is storage size.', 1: 'That is scale.', 3: 'That is fleet size, which affects throughput, not one request\'s time.' },
    source: 'Portal: System Design Milestone Q4'
  },
  {
    id: 'sd-05-15', block: '05', topic: 'Capacity estimation', skill: 'produce',
    type: 'mcq',
    prompt: 'A payment-processing service must handle 7,200 requests per hour. Assume each worker processes one request at a time, takes exactly 5 seconds per request, and operates continuously at full capacity. What is the minimum number of workers required to meet this average workload, ignoring overhead and traffic spikes?',
    options: ['5 workers', '8 workers', '10 workers', '12 workers'],
    answer: 2,
    why: '7,200 ÷ 3,600 = 2 requests per second. Little\'s law: workers busy at once = 2 × 5 s = 10. Check: one worker does 720 per hour; 10 × 720 = 7,200.',
    wrong: { 0: '5 workers handle 3,600 per hour, half the load.', 1: '8 workers handle 5,760 per hour, 1,440 short.', 3: '12 works but is not the minimum.' },
    source: 'Demo Q20'
  },
  {
    id: 'sd-05-16', block: '05', topic: 'Capacity estimation', skill: 'produce',
    type: 'input',
    prompt: 'One request takes 50 ms; one server runs 8 workers, each handling one request at a time. The load is 2,000 requests per second. What is the minimum number of servers?',
    accept: ['13'],
    why: 'One worker: 1 ÷ 0.05 = 20 req/s. One server: 8 × 20 = 160 req/s. 2,000 ÷ 160 = 12.5 → round up to 13 (12 servers give only 1,920 req/s).',
    source: 'Syllabus & Exam Guide HLD 1.2 worked example'
  },
  {
    id: 'sd-05-17', block: '05', topic: 'Capacity estimation', skill: 'produce',
    type: 'mcq',
    prompt: 'An app has 500M daily active users (DAU), and each opens the feed 10 times a day. Roughly what is the average feed QPS (queries per second)?',
    options: ['About 5,800', 'About 58,000', 'About 580,000', 'About 5,000,000'],
    answer: 1,
    why: '500M × 10 = 5 × 10^9 reads a day. ÷ 86,400 seconds ≈ 57,900, about 58,000 per second on average; a peak of 2.5× is about 150,000.',
    wrong: { 0: 'Ten times too small: check the powers of ten.', 2: 'Ten times too large: 5 × 10^9 ÷ 86,400 ≈ 58,000.', 3: 'That is per day divided by 1,000, not by the 86,400 seconds in a day.' },
    source: 'Syllabus & Exam Guide HLD 1.2 (Instagram)'
  },
  {
    id: 'sd-05-18', block: '05', topic: 'Functional vs non-functional requirements', skill: 'recognize',
    type: 'mcq',
    prompt: 'For a movie-ticket booking app, which line is a correctly written non-functional requirement?',
    options: ['The user can choose a seat and pay', 'Seat selection page loads in under 300 ms at p99', 'The system should be fast and reliable', 'The user can cancel a booking'],
    answer: 1,
    why: 'An NFR (non-functional requirement) is a quality with a measurable target: latency, a percentile and a number with a unit. "User can" lines are functional requirements; "fast and reliable" has no number.',
    wrong: { 0: 'A feature: functional requirement.', 2: 'No number or unit, so it cannot be tested.', 3: 'A feature: functional requirement.' },
    source: 'new (Syllabus & Exam Guide HLD 1.3 trap)'
  },
  {
    id: 'sd-05-19', block: '05', topic: 'Functional vs non-functional requirements', skill: 'explain',
    type: 'mcq',
    prompt: 'Instagram diagram question, part 2: "List 4 non-functional requirements, each with a target number." Which set earns full marks?',
    options: [
      'Availability 99.99%; feed p99 < 200 ms; ~150,000 feed reads/s at peak; a new post visible to followers within ~5 s',
      'Fast; scalable; reliable; secure',
      'Upload photo; follow users; view feed; like and comment',
      'Use Redis; use S3; use a CDN; use Kafka',
    ],
    answer: 0,
    why: 'Each line is a quality with a measurable target: availability, latency (p99), scale and consistency, with numbers taken from the story. The AI marker looks for terms and numbers.',
    wrong: { 1: 'Qualities without numbers cannot be measured and earn little.', 2: 'These are functional requirements (features), part 1.', 3: 'These are technology choices, which belong in the database and architecture parts.' },
    source: 'Demo Section 4 part 2 (model answer, Syllabus & Exam Guide 11.1)'
  },
  {
    id: 'sd-05-20', block: '05', topic: 'Design trade-offs', skill: 'explain',
    type: 'mcq',
    prompt: 'A team adds read replicas (read copies) of its database to handle more read traffic. Which cost are they accepting?',
    options: ['Reads become impossible during writes', 'A read from a replica may briefly return old data (replication lag)', 'The database can no longer accept writes', 'Every query must now join across shards'],
    answer: 1,
    why: 'Writes reach the replicas a moment after the leader, so a replica read can be stale: replication lag. That is the price of extra read scale and availability.',
    wrong: { 0: 'Replicas keep serving reads during writes.', 2: 'Writes still go to the leader.', 3: 'Cross-shard joins are the cost of sharding, not replication.' },
    source: 'Syllabus & Exam Guide HLD 1.4 (trade-off table)'
  }
);
