// Generates walk.json for System Design block 13, HLD 9 · Architecture and communication
// (walkthrough v2, research/walkthrough-v2/spec.md §7 and research/system-design/walk-brief.md).
// Edit this file, then run:  node lessons/sd-13-architecture/build_walk.mjs
// and check with:            node lessons/sd-13-architecture/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text");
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
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });

const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };

T("styles", ["Monolith", "Modular monolith", "Microservices"], [
  ["shape", "1 app,\n1 database", "1 app, walled\nmodules", "services,\nown data"],
  ["deploy", "all at once", "all at once", "each alone"],
  ["a crash", "takes all\ndown", "can take\nall down", "stays in\none service"],
  ["main cost", "scale all\nor none", "still one\ndeploy", "network,\ndata, ops"],
  ["choose when", "startup,\nsmall team", "growing\nproduct", "large org,\nuneven load"],
]);
T("rt", ["direction", "connection", "good for", "cost"], [
  ["Short polling", "client asks", "new ask\nevery N s", "inbox,\nevery 60 s", "many empty\nreplies, delay"],
  ["Long polling", "client asks", "held until\nnews", "WebSockets\nblocked", "held, then\nreconnect"],
  ["WebSocket", "both ways", "one, stays\nopen", "chat,\ngames", "stateful,\nharder to scale"],
  ["SSE", "server →\nclient", "one, stays\nopen", "live scores,\ntickers", "one-way,\ntext only"],
]);

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Guide p7 HLD 9";

// ===== c01 · Monolith =====
C("c01", "The monolith",
  "A monolith is one codebase, one deploy, one database: simple and fast, but one bug can take everything down and you scale all of it or nothing.",
  [
    S("c01-why", "why", "One program, one bug, everything down",
      st(chip("web", "web", 360, 70), chip("phone", "phone", 640, 70),
        box("app", "Orders + Payments + Users", 500, 210),
        label("app-l", "one program", 820, 210),
        box("db", "Database", 500, 420)),
      [
        R("Picture the first version of a food delivery app. Orders, payments and user accounts all live in ==one program==. One team writes it, and one command puts it on the server.", [arrow("web", "app"), arrow("phone", "app"), arrow("app", "db")]),
        R("It is simple and quick to build. But on festival night a bug in the payment code crashes that one program. ++Now nobody can even browse restaurants++, although browsing had nothing to do with the bug.", [tone("trap", "app"), set("app-l", "one bug: all down"), tone("trap", "app-l")]),
      ], { source: `${G} §9.1` }),
    S("c01-picture", "picture", "Picture it: one big shop",
      st(box("shop", "One big shop", 500, 140),
        chip("g", "groceries", 260, 300), chip("m", "medicine", 500, 300), chip("p", "phones", 740, 300),
        box("bill", "one billing counter", 500, 460)),
      [
        R("Think of one big shop that sells groceries, medicine and phones under one roof, with ==one billing counter==. One owner, one set of keys, one light switch. It is easy to run.", [arrow("shop", "m"), arrow("m", "bill")]),
        R("But if the billing counter's power fails, every section stops selling, even the groceries that had nothing to do with the fault. ++Everything shares one fate.++", [tone("trap", "bill", "g", "m", "p")]),
      ]),
    S("c01-build", "build", "Build it: one codebase, one deploy, one database",
      st(chip("o", "Orders", 260, 170), chip("pay", "Payments", 500, 170), chip("u", "Users", 740, 170),
        box("run", "one running program", 500, 300, { w: 600 }),
        box("db", "one database", 500, 450)),
      [
        R("Inside, the code has parts: orders, payments, users. But they ==run as one program==, so orders calls payments with a plain, very fast function call.", [arrow("o", "run"), arrow("pay", "run"), arrow("u", "run")]),
        R("All parts share one database. Placing an order and taking the payment can sit in one transaction: both happen, or neither does. Easy.", [arrow("run", "db")]),
        R("Now a bug in payments eats all the memory. The program crashes, taking orders and users with it. ++To fix one line, you redeploy everything.++", [tone("trap", "pay"), tone("trap", "run"), set("run", "crashed: every feature down")],
          YR("ek program, ek deploy, ek database: ek bug, sab band.")),
      ], { source: `${G} §9.1` }),
    S("c01-name", "name", "Name it: monolith",
      st(code("def", "1 codebase + 1 deploy + 1 database", 500, 120),
        text("pro", "Pros: simple, fast in-process calls, easy transactions", 500, 260, { tone: "reason", hidden: true }),
        text("con", "Cons: scale all or nothing, one bug crashes all", 500, 340, { tone: "trap", hidden: true }),
        text("big", "Big team: everyone's changes collide in one deploy", 500, 420, { tone: "trap", hidden: true })),
      [
        R("This style is a **monolith**: one codebase, built and deployed as one unit, usually with one database."),
        R("Its pros: ++simple to build, test and deploy++, fast calls inside one memory, and easy transactions.", [appear("pro")]),
        R("Its cons: you must scale all of it or none of it, one bug can crash everything, and in a big team everyone's changes collide in a single deploy.", [appear("con", "big")]),
      ], { source: `${G} §9.1 table` }),
    S("c01-exam", "exam", "Exam line: the monolith",
      st(code("e1", "one deployable", 330, 200), code("e2", "one bug, all down", 670, 200), code("e3", "fits: startup, small team", 500, 350)),
      [
        R("[[An MCQ that says 'one deployable app, one bad bug can take everything down' is describing a monolith.]]"),
        R("In a written comparison the monolith is the starting point. Say what it is good for: a startup or a small team with an early product, where simple beats scalable."),
      ], { source: "Practice Bank A.34" }),
  ]);

