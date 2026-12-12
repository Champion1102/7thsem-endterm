// Generates walk.json for System Design block 05, HLD 1 fundamentals (walkthrough v2,
// research/walkthrough-v2/spec.md §7 and research/system-design/walk-brief.md).
// Edit this file, then run:  node lessons/sd-05-hld-fundamentals/build_walk.mjs
// and check with:            node lessons/sd-05-hld-fundamentals/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Moving pieces: `copy` sends a duplicate chip along the request path, `fly` moves a car or a
// requirement chip onto a slot, `push` fills the busy-workers stack. No lesson.js: no legacyStep.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), slot = E("slot");
const stack = (id, x, y, w) => ({ id, type: "stack", text: "", x, y, w });
const H = { hidden: true };
const st = (...groups) => ({ kind: "elements", items: groups.flat(Infinity) });
const tb = (ref, o = {}) => ({ kind: "table", ref, ...o });
const R = (txt, moves, hinglish) => {
  const r = { text: txt };
  if (hinglish) r.hinglish = hinglish;
  if (moves && moves.length) r.moves = moves;
  return r;
};
const appear = (...ids) => ({ do: "appear", ids });
const hide = (...ids) => ({ do: "hide", ids });
const dim = (...ids) => ({ do: "dim", ids });
const mark = (...ids) => ({ do: "mark", ids });
const unmark = (...ids) => ({ do: "unmark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const copy = (id, to, as) => ({ do: "copy", id, to, as });
const fly = (id, to) => ({ do: "fly", id, to });
const push = (stk, t, id) => (id ? { do: "push", stack: stk, text: t, id } : { do: "push", stack: stk, text: t });
const YR = (s) => "Yaad rakho: " + s;

// ---------- tables ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;
const cellsOf = (name, col) => tables[name].rows.map((r) => cell(r.head, col));

T("rest", ["request", "does"], [
  ["GET", "GET /books/815", "read it"],
  ["POST", "POST /books", "create a new one"],
  ["PUT", "PUT /books/815", "replace all of it"],
  ["PATCH", "PATCH /books/815", "change part (title)"],
  ["DELETE", "DELETE /books/815", "remove it"],
], { corner: "method" });
T("fam", ["means", "whose fault"], [
  ["2xx", "success", "nobody"],
  ["3xx", "go elsewhere", "nobody"],
  ["4xx", "bad request", "the client"],
  ["5xx", "server failed", "the server"],
], { corner: "family" });
T("codes", ["meaning"], [
  ["200", "OK: here is what you asked for"],
  ["201", "Created: new booking made"],
  ["301", "Moved permanently"],
  ["401", "Not logged in"],
  ["403", "Logged in, not allowed"],
  ["404", "Not found"],
], { corner: "code" });
T("codes5", ["meaning"], [
  ["429", "Too many requests (rate limit)"],
  ["500", "Server bug"],
  ["502", "Bad gateway: bad reply from behind"],
  ["503", "Unavailable: overloaded or down"],
  ["204", "No content (e.g. cancel done)"],
], { corner: "code" });
T("nfr", ["target"], [
  ["availability", "99.99% (~52 min down a year)"],
  ["latency", "feed p99 < 200 ms"],
  ["scale", "500M DAU, ~150,000 reads/s peak"],
  ["durability", "no photo ever lost"],
  ["consistency", "new post visible within 5 s"],
], { corner: "quality" });
T("trade", ["you gain", "you pay"], [
  ["cache", "speed", "stale data"],
  ["read copies", "read scale", "lag"],
  ["split data", "write scale", "hard joins"],
  ["strong consistency", "correct data", "slower"],
], { corner: "choice" });
T("trade2", ["you gain", "you pay"], [
  ["queue", "absorbs spikes", "delay"],
  ["index", "fast reads", "slower writes"],
  ["push to feeds", "fast reads", "costly writes"],
  ["many services", "own scaling", "network failures"],
], { corner: "choice" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Syllabus & Exam Guide HLD 1";
const PB = "Practice Bank";
const CQ = "Portal: Classroom Quiz - HLD Introduction";
const PQ = "Portal: Post-Class Quiz - HLD Introduction";

// ===== c01 · Client, server and API =====
C("c01", "Client, server and API",
  "The client is whoever sends the request; an API is the documented contract (endpoints, parameters, response format) for software talking to software.",
  [
    S("c01-why", "why", "Two programs talking",
      st(box("app", "weather app", 200, 260), box("svc", "weather service", 800, 260),
        chip("q", "temperature in Pune?", 500, 170, H), chip("a", "31 °C", 500, 350, H)),
      [
        R("HLD (high-level design) starts with one picture: two programs talking over the internet. A weather app on your phone does not store every city's temperature. It asks a program on another computer.", [appear("q"), arrow("app", "q"), arrow("q", "svc")]),
        R("That program looks up the answer and sends it back. Almost every system in this course, Instagram included, is millions of these ask-and-answer pairs. So first we name the two sides and the rules they agree on.", [appear("a"), arrow("svc", "a"), arrow("a", "app")]),
      ], { source: `${PQ} Q1` }),
    S("c01-picture", "picture", "Picture it: a restaurant counter",
      st(box("cust", "customer", 180, 260), box("menu", "menu card", 500, 120), box("kit", "kitchen", 820, 260),
        label("ml", "what you may order, and how", 500, 190, H)),
      [
        R("At a restaurant counter, the customer asks and the kitchen prepares. The customer never walks into the kitchen.", [arrow("cust", "kit", "order")]),
        R("The menu card lists exactly what you may order and what you will get back. Both sides agree on it in advance, so the kitchen can change its cooks without confusing the customers.", [appear("ml"), arrow("menu", "cust")]),
      ]),
    S("c01-build", "build", "Request, response, and the rules",
      st(box("app", "fitness app", 190, 250), box("svc", "steps service", 810, 250),
        code("req", "GET /steps?day=today", 500, 130, H), code("res", "{ \"steps\": 8421 }", 500, 370, H),
        label("doc", "documented: endpoint, parameters, response format", 500, 500, H)),
      [
        R("A fitness app needs today's step count from a remote service. The app sends a message asking for it: the request.", [appear("req"), arrow("app", "req"), arrow("req", "svc")]),
        R("The service replies with the data in an agreed shape: the response.", [appear("res"), arrow("svc", "res"), arrow("res", "app")]),
        R("How does the app know what to send? The service ==publishes the rules==: which addresses it answers, which parameters it takes, and what the reply looks like. Like the menu card, the rules let both sides change their insides freely.", [appear("doc")]),
      ], { source: `${CQ} Q5` }),
    S("c01-name", "name", "Name it: client, server, API",
      st(box("cl", "sends the request", 220, 230), box("sv", "answers it", 780, 230), box("api", "the published rules", 500, 430)),
      [
        R("The side that sends the request is the **client**. The side that receives it and answers is the **server**. In the picture, the fitness app is the client and the steps service is the server.", [arrow("cl", "sv", "request"), arrow("sv", "cl", "response")]),
        R("The published rules are the **API** (application programming interface): the endpoints, the parameters and the response format. It is a contract between programs, not a screen for people.", [arrow("api", "sv")], YR("jo request bhejta hai woh client.")),
      ], { source: `${G}, "How a request reaches a server"` }),
    S("c01-watch", "watchout", "Watch out: a server can be a client",
      st(box("ph", "phone app", 150, 280), box("fs", "feed service", 500, 280), box("ps", "photo service", 850, 280),
        label("r1", "client → server", 330, 200, H), label("r2", "client → server", 680, 200, H)),
      [
        R("\"Client\" is a role in one conversation, not a kind of machine. The phone app asks the feed service, so the app is the client and the feed service is the server.", [appear("r1"), arrow("ph", "fs")]),
        R("Then the feed service asks the photo service for pictures. In that second conversation, !!the feed service is the client!!. Always ask: who sent this request?", [appear("r2"), arrow("fs", "ps")]),
      ], { source: `${G}` }),
    S("c01-check", "check", "Check: who is the client?",
      st(box("app", "weather app", 220, 250), box("svc", "remote service", 780, 250)),
      [R("Find the side that sends the request in this story.")],
      { check: {
        prompt: "A weather application displays the current temperature for a city. The application sends a request to a remote service, which retrieves the temperature data and sends it back. Which component acts as the client in this interaction?",
        options: ["The remote database storing temperature records.", "The application sending the request.", "The server processing the request.", "The DNS resolver translating the service domain."],
        answer: 1,
        why: "The client is whoever sends the request. Here the weather application sends it and receives the reply, so it is the client. The remote service that processes the request is the server; the database behind it is just where the server keeps data.",
        wrong: { 0: "The database stores data for the service; it does not send this request.", 2: "The server receives and answers the request, the opposite role.", 3: "That component only looks up the number for a name (next concept); it does not ask for the temperature." },
      }, source: `${PQ} Q1` }),
    S("c01-exam", "exam", "Exam line: client and API",
      st(code("l1", "client = sender · API = contract", 500, 230)),
      [
        R("[[MCQ: \"who is the client?\" → the one sending the request; \"documented endpoints, parameters and response format\" → an API.]]"),
        R("The portal asked both of these in the HLD introduction quizzes. Read the story, find who sends, and pick the option that names the contract, not a network route or a certificate."),
      ], { source: `${PQ} Q1; ${CQ} Q5` }),
  ]);

// ===== c02 · DNS and IP addresses =====
C("c02", "DNS, IP addresses and DNS caching",
  "DNS turns a domain name into an IP address, the network address of the destination; answers are cached until their TTL expires, so a changed record reaches some users late.",
  [
    S("c02-why", "why", "Names for people, numbers for machines",
      st(code("nm", "chaichain.in", 260, 220), code("ip", "192.0.2.25", 740, 220, H), label("q", "the network needs a number", 740, 290, H)),
      [
        R("You type `chaichain.in`. People remember names. But the internet delivers messages to numbered addresses, like house numbers on a street. A name alone cannot be delivered."),
        R("So before your browser can send anything, it must ==turn the name into a number==, here `192.0.2.25`. Who keeps that list of names and numbers?", [appear("ip", "q"), arrow("nm", "ip")]),
      ], { source: `${CQ} Q1–Q2` }),
    S("c02-picture", "picture", "Picture it: your phone's contacts",
      st(box("c", "Contacts: Mom", 300, 250), code("n", "98xxx 12345", 720, 250, H)),
      [
        R("You do not dial your mother's number from memory. You tap \"Mom\" and the phone looks up the number, then dials it.", [appear("n"), arrow("c", "n")]),
        R("The internet has a contacts list for the whole world. Your browser hands it a name and gets back a number, then connects to that number. The list is spread over many computers, and each answer is saved for a while."),
      ]),
    S("c02-build1", "build", "Asking for the number",
      st(box("br", "browser", 150, 300), box("rs", "name lookup service", 500, 110), box("sv", "chaichain server", 850, 300),
        chip("q", "chaichain.in?", 150, 420), chip("a", "192.0.2.25", 150, 190, H), label("t", "", 500, 540)),
      [
        R("The browser has never visited `chaichain.in`, so its own memory is empty. It sends the name to a lookup service.", [copy("q", [500, 200], "q2"), set("t", "1. ask: which number is chaichain.in?")]),
        R("The lookup service finds the record for that name and answers with one number: `192.0.2.25`.", [appear("a"), arrow("rs", "a"), set("t", "2. answer: 192.0.2.25")]),
        R("Now the browser knows where the server lives. Only after this can it send the real request to `192.0.2.25`. ++No number, no delivery++.", [arrow("br", "sv", "to 192.0.2.25"), set("t", "3. now connect to the number")]),
      ], { source: `${PB} A.21` }),
    S("c02-name", "name", "Name it: DNS, IP address, TTL",
      st(code("rec", "chaichain.in → 192.0.2.25", 500, 150), label("ttl", "keep for 3,600 s", 500, 220, H),
        box("res", "resolver cache", 500, 390, H)),
      [
        R("The world's name-to-number list is **DNS** (Domain Name System). The number is an **IP address** (Internet Protocol address): it identifies the network destination a message should go to."),
        R("The lookup service your browser asks is a DNS resolver. It saves each answer for a time set by the record, its **TTL** (time to live). Until the TTL runs out, it answers from memory.", [appear("ttl", "res")], YR("DNS = phone book: naam do, number lo.")),
      ], { source: `${PB} A.21; Portal: Contest Placement Q1` }),
    S("c02-watch1", "watchout", "Watch out: when the record changes",
      st(box("res", "resolver (cached)", 200, 200), code("old", "→ 192.0.2.25 (old)", 650, 200),
        code("new", "record now → 198.51.100.7", 650, 330, H), label("ttl", "TTL not expired yet", 200, 270, H),
        label("u", "users still reach the old server", 500, 470, { tone: "trap", hidden: true })),
      [
        R("A company moves its site to a new server and updates the DNS record to `198.51.100.7`.", [appear("new")]),
        R("But a resolver cached the old answer an hour ago, and the TTL has not run out. It keeps answering `192.0.2.25`. ++A cached answer stays usable until it expires or is refreshed++.", [appear("ttl"), mark("old")]),
        R("So for a while, users behind that resolver still reach the old server. Nothing is broken; the change simply reaches them when their cached copy expires.", [appear("u")]),
      ], { source: `${PQ} Q4` }),
    S("c02-watch", "watchout", "Watch out: what DNS does not do",
      st(chip("ok", "name → IP address", 500, 110, { tone: "reason" }),
        chip("n1", "encrypt traffic", 220, 280, { tone: "trap", hidden: true }), chip("n2", "store images near users", 680, 280, { tone: "trap", hidden: true }),
        chip("n3", "spread requests over servers", 330, 420, { tone: "trap", hidden: true }), chip("n4", "deliver the page", 780, 420, { tone: "trap", hidden: true })),
      [
        R("DNS has one job: turn a name into an IP address. MCQs put it next to other jobs that sound similar."),
        R("Encryption is the secure connection's job (next concept). Copies of images near users are a CDN's job (content delivery network, block 09). Spreading requests is a load balancer's job. And !!DNS never sends the page itself!!: the server does.", [appear("n1", "n2", "n3", "n4")]),
      ], { source: "Portal: Contest Placement Q1" }),
    S("c02-check", "check", "Check: the old server",
      st(code("d", "portal.example.org", 500, 250)),
      [R("Think about what the resolver does with an answer it already has.")],
      { check: {
        prompt: "A company updates the DNS record for portal.example.org to point to a new server. A user continues reaching the previous server because a DNS resolver still has an unexpired cached record. What is the most appropriate explanation?",
        options: ["HTTP responses automatically override DNS records.", "The browser must use POST to refresh the domain.", "IP addresses cannot change after a domain is registered.", "The cached DNS answer remains usable until it expires or is refreshed."],
        answer: 3,
        why: "Resolvers keep each DNS answer for its TTL. Until that time runs out (or the cache is refreshed), they keep returning the old IP address, so some users reach the old server for a while after the record changes.",
        wrong: { 0: "The web request runs after the lookup; it never changes DNS records.", 1: "The request method has nothing to do with name lookups.", 2: "Records can point to a new IP address at any time; that is exactly what the company did." },
      }, source: `${PQ} Q4` }),
    S("c02-exam", "exam", "Exam line: DNS and IP",
      st(code("l1", "DNS: name → IP · cached until TTL", 500, 230)),
      [
        R("[[MCQ: DNS translates a domain name into an IP address; an IP address identifies a network destination; a changed record reaches users late because of cached answers and their TTL.]]"),
        R("Eliminate options that give DNS another job (encrypting, caching images, balancing load) or that give an IP address a job it does not have (choosing the method, the format, or encrypting)."),
      ], { source: `${CQ} Q2; Portal: Contest Placement Q1` }),
  ]);

// ===== c03 · The request path =====
C("c03", "The request path: DNS, connect, request, response",
  "Order: DNS lookup → TCP connection to the IP (plus the TLS handshake for HTTPS) → HTTP request → HTTP response.",
  [
    S("c03-why", "why", "Four steps, one fixed order",
      st(chip("s1", "look up", 170, 250), chip("s2", "connect", 390, 250), chip("s3", "ask", 610, 250), chip("s4", "answer", 830, 250),
        label("why", "each step needs the one before", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Opening `chaichain.in/menu` is like posting a letter: first find the address, then send. The MCQ gives you four orders and only one is possible."),
        R("You cannot connect before you know the number. You cannot ask before you are connected. And the answer comes last. ++Each step needs the one before it++.", [appear("why"), trace("s1", "s2", "s3", "s4")]),
      ], { source: `${PB} A.21` }),
    S("c03-build", "build", "Follow one request across the network",
      st(box("br", "browser", 160, 320), box("dns", "DNS resolver", 500, 90), box("sv", "server 192.0.2.25", 820, 320),
        chip("nm", "chaichain.in?", 160, 440), chip("ip", "192.0.2.25", 500, 180, H), chip("hs", "connect + handshake", 480, 320, H),
        chip("rq", "GET /menu", 160, 520, H), chip("rp", "200 OK + menu", 820, 440, H)),
      [
        R("Step 1: the browser sends the name to the DNS resolver, whose cache is empty.", [copy("nm", [500, 250], "nm2"), arrow("br", "dns")]),
        R("The resolver answers with the IP address `192.0.2.25`.", [appear("ip"), arrow("dns", "br")]),
        R("Step 2: the browser opens a connection to that IP address. For a secure site it also agrees on secret keys with the server: the handshake.", [hide("nm2"), appear("hs"), arrow("br", "sv")]),
        R("Step 3: the browser sends the request `GET /menu`.", [appear("rq"), copy("rq", [580, 520], "rq2")]),
        R("Step 4: the server returns the menu with a success code, and the browser draws it. ==DNS, connect, request, response==.", [appear("rp"), copy("rp", [190, 210], "rp2")], YR("pehle address, phir connection, phir request, phir response.")),
      ], { source: `Portal: SDSE Quiz Contest Q6 (explanation); ${PB} A.21` }),
    S("c03-name", "name", "Name it: TCP, HTTP, HTTPS",
      st(chip("t", "connection", 160, 150), chip("h", "request / response", 480, 150), chip("s", "secure version", 830, 150),
        label("tl", "TCP", 160, 220, H), label("hl", "HTTP", 480, 220, H), label("sl", "HTTPS = HTTP over TLS", 830, 220, H),
        code("ex", "GET /menu   Host: chaichain.in", 500, 400, H)),
      [
        R("The connection is a **TCP** connection (Transmission Control Protocol): a reliable two-way pipe to one IP address.", [appear("tl")]),
        R("The request and response follow **HTTP** (HyperText Transfer Protocol). A request has a method and a path, such as `GET /menu`, plus the site's name.", [appear("hl", "ex")]),
        R("**HTTPS** (HTTP Secure) is HTTP sent inside TLS (Transport Layer Security). The handshake agrees on keys; then the data is encrypted and protected from changes, and a certificate proves the server's identity.", [appear("sl")]),
      ], { source: `${G}, "How a request reaches a server"` }),
    S("c03-watch", "watchout", "Watch out: what HTTPS does and does not do",
      st(chip("y1", "cannot read the data", 260, 120, { tone: "reason" }), chip("y2", "cannot change it unseen", 740, 120, { tone: "reason" }),
        chip("y3", "proves the server's identity", 500, 230, { tone: "reason" }),
        chip("n1", "hides which IP you talk to", 260, 390, { tone: "trap", hidden: true }), chip("n2", "keeps the site always up", 740, 390, { tone: "trap", hidden: true }),
        chip("n3", "makes the page accurate", 500, 490, { tone: "trap", hidden: true })),
      [
        R("Over HTTPS, an observer without the session keys can neither read the data nor secretly change it. The certificate check proves you reached the real server for that domain."),
        R("But !!HTTPS does not hide everything!!: an observer still sees which IP address you talk to. It also says nothing about uptime, or whether the website's content is correct.", [appear("n1", "n2", "n3")]),
      ], { source: `Portal: SDSE Quiz Contest Q7; ${CQ} Q4` }),
    S("c03-check", "check", "Check: put the steps in order",
      st(code("u", "chaichain.in/menu", 500, 250)),
      [R("Use the rule: each step needs the one before it.")],
      { check: {
        prompt: "A student navigates to chaichain.in/menu in a browser. The DNS cache is empty, the domain has a single A record, and the browser has no cached copy of the page. In what order do the main network steps occur for the browser to retrieve the menu?",
        options: ["The browser sends an HTTP request to the domain name, the server resolves DNS, and the browser receives an IP address.", "The browser resolves the domain using DNS, connects to the server's IP address, sends an HTTP request, and receives an HTTP response.", "The browser connects to the server first, receives an IP address, and then asks DNS to retrieve the menu.", "The browser downloads the menu from DNS, then contacts the server to verify the page."],
        answer: 1,
        why: "With an empty cache, the browser first asks DNS for the IP address (the single A record, an address record). Then it opens a TCP connection to that IP, with a TLS handshake for HTTPS, sends GET /menu, and receives the HTTP response with the page.",
        wrong: { 0: "A request cannot be sent before the IP address is known, and the server does not do the browser's lookup.", 2: "The browser cannot connect before it has the IP address.", 3: "DNS only returns addresses, never page content." },
      }, source: `${CQ} Q1 = Portal: SDSE Quiz Contest Q6` }),
    S("c03-exam", "exam", "Exam line: the request path",
      st(code("l1", "DNS → TCP (+TLS) → HTTP request → response", 500, 230)),
      [
        R("[[MCQ (pattern A.21): the order is DNS lookup, TCP connection (plus TLS for HTTPS), HTTP request, HTTP response.]]"),
        R("For HTTPS questions: it gives encryption, integrity and server identity through the certificate. It does not hide the IP address, guarantee uptime, or make the content accurate."),
      ], { source: `${PB} A.21` }),
  ]);

// ===== c04 · HTTP methods and REST =====
C("c04", "HTTP methods and REST URLs",
  "REST: URLs name resources (nouns), the method is the verb: GET read, POST create, PUT replace, PATCH partial update, DELETE remove.",
  [
    S("c04-why", "why", "One book, five actions",
      st(code("b1", "POST /fetchBook815", 280, 150, { tone: "trap" }), code("b2", "POST /deleteBookNow?id=815", 500, 250, { tone: "trap" }),
        code("b3", "GET /updateTitle815", 720, 350, { tone: "trap" }), label("m", "every team invents its own words", 500, 460, H)),
      [
        R("An online library lets apps read, add, change and remove books. Without shared rules, every team invents its own addresses, like these."),
        R("Now every client must learn each service's private words, and a GET that secretly changes data can be repeated by accident. We want ++one predictable shape for every service++.", [appear("m")]),
      ], { source: `${PQ} Q5` }),
    S("c04-build", "build", "The same address, different methods",
      tb("rest", { hidden: [...cellsOf("rest", "request").slice(1), ...cellsOf("rest", "does").slice(1)] }),
      [
        R("Give the book one address: `/books/815`. To read it, send `GET /books/815`. The address names the thing; the method says what to do with it."),
        R("To add a new book, send `POST /books` to the collection; the server picks the new number. To replace the whole book record, send `PUT /books/815`.", [appear(cell("POST", "request"), cell("POST", "does"), cell("PUT", "request"), cell("PUT", "does"))]),
        R("To change only the title and leave the rest, send `PATCH /books/815`. To remove it, `DELETE /books/815`. Five actions, one address, ==no verbs inside the address==.", [appear(cell("PATCH", "request"), cell("PATCH", "does"), cell("DELETE", "request"), cell("DELETE", "does"))]),
      ], { source: `${G}, "REST conventions"` }),
    S("c04-name", "name", "Name it: REST and resource",
      st(code("u", "/books/815", 500, 160), label("n", "noun: the thing", 500, 230, H), code("m", "PATCH", 500, 360), label("v", "verb: the action", 500, 430, H)),
      [
        R("Each thing a service manages, such as a book or a task, is a **resource**. A URL (Uniform Resource Locator, the web address) names one resource or a collection of them.", [appear("n")]),
        R("**REST** (Representational State Transfer) is the convention used here: URLs are nouns, HTTP methods are the verbs, and each request carries everything the server needs.", [appear("v")], YR("URL mein noun, method mein verb.")),
      ], { source: `${PB} A.21` }),
    S("c04-watch", "watchout", "Watch out: PUT vs PATCH, and repeating POST",
      st(code("put", "PUT /tasks/7  { whole task }", 500, 120), code("pat", "PATCH /tasks/7  { \"title\": \"New\" }", 500, 230, { tone: "reason" }),
        code("p1", "POST /orders", 300, 390, H), code("p2", "POST /orders", 700, 390, { tone: "trap", hidden: true }), label("two", "two orders created", 500, 460, { tone: "trap", hidden: true })),
      [
        R("PUT replaces the whole resource, so fields you leave out may be wiped. PATCH changes only the fields you send. For \"update only the title\", the answer is PATCH."),
        R("GET only reads, so repeating it is safe and it can be cached. POST creates, so !!sending it twice can create two orders!!. Block 14 shows how to make retries safe.", [appear("p1", "p2", "two")]),
      ], { source: `${PQ} Q6; ${G}` }),
    S("c04-check", "check", "Check: update only the title",
      st(code("t", "task: { title, owner, due }", 500, 250)),
      [R("Only one field changes; the rest must stay as they are.")],
      { check: {
        prompt: "A project management application allows users to update only the title of an existing task while leaving its other fields unchanged. Which HTTP method is conventionally suited to this partial update?",
        options: ["GET", "PATCH", "DELETE", "TRACE"],
        answer: 1,
        why: "PATCH is the method for a partial update: the request carries only the fields to change, here the title, and the server leaves the other fields as they are. PUT would replace the whole task.",
        wrong: { 0: "GET only reads a resource; it must not change it.", 2: "DELETE removes the whole task.", 3: "TRACE is a diagnostic method that echoes the request; it updates nothing." },
      }, source: `${PQ} Q6` }),
    S("c04-exam", "exam", "Exam line: REST",
      st(code("l1", "GET /books/815 · PATCH = partial", 500, 230)),
      [
        R("[[MCQ: the REST-style request is the noun URL with the right method, e.g. GET /books/815 to read book 815; PATCH for a partial update.]]"),
        R("Eliminate any URL with a verb inside it (fetch, search, delete) and any method that does a different action, such as DELETE on the whole collection when one book is asked for."),
      ], { source: `${PQ} Q5–Q6` }),
  ]);

// ===== c05 · Status codes =====
C("c05", "Status codes",
  "2xx success, 4xx the client's fault, 5xx the server failed: 200 OK, 201 Created, 401 not logged in, 403 not allowed, 404, 429 rate limit, 500 bug, 502 bad gateway, 503 unavailable.",
  [
    S("c05-why", "why", "Did it work, and whose fault?",
      st(box("br", "client", 200, 250), box("sv", "server", 800, 250), chip("n", "a 3-digit number", 500, 380, H)),
      [
        R("When a request comes back, the client needs to know two things fast: did it work, and if not, whose fault was it? Should it fix the request, log in, wait, or try again later?", [arrow("br", "sv")]),
        R("Reading the whole page to guess would be slow and unreliable. So every HTTP response starts with ==a three-digit number== that answers exactly these questions.", [appear("n"), arrow("sv", "n")]),
      ], { source: G }),
    S("c05-build1", "build", "The first digit tells the family",
      tb("fam", { hidden: [cell("3xx", "means"), cell("3xx", "whose fault"), cell("4xx", "means"), cell("4xx", "whose fault"), cell("5xx", "means"), cell("5xx", "whose fault")] }),
      [
        R("Numbers starting with 2 mean success: the request worked."),
        R("Numbers starting with 3 mean \"look somewhere else\", such as a page that has moved.", [appear(cell("3xx", "means"), cell("3xx", "whose fault"))]),
        R("Numbers starting with 4 mean ++the client sent something wrong++: bad input, not logged in, too many requests. Numbers starting with 5 mean the server failed on a request that was fine.", [appear(cell("4xx", "means"), cell("4xx", "whose fault"), cell("5xx", "means"), cell("5xx", "whose fault"))]),
      ], { source: G }),
    S("c05-build2", "build", "The codes the quizzes use",
      tb("codes", { hidden: ["301:meaning", "401:meaning", "403:meaning", "404:meaning"] }),
      [
        R("200 OK: the request succeeded, for example a course description was returned. 201 Created: a new resource was made, such as a new reservation."),
        R("301: the resource moved permanently. 404: nothing exists at that address.", [appear("301:meaning", "404:meaning")]),
        R("401 means the server does not know who you are: log in. 403 means it knows you, but ==you are not allowed==. Both are the client's problem.", [appear("401:meaning", "403:meaning")]),
      ], { source: `${G}, "Web basics"; ${CQ} Q3` }),
    S("c05-build3", "build", "The codes that signal trouble",
      tb("codes5", { hidden: ["502:meaning", "503:meaning"] }),
      [
        R("429: you sent too many requests too fast; a rate limit stopped you (block 14). It is a 4xx code, so the client is at fault. 500: the server hit a bug on a valid request. 204: done, nothing to return."),
        R("502 Bad Gateway: a middle server, such as a gateway, forwarded your request and got an invalid reply from the service behind it. 503: the server is overloaded or down for now; try later.", [appear("502:meaning", "503:meaning"), mark("502:meaning")]),
      ], { source: `${G}, "Web basics"; ${PQ} Q7` }),
    S("c05-name", "name", "Name it: status code",
      st(code("l", "HTTP/1.1 201 Created", 500, 200), label("s", "status code", 380, 270, H), label("r", "reason phrase", 700, 270, H)),
      [
        R("The three-digit number is the **status code**. It comes first in every HTTP response, followed by a short phrase for humans, like \"Created\".", [appear("s", "r")]),
        R("The client's code reads only the number: 2 means carry on, 4 means fix the request or log in, 5 means the server side failed and a retry later may work.", [], YR("4 = client ki galti, 5 = server ki galti.")),
      ], { source: G }),
    S("c05-watch", "watchout", "Watch out: look-alike pairs",
      st(chip("a", "401 not logged in", 260, 130), chip("b", "403 not allowed", 740, 130),
        chip("c", "502 bad reply from behind", 260, 290, { hidden: true }), chip("d", "503 overloaded", 740, 290, { hidden: true }),
        chip("e", "429 is 4xx: client's fault", 500, 450, { tone: "trap", hidden: true })),
      [
        R("401 vs 403: no identity vs identity without permission. A logged-in student opening the admin page gets 403, not 401."),
        R("502 vs 503: 502 is a gateway blaming the service behind it; 503 is a server saying it cannot cope right now. And !!429 is a client error!!, even though a busy server sends it.", [appear("c", "d", "e")]),
      ], { source: G }),
    S("c05-check", "check", "Check: the gateway's problem",
      st(box("gw", "API gateway", 250, 250), box("up", "upstream service", 750, 250)),
      [R("The gateway got a reply, but the reply was invalid.")],
      { check: {
        prompt: "An API gateway forwards a request to an upstream service but receives an invalid response from that service. Which HTTP status code most directly represents this gateway-side problem?",
        options: ["201 Created", "400 Bad Request", "502 Bad Gateway", "204 No Content"],
        answer: 2,
        why: "502 Bad Gateway means a server acting as a gateway or proxy received an invalid response from the server behind it (upstream). The client's request was fine; the failure is on the server side, hence a 5xx code.",
        wrong: { 0: "201 means a resource was created successfully.", 1: "400 blames the client's request, but here the upstream reply was the problem.", 3: "204 is success with no body." },
      }, source: `${PQ} Q7` }),
    S("c05-exam", "exam", "Exam line: status codes",
      st(code("l1", "200 · 201 · 401 · 403 · 404 · 429 · 502 · 503", 500, 230)),
      [
        R("[[MCQ: match the story to the code; success 200 (created 201), not logged in 401, forbidden 403, too many requests 429, bad gateway 502, overloaded 503.]]"),
        R("First decide the family from the story: did it work, did the client do something wrong, or did the server side fail? That removes most options at once."),
      ], { source: `${CQ} Q3; ${PQ} Q7` }),
  ]);

// ===== c06 · Latency vs throughput =====
C("c06", "Latency vs throughput",
  "Latency is the time for one request (ms, s); throughput is how many requests finish per second. More workers raise throughput; latency stays the same.",
  [
    S("c06-why", "why", "Two different kinds of slow",
      st(chip("a", "\"the page took 1.2 s\"", 260, 200), chip("b", "\"we handle 400 requests a second\"", 620, 330),
        label("q", "two different numbers", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Users say \"the app is slow\". That can mean two different things. One person waits 1.2 seconds for a page. Or the whole system cannot keep up with the crowd."),
        R("These need different fixes, so system design keeps them apart: ++how long one request takes++, and how many requests finish every second. The paper tests whether you can tell them apart.", [appear("q")]),
      ], { source: `${G} 1.1` }),
    S("c06-picture", "picture", "Picture it: a highway",
      st(label("l1", "lane 1", 60, 200), chip("car1", "car", 200, 200), slot("e1", "", 820, 200),
        label("l2", "lane 2", 60, 340, H), chip("car2", "car", 200, 340, H), slot("e2", "", 820, 340, H),
        label("t", "", 500, 480)),
      [
        R("A highway from A to B. One car takes 5 seconds to drive across. That is the time for one trip.", [fly("car1", "e1"), set("t", "one car: 5 s from A to B")]),
        R("Add a second lane. Now two cars cross in the same 5 seconds. Twice as many cars reach B every minute, but each car still takes 5 seconds. A faster road would shorten the trip instead.", [appear("l2", "car2", "e2"), fly("car2", "e2"), set("t", "each car still 5 s · twice the cars per minute")]),
      ], { source: `${G} 1.1 (highway analogy)` }),
    S("c06-build", "build", "Add workers to a document service",
      st(chip("w1", "worker", 160, 150), label("w1t", "100 ms each", 160, 210), label("r1", "10 documents per second", 620, 150),
        chip("w2", "worker", 160, 330, H), label("w2t", "100 ms each", 160, 390, H), label("r2", "20 documents per second", 620, 330, H),
        label("same", "each document: still 100 ms", 500, 500, { tone: "look", hidden: true })),
      [
        R("A service processes one document in 100 milliseconds (ms, thousandths of a second). One worker can finish 1 ÷ 0.1 = 10 documents every second."),
        R("Add a second worker. Each one still needs 100 ms per document, but together they finish 20 documents per second.", [appear("w2", "w2t", "r2")]),
        R("So the time for one document did not change, while the number finished per second ==doubled==. That is exactly the lane added to the highway.", [appear("same")]),
      ], { source: `${CQ} Q7` }),
    S("c06-name", "name", "Name it: latency and throughput",
      st(box("lat", "time for one request", 260, 200), box("thr", "requests finished per second", 740, 200),
        label("u1", "ms, s · faster road", 260, 270, H), label("u2", "requests/s, orders/min · more lanes", 740, 270, H)),
      [
        R("The time one request takes, from sending it to getting the full response, is its **latency**. It is measured in milliseconds or seconds. The milestone quiz: latency is the time taken for a response.", [appear("u1")]),
        R("How many requests the system completes per unit of time is its **throughput**: requests per second, orders per minute. More workers or servers raise throughput; latency stays the same.", [appear("u2")], YR("latency = ek car ka time, throughput = kitni cars per ghanta.")),
      ], { source: `Portal: System Design Milestone Q4; ${G} 1.1` }),
    S("c06-watch", "watchout", "Watch out: sort the phrase by its unit",
      st(chip("a", "page took 1.2 s", 250, 120), chip("b", "order takes 80 ms", 250, 230), chip("c", "feels slow", 250, 340),
        chip("d", "400 requests/s", 750, 120), chip("e", "50 orders/min", 750, 230), chip("f", "1,000 orders/hr", 750, 340),
        label("lt", "time per request → latency", 250, 450, { tone: "reason", hidden: true }), label("tt", "count per time → throughput", 750, 450, { tone: "reason", hidden: true })),
      [
        R("The unit gives it away. A duration, like 1.2 s or 80 ms, or a feeling of slowness, describes latency.", [appear("lt")]),
        R("A count divided by time, like 400 requests per second or 50 orders per minute, describes throughput. !!Adding servers does not make one request faster!!; it lets more requests finish.", [appear("tt")]),
      ], { source: `${G} 1.1` }),
    S("c06-check", "check", "Check: which metric improved?",
      st(code("d", "100 ms per document, twice the workers", 500, 250)),
      [R("Compare the time for one document with the documents per second.")],
      { check: {
        prompt: "A document-processing service completes each document in 100 milliseconds. After adding more workers, the service processes twice as many documents per second, but the processing time for an individual document remains unchanged. Which metric has improved?",
        options: ["Latency has halved.", "Throughput has doubled.", "Request size has halved.", "Response time has doubled."],
        answer: 1,
        why: "Twice as many documents are finished per second, so throughput doubled. Each document still takes 100 ms, so latency (the response time of one document) did not change. More workers are more lanes, not a faster road.",
        wrong: { 0: "Latency is the time per document, and it stayed at 100 ms.", 2: "Nothing in the story changes the size of a request.", 3: "The time per document is unchanged, not doubled." },
      }, source: `${CQ} Q7` }),
    S("c06-exam", "exam", "Exam line: latency vs throughput",
      st(code("l1", "latency = time · throughput = count/time", 500, 230)),
      [
        R("[[MCQ (pattern A.22): more workers, same time per item → throughput up, latency unchanged; \"latency means\" → time taken for a response.]]"),
        R("In the diagram question, write both: a latency target such as \"feed loads in under 200 ms\" and a throughput target such as \"150,000 feed reads per second at peak\"."),
      ], { source: `${PB} A.22` }),
  ]);

// ===== c07 · Percentiles =====
C("c07", "Percentiles: p50 and p99",
  "Measure latency with percentiles: p50 is the median (the typical user); p99 means 99% of requests are faster, showing the slowest 1%. Averages hide spikes.",
  [
    S("c07-why", "why", "The average looks fine",
      st(chip("a", "98 requests: 100 ms", 280, 170), chip("b", "2 requests: 3,000 ms", 720, 170, { tone: "trap" }),
        code("avg", "average = 158 ms", 500, 330, H), label("q", "but 2 users waited 3 seconds", 500, 400, { tone: "trap", hidden: true })),
      [
        R("A service handles 100 requests. 98 of them take 100 ms. Two get stuck and take 3,000 ms, a full 3 seconds."),
        R("The average is (98 × 100 + 2 × 3,000) ÷ 100 = 158 ms. That looks healthy. But two users waited 3 seconds and are angry. ++An average hides the spikes++.", [appear("avg", "q")]),
      ], { source: `${G} 1.1; new example` }),
    S("c07-build", "build", "Line them up and read a position",
      st(code("line", "sorted: 100, 100, … (98 times) … 3000, 3000", 500, 110),
        chip("m", "50th value: 100 ms", 280, 270, H), chip("t", "99th value: 3,000 ms", 720, 270, H),
        label("ml", "the typical user", 280, 340, H), label("tl", "the slowest 1%", 720, 340, { tone: "trap", hidden: true })),
      [
        R("Sort all 100 times from fastest to slowest. Now read the value at a chosen position instead of averaging."),
        R("The 50th value is 100 ms: half the requests are faster, half slower. It shows the typical user.", [appear("m", "ml")]),
        R("The 99th value is 3,000 ms. Only 1% of requests are slower than it, so it exposes ==the slowest users==, the ones who complain.", [appear("t", "tl")]),
      ], { source: `${G} 1.1` }),
    S("c07-name", "name", "Name it: percentile, p50, p99",
      st(code("p50", "p50 = 100 ms", 280, 200, H), code("p99", "p99 = 3,000 ms", 720, 200, H), code("goal", "target: p99 < 200 ms", 500, 380, H)),
      [
        R("The value below which a given share of requests fall is a **percentile**. p50 is the 50th percentile, the median. p99 is the 99th percentile: 99% of requests are faster than it.", [appear("p50", "p99")]),
        R("Requirement targets use p99, such as \"feed p99 under 200 ms\". Here it fails badly, though the average looked fine.", [appear("goal")], YR("average chhupata hai, p99 dikhata hai.")),
      ], { source: `${G} 1.1` }),
    S("c07-check", "check", "Check: read a p99 target",
      st(code("g", "search p99 latency = 200 ms", 500, 250)),
      [R("Use the meaning of the 99th percentile: a position in the sorted list.")],
      { check: {
        prompt: "A team reports \"search p99 latency = 200 ms\". What does this mean?",
        options: ["The average search takes 200 ms", "99% of searches finish in under 200 ms; the slowest 1% take longer", "99 searches per second take 200 ms each", "Every search takes at least 200 ms"],
        answer: 1,
        why: "p99 is the 99th percentile of latency: sort all search times, and 99% of them are below this value. So 200 ms describes the slow end, and only the slowest 1% of searches take longer than 200 ms.",
        wrong: { 0: "An average is a different number; it can hide the slow requests completely.", 2: "p99 is a position in the sorted times, not a count per second.", 3: "It is an upper mark for 99% of searches, not a minimum time." },
      }, source: `${G} 1.1; new question` }),
    S("c07-exam", "exam", "Exam line: percentiles",
      st(code("l1", "write latency targets as p99", 500, 230)),
      [
        R("[[Written and diagram answers: give latency as a percentile target, e.g. \"home feed p99 < 200 ms\", never just \"fast\" or an average.]]"),
        R("If an MCQ asks why averages mislead, the answer is that a few very slow requests barely move the average, while the 99th percentile shows them."),
      ], { source: `${G} 1.1, 1.3` }),
  ]);

// ===== c08 · Capacity of one worker =====
C("c08", "Capacity: how many workers or servers",
  "One worker's capacity = 1 ÷ time per request; workers needed = total load ÷ capacity of one, always rounded up.",
  [
    S("c08-why", "why", "How many machines do we buy?",
      st(code("load", "2,000 requests per second", 500, 160), box("srv", "one server", 500, 320), label("q", "how many of these?", 500, 390)),
      [
        R("Your service expects 2,000 requests every second. You test one server, and it keeps up with 160 per second."),
        R("Buy too few and requests pile up and fail. Buy too many and you waste money. You need a number you can defend in one line, and the paper asks exactly that kind of calculation.", [mark("q")]),
      ], { source: `${G} 1.2` }),
    S("c08-build1", "build", "One worker's speed from the time per request",
      st(code("t", "50 ms per request", 500, 120), code("c", "1 ÷ 0.05 s = 20 per second", 500, 230, H),
        code("m", "8 workers × 20 = 160 per second", 500, 360, H)),
      [
        R("Start from the time one request takes. A worker needs 50 ms, which is 0.05 seconds, for each request, and handles one request at a time."),
        R("In one second it finishes 1 ÷ 0.05 = 20 requests. Turn time per request upside down and you get requests per second.", [appear("c"), arrow("t", "c")]),
        R("Eight such workers side by side finish 8 × 20 = 160 requests per second. That is one server's speed in our example.", [appear("m")]),
      ], { source: `${G} 1.2` }),
    S("c08-build2", "build", "Divide, then round up",
      st(code("d", "2,000 ÷ 160 = 12.5", 500, 130), code("up", "→ 13 servers", 500, 230, H),
        code("12", "12 × 160 = 1,920 < 2,000", 500, 360, { tone: "trap", hidden: true }), code("13", "13 × 160 = 2,080 ≥ 2,000", 500, 450, { tone: "reason", hidden: true })),
      [
        R("The load is 2,000 per second and one server handles 160. Divide: 2,000 ÷ 160 = 12.5 servers."),
        R("You cannot buy half a server, and 12.5 means 12 are not enough. So ==always round up==: 13 servers.", [appear("up")]),
        R("Check both ways. Twelve servers handle only 1,920 per second, short by 80. Thirteen handle 2,080, which covers the load.", [appear("12", "13")]),
      ], { source: `${G} 1.2` }),
    S("c08-name", "name", "Name it: capacity",
      st(code("f1", "capacity of one = 1 ÷ time per request", 500, 160, H), code("f2", "needed = total load ÷ capacity of one", 500, 260, H), code("f3", "round UP", 500, 360, { tone: "look", hidden: true })),
      [
        R("How much load one worker or server can handle per second is its **capacity**. Capacity of one = 1 ÷ time per request. Machines needed = total load ÷ capacity of one, always rounded up.", [appear("f1", "f2", "f3")]),
        R("Real designs also add headroom above this minimum: room for spikes, for a server failing (one spare, called N+1), and because response times shoot up as servers get close to 100% busy.", [], YR("hamesha upar round karo.")),
      ], { source: `${G} 1.2` }),
    S("c08-check", "check", "Check: round up",
      st(code("g", "load 2,000/s · one server 160/s", 500, 250)),
      [R("Divide, then decide what to do with the fraction.")],
      { check: {
        prompt: "A load of 2,000 requests per second must be served. One server handles 160 requests per second. What is the minimum number of servers?",
        options: ["12", "12.5", "13", "16"],
        answer: 2,
        why: "2,000 ÷ 160 = 12.5, and servers come in whole numbers, so round up to 13. Twelve servers would handle only 12 × 160 = 1,920 requests per second, which is short of 2,000.",
        wrong: { 0: "Rounding down leaves 80 requests per second unserved (12 × 160 = 1,920).", 1: "You cannot run half a server; the answer must be a whole number.", 3: "16 works but is not the minimum." },
      }, source: `${G} 1.2 worked example` }),
    S("c08-exam", "exam", "Exam line: capacity",
      st(code("l1", "load ÷ capacity of one → round up", 500, 230)),
      [
        R("[[Capacity MCQ: capacity of one = 1 ÷ time per request; machines = load ÷ capacity; round up; check by multiplying back.]]"),
        R("Watch the units: convert milliseconds to seconds and per hour to per second before you divide. Most wrong options come from a missed conversion."),
      ], { source: `${G} 1.2` }),
  ]);

// ===== c09 · Little's law =====
C("c09", "Little's law: busy workers = rate × time",
  "Busy workers at once = arrival rate × time each request takes; demo Q20: 7,200/hr = 2/s, × 5 s = 10 workers.",
  [
    S("c09-why", "why", "The demo's capacity question",
      st(code("q", "7,200 requests per hour · 5 s each", 500, 150), label("q2", "one request at a time per worker", 500, 220), code("a", "how many workers?", 500, 340, { tone: "look" })),
      [
        R("Demo Q20: a payment service must handle 7,200 requests per hour. Each worker handles one request at a time and takes exactly 5 seconds per request."),
        R("How many workers are needed at minimum? The numbers come in different units, hours and seconds, and the answer is not obvious. Let us watch the workers fill up second by second.", [mark("a")]),
      ], { source: "Demo Q20" }),
    S("c09-build1", "build", "Watch the workers fill up",
      st(code("rate", "7,200 ÷ 3,600 = 2 arrive each second", 500, 70), label("busyl", "busy workers", 500, 160),
        stack("busy", 500, 230, 700), label("clock", "t = 0 s", 500, 320), label("cnt", "busy: 0", 500, 380),
        label("rule", "each stays busy 5 s", 500, 460, { tone: "reason" })),
      [
        R("First turn the rate into seconds: 7,200 ÷ 3,600 = 2 requests arrive every second. Each keeps one worker busy for 5 seconds."),
        R("Second 1: two requests arrive and two workers start.", [push("busy", "r1"), push("busy", "r2"), set("clock", "t = 1 s"), set("cnt", "busy: 2")]),
        R("Seconds 2 and 3: two more arrive each second. Nobody has finished yet.", [push("busy", "r3"), push("busy", "r4"), push("busy", "r5"), push("busy", "r6"), set("clock", "t = 3 s"), set("cnt", "busy: 6")]),
        R("Seconds 4 and 5: two more each second. Now 10 workers are busy at once.", [push("busy", "r7"), push("busy", "r8"), push("busy", "r9"), push("busy", "r10"), set("clock", "t = 5 s"), set("cnt", "busy: 10"), mark("cnt")]),
        R("From second 6, the first two finish just as two new ones arrive. ==The count stays at 10== for as long as the traffic lasts. So you need 10 workers.", [set("clock", "t = 6 s and later"), set("cnt", "busy: 10, every second")]),
      ], { source: "Demo Q20 (explanation)" }),
    S("c09-build2", "build", "The written method, three lines",
      st(code("l1", "rate = 7,200 ÷ 3,600 = 2 per second", 500, 100), code("l2", "one worker = 1 ÷ 5 = 0.2 per second", 500, 200, H),
        code("l3", "workers = 2 ÷ 0.2 = 10", 500, 300, H), code("l4", "check: 10 × 720 per hour = 7,200", 500, 420, { tone: "reason", hidden: true })),
      [
        R("In an exam, write it in three lines. Line 1: convert the load to per second, 2 requests per second."),
        R("Line 2: one worker's capacity is 1 ÷ 5 = 0.2 requests per second. Line 3: 2 ÷ 0.2 = 10 workers, the same 10 the picture showed.", [appear("l2", "l3")]),
        R("Then check: one worker does 3,600 ÷ 5 = 720 requests an hour, and 10 × 720 = 7,200. If each request took 30 seconds instead, you would need 2 × 30 = 60 workers.", [appear("l4")]),
      ], { source: `${G} 1.2 worked examples` }),
    S("c09-name", "name", "Name it: Little's law",
      st(code("law", "busy at once = arrival rate × time each", 500, 150), code("ex", "2 per second × 5 s = 10", 500, 260), label("sym", "L = λ × W", 500, 340, H)),
      [
        R("What you just watched is **Little's law**: the number of requests in the system at once equals the arrival rate times the time each one stays. Each busy request needs one worker."),
        R("Textbooks write it L = λ × W: L (requests inside), λ (lambda, arrivals per second), W (time each spends). You only need the words version and consistent units.", [appear("sym")], YR("rate × time = kitne busy.")),
      ], { source: `${PB} A.22; Demo Q20` }),
    S("c09-watch", "watchout", "Watch out: mixed units",
      st(code("w1", "7,200 × 5 = 36,000", 280, 160, { tone: "trap" }), code("w2", "7,200 ÷ 5 = 1,440", 720, 160, { tone: "trap" }),
        code("ok", "(7,200 ÷ 3,600) × 5 = 10", 500, 320, { tone: "reason", hidden: true }), code("v", "600 per hour, 2 min each → 20", 500, 450, H)),
      [
        R("Multiplying 7,200 by 5 mixes requests per hour with seconds. !!The units do not match!!, so 36,000 means nothing. Dividing by 5 is just as meaningless."),
        R("Put rate and time in the same unit first. Another guide example: orders take 2 minutes each, and 600 arrive per hour, which is 10 per minute. So 10 × 2 = 20 volunteers.", [appear("ok", "v")]),
      ], { source: `${G} 1.2` }),
    S("c09-check", "check", "Check: demo Q20",
      st(code("g", "7,200 per hour · 5 s each", 500, 250)),
      [R("Convert to per second, then multiply by the time each request takes.")],
      { check: {
        prompt: "A payment-processing service must handle 7,200 requests per hour. Assume each worker processes one request at a time, takes exactly 5 seconds per request, and operates continuously at full capacity. What is the minimum number of workers required to meet this average workload, ignoring overhead and traffic spikes?",
        options: ["5 workers", "8 workers", "10 workers", "12 workers"],
        answer: 2,
        why: "7,200 requests per hour ÷ 3,600 seconds = 2 requests per second. Little's law: busy workers = 2 per second × 5 s = 10. Check: one worker does 720 requests an hour, and 10 × 720 = 7,200.",
        wrong: { 0: "5 workers handle only 5 × 720 = 3,600 requests an hour, half the load.", 1: "8 workers handle 5,760 requests an hour, short by 1,440.", 3: "12 workers would work, but the question asks for the minimum." },
      }, source: "Demo Q20" }),
    S("c09-exam", "exam", "Exam line: Little's law",
      st(code("l1", "per second × seconds each = workers", 500, 230)),
      [
        R("[[Demo Q20 pattern: workers = arrival rate (per second) × time per request; 7,200/hr × 5 s → 2 × 5 = 10.]]"),
        R("Always convert to per second first, round up if the answer is a fraction, and write the check line. The real paper changes the numbers; the method stays."),
      ], { source: `${PB} A.22` }),
  ]);

// ===== c10 · QPS from DAU =====
C("c10", "QPS, peak and storage from users",
  "QPS = DAU × requests per user per day ÷ 86,400; peak ≈ 2–5 × average; storage per day = items per day × size of one.",
  [
    S("c10-why", "why", "Stories give users, not requests per second",
      st(code("s", "500M daily users · 100M photos a day", 500, 160), label("q", "requests per second?", 500, 260, { tone: "look", hidden: true })),
      [
        R("The diagram question never says \"3,000 requests per second\". It tells a story: Instagram has 500 million daily users and 100 million new photos a day, and feed views far outnumber uploads."),
        R("Your answer needs per-second numbers, because servers, caches and databases are sized per second. So you must turn ==users per day into requests per second==.", [appear("q")]),
      ], { source: "Demo Section 4 (Instagram)" }),
    S("c10-build", "build", "From daily users to requests per second",
      st(code("a", "500M × 10 feed opens = 5 billion a day", 500, 70),
        code("b", "5,000,000,000 ÷ 86,400 ≈ 58,000 per s", 500, 160, H),
        code("c", "peak ≈ 2.5 × average ≈ 150,000 per s", 500, 250, H),
        code("d", "uploads: 100M ÷ 86,400 ≈ 1,200 per s", 500, 360, H),
        code("e", "storage: 100M × 2 MB = 200 TB a day", 500, 450, H),
        code("f", "reads : writes ≈ 50 : 1", 500, 540, { tone: "look", hidden: true })),
      [
        R("Assume each user opens the feed 10 times a day: 5 billion feed reads a day."),
        R("A day has 86,400 seconds: 5 billion ÷ 86,400 ≈ 58,000 reads per second.", [appear("b")]),
        R("Evenings are busier. Assume a peak of 2 to 5 times the average and state it; with 2.5, about 150,000 per second.", [appear("c")]),
        R("Uploads: about 1,200 per second. At 2 MB (megabytes) a photo, that is 200 TB (terabytes) of new media a day.", [appear("d", "e")]),
        R("58,000 reads to 1,200 writes is about 50 to 1: read-heavy. Later blocks add a CDN (content delivery network).", [appear("f")]),
      ], { source: `${G} 1.2 (Instagram)` }),
    S("c10-name", "name", "Name it: DAU and QPS",
      st(code("f", "QPS = DAU × requests per user per day ÷ 86,400", 500, 200, H), label("r", "86,400 s a day ≈ 10⁵", 500, 270, H), code("p", "peak = average × 2 to 5", 500, 380, H)),
      [
        R("**DAU** (daily active users) counts the people who use the app on a day. **QPS** (queries per second) is requests per second. QPS = DAU × requests per user per day ÷ 86,400.", [appear("f", "r")]),
        R("For quick mental maths, 86,400 is about 100,000. Peak QPS is the average times 2 to 5; always write the factor you assumed.", [appear("p")], YR("din mein 86,400 second.")),
      ], { source: `${G} 1.2` }),
    S("c10-check", "check", "Check: a small app",
      st(code("g", "1M DAU · 20 requests per user per day", 500, 250)),
      [R("Multiply to get requests per day, then divide by the seconds in a day.")],
      { check: {
        prompt: "An app has 1 million DAU, and each user makes 20 requests a day. What is the average QPS, to the nearest ten?",
        options: ["23", "230", "2,300", "20,000"],
        answer: 1,
        why: "1,000,000 × 20 = 20 million requests a day. 20,000,000 ÷ 86,400 ≈ 231, so about 230 requests per second on average. A peak of 2 to 5 times that would be roughly 460 to 1,160.",
        wrong: { 0: "That is ten times too small; check the division by 86,400.", 2: "That is ten times too large; 20 million ÷ 86,400 is about 231.", 3: "That divides by 1,000 instead of by the 86,400 seconds in a day." },
      }, source: `${G} 1.2 formula; new question` }),
    S("c10-exam", "exam", "Exam line: numbers from the story",
      st(code("l1", "per day ÷ 86,400 · peak × 2–5 · items × size", 500, 230)),
      [
        R("[[Diagram question, requirements part: turn the story's daily numbers into per-second numbers, state the peak factor, and give storage per day.]]"),
        R("Write the arithmetic in one line each, as in the build: the marker looks for numbers with units and an assumption you named, not perfect precision."),
      ], { source: `${G} 1.2; p8 11.0` }),
  ]);

// ===== c11 · FR vs NFR =====
C("c11", "Functional vs non-functional requirements",
  "FR = what the system does (\"the user can …\"); NFR = how well, always with a number and unit (availability 99.99%, feed p99 < 200 ms).",
  [
    S("c11-why", "why", "Two lists the diagram question asks for",
      st(code("p1", "1. List 5 features; pick 2 for version 1.", 500, 170), code("p2", "2. List 4 qualities, each with a number.", 500, 270)),
      [
        R("The HLD diagram question starts with two parts. Part 1 asks for five features and the two you would build first. Part 2 asks for four qualities, each with a target number."),
        R("Students mix the two lists, or write qualities with no numbers. The AI (artificial intelligence) marker looks for terms, numbers and a reason for each choice, so ++both lists must be sharp++."),
      ], { source: "Demo Section 4, parts 1–2" }),
    S("c11-build", "build", "Sort the Instagram list",
      st(chip("a", "upload a photo", 160, 70), chip("b", "follow a user", 490, 70), chip("c", "view home feed", 820, 70),
        chip("d", "feed p99 < 200 ms", 185, 140), chip("e", "99.99% available", 530, 140), chip("f", "no photo lost", 840, 140),
        label("hf", "what it does", 250, 230, H), label("hn", "how well, with a number", 750, 230, H),
        slot("s1", "", 250, 300, { w: 300 }), slot("s2", "", 250, 390, { w: 300 }), slot("s3", "", 250, 480, { w: 300 }),
        slot("t1", "", 750, 300, { w: 340 }), slot("t2", "", 750, 390, { w: 340 }), slot("t3", "", 750, 480, { w: 340 })),
      [
        R("Here are six lines from an Instagram answer. Sort them into two columns: what the app does, and how well it must do it."),
        R("\"Upload a photo\", \"follow a user\" and \"view home feed\" are things a user can do. Each one starts naturally with \"The user can …\".", [appear("hf"), fly("a", "s1"), fly("b", "s2"), fly("c", "s3")]),
        R("\"Feed p99 under 200 ms\", \"99.99% available\" and \"no photo lost\" describe ==how well== the app works. Each has a measurable target.", [appear("hn"), fly("d", "t1"), fly("e", "t2"), fly("f", "t3")]),
      ], { source: `${G} 1.3` }),
    S("c11-name", "name", "Name it: FR and NFR",
      st(box("fr", "the user can …", 250, 220), box("nfr", "number + unit", 750, 220), label("frl", "features", 250, 290), label("nfrl", "qualities", 750, 290)),
      [
        R("A **functional requirement** (FR) says what the system does: a feature, written \"the user can …\". A **non-functional requirement** (NFR) says how well it does it: a quality with a measurable target, a number and a unit."),
        R("Typical NFRs: availability, latency, scale, durability (no data lost), consistency, security. Every one needs a number in an exam answer.", [], YR("FR = kya karta hai, NFR = kitna achha, number ke saath.")),
      ], { source: `${G} 1.3` }),
    S("c11-watch", "watchout", "Watch out: \"should be fast\" is not an NFR",
      st(code("bad", "The system should be fast.", 500, 150, { tone: "trap" }), code("good", "Home feed loads in < 200 ms at p99.", 500, 290, { tone: "reason", hidden: true }),
        code("bad2", "Highly available.", 500, 420, { tone: "trap", hidden: true }), code("good2", "99.99% (~52 min down a year)", 500, 500, { tone: "reason", hidden: true })),
      [
        R("\"The system should be fast\" cannot be tested, so !!it earns nothing as an NFR!!. Rewrite it with a number, a unit and a percentile: the home feed loads in under 200 ms at p99.", [appear("good")]),
        R("The same goes for \"highly available\". Write 99.99%, which allows about 52 minutes of downtime a year (0.01% of 525,600 minutes).", [appear("bad2", "good2")]),
      ], { source: `${G} 1.3 (trap box)` }),
    S("c11-check", "check", "Check: a real NFR",
      st(code("g", "booking app: which is an NFR?", 500, 250)),
      [R("An NFR is a quality with a measurable target.")],
      { check: {
        prompt: "For a movie-ticket booking app, which line is a correctly written non-functional requirement?",
        options: ["The user can choose a seat and pay", "Seat selection page loads in under 300 ms at p99", "The system should be fast and reliable", "The user can cancel a booking"],
        answer: 1,
        why: "It names a quality (latency), a percentile and a target number with a unit, so it can be tested. The two \"user can\" lines are functional requirements, and \"fast and reliable\" has no number, so it earns nothing as an NFR.",
        wrong: { 0: "That is a feature: a functional requirement.", 2: "No number or unit, so it cannot be measured.", 3: "Cancelling is a feature: a functional requirement." },
      }, source: `${G} 1.3; new question` }),
    S("c11-exam1", "exam", "Diagram question, part 1: the FRs",
      st(code("f1", "1. Sign up / log in", 300, 70), code("f2", "2. Upload photo or video + caption", 500, 150, H), code("f3", "3. Follow / unfollow users", 360, 230, H),
        code("f4", "4. View home feed of followed users", 500, 310, H), code("f5", "5. Like and comment", 300, 390, H),
        code("v1", "v1: upload + feed (with follow)", 500, 500, { tone: "exam", hidden: true })),
      [
        R("[[Part 1 model answer: five lines starting \"The user can\", then the two for a first version, with one line why.]]"),
        R("Take the verbs from the story: sign up, upload, follow, view the feed, like and comment.", [appear("f2", "f3", "f4", "f5")]),
        R("Version 1 = upload a post + view the home feed, with follow because the feed needs it. Why: without upload there is no content, and without the feed nobody sees it. Likes and comments can come later.", [appear("v1")]),
      ], { source: "Syllabus & Exam Guide 11.1 (Instagram model answer)" }),
    S("c11-exam2", "exam", "Diagram question, part 2: the NFRs",
      tb("nfr", { hidden: ["latency:target", "scale:target", "durability:target", "consistency:target"] }),
      [
        R("[[Part 2 model answer: four or five qualities, each with a target number and unit taken from the story's numbers.]]"),
        R("Availability 99.99% for feed reads. Latency: home feed p99 under 200 ms. Scale: 500M DAU, about 58,000 feed reads per second on average and 150,000 at peak.", [appear("latency:target", "scale:target")]),
        R("Durability: an uploaded photo is never lost. Consistency: a new post appears in followers' feeds within about 5 seconds. That is eventual consistency, which block 11 explains.", [appear("durability:target", "consistency:target")]),
      ], { source: "Syllabus & Exam Guide 11.1 (Instagram model answer)" }),
    S("c11-exam", "exam", "Exam line: FR vs NFR",
  st(code("l1", "FR: user can … · NFR: quality + number", 500, 230)),
  [
    R("[[MCQ or part 1–2: FR = feature (\"user can\"); NFR = quality with a number and unit; \"should be fast\" is not an NFR.]]"),
    R("In the diagram question, keep the two lists separate and numbered. Every NFR line should contain a digit; if it does not, rewrite it before moving on."),
  ], { source: `${G} 1.3` }),
  ]);

// ===== c12 · Trade-offs =====
C("c12", "Design trade-offs",
  "Every design choice has a cost: name what you gain and what you pay (cache → stale data, read copies → replication lag, strong consistency → lower availability).",
  [
    S("c12-why", "why", "Nothing is free",
      st(chip("g", "faster feed", 280, 220, { tone: "reason" }), chip("p", "older data sometimes", 720, 220, { tone: "trap", hidden: true }),
        label("q", "the marker wants both sides", 500, 360, H)),
      [
        R("Suppose you keep a fast copy of each feed in memory. Feeds load much faster. That sounds like a pure win."),
        R("But the copy can be older than the database, and it costs memory and update work. ++Every choice in system design buys something and pays for it++, and an answer that names only the gain looks naive.", [appear("p", "q")]),
      ], { source: `${G} 1.4` }),
    S("c12-build1", "build", "What you gain, what you pay (1)",
      tb("trade", { hidden: [cell("cache", "you pay"), cell("read copies", "you pay"), cell("split data", "you pay"), cell("strong consistency", "you pay")] }),
      [
        R("A fast in-memory copy (a cache, block 08) gives speed and less database load. You pay with stale data, the work of keeping it fresh, and memory.", [appear(cell("cache", "you pay"))]),
        R("Extra read copies of the database (replicas, block 10) give more read capacity. You pay with lag: a copy can be a moment behind. Splitting data across machines (sharding) scales writes but makes joins across the pieces hard.", [appear(cell("read copies", "you pay"), cell("split data", "you pay"))]),
        R("Strong consistency, everyone always seeing the latest data (block 11), gives correctness. You pay with slower responses and less availability when the network breaks.", [appear(cell("strong consistency", "you pay"))]),
      ], { source: `${G} 1.4` }),
    S("c12-build2", "build", "What you gain, what you pay (2)",
      tb("trade2", { hidden: [cell("queue", "you pay"), cell("index", "you pay"), cell("push to feeds", "you pay"), cell("many services", "you pay")] }),
      [
        R("A queue between services (block 12) absorbs traffic spikes. You pay with delay and possible duplicate messages. A database index (block 10) makes reads fast but every write slower.", [appear(cell("queue", "you pay"), cell("index", "you pay"))]),
        R("Pushing each new post into every follower's feed makes feed reads fast, but a celebrity post means millions of writes. Splitting an app into many services scales each part, but adds network failures.", [appear(cell("push to feeds", "you pay"), cell("many services", "you pay"))]),
      ], { source: `${G} 1.4` }),
    S("c12-name", "name", "Name it: trade-off",
      st(code("f", "choice → gain, because … → cost", 500, 220), label("u", "the shape of every HLD answer", 500, 290)),
      [
        R("A choice that improves one quality at the cost of another is a **trade-off**. System design has no perfect answers, only trade-offs that fit the requirements."),
        R("So write every design decision as: the choice, what it gains because of the requirements, and what it costs. The requirements from the previous concept decide which costs you can accept.", [], YR("har choice ki keemat likho.")),
      ], { source: `${G} 1.4` }),
    S("c12-check", "check", "Check: the cost of read copies",
      st(code("g", "add read copies of the database", 500, 250)),
      [R("Think about the moment between a write and the copy receiving it.")],
      { check: {
        prompt: "A team adds read copies (replicas) of its database to handle more read traffic. Which cost are they accepting?",
        options: ["Reads become impossible during writes", "A read from a copy may briefly return old data (replication lag)", "The database can no longer accept writes", "Every query must now join across machines"],
        answer: 1,
        why: "Writes go to the main database and reach the copies a moment later. During that gap a read from a copy can return the old value: replication lag, or stale reads. That is the price of the extra read capacity.",
        wrong: { 0: "Copies keep serving reads during writes; that is their point.", 2: "Writes still go to the main database.", 3: "Cross-machine joins are the cost of splitting data (sharding), not of read copies." },
      }, source: `${G} 1.4` }),
    S("c12-exam", "exam", "Exam line: trade-offs",
      st(code("l1", "gain + cost for every choice", 500, 230)),
      [
        R("[[Written and diagram answers: after every choice write what it gains and what it costs; the AI marker looks for a reason behind every choice.]]"),
        R("Later blocks teach each of these choices in depth. In each, finish the same sentence: \"we gain … because …, and we pay …\"."),
      ], { source: `${G} 1.4` }),
  ]);

// ===== c13 · Recap and exam card =====
C("c13", "Recap and exam card",
  "HLD 1 gives 1–2 MCQs (request path, status codes, latency vs throughput, Little's law) and parts 1–2 of the diagram question (FRs and NFRs with numbers).",
  [
    S("c13-recap1", "recap", "Recap: how a request travels",
      st(code("r1", "DNS: name → IP (cached for the TTL)", 500, 110), code("r2", "TCP connect (+ TLS for HTTPS)", 500, 210),
        code("r3", "HTTP request: GET /books/815", 500, 310), code("r4", "response: 200 · 4xx client · 5xx server", 500, 410)),
      [
        R("The client sends, the server answers, and the API is their contract. DNS turns the name into an IP address, and resolvers cache it until the TTL expires."),
        R("Then the browser connects with TCP, adds TLS for HTTPS, sends a REST-style HTTP request, and reads the status code: 2xx worked, 4xx the client erred, 5xx the server failed.", [trace("r1", "r2", "r3", "r4")]),
      ], { source: G }),
    S("c13-recap2", "recap", "Recap: speed, capacity, requirements",
      st(code("a", "latency = time · throughput = count/time", 500, 90), code("b", "p99, not averages", 500, 180),
        code("c", "workers = rate/s × time each (round up)", 500, 270), code("d", "QPS = DAU × per user ÷ 86,400", 500, 360),
        code("e", "FR = user can · NFR = number + unit", 500, 450), code("f", "every choice: gain + cost", 500, 540)),
      [
        R("Latency is the time for one request; throughput is how many finish per second; report latency as p99. Workers needed = arrival rate per second × time per request, rounded up: 2 × 5 = 10."),
        R("QPS comes from DAU ÷ 86,400 with a stated peak factor. FRs say what the system does; NFRs say how well, with numbers. Every choice has a trade-off.", [trace("a", "b", "c", "d", "e", "f")]),
      ], { source: G }),
    S("c13-exam", "exam", "Exam card: HLD 1",
      st(text("e1", "MCQ patterns A.21 (request path) and A.22 (capacity)", 500, 140),
        text("e2", "Diagram parts 1–2: 5 FRs + v1, 4 NFRs with numbers", 500, 240),
        text("e3", "PDFs: on the finish screen", 500, 380, { tone: "exam" })),
      [
        R("[[Expect one or two MCQs, one usually a capacity calculation like demo Q20, plus the FR and NFR parts of the diagram question.]]"),
        R("The Practice Bank PDF (Portable Document Format) has patterns A.21 and A.22 with solved real questions. It and the Syllabus & Exam Guide, which has the Instagram model answer, are linked on the finish screen."),
      ], { source: `${PB} A.21–A.22` }),
  ]);

// ---------- glossary ----------
const glossary = {
  "client": "The side that sends a request in a conversation (an app, a browser, or a server calling another service).",
  "server": "The side that receives a request and sends back a response.",
  "API": "Application programming interface: the documented contract (endpoints, parameters, response format) for how software talks to software.",
  "DNS": "Domain Name System: the internet's phone book; it turns a domain name such as chaichain.in into an IP address.",
  "IP address": "Internet Protocol address: the number that identifies a network destination, such as 192.0.2.25.",
  "TTL": "Time to live: how long a resolver may keep a cached DNS answer before asking again.",
  "TCP": "Transmission Control Protocol: a reliable two-way connection to one IP address, opened before HTTP is sent.",
  "HTTP": "HyperText Transfer Protocol: the request/response format of the web (method, path, headers, status code, body).",
  "HTTPS": "HTTP inside TLS (Transport Layer Security): encrypted, protected from tampering, and the server's identity is proved by its certificate.",
  "resource": "A thing a service manages, such as a book or a task, named by a URL.",
  "REST": "Representational State Transfer: URLs name resources (nouns), HTTP methods are the verbs (GET, POST, PUT, PATCH, DELETE).",
  "status code": "The three-digit number at the start of every HTTP response: 2xx success, 3xx elsewhere, 4xx client error, 5xx server error.",
  "latency": "The time one request takes to get its response (ms, s).",
  "throughput": "How many requests the system completes per unit of time (requests per second).",
  "percentile": "The value below which that share of measurements falls: p50 is the median, p99 means 99% of requests are faster.",
  "capacity": "How much load one worker or server can handle per second: 1 ÷ time per request.",
  "Little's law": "Requests in the system at once = arrival rate × time each stays (L = λ × W); for workers: rate per second × seconds per request.",
  "DAU": "Daily active users: the number of people who use the app on a given day.",
  "QPS": "Queries (requests) per second: DAU × requests per user per day ÷ 86,400.",
  "functional requirement": "FR: what the system does, a feature written as \"the user can …\".",
  "non-functional requirement": "NFR: how well the system works, a quality with a measurable target (number and unit).",
  "trade-off": "A choice that improves one quality at the cost of another; name both the gain and the cost.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "HLD 1 · Fundamentals", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
