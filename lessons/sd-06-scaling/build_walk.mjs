// Generates walk.json for System Design block 06, HLD 2 · Scaling (walkthrough v2,
// research/walkthrough-v2/spec.md §7 and research/system-design/walk-brief.md).
// Edit this file, then run:  node lessons/sd-06-scaling/build_walk.mjs
// and check with:            node lessons/sd-06-scaling/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: guide p5 HLD 2 (2.1–2.3),
// Practice Bank A.23, pr_written (demo written answers), portal quizzes.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label");
const stack = (id, textStart, x, y, w, o = {}) => ({ id, type: "stack", text: textStart, x, y, w, ...o });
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
const undim = (...ids) => ({ do: "undim", ids });
const mark = (...ids) => ({ do: "mark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const push = (stk, t) => ({ do: "push", stack: stk, text: t });
const pop = (stk, count = 1) => ({ do: "pop", stack: stk, count });

const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const rowIds = (name, head) => [head, ...tables[name].cols.map((c) => `${head}:${c}`)];
const allRowIds = (name) => tables[name].rows.flatMap((r) => rowIds(name, r.head));

// Guide 2.1 comparison table.
T("vh", ["Vertical (scale up)", "Horizontal (scale out)"], [
  ["How", "bigger machine:\nmore CPU, RAM, disk", "more machines\nbehind an LB"],
  ["Pros", "simple,\nno code change", "near-unlimited,\nfault tolerant"],
  ["Limit", "ceiling, cost,\ndowntime, SPOF", "needs shared state;\nmore complexity"],
  ["Pick when", "quick fix tonight,\ndatabase at 90% CPU", "10× traffic, must\nsurvive a crash"],
]);

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Guide HLD 2";

// Riya's worksheet trace (guide 2.2): five requests, three servers, the LB takes turns.
const REQ = [["q1", "1 login"], ["q2", "2 search"], ["q3", "3 T-shirt"], ["q4", "4 hoodie"], ["q5", "5 cart"]];
const SRV_Y = { A: 130, B: 300, C: 470 };
const reqChips = () => REQ.map(([id, t], i) => chip(id, t, 110, 80 + i * 100));
const servers = (x = 480) => Object.entries(SRV_Y).map(([k, y]) => box(`s${k}`, `Server ${k}`, x, y));
const riyaMem = () => [
  ...reqChips(), box("lb", "LB", 300, 300), ...servers(),
  label("memlbl", "each server's own memory", 785, 60),
  ...Object.entries(SRV_Y).map(([k, y]) => stack(`mem${k}`, "", 785, y, 400)),
  label("status", "", 500, 568, { w: 420, hidden: true }),
];
const lbArrows = () => [arrow("lb", "sA"), arrow("lb", "sB"), arrow("lb", "sC")];

// ===== c01 · Vertical scaling =====
C("c01", "Vertical scaling (scale up)",
  "Vertical scaling = a bigger machine: simple and no code change, but it has a hardware ceiling, costs rise faster than power, upgrades mean downtime, and it is still one machine.",
  [
    S("c01-why", "why", "One server, too many customers",
      st(chip("u1", "user", 380, 100), chip("u2", "user", 500, 100), chip("u3", "user", 620, 100),
        chip("u4", "user", 260, 100, H), chip("u5", "user", 740, 100, H),
        box("srv", "Server", 500, 260), code("cpu", "CPU 40%", 500, 370),
        label("slow", "pages slow, requests time out", 500, 470, { tone: "trap", hidden: true })),
      [
        R("Your college canteen app runs on one server: one computer that answers every request. Its CPU (central processing unit, the processor) does the work. On a normal day the CPU is 40% busy.", [trace("u1", "srv"), trace("u3", "srv")]),
        R("Sale day: hundreds of students order at once. The CPU sits at ==95%==. Requests wait in line, pages load slowly and some requests time out.", [appear("u4", "u5"), set("cpu", "CPU 95%"), tone("trap", "cpu"), appear("slow")]),
        R("One machine has run out of room. There are only two ways out: make this machine bigger, or add more machines. This block teaches both, and what breaks when you add machines."),
      ], { source: `${G} 2.1` }),
    S("c01-picture", "picture", "Picture it: a stronger delivery bike",
      st(box("small", "one bike: 20 orders/hour", 500, 130), box("big", "bigger bike: 40 orders/hour", 500, 280, H),
        label("lim1", "there is a biggest bike on sale", 500, 400, { tone: "trap", hidden: true }),
        label("lim2", "still one rider: sick day = no deliveries", 500, 460, { tone: "trap", hidden: true })),
      [
        R("Think of a food shop with one delivery rider. Orders pile up faster than the rider can carry them. The first idea: buy a ==stronger, faster bike== that carries more on every trip.", [appear("big"), arrow("small", "big")]),
        R("It works, and nothing else in the shop changes. But there is a biggest bike you can buy. And the shop still depends on one rider: if the rider falls sick, there are no deliveries at all.", [appear("lim1", "lim2")]),
      ], { source: `${G} 2.1 (analogy: one stronger delivery bike vs more bikes)` }),
    S("c01-build", "build", "Upgrade the one server",
      st(box("srv", "Server: 4 cores · 16 GB", 500, 80), code("cpu", "CPU 95%", 500, 175, { tone: "trap" }),
        label("ceil", "largest machine on sale: no bigger box", 500, 270, { tone: "trap", hidden: true }),
        label("cost", "cost grows faster than power", 500, 340, { hidden: true }),
        label("down", "swap the machine = restart = downtime", 500, 410, { hidden: true }),
        code("one", "1 machine: if it crashes, all down", 500, 510, { tone: "trap", hidden: true })),
      [
        R("We swap in a bigger machine: 16 cores instead of 4, and 64 GB (gigabytes) of RAM (random access memory). No code changes. The CPU drops to about 95 ÷ 4 ≈ 24%.", [set("srv", "Server: 16 cores · 64 GB"), set("cpu", "CPU 24%"), tone("reason", "cpu")]),
        R("Traffic keeps growing. We upgrade until we own the largest machine on sale. Then there is ==no bigger box==: a hard ceiling.", [set("srv", "Server: largest size"), appear("ceil")]),
        R("Big machines cost far more per bit of power, and a swap needs a restart, so the site goes down for a while.", [appear("cost", "down")]),
        R("And it is still one machine. If it crashes, everyone is stuck.", [appear("one")]),
      ], { source: `${G} 2.1 table: limit row` }),
    S("c01-name", "name", "Name it: vertical scaling",
      st(box("v", "Vertical scaling = scale up", 500, 90, H),
        code("p1", "+ simple, no code change", 500, 200, { tone: "reason", hidden: true }),
        code("m1", "− hardware ceiling", 500, 290, { tone: "trap", hidden: true }),
        code("m2", "− cost grows faster than power", 500, 360, { tone: "trap", hidden: true }),
        code("m3", "− downtime to upgrade", 500, 430, { tone: "trap", hidden: true }),
        code("m4", "− still one machine", 500, 500, { tone: "trap", hidden: true })),
      [
        R("Making one machine bigger (more CPU, more RAM, a faster disk) is called **vertical scaling**. People also say **scale up**: you grow the one machine upwards.", [appear("v")]),
        R("Its plus: it is simple. No code changes, and none of the new problems that come with many machines talking to each other.", [appear("p1")]),
        R("Its limits: a hardware ceiling, cost that rises faster than power, downtime to upgrade, and still one machine that can fail.", [appear("m1", "m2", "m3", "m4")], YR("vertical = ek hi machine ko bada karo, upar ki taraf, ceiling tak.")),
      ], { source: `${G} 2.1; Practice Bank A.23` }),
    S("c01-watch", "watchout", "Watch out: bigger is not safer",
      st(box("small", "4-core server", 270, 200), box("big", "64-core server", 730, 200),
        label("c1", "crash → site down", 270, 300, { tone: "trap", hidden: true }),
        label("c2", "crash → site down", 730, 300, { tone: "trap", hidden: true }),
        code("fix", "only extra machines remove this risk", 500, 440, { hidden: true })),
      [
        R("A common wrong belief: \"we bought the biggest server, so we are safe now\". A bigger machine gives more power. It does not give more safety.", [mark("big")]),
        R("Crash the small one: the site is down. Crash the big one: the site is down too. !!Scaling up never removes the one-machine risk!!. Only extra machines do that, and that is the next idea.", [appear("c1", "c2"), tone("trap", "small", "big"), appear("fix")]),
      ], { source: `${G} 2.1 ("still a single point of failure")` }),
    S("c01-check", "check", "Check: tonight's quick fix",
      st(box("srv", "your only server", 500, 220), code("cpu", "CPU 95%", 500, 330, { tone: "trap" })),
      [R("Match the fix to what the question really needs: speed of fixing, or surviving a crash?")],
      { check: {
        prompt: "Your only server runs at 95% CPU the night before results come out. You need a fix tonight. A few minutes of downtime is fine, and the site does not need to survive a crash. Which is the quickest fix?",
        options: [
          "Upgrade to a bigger machine with more CPU and RAM",
          "Rebuild the app so it runs on ten machines behind a traffic splitter",
          "Add more memory to each user's browser",
          "Ask users to refresh the page more often",
        ],
        answer: 0,
        why: "The question wants a quick fix with no code change, and it says surviving a crash does not matter. That is vertical scaling: swap in a bigger machine tonight. Its limits (ceiling, cost, still one machine) are not what this question asks about. Practice Bank A.23 lists this exact shape: 95% CPU, quick fix, no need to survive failure → scale up.",
        wrong: {
          1: "Spreading the app over many machines is the long-term answer, but it needs design and code changes. It is not tonight's quick fix.",
          2: "The server is overloaded, not the browser. Browser memory does nothing for the server's CPU.",
          3: "Refreshing sends even more requests and makes the overload worse.",
        },
      }, source: "new, Practice Bank A.23 other form" }),
    S("c01-exam", "exam", "Exam line: vertical scaling",
      st(code("l1", "vertical = bigger machine (scale up)", 500, 160),
        code("l2", "+ simple, no code change", 500, 260, { tone: "reason" }),
        code("l3", "− ceiling · cost · downtime · 1 machine", 500, 360, { tone: "trap" })),
      [R("The paper asks about scaling up in a written question that compares the two ways to grow, and as an MCQ (multiple choice question) about a quick fix. [[Vertical scaling: one bigger machine. Simple, but a hardware ceiling, cost, downtime, and still one machine that can fail.]]", [mark("l3")])]),
  ]);

// ===== c02 · Horizontal scaling =====
C("c02", "Horizontal scaling (scale out) and the load balancer",
  "Horizontal scaling = more machines behind a load balancer: near-unlimited growth and fault tolerance, but servers must not keep user data, and it adds complexity.",
  [
    S("c02-why", "why", "When the biggest box is not enough",
      st(box("srv", "largest server", 500, 140, { tone: "trap" }), code("need", "traffic × 10", 500, 250, { hidden: true }),
        box("m1", "server", 200, 420, H), box("m2", "server", 400, 420, H), box("m3", "server", 600, 420, H), box("m4", "server", 800, 420, H)),
      [
        R("Your app goes state-wide and traffic grows ten times. The largest machine on sale cannot keep up. And one crash would still take every user down.", [appear("need")]),
        R("So we stop growing one machine and start ==adding machines==. Many ordinary servers side by side can do what no single box can, and they cost less per unit of power.", [appear("m1", "m2", "m3", "m4"), dim("srv")]),
      ], { source: `${G} 2.1 ("10× traffic, state-wide rollout")` }),
    S("c02-picture", "picture", "Picture it: more delivery riders",
      st(box("desk", "order desk", 200, 300),
        chip("r1", "rider 1", 600, 120), chip("r2", "rider 2", 600, 250), chip("r3", "rider 3", 600, 380), chip("r4", "rider 4", 600, 510, H),
        label("sick", "sick today", 800, 250, { tone: "trap", hidden: true })),
      [
        R("Back to the food shop. Instead of one super bike, hire three riders on normal bikes. A person at the order desk hands each new order to the next free rider.", [arrow("desk", "r1"), arrow("desk", "r2"), arrow("desk", "r3"), trace("desk", "r1"), trace("desk", "r2"), trace("desk", "r3")]),
        R("Rider 2 is sick today? Riders 1 and 3 still deliver. Need more? Hire rider 4. ++There is almost no limit++, and no single rider can stop the shop.", [dim("r2"), appear("sick"), appear("r4"), arrow("desk", "r4")]),
      ], { source: `${G} 2.1 (analogy)` }),
    S("c02-build", "build", "Add servers behind a splitter",
      st(chip("users", "users", 90, 300), box("split", "splitter", 280, 300),
        box("sA", "Server A", 560, 90), box("sB", "Server B", 560, 230), box("sC", "Server C", 560, 370), box("sD", "Server D", 560, 510, H),
        label("shr", "each takes about ⅓", 830, 230, { hidden: true })),
      [
        R("Put three ordinary servers side by side, with one splitter box in front. Users talk only to the splitter, and it passes each request to one server.", [arrow("users", "split"), arrow("split", "sA"), arrow("split", "sB"), arrow("split", "sC"), trace("users", "split", "sA")]),
        R("The servers share the work, about one third each, so each one runs at a calm level.", [trace("split", "sB"), trace("split", "sC"), appear("shr")]),
        R("Now Server B crashes. The splitter stops sending to B, and ==A and C carry on==. Users barely notice.", [tone("trap", "sB"), set("sB", "Server B ✗"), dim("sB"), trace("split", "sA"), trace("split", "sC")]),
        R("Traffic grows again? Add Server D and tell the splitter. Capacity grows one server at a time, ++with no ceiling in sight++.", [appear("sD"), arrow("split", "sD"), trace("split", "sD")]),
      ], { source: `${G} 2.1 table: how and pros rows` }),
    S("c02-name", "name", "Name it: horizontal scaling, load balancer, fault tolerance",
      st(box("h", "Horizontal scaling = scale out", 500, 90, H),
        box("lb", "load balancer (LB)", 500, 220, H), label("lbl", "spreads requests, skips dead servers", 500, 285, H),
        code("ft", "one crash ≠ outage → fault tolerance", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Adding more machines is **horizontal scaling**, also called **scale out**: you grow sideways, not upwards.", [appear("h")]),
        R("The splitter box is a **load balancer**, written LB. It spreads requests across the servers and stops sending to dead ones. Block 07 teaches how it chooses.", [appear("lb", "lbl")]),
        R("One crash does not stop the service, so horizontal scaling gives **fault tolerance**. Growth is near-unlimited: just add servers.", [appear("ft")], YR("horizontal = machines ki ginti badhao, side mein. LB sabko kaam baantta hai.")),
      ], { source: `${G} 2.1; HLD 3 intro` }),
    S("c02-watch", "watchout", "Watch out: more machines, new problems",
      st(code("n1", "needs: an LB in front", 500, 130),
        code("n2", "needs: any server can serve any request", 500, 230, { hidden: true }),
        code("n3", "harder: data consistency", 500, 350, { tone: "trap", hidden: true }),
        code("n4", "harder: network failures, operations", 500, 440, { tone: "trap", hidden: true })),
      [
        R("Scaling out is not free. You need a load balancer. And ++any server must be able to serve any request++. If a server keeps something special about a user in its own memory, the next request may land on a server that has never seen that user.", [appear("n2")]),
        R("You also get the problems of many machines: keeping data the same everywhere, network failures, and more operations work. !!More machines means more moving parts!!.", [appear("n3", "n4")]),
      ], { source: `${G} 2.1 table: limit row` }),
    S("c02-exam", "exam", "Exam line: horizontal scaling",
      st(code("l1", "horizontal = more machines + LB", 500, 160),
        code("l2", "+ near-unlimited, fault tolerant", 500, 260, { tone: "reason" }),
        code("l3", "− shared state needed, complexity", 500, 360, { tone: "trap" })),
      [R("When the paper says \"10× traffic\" or \"one failure must not take the site down\", the answer is to scale out. [[Horizontal scaling: more machines behind a load balancer. Near-unlimited and fault tolerant, but servers must not keep user data, and it adds complexity.]]", [mark("l2")])]),
  ]);

// ===== c03 · Single point of failure =====
const spofStage = (extra = []) => st(
  chip("users", "users", 80, 300), box("lb", "LB", 220, 300),
  box("a1", "App 1", 450, 90), box("a2", "App 2", 450, 230), box("a3", "App 3", 450, 370), box("a4", "App 4", 450, 510),
  box("db", "Database", 760, 300), ...extra);
C("c03", "Single point of failure (SPOF)",
  "A single point of failure is one part whose crash stops the whole system; find the box that exists only once (often the database) and fix it with a replica or a standby.",
  [
    S("c03-why", "why", "Four servers, and still one weak spot",
      spofStage(),
      [
        R("An online exam platform runs four app servers behind a load balancer. That looks safe: any one app server can crash and the other three carry on.", [arrow("users", "lb"), arrow("lb", "a1"), arrow("lb", "a2"), arrow("lb", "a3"), arrow("lb", "a4")]),
        R("But look behind them. All four read and write the ==same single database==, and that database has no copy anywhere. What happens if that one box fails?", [arrow("a1", "db"), arrow("a2", "db"), arrow("a3", "db"), arrow("a4", "db"), mark("db")]),
      ], { source: "Portal Post-class HLD intro Q2" }),
    S("c03-build", "build", "Crash the database",
      spofStage([box("db2", "Database copy", 760, 470, H), label("all", "every request fails", 760, 380, { tone: "trap", hidden: true })]),
      [
        R("First crash App 2. The load balancer sends its share to the other three. Students keep writing their exams.", [arrow("lb", "a1"), arrow("lb", "a2"), arrow("lb", "a3"), arrow("lb", "a4"), arrow("a1", "db"), arrow("a2", "db"), arrow("a3", "db"), arrow("a4", "db"), tone("trap", "a2"), dim("a2")]),
        R("Bring App 2 back and crash the database instead. Every app server needs it for every answer, so ==every request fails==. Four healthy app servers, and the whole platform is down.", [undim("a2"), tone("ink", "a2"), tone("trap", "db"), set("db", "Database ✗"), appear("all"), tone("trap", "a1", "a3", "a4")]),
        R("The fix: keep a second, always-updated copy of the database on another machine. When the main one dies, ++the copy takes over++ and the apps reconnect to it.", [appear("db2"), tone("reason", "db2"), hide("all"), tone("ink", "a1", "a2", "a3", "a4")]),
      ], { source: `${G} 2.1; Practice Bank A.23` }),
    S("c03-name", "name", "Name it: single point of failure, replica",
      st(box("spof", "single point of failure (SPOF)", 500, 110, H),
        box("rep", "replica = up-to-date copy", 500, 260, H),
        code("q", "ask: if this one box dies, does all stop?", 500, 420, { tone: "look", hidden: true })),
      [
        R("A part whose failure takes the whole system down is a **single point of failure**, written SPOF. Here, it was the lone database.", [appear("spof")]),
        R("The usual fix is a **replica**: an up-to-date copy, ready to take over. Even the load balancer runs as a pair: one active, one on standby.", [appear("rep")]),
        R("To spot a SPOF, point at each box and ask: if this one dies, does everything stop?", [appear("q")], YR("SPOF dhoondo: \"ye ek dabba gira toh sab band?\" Haan, toh SPOF.")),
      ], { source: `${G} 2.1 (SPOF definition), HLD 3 intro (LB pair)` }),
    S("c03-watch", "watchout", "Watch out: \"four servers, so we are safe\"",
      spofStage([label("ok", "this tier already scales out", 450, 575, { tone: "reason", hidden: true }), label("risk", "exists only once", 760, 380, { tone: "trap", hidden: true })]),
      [
        R("In the real question, the wrong options pull your eyes to the app servers: \"cannot use horizontal scaling\", \"each server must process identical requests\". !!The app tier is fine; it already scales out!!.", [arrow("lb", "a1"), arrow("lb", "a2"), arrow("lb", "a3"), arrow("lb", "a4"), appear("ok")]),
        R("Look instead for the part that exists only once: one database, ++no replica, no failover++. That box is the risk.", [arrow("a1", "db"), arrow("a2", "db"), arrow("a3", "db"), arrow("a4", "db"), appear("risk"), tone("trap", "db")]),
      ], { source: "Portal Post-class HLD intro Q2 (options B and D)" }),
    S("c03-check", "check", "Check: the exam platform",
      spofStage(),
      [R("This is the real portal question. Point at each box and ask the SPOF question.")],
      { check: {
        prompt: "An online examination platform runs on four application servers behind a load balancer. All four servers depend on one database instance, which has no replica or failover mechanism. What is the main architectural risk?",
        options: [
          "The database can become a single point of failure.",
          "The application cannot use horizontal scaling.",
          "The load balancer must store every user session.",
          "Each application server must process identical requests.",
        ],
        answer: 0,
        why: "Four app servers already give the app tier fault tolerance: one can die and the others carry on. But every one of them needs the single database, which has no replica and no failover. If it dies, every request fails, so it is a single point of failure. The fix is a replica that can take over.",
        wrong: {
          1: "The four app servers behind a load balancer already are horizontal scaling. The risk is the lone box behind them.",
          2: "A load balancer only routes requests. Nothing in the setup makes it keep users' login data, and that is not the risk described.",
          3: "Servers behind a load balancer handle different requests. Nothing forces them to do identical work.",
        },
      }, source: "Portal Post-class HLD intro Q2 (portal shows no key; our answer per Practice Bank A.23)" }),
    S("c03-exam", "exam", "Exam line: single point of failure",
      st(code("l1", "SPOF = one box whose crash stops all", 500, 170),
        code("l2", "often: the one database, the one LB", 500, 270),
        code("l3", "fix: replicas, active + standby pair", 500, 370, { tone: "reason" })),
      [R("MCQs describe a setup and ask for \"the main risk\". Scan for the part that exists only once. [[Single point of failure: one component whose crash stops everything, often a lone database. Fix it with a replica or a standby pair.]]", [mark("l2")])]),
  ]);

// ===== c04 · Written answer: vertical vs horizontal =====
C("c04", "Written answer: vertical vs horizontal",
  "Demo written Q1: define both, say how each works, give an example of when to pick each, and name one limitation of each.",
  [
    S("c04-why", "why", "The paper asks it in words",
      st(code("q1", "Demo written Q1:", 500, 110, { tone: "exam" }),
        code("q2", "What is the difference between", 500, 200), code("q3", "vertical and horizontal scaling?", 500, 270),
        code("q4", "Give one limitation of each.", 500, 340),
        label("ai", "marked by an AI: terms, reasons, an example", 500, 460, { tone: "look", hidden: true })),
      [
        R("The demo paper asked this as a short written answer. You already know both ideas. Now you need to write them so a marker gives full marks."),
        R("The answer is marked by an AI (artificial intelligence) checker. It looks for the right terms, ==a reason for every claim== and an example. A bare list of keywords loses marks.", [appear("ai")]),
      ], { source: "Demo contest Section 3 Q1 (portal/demo-contest-coding-sections.md)" }),
    S("c04-build", "build", "Build the comparison, row by row",
      tb("vh", { hidden: allRowIds("vh") }),
      [
        R("Row 1, how. Vertical: one bigger machine. Horizontal: more machines behind a load balancer.", [appear(...rowIds("vh", "How"))]),
        R("Row 2, pros. Vertical is simple, with no code change. Horizontal grows almost without limit and survives a crash.", [appear(...rowIds("vh", "Pros"))]),
        R("Row 3, limits. Vertical: ceiling, cost, downtime, and a SPOF. Horizontal: user data must live in a shared place, and complexity grows.", [appear(...rowIds("vh", "Limit")), tone("trap", "Limit:Vertical (scale up)", "Limit:Horizontal (scale out)")]),
        R("Row 4, pick when. A quick fix tonight, or a database at 90% CPU: scale up. Ten times the traffic, or a must-survive-a-crash site: scale out.", [appear(...rowIds("vh", "Pick when"))]),
      ], { source: `${G} 2.1 table` }),
    S("c04-name", "name", "Name it: the four-step answer",
      st(code("s1", "1 · definition", 500, 120, H), code("s2", "2 · how it works", 500, 220, H),
        code("s3", "3 · example", 500, 320, H), code("s4", "4 · trade-off / limitation", 500, 420, H)),
      [
        R("Every HLD (high-level design) written answer in this paper fits one shape, the **four-step answer**: definition, how it works, an example, then the trade-off.", [appear("s1", "s2", "s3", "s4")]),
        R("For this question, step 4 is \"one limitation of each\". Write ==one limitation for each side==, by name, with its reason. Five to eight lines in total is enough.", [mark("s4")], YR("4 steps: kya hai, kaise chalta hai, example, trade-off. Har answer isi shape mein.")),
      ], { source: "pr_written.html (\"definition → how it works → example → trade-off\")" }),
    S("c04-exam1", "exam", "Model answer, steps 1 and 2",
      st(code("a1", "1 · vertical: bigger machine", 500, 110), code("a2", "    horizontal: more machines + LB", 500, 180),
        code("b1", "2 · vertical: no code change", 500, 300, H), code("b2", "    horizontal: LB + shared user data", 500, 370, H)),
      [
        R("Step 1, definition: \"Vertical scaling (scale up) makes one machine bigger: more CPU, RAM or a faster disk. Horizontal scaling (scale out) adds more machines behind a load balancer.\""),
        R("Step 2, how it works: \"Vertical needs no code change. Horizontal needs a load balancer, and servers that keep no user data, so any server can take any request.\" [[Both definitions first, then how each works.]]", [appear("b1", "b2")]),
      ], { source: "pr_written.html, demo written answer (vertical vs horizontal)" }),
    S("c04-exam2", "exam", "Model answer, steps 3 and 4",
      st(code("c1", "3 · 90% CPU tonight → scale up", 500, 110), code("c2", "    10× traffic → scale out", 500, 180),
        code("d1", "4 · vertical: ceiling, cost, SPOF", 500, 300, { tone: "trap", hidden: true }),
        code("d2", "    horizontal: complexity", 500, 370, { tone: "trap", hidden: true })),
      [
        R("Step 3, example: \"A database at 90% CPU that needs a fix tonight: upgrade it. Ten times the traffic, or a site that must survive a crash: add servers.\""),
        R("Step 4, one limitation each: \"Vertical has a hardware ceiling, steep cost, downtime to upgrade, and stays a single point of failure. Horizontal adds complexity: data consistency, network failures, operations work.\" [[Name one limit for each side.]]", [appear("d1", "d2")]),
      ], { source: "pr_written.html, demo written answer (vertical vs horizontal)" }),
  ]);

// ===== c05 · Stateful servers =====
C("c05", "Stateful servers and the session",
  "A stateful server keeps the user's session (login, cart) in its own memory, so the next request must come back to the same server; with taking turns, logins break.",
  [
    S("c05-why", "why", "Riya's shopping trip",
      st(reqChips(), box("lb", "LB", 300, 300), servers(),
        label("turns", "LB takes turns: A, B, C, A, B", 480, 568, { tone: "look", hidden: true })),
      [
        R("Meet Riya on a shopping site with three servers behind a load balancer. She sends five requests: log in, search, add a T-shirt, add a hoodie, view her cart.", [...lbArrows()]),
        R("The load balancer simply ==takes turns==: A, B, C, A, B. Each server works alone and keeps its own memory. Watch what happens to her login.", [appear("turns")]),
      ], { source: `${G} 2.2 worksheet trace (Riya)` }),
    S("c05-picture", "picture", "Picture it: the clerk who remembers you",
      st(chip("you", "you", 120, 300), box("k1", "counter 1", 480, 150), box("k2", "counter 2", 480, 300), box("k3", "counter 3", 480, 450),
        label("d1", "your file is in this drawer", 790, 150, { tone: "look", hidden: true }),
        label("d2", "\"who are you? fill the form\"", 790, 300, { tone: "trap", hidden: true })),
      [
        R("At an old-style bank, the clerk at counter 1 keeps your file in his own desk drawer. Only he knows your details.", [appear("d1"), trace("you", "k1")]),
        R("Next visit you are sent to counter 2. That clerk has never seen you: \"please fill the form again\". So you must always queue at counter 1, even when the other counters are free.", [trace("you", "k2"), appear("d2")]),
      ], { source: `${G} 2.2 (analogy: a bank with any-counter service)` }),
    S("c05-build", "build", "Run Riya's five requests",
      st(riyaMem()),
      [
        R("Request 1, log in, goes to A. A writes \"Riya is logged in\" into ==its own memory==.", [...lbArrows(), trace("q1", "lb", "sA"), push("memA", "login")]),
        R("Request 2, search, goes to B. B's memory has nothing about Riya, so B replies \"please log in\". The site is broken for her.", [trace("q2", "lb", "sB"), appear("status"), set("status", "B: please log in"), tone("trap", "q2", "status")]),
        R("Request 3 lands on C: same problem, so the T-shirt is not added. Request 4 is back on A, which knows her, so the hoodie goes into A's memory.", [trace("q3", "lb", "sC"), tone("trap", "q3"), trace("q4", "lb", "sA"), push("memA", "hoodie")]),
        R("Request 5, view cart, lands on B: \"please log in\" again. ++Only the machine holding her data can serve her++.", [trace("q5", "lb", "sB"), tone("trap", "q5"), set("status", "B, C, B: please log in"), mark("memA")]),
      ], { source: `${G} 2.2 ("Stateful, no stickiness: login lands on A. Request 2 goes to B → please log in. Broken.")` }),
    S("c05-name", "name", "Name it: session, stateful server",
      st(box("sess", "session = login + cart + …", 500, 130, H),
        box("sf", "stateful server", 500, 290, H), label("sfl", "keeps sessions in its own memory or disk", 500, 355, H),
        code("two", "fix: same server, or a shared place", 500, 480, { tone: "reason", hidden: true })),
      [
        R("The \"Riya is logged in\" note, together with her cart, is her **session**: the data about one user that must survive from one request to the next.", [appear("sess")]),
        R("A server that keeps sessions in its own memory or disk is a **stateful server**. It ties each user to that one machine.", [appear("sf", "sfl")], YR("stateful server = woh clerk jo file apni drawer mein rakhta hai.")),
        R("With stateful servers, taking turns breaks logins. Two ways out: always send Riya to A, or keep her session where every server can read it.", [appear("two")]),
      ], { source: `${G} 2.2` }),
    S("c05-exam", "exam", "Exam line: stateful servers",
      st(code("l1", "stateful = session in server memory", 500, 200),
        code("l2", "next request elsewhere → \"log in\"", 500, 300, { tone: "trap" })),
      [R("Questions describe \"the cart is kept in Server A's memory\" or \"the next request may reach any server\". Spot the stateful design first. [[A stateful server keeps the session in its own memory, so another server cannot serve that user.]]", [mark("l1")])]),
  ]);

// ===== c06 · Sticky sessions =====
C("c06", "Sticky sessions and the crash",
  "Sticky sessions pin a user to one server; if it crashes, the session and cart in its memory are lost, and load becomes uneven.",
  [
    S("c06-why", "why", "Quick fix: always send Riya to A",
      st(chip("riya", "Riya", 120, 300), box("lb", "LB", 320, 300), servers(560),
        label("pin", "always A", 750, 130, { tone: "look", hidden: true })),
      [
        R("The easy patch: tell the load balancer \"Riya always goes to Server A\". Then A's memory always holds her login and her cart, and every request finds them.", [arrow("riya", "lb"), arrow("lb", "sA"), appear("pin"), trace("riya", "lb", "sA")]),
        R("Logins work again. Many real sites start this way. It holds up nicely, right until ==something happens to Server A==.", [mark("sA")]),
      ], { source: `${G} 2.2 worksheet trace, part 2` }),
    S("c06-build", "build", "Pin Riya to A, then crash A",
      st(riyaMem()),
      [
        R("Requests 1 to 3 (log in, search, T-shirt) all go to A. A's memory holds her login and the T-shirt.", [arrow("lb", "sA"), trace("q1", "lb", "sA"), push("memA", "login"), trace("q2", "lb", "sA"), trace("q3", "lb", "sA"), push("memA", "T-shirt")]),
        R("Right after request 3, ==Server A crashes==. Its memory is wiped, and the login and T-shirt lived only there.", [tone("trap", "sA"), set("sA", "A ✗ down"), pop("memA", 2)]),
        R("Requests 4 and 5 land on B. B has never seen Riya: \"please log in\". She is logged out, and her T-shirt is gone.", [arrow("lb", "sB"), trace("q4", "lb", "sB"), trace("q5", "lb", "sB"), appear("status"), set("status", "logged out, cart lost"), tone("trap", "status", "q4", "q5")]),
        R("A second cost: A did all of Riya's work while B and C sat idle. Pin thousands of users and ++some servers overflow while others rest++.", [dim("sC"), set("status", "logged out, cart lost · load uneven")]),
      ], { source: `${G} 2.2 ("Sticky sessions, A crashes after request 3: requests 4–5 move to B → logged out, cart lost. Load is also uneven.")` }),
    S("c06-name", "name", "Name it: sticky sessions, session affinity",
      st(box("sticky", "sticky sessions = session affinity", 500, 100, H),
        label("how", "by a cookie, or by the user's IP address", 500, 165, H),
        code("p1", "server dies → session dies", 500, 290, { tone: "trap", hidden: true }),
        code("p2", "load becomes uneven", 500, 370, { tone: "trap", hidden: true }),
        code("p3", "adding/removing servers is harder", 500, 450, { tone: "trap", hidden: true })),
      [
        R("Pinning a user to one server is called **sticky sessions**, or **session affinity**. The load balancer uses a cookie, or the user's IP address (Internet Protocol address, the computer's number on the network).", [appear("sticky", "how")]),
        R("The problems: if that server dies, the session dies with it. Load becomes uneven. Adding servers and deploying new code get harder.", [appear("p1", "p2", "p3")], YR("sticky = ek server se chipak gaye; server gaya toh cart bhi gaya.")),
        R("So use sticky sessions only as a temporary or low-stakes fix, never for carts or logins that matter."),
      ], { source: `${G} 3.1; pr_written "What are sticky sessions and why are they a problem?"` }),
    S("c06-watch", "watchout", "Watch out: nobody else has a copy",
      st(box("sA", "Server A ✗", 160, 300, { tone: "trap" }),
        code("w1", "\"LB rebuilds the cart\" ✗", 590, 150, H),
        code("w2", "\"the cart moves to B\" ✗", 590, 260, H),
        code("w3", "\"DNS restores the cart\" ✗", 590, 370, H),
        label("only", "the only copy was in A's memory", 590, 470, { tone: "reason", hidden: true })),
      [
        R("In the exam the wrong options sound helpful. \"The load balancer rebuilds her cart\": !!a load balancer only routes traffic; it stores no carts!!.", [appear("w1")]),
        R("\"The cart moves to B\": nothing ever copied it there. \"DNS restores it\": DNS (Domain Name System) only turns names into IP addresses. ++The only copy lived in A's memory++.", [appear("w2", "w3", "only")]),
      ], { source: "Portal Contest Placement Q5 (options B, C, D)" }),
    S("c06-check", "check", "Check: Priya's cart",
      st(chip("priya", "Priya", 140, 300), box("lb", "LB", 340, 300), box("sA", "Server A", 600, 220), box("sB", "Server B", 600, 400),
        label("pin", "sticky: always A", 820, 220, { tone: "look" })),
      [R("This is the real placement question, with the instructor's key. Ask where the cart lived.")],
      { check: {
        prompt: "Priya's cart is kept in Server A's memory, and sticky sessions pin her to Server A. Server A crashes. What happens?",
        options: [
          "Her cart is lost",
          "The load balancer rebuilds her cart from its own memory",
          "Her cart moves to Server B",
          "DNS restores the cart",
        ],
        answer: 0,
        why: "The cart existed only in Server A's memory. Sticky sessions kept sending Priya to A, so no other server ever had a copy. When A dies, its memory and the cart die with it. The fix is to keep the session in a shared place that every server can read.",
        wrong: {
          1: "A load balancer only routes requests to servers. It stores no carts, so there is nothing for it to rebuild from.",
          2: "Nothing copied the cart to Server B. Her next request reaches B, but B has never seen her cart.",
          3: "DNS (Domain Name System) only maps names to IP addresses. It knows nothing about carts.",
        },
      }, source: "Portal Contest Placement Q5 (instructor key: A)" }),
    S("c06-exam", "exam", "Exam line: sticky sessions",
      st(code("l1", "sticky = pinned to one server", 500, 170),
        code("l2", "crash → session + cart lost", 500, 270, { tone: "trap" }),
        code("l3", "also: uneven load, harder scaling", 500, 370)),
      [R("\"Sticky sessions\" plus \"server crashes\" in an MCQ means the data in that server's memory is gone. [[Sticky sessions pin a user to one server; if it dies, the session and cart in its memory are lost, and load becomes uneven.]]", [mark("l2")])]),
  ]);

// ===== c07 · Stateless servers and a shared session store =====
const storeStage = () => st(
  reqChips(), box("lb", "LB", 300, 300), servers(),
  box("store", "shared store", 800, 300),
  label("cart", "", 855, 460, { w: 270, hidden: true }),
  stack("sess", "", 795, 555, 390));
C("c07", "Stateless servers and a shared session store",
  "A stateless server keeps no user data between requests; sessions go to a shared store (Redis or Memcached, replicated), a database or a signed JWT, so any server can serve any request.",
  [
    S("c07-why", "why", "Take the data out of the servers",
      st(box("sA", "Server A", 220, 160), box("sB", "Server B", 500, 160), box("sC", "Server C", 780, 160),
        box("place", "one shared place for user data", 500, 380, H)),
      [
        R("Pinning Riya to one server ties her data to that machine's fate. A better idea: take her session out of the servers entirely."),
        R("Put it in ==one shared place== that every server can read and write. Then the servers keep nothing about her, and any of them can serve any of her requests.", [appear("place"), arrow("sA", "place"), arrow("sB", "place"), arrow("sC", "place")]),
      ], { source: `${G} 2.2` }),
    S("c07-picture", "picture", "Picture it: the shared file cabinet",
      st(box("k1", "clerk 1", 220, 130), box("k2", "clerk 2", 500, 130), box("k3", "clerk 3", 780, 130),
        box("cab", "shared file cabinet", 500, 400)),
      [
        R("A modern bank keeps your file in one shared cabinet behind the counters. Any free clerk walks over, reads your file, helps you and puts it back.", [arrow("k1", "cab"), arrow("k2", "cab"), arrow("k3", "cab"), trace("k2", "cab")]),
        R("If clerk 1 goes home sick, clerk 3 serves you with the very same file. ++The clerks remember nothing; the cabinet remembers everything++.", [dim("k1"), trace("k3", "cab")]),
      ], { source: `${G} 2.2; Practice Bank A.23 ("your file is in a shared cabinet")` }),
    S("c07-build", "build", "Run Riya again with a shared store",
      storeStage(),
      [
        R("Same requests, same turns, but no server keeps Riya's data. Request 1 lands on A, which writes her login into the shared store.", [...lbArrows(), arrow("sA", "store"), arrow("sB", "store"), arrow("sC", "store"), trace("q1", "lb", "sA", "store"), push("sess", "login")]),
        R("Request 2 lands on B, which reads her login from the store. Request 3 lands on C, which adds the T-shirt to the store.", [trace("q2", "lb", "sB", "store"), trace("q3", "lb", "sC", "store"), push("sess", "T-shirt")]),
        R("Request 4 lands on A and adds the hoodie. Request 5 lands on B and shows ==T-shirt and hoodie==. All five work.", [trace("q4", "lb", "sA", "store"), push("sess", "hoodie"), trace("q5", "lb", "sB", "store"), appear("cart"), set("cart", "cart: T-shirt + hoodie ✓"), tone("reason", "cart")]),
        R("Now crash Server A. ++Nothing about Riya is lost++: A held nothing, and B or C read the same store.", [tone("trap", "sA"), set("sA", "A ✗ down"), mark("sess")]),
      ], { source: `${G} 2.2 ("Shared Redis store: every server reads the session from Redis → all 5 requests work, cart shows both items.")` }),
    S("c07-name", "name", "Name it: stateless server, session store, Redis, JWT",
      st(box("sl", "stateless server: keeps no user data", 500, 90, H),
        box("ss", "session store: Redis / Memcached", 500, 220, H),
        box("db", "or a database", 500, 330, H),
        box("jwt", "or a signed token: JWT", 500, 440, H)),
      [
        R("A server that keeps no user data in its own memory between requests is a **stateless server**. Each request brings or fetches what it needs.", [appear("sl")]),
        R("The shared place is a **session store**, usually **Redis** or Memcached: very fast in-memory stores of keys and values. A database also works.", [appear("ss", "db")], YR("stateless = server bhool jaata hai, store yaad rakhta hai.")),
        R("A third option: the server signs the session into a token, a **JWT** (JSON Web Token; JSON is JavaScript Object Notation). The client sends it with every request.", [appear("jwt")]),
      ], { source: `${G} 2.2 ("Redis / Memcached, a database, or a signed token (JWT)")` }),
    S("c07-watch", "watchout", "Watch out: not \"no data\", and the store can fail",
      st(box("sv", "app server", 220, 160), box("store", "session store", 700, 160),
        code("w1", "stateless ≠ no data", 460, 300, { tone: "trap", hidden: true }),
        box("rep", "store replica", 700, 470, H),
        label("spof", "the store is the new SPOF", 700, 380, { tone: "trap", hidden: true })),
      [
        R("!!Stateless does not mean \"no data\"!!. The data still exists. It simply lives outside the app server: in the session store, a database, or a token the client carries.", [arrow("sv", "store"), appear("w1")]),
        R("Now every server depends on the store. It has become the new single point of failure. ++Run it with replicas++, so a copy takes over if the main store dies.", [appear("spof", "rep"), arrow("store", "rep")]),
      ], { source: `${G} 2.2 ("Stateless does not mean no data"; "New single point of failure = Redis → run it with replicas")` }),
    S("c07-check", "check", "Check: any of three servers",
      st(chip("user", "user", 120, 300), box("lb", "LB", 320, 300), servers(580), label("q", "next request: any server", 820, 300, { tone: "look" })),
      [R("A real portal question. Which design lets any server handle the next request?")],
      { check: {
        prompt: "A shopping application has three application servers behind a load balancer. A user's next request may reach any of these servers. Which design allows the application to handle the request without depending on which server handled the previous request?",
        options: [
          "Keep the user's cart only in the memory of the first server.",
          "Send every request to the server with the highest CPU usage.",
          "Store the cart in a shared session store accessible to all servers.",
          "Restart all servers whenever a user submits a new request.",
        ],
        answer: 2,
        why: "If any server may get the next request, no server can be the only one holding the cart. Put the cart in a shared session store such as Redis, which every server reads and writes. Then the servers are stateless, and the load balancer can send the request anywhere.",
        wrong: {
          0: "That is the stateful design. The next request may reach a different server, which has no cart.",
          1: "Picking the busiest server makes things slower, and it still does not give other servers the cart.",
          3: "Restarting wipes server memory and breaks every user. It solves nothing.",
        },
      }, source: "Portal Post-class HLD intro Q3 (portal shows no key; our answer per Practice Bank A.23)" }),
    S("c07-exam1", "exam", "Model answer: why stateless? Steps 1 and 2",
      st(code("q", "Demo written Q5: why stateless?", 500, 70, { tone: "exam" }),
        code("a1", "1 · keeps no user data between requests", 500, 180),
        code("b1", "2 · any server takes any request:", 500, 290, H),
        code("b2", "    LB spreads freely, add/remove", 500, 360, H),
        code("b3", "    servers, a crash loses nothing", 500, 430, H)),
      [
        R("Demo written Q5 asks: why should application servers be stateless, and where does session data go instead? Step 1, definition: \"A stateless app server keeps no user-specific data in its own memory or disk between requests.\""),
        R("Step 2, why: \"So any server can handle any request. The load balancer spreads traffic freely, servers can be added or removed, and a crash or deploy loses no sessions.\" [[Say what it is, then why it helps.]]", [appear("b1", "b2", "b3")]),
      ], { source: "Demo contest Section 3 Q5; model answer pr_written.html" }),
    S("c07-exam2", "exam", "Model answer: where the session goes. Steps 3 and 4",
      st(code("c1", "3 · stateful: A dies → logged out,", 500, 110), code("c2", "    cart lost", 500, 175),
        code("d1", "4 · Redis/Memcached (replicated),", 500, 300, { tone: "reason", hidden: true }),
        code("d2", "    a database, or a signed JWT", 500, 365, { tone: "reason", hidden: true }),
        code("d3", "    cost: extra hop; replicate store", 500, 430, { tone: "trap", hidden: true })),
      [
        R("Step 3, example: \"With stateful servers, a user is tied to one machine. If Server A dies, she is logged out and loses her cart, and load becomes uneven.\""),
        R("Step 4, where it goes: \"Session data goes to a shared store such as Redis or Memcached (replicated), a database, or a signed JWT the client sends. Trade-off: an extra network call, and the store must be replicated.\" [[Name the store, and its trade-off.]]", [appear("d1", "d2", "d3")]),
      ], { source: "Demo contest Section 3 Q5; model answer pr_written.html" }),
  ]);

// ===== c08 · Autoscaling =====
const CAP = 100; // req/s per server (new example)
const asStage = (visible, traffic, cpu) => st(
  code("load", `traffic ${traffic} req/s`, 500, 70),
  ...[1, 2, 3, 4, 5, 6].map((i) => box(`v${i}`, `S${i}`, 150 + (i - 1) * 140, 200, i > visible ? H : {})),
  code("cpu", `average CPU ${cpu}%`, 500, 330),
  label("rule", "add above 70% · remove below 35%", 500, 420, { tone: "look" }),
  label("lims", `min 2 · max 6 · ${CAP} req/s per server`, 500, 470),
  label("note", "", 500, 545, { w: 560, hidden: true }));
C("c08", "Autoscaling under traffic spikes",
  "Autoscaling adds servers when a metric crosses a threshold (CPU > 70%) and removes them when it falls, within a min and max, with a cooldown; it needs stateless servers, an LB with health checks and a fast-booting image; new servers take minutes, so pre-scale for known events, and the database does not autoscale.",
  [
    S("c08-why", "why", "A sale at 12:00",
      st(code("t", "usual: 120 req/s", 500, 120), code("t2", "12:00 sale: 240 req/s", 500, 220, { tone: "trap", hidden: true }),
        label("idle", "keep sale-size servers all day? you pay for idle machines", 500, 360, { hidden: true })),
      [
        R("Your canteen app usually gets 120 requests per second (req/s). Two servers handle that easily. At 12:00 a flash sale starts and traffic ==doubles to 240 req/s==.", [appear("t2")]),
        R("You could run enough servers for the sale all day long. But then you pay for idle machines most of the time. You want servers that come and go with the traffic, without a person pressing buttons.", [appear("idle")]),
      ], { source: `${G} 2.3 (new example numbers)` }),
    S("c08-picture", "picture", "Picture it: extra waiters on a busy night",
      st(box("mgr", "manager watches the queue", 500, 110),
        chip("w1", "waiter", 260, 280), chip("w2", "waiter", 420, 280), chip("w3", "waiter", 580, 280, H), chip("w4", "waiter", 740, 280, H),
        label("rules", "never fewer than 2 · never more than 6 · wait between changes", 500, 430, { tone: "look", hidden: true })),
      [
        R("A restaurant manager watches the queue at the door. When it grows long, she calls in extra waiters. When the room is quiet, she sends some home.", [appear("w3", "w4")]),
        R("She keeps simple rules: never fewer than 2 waiters, never more than 6. After each change she waits a few minutes before deciding again, so she does not panic at every small rush.", [appear("rules")]),
      ], { source: `${G} 2.3 (analogy)` }),
    S("c08-build1", "build", "Traffic doubles: servers are added",
      asStage(2, 120, 60),
      [
        R("Each server handles 100 req/s. Two servers, 120 req/s: average CPU = 120 ÷ 200 = 60%. The rules: add a server above 70%, remove one below 35%, keep between 2 and 6 servers.", [mark("rule")]),
        R("12:00: traffic jumps to 240 req/s. Two servers would need 240 ÷ 200 = 120% of their capacity: overloaded. The add rule fires. One server joins: 240 ÷ 300 = 80%.", [set("load", "traffic 240 req/s"), set("cpu", "demand 120%: overloaded"), tone("trap", "cpu"), appear("v3"), set("cpu", "average CPU 80%")]),
        R("80% is still above 70%. After a short wait, one more server joins: 240 ÷ 400 = ==60%==, under 70%, so adding stops at 4 servers.", [appear("v4"), set("cpu", "average CPU 60%"), tone("reason", "cpu")]),
      ], { source: `${G} 2.3 ("CPU > 70%"; numbers are a new example)` }),
    S("c08-build2", "build", "The sale ends: servers are removed",
      asStage(4, 240, 60),
      [
        R("The sale ends and traffic falls to 100 req/s. Four servers: 100 ÷ 400 = 25%, below 35%, so one is removed. Three servers: 100 ÷ 300 ≈ 33%, still below 35%, so another goes.", [set("load", "traffic 100 req/s"), set("cpu", "average CPU 25%"), hide("v4"), set("cpu", "average CPU 33%"), hide("v3")]),
        R("Two servers: 100 ÷ 200 = 50%. That is inside the band, and 2 is the minimum anyway. The group settles. ++You paid for four servers only while the sale needed them++.", [set("cpu", "average CPU 50%"), tone("reason", "cpu")]),
        R("One catch. Each new server must start up, load the app and pass a quick \"are you alive?\" test before it gets traffic. That takes minutes, not seconds.", [appear("note"), set("note", "new server: boot + load app + alive test = minutes")]),
      ], { source: `${G} 2.3 ("new servers take minutes to boot")` }),
    S("c08-name", "name", "Name it: autoscaling, threshold, cooldown",
      st(box("as", "autoscaling group: min 2 · max 6", 500, 90, H),
        code("th", "threshold: CPU > 70%, queue, latency", 500, 210, H),
        code("cd", "cooldown: wait after each change", 500, 300, H),
        code("need", "needs: stateless + LB + fast image", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Adding and removing servers automatically by rule is **autoscaling**. The servers form an autoscaling group with a minimum and a maximum count.", [appear("as")]),
        R("The trigger value is the **threshold**: CPU above 70%, a long request queue, or high latency. The wait after each change is the **cooldown**, so the group does not flap up and down.", [appear("th", "cd")], YR("autoscaling = bheed badhi toh waiter bulao, kam hui toh ghar bhejo.")),
        R("It needs stateless servers, a load balancer that checks new servers are healthy, and a machine image that boots fast.", [appear("need")]),
      ], { source: `${G} 2.3 ("You set min, max and a cooldown"; "Requires stateless servers, a load balancer with health checks, and a fast-booting image")` }),
    S("c08-watch", "watchout", "Watch out: not instant, and the database does not grow",
      st(code("spike", "12:00 spike → servers ready 12:03", 500, 110, { tone: "trap" }),
        code("pre", "known event? add servers at 11:50", 500, 210, { tone: "reason", hidden: true }),
        box("db", "one database", 500, 380, { tone: "trap", hidden: true }),
        label("next", "next bottleneck: cache, read replicas, sharding", 500, 460, { hidden: true })),
      [
        R("!!New servers take minutes to boot!!, so a spike at exactly 12:00 hits before they arrive. For a known event, add servers before it starts (pre-scale). Put a queue in front of slow work.", [appear("pre")]),
        R("Also, autoscaling grows the app servers, not the database. ++The database becomes the next bottleneck++. Fix it with a cache, read replicas or sharding (blocks 08 and 10).", [appear("db", "next")]),
      ], { source: `${G} 2.3 limits` }),
    S("c08-check", "check", "Check: the 18:00 ticket rush",
      st(code("t", "tickets open 18:00 sharp", 500, 180), code("b", "new server boots in 3 minutes", 500, 280),
        code("s", "first minutes: very slow", 500, 380, { tone: "trap" })),
      [R("The rush comes at a known time, and new servers are slow to arrive.")],
      { check: {
        prompt: "A ticket site's autoscaling adds a server when average CPU passes 70%. Each new server takes 3 minutes to boot. Concert tickets go on sale at exactly 18:00, and every time the site is very slow for the first few minutes. Which change fixes this best?",
        options: [
          "Add servers shortly before 18:00 (pre-scale), because the time is known",
          "Raise the maximum number of servers in the group",
          "Switch the load balancer to sticky sessions",
          "Replace the cooldown with a longer one",
        ],
        answer: 0,
        why: "The servers do arrive, just 3 minutes late, because booting takes time and autoscaling only reacts after CPU is already high. The sale time is known, so start the extra servers before 18:00. That is pre-scaling, the guide's fix for known events.",
        wrong: {
          1: "The group never hits its maximum here. The problem is the boot delay, not the ceiling on server count.",
          2: "Sticky sessions pin users to servers. They add no capacity and make load more uneven.",
          3: "A longer cooldown makes the group wait even longer before adding the next server.",
        },
      }, source: "new (guide HLD 2.3 limits)" }),
    S("c08-exam", "exam", "Exam line: autoscaling",
      st(code("l1", "rule: CPU > 70% → add; low → remove", 500, 150),
        code("l2", "min · max · cooldown", 500, 240),
        code("l3", "needs stateless + LB + health checks", 500, 330, { tone: "reason" }),
        code("l4", "limits: boot minutes; database", 500, 420, { tone: "trap" })),
      [R("A likely written variant: \"Autoscaling: how, and its limits?\" [[Autoscaling adds servers when a metric such as CPU crosses a threshold. It removes them when load drops, within a min and max. It needs stateless servers behind a load balancer. Limits: boot takes minutes, so pre-scale; the database does not autoscale.]]", [mark("l4")])]),
  ]);

// ===== c09 · Recap and the exam card =====
C("c09", "Recap and the exam card",
  "Vertical vs horizontal, SPOF, stateful vs stateless, sticky sessions, the shared session store and autoscaling: the standard horizontal tier.",
  [
    S("c09-recap1", "recap", "Recap: growing a system",
      st(code("r1", "scale up: bigger box, ceiling, 1 machine", 500, 100), code("r2", "scale out: more boxes + LB", 500, 190),
        code("r3", "SPOF: the box that exists only once", 500, 280), code("r4", "fix SPOF: replica, standby pair", 500, 370),
        code("r5", "autoscaling: threshold, min, max, cooldown", 500, 460)),
      [R("Scale up gives one bigger machine: simple, but it has a ceiling, costs more and more, needs downtime and can still fail alone. Scale out adds machines behind a load balancer: near-unlimited and fault tolerant, but more complex. A single point of failure is the part that exists only once; give it a replica. Autoscaling adds and removes servers by threshold, but new servers take minutes and the database does not grow with them.")]),
    S("c09-recap2", "recap", "Recap: where the session lives",
      st(code("r1", "stateful: session in server memory", 500, 100), code("r2", "sticky: pinned; crash → cart lost", 500, 190, { tone: "trap" }),
        code("r3", "stateless: session in a shared store", 500, 280, { tone: "reason" }), code("r4", "Redis / Memcached / DB / JWT", 500, 370),
        code("r5", "store = new SPOF → replicas", 500, 460)),
      [R("A stateful server keeps the session in its own memory, so taking turns breaks logins. Sticky sessions pin the user to one server: a crash loses the cart, and load becomes uneven. Stateless servers keep no user data; the session lives in Redis, Memcached, a database or a JWT. Then any server serves any request. Replicate the store. Stateless servers, a shared store, a load balancer and autoscaling make the standard horizontal tier.")]),
    S("c09-exam", "exam", "Exam card: what the paper asks from scaling",
      st(code("e1", "written: vertical vs horizontal + 1 limit each", 500, 90, { tone: "exam" }),
        code("e2", "written: why stateless? where do sessions go?", 500, 180, { tone: "exam" }),
        code("e3", "MCQ: sticky + crash → cart lost", 500, 280), code("e4", "MCQ: one DB, no replica → SPOF", 500, 360),
        code("e5", "MCQ: any server next → shared store", 500, 440), code("e6", "Practice Bank pattern A.23", 500, 530, { tone: "look" })),
      [
        R("Two of the ten demo written questions come from this block: vertical vs horizontal with one limitation each, and why servers should be stateless. Write both in the four-step shape. [[Expect MCQs on sticky sessions and crashes, the lone database as a SPOF, and the shared session store.]]"),
        R("For more practice, open the three PDFs linked on the finish screen. In the Practice Bank, this block is pattern A.23, with its solved question. The Syllabus & Exam Guide has the full theory, and the Coding Guide the coding round."),
      ]),
  ]);

// ---------- glossary ----------
const glossary = {
  "CPU": "Central processing unit: the processor that does a computer's work. \"CPU 95%\" means it is busy 95% of the time.",
  "RAM": "Random access memory: a computer's fast working memory. It is wiped when the machine crashes or restarts.",
  "GB": "Gigabyte: a unit of memory or storage, about a billion bytes.",
  "req/s": "Requests per second: how many requests reach a system each second.",
  "IP address": "Internet Protocol address: the number that identifies a computer on the network.",
  "DNS": "Domain Name System: the internet's directory; it turns a name like chaichain.in into an IP address.",
  "MCQ": "Multiple choice question.",
  "AI": "Artificial intelligence. The demo paper's written answers are marked by an AI checker.",
  "HLD": "High-level design: the big boxes of a system (servers, load balancers, caches, databases) and how they connect.",
  "JSON": "JavaScript Object Notation: a common text format for data, like {\"user\": \"riya\"}.",
  "Memcached": "A fast in-memory key-value store, like Redis, often used for sessions and caching.",
  "vertical scaling": "Making one machine bigger: more CPU, RAM or a faster disk. Simple, but it has a hardware ceiling, cost rises faster than power, upgrades need downtime, and it is still one machine.",
  "scale up": "Another name for vertical scaling: grow the one machine.",
  "horizontal scaling": "Adding more machines behind a load balancer. Near-unlimited and fault tolerant, but it needs servers that keep no user data and adds complexity.",
  "scale out": "Another name for horizontal scaling: add more machines.",
  "load balancer": "LB: the box in front of the servers that spreads requests across them and stops sending to dead ones (block 07).",
  "fault tolerance": "The system keeps working when one part fails, because other parts take over.",
  "single point of failure": "SPOF: one component whose failure takes the whole system down, e.g. a lone database with no replica.",
  "replica": "An up-to-date copy of a database (or other component) on another machine, ready to take over.",
  "four-step answer": "The shape of every HLD written answer: definition → how it works → example → trade-off.",
  "session": "The data about one user that must survive from one request to the next: login, cart and so on.",
  "stateful server": "A server that keeps users' sessions in its own memory or disk, so the user is tied to that one machine.",
  "sticky sessions": "The load balancer pins a user to one server (by cookie or IP address) so an in-memory session keeps working. If that server dies, the session is lost.",
  "session affinity": "Another name for sticky sessions.",
  "stateless server": "A server that keeps no user data in its own memory between requests; the session lives in a shared store, a database or a token, so any server can serve any request.",
  "session store": "A shared place, usually Redis or Memcached (replicated), where every server reads and writes sessions.",
  "Redis": "A very fast in-memory key-value store, the usual choice for a shared session store and for caching.",
  "JWT": "JSON Web Token: a signed token holding the session, which the client sends with every request.",
  "autoscaling": "Automatically adding servers when a metric crosses a threshold and removing them when it falls, within a min and max count.",
  "threshold": "The value that triggers an autoscaling action, e.g. average CPU above 70%.",
  "cooldown": "The wait after an autoscaling change before the next decision, so the group does not flap up and down.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "HLD 2 · Scaling", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