// ===== c02 · Microservices and database per service =====
C("c02", "Microservices and database per service",
  "Microservices are small services deployed and scaled on their own, each owning its data; other services reach that data only through its API (Placement Q3).",
  [
    S("c02-why", "why", "Why split the program?",
      st(box("app", "the whole food app", 500, 130, { tone: "trap" }),
        label("l1", "payments ships daily: redeploy all", 500, 260, H),
        label("l2", "search is busy: copy all", 500, 330, H),
        label("l3", "one team's bug breaks every team", 500, 400, H)),
      [
        R("The app grows. The payments team wants to release every day, but each release means ==redeploying the whole program==.", [appear("l1")]),
        R("Search gets far more traffic than everything else, yet the only way to add capacity is to copy the whole program.", [appear("l2")]),
        R("Fifty developers now share one codebase, and ++one team's mistake keeps breaking everyone else's work++. Time to cut it into pieces.", [appear("l3")]),
      ], { source: `${G} §9.1` }),
    S("c02-picture", "picture", "Picture it: a food court",
      st(box("d", "Dosa stall", 200, 200), box("pz", "Pizza stall", 500, 200), box("j", "Juice stall", 800, 200),
        label("dk", "own kitchen", 200, 290), label("pk", "own kitchen", 500, 290), label("jk", "own kitchen", 800, 290),
        label("x", "oven broken", 500, 380, { tone: "trap", hidden: true })),
      [
        R("A food court has separate stalls: dosa, pizza, juice. Each has ==its own kitchen==, its own store room and its own staff."),
        R("If the pizza oven breaks, you can still buy a dosa. And no stall walks into another stall's store room to take things; ++it asks at the counter++.", [tone("trap", "pz"), appear("x")]),
      ]),
    S("c02-build1", "build", "Build it: cut along business lines",
      st(box("o", "Orders", 200, 220, H), box("p", "Payments", 500, 220, H), box("u", "Users", 800, 220, H),
        box("od", "orders data", 200, 420, H), box("pd", "payments data", 500, 420, H), box("ud", "users data", 800, 420, H)),
      [
        R("Cut the program along business lines. Orders, payments and users each become ==a small separate program==, running on its own servers.", [appear("o", "p", "u")]),
        R("Each one gets its own database. Only the orders program touches the orders data; only payments touches the payments data.", [appear("od", "pd", "ud"), arrow("o", "od"), arrow("p", "pd"), arrow("u", "ud")]),
        R("Each one is deployed on its own: payments can ship ten times a day without touching orders. If users is busy, ++add copies of users only++.", [mark("p", "u")]),
      ], { source: `${G} §9.1` }),
    S("c02-build2", "build", "Build it: ask, never peek",
      st(box("o", "Orders", 180, 150), box("u", "Users", 560, 150), box("ud", "users data", 560, 420),
        label("bad", "shortcut: reads its tables", 220, 300, { tone: "trap", hidden: true }),
        label("good", "GET /users/42/address", 860, 300, { tone: "reason", hidden: true })),
      [
        R("Orders needs a customer's address. The tempting shortcut: open the users database and read its tables directly. ++Now any change to the users table silently breaks orders.++", [arrow("o", "ud"), appear("bad")]),
        R("The rule: orders ==asks the users program== through its API (Application Programming Interface), for example GET /users/42/address. Users stays the only owner of its data and can change its tables freely.", [arrow("o", "u"), arrow("u", "ud"), appear("good")]),
      ], { source: `${G} §9.1 (database per service)` }),
    S("c02-name", "name", "Name it: microservice, database per service",
      st(box("o", "Orders", 200, 200), box("p", "Payments", 500, 200), box("u", "Users", 800, 200),
        code("rule", "own data · others ask via API", 500, 360, H),
        text("pros", "independent deploys and scaling · team autonomy · tech freedom", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Each small, independently deployed program that owns one business job is a **microservice**. Microservices talk to each other over the network."),
        R("Each service owning its own data, with others reaching it only through its API or its events, is called **database per service**.", [appear("rule")]),
        R("The wins: independent deploys and scaling, teams that work on their own, ++a crash that stays in one service++, and freedom to pick different tech per service.", [appear("pros")], YR("microservice = apni dukaan, apna data; doosre sirf API se poochte hain.")),
      ], { source: "Practice Bank A.34" }),
    S("c02-watch", "watchout", "Watch out: one shared database is not 'per service'",
      st(code("bad", "all services share one big database", 500, 180, { tone: "trap" }),
        code("good", "each service owns its own data", 500, 340, { tone: "reason", hidden: true }),
        label("why", "others go through its API or events", 500, 440, H)),
      [
        R("A distractor you will see: 'all services share one large database to keep queries simple'. That sounds tidy, but !!a shared database ties every service together again!!. One schema change breaks many teams."),
        R("Database per service means ==each service owns its own data==. Others go through its API or listen to its events. Each service may even pick a different kind of database.", [appear("good", "why")]),
      ], { source: "Portal: Contest Placement Q3" }),
    S("c02-check", "check", "Check: database per service",
      st(box("o", "Orders", 200, 250), box("p", "Payments", 500, 250), box("u", "Users", 800, 250)),
      [R("This is a real portal question. Think of who may touch the users data.")],
      { check: {
        prompt: "In microservices, database per service means…",
        options: ["All services share one large database to keep queries simple", "Each service is deployed to every region", "Every service uses the same schema", "Each service owns its own data"],
        answer: 3,
        why: "Each service is the only owner of its data. Other services reach that data through the owning service's API or its events, never by reading its tables. This keeps services independent: one service can change its tables without breaking the others.",
        wrong: {
          0: "One shared database is the opposite: every service would depend on the same tables, so a change for one breaks others.",
          1: "Deploying to every region is about geography and latency, not about who owns the data.",
          2: "A shared schema again couples the services. Per service, each one chooses its own schema.",
        },
      }, source: "Portal: Contest Placement Q3" }),
    S("c02-exam", "exam", "Exam line: microservices",
      st(code("e1", "database per service = own data", 500, 200), code("e2", "others: API or events", 500, 320)),
      [
        R("[[Placement Q3: 'database per service' means each service owns its own data.]] Other services ask through its API or listen to its events; they never read its tables."),
        R("In a written answer list the wins (independent deploys and scaling, team autonomy, a failure stays local) and always pair them with the costs you will meet next."),
      ], { source: "Portal: Contest Placement Q3; Practice Bank A.34" }),
  ]);

// ===== c03 · Modular monolith and choosing =====
C("c03", "Modular monolith and choosing a style",
  "Start with a modular monolith; move to microservices for a large organisation, very uneven load, or independent releases. Microservices cost network latency, distributed transactions and heavy operations work.",
  [
    S("c03-why", "why", "Splitting is not free",
      st(code("c1", "function call → network call", 500, 130),
        code("c2", "one transaction → two databases", 500, 250, H),
        code("c3", "1 program to watch → 30 programs", 500, 370, H)),
      [
        R("Splitting has a price. A function call that took a millionth of a second becomes ==a network call== that can be slow, or fail halfway."),
        R("An order and its payment now live in two databases. ++'Both happen or neither' is now hard++, because no single database controls both.", [appear("c2")]),
        R("And instead of one program, you must monitor, trace and deploy thirty. For a small team that is a lot of extra work.", [appear("c3")]),
      ], { source: `${G} §9.1 (cons of microservices)` }),
    S("c03-build", "build", "Build it: walls inside one program",
      st(box("run", "one deploy", 500, 120, { w: 700 }),
        box("o", "orders", 230, 300), box("p", "payments", 500, 300), box("u", "users", 770, 300),
        label("if", "public interface only", 365, 400, H),
        label("weak", "one process: can still crash all", 500, 520, { tone: "trap", hidden: true })),
      [
        R("There is a middle path. Keep ==one program and one deploy==, but build strict walls inside it. Orders may call payments only through payments' public interface, never its internal code or tables.", [arrow("run", "o"), arrow("run", "p"), arrow("run", "u"), arrow("o", "p"), appear("if")]),
        R("You keep the simple parts: one deploy and fast in-memory calls. You gain clean boundaries, so ++later you can lift one module out++ into its own service with little pain.", [mark("p")]),
        R("The weakness stays: it is still one deploy, and one process can still crash everything.", [appear("weak")]),
      ], { source: `${G} §9.1` }),
    S("c03-name", "name", "Name it: modular monolith, distributed transaction",
      st(box("mm", "one deploy, walled modules", 500, 160),
        code("dt", "order ✓ + payment ✗ = ?", 500, 360, H)),
      [
        R("One deployable with strict internal modules and clear interfaces is a **modular monolith**. The guide calls it the usual best first step for a growing product and a medium team."),
        R("A single 'all or nothing' change that has to span several services and their separate databases is a **distributed transaction**. It is one of the hardest costs of microservices, along with network latency and heavy operations work.", [appear("dt")], YR("pehle modular monolith; zaroorat ho tabhi microservices.")),
      ], { source: `${G} §9.1; Takeaway` }),
    S("c03-watch", "watchout", "Watch out: microservices are not the default",
      st(code("bad", "3-person startup → 30 services", 500, 180, { tone: "trap" }),
        code("good", "start modular, split when needed", 500, 340, { tone: "reason", hidden: true })),
      [
        R("A common wrong instinct: 'microservices are modern, so always use them'. !!A three-person startup with thirty services!! pays every cost and gets few of the wins."),
        R("The guide's advice: ==start with a modular monolith==. Split out services when the organisation is large, when parts have very different load, or when teams need independent releases.", [appear("good")]),
      ], { source: `${G} §9.1 (choose when); Takeaway` }),
    S("c03-check", "check", "Check: which style fits?",
      st(code("s", "40 teams · search ≫ checkout · own releases", 500, 250)),
      [R("Read the story and match it to the 'choose when' row.")],
      { check: {
        prompt: "A large company has 40 teams. Its search feature gets far more traffic than checkout, and each team wants to release on its own schedule. Which architecture fits best?",
        options: ["A monolith", "A modular monolith", "Microservices", "One much bigger server running the same monolith"],
        answer: 2,
        why: "All three 'choose when' signals for microservices are here: a large organisation, parts with very different load (search much busier than checkout), and teams that need independent releases. Microservices let search scale on its own and let each team deploy without waiting for others.",
        wrong: {
          0: "A monolith fits a startup or small team. Here 40 teams would collide in one deploy, and search could not scale on its own.",
          1: "A modular monolith is the right first step for a growing product, but it is still one deploy, so 40 teams cannot release independently.",
          3: "A bigger server only adds capacity to the whole program. It does not give independent releases or separate scaling for search.",
        },
      }, source: "new (pattern of Practice Bank A.34)" }),
    S("c03-exam1", "exam", "Exam table: three styles side by side",
      tb("styles"),
      [
        R("[[Learn this table row by row: shape, deploy, what a crash does, the main cost, and when to choose each.]]", [mark("shape:Monolith", "shape:Modular monolith", "shape:Microservices")]),
        R("The middle column is the guide's favourite answer for 'what would you start with?'. The last row is how a story question tells you which one it wants.", [mark("choose when:Modular monolith")]),
      ], { source: `${G} §9.1 table` }),
    S("c03-exam2", "exam", "Written answer: monolith vs microservices",
      st(text("d", "1. Monolith = one codebase, one deploy", 500, 60, { tone: "exam" }),
        text("d2", "Microservices = small services, each owning its data", 500, 120, { tone: "exam" }),
        text("h", "2. How: in-process calls vs network calls through APIs", 500, 200, { tone: "exam", hidden: true }),
        text("x", "3. Example: food app; payments down, browsing still works (microservices)", 500, 290, { tone: "exam", hidden: true }),
        text("t", "4. Trade-off: services cost latency, distributed transactions, ops", 500, 390, { tone: "exam", hidden: true }),
        text("m", "Middle step: modular monolith", 500, 490, { tone: "reason", hidden: true })),
      [
        R("[[Written variant: 'Monolith vs microservices?' Use the 4-step shape.]] Step 1, the definitions: one codebase deployed as one unit, versus small independently deployed services that each own their data."),
        R("Step 2, how they work: in-process calls and easy transactions, versus network calls through APIs.", [appear("h")]),
        R("Step 3, an example. Step 4, the trade-off: microservices give independent scaling, team autonomy and contained failures, at the cost of latency, distributed transactions and operations work. End with the modular monolith as the middle step.", [appear("x", "t", "m")]),
      ], { source: "Practice Bank Part B, variant 'Monolith vs microservices?'" }),
  ]);

// ===== c04 · API gateway =====
C("c04", "The API gateway",
  "The API gateway is the single entry point: authentication, rate limiting and routing done once, plus TLS termination, aggregation, caching, logging; no business logic; replicate it.",
  [
    S("c04-why", "why", "Many services, many doors",
      st(chip("ph", "phone", 110, 300),
        box("ps", "Posts service", 600, 160), box("us", "Users service", 600, 300), box("pay", "Payments service", 600, 440),
        label("l1", "own login check", 870, 160, H), label("l2", "own login check", 870, 300, H), label("l3", "forgot it!", 870, 440, { tone: "trap", hidden: true })),
      [
        R("With microservices, a phone app would need to know ==the address of every service==. Move one service and every app version breaks.", [arrow("ph", "ps"), arrow("ph", "us"), arrow("ph", "pay")]),
        R("Worse, each service must check the login token, count requests per user and decrypt traffic on its own. The same code is written three times, ++and one team forgets++.", [appear("l1", "l2", "l3")]),
      ], { source: `${G} §9.2` }),
    S("c04-picture", "picture", "Picture it: the reception desk",
      st(box("desk", "Reception desk", 500, 130),
        chip("f1", "floor 1", 250, 330), chip("f2", "floor 2", 500, 330), chip("f3", "floor 3", 750, 330),
        label("badge", "show your pass once, get a badge", 500, 470, H)),
      [
        R("An office building has one reception desk. Every visitor shows a pass ==once, at the desk==, gets a badge and is sent to the right floor.", [appear("badge"), arrow("desk", "f2")]),
        R("The departments upstairs never check passes themselves. And the desk does no department's real work: ++it checks, counts and directs++, nothing more.", [mark("desk")]),
      ], { source: `${G} §9.2 (analogy)` }),
    S("c04-build1", "build", "Build it: one front door does the checks",
      st(chip("ph", "phone", 110, 300),
        box("door", "front door", 400, 300),
        box("ps", "Posts service", 800, 160), box("us", "Users service", 800, 300), box("pay", "Payments service", 800, 440),
        text("k1", "1. login token valid?", 400, 390, H), text("k2", "2. under the limit?", 400, 430, H), text("k3", "3. which service?", 400, 470, H)),
      [
        R("Put one front door in front of all services. The phone sends every request, such as GET /posts, ==to this one address==.", [arrow("ph", "door", "GET /posts")]),
        R("Check 1: is the signed login token valid? If not, stop here. ++The services behind never repeat this check.++", [appear("k1"), mark("k1")]),
        R("Check 2: has this user sent too many requests this minute? If so, reject now with status 429 'Too Many Requests', before any service does work.", [appear("k2")]),
        R("Check 3: the path /posts belongs to the posts service, so forward the request there. Three checks, done once, in one place.", [appear("k3"), arrow("door", "ps")]),
      ], { source: `${G} §9.2` }),
    S("c04-build2", "build", "Build it: more jobs at the front door",
      st(box("door", "front door", 500, 300),
        chip("j1", "decrypt once", 220, 130, H), chip("j2", "1 call → 3", 780, 130, H),
        chip("j3", "cache", 200, 300, H), chip("j4", "logs", 800, 300, H), chip("j5", "/v1 /v2", 500, 470, H),
        label("no", "no business logic · run several copies", 500, 560, { tone: "trap", hidden: true })),
      [
        R("The door can also decrypt the secure connection once, for all services. For a phone screen it can ==turn one call into three== service calls and return one combined answer.", [appear("j1", "j2")]),
        R("It can cache common answers, log requests, collect metrics, and keep old app versions working with paths like /v1 and /v2.", [appear("j3", "j4", "j5")]),
        R("Two rules. It must not hold business logic, such as how to price an order. And since everything passes through it, ++if its only copy dies, nothing gets in++: run several copies.", [appear("no")]),
      ], { source: `${G} §9.2` }),
    S("c04-name", "name", "Name it: API gateway, authentication, rate limiting, routing",
      st(box("gw", "API gateway", 400, 300, H),
        text("k1", "authentication", 400, 400, H), text("k2", "rate limiting → 429", 400, 440, H), text("k3", "routing", 400, 480, H),
        label("entry", "single entry point for all clients", 400, 180, { tone: "look" })),
      [
        R("The front door is an **API gateway**: a single entry point in front of the services, for every kind of client.", [appear("gw")]),
        R("Checking who the caller is, here by validating the signed token once, is **authentication**. Capping requests per client and rejecting the rest with 429 is **rate limiting** (block 14 goes deeper).", [appear("k1", "k2")]),
        R("Sending each request to the right service by its path is **routing**. Gateway = auth + rate limit + routing, done once.", [appear("k3")], YR("gateway = reception desk: pehchaan, ginti, rasta. Business logic nahi.")),
      ], { source: `${G} §9.2; Portal: Milestone Q17, Q19` }),
    S("c04-name2", "name", "Name it: TLS termination, aggregation, single point of failure",
      st(box("gw", "API gateway", 500, 300),
        chip("j1", "TLS termination", 220, 130, H), chip("j2", "aggregation", 780, 130, H),
        label("spof", "only one copy = SPOF", 500, 460, { tone: "trap", hidden: true })),
      [
        R("Decrypting the encrypted connection once at the gateway is **TLS termination** (TLS = Transport Layer Security, the lock behind https).", [appear("j1")]),
        R("Calling several services and returning one combined answer is **aggregation**. A phone screen that needs posts, profile and likes gets them in one round trip.", [appear("j2")]),
        R("A part whose failure stops the whole system is a **single point of failure** (SPOF). A gateway with one copy is a SPOF and a bottleneck, so it is always replicated.", [appear("spof")]),
      ], { source: `${G} §9.2` }),
    S("c04-watch", "watchout", "Watch out: an entry point is not an index or a queue",
      st(code("ok", "API Gateway: one entry point", 500, 120, { tone: "reason" }),
        code("t1", "Database Index", 270, 260, { tone: "trap", hidden: true }), code("t2", "Message Queue", 730, 260, { tone: "trap", hidden: true }),
        code("t3", "replaces databases", 270, 400, { tone: "trap", hidden: true }), code("t4", "stores data centrally", 730, 400, { tone: "trap", hidden: true })),
      [
        R("Portal questions ask for 'the entry point for multiple backend services' and offer near misses. !!A database index!! speeds up lookups inside one database. A message queue carries work between services; clients do not enter through it.", [appear("t1", "t2")]),
        R("And the gateway's advantage is ==one entry point for clients==. It does not replace databases, store data centrally, or remove service-to-service calls.", [appear("t3", "t4")]),
      ], { source: "Portal: Milestone Q17, Q19" }),
    S("c04-watch2", "watchout", "Watch out: 502 Bad Gateway",
      st(chip("cl", "client", 130, 300), box("gw", "API gateway", 450, 300), box("up", "Posts service", 820, 300, { tone: "trap" }),
        code("c", "502 Bad Gateway", 450, 460, { tone: "look", hidden: true }),
        label("n", "400 = client's fault · 201, 204 = success", 450, 540, { tone: "trap", hidden: true })),
      [
        R("The gateway forwards a request upstream, to the service behind it, and gets back ==an invalid response==. Which HTTP (HyperText Transfer Protocol) status should the client see?", [arrow("cl", "gw"), arrow("gw", "up")]),
        R("502 Bad Gateway: the gateway itself is fine, the server behind it failed. Near misses: !!400 Bad Request!! blames the client's request; 201 Created and 204 No Content are successes.", [appear("c", "n")]),
      ], { source: "Portal: Post-class Quiz HLD Introduction Q7" }),
    S("c04-check", "check", "Check: one place to authenticate",
      st(box("gw", "API Gateway", 500, 160), box("a", "service A", 250, 400), box("b", "service B", 750, 400)),
      [R("A real portal question. Where should the shared login check live?")],
      { check: {
        prompt: "A company wants every incoming API request to be authenticated before reaching its backend services. The same validation logic should not need to be independently implemented in every service. Which approach best fits this requirement?",
        options: ["Configure centralized authentication at the API Gateway.", "Use Round Robin across all application instances.", "Increase the database connection pool size.", "Assign each user a permanent backend server."],
        answer: 0,
        why: "Every request already passes through the API gateway, so checking the token there authenticates each request once, before it reaches any service, and no service has to repeat the logic. This is the gateway's 'auth + rate limit + routing, done once' job.",
        wrong: {
          1: "Round robin only spreads requests across servers; it checks nothing about who is calling.",
          2: "A bigger connection pool lets the database take more connections; it does not authenticate anyone.",
          3: "Pinning a user to one server is sticky sessions, a load-balancing choice, not a shared login check.",
        },
      }, source: "Portal: Traffic Distribution, Load Balancers, API Gateways Revision Q4" }),
    S("c04-exam", "exam", "Written answer: responsibilities of an API gateway",
      st(text("d", "1. Definition: single entry point in front of backend services", 500, 90, { tone: "exam" }),
        text("h", "2. Jobs: routing, authentication, rate limiting (429), TLS termination", 500, 190, { tone: "exam", hidden: true }),
        text("h2", "aggregation, caching, logging and metrics, API versioning", 500, 260, { tone: "exam", hidden: true }),
        text("x", "3. Example: GET /posts → token checked → Posts service", 500, 360, { tone: "exam", hidden: true }),
        text("t", "4. Trade-off: no business logic; replicate it (else a SPOF)", 500, 460, { tone: "exam", hidden: true })),
      [
        R("[[Written variant: 'Responsibilities of an API gateway?']] Step 1, define it: the single entry point in front of the backend services."),
        R("Step 2, list its jobs: routing, authentication, rate limiting with 429, TLS termination, aggregation, caching, logging and metrics, and API versioning.", [appear("h", "h2")]),
        R("Step 3, a one-line example. Step 4, the trade-off: clients need one endpoint and services stay simpler, but the gateway must hold no business logic and must be replicated, or it becomes a single point of failure and a bottleneck.", [appear("x", "t")]),
      ], { source: "Practice Bank Part B, variant 'Responsibilities of an API gateway?'" }),
  ]);

// ===== c05 · Fault isolation =====
C("c05", "Fault isolation",
  "Fault isolation: a failure in one part does not sink the whole system (Demo Q15: payments down, browsing and carts still work).",
  [
    S("c05-why", "why", "When one part fails, what happens to the rest?",
      st(box("mono", "one program", 250, 250, { tone: "trap" }), label("ml", "payment bug: all down", 250, 340, { tone: "trap" }),
        box("o", "Orders", 650, 150), box("p", "Payments", 650, 300), box("d", "Delivery", 650, 450),
        label("q", "only payments?", 860, 300, { tone: "look", hidden: true })),
      [
        R("In the monolith, one payment bug took the whole app down. With separate services we hope ==a failure stays where it started==.", [tone("trap", "p")]),
        R("But separate boxes on a diagram are not enough. The design has to make sure the rest keeps working when one service is sick. ++That is a property we design for, on purpose.++", [appear("q")]),
      ], { source: `${G} §9.3` }),
    S("c05-picture", "picture", "Picture it: watertight compartments",
      st(box("s1", "room 1", 200, 300), box("s2", "room 2", 400, 300, { tone: "trap" }), box("s3", "room 3", 600, 300), box("s4", "room 4", 800, 300),
        label("w", "water stays in room 2", 400, 400, { tone: "trap", hidden: true }), label("f", "ship floats", 700, 400, { tone: "reason", hidden: true })),
      [
        R("A big ship's hull is split into ==watertight compartments==. If the hull is holed, water fills one room.", [appear("w")]),
        R("The walls stop the water from spreading, so the ship keeps floating and reaches port. ++One flooded room does not sink the ship.++ Software can be built the same way.", [appear("f")]),
      ], { source: `${G} §9.3 (analogy)` }),
    S("c05-build", "build", "Build it: festival night, payments goes down",
      st(chip("b", "browse restaurants", 200, 120), chip("c", "add to cart", 200, 300), chip("pay", "pay", 200, 470),
        box("o", "Orders service", 700, 120), box("p", "Payments service", 700, 470), box("d", "Delivery tracking", 700, 300),
        label("ok", "still works ✓", 200, 210, { tone: "reason", hidden: true }),
        label("msg", "'payment unavailable, try later'", 450, 560, { tone: "trap", hidden: true })),
      [
        R("A food delivery app has separate services for orders, payments and delivery tracking. Users browse restaurants, add items to a cart, and pay.", [arrow("b", "o"), arrow("c", "o"), arrow("pay", "p")]),
        R("Festival night. ==The payment service becomes unavailable.==", [tone("trap", "p"), set("p", "Payments: down")]),
        R("Users can still browse restaurants and fill their carts: those requests never touch payments. Only the pay button shows a polite message. ++One service failed; the others kept working.++", [appear("ok", "msg"), tone("reason", "b", "c")]),
      ], { source: "Demo Q15" }),
    S("c05-name", "name", "Name it: fault isolation",
      st(box("p", "Payments: down", 500, 160, { tone: "trap" }), code("fi", "failure stays inside one part", 500, 320),
        label("v", "the rest keeps serving users", 500, 420, { tone: "reason" })),
      [
        R("A failure in one part that does not sink the whole system is **fault isolation**. It is the main reliability win of microservices, and the answer to Demo Q15."),
        R("It is not automatic. Next you will see the tools that make it real: time limits on calls, separate worker pools, and switching off calls to a sick service.", [], YR("ek service gira, baaki chalte rahe: yahi fault isolation hai.")),
      ], { source: `${G} §9.3; Practice Bank A.34` }),
    S("c05-watch", "watchout", "Watch out: the three distractors",
      st(code("ok", "Fault isolation", 500, 100, { tone: "reason" }),
        code("t1", "Data normalization: table design", 500, 230, { tone: "trap", hidden: true }),
        code("t2", "Strong consistency: data agreement", 500, 340, { tone: "trap", hidden: true }),
        code("t3", "Centralized processing: opposite", 500, 450, { tone: "trap", hidden: true })),
      [
        R("Demo Q15's wrong options each belong to another topic. !!Data normalization!! is about splitting tables in schema design, not about failures.", [appear("t1")]),
        R("Strong consistency is about replicas agreeing on data (block 11). Centralized processing is ==the opposite== of separate services. Ask yourself: did one part fail while the rest kept going? Then it is fault isolation.", [appear("t2", "t3")]),
      ], { source: "Demo Q15; Practice Bank A.34" }),
    S("c05-check", "check", "Check: the festival question",
      st(box("o", "orders", 200, 250), box("p", "payments", 500, 250, { tone: "trap" }), box("d", "delivery", 800, 250)),
      [R("This is Demo Q15, word for word. Name the property.")],
      { check: {
        prompt: "A food delivery application has separate services for order management, payments, and delivery tracking. During a festival, the payment service becomes unavailable, but users can still browse restaurants and add items to their carts. Which property of a distributed system does this architecture demonstrate?",
        options: ["Data normalization", "Fault isolation", "Strong consistency", "Centralized processing"],
        answer: 1,
        why: "One service (payments) failed, and the other independent services kept serving users: browsing and carts still worked. A failure that stays inside one part instead of bringing down the whole application is fault isolation, the watertight-compartment property of microservices.",
        wrong: {
          0: "Normalization is a schema-design idea about splitting tables to avoid repeated data. It says nothing about surviving failures.",
          2: "Strong consistency means every read sees the latest write. The story is about staying up, not about data agreement.",
          3: "Centralized processing is the opposite of separate services; with one central part, a payment failure would stop everything.",
        },
      }, source: "Demo Q15" }),
    S("c05-exam", "exam", "Exam line: fault isolation",
      st(code("e", "one part fails, the rest keeps working", 500, 220), code("e2", "→ fault isolation", 500, 340, { tone: "exam" })),
      [
        R("[[Any story where one service is down but users can still do other things is asking for fault isolation.]]"),
        R("In a design answer, name it as a reason for separate services, then name the tools that make it real. Those tools are the next concept."),
      ], { source: "Demo Q15" }),
  ]);

// ===== c06 · Circuit breaker and friends =====
C("c06", "Tools for fault isolation",
  "Fault isolation tools: timeouts, bulkheads, circuit breaker with fallback, retries with exponential backoff and jitter, graceful degradation, queues between services.",
  [
    S("c06-why", "why", "A slow service can still drown you",
      st(box("o", "Orders service", 250, 130), box("p", "Payments: very slow", 750, 130, { tone: "trap" }),
        chip("w1", "worker", 130, 330), chip("w2", "worker", 300, 330), chip("w3", "worker", 470, 330), chip("w4", "worker", 640, 330),
        label("stuck", "all workers waiting: orders stops too", 400, 450, { tone: "trap", hidden: true })),
      [
        R("Payments does not crash this time. It just becomes ==very slow==. Every orders worker that calls payments waits, and waits.", [arrow("o", "p"), tone("trap", "w1", "w2")]),
        R("Soon all of orders' workers are stuck waiting on payments. New orders find no free worker, so orders stops too. ++One sick service has spread its sickness.++", [tone("trap", "w3", "w4"), appear("stuck")]),
      ], { source: `${G} §9.3` }),
    S("c06-build1", "build", "Build it: a time limit and separate pools",
      st(box("o", "Orders service", 500, 90),
        chip("lim", "wait at most 2 s", 500, 220, H),
        box("pp", "4 workers: payment calls", 280, 380, H), box("rp", "16 workers: everything else", 730, 380, H),
        label("pl", "full? fail fast", 280, 470, { tone: "trap", hidden: true }), label("rl", "still free ✓", 730, 470, { tone: "reason", hidden: true })),
      [
        R("Fix 1: never wait forever. Every call to another service gets a time limit, say ==2 seconds==. After that, give up and answer the user with an error or a fallback.", [appear("lim")]),
        R("Fix 2: keep separate worker pools. Of 20 workers, only 4 may call payments. If payments hangs, those 4 fill up, but ++the other 16 keep serving browsing and carts++.", [appear("pp", "rp", "pl", "rl")]),
      ], { source: `${G} §9.3 (new example numbers)` }),
    S("c06-build2", "build", "Build it: stop calling a sick service",
      st(chip("cl", "closed", 170, 250), chip("op", "open", 500, 250), chip("ho", "half-open", 830, 250),
        label("l1", "calls go through", 170, 340), label("l2", "fail fast + fallback", 500, 340, H), label("l3", "try one call", 830, 340, H),
        label("n1", "5 failures in a row", 335, 160, H), label("n2", "after 30 s", 665, 160, H), label("n3", "it worked → closed", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Fix 3 works like the trip switch in your home's fuse box. Normally the switch is ==closed==: like a closed circuit that lets current flow, calls to payments go through.", [mark("cl")]),
        R("After 5 failures in a row it trips to open. For a while, calls are not even sent: we fail fast and show a fallback, like 'pay on delivery'. Payments can recover.", [appear("n1", "l2"), arrow("cl", "op"), mark("op")]),
        R("After 30 seconds it goes half-open and lets one test call through. If it works, back to closed. If not, open again. ++No more hammering a sick service.++", [appear("n2", "l3", "n3"), arrow("op", "ho")]),
      ], { source: `${G} §9.3 (new example numbers)` }),
    S("c06-build3", "build", "Build it: retry politely, hide what is broken",
      st(chip("t1", "wait 1 s", 200, 150), chip("t2", "wait 2 s", 500, 150, H), chip("t3", "wait 4 s", 800, 150, H),
        label("rnd", "+ a random extra", 500, 240, H),
        box("page", "product page", 500, 380), label("rec", "recommendations hidden", 500, 470, { tone: "trap", hidden: true })),
      [
        R("Fix 4: when a call fails for a passing reason, retry, but wait longer each time: ==1 s, then 2 s, then 4 s==, and stop after a few tries.", [appear("t2", "t3"), arrow("t1", "t2"), arrow("t2", "t3")]),
        R("Add a small random extra to each wait, so a thousand clients do not all retry at the same instant.", [appear("rnd")]),
        R("Fix 5: if the recommendations service is down, show the product page ++without recommendations++ instead of an error page. And put a queue between services where the work can wait.", [appear("rec")]),
      ], { source: `${G} §9.3` }),
    S("c06-name", "name", "Name it: timeout, bulkhead, circuit breaker",
      st(code("a", "timeout: wait at most 2 s", 500, 140, H), code("b", "bulkhead: separate pools", 500, 260, H), code("c", "circuit breaker: closed/open", 500, 380, H)),
      [
        R("The time limit on a remote call is a **timeout**. Every remote call should have one.", [appear("a")]),
        R("Separate pools of workers or resources, so one service cannot use them all up, are **bulkhead** pools, named after a ship's compartment walls.", [appear("b")]),
        R("The trip switch that stops calls to a failing service for a while, then tests it, is a **circuit breaker**. While open, it fails fast or shows a fallback.", [appear("c")], YR("circuit breaker = ghar ka trip switch: baar baar fail ho to call band.")),
      ], { source: `${G} §9.3` }),
    S("c06-name2", "name", "Name it: exponential backoff, jitter, graceful degradation",
      st(code("a", "exponential backoff: 1 s, 2 s, 4 s", 500, 140, H), code("b", "jitter: random extra wait", 500, 260, H), code("c", "graceful degradation", 500, 380, H)),
      [
        R("Doubling the wait before each retry is **exponential backoff**. The small random extra added to each wait is **jitter**. Together they stop clients from retrying in sync.", [appear("a", "b")]),
        R("Hiding one broken feature, such as recommendations, instead of failing the whole page is **graceful degradation**. The user gets a slightly smaller page, not an error.", [appear("c")]),
      ], { source: `${G} §9.3` }),
    S("c06-watch", "watchout", "Watch out: instant retries make it worse",
      st(code("bad", "1,000 clients retry at once", 500, 170, { tone: "trap" }),
        code("good", "backoff + jitter + max tries", 500, 330, { tone: "reason", hidden: true })),
      [
        R("When a service is struggling, !!every client retrying instantly!!, all together, multiplies its load just when it is weakest. A small blip turns into an outage."),
        R("Retry ==only for passing errors== such as a timeout, with exponential backoff, jitter and a maximum count. For a payment, retry only with a unique request key, so a retry cannot charge twice (block 14).", [appear("good")]),
      ], { source: `${G} §9.3; §10.2` }),
    S("c06-check", "check", "Check: name the technique",
      st(box("page", "product page", 500, 200), box("rec", "Recommendations", 500, 400, { tone: "trap" })),
      [R("Read what the page does after the failures, then name it.")],
      { check: {
        prompt: "A recommendations service keeps failing. After 5 failures in a row, the product page stops calling it for 30 seconds and shows the page without recommendations. Which technique stops the calls?",
        options: ["Circuit breaker", "Sticky sessions", "Database per service", "Vertical scaling"],
        answer: 0,
        why: "Counting failures and then refusing to call the sick service for a while is a circuit breaker going from closed to open. Showing the page without recommendations is its fallback, an example of graceful degradation. After 30 seconds it goes half-open and tests one call.",
        wrong: {
          1: "Sticky sessions pin a user to one server for load balancing; they do not stop calls to a failing service.",
          2: "Database per service is about data ownership. It does not decide when to stop calling another service.",
          3: "Vertical scaling makes one machine bigger. It would not stop calls after repeated failures.",
        },
      }, source: "new (pattern of guide §9.3)" }),
    S("c06-exam", "exam", "Exam line: tools for fault isolation",
      st(code("e", "timeouts · bulkheads · circuit breaker", 500, 200), code("e2", "backoff + jitter · graceful degradation", 500, 320)),
      [
        R("[[When asked how to keep one failure from spreading, list: timeouts on every remote call, bulkheads, a circuit breaker with a fallback, retries with exponential backoff and jitter, graceful degradation, and queues between services.]]"),
        R("One sentence on each is enough. The circuit breaker is the one examiners like most."),
      ], { source: `${G} §9.3` }),
  ]);

// ===== c07 · Short and long polling =====
const X = (t) => 220 + t * 24; // time axis: 0 s → x 220, 25 s → x 820
const spAsks = [0, 5, 10, 15, 20, 25];
C("c07", "Short polling and long polling",
  "Short polling = the client asks every N seconds; long polling = the server holds the request open until there is news or a timeout (Milestone Q12).",
  [
    S("c07-why", "why", "How does the app hear about news?",
      st(chip("cl", "client", 200, 300), chip("sv", "server", 800, 300),
        label("q", "client asks, server answers", 500, 200), label("n", "new message on the server: who tells the client?", 500, 420, { tone: "look", hidden: true })),
      [
        R("In normal HTTP the client asks and the server answers. ==The server cannot start the conversation==.", [arrow("cl", "sv")]),
        R("So how does your app learn that a new chat message, or a new cricket score, has just arrived on the server? There are four classic answers. Two of them keep the normal ask-and-answer style.", [appear("n")]),
      ], { source: `${G} §9.4` }),
    S("c07-picture", "picture", "Picture it: are we there yet?",
      st(chip("k", "kid", 200, 300), chip("p", "parent", 800, 300),
        label("a", "every minute: 'are we there yet?'", 500, 180), label("b", "'no' · 'no' · 'no' · 'yes!'", 500, 240),
        label("c", "or: ask once, phone stays on hold", 500, 420, H)),
      [
        R("A kid in the back seat asks ==every minute==, 'Are we there yet?' Most answers are 'no'. Lots of asking, little news.", [arrow("k", "p")]),
        R("A smarter kid asks once and the parent says, 'I'll tell you when we arrive.' It is like waiting on the phone until the shop has news, then calling again.", [appear("c")]),
      ], { source: `${G} §9.4 (analogies)` }),
    S("c07-build1", "build", "Build it: ask every 5 seconds",
      st(label("cl", "client", 80, 160), label("sv", "server", 80, 400),
        spAsks.map((t) => chip(`a${t}`, "?", X(t), 160, t > 10 ? H : {})),
        spAsks.map((t) => chip(`r${t}`, t === 15 ? "msg" : "–", X(t), 400, { hidden: t > 10, ...(t === 15 ? { tone: "look" } : {}) })),
        spAsks.map((t) => label(`t${t}`, `${t} s`, X(t), 480)),
        label("news", "news arrives at 12 s", X(12), 540, { tone: "look", hidden: true }),
        label("sum", "6 asks in 30 s, 5 empty", 560, 60, { tone: "trap", hidden: true })),
      [
        R("The client asks the server ==every 5 seconds==: 'anything new?' At 0 s, 5 s and 10 s the answer is empty.", [arrow("a0", "r0"), arrow("a5", "r5"), arrow("a10", "r10")]),
        R("A message reaches the server at 12 s. Nobody is asking right then, so it waits. The ask at 15 s finally gets it: 3 seconds late, and it could be up to 5.", [appear("news", "a15", "r15"), arrow("a15", "r15")]),
        R("The asking goes on: 20 s, 25 s, empty again. ++Six requests in 30 seconds, five of them empty.++ Simple, but wasteful and always a little late.", [appear("a20", "r20", "a25", "r25", "sum"), arrow("a20", "r20"), arrow("a25", "r25")]),
      ], { source: `${G} §9.4` }),
    S("c07-build2", "build", "Build it: ask once, the server holds",
      st(label("cl", "client", 80, 160), label("sv", "server", 80, 400),
        chip("q1", "?", X(0), 160), chip("h1", "hold", X(0), 400, H), box("w1", "waiting", 370, 400, H),
        chip("ms", "msg", X(12), 400, { tone: "look", hidden: true }), chip("mc", "msg", X(12), 160, { tone: "look", hidden: true }),
        chip("q2", "?", 640, 160, H), chip("h2", "hold", 640, 400, H), box("w2", "waiting", 790, 400, H),
        label("tl", "until news or a time limit", 790, 300, H),
        label("news", "news arrives at 12 s", X(12), 540, { tone: "look", hidden: true })),
      [
        R("Now the client asks once at 0 s, and the server ==does not answer yet==. It holds the request open and waits.", [appear("h1", "w1"), arrow("q1", "h1")]),
        R("The message arrives at 12 s. The server answers the held request at once: no 3-second delay, and no empty replies before it.", [appear("news", "ms", "mc"), arrow("ms", "mc")]),
        R("The client immediately asks again, and that request is held too, until the next news or a time limit, after which the client simply asks again. ++One held request per message instead of many empty ones.++", [appear("q2", "h2", "w2", "tl"), arrow("q2", "h2")]),
      ], { source: `${G} §9.4` }),
    S("c07-name", "name", "Name it: short polling, long polling",
      st(code("sp", "short polling: ask every N s", 500, 180, H), code("lp", "long polling: server holds the request", 500, 320, H),
        label("c", "both: client starts every exchange", 500, 440, { tone: "reason" })),
      [
        R("Asking every N seconds is **short polling**. It suits simple, rare updates, such as checking an email inbox every 60 seconds. Its costs: many empty requests and a delay of up to N seconds.", [appear("sp")]),
        R("Asking once and letting the server hold the request until there is data or a timeout, then asking again, is **long polling**. It gives moderate real time where newer options are blocked, but connections are held and re-made after each message.", [appear("lp")], YR("short = baar baar poochho; long = server request pakad ke rakhta hai.")),
      ], { source: `${G} §9.4 table` }),
    S("c07-watch", "watchout", "Watch out: 'clients repeatedly send requests'",
      st(code("t", "clients repeatedly send requests", 500, 180, { tone: "trap" }),
        code("ok", "servers hold requests for updates", 500, 340, { tone: "reason", hidden: true })),
      [
        R("The portal's question on long polling offers !!'clients repeatedly send requests'!!. That is the description of short polling. In long polling the client also asks again, but only after each answer."),
        R("The defining feature of long polling is on the server side: the server ==holds the request open== until it has news or the time runs out.", [appear("ok")]),
      ], { source: "Portal: System Design Milestone Q12; Practice Bank A.35" }),
    S("c07-check", "check", "Check: long polling",
      st(chip("q", "?", 300, 250), box("w", "waiting", 600, 250)),
      [R("A real portal question. Which side does the special work?")],
      { check: {
        prompt: "Long polling is a technique where:",
        options: ["Clients repeatedly send requests", "Data remains stored on clients", "Servers hold requests for updates", "Databases directly notify users"],
        answer: 2,
        why: "In long polling the client sends a request and the server keeps it open until new data is available or a timeout occurs; then the client sends the next request. The holding on the server side is what makes it 'long', and it removes the empty replies of short polling.",
        wrong: {
          0: "Repeated requests on a fixed timer is short polling, the near miss this question is built around.",
          1: "Where the data is stored has nothing to do with polling; the data comes from the server.",
          3: "Databases do not talk to users directly; the server answers the held request.",
        },
      }, source: "Portal: System Design Milestone Q12" }),
    S("c07-exam", "exam", "Exam line: polling",
      st(code("e", "short: ask every N s", 500, 200), code("e2", "long: server holds until news", 500, 320)),
      [
        R("[['Long polling is where servers hold requests until there is an update.']] Short polling is the client asking on a timer."),
        R("If a story says 'millions of empty requests' or 'updates arrive late', the problem is short polling, and the fix is one of the next two techniques."),
      ], { source: "Practice Bank A.35" }),
  ]);

// ===== c08 · WebSocket and SSE =====
C("c08", "WebSockets and Server-Sent Events",
  "WebSocket = one persistent two-way (full-duplex) connection, for chat and games; SSE = one long HTTP connection, server to client only, for live scores and tickers (Placement Q4).",
  [
    S("c08-why", "why", "Chat needs both sides to talk at any time",
      st(chip("a", "Riya", 200, 300), chip("b", "Arjun", 800, 300),
        label("l", "messages both ways, many per second", 500, 200), label("p", "polling: a new request every time", 500, 420, { tone: "trap", hidden: true })),
      [
        R("In a chat, ==both sides send==, many times a minute, and replies should appear instantly.", [arrow("a", "b"), arrow("b", "a")]),
        R("Polling still makes the client start every exchange with a fresh request. That adds delay and overhead to each message. We want a line that stays open, where either side can speak first.", [appear("p")]),
      ], { source: `${G} §9.4` }),
    S("c08-build1", "build", "Build it: one open line, both directions",
      st(label("cl", "client", 70, 150), label("sv", "server", 70, 430),
        chip("up", "upgrade", 230, 150), chip("ok", "ok", 230, 430, H),
        chip("c1", "hi", 420, 150, H), chip("s1", "hi", 470, 430, H),
        chip("s2", "hey", 610, 430, H), chip("c2", "hey", 660, 150, H),
        chip("c3", "typing", 820, 150, H), chip("s3", "typing", 870, 430, H),
        label("one", "one TCP connection stays open", 550, 540, { tone: "reason", hidden: true })),
      [
        R("The client starts with a normal HTTP request asking to ==upgrade== the connection. The server agrees.", [appear("ok"), arrow("up", "ok")]),
        R("Now the same connection stays open, a single TCP (Transmission Control Protocol) connection. The client sends 'hi'; the server can send 'hey' without being asked.", [appear("c1", "s1", "s2", "c2", "one"), arrow("c1", "s1"), arrow("s2", "c2")]),
        R("Both sides can send at any moment, even at the same time. ++No new request per message.++", [appear("c3", "s3"), arrow("c3", "s3")]),
      ], { source: `${G} §9.4` }),
    S("c08-build2", "build", "Build it: a one-way stream of scores",
      st(label("cl", "client", 70, 150), label("sv", "server", 70, 430),
        chip("g", "GET /score", 230, 150), chip("s", "stream", 230, 430, H),
        chip("e1", "45/1", 420, 430, H), chip("f1", "45/1", 470, 150, H),
        chip("e2", "52/1", 610, 430, H), chip("f2", "52/1", 660, 150, H),
        chip("e3", "52/2", 800, 430, H), chip("f3", "52/2", 850, 150, H),
        label("rc", "dropped? reconnects by itself", 550, 540, { tone: "reason", hidden: true })),
      [
        R("A cricket score page only reads. The client makes one ordinary HTTP request, and the server ==keeps the response open== as a stream.", [appear("s"), arrow("g", "s")]),
        R("Each time the score changes, the server pushes a small text event down the same connection: 45/1, then 52/1, then 52/2.", [appear("e1", "f1", "e2", "f2", "e3", "f3"), arrow("e1", "f1"), arrow("e2", "f2"), arrow("e3", "f3")]),
        R("The client never sends anything back on it. ++If the connection drops, the browser reconnects by itself.++", [appear("rc")]),
      ], { source: `${G} §9.4` }),
    S("c08-name", "name", "Name it: WebSocket, full-duplex, SSE",
      st(code("ws", "WebSocket: two-way, stays open", 500, 150, H), code("sse", "SSE: server → client, stays open", 500, 320, H),
        label("ws-l", "chat · games · shared editing · trading", 500, 220, { tone: "reason", hidden: true }),
        label("sse-l", "live scores · tickers · notifications", 500, 390, { tone: "reason", hidden: true })),
      [
        R("The upgraded two-way connection is a **WebSocket**. Both sides sending at any time, even at once, is called **full-duplex**. Use it for chat, multiplayer games, shared editing and live trading.", [appear("ws", "ws-l")]),
        R("The one-way stream is **SSE** (Server-Sent Events): one long HTTP connection, server to client only, with automatic reconnect built in. Use it for live scores, news tickers, notifications and stock prices.", [appear("sse", "sse-l")], YR("WebSocket = phone call (dono bolte); SSE = radio (sirf server bolta).")),
      ], { source: `${G} §9.4 table; Practice Bank A.35` }),
    S("c08-watch", "watchout", "Watch out: persistent is not the same as two-way",
      st(code("t", "SSE: persistent, but one-way", 500, 120, { tone: "trap" }),
        code("m", "10 million viewers × 1 poll/s", 500, 280, H),
        code("f", "SSE + pub/sub fan-out", 500, 440, { tone: "reason", hidden: true })),
      [
        R("Trap 1: !!SSE keeps a connection open!!, so it looks like the answer to 'persistent, two-way channel'. But it is one-way. Only a WebSocket is both persistent and two-way."),
        R("Trap 2: a live cricket score for 10 million viewers, refreshed by short polling every second, is ==10 million requests every second==, almost all empty.", [appear("m")]),
        R("Viewers only read, so use SSE (or WebSockets), with a publish/subscribe fan-out behind it. Chat, where both sides send, needs WebSockets.", [appear("f")]),
      ], { source: "Portal: Contest Placement Q4; guide §9.4 trap box" }),
    S("c08-check", "check", "Check: persistent and two-way",
      st(chip("cl", "client", 250, 250), chip("sv", "server", 750, 250)),
      [R("A real portal question. Both words matter: persistent, and two-way.")],
      { check: {
        prompt: "Which technique gives a persistent, two-way channel between client and server?",
        options: ["Short polling", "Long polling", "WebSocket", "Server-sent events"],
        answer: 2,
        why: "A WebSocket upgrades an HTTP connection into a full-duplex channel that stays open, so either side can send a message at any time. Both polling types are repeated one-off requests, and server-sent events stay open but carry data from server to client only.",
        wrong: {
          0: "Short polling opens a new request every few seconds. Nothing stays open, and the server cannot speak first.",
          1: "Long polling holds one request, but each answer ends it and the client must ask again. It is not a lasting two-way channel.",
          3: "Server-sent events are persistent but one-way, server to client only. That is the near miss here.",
        },
      }, source: "Portal: Contest Placement Q4" }),
    S("c08-exam", "exam", "Exam line: WebSocket vs SSE",
      st(code("e", "two-way → WebSocket", 500, 200), code("e2", "one-way live → SSE", 500, 320)),
      [
        R("[[Persistent and two-way → WebSocket. Persistent, one-way, server to client → SSE.]]"),
        R("In a design answer for live sports scores or a news ticker, write SSE with a pub/sub fan-out behind it, and say why short polling would waste millions of empty requests."),
      ], { source: "Practice Bank A.35; guide §9.4" }),
  ]);

// ===== c09 · Choosing a real-time technique =====
C("c09", "Choosing a real-time technique",
  "Two-way → WebSocket; one-way live feed → SSE; rare updates → short polling; WebSockets blocked → long polling. Write all four with their cost.",
  [
    S("c09-why", "why", "Four tools, one question to ask",
      st(chip("a", "inbox", 200, 200), chip("b", "cricket", 400, 200), chip("c", "chat", 600, 200), chip("d", "old firewall", 800, 200),
        label("q", "who sends, and how often?", 500, 380, { tone: "look" })),
      [
        R("You now know four ways to get news from the server. A design question gives you a story, an email inbox, a cricket score, a chat, and asks which one fits."),
        R("You do not need to memorise stories. Ask two questions: ==who needs to send==, one side or both? And how often does news arrive, rarely or constantly?"),
      ], { source: `${G} §9.4` }),
    S("c09-build", "build", "Build it: the comparison table",
      tb("rt", { hidden: ["Long polling:direction", "Long polling:connection", "Long polling:good for", "Long polling:cost", "WebSocket:direction", "WebSocket:connection", "WebSocket:good for", "WebSocket:cost", "SSE:direction", "SSE:connection", "SSE:good for", "SSE:cost"] }),
      [
        R("Short polling: the client asks on a timer. Fine for rare updates like an inbox checked every 60 seconds. ++Cost: empty replies and delay.++", [mark("Short polling:good for")]),
        R("Long polling: the request is held until news. Useful when WebSockets are blocked, for example by an old network.", [appear("Long polling:direction", "Long polling:connection", "Long polling:good for", "Long polling:cost")]),
        R("WebSocket: one open line, ==both ways==. Chat and games. It is stateful, so the load balancer must support long connections.", [appear("WebSocket:direction", "WebSocket:connection", "WebSocket:good for", "WebSocket:cost")]),
        R("SSE: one open line, server to client only. Live scores and tickers. One direction, text only.", [appear("SSE:direction", "SSE:connection", "SSE:good for", "SSE:cost")]),
      ], { source: `${G} §9.4 table` }),
    S("c09-name", "name", "Name it: the choosing rule",
      st(code("r1", "both sides send → WebSocket", 500, 120), code("r2", "server only, live → SSE", 500, 230),
        code("r3", "rare updates → short polling", 500, 340), code("r4", "WebSockets blocked → long polling", 500, 450)),
      [
        R("The rule in four lines. If both sides send, use a WebSocket. If only the server sends, constantly, use SSE."),
        R("If updates are rare and simple is best, short polling is fine. If you need near real time but WebSockets are blocked, fall back to long polling.", [], YR("pehle poochho: kaun bolta hai? dono → WebSocket, sirf server → SSE.")),
      ], { source: `${G} §9.4; Takeaway` }),
    S("c09-check", "check", "Check: a stock ticker",
      st(chip("t", "ticker", 250, 250), label("l", "many viewers, read only", 650, 250)),
      [R("Apply the rule: who sends, and how often?")],
      { check: {
        prompt: "A website shows live stock prices to many viewers. Prices change several times a second and viewers never send anything back. Which is the simplest good fit, with automatic reconnect built in?",
        options: ["Short polling every second", "Long polling", "Server-Sent Events", "A new HTTP request per price change, started by the client"],
        answer: 2,
        why: "Only the server sends, and it sends constantly, so a one-way stream fits: SSE keeps one long HTTP connection open, pushes each price as a text event, and reconnects by itself. A WebSocket would also work but its two-way channel is not needed here.",
        wrong: {
          0: "Polling every second floods the server with requests from every viewer and still shows prices up to a second late.",
          1: "Long polling ends the request after each price, so with several changes a second the client is constantly reconnecting.",
          3: "The client cannot know when a price changes, so it cannot ask at the right moment; this is just polling again.",
        },
      }, source: "new (pattern of Practice Bank A.35)" }),
    S("c09-exam", "exam", "Written answer: polling vs long polling vs WebSockets vs SSE",
      st(text("a", "Short polling: client asks every few s; simple, wasteful, delayed", 500, 110, { tone: "exam" }),
        text("b", "Long polling: server holds until data, client reconnects", 500, 210, { tone: "exam", hidden: true }),
        text("c", "WebSocket: one persistent full-duplex connection; chat, games", 500, 310, { tone: "exam", hidden: true }),
        text("d", "SSE: persistent one-way stream, auto-reconnect; scores", 500, 410, { tone: "exam", hidden: true })),
      [
        R("[[Written variant: 'Polling vs long polling vs WebSockets vs SSE?']] Give one line per technique: how it works, then what it is good for."),
        R("Short polling first, then long polling: fewer empty responses, but a reconnect after every message.", [appear("b")]),
        R("Then WebSockets for two-way real time, and SSE for one-way live feeds. Finish with the rule and an example: chat → WebSockets, live cricket → SSE.", [appear("c", "d")]),
      ], { source: "Practice Bank Part B, variant 'Polling vs long polling vs WebSockets vs SSE?'" }),
  ]);

// ===== c10 · Recap =====
C("c10", "Recap and the exam card",
  "Monolith → modular monolith → microservices; gateway = auth + rate limit + routing; fault isolation and its tools; polling, long polling, WebSocket, SSE.",
  [
    S("c10-recap1", "recap", "Recap: architecture styles and the gateway",
      st(code("r1", "monolith: 1 codebase, 1 deploy", 500, 90), code("r2", "modular monolith: walls inside", 500, 180),
        code("r3", "microservices: own data, own deploys", 500, 270), code("r4", "gateway: auth + rate limit + routing", 500, 360),
        code("r5", "502: the service behind failed", 500, 450)),
      [R("A monolith is one codebase and one deploy: simple, but one bug sinks all. A modular monolith keeps one deploy with walls inside: the usual first step. Microservices each own their data and deploy alone, at the cost of network calls, distributed transactions and operations work. The API gateway is the single entry point: authentication, rate limiting and routing done once. Replicate it, keep business logic out.")]),
    S("c10-recap2", "recap", "Recap: failures and real-time updates",
      st(code("r1", "fault isolation: one fails, rest works", 500, 90), code("r2", "timeout · bulkhead · circuit breaker", 500, 180),
        code("r3", "short polling · long polling", 500, 270), code("r4", "WebSocket two-way · SSE one-way", 500, 360)),
      [R("Fault isolation means one failure does not sink the system; timeouts, bulkheads, circuit breakers, backoff with jitter and graceful degradation make it real. For news from the server: short polling asks on a timer, long polling lets the server hold the request, a WebSocket is a persistent two-way line, and SSE is a persistent one-way stream. All three PDFs are linked on the finish screen; this block's Practice Bank patterns are A.34 and A.35.")]),
    S("c10-exam", "exam", "Exam card: what the paper asks from this block",
      st(code("a", "MCQ: fault isolation (Demo Q15)", 500, 90), code("b", "MCQ: database per service", 500, 180, H),
        code("c", "MCQ: WebSocket, long polling", 500, 270, H), code("d", "MCQ: gateway = entry point, 502", 500, 360, H),
        code("e", "Written: 4-step answers", 500, 450, H)),
      [
        R("[[MCQ: 'one service down, the rest works' → fault isolation.]] That was Demo Q15, pattern A.34."),
        R("[[MCQ: database per service, persistent two-way → WebSocket, long polling → server holds the request.]] Pattern A.35 covers the real-time ones.", [appear("b", "c")]),
        R("[[Also: the gateway is the single entry point; 502 means the service behind it failed.]] Written variants use the 4-step shape: monolith vs microservices, gateway duties, the four real-time techniques.", [appear("d", "e")]),
      ], { source: "Practice Bank A.34, A.35; Part B variants" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // earlier blocks (exempt from the Name-it rule)
  "service": "A program that does one job for other programs or for users and answers their requests over the network.",
  "database": "The system that stores the app's data permanently and answers queries about it.",
  "load balancer": "A machine or program that spreads incoming requests across several servers (block 07).",
  "publish/subscribe": "Messaging where one published event is delivered to every subscriber as its own copy (block 12).",
  "message queue": "A durable buffer between services: a producer puts messages in, a consumer takes them out at its own pace (block 12).",
  // this block
  "monolith": "One codebase built and deployed as one unit, usually with one database. Simple and fast, but one bug can crash all of it.",
  "microservice": "A small, independently deployed and scaled service that owns one business job and its own data, and talks to others over the network.",
  "database per service": "Each microservice is the only owner of its data; other services reach it only through its API or events, never its tables.",
  "modular monolith": "One deployable with strict internal modules and clear interfaces. The usual best first step; modules can be split out later.",
  "distributed transaction": "An all-or-nothing change that spans several services and their separate databases. Hard to do; a key cost of microservices.",
  "API gateway": "The single entry point in front of backend services: routing, authentication, rate limiting, TLS termination, aggregation, caching, logging.",
  "authentication": "Checking who the caller is, for example by validating a signed login token. At the gateway it is done once for every service.",
  "rate limiting": "Capping how many requests a client may make in a time window; the excess is rejected with HTTP 429 Too Many Requests.",
  "routing": "Sending each request to the right backend service, for example by its path (/posts → Posts service).",
  "TLS termination": "Decrypting the encrypted connection once at the gateway, so services behind it need not do it.",
  "aggregation": "The gateway calling several services for one client request and returning one combined response.",
  "single point of failure": "A part whose failure stops the whole system. A single gateway copy is one, so gateways are replicated.",
  "fault isolation": "A failure in one part does not sink the whole system; the other parts keep working (Demo Q15).",
  "timeout": "A time limit on a remote call; after it the caller gives up and answers with an error or a fallback.",
  "bulkhead": "Separate pools of workers or resources per dependency, so one sick service cannot use them all up.",
  "circuit breaker": "After repeated failures it stops calling the sick service for a while (open), fails fast or shows a fallback, then tests one call (half-open).",
  "exponential backoff": "Waiting longer before each retry, doubling each time: 1 s, 2 s, 4 s.",
  "jitter": "A small random extra added to each retry wait, so many clients do not retry at the same instant.",
  "graceful degradation": "Hiding or simplifying one broken feature (such as recommendations) instead of failing the whole page.",
  "short polling": "The client asks the server every N seconds whether there is anything new. Simple, but many empty requests and up to N s delay.",
  "long polling": "The client asks; the server holds the request open until there is data or a timeout; then the client asks again.",
  "WebSocket": "One persistent, two-way (full-duplex) TCP connection, made by upgrading an HTTP request. For chat, games, live trading.",
  "full-duplex": "Both sides can send at any time, even at the same moment.",
  "SSE": "Server-Sent Events: one long HTTP connection carrying events from server to client only, with automatic reconnect. For live scores, tickers.",
  // abbreviations
  "API": "Application Programming Interface: the set of requests a service accepts, such as GET /users/42/address.",
  "HTTP": "HyperText Transfer Protocol: the request-and-response protocol of the web.",
  "TCP": "Transmission Control Protocol: the reliable connection that HTTP and WebSockets run on.",
  "TLS": "Transport Layer Security: the encryption behind https.",
  "SPOF": "Single point of failure: a part whose failure stops the whole system.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "Architecture and communication", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
