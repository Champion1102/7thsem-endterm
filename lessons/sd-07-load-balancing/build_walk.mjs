// Generates walk.json for System Design block 07, HLD 3 · Load balancing
// (walkthrough v2, research/walkthrough-v2/spec.md §7 and research/system-design/walk-brief.md).
// Edit this file, then run:  node lessons/sd-07-load-balancing/build_walk.mjs
// and check with:            node lessons/sd-07-load-balancing/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Every number is recomputed in verify_walk.mjs.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), stack = E("stack");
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
const unmark = (...ids) => ({ do: "unmark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const push = (stk, t, id) => (id ? { do: "push", stack: stk, text: t, id } : { do: "push", stack: stk, text: t });
const pop = (stk, count) => (count && count > 1 ? { do: "pop", stack: stk, count } : { do: "pop", stack: stk });

const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };

// Session routing (new example): 8 players with hash values 0–99, 4 servers → 5 servers.
// hash % 4 vs hash % 5: verify_walk.mjs recomputes every cell.
export const PLAYERS = [13, 24, 33, 41, 58, 66, 77, 96];
T("mod", ["% 4 (4 servers)", "% 5 (5 servers)", "moves?"],
  PLAYERS.map((h) => [`hash ${h}`, String(h % 4), String(h % 5), h % 4 === h % 5 ? "stays" : "moves"]),
  { corner: "player" });
T("roles", ["sits in front of", "main job"], [
  ["forward proxy", "clients", "hides the clients"],
  ["reverse proxy", "servers", "one address, decrypt, cache"],
  ["load balancer", "copies of one service", "spread load, skip dead ones"],
  ["API gateway", "many services", "auth, rate limit, route"],
], { corner: "component" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Guide p5 HLD 3";

// The standard "farm": an incoming queue, the load balancer, three servers, each with a tray of requests.
const ROWS = { A: 180, B: 300, C: 420 };
const farm = ({ incoming = "", inW = 560, front = "load balancer", trays = { A: "", B: "", C: "" }, counts = false, extra = [] } = {}) => [
  label("in-l", "incoming", 120, 60),
  stack("in", incoming, 560, 60, { w: inW }),
  box("lb", front, 130, 300),
  ...["A", "B", "C"].map((s) => box(`s${s}`, `Server ${s}`, 360, ROWS[s])),
  ...["A", "B", "C"].map((s) => stack(`q${s}`, trays[s], 700, ROWS[s], { w: 440 })),
  ...(counts ? ["A", "B", "C"].map((s) => label(`n${s}`, "", 700, ROWS[s] + 50, { w: 300, hidden: true })) : []),
  ...extra,
];
const serverArrows = () => [arrow("lb", "sA"), arrow("lb", "sB"), arrow("lb", "sC")];
// one dispatch: the request leaves the queue, the balancer and the server light up, the chip lands in that tray
const send = (srv, chipText, id) => [pop("in"), trace("lb", `s${srv}`), push(`q${srv}`, chipText, id)];

// ===== c01 · What a load balancer does =====
C("c01", "What a load balancer does",
  "A load balancer is the single public entry point: it spreads requests across servers, runs health checks and skips dead servers; it is itself a SPOF, so run an active-standby pair.",
  [
    S("c01-why", "why", "Three servers, but one address",
      st(chip("users", "users", 90, 300),
        box("one", "Server A", 420, 300), box("two", "Server B", 420, 160, H), box("three", "Server C", 420, 440, H),
        label("hot", "too slow on sale day", 420, 370, { tone: "trap" }),
        code("addr", "shop.in", 760, 300, H), label("addr-l", "the one address users know", 760, 360, H)),
      [
        R("Your shop app runs on one server. On sale day ten times more users arrive, and the single server slows to a crawl. In block 06 you learnt the cure: add more servers. That is scaling out.", [arrow("users", "one")]),
        R("So now there are three servers. But users only know ==one web address==, `shop.in`, and that name points to one machine. ++Who decides which of the three servers gets each request?++ Something must stand in front.", [hide("hot"), appear("two", "three", "addr", "addr-l")]),
      ], { source: `${G} (HLD 3 intro); block 06 (scaling out)` }),
    S("c01-picture", "picture", "Picture it: the host at the restaurant door",
      st(chip("g1", "guests", 100, 300), box("host", "host at the door", 380, 300),
        box("t1", "table 1", 720, 150), box("t2", "table 2", 720, 300), box("t3", "table 3 (broken)", 720, 450, { tone: "trap", hidden: true }),
        label("free", "seats you at a free table", 380, 380)),
      [
        R("Think of a busy restaurant. Guests do not walk to any table they like. They stop at ==the host at the door==. The host looks at the tables and seats each guest at a free one.", [arrow("g1", "host"), arrow("host", "t1"), arrow("host", "t2")]),
        R("If a table has a broken chair, the host ++simply stops seating people there++. Guests never see the mess at the back. They only ever deal with the host, the one entry to the whole restaurant.", [appear("t3")], YR("guest seedha table pe nahi jaata; host decide karta hai.")),
      ], { source: `${G} (analogy: the host at a restaurant door)` }),
    S("c01-build", "build", "Put a box in front of the servers",
      st(chip("users", "users", 90, 300), box("front", "front box", 340, 300),
        code("pub", "shop.in", 340, 210),
        box("sA", "Server A", 640, 150), box("sB", "Server B", 640, 300), box("sC", "Server C", 640, 450),
        label("pA", "10.0.0.1", 860, 150, H), label("pB", "10.0.0.2", 860, 300, H), label("pC", "10.0.0.3", 860, 450, H),
        label("dead", "no reply: skipped", 860, 520, { tone: "trap", hidden: true }),
        box("spare", "standby copy", 340, 450, H)),
      [
        R("We put one box in front. `shop.in` now points to it, so ==every request enters here==: the single public entry point.", [arrow("users", "front")]),
        R("It passes each request to one server. The servers have private Internet Protocol (IP) addresses, like `10.0.0.1`, that users never see.", [arrow("front", "sA"), arrow("front", "sB"), arrow("front", "sC"), appear("pA", "pB", "pC")]),
        R("Every few seconds it also asks each server, \"are you alive?\" A server that does not reply ++gets no more requests++.", [tone("trap", "sC"), appear("dead")]),
        R("Now the front box is a single point of failure (SPOF): if it dies, everything stops. So a ==standby copy== waits to take over.", [appear("spare"), mark("front")]),
      ], { source: `${G} (LB spreads requests, health checks, single public entry point, active-standby pair)` }),
    S("c01-name", "name", "Name it: load balancer, active-standby pair",
      st(box("lb", "load balancer (LB)", 330, 220, H), box("sb", "standby LB", 330, 420, H),
        code("j1", "1. spread requests", 720, 130), code("j2", "2. one public entry", 720, 230, H),
        code("j3", "3. skip dead servers", 720, 330, H), code("j4", "4. hide the servers", 720, 430, H)),
      [
        R("The front box is a **load balancer**, often written LB. It spreads incoming requests across a pool of servers so that no single server is overloaded.", [appear("lb")]),
        R("It is the single public entry point, it stops using dead servers, and it hides the servers' private addresses.", [appear("j2", "j3", "j4")]),
        R("One load balancer is a SPOF, so real systems run an **active-standby pair**: one works, an identical one waits and takes over if it fails.", [appear("sb"), arrow("lb", "sb", "takes over")], YR("LB khud bhi gir sakta hai, isliye uska standby jodi mein rakho.")),
      ], { source: `${G}; Practice Bank A.24` }),
    S("c01-exam", "exam", "Exam line: the load balancer's jobs",
      st(code("e1", "spread load across servers", 500, 150), code("e2", "single public entry point", 500, 250),
        code("e3", "skip dead servers", 500, 350), code("e4", "itself a SPOF → standby pair", 500, 450, { tone: "trap" })),
      [
        R("In the paper the load balancer appears inside many answers. Its jobs in one breath: [[spread requests across servers, be the single public entry point, skip dead servers]]. Whenever you draw one in a design, add the line \"run it as an active-standby pair\". That shows you know the balancer is a single point of failure too.", [mark("e4")]),
      ], { source: "Demo written Q1, Q2; HLD diagram question" }),
  ]);

// ===== c02 · Round robin =====
const IN8 = "R8 R7 R6 R5 R4 R3 R2 R1";
C("c02", "Round robin",
  "Round robin sends requests in turn, A, B, C, A, B, C …; 8 requests over 3 servers give A = 3, B = 3, C = 2. It assumes identical servers and similar short requests.",
  [
    S("c02-why", "why", "Eight requests, three servers",
      st(farm({ incoming: IN8 })),
      [
        R("Eight requests, R1 to R8, are waiting at the load balancer. Three identical servers wait behind it. The balancer needs a rule to pick a server for each request.", [mark("lb")]),
        R("The simplest rule needs ==no information at all== about the servers. It does not ask how busy they are. It just ++takes turns++, like dealing cards around a table.", serverArrows()),
      ], { source: `${G} (simulation: 8 requests over A, B, C)` }),
    S("c02-build", "build", "Deal the requests in turn",
      st(farm({ incoming: IN8, counts: true, extra: [code("order", "A B C A B C A B", 500, 545, H)] })),
      [
        R("R1 goes to A, R2 to B, R3 to C. One each. The turn now comes back to A.", [...send("A", "R1"), ...send("B", "R2"), ...send("C", "R3")]),
        R("R4 to A, R5 to B, R6 to C. The balancer never looks inside a server. It only remembers ==whose turn is next==.", [...send("A", "R4"), ...send("B", "R5"), ...send("C", "R6")]),
        R("R7 to A and R8 to B. The queue is empty before C's turn comes. The order: A B C A B C A B.", [...send("A", "R7"), ...send("B", "R8"), appear("order")]),
        R("Count the trays: ++A = 3, B = 3, C = 2++. Eight does not divide by three, so the first two get one extra.", [set("nA", "A: 3 requests"), set("nB", "B: 3 requests"), set("nC", "C: 2 requests"), appear("nA", "nB", "nC")]),
      ], { source: `${G} ("8 requests, round robin over A, B, C → A B C A B C A B → A=3, B=3, C=2")` }),
    S("c02-name", "name", "Name it: round robin",
      st(code("rr", "A → B → C → A → B → C …", 500, 150),
        code("good", "best: identical servers, short similar requests", 500, 280, { tone: "reason", hidden: true }),
        code("blind", "never looks at how busy a server is", 500, 400, { tone: "trap", hidden: true })),
      [
        R("Taking turns in a fixed circle is called **round robin**. It is the default rule of most load balancers: simple, and it needs no information about the servers.", [mark("rr")]),
        R("It works best when the servers are identical and the requests are ++short and similar++, like small page loads.", [appear("good")]),
        R("Its weakness: !!it never checks how busy a server is!!. The next two concepts fix this, for unequal servers and for unequal requests.", [appear("blind")], YR("round robin = bari bari se, bina dekhe ki server kitna busy hai.")),
      ], { source: `${G} (table: round robin, best when identical servers, similar short requests)` }),
    S("c02-watch", "watchout", "Watch out: equal turns are not equal work",
      st(box("big", "Server A: 16-core", 260, 200), box("small", "Server B: 4-core", 260, 400),
        code("rrA", "gets 50%", 640, 200), code("rrB", "gets 50%", 640, 400, { tone: "trap" }),
        label("over", "4 times weaker, same share", 640, 470, { tone: "trap", hidden: true })),
      [
        R("Round robin gives every server the same number of requests. That is fair only if the servers are equal. Here Server A has 16 processor cores and Server B only 4.", []),
        R("Both still get half the traffic. !!B drowns while A sits half empty!!. A machine four times weaker carries the same share. The fix is to give each server turns in proportion to its power, which comes next.", [appear("over"), mark("rrB")]),
      ], { source: `${G} (weighted round robin: servers of different power, 16-core vs 4-core)` }),
    S("c02-check", "check", "Check: count the turns",
      st(farm({ incoming: "R10 R9 R8 R7 R6 R5 R4 R3 R2 R1", inW: 640 })),
      [R("Use the same rule you just watched: turns go A, B, C, then back to A.")],
      { check: {
        prompt: "A load balancer uses round robin over Servers A, B and C, starting at A. Ten requests arrive. How many requests does Server A receive?",
        options: ["3", "4", "5", "10"],
        answer: 1,
        why: "Write the turns out: A B C A B C A B C A. That is ten requests, and A appears at positions 1, 4, 7 and 10, so A gets 4. B and C get 3 each. Round robin only deals in turn; ten does not divide by three, so the first server gets the extra one.",
        wrong: { 0: "3 is what B and C get. A starts the circle, so it also gets the tenth request.", 2: "Round robin never gives a server two turns in a row, so A cannot reach 5 out of 10.", 3: "That would be sending everything to one server, the opposite of balancing." },
      }, source: "new (same pattern as the guide's 8-request simulation)" }),
    S("c02-exam", "exam", "Exam line: round robin",
      st(code("e1", "round robin: A B C A B C …", 500, 200), code("e2", "8 over 3 → 3, 3, 2", 500, 320)),
      [
        R("Round robin turns up as a counting question and as the \"wrong choice\" in a scenario. [[Round robin: requests in turn, fine for identical servers and short similar requests; it ignores server power and current load]]. When the question mentions unequal machines or slow requests, round robin is the trap option.", [mark("e1")]),
      ], { source: "Practice Bank A.24; Demo written Q2" }),
  ]);

// ===== c03 · Weighted round robin =====
C("c03", "Weighted round robin",
  "Weighted round robin gives turns in proportion to capacity: A 1,000 req/s and B 500 req/s with 900 req/s of traffic → A 600, B 300.",
  [
    S("c03-why", "why", "A strong server and a weak one",
      st(box("big", "Server A", 300, 220), box("small", "Server B", 300, 400),
        code("capA", "1,000 requests per second", 680, 220), code("capB", "500 requests per second", 680, 400)),
      [
        R("Server A can handle 1,000 requests per second. Server B can handle only 500. Plain round robin would hand them equal shares, so B would hit its limit long before A.", [mark("capB")]),
        R("We want ==each server's share to match its power==. Twice the power should mean twice the requests. The rule still takes turns, but ++a stronger server gets more turns per round++.", []),
      ], { source: `${G} (A 1,000 req/s, B 500 req/s, load 900)` }),
    S("c03-build1", "build", "Give A two turns per round",
      st(farm({ incoming: IN8, counts: true, extra: [label("wA", "2 turns", 360, ROWS.A + 50), label("wB", "1 turn", 360, ROWS.B + 50), label("wC", "1 turn", 360, ROWS.C + 50),
        code("order", "A A B C A A B C", 500, 545, H)] })),
      [
        R("Say Server A is twice as strong as B and C. A gets two turns per round; B and C get one each.", [mark("wA")]),
        R("Round one: R1 to A, R2 to A again, then R3 to B and R4 to C.", [...send("A", "R1"), ...send("A", "R2"), ...send("B", "R3"), ...send("C", "R4")]),
        R("Round two repeats the pattern: R5 and R6 to A, R7 to B, R8 to C. The order is ==A A B C A A B C==.", [...send("A", "R5"), ...send("A", "R6"), ...send("B", "R7"), ...send("C", "R8"), appear("order")]),
        R("A got 4 requests, B got 2 and C got 2. ++Shares follow the turns 2 : 1 : 1++, which matches the servers' power.", [set("nA", "A: 4"), set("nB", "B: 2"), set("nC", "C: 2"), appear("nA", "nB", "nC")]),
      ], { source: `${G} ("A=2: A, A, B, C, A, A, B, C")` }),
    S("c03-build2", "build", "Split 900 requests by capacity",
      st(code("l1", "capacity  A 1,000 : B 500", 500, 80),
        code("l2", "ratio  2 : 1  → 3 parts", 500, 180, H),
        code("l3", "one part = 900 ÷ 3 = 300", 500, 280, H),
        code("l4", "A = 2 × 300 = 600", 500, 380, { hidden: true, tone: "reason" }),
        code("l5", "B = 1 × 300 = 300", 500, 470, { hidden: true, tone: "reason" }),
        label("chk", "600 + 300 = 900, and 600 is twice 300", 500, 545, H)),
      [
        R("Now the real numbers. A handles 1,000 requests per second (req/s) and B handles 500. Traffic is 900 req/s. How should it be split?", [mark("l1")]),
        R("1,000 : 500 simplifies to 2 : 1. So the traffic is cut into 2 + 1 = 3 equal parts.", [appear("l2")]),
        R("One part is 900 ÷ 3 = 300 req/s.", [appear("l3")]),
        R("A takes two parts, ==600 req/s==, and B takes one part, 300 req/s. Check it: they add up to 900, and A's share is twice B's, just like its capacity.", [appear("l4", "l5", "chk")]),
      ], { source: "Portal: LB revision Q3; Practice Bank A.24 solved example" }),
    S("c03-name", "name", "Name it: weighted round robin",
      st(code("w", "weight = share of turns", 500, 140, H),
        code("ex", "weights 2 : 1 → A 600, B 300 of 900", 500, 260, H),
        code("use", "use: servers of different power", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Round robin with extra turns for stronger servers is **weighted round robin**. Each server gets a **weight**, a number that says how many turns it gets per round. Weights are set in proportion to capacity.", [appear("w")]),
        R("With weights 2 : 1, a load of 900 req/s splits into 600 for A and 300 for B.", [appear("ex")]),
        R("Use it when the servers have ++different power++, for example a 16-core machine next to a 4-core one.", [appear("use")], YR("jitna bada server, utna bada hissa: weight = capacity ka ratio.")),
      ], { source: `${G} (table: weighted round robin)` }),
    S("c03-watch", "watchout", "Watch out: the three wrong splits",
      st(code("o1", "A 450, B 450", 300, 130, { tone: "trap" }), label("r1", "plain round robin", 720, 130),
        code("o2", "A 300, B 600", 300, 250, { tone: "trap", hidden: true }), label("r2", "reversed: weak one overloaded", 720, 250, H),
        code("o3", "A 900, B 0", 300, 370, { tone: "trap", hidden: true }), label("r3", "B wasted, A near its limit", 720, 370, H)),
      [
        R("The portal question gives four splits. Three of them are traps you can spot fast. 450 and 450 is !!plain round robin!!. It ignores that the servers are unequal.", []),
        R("300 for A and 600 for B flips the ratio. B can handle only 500, so 600 overloads it.", [appear("o2", "r2")]),
        R("900 for A and 0 for B wastes B completely and pushes A close to its limit. Only the split that keeps a 2 : 1 ratio and still adds up to 900 is right.", [appear("o3", "r3")]),
      ], { source: "Portal: LB revision Q3 options" }),
    S("c03-check", "check", "Check: the portal question",
      st(code("a", "A: 1,000 req/s", 300, 220), code("b", "B: 500 req/s", 300, 340), code("t", "traffic: 900 req/s", 700, 280)),
      [R("This is the portal question word for word. Use the ratio method.")],
      { check: {
        prompt: "An application has two servers with different capacities: Server A can handle 1,000 requests per second; Server B can handle 500 requests per second. The incoming traffic is 900 requests per second. Assume requests have similar processing costs and the goal is to distribute traffic proportionally to capacity. Which allocation best matches the servers' capacities?",
        options: ["A receives 450 and B receives 450.", "A receives 300 and B receives 600.", "A receives 900 and B receives 0.", "A receives 600 and B receives 300."],
        answer: 3,
        why: "Capacity 1,000 : 500 is 2 : 1, so the 900 req/s splits into 3 parts of 300. A takes two parts (600) and B one part (300). 600 + 300 = 900, and each server runs at 60% of its capacity, so both are equally loaded.",
        wrong: { 0: "An equal split is plain round robin; it ignores that A is twice as strong.", 1: "This reverses the ratio; B can handle only 500, so 600 overloads it.", 2: "This leaves B idle and puts A at 90% of its limit; proportional means both share." },
      }, source: "Portal: LB revision Q3 (quiz-traffic-lb-gateway-revision.md)" }),
    S("c03-exam", "exam", "Exam line: proportional split",
      st(code("e1", "share = traffic × capacity ÷ total capacity", 500, 200), code("e2", "900 × 1,000 ÷ 1,500 = 600", 500, 320)),
      [
        R("Expect a numbers question. [[Weighted round robin: share = traffic × (server capacity ÷ total capacity); A = 900 × 1,000 ÷ 1,500 = 600, B = 300]]. The formula and the ratio method give the same answer, so use whichever you can do faster. Always check that the shares add up to the total traffic.", [mark("e2")]),
      ], { source: "Practice Bank A.24" }),
  ]);

// ===== c04 · Least connections =====
const PILE = "5ms 5ms 5s 5ms 5ms 5s 5ms 5ms 5s";
C("c04", "Least connections",
  "Least connections sends each new request to the server with the fewest active connections; prefer it over round robin when request durations vary or connections are long-lived.",
  [
    S("c04-why", "why", "Some requests take a thousand times longer",
      st(code("fast", "load a page: 5 ms", 500, 170), code("slow", "export a report: 5 s", 500, 290, { tone: "trap" }),
        label("ratio", "5 seconds = 5,000 milliseconds", 500, 360, H),
        code("long", "chat that stays open for minutes", 500, 460, H)),
      [
        R("Not all requests cost the same. Loading a small page takes about 5 milliseconds (ms). Exporting a big report or uploading a video can take 5 seconds. That is a thousand times longer.", [appear("ratio")]),
        R("Some connections stay open for minutes, like a live chat. Round robin counts ==every request as equal==. ++It has no idea which servers are still stuck on slow work.++", [appear("long")]),
      ], { source: `${G} ("requests of very different length (5 ms vs 5 s …, video, WebSockets)")` }),
    S("c04-build1", "build", "Round robin piles slow work on one server",
      st(farm({ incoming: PILE, inW: 680, counts: true })),
      [
        R("Every third request is slow: 5s is five seconds, 5ms five milliseconds. Round robin sends the slow first one to A, the quick ones to B and C.", [...send("A", "5s"), ...send("B", "5ms"), ...send("C", "5ms")]),
        R("B and C finish their quick jobs almost at once. A is still busy with its slow job.", [pop("qB"), pop("qC")]),
        R("The turn returns to A, and A gets another slow job. ==It happens every round==: the slow requests line up with A's turn.", [...send("A", "5s"), ...send("B", "5ms"), ...send("C", "5ms"), pop("qB"), pop("qC")]),
        R("One more round: A juggles three slow jobs while ++B and C sit idle++. Users who land on A wait.", [...send("A", "5s"), ...send("B", "5ms"), ...send("C", "5ms"), pop("qB"), pop("qC"), set("nA", "A: busy, 3 slow jobs"), set("nB", "B: idle"), set("nC", "C: idle"), appear("nA", "nB", "nC")]),
      ], { source: `${G} (least connections vs round robin)` }),
    S("c04-build2", "build", "Send each request to the least busy server",
      st(farm({ trays: { A: "● ● ● ● ● ●", B: "● ●", C: "● ● ●" }, incoming: "R3 R2 R1", counts: true })),
      [
        R("A new rule: before each request, count what each server is still working on, and pick the fewest. Now A has 6, B 2, C 3. Ties go alphabetically.", [set("nA", "A: 6"), set("nB", "B: 2"), set("nC", "C: 3"), appear("nA", "nB", "nC")]),
        R("R1: B has the fewest (2), so R1 goes to B. B now has 3.", [...send("B", "R1", "q1"), set("nB", "B: 3")]),
        R("R2: B and C both have 3. It is a tie, and ==B wins it alphabetically==. B now has 4.", [...send("B", "R2", "q2"), set("nB", "B: 4")]),
        R("R3: C has 3, the fewest, so R3 goes to C. Final counts: A 6, B 4, C 4. ++Busy A received nothing++.", [...send("C", "R3", "q3"), set("nC", "C: 4"), mark("sA")]),
      ], { source: `${G} (simulation: least connections starting A=6, B=2, C=3, ties alphabetical)` }),
    S("c04-name", "name", "Name it: least connections",
      st(code("rule", "next request → fewest active connections", 500, 150, H),
        code("use", "use: very different request lengths", 500, 270, { tone: "reason", hidden: true }),
        code("ex", "uploads · reports · video · chat", 500, 380, H)),
      [
        R("A request a server is still working on, or a connection still open, is an **active connection**. Sending each new request to the server with the fewest of them is called **least connections**.", [appear("rule")]),
        R("Unlike round robin, it looks at ++current load++. So it suits requests of very different lengths and long-lived connections.", [appear("use")]),
        R("Typical cases: file uploads and downloads, report generation, video streaming, and chat apps that keep a connection open (a WebSocket, a connection that stays open both ways).", [appear("ex")], YR("least connections = jo sabse kam busy, usko agla kaam.")),
      ], { source: `${G}; pr_written (least-connections answer)` }),
    S("c04-watch", "watchout", "Watch out: not \"always better\"",
      st(code("w1", "short, similar requests → round robin is fine", 500, 170, { tone: "reason" }),
        code("w2", "least connections ≠ fewest requests so far", 500, 300, { tone: "trap", hidden: true })),
      [
        R("Least connections is not always the better choice. When all requests are short and similar, the counts stay nearly equal anyway. ++Round robin then gives the same result and is simpler.++ Options that say \"always\" are usually wrong.", []),
        R("Second trap: it counts connections ==open right now==. !!It does not count how many requests a server has handled since morning!!. A server that finished a thousand quick jobs and holds none now is the least busy one.", [appear("w2")]),
      ], { source: `${G}; guide p9 elimination rule ("always" options)` }),
    S("c04-check", "check", "Check: run least connections",
      st(code("start", "now: A = 5, B = 3, C = 3", 500, 220), code("tie", "ties → alphabetical", 500, 340)),
      [R("Do it request by request, adding one to the chosen server each time.")],
      { check: {
        prompt: "A load balancer uses least connections. Right now Server A has 5 active connections, B has 3 and C has 3. Ties go to the server that comes first alphabetically, and no connection finishes meanwhile. Where do the next 4 requests go, in order?",
        options: ["B, C, B, C", "B, B, C, C", "A, B, C, A", "B, B, B, B"],
        answer: 0,
        why: "Request 1: B and C tie at 3, B wins → B = 4. Request 2: C has 3, the fewest → C = 4. Request 3: B and C tie at 4, B wins → B = 5. Request 4: C has 4, the fewest → C = 5. A, with 5, never gets one until the others catch up.",
        wrong: { 1: "After the first request B has 4 and C has 3, so the second request must go to C.", 2: "That is round robin order; least connections never sends work to the busiest server while others have fewer.", 3: "B's count rises with every request it gets, so C soon has fewer." },
      }, source: "new (same pattern as the guide's least-connections simulation)" }),
    S("c04-exam", "exam", "Exam: the written answer, least connections vs round robin",
      st(code("d", "1. Definition: in turn vs fewest active", 500, 100),
        code("h", "2. How: round robin assumes equal cost", 500, 210, H),
        code("x", "3. Example: uploads, reports, video, chat", 500, 320, H),
        code("t", "4. Trade-off: short, uniform → round robin", 500, 430, H)),
      [
        R("Demo written Q2: \"When would you prefer least-connections over round-robin?\" Step 1: [[round robin sends requests in turn; least connections sends each new request to the server with the fewest active connections]].", [mark("d")]),
        R("Step 2: round robin assumes every request costs the same, so it keeps feeding a busy server while others idle. Least connections adapts to current load.", [appear("h")]),
        R("Step 3: prefer it when request lengths vary or connections are long-lived: uploads, video streaming, reports, chat.", [appear("x")]),
        R("Step 4: round robin is fine, and simpler, for identical servers and short, uniform requests.", [appear("t")]),
      ], { source: "Demo written Q2 (demo-contest-coding-sections.md); model answer: pr_written.html" }),
  ]);

// ===== c05 · IP hash =====
const ipRows = [["u1", "49.36.12.7", 1042, 150], ["u2", "103.21.8.4", 2717, 300], ["u3", "152.58.3.9", 960, 450]];
C("c05", "IP hash",
  "IP hash sends hash(client IP) % N to the same server every time, which keeps a user on one server (stickiness); many users behind one IP all land together, and changing N reshuffles users.",
  [
    S("c05-why", "why", "A server that remembers you",
      st(chip("you", "you", 90, 300), box("sA", "Server A", 600, 150), box("sB", "Server B", 600, 300), box("sC", "Server C", 600, 450),
        label("mem", "your login lives here", 850, 300), label("lost", "never met you", 850, 450, { tone: "trap", hidden: true })),
      [
        R("Some apps keep your login in the memory of the server that served you. Block 06 called such a server stateful, the opposite of a stateless server that keeps nothing between requests.", [arrow("you", "sB"), mark("sB")]),
        R("With a stateful server, turns are a problem. Round robin sends your next request to C, and ++C has never met you++. We need a rule that ==always sends the same user to the same server==.", [appear("lost"), tone("trap", "sC")]),
      ], { source: `${G} (IP hash: "needs stickiness (in-memory sessions)"); block 06 (stateful vs stateless)` }),
    S("c05-build", "build", "Turn the address into a server number",
      st(...ipRows.map(([id, ip, h, y]) => [label(`${id}-ip`, ip, 140, y), code(`${id}-h`, `hash = ${h}`, 400, y, H), code(`${id}-m`, `${h} % 3 = ${h % 3}`, 680, y, H), chip(`${id}-s`, ["A", "B", "C"][h % 3], 900, y, { hidden: true, tone: "reason" })]),
        label("key", "0 → A, 1 → B, 2 → C", 680, 540, H)),
      [
        R("Each user comes from an IP address, the number that identifies their device on the internet. A hash function turns that address into a big number. The same address always gives ==the same number==.", [appear("u1-h", "u2-h", "u3-h")]),
        R("Take the remainder after dividing by 3, the number of servers. The remainder is always 0, 1 or 2.", [appear("u1-m", "u2-m", "u3-m", "key")]),
        R("Remainder 0 means A, 1 means B, 2 means C. So 49.36.12.7 always lands on B, every request, every time. ++No table to store, just arithmetic.++", [appear("u1-s", "u2-s", "u3-s"), mark("u1-s")]),
      ], { source: `${G} ("IP hash: hash(client IP) → same server each time"); hash values are a new example` }),
    S("c05-name", "name", "Name it: IP hash",
      st(code("f", "server = hash(client IP) % N", 500, 180), code("use", "use: needs the same server each time", 500, 320, { tone: "reason", hidden: true })),
      [
        R("This rule is **IP hash**: the balancer hashes the client's IP address and takes the remainder by N, the number of servers. Same IP, same server.", [mark("f")]),
        R("Use it when a user must keep returning to the same server, for example when the session lives in that server's memory.", [appear("use")], YR("same IP, same server: IP hash yaad rakhta hai bina kuch store kiye.")),
      ], { source: `${G} (table: IP hash)` }),
    S("c05-watch", "watchout", "Watch out: one IP can hide a whole college",
      st(chip("col", "college Wi-Fi: 2,000 students", 300, 160), code("one", "one public IP", 300, 280, H), box("sB", "Server B", 760, 280, H),
        code("n3", "% 3 → % 4", 300, 450, { tone: "trap", hidden: true }), label("re", "most users change server", 700, 450, { tone: "trap", hidden: true })),
      [
        R("Many users can share one public IP address. A whole college or office goes out to the internet through one address. !!IP hash then sends all 2,000 students to one server!!.", [appear("one", "sB"), arrow("col", "one"), arrow("one", "sB")]),
        R("Second trap: the formula depends on N. Add a fourth server and `% 3` becomes `% 4`, so ==most users suddenly map to a different server== and lose their session. A later concept shows the fix.", [appear("n3", "re")]),
      ], { source: `${G}; Practice Bank A.25 (hash % N remaps nearly every key)` }),
    S("c05-exam", "exam", "Exam line: IP hash",
      st(code("e1", "IP hash = same client → same server", 500, 200), code("e2", "cost: uneven load, reshuffle on N change", 500, 320, { tone: "trap" })),
      [
        R("In the algorithms table, IP hash is the one \"for stickiness\". [[IP hash: hash(client IP) % N picks the server, so a client keeps reaching the same server; it is needed when sessions live in server memory]]. If asked for a weakness, give uneven load from shared IPs, or the reshuffle when servers are added.", [mark("e2")]),
      ], { source: `${G} (algorithms table)` }),
  ]);

// ===== c06 · Sticky sessions =====
C("c06", "Sticky sessions and state loss",
  "Sticky sessions (cookie or IP hash) pin a user to one server so an in-memory session works; if that server dies the session is lost, load becomes uneven, and autoscaling and deploys get harder. Fix: stateless servers + a shared session store.",
  [
    S("c06-why", "why", "Pinning a user without the IP",
      st(chip("you", "you", 90, 300), box("lb", "load balancer", 340, 300), box("sB", "Server B", 680, 300),
        label("note", "IP hash breaks on shared Wi-Fi", 340, 400, { tone: "trap" })),
      [
        R("IP hash pins a user using their address, but shared addresses spoil it. Mobile phones also change IP addresses as you move.", [arrow("you", "lb"), arrow("lb", "sB")]),
        R("There is a more precise way to remember \"this user belongs to Server B\". The load balancer can ==leave a small note in the user's browser== and read it back on every request.", [mark("lb")]),
      ], { source: `${G} 3.1 ("via cookie or IP hash")` }),
    S("c06-build", "build", "A cookie pins you to Server B",
      st(chip("you", "you", 90, 200), box("lb", "load balancer", 340, 200),
        box("sA", "Server A", 680, 90), box("sB", "Server B", 680, 200), box("sC", "Server C", 680, 310),
        code("cookie", "cookie: server=B", 340, 330, H),
        box("sD", "Server D (new)", 680, 440, H), label("empty", "gets no old users", 900, 440, H),
        label("crash", "crashed: session gone", 880, 200, { tone: "trap", hidden: true })),
      [
        R("Your first request reaches Server B. The reply carries a cookie, a small note the browser sends back every time: `server=B`.", [arrow("you", "lb"), arrow("lb", "sB"), appear("cookie")]),
        R("The balancer reads it and sends you ==straight to B, every time==. Your in-memory login keeps working.", [trace("cookie", "lb", "sB")]),
        R("But a busy shopper stays on B however loaded it gets. Add Server D and ++old users stay pinned++, so D sits nearly empty.", [appear("sD", "empty")]),
        R("Worst case: B crashes. Everything in its memory, your login and your cart, !!dies with it!!. Block 06 traced exactly this.", [tone("trap", "sB"), appear("crash")]),
      ], { source: `${G} 3.1; block 06 (the cart lost on a crash)` }),
    S("c06-name", "name", "Name it: sticky sessions",
      st(code("def", "sticky sessions = session affinity", 500, 110, H),
        code("how", "how: cookie or IP hash", 500, 210, H),
        code("p1", "server dies → session lost", 500, 320, { tone: "trap", hidden: true }),
        code("p2", "uneven load · harder scaling and deploys", 500, 420, { tone: "trap", hidden: true }),
        code("fix", "fix: stateless + shared session store", 500, 520, { tone: "reason", hidden: true })),
      [
        R("Pinning each user to one server is called **sticky sessions**, also called **session affinity**. The balancer does it with a cookie or with IP hash.", [appear("def", "how")]),
        R("Costs: if that server dies the session is lost, so the user is logged out and the cart is gone. Load gets uneven; adding servers and deploying get harder.", [appear("p1", "p2")]),
        R("The real fix, from block 06: ++stateless servers++, with the session in a shared session store such as Redis.", [appear("fix")], YR("sticky = chipak gaya; server gaya to cart bhi gaya.")),
      ], { source: `${G} 3.1; pr_written (sticky sessions variant)` }),
    S("c06-watch", "watchout", "Watch out: sticky is a patch, not the fix",
      st(code("bad", "\"use sticky sessions to keep the cart safe\"", 500, 180, { tone: "trap" }),
        code("good", "\"keep the cart in a shared store\"", 500, 330, { tone: "reason", hidden: true })),
      [
        R("A common wrong answer says sticky sessions keep the user's data safe. They do the opposite: !!they make the data depend on one machine staying alive!!. The placement quiz case of Priya's cart, lost when Server A crashed, is this trap.", [mark("bad")]),
        R("Sticky sessions are acceptable only as a temporary or low-stakes fix. In an exam design, write ==stateless servers with a shared session store==.", [appear("good")]),
      ], { source: `${G} 3.1 ("acceptable only as a temporary or low-stakes fix"); Portal: Contest Placement Q5` }),
    S("c06-exam", "exam", "Exam line: sticky sessions",
      st(code("e1", "sticky: cookie or IP hash pins user", 500, 160), code("e2", "crash → logged out, cart gone", 500, 270, { tone: "trap" }), code("e3", "uneven load, hard to scale", 500, 380, { tone: "trap" })),
      [
        R("Written variant: \"What are sticky sessions and why are they a problem?\" [[Sticky sessions send a user's requests to one server by cookie or IP hash. If it crashes the session is lost; load gets uneven; scaling is harder. Better: stateless servers + a Redis session store]].", [mark("e2")]),
      ], { source: "pr_written (likely variant: sticky sessions)" }),
  ]);

// ===== c07 · Health checks =====
C("c07", "Health checks",
  "Health checks ping every server every few seconds; a server that fails them is taken out of rotation so no request reaches it, and put back when it passes again.",
  [
    S("c07-why", "why", "A dead server still getting requests",
      st(farm({ incoming: "R6 R5 R4 R3 R2 R1", extra: [label("x", "crashed", 360, ROWS.C + 50, { tone: "trap" })] })),
      [
        R("Server C has crashed. The balancer does not know, so it keeps dealing turns: R1 to A, R2 to B, R3 to C.", [tone("trap", "sC"), ...send("A", "R1"), ...send("B", "R2"), ...send("C", "R3")]),
        R("R3 goes into a dead server. ==One request in every three fails==, and those users see an error page. The balancer needs a way to ++find out which servers are alive before sending work++.", [tone("trap", "qC:0"), mark("sC")]),
      ], { source: "Portal: LB revision Q1 / Quiz Contest Q8 (scenario)" }),
    S("c07-build", "build", "Ping, mark dead, skip, return",
      st(farm({ incoming: "R4 R3 R2 R1", extra: [
        label("pA", "", 360, ROWS.A + 50, { w: 160, hidden: true }), label("pB", "", 360, ROWS.B + 50, { w: 160, hidden: true }), label("pC", "", 360, ROWS.C + 50, { w: 160, hidden: true })] })),
      [
        R("Every few seconds the balancer sends each server a tiny test request, like `GET /health`. Healthy servers answer \"OK\".", [trace("lb", "sA", "lb", "sB", "lb", "sC"), set("pA", "OK"), set("pB", "OK"), set("pC", "OK"), appear("pA", "pB", "pC")]),
        R("C crashes. The next tests get no answer. After a few misses in a row the balancer ==takes C out of the turns==.", [tone("trap", "sC"), set("pC", "no answer ✗"), tone("trap", "pC"), dim("sC", "qC")]),
        R("Now only A and B take turns: R1 to A, R2 to B, R3 to A, R4 to B. ++No request reaches the dead server++.", [...send("A", "R1"), ...send("B", "R2"), ...send("A", "R3"), ...send("B", "R4")]),
        R("The tests still go to C. When C answers OK again, it rejoins the turns.", [set("pC", "OK again"), tone("reason", "pC"), tone("ink", "sC"), undim("sC", "qC")]),
      ], { source: `${G} (health checks every few seconds; stop sending traffic to dead servers)` }),
    S("c07-name", "name", "Name it: health check",
      st(code("hc", "health check: GET /health every few seconds", 500, 170, H),
        code("out", "fail → out of rotation; pass → back in", 500, 300, { hidden: true, tone: "reason" })),
      [
        R("That regular test is a **health check**. The balancer sends it to every server every few seconds and watches for a quick, correct answer.", [appear("hc")]),
        R("The list of servers currently taking turns is called the **rotation**. A server that fails its health checks is taken out of rotation. When it passes again, it is put back.", [appear("out")], YR("health check = har kuch second mein \"zinda ho?\" poochna.")),
      ], { source: `${G}; Portal: Contest Placement Q2 explanation` }),
    S("c07-watch", "watchout", "Watch out: the look-alike options",
      st(code("o1", "Sticky Sessions", 260, 130, { tone: "trap" }), label("r1", "pins users, even to a dead server", 700, 130),
        code("o2", "Compression", 260, 250, { tone: "trap", hidden: true }), label("r2", "shrinks responses", 700, 250, H),
        code("o3", "URL Rewriting", 260, 370, { tone: "trap", hidden: true }), label("r3", "changes the web address", 700, 370, H)),
      [
        R("The portal asks which feature stops requests reaching a crashed server. One option is sticky sessions. !!They pin a user to a server even if it is dead!!, so they make this problem worse.", []),
        R("Compression shrinks the size of responses. URL (Uniform Resource Locator, the web address) rewriting changes the address a request asks for. ==Neither one knows whether a server is alive==. Only one option checks that.", [appear("o2", "r2", "o3", "r3")]),
      ], { source: "Portal: LB revision Q1 / Quiz Contest Q8 options" }),
    S("c07-check", "check", "Check: the portal question",
      st(box("lb", "load balancer", 200, 300), box("s1", "server 1", 600, 120), box("s2", "server 2", 600, 240), box("s3", "server 3", 600, 360, { tone: "trap" }), box("s4", "server 4", 600, 480),
        label("dead", "crashed", 830, 360, { tone: "trap" })),
      [R("This one appeared in two portal quizzes. Ask which option knows whether a server is alive.")],
      { check: {
        prompt: "A load balancer distributes traffic across four application servers. One server crashes, but requests continue reaching it. Which feature would help prevent this?",
        options: ["Sticky Sessions", "Health Checks", "Compression", "URL Rewriting"],
        answer: 1,
        why: "Health checks test each server every few seconds. A server that stops answering is taken out of rotation, so the balancer stops sending requests to it, and it is added back once it answers again. None of the other features tells the balancer whether a server is alive.",
        wrong: { 0: "Sticky sessions pin users to a server; a user pinned to the crashed server would keep hitting it.", 2: "Compression only makes responses smaller; it does not detect dead servers.", 3: "URL rewriting changes the requested address, not which servers are alive." },
      }, source: "Portal: LB revision Q1; Quiz Contest Q8 (key: Health Checks)" }),
    S("c07-exam", "exam", "Exam line: health checks",
      st(code("e1", "crashed server still gets requests → health checks", 500, 200), code("e2", "why? stop sending traffic to failed servers", 500, 320)),
      [
        R("Two forms appear. Scenario: \"one server crashed but still gets requests\". Direct: \"why does a load balancer run health checks?\" [[Health checks probe each server periodically and remove failing ones from rotation, so traffic stops going to failed servers]]. Pick it whenever the problem is a dead server.", [mark("e1")]),
      ], { source: "Portal: Contest Placement Q2; LB revision Q1; Practice Bank A.24" }),
  ]);

// ===== c08 · Session routing with consistent hashing (Demo Q17) =====
const X = (h) => Math.round((70 + h * 8.6) * 10) / 10; // number line 0–100 → x 70–930
export const RING = { A: 20, B: 45, C: 70, D: 92 };
export const NEW_SERVER = ["E", 38];
const owner = (h, ring) => { const s = Object.entries(ring).sort((a, b) => a[1] - b[1]); return (s.find(([, p]) => p >= h) ?? s[0])[0]; };
const ring2 = { ...RING, [NEW_SERVER[0]]: NEW_SERVER[1] };
C("c08", "Keeping players on their server as the pool grows",
  "To keep in-memory sessions on the same server while servers are added, route by consistent hashing on the session key: only about 1/N of sessions move, whereas hash % N moves almost all.",
  [
    S("c08-why", "why", "A game server joins at peak time",
      st(box("lb", "load balancer", 150, 300), box("g1", "game server 1", 480, 120), box("g2", "game server 2", 480, 240), box("g3", "game server 3", 480, 360), box("g4", "game server 4", 480, 480),
        label("room", "room state only in memory", 780, 240), box("g5", "game server 5 (new)", 780, 420, H)),
      [
        R("An online game keeps each match's room state only in the memory of the server running it. Players must stay on that server, or their match vanishes.", [mark("g2")]),
        R("At peak time a fifth server joins. ==Players already in a match should not move.== We need a routing rule where adding a server ++disturbs as few players as possible++.", [appear("g5")]),
      ], { source: "Demo Q17 (demo-contest-section1-quiz.md)" }),
    S("c08-build1", "build", "Remainder routing moves almost everyone",
      tb("mod", { hidden: PLAYERS.flatMap((h) => [`hash ${h}:% 5 (5 servers)`, `hash ${h}:moves?`]), reason: "" }),
      [
        R("First try the IP hash idea on the player's ID: server = hash % 4. Here are 8 players with hash values from 0 to 99, spread over servers 0 to 3.", []),
        R("A fifth server arrives, so the rule becomes hash % 5. Every remainder is worked out again.", [appear(...PLAYERS.map((h) => `hash ${h}:% 5 (5 servers)`))]),
        R("Compare the columns. ==Only one player keeps the same server==; seven of the eight move and lose their match. With N servers growing to N + 1, ++almost every key changes server++.", [appear(...PLAYERS.map((h) => `hash ${h}:moves?`)), tone("trap", ...PLAYERS.filter((h) => h % 4 !== h % 5).map((h) => `hash ${h}:moves?`)), set("reason", "7 of 8 players move")]),
      ], { source: "Practice Bank A.25 (hash % N); Milestone Q25 (nearly all keys remapped); hash values are a new example" }),
    S("c08-build2", "build", "Put servers and players on one circle",
      st(code("line", "0 ──────────────── 99, then back to 0", 500, 560),
        ...PLAYERS.map((h) => [chip(`k${h}`, String(h), X(h), 170), label(`o${h}`, owner(h, RING), X(h), 230)]),
        ...Object.entries(RING).map(([s, p]) => box(`r${s}`, s, X(p), 380)),
        box("rE", "E", X(NEW_SERVER[1]), 470, { hidden: true, tone: "look" }),
        label("rule", "owner = next server to the right", 500, 300)),
      [
        R("A better rule. Hash servers A to D onto a line from 0 to 99, then bend it into a circle: after 99 comes 0.", []),
        R("Each player belongs to ==the next server clockwise==, the first to its right. Player 96 wraps round to A.", [trace(...PLAYERS.map((h) => `o${h}`))]),
        R("Server E joins at 38. It takes only the players between A (20) and itself: players 24 and 33, who were B's.", [appear("rE"), ...PLAYERS.filter((h) => owner(h, RING) !== owner(h, ring2)).flatMap((h) => [set(`o${h}`, owner(h, ring2)), tone("look", `k${h}`)])]),
        R("Two players out of eight moved and ++everyone else stayed++. The remainder rule moved seven.", [mark(...PLAYERS.filter((h) => owner(h, RING) !== owner(h, ring2)).map((h) => `k${h}`))]),
      ], { source: "Practice Bank A.25; guide p5 HLD 3 (Demo MCQ box: adding a server moves only about 1/N); positions are a new example" }),
    S("c08-name", "name", "Name it: consistent hashing",
      st(code("def", "consistent hashing: servers and keys on a ring", 500, 150, H),
        code("move", "add a server → only about 1/N of keys move", 500, 270, { tone: "reason", hidden: true }),
        code("route", "route by player or session key", 500, 390, H)),
      [
        R("Placing servers and keys on a circle and giving each key to the next server clockwise is **consistent hashing**. The circle is called the **hash ring**.", [appear("def")]),
        R("When a server is added, only the keys just before it move, about 1/N of them for N servers. ++Everyone else stays put++.", [appear("move")]),
        R("For routing, hash the player or session key onto the ring and send the request to its owner. Block 11 goes deeper.", [appear("route")], YR("ring pe naya server aaye to sirf uske peeche wale keys hilte hain.")),
      ], { source: "Practice Bank A.25; Demo Q17 explanation" }),
    S("c08-watch", "watchout", "Watch out: the Demo Q17 distractors",
      st(code("o1", "Round Robin with equal weights", 300, 130, { tone: "trap" }), label("r1", "ignores where a player is", 780, 130),
        code("o2", "random routing with retries", 300, 250, { tone: "trap", hidden: true }), label("r2", "lands anywhere", 780, 250, H),
        code("o3", "faster health checks", 300, 370, { tone: "trap", hidden: true }), label("r3", "finds dead servers sooner", 780, 370, H)),
      [
        R("The demo question offers three tempting options. Round robin with equal weights !!sends each request to the next server in turn!!, not to the player's server, so the match is lost at once.", []),
        R("Random routing with retries is even worse: a request can land anywhere. More frequent health checks only spot dead servers sooner. ==None of them keeps a player on one server while the pool grows.==", [appear("o2", "r2", "o3", "r3")]),
      ], { source: "Demo Q17 options" }),
    S("c08-check", "check", "Check: Demo Q17",
      st(code("need1", "keep players on the same server", 500, 220), code("need2", "remap as few as possible when the pool grows", 500, 340)),
      [R("This is the demo paper's question, word for word. Match the rule to both needs.")],
      { check: {
        prompt: "An online multiplayer game uses a load balancer to distribute players across game servers. Each player's temporary game-room state is stored only in the local memory of the server handling that player's session. During peak traffic, a new server is added to the pool. The system must keep existing players connected to the same server whenever possible while minimizing session remapping as the server pool scales. Which solution best addresses this problem while allowing the server pool to scale?",
        options: ["Use Round Robin with equal weights.", "Use consistent hashing for session routing.", "Use random routing with retries.", "Increase health-check frequency for faster failure detection."],
        answer: 1,
        why: "Consistent hashing maps each player's session key to a point on the ring, and the session goes to the next server clockwise. A new server takes only the keys just before it, about 1/N of sessions, so almost every player stays where their room state is. The remainder rule or round robin would move nearly everyone.",
        wrong: { 0: "Round robin deals requests in turn, so a player's next request goes to a different server and the room state is lost.", 2: "Random routing sends a player anywhere; retries do not bring back state held in another server's memory.", 3: "Health checks only find dead servers faster; they do not decide which server a player's session belongs to." },
      }, source: "Demo Q17 (key: consistent hashing for session routing)" }),
    S("c08-exam", "exam", "Exam line: session routing",
      st(code("e1", "state in server memory + servers added", 500, 200), code("e2", "→ consistent hashing on the session key", 500, 320, { tone: "reason" })),
      [
        R("Spot the pattern by its two clues: state lives only in one server's memory, and servers are added. [[Route by consistent hashing on the session or player key; adding a server moves only about 1/N of sessions, while hash % N would remap nearly all]]. The ring itself is tested again in block 11.", [mark("e1")]),
      ], { source: "Demo Q17; Practice Bank A.25" }),
  ]);

// ===== c09 · L4 vs L7 =====
C("c09", "Layer 4 vs layer 7 load balancers",
  "An L4 balancer routes on IP addresses and ports only (fast, any TCP/UDP traffic); an L7 balancer reads the HTTP request (path, headers, host, cookies) and can route /payments and /events to different servers.",
  [
    S("c09-why", "why", "Send payments one way, events another",
      st(chip("req", "a request", 120, 300), box("pay", "payments servers", 750, 180), box("evt", "events servers", 750, 420),
        code("q", "/payments or /events ?", 470, 300)),
      [
        R("A ticket site runs two groups of servers: one for payments and one for browsing events. A request for `/payments` must reach the payments group.", [arrow("req", "q")]),
        R("To do that, the balancer must ==look inside the request== to see the path. Not every balancer can. ++Some only see the outside of the envelope++, which is faster but blind to the path.", [arrow("q", "pay"), arrow("q", "evt")]),
      ], { source: `${G} 3.2 ("needed to route /payments vs /events")` }),
    S("c09-build", "build", "The envelope and the letter",
      st(box("env", "outside: 49.36.12.7 → 10.0.0.5, port 443", 500, 120, { w: 620 }),
        code("l1", "GET /payments", 500, 260, H), code("l2", "Host: tickets.in", 500, 340, H), code("l3", "Cookie: server=B", 500, 420, H),
        label("lo", "sees only this: fast", 870, 200, { tone: "reason", hidden: true }),
        label("hi", "reads all of this", 850, 340, { tone: "look", hidden: true })),
      [
        R("A request is like a letter in an envelope. The envelope shows only addresses: an IP address and a port, the number of the program that should get it.", [mark("env")]),
        R("The letter inside is in HTTP (HyperText Transfer Protocol), the language of the web: the ==path==, the host name and headers such as cookies.", [appear("l1", "l2", "l3")]),
        R("One kind of balancer reads only the envelope. ++It is very fast++ and carries any traffic.", [appear("lo")]),
        R("The other kind opens the letter: it sends `/payments` to the payments group and can read cookies for sticky sessions.", [appear("hi"), mark("l1")]),
      ], { source: `${G} 3.2 (L4 sees only IP and port; L7 reads HTTP: path, headers, host)` }),
    S("c09-name", "name", "Name it: L4 and L7",
      st(code("l4", "L4 = layer 4, transport: IP + port", 500, 150, H), label("l4p", "TCP / UDP, fast, any traffic", 500, 210, H),
        code("l7", "L7 = layer 7, application: HTTP", 500, 340, H), label("l7p", "path, headers, host, cookies", 500, 400, H)),
      [
        R("The envelope reader is an **L4** load balancer, for layer 4, the transport layer of networking. It sees IP addresses and ports of TCP (Transmission Control Protocol) and UDP (User Datagram Protocol) traffic.", [appear("l4", "l4p")]),
        R("The letter reader is an **L7** load balancer, for layer 7, the application layer. It reads HTTP: path, headers, host and cookies. ++Routing by URL path needs L7++.", [appear("l7", "l7p")], YR("L4 sirf lifafa dekhta hai, L7 chitthi khol ke padhta hai.")),
      ], { source: `${G} 3.2; Practice Bank A.24` }),
    S("c09-watch", "watchout", "Watch out: which layer reads what",
      st(code("a", "HTTP headers and URLs", 300, 160, { tone: "trap" }), label("ar", "that is L7", 720, 160),
        code("b", "IP addresses and ports", 300, 300), label("br", "that is L4", 720, 300, { tone: "reason" })),
      [
        R("The milestone quiz offers \"HTTP headers and URLs\" for layer 4. That is the trap: !!headers and URLs are inside the letter, so only L7 reads them!!.", [mark("a")]),
        R("Remember by the numbers: 4 is lower, closer to the wires, so it sees less. 7 is the top layer, where the application's own data lives. Database queries and application data are never what L4 routes on.", [mark("b")]),
      ], { source: "Portal: Milestone Q15 options" }),
    S("c09-check", "check", "Check: Milestone Q15",
      st(code("q", "Layer 4 load balancer", 500, 280)),
      [R("A real milestone question. Think envelope or letter.")],
      { check: {
        prompt: "A Load Balancer working at Layer 4 primarily makes routing decisions based on:",
        options: ["HTTP headers and URLs", "Application data", "Database queries", "IP addresses and ports"],
        answer: 3,
        why: "Layer 4 is the transport layer. A layer 4 balancer sees only the envelope of each connection: source and destination IP addresses and TCP or UDP ports. That makes it fast and able to carry any traffic, but it cannot see the path or headers.",
        wrong: { 0: "Headers and URLs are part of the HTTP message; reading them needs a layer 7 balancer.", 1: "Application data is layer 7 content; an L4 balancer never opens it.", 2: "Database queries are not something a load balancer routes on at all." },
      }, source: "Portal: Milestone Q15 (key: IP addresses and ports)" }),
    S("c09-exam", "exam", "Exam line: L4 vs L7",
      st(code("e1", "L4: IP + port · fast · TCP/UDP", 500, 200), code("e2", "L7: HTTP path, headers, host", 500, 320)),
      [
        R("Usually one MCQ. [[L4 routes on IP addresses and ports (transport layer, fast, any TCP/UDP traffic); L7 reads HTTP (path, headers, host, cookies) and is needed to route /payments vs /events]]. In a design answer, an L7 balancer is what sends different paths to different groups of servers.", [mark("e2")]),
      ], { source: "Portal: Milestone Q15; Practice Bank A.24" }),
  ]);

// ===== c10 · Proxies and the API gateway =====
C("c10", "Reverse proxy, API gateway and the single entry point",
  "Forward proxy hides clients; reverse proxy is one public address in front of servers (decrypts, caches, hides them); the load balancer spreads load over copies of one service; the API gateway is the single entry point for many services: authentication, rate limiting, routing, logging. The gateway decides which service, the balancer picks the instance.",
  [
    S("c10-why", "why", "Every service repeating the same checks",
      st(chip("app", "mobile app", 120, 300), box("o", "orders service", 520, 130), box("p", "payments service", 520, 300), box("u", "users service", 520, 470),
        label("lo", "checks login", 830, 130, { tone: "trap" }), label("lp", "checks login", 830, 300, { tone: "trap" }), label("lu", "checks login", 830, 470, { tone: "trap" })),
      [
        R("A big app is split into many services: orders, payments, users. If the mobile app calls each one directly, it must know many addresses.", [arrow("app", "o"), arrow("app", "p"), arrow("app", "u")]),
        R("Worse, ==every service repeats the same work==: checking the login, limiting how often one client may call, and writing logs. ++The same code is copied three times++, and a bug must be fixed three times.", [mark("lo", "lp", "lu")]),
      ], { source: "Portal: LB revision Q4 (scenario); guide p5 3.2" }),
    S("c10-picture", "picture", "Picture it: the office reception desk",
      st(chip("v", "visitor", 120, 300), box("desk", "reception desk", 420, 300), box("f1", "accounts floor", 780, 150), box("f2", "HR floor", 780, 300), box("f3", "sales floor", 780, 450),
        label("id", "checks ID once", 420, 380)),
      [
        R("Think of a big office building. Visitors do not wander to any floor. They stop at the ==reception desk== first.", [arrow("v", "desk")]),
        R("Reception checks your ID once, writes you in the visitor book, and sends you to the right floor. ++Each floor no longer checks IDs itself.++", [arrow("desk", "f1"), arrow("desk", "f2"), arrow("desk", "f3")], YR("ek hi reception, sab floors ka kaam halka.")),
      ], { source: "Practice Bank A.24 (\"the reception desk of an office building\")" }),
    S("c10-build", "build", "One front door, then a balancer per service",
      st(chip("app", "mobile app", 110, 300), box("gw", "front door", 320, 300),
        label("gwj", "login · limit · route · log", 320, 370, H),
        box("lbo", "balancer: orders", 600, 170, H), box("lbp", "balancer: payments", 600, 430, H),
        chip("o1", "orders 1", 870, 110, H), chip("o2", "orders 2", 870, 230, H),
        chip("p1", "payments 1", 870, 370, H), chip("p2", "payments 2", 870, 490, H)),
      [
        R("Put one front door before all the services. The app knows only this one address. The front door checks the login once, limits how often each client may call, and logs every request.", [arrow("app", "gw"), appear("gwj")]),
        R("Then it reads the path. `/orders` goes to the orders service and `/payments` to payments. ==It decides which service==.", [appear("lbo", "lbp"), arrow("gw", "lbo", "/orders"), arrow("gw", "lbp", "/payments")]),
        R("Each service runs several copies. A load balancer in front of each service ++picks which copy++ gets the request. Two jobs, two parts: the front door picks the service; the balancer picks the instance.", [appear("o1", "o2", "p1", "p2"), arrow("lbo", "o1"), arrow("lbo", "o2"), arrow("lbp", "p1"), arrow("lbp", "p2")]),
      ], { source: `${G} 3.2 ("gateway decides whether and to which service; the LB picks which instance")` }),
    S("c10-name", "name", "Name it: forward proxy, reverse proxy, API gateway",
      tb("roles", { hidden: ["forward proxy", "forward proxy:sits in front of", "forward proxy:main job", "reverse proxy", "reverse proxy:sits in front of", "reverse proxy:main job", "API gateway", "API gateway:sits in front of", "API gateway:main job"] }),
      [
        R("The front door is an **API gateway** (API: Application Programming Interface, the requests a service accepts). It does authentication (who are you?), rate limiting (calls per client), routing and logging, once.", [appear("API gateway", "API gateway:sits in front of", "API gateway:main job"), mark("API gateway")]),
        R("A **reverse proxy**, such as Nginx, sits in front of servers: one public address; it decrypts secure traffic (TLS, Transport Layer Security), caches and hides the servers.", [appear("reverse proxy", "reverse proxy:sits in front of", "reverse proxy:main job")]),
        R("A **forward proxy** sits in front of clients and hides them, like a college filter that blocks sites. All of these are ++entry points, so each must be replicated++.", [appear("forward proxy", "forward proxy:sits in front of", "forward proxy:main job")]),
      ], { source: `${G} 3.2 (table); pr_written (API gateway responsibilities)` }),
    S("c10-watch", "watchout", "Watch out: gateway vs load balancer",
      st(code("gw", "API gateway: many services", 300, 150), code("lb", "load balancer: copies of one", 300, 270),
        code("o1", "round robin across instances", 300, 400, { tone: "trap", hidden: true }), code("o2", "permanent server per user", 300, 500, { tone: "trap", hidden: true }),
        label("r1", "spreads load, checks nothing", 760, 400, H), label("r2", "sticky, not security", 760, 500, H)),
      [
        R("Students mix the two up. The gateway stands before ==many different services== and handles shared concerns such as login. The balancer stands before copies of one service and only spreads load.", [mark("gw")]),
        R("So when a question says \"authenticate every request without repeating the logic in each service\", !!round robin or a permanent server per user are traps!!: they move requests around but check nothing.", [appear("o1", "o2", "r1", "r2")]),
      ], { source: "Portal: LB revision Q4 options; Milestone Q17, Q19" }),
    S("c10-check", "check", "Check: the portal question",
      st(chip("app", "client", 150, 300), code("q", "auth before every service?", 560, 300)),
      [R("A real portal question. Find the one place where shared logic can live once.")],
      { check: {
        prompt: "A company wants every incoming API request to be authenticated before reaching its backend services. The same validation logic should not need to be independently implemented in every service. Which approach best fits this requirement?",
        options: ["Configure centralized authentication at the API Gateway.", "Use Round Robin across all application instances.", "Increase the database connection pool size.", "Assign each user a permanent backend server."],
        answer: 0,
        why: "The API gateway is the single entry point in front of all services, so authentication done there runs once for every request and no service has to repeat it. It is the same reason the gateway also does rate limiting, routing and logging.",
        wrong: { 1: "Round robin only decides which instance gets a request; it checks nothing.", 2: "The database connection pool affects how many queries run at once, not who is calling.", 3: "Pinning users to servers is sticky routing; each server would still need its own login check." },
      }, source: "Portal: LB revision Q4 (quiz-traffic-lb-gateway-revision.md)" }),
    S("c10-exam", "exam", "Exam line: the entry point",
      st(code("e1", "entry point for many services → API gateway", 500, 160), code("e2", "auth · rate limit (429) · routing · logging", 500, 270), code("e3", "gateway picks service, LB picks instance", 500, 380)),
      [
        R("Milestone Q17 and Q19 ask: \"entry point for multiple backend services\" and \"major advantage of an API gateway\". [[API gateway: one entry point for clients; it does authentication, rate limiting (rejecting extra calls with error 429), routing and logging once]]. In diagrams, draw clients → gateway → a load balancer per service → instances.", [mark("e3")]),
      ], { source: "Portal: Milestone Q17, Q19; Practice Bank A.24" }),
  ]);

// ===== c11 · Recap and the exam card =====
C("c11", "Recap and the exam card",
  "Round robin, weighted, least connections, IP hash; health checks; sticky sessions and their cost; consistent hashing for session routing; L4 vs L7; gateway vs balancer.",
  [
    S("c11-recap1", "recap", "Recap: the four algorithms",
      st(code("r1", "round robin: in turn · 8 over 3 → 3, 3, 2", 500, 100), code("r2", "weighted: by capacity · 900 → 600 / 300", 500, 200),
        code("r3", "least connections: fewest active · slow jobs", 500, 300), code("r4", "IP hash: same client → same server", 500, 400)),
      [R("A load balancer is the single entry point that spreads requests over servers, and it runs as an active-standby pair. Round robin deals in turn and suits identical servers with short requests. Weighted round robin follows capacity: 1,000 : 500 splits 900 into 600 and 300. Least connections picks the server with the fewest active connections, for requests of very different length. IP hash keeps a client on one server.")]),
    S("c11-recap2", "recap", "Recap: keeping things working",
      st(code("r1", "health checks: dead server out of rotation", 500, 100), code("r2", "sticky: crash loses session, uneven load", 500, 200),
        code("r3", "consistent hashing: only ~1/N sessions move", 500, 300), code("r4", "L4 IP + port · L7 HTTP path", 500, 400), code("r5", "gateway: which service · LB: which instance", 500, 500)),
      [R("Health checks take a dead server out of rotation. Sticky sessions pin users by cookie or IP hash but lose the session when that server dies; prefer stateless servers with a shared store. Consistent hashing routes sessions so a new server moves only about 1/N of them. L4 reads IP and port; L7 reads the HTTP path. The gateway picks the service, the balancer the instance. Practice Bank patterns A.24 and A.25 hold every past question; the three PDF (Portable Document Format) guides are linked on the finish screen.")]),
    S("c11-exam", "exam", "Exam card: what the paper asks from this block",
      st(code("a", "MCQ: health checks · L4 · gateway · 600/300", 500, 110), code("b", "MCQ: Demo Q17 → consistent hashing", 500, 220),
        code("c", "Written Q2: least connections vs round robin", 500, 330), code("d", "Diagram: gateway → LB → instances", 500, 440)),
      [
        R("MCQs: crashed server still gets requests (health checks), what L4 routes on (IP and ports), shared authentication (API gateway), the 600 / 300 split, and Demo Q17 (consistent hashing for session routing).", [mark("b")]),
        R("Written: [[Demo Q2, least connections vs round robin, in four steps: definition, how, example, trade-off]]. In the diagram question, draw the load balancer as an active-standby pair behind the gateway. Revise with Practice Bank A.24 and A.25.", [mark("c", "d")]),
      ], { source: "demo-contest-coding-sections.md; demo-contest-section1-quiz.md; portal quizzes" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "load balancer": "LB: the box in front of a pool of servers that spreads incoming requests across them, skips dead servers and is the single public entry point.",
  "active-standby pair": "Two identical load balancers: one works, the other waits and takes over at once if the first fails, so the balancer is not a single point of failure.",
  "round robin": "Send requests to servers in turn: A, B, C, A, B, C … Simple; best for identical servers and short, similar requests.",
  "weighted round robin": "Round robin where each server gets turns in proportion to its weight (capacity). Weights 2 : 1 split 900 req/s into 600 and 300.",
  "weight": "In weighted round robin, the number of turns a server gets per round, set in proportion to its capacity.",
  "active connection": "A request a server is still working on, or a connection still open to it.",
  "least connections": "Send each new request to the server with the fewest active connections. Best when request lengths vary a lot or connections stay open.",
  "IP hash": "server = hash(client IP address) % N: the same client always reaches the same server.",
  "sticky sessions": "Session affinity: the load balancer pins each user to one server (by cookie or IP hash) so an in-memory session keeps working. Lost if that server dies.",
  "session affinity": "Another name for sticky sessions.",
  "health check": "A small test request (like GET /health) the load balancer sends to each server every few seconds; failing servers are taken out of rotation.",
  "rotation": "The list of servers currently receiving requests from the load balancer.",
  "consistent hashing": "Servers and keys are placed on a hash ring; each key belongs to the next server clockwise. Adding or removing a server moves only about 1/N of the keys.",
  "hash ring": "The circle of hash values 0 … max used by consistent hashing; after the largest value it wraps back to 0.",
  "L4": "Layer 4 (transport layer) load balancer: routes on IP addresses and TCP/UDP ports only. Fast, works for any traffic.",
  "L7": "Layer 7 (application layer) load balancer: reads the HTTP request (path, headers, host, cookies), so it can route /payments and /events differently.",
  "API gateway": "The single entry point in front of many services: authentication, rate limiting, routing to the right service, logging.",
  "reverse proxy": "A server in front of your servers (for example Nginx): one public address, decrypts secure traffic, caches, compresses and hides the servers.",
  "forward proxy": "A server in front of clients that hides them, like an office network or a college filter that blocks sites.",
  // prior terms and abbreviations (spelled out at first use; not bolded)
  "SPOF": "Single point of failure: one part whose failure takes the whole system down (block 06).",
  "stateless server": "An app server that keeps no user data in its own memory between requests (block 06).",
  "session store": "A shared store, such as Redis, that holds every user's session so any server can read it (block 06).",
  "IP address": "Internet Protocol address: the number that identifies a device on the internet, like 49.36.12.7.",
  "HTTP": "HyperText Transfer Protocol: the language of web requests (method, path, headers).",
  "TCP": "Transmission Control Protocol: the reliable transport most internet traffic uses.",
  "UDP": "User Datagram Protocol: a lighter transport with no delivery guarantee, used by games and video calls.",
  "TLS": "Transport Layer Security: the encryption behind secure (https) web traffic.",
  "URL": "Uniform Resource Locator: a web address such as shop.in/cart.",
  "req/s": "Requests per second: how many requests a server receives or can handle each second.",
  "ms": "Milliseconds: thousandths of a second. 5 s = 5,000 ms.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "HLD 3 · Load balancing", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
