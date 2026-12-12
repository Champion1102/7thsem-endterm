window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-07-01', block: '07',
    topic: 'Load balancing algorithms: round robin, weighted, least connections, IP hash',
    skill: 'produce', type: 'mcq',
    prompt: 'An application has two servers with different capacities:<br>- Server A can handle 1,000 requests per second.<br>- Server B can handle 500 requests per second.<br>The incoming traffic is 900 requests per second. Assume requests have similar processing costs and the goal is to distribute traffic proportionally to capacity. Which <b>allocation</b> best matches the servers\' capacities?',
    options: [
      'A receives 450 and B receives 450.',
      'A receives 300 and B receives 600.',
      'A receives 900 and B receives 0.',
      'A receives 600 and B receives 300.'
    ],
    answer: 3,
    why: 'Capacity 1,000 : 500 = 2 : 1, so 900 splits into 3 parts of 300: A gets 2 × 300 = 600, B gets 300. Both servers then run at 60% of capacity. This is weighted round robin.',
    wrong: {
      0: 'An equal split is plain round robin; it ignores that A is twice as strong.',
      1: 'The ratio is reversed: B can handle only 500, so 600 overloads it.',
      2: 'B sits idle and A runs at 90% of its limit; that is not proportional.'
    },
    source: 'Portal: LB revision Q3'
  },
  {
    id: 'sd-07-02', block: '07',
    topic: 'Health checks',
    skill: 'recognize', type: 'mcq',
    prompt: 'A load balancer distributes traffic across four application servers. One server crashes, but requests continue reaching it. Which feature would help prevent this?',
    options: ['Sticky Sessions', 'Health Checks', 'Compression', 'URL Rewriting'],
    answer: 1,
    why: 'Health checks send each server a small test request every few seconds. A server that stops answering is taken out of rotation, so no more requests reach it; it is added back when it answers again.',
    wrong: {
      0: 'Sticky sessions pin users to one server; a user pinned to the crashed server would keep hitting it.',
      2: 'Compression only shrinks responses; it knows nothing about which servers are alive.',
      3: 'URL (Uniform Resource Locator) rewriting changes the requested address, not the list of live servers.'
    },
    source: 'Portal: Quiz Contest Q8 (same as LB revision Q1)'
  },
  {
    id: 'sd-07-03', block: '07',
    topic: 'Health checks',
    skill: 'recognize', type: 'mcq',
    prompt: 'Why does a <code>load balancer</code> run health checks?',
    options: [
      'To cache popular responses',
      'To encrypt traffic between the client and each backend server',
      'To assign IP addresses',
      'To stop sending traffic to failed servers'
    ],
    answer: 3,
    why: 'The balancer probes each server periodically and removes any server that fails from rotation, so users never reach a dead machine.',
    wrong: {
      0: 'Caching responses is a job for a cache or reverse proxy, not the purpose of a health check.',
      1: 'Encryption is done by TLS (Transport Layer Security); a health check only tests whether a server answers.',
      2: 'IP (Internet Protocol) addresses are assigned by the network, not by health checks.'
    },
    source: 'Portal: Contest Placement Q2'
  },
  {
    id: 'sd-07-04', block: '07',
    topic: 'Sticky sessions and state loss',
    skill: 'explain', type: 'mcq',
    prompt: 'An online multiplayer game uses a load balancer to distribute players across game servers. Each player\'s temporary game-room state is stored only in the local memory of the server handling that player\'s session. During peak traffic, a new server is added to the pool. The system must keep existing players connected to the same server whenever possible while minimizing session remapping as the server pool scales. Which solution best addresses this problem while allowing the server pool to scale?',
    options: [
      'Use Round Robin with equal weights.',
      'Use consistent hashing for session routing.',
      'Use random routing with retries.',
      'Increase health-check frequency for faster failure detection.'
    ],
    answer: 1,
    why: 'Consistent hashing maps each session key to a point on a ring and sends it to the next server clockwise. A new server takes only the keys just before it, about 1/N of the sessions, so almost every player stays where their room state lives.',
    wrong: {
      0: 'Round robin sends each request to the next server in turn, so a player lands on a server without their room state.',
      2: 'Random routing can send a player anywhere; retries cannot bring back state held in another server\'s memory.',
      3: 'Health checks find dead servers sooner but do not decide which server owns a session.'
    },
    source: 'Demo Q17'
  },
  {
    id: 'sd-07-05', block: '07',
    topic: 'L4 vs L7, reverse proxy and API gateway as a single entry point',
    skill: 'recognize', type: 'mcq',
    prompt: 'A Load Balancer working at <code>Layer 4</code> primarily makes routing decisions based on:',
    options: ['HTTP headers and URLs', 'Application data', 'Database queries', 'IP addresses and ports'],
    answer: 3,
    why: 'Layer 4 is the transport layer (TCP, Transmission Control Protocol, and UDP, User Datagram Protocol). An L4 balancer sees only IP addresses and ports, which makes it fast and able to carry any traffic.',
    wrong: {
      0: 'HTTP headers and URLs are inside the request; only a layer 7 balancer reads them.',
      1: 'Application data is layer 7 content; an L4 balancer never opens it.',
      2: 'A load balancer does not route on database queries at any layer.'
    },
    source: 'Portal: Milestone Q15'
  },
  {
    id: 'sd-07-06', block: '07',
    topic: 'L4 vs L7, reverse proxy and API gateway as a single entry point',
    skill: 'recognize', type: 'mcq',
    prompt: 'A company wants every incoming <code>API request</code> to be authenticated before reaching its backend services. The same validation logic should not need to be independently implemented in every service. Which approach best fits this requirement?',
    options: [
      'Configure centralized authentication at the API Gateway.',
      'Use Round Robin across all application instances.',
      'Increase the database connection pool size.',
      'Assign each user a permanent backend server.'
    ],
    answer: 0,
    why: 'The API gateway is the single entry point in front of all services, so authentication placed there runs once for every request and no service repeats it. Rate limiting, routing and logging live there for the same reason.',
    wrong: {
      1: 'Round robin only picks which instance gets a request; it checks nothing.',
      2: 'The connection pool controls how many database queries run at once, not who is calling.',
      3: 'Pinning users is sticky routing; every server would still need its own login check.'
    },
    source: 'Portal: LB revision Q4'
  },
  {
    id: 'sd-07-07', block: '07',
    topic: 'L4 vs L7, reverse proxy and API gateway as a single entry point',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which <code>component</code> is commonly used as an entry point for multiple backend services?',
    options: ['API Gateway', 'Database Index', 'Compiler', 'Message Queue'],
    answer: 0,
    why: 'An API gateway stands in front of many services as the one address clients call; it routes each request to the right service and handles authentication, rate limiting and logging.',
    wrong: {
      1: 'A database index speeds up lookups inside one database; it is not an entry point.',
      2: 'A compiler turns source code into machine code; it has nothing to do with request routing.',
      3: 'A message queue sits between services for asynchronous work, not in front of clients.'
    },
    source: 'Portal: Milestone Q17'
  },
  {
    id: 'sd-07-08', block: '07',
    topic: 'L4 vs L7, reverse proxy and API gateway as a single entry point',
    skill: 'recognize', type: 'mcq',
    prompt: 'What is a major advantage of using an <code>API Gateway</code> in a microservices architecture?',
    options: ['Provides one entry point for clients', 'Replaces application databases', 'Eliminates service communication', 'Stores application data centrally'],
    answer: 0,
    why: 'Clients call one address; the gateway routes to the right service and centralises cross-cutting work (authentication, rate limiting, logging), so each service stays simpler.',
    wrong: {
      1: 'A gateway stores no application data; each service keeps its own database.',
      2: 'Services still talk to each other; the gateway only fronts client traffic.',
      3: 'Central data storage is a database\'s job, not the gateway\'s.'
    },
    source: 'Portal: Milestone Q19'
  },
  {
    id: 'sd-07-09', block: '07',
    topic: 'Load balancing algorithms: round robin, weighted, least connections, IP hash',
    skill: 'produce', type: 'mcq',
    prompt: 'A load balancer uses plain round robin over Servers A, B and C, starting at A. Eight requests arrive. How many does each server receive?',
    options: ['A 3, B 3, C 2', 'A 2, B 3, C 3', 'A 3, B 2, C 3', 'A 4, B 2, C 2'],
    answer: 0,
    why: 'The turns are A B C A B C A B. A appears at positions 1, 4, 7; B at 2, 5, 8; C at 3 and 6. So A = 3, B = 3, C = 2: the servers that start the circle get the extra requests.',
    wrong: {
      1: 'Round robin starts at A, so A cannot end with fewer requests than C.',
      2: 'B comes before C in each round, so B gets the eighth request, not C.',
      3: 'That is weighted round robin with A = 2; plain round robin gives one turn each.'
    },
    source: 'new (guide HLD 3 simulation)'
  },
  {
    id: 'sd-07-10', block: '07',
    topic: 'Load balancing algorithms: round robin, weighted, least connections, IP hash',
    skill: 'produce', type: 'mcq',
    prompt: 'A load balancer uses least connections. Active connections now: A = 6, B = 2, C = 3. Ties go alphabetically, and no connection finishes meanwhile. Where do the next 3 requests go, in order?',
    options: ['B, B, C', 'B, C, B', 'A, B, C', 'B, B, B'],
    answer: 0,
    why: 'Request 1: B has the fewest (2) → B = 3. Request 2: B and C tie at 3, B wins alphabetically → B = 4. Request 3: C has 3, the fewest → C = 4. Final: A 6, B 4, C 4.',
    wrong: {
      1: 'After the first request B = 3 and C = 3; the tie goes to B, so the second request is B, not C.',
      2: 'That is round robin; least connections never picks A while it has the most connections.',
      3: 'After two requests B has 4 and C only 3, so the third goes to C.'
    },
    source: 'new (guide HLD 3 simulation)'
  },
  {
    id: 'sd-07-11', block: '07',
    topic: 'Load balancing algorithms: round robin, weighted, least connections, IP hash',
    skill: 'explain', type: 'mcq',
    prompt: 'When should you prefer least connections over round robin?',
    options: [
      'When request durations vary a lot or connections stay open for long, such as uploads, video streaming, reports or chat',
      'Always, because least connections is strictly better in every situation',
      'When all servers are identical and every request is short and uniform',
      'When a user must always return to the same server'
    ],
    answer: 0,
    why: 'Round robin assumes every request costs the same, so it keeps feeding a server still busy with slow jobs while others idle. Least connections looks at current load. With short, uniform requests round robin is just as good and simpler.',
    wrong: {
      1: '"Always" options are usually wrong: for short uniform requests round robin gives the same result more simply.',
      2: 'That is exactly the case where round robin is fine, so there is no reason to switch.',
      3: 'Returning to the same server needs stickiness (IP hash or a cookie), not least connections.'
    },
    source: 'adapted from Demo written Q2'
  },
  {
    id: 'sd-07-12', block: '07',
    topic: 'Load balancing algorithms: round robin, weighted, least connections, IP hash',
    skill: 'explain', type: 'mcq',
    prompt: 'A load balancer uses IP hash (server = hash(client IP) % N). Two thousand students reach the site through one college network that shares a single public IP address. What happens?',
    options: [
      'All 2,000 students land on the same server, so the load is uneven',
      'The students are spread evenly because each laptop is different',
      'The load balancer switches to round robin for that address',
      'Each student is sent to a random server every request'
    ],
    answer: 0,
    why: 'IP hash sees only the address. One shared address gives one hash value and so one server for everyone behind it. Uneven load from shared IPs is the classic weakness of IP hash.',
    wrong: {
      1: 'The balancer sees the shared public address, not each laptop, so all hash the same.',
      2: 'IP hash has no such fallback; it keeps applying the formula.',
      3: 'IP hash is deterministic: the same IP always maps to the same server.'
    },
    source: 'new'
  },
  {
    id: 'sd-07-13', block: '07',
    topic: 'Sticky sessions and state loss',
    skill: 'explain', type: 'mcq',
    prompt: 'A shop keeps carts in app-server memory and uses a cookie so the load balancer sends each user to the same server. During a deploy, Server B is restarted. What happens to the users pinned to B, and what is the proper fix?',
    options: [
      'Their carts and logins are lost; keep sessions in a shared session store and make servers stateless',
      'Nothing is lost, because the cookie holds the cart',
      'The load balancer copies the carts to another server before the restart',
      'Their carts are lost; fix it by making the cookie last longer'
    ],
    answer: 0,
    why: 'The cookie only says which server to use; the cart lived in B\'s memory and dies with the restart. Sticky sessions make data depend on one machine. The fix is stateless servers with sessions in a shared store such as Redis.',
    wrong: {
      1: 'The cookie stores only "server=B", not the cart itself.',
      2: 'A load balancer routes traffic; it stores and copies no sessions.',
      3: 'A longer cookie still points at a server whose memory was wiped.'
    },
    source: 'new (related: Portal Contest Placement Q5)'
  },
  {
    id: 'sd-07-14', block: '07',
    topic: 'Sticky sessions and state loss',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which is NOT a problem caused by sticky sessions?',
    options: [
      'Requests can no longer be encrypted',
      'If the pinned server dies, the user\'s session is lost',
      'Load becomes uneven because heavy users stay pinned',
      'Autoscaling and deploys get harder because users cannot be moved'
    ],
    answer: 0,
    why: 'Sticky sessions pin users to one server by cookie or IP hash. Their costs are session loss on a crash, uneven load and harder scaling and deploys. Encryption (TLS) is unaffected.',
    wrong: {
      1: 'This is the main problem: the only copy of the session is in that server\'s memory.',
      2: 'This is a real problem: a pinned heavy user cannot be moved to an idle server.',
      3: 'This is a real problem: new servers get no old users, and restarting a server logs its users out.'
    },
    source: 'adapted from pr_written (sticky sessions variant)'
  },
  {
    id: 'sd-07-15', block: '07',
    topic: 'L4 vs L7, reverse proxy and API gateway as a single entry point',
    skill: 'recognize', type: 'mcq',
    prompt: 'Nginx sits in front of a company\'s web servers, gives them one public address, decrypts secure traffic and caches responses. What is it acting as?',
    options: ['A reverse proxy', 'A forward proxy', 'A database replica', 'A message queue'],
    answer: 0,
    why: 'A reverse proxy sits in front of servers: one public address, TLS termination, caching and compression, and it hides the internal servers. A forward proxy sits in front of clients instead.',
    wrong: {
      1: 'A forward proxy sits in front of clients and hides them (an office or college network), not servers.',
      2: 'A replica is a copy of a database; it does not front web traffic.',
      3: 'A queue buffers work between services; it is not a public entry point.'
    },
    source: 'new (guide HLD 3.2 table)'
  },
  {
    id: 'sd-07-16', block: '07',
    topic: 'L4 vs L7, reverse proxy and API gateway as a single entry point',
    skill: 'explain', type: 'mcq',
    prompt: 'A request for <code>/payments</code> arrives. The system has an API gateway and, behind it, a load balancer in front of three copies of the payments service. Which statement is correct?',
    options: [
      'The gateway decides which service gets the request; the load balancer picks which copy of that service',
      'The load balancer decides which service; the gateway picks the copy',
      'Only one of them is needed, because they do the same job',
      'The gateway must be an L4 device because it routes on paths'
    ],
    answer: 0,
    why: 'The gateway reads the path (a layer 7 job), checks authentication and limits, and chooses the service. The load balancer in front of that service spreads requests over its identical copies.',
    wrong: {
      1: 'This reverses the roles: the balancer fronts copies of one service, the gateway fronts many services.',
      2: 'They do different jobs: shared concerns and service routing versus spreading load over instances.',
      3: 'Routing on paths needs layer 7; an L4 device sees only IP addresses and ports.'
    },
    source: 'new (guide HLD 3.2: "gateway decides whether and to which service; the LB picks which instance")'
  },
  {
    id: 'sd-07-17', block: '07',
    topic: 'L4 vs L7, reverse proxy and API gateway as a single entry point',
    skill: 'explain', type: 'mcq',
    prompt: 'All traffic for a site enters through one load balancer, which spreads it over ten healthy app servers. What is the remaining risk, and the usual fix?',
    options: [
      'The load balancer is a single point of failure; run an active-standby pair',
      'The app servers are a single point of failure; add an eleventh server',
      'There is no risk, because health checks protect everything',
      'Round robin will overload one server; switch to IP hash'
    ],
    answer: 0,
    why: 'Ten servers remove the app tier\'s single point of failure, but every request still passes through the one balancer. If it dies, the site is down. A standby balancer takes over the moment the active one fails.',
    wrong: {
      1: 'With ten servers, losing one is survivable; the single point is in front of them.',
      2: 'Health checks protect against dead app servers, not against the balancer itself failing.',
      3: 'Round robin spreads evenly over identical healthy servers; IP hash would not remove the risk.'
    },
    source: 'new (guide HLD 3: "The LB itself is a single point of failure → run an active-standby pair")'
  }
);
