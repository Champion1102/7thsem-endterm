window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-06-01', block: '06', topic: 'Stateful vs stateless servers and session storage', skill: 'recognize', type: 'mcq',
    prompt: 'Priya\'s cart is kept in Server A\'s memory, and sticky sessions pin her to Server A. Server A crashes. What happens?',
    options: ['Her cart is lost', 'The load balancer rebuilds her cart from its own memory', 'Her cart moves to Server B', 'DNS restores the cart'],
    answer: 0,
    why: 'The cart existed only in Server A\'s memory. Sticky sessions kept sending Priya to A, so no other server ever had a copy; when A dies, the cart dies with it. The fix is stateless servers with the session in a shared store.',
    wrong: { 1: 'A load balancer only routes requests. It stores no carts, so it has nothing to rebuild from.', 2: 'Nothing ever copied the cart to Server B. Her next request reaches B, but B has never seen her cart.', 3: 'DNS (Domain Name System) only maps names to IP addresses; it knows nothing about carts.' },
    source: 'Portal: Contest Placement Q5'
  },
  {
    id: 'sd-06-02', block: '06', topic: 'Vertical vs horizontal scaling and their limits', skill: 'recognize', type: 'mcq',
    prompt: 'An online examination platform runs on <code>four application servers</code> behind a load balancer. All four servers depend on <code>one database instance</code>, which has no replica or failover mechanism. What is the main architectural risk?',
    options: ['The database can become a single point of failure.', 'The application cannot use horizontal scaling.', 'The load balancer must store every user session.', 'Each application server must process identical requests.'],
    answer: 0,
    why: 'The app tier already scales out: one app server can die and the others serve. But all four need the single database, which has no replica and no failover. If it dies every request fails, so it is a single point of failure (SPOF). Fix: a replica that can take over.',
    wrong: { 1: 'Four app servers behind a load balancer already are horizontal scaling; the risk is the lone box behind them.', 2: 'A load balancer routes requests; nothing here makes it store sessions, and that is not the risk described.', 3: 'Servers behind a load balancer handle different requests; nothing forces identical work.' },
    source: 'Portal: Post-class HLD Introduction Q2'
  },
  {
    id: 'sd-06-03', block: '06', topic: 'Stateful vs stateless servers and session storage', skill: 'recognize', type: 'mcq',
    prompt: 'A shopping application has <code>three application servers</code> behind a load balancer. A user\'s next request may reach any of these servers. Which design allows the application to handle the request without depending on which server handled the previous request?',
    options: ['Keep the user\'s cart only in the memory of the first server.', 'Send every request to the server with the highest CPU usage.', 'Store the cart in a shared session store accessible to all servers.', 'Restart all servers whenever a user submits a new request.'],
    answer: 2,
    why: 'If any server may receive the next request, no single server may be the only holder of the cart. A shared session store (Redis, Memcached or a database) that every server reads and writes makes the servers stateless.',
    wrong: { 0: 'That is the stateful design: the next request may land on another server that has no cart.', 1: 'Choosing the busiest server is slower and still leaves the cart on one machine.', 3: 'Restarting wipes server memory and breaks every user; it solves nothing.' },
    source: 'Portal: Post-class HLD Introduction Q3'
  },
  {
    id: 'sd-06-04', block: '06', topic: 'Vertical vs horizontal scaling and their limits', skill: 'recognize', type: 'mcq',
    prompt: 'A small app\'s only server runs at 95% CPU. The team needs a fix today, a short downtime is acceptable, and high availability is not required. What is the most practical step?',
    options: ['Upgrade the server to a bigger machine (vertical scaling)', 'Re-architect into microservices across ten machines', 'Add sticky sessions on a load balancer', 'Add a CDN in front of the database'],
    answer: 0,
    why: 'Quick fix, no code change, crash survival not needed: that is exactly when vertical scaling wins. Swap in a machine with more CPU and RAM; its limits (ceiling, cost, still one machine) do not matter here.',
    wrong: { 1: 'Re-architecting is weeks of work and far more than a quick fix.', 2: 'Sticky sessions add no capacity; with one server there is nothing to pin to.', 3: 'A CDN serves static files near users; it does not reduce CPU load from database or app work.' },
    source: 'new (pattern A.23 other form)'
  },
  {
    id: 'sd-06-05', block: '06', topic: 'Vertical vs horizontal scaling and their limits', skill: 'explain', type: 'mcq',
    prompt: 'Which pair gives one correct limitation of <b>each</b> kind of scaling?',
    options: ['Vertical: a hardware ceiling and still one machine. Horizontal: needs stateless servers and adds consistency and network complexity.', 'Vertical: needs a load balancer. Horizontal: has a hardware ceiling.', 'Vertical: cannot run a database. Horizontal: cannot run a web server.', 'Vertical: loses all sessions on every request. Horizontal: is always slower than one server.'],
    answer: 0,
    why: 'Demo written Q1 asks for one limitation of each. Vertical: a hardware ceiling, cost rising faster than power, downtime to upgrade, still a SPOF. Horizontal: the app must be stateless (or share state) and you get load balancing, consistency, network-failure and operations complexity.',
    wrong: { 1: 'The two are swapped: horizontal needs the load balancer, and vertical hits the hardware ceiling.', 2: 'Both kinds of scaling can run databases and web servers; this is not a limitation of either.', 3: 'Neither statement is true: a big single server keeps sessions fine, and many servers are usually faster overall.' },
    source: 'adapted from Demo written Q1'
  },
  {
    id: 'sd-06-06', block: '06', topic: 'Vertical vs horizontal scaling and their limits', skill: 'recognize', type: 'mcq',
    prompt: 'A team replaces its 4-core server with a 64-core server. Which statement is true?',
    options: ['The site can now survive a server crash', 'The site has more capacity but is still down if that one server crashes', 'The site no longer needs a database', 'The site can now grow without any limit'],
    answer: 1,
    why: 'Vertical scaling buys power, not safety. One bigger machine is still one machine, so it remains a single point of failure, and there is still a largest machine on sale (a hardware ceiling).',
    wrong: { 0: 'Only extra machines (horizontal scaling) let the site survive a crash.', 2: 'A bigger app server has nothing to do with whether data needs a database.', 3: 'Vertical scaling has a hardware ceiling: the largest machine anyone sells.' },
    source: 'new (guide HLD 2.1)'
  },
  {
    id: 'sd-06-07', block: '06', topic: 'Stateful vs stateless servers and session storage', skill: 'produce', type: 'mcq',
    prompt: 'Riya sends five requests (1 login, 2 search, 3 add T-shirt, 4 add hoodie, 5 view cart) to three stateful servers A, B, C. The load balancer uses round robin and starts at A. There are no sticky sessions. Which requests fail with "please log in"?',
    options: ['Only request 2', 'Requests 2, 3 and 5', 'Requests 2 to 5', 'None: round robin keeps sessions together'],
    answer: 1,
    why: 'Round robin sends the requests to A, B, C, A, B. The login is stored only in A\'s memory. Request 2 (B) and request 3 (C) find no login; request 4 is back on A, which knows her; request 5 lands on B again and fails. So 2, 3 and 5 fail.',
    wrong: { 0: 'Request 3 lands on C and request 5 on B; neither has the login, so they fail too.', 2: 'Request 4 returns to A, which holds the login, so it works.', 3: 'Round robin spreads requests evenly and ignores where the session is; that is why stateful servers break.' },
    source: 'adapted from the guide HLD 2.2 worksheet trace'
  },
  {
    id: 'sd-06-08', block: '06', topic: 'Stateful vs stateless servers and session storage', skill: 'explain', type: 'mcq',
    prompt: 'A team says: "Our app servers are stateless, so our app stores no user data." What is wrong with this statement?',
    options: ['Nothing; stateless apps keep no user data anywhere', 'Stateless means the data lives outside the app server, in a session store, a database or a token', 'Stateless means each server keeps a private copy of every session', 'Stateless means the load balancer stores the data'],
    answer: 1,
    why: 'Stateless does not mean no data. The session still exists, but it lives outside the app server: in Redis or Memcached, a database, or a signed JWT (JSON Web Token) the client sends. That is why any server can serve any request.',
    wrong: { 0: 'Logins and carts still have to be stored somewhere; they just are not in the app server\'s memory.', 2: 'Private copies on each server is the opposite: it would make the servers stateful and the copies would disagree.', 3: 'A load balancer routes traffic; it is not where sessions are stored.' },
    source: 'new (guide HLD 2.2)'
  },
  {
    id: 'sd-06-09', block: '06', topic: 'Stateful vs stateless servers and session storage', skill: 'recognize', type: 'mcq',
    prompt: 'All app servers now keep sessions in one shared Redis instance. What new risk did this create, and what is the fix?',
    options: ['Redis is a new single point of failure; run it with replicas', 'Sessions are lost whenever an app server crashes; use sticky sessions', 'The load balancer can no longer route requests; switch to DNS', 'Nothing new; a shared store has no risks'],
    answer: 0,
    why: 'Every server now depends on the one Redis instance, so if it dies every login is lost: it is a new SPOF. The guide\'s fix is to run the store with replicas so a copy takes over.',
    wrong: { 1: 'With a shared store, an app server crash loses nothing; sticky sessions would bring the old problem back.', 2: 'The load balancer still routes freely; that is the point of stateless servers.', 3: 'Any component that exists only once is a SPOF; the store is no exception.' },
    source: 'new (guide HLD 2.2)'
  },
  {
    id: 'sd-06-10', block: '06', topic: 'Stateful vs stateless servers and session storage', skill: 'explain', type: 'mcq',
    prompt: 'Which is NOT a problem of sticky sessions?',
    options: ['If the pinned server dies, its users are logged out', 'Load becomes uneven across servers', 'Autoscaling and deploys get harder', 'Every request must fetch the session from a shared store'],
    answer: 3,
    why: 'Fetching the session from a shared store is how stateless servers work, the fix for sticky sessions. Sticky sessions pin a user to one server, so a crash loses the session, heavy users make load uneven, and removing servers or deploying breaks pinned users.',
    wrong: { 0: 'This is the main problem: the session lives only in the pinned server\'s memory.', 1: 'Pinned heavy users keep loading the same server while others idle.', 2: 'Removing or replacing a server drops the users pinned to it.' },
    source: 'new (pr_written: sticky sessions variant)'
  },
  {
    id: 'sd-06-11', block: '06', topic: 'Autoscaling under traffic spikes', skill: 'produce', type: 'mcq',
    prompt: 'Each server handles 100 req/s. The autoscaling group adds a server when average CPU is above 70% and removes one below 35%, with min 2 and max 6. Traffic rises from 120 to 240 req/s while 2 servers run. How many servers does the group end with?',
    options: ['3', '4', '5', '6'],
    answer: 1,
    why: '240 / 200 = 120% → add → 240 / 300 = 80%, still above 70% → add → 240 / 400 = 60%, below 70% → stop. The group settles at 4 servers.',
    wrong: { 0: 'With 3 servers the average CPU is 80%, still above the 70% threshold, so another is added.', 2: 'At 4 servers CPU is already 60%, under the threshold, so no fifth server is added.', 3: 'The maximum is a cap, not a target; the group stops once CPU is under 70%.' },
    source: 'new (guide HLD 2.3 threshold, numbers invented)'
  },
  {
    id: 'sd-06-12', block: '06', topic: 'Autoscaling under traffic spikes', skill: 'recognize', type: 'mcq',
    prompt: 'A flash sale starts at exactly 12:00 every Friday. Autoscaling is on, yet the site is slow for the first few minutes each time. What is the best fix?',
    options: ['Pre-scale: add servers shortly before 12:00', 'Lower the maximum number of servers', 'Turn on sticky sessions', 'Make the cooldown longer'],
    answer: 0,
    why: 'Autoscaling reacts only after the metric crosses the threshold, and new servers take minutes to boot, so a sudden spike arrives first. For a known event, add capacity in advance (pre-scale), and queue slow work.',
    wrong: { 1: 'A lower maximum allows fewer servers; it makes the overload worse.', 2: 'Sticky sessions add no capacity and make load more uneven.', 3: 'A longer cooldown delays the next added server even more.' },
    source: 'new (guide HLD 2.3 limits)'
  },
  {
    id: 'sd-06-13', block: '06', topic: 'Autoscaling under traffic spikes', skill: 'explain', type: 'mcq',
    prompt: 'After autoscaling grows the app tier from 4 to 20 servers during a spike, pages are still slow and the database CPU is at 100%. Why?',
    options: ['Autoscaling scales the app servers, not the database, which is now the bottleneck', 'Autoscaling always removes servers during a spike', '20 servers are too few for any app', 'The load balancer stops working above 10 servers'],
    answer: 0,
    why: 'More app servers send more queries to the same single database. Autoscaling does not grow the database, so it becomes the next bottleneck. Fixes: a cache, read replicas, sharding.',
    wrong: { 1: 'Autoscaling adds servers when the metric is high; it removed none here.', 2: 'The number of app servers is not the problem: the database is at 100% CPU.', 3: 'Load balancers handle far more than 10 servers; there is no such limit.' },
    source: 'new (guide HLD 2.3 limits)'
  },
  {
    id: 'sd-06-14', block: '06', topic: 'Autoscaling under traffic spikes', skill: 'recognize', type: 'mcq',
    prompt: 'Which set of things does autoscaling need in order to work?',
    options: ['Stateless servers, a load balancer with health checks, and a fast-booting machine image', 'Sticky sessions, a single large server, and manual approval', 'A CDN, a message queue, and a bigger database', 'Nothing; any app can autoscale as it is'],
    answer: 0,
    why: 'New servers must be able to take any request (stateless), the load balancer must send them traffic only once they are healthy, and they must start quickly. That is the guide\'s list for HLD 2.3.',
    wrong: { 1: 'Sticky sessions and one large server are the opposite of an elastic, horizontal tier; manual approval defeats "auto".', 2: 'These can help elsewhere, but they are not what autoscaling itself requires.', 3: 'A stateful app breaks when servers are added or removed, so not every app can autoscale as it is.' },
    source: 'new (guide HLD 2.3)'
  }
);
