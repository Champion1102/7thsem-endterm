// Generates walk.json for System Design block 14, HLD 10 · API protection (walkthrough v2).
// Edit this file, then run:  node lessons/sd-14-api-protection/build_walk.mjs
// and check with:            node lessons/sd-14-api-protection/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Source: guide p7_hld8_10.html (HLD 10) and
// pr_written.html (written-answer variants).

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
const mark = (...ids) => ({ do: "mark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const push = (s, t) => ({ do: "push", stack: s, text: t });
const pop = (s, count) => (count ? { do: "pop", stack: s, count } : { do: "pop", stack: s });

const YR = (s) => "Yaad rakho: " + s;

// ---------- tables ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const rowIds = (name, head) => [head, ...tables[name].cols.map((c) => `${head}:${c}`)];

T("algos", ["How it works", "Good to know"], [
  ["Token bucket", "refill r/s up to b,\n1 token per request", "bursts up to b;\nmost common"],
  ["Leaky bucket", "a line that leaves\nat a fixed rate", "smooth,\nno bursts"],
  ["Fixed window counter", "count per minute,\nreset at :00", "simple; 2×\nat the edge"],
  ["Sliding window", "count over\nthe last 60 s", "accurate;\nmore memory"],
]);
T("methods", ["Sent twice", "Safe to repeat?"], [
  ["GET /seats/14C", "reads twice; nothing changes", "yes"],
  ["PUT /users/7/email", "sets the same email twice", "yes"],
  ["DELETE /cart/items/3", "second time: already gone", "yes"],
  ["POST /payments", "two payments, two charges", "no"],
]);
T("locks", ["How", "The loser sees"], [
  ["Pessimistic locking", "SELECT … FOR UPDATE", "waits, then fails"],
  ["Optimistic locking", "version column", "0 rows → seat taken"],
  ["Redis atomic set", "SET … NX EX 600", "nil → seat taken"],
  ["Unique constraint", "on (show_id, seat_id)", "insert fails"],
]);

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Guide HLD 10";

// ===== c01 · Rate limiting and 429 =====
C("c01", "Rate limiting and 429",
  "Rate limiting caps requests per client per time window and refuses the extra with 429 Too Many Requests plus Retry-After, at the API gateway, with counters in a shared store like Redis.",
  [
    S("c01-why", "why", "One client floods the door",
      st(label("botl", "1,000 requests a second", 190, 85), box("bot", "ticket bot", 190, 150),
        box("you", "you", 190, 420), label("youl", "1 request", 190, 485),
        box("srv", "booking server", 720, 290),
        label("slow", "too busy: your request times out", 720, 370, { tone: "trap", hidden: true })),
      [
        R("A movie site opens bookings for a big film. A ticket bot sends 1,000 requests a second to grab every seat. You send one request.", [arrow("bot", "srv"), arrow("you", "srv")]),
        R("The server can only do so much work per second. The bot's flood uses all of it, so ==your one request waits and times out==. ++One greedy client has hurt everyone else.++", [appear("slow"), tone("trap", "srv")]),
        R("An attacker, or a buggy app retrying in a loop, can flood it the same way. We need a rule: each client gets only so many requests per minute."),
      ], { source: `${G} 10.1` }),
    S("c01-picture", "picture", "Picture it: a metro turnstile",
      st(box("gate", "turnstile: 10 per minute", 500, 300),
        code("in", "people 1 to 10 → through", 500, 170, H),
        code("wait", "person 11 → wait", 500, 430, { tone: "trap", hidden: true })),
      [
        R("Think of a metro turnstile that lets only 10 people through per minute on one ticket. People 1 to 10 walk through, one after another.", [appear("in")]),
        R("Person 11, in the same minute, is stopped and told to wait for the next minute. The turnstile does not ask where anyone is going. ++It only counts++, so stopping someone costs it almost nothing.", [appear("wait")]),
      ], { source: `${G} 10.1 (analogy)` }),
    S("c01-build", "build", "Count each client, refuse the extra",
      st(code("rule", "rule: 5 requests per minute", 500, 70),
        box("ctr", "user42 count: 0 / 5", 500, 180),
        ["#1", "#2", "#3", "#4", "#5", "#6"].map((t, i) => chip(`r${i + 1}`, t, 175 + 130 * i, 310)),
        [1, 2, 3, 4, 5].map((i) => label(`s${i}`, "served", 45 + 130 * i, 380, H)),
        label("s6", "refused", 825, 380, { tone: "trap", hidden: true }),
        label("reset", "next minute: count back to 0", 500, 480, { tone: "reason", hidden: true })),
      [
        R("The server keeps a counter per client. For user42 the rule is five requests per minute. Request 1 arrives: count 1, served.", [set("ctr", "user42 count: 1 / 5"), appear("s1"), mark("r1")]),
        R("Requests 2 to 5 arrive in the same minute. Each adds 1 and is served. The count is 5 of 5.", [set("ctr", "user42 count: 5 / 5"), appear("s2", "s3", "s4", "s5")]),
        R("Request 6 arrives in the same minute. The counter is full, so ==the server refuses it at once==, without doing any real work.", [appear("s6"), tone("trap", "r6")]),
        R("Next minute, the count goes back to 0. ++Refusing is cheap++, so a bot can no longer drown the real work.", [appear("reset"), set("ctr", "user42 count: 0 / 5")]),
      ], { source: `${G} 10.1` }),
    S("c01-name", "name", "Name it: rate limiting, 429, Retry-After",
      st(box("keys", "by API key · user ID · IP address", 500, 110, H),
        code("c429", "HTTP/1.1 429 Too Many Requests", 500, 250, H),
        code("ra", "Retry-After: 30", 500, 350, H),
        label("ranote", "wait 30 seconds, then try again", 500, 420, H)),
      [
        R("This rule is **rate limiting**: cap how many requests one client may make in a time window, and refuse the extra. The client is picked out by an API (Application Programming Interface) key, a user ID (identifier) or an IP (Internet Protocol) address.", [appear("keys")]),
        R("The refusal carries the HTTP (HyperText Transfer Protocol) status code **429 Too Many Requests**.", [appear("c429")]),
        R("It also sends a **Retry-After** header: how many seconds to wait before trying again.", [appear("ra", "ranote")], YR("zyada requests → 429, aur Retry-After batata hai kab wapas aana hai.")),
      ], { source: `${G} 10.1` }),
    S("c01-name2", "name", "Why rate limit, and where",
      st(text("w1", "1. stops abuse and bots (ticket scalpers)", 500, 60),
        text("w2", "2. guards against DoS attacks and retry floods", 500, 115),
        text("w3", "3. a fair share for every client", 500, 170),
        text("w4", "4. keeps the cost under control", 500, 225),
        box("gw", "API gateway", 300, 380, H), box("rd", "Redis: shared counters", 700, 380, H),
        label("gwl", "checks the limit before any service works", 500, 480, H)),
      [
        R("Why rate limit? It stops abuse and bots, such as scalpers grabbing tickets. It guards against DoS (Denial of Service) attacks and accidental retry floods. It keeps use fair between clients, and it keeps cost under control."),
        R("Where? At the API gateway, the single entry point from block 13, before any service does work. The counters live in a shared store like Redis, so every gateway copy sees the same count.", [appear("gw", "rd", "gwl"), arrow("gw", "rd")]),
      ], { source: `${G} 10.1` }),
    S("c01-watch", "watchout", "Watch out: a counter on each gateway copy",
      st(code("lim", "limit: 100 per minute", 500, 60),
        box("g1", "gateway 1: 100", 180, 160), box("g2", "gateway 2: 100", 500, 160), box("g3", "gateway 3: 100", 820, 160),
        code("total", "100 + 100 + 100 = 300", 500, 270, { tone: "trap", hidden: true }),
        box("rd", "Redis: one count, 100", 500, 400, { tone: "reason", hidden: true }),
        label("ok", "every copy reads the same number", 500, 490, H)),
      [
        R("The limit is 100 requests a minute, and three gateway copies sit behind a load balancer. If each copy keeps its own counter in its own memory, each one happily allows 100."),
        R("The load balancer spreads the client's requests across all three. !!So the client really gets 300 a minute!!, three times the limit.", [appear("total")]),
        R("The fix is ++one shared counter++ in Redis. Every copy adds to and reads the same number, so the limit holds however many copies you run.", [hide("total"), appear("rd", "ok"), arrow("g1", "rd"), arrow("g2", "rd"), arrow("g3", "rd")]),
      ], { source: `${G} 10.1 ("counters in a shared store like Redis so every gateway node sees the same count")` }),
    S("c01-check", "check", "Check: the 61st request",
      st(code("q", "61st request in the same minute", 500, 220), label("lim", "limit: 60 per minute per API key", 500, 320)),
      [R("Think about what the gateway does once a client has used up its window.")],
      { check: {
        prompt: "A public API allows 60 requests per minute per API key. A client sends its 61st request inside the same minute. What should the API gateway return?",
        options: ["200 OK, after holding the request until the next minute", "429 Too Many Requests, with a Retry-After header", "500 Internal Server Error", "404 Not Found"],
        answer: 1,
        why: "The client is over its limit, so the gateway refuses the request cheaply with 429 Too Many Requests. The Retry-After header tells the client how long to wait. Nothing is wrong with the server, and the address exists.",
        wrong: { 0: "Holding requests open would tie up the gateway, which is the very load rate limiting exists to avoid. The extra request is refused, not parked.", 2: "500 means the server itself broke. Here the server is fine; the client is over its limit.", 3: "404 means the address does not exist. The endpoint exists; the client has simply sent too many requests." },
      } }),
    S("c01-exam", "exam", "Exam line: rate limiting",
      st(code("e1", "bots · scalpers · one client hogging", 500, 120),
        code("e2", "→ rate limiting at the API gateway", 500, 220, H),
        code("e3", "→ 429 + Retry-After", 500, 320, H),
        code("e4", "per-copy counters = N × the limit", 500, 440, { tone: "trap", hidden: true })),
      [
        R("[[When a question mentions bots, scalpers, abuse, or one client hogging an API, the answer is rate limiting at the API gateway, returning 429 with Retry-After.]]", [appear("e2", "e3")]),
        R("If it asks why the limit fails with many gateway copies, the answer is separate counters. Fix it with one shared counter in Redis.", [appear("e4")]),
      ], { source: "Guide last-hour sheet: \"Gateway: auth, rate limit (429), routing\"" }),
  ]);

// ===== c02 · Token bucket and other algorithms =====
C("c02", "Token bucket and the other algorithms",
  "Token bucket: refill r tokens per second up to capacity b; a request takes a token; empty → 429; it allows bursts up to b. Leaky bucket = smooth; fixed window = 2× burst at the edge; sliding window = accurate.",
  [
    S("c02-why", "why", "The counter that resets on the minute",
      st(box("w1", "12:00:00 – 12:00:59", 280, 190), box("w2", "12:01:00 – 12:01:59", 720, 190),
        label("lw1", "count: 0 → 100", 280, 270, H), label("lw2", "reset: 0 → 100", 720, 270, H),
        chip("b1", "100 at :59", 280, 350, H), chip("b2", "100 at :00", 720, 350, H),
        code("tot", "200 requests in 2 seconds", 500, 470, { tone: "trap", hidden: true })),
      [
        R("Our counter from before resets at the start of each minute, and the limit is 100 a minute. A client sends nothing for 59 seconds, then 100 requests at 12:00:59. All 100 fit.", [appear("lw1", "b1")]),
        R("The clock passes 12:01:00 and the counter resets. The client sends another 100 at once. !!That is 200 requests in 2 seconds!!, twice the limit, and every one is allowed.", [appear("lw2", "b2", "tot")]),
        R("So we want a rule that ++allows a small burst++ but holds the average rate steady. The most common rule uses a bucket of tokens."),
      ], { source: `${G} 10.1 table` }),
    S("c02-build1", "build", "A bucket of tokens",
      st(label("cap", "holds at most 3", 500, 95),
        stack("bucket", "● ● ●", 500, 170, { w: 260 }),
        label("refill", "+1 token every second", 500, 245),
        ["#1", "#2", "#3", "#4"].map((t, i) => chip(`q${i + 1}`, t, 230 + 180 * i, 340)),
        [1, 2, 3].map((i) => label(`st${i}`, "served", 50 + 180 * i, 410, H)),
        label("st4", "429 · Retry-After: 1", 770, 410, { tone: "trap", hidden: true })),
      [
        R("Picture a bucket that holds at most 3 tokens. It starts full. A new token drops in every second, but ++the bucket never holds more than 3++.", [mark("bucket")]),
        R("Four requests arrive at the same moment. A request must take one token to pass. Requests 1, 2 and 3 each take one and are served.", [pop("bucket", 3), appear("st1", "st2", "st3")]),
        R("Request 4 finds the bucket empty. ==It is refused with 429== and Retry-After: 1, because the next token comes in one second.", [appear("st4"), tone("trap", "q4")]),
      ], { source: `${G} 10.1 (token bucket; new example b = 3, r = 1)` }),
    S("c02-build2", "build", "Refill, and why bursts are allowed",
      st(code("clock", "t = 1 s", 500, 70),
        stack("bucket", "", 500, 170, { w: 260 }),
        chip("q5", "#5", 500, 300, H), label("st5", "served", 500, 365, H),
        label("full", "full at 3: extra tokens spill away", 500, 450, H),
        label("burst", "a burst of up to 3 is allowed", 500, 520, { tone: "reason", hidden: true })),
      [
        R("One second later, one token has dropped into the empty bucket.", [push("bucket", "●")]),
        R("Request 5 arrives, takes the token and is served. A client that keeps sending gets one request a second: the refill rate.", [appear("q5", "st5"), pop("bucket")]),
        R("Now the client goes quiet for 5 seconds. Tokens drop in: 1, 2, 3. Then the bucket is full, and ==further tokens spill away==.", [push("bucket", "●"), push("bucket", "●"), push("bucket", "●"), set("clock", "t = 6 s"), appear("full")]),
        R("So a client that was quiet may send ++a burst of up to 3++ at once. A client that floods gets only the refill rate.", [appear("burst")]),
      ], { source: `${G} 10.1` }),
    S("c02-name", "name", "Name it: token bucket",
      st(code("n1", "capacity b = 3 tokens", 500, 120, H), code("n2", "refill r = 1 token per second", 500, 210, H),
        code("n3", "each request takes 1 token", 500, 300, H), code("n4", "empty bucket → 429", 500, 390, { tone: "trap", hidden: true })),
      [
        R("This is the **token bucket** algorithm, the most common rate limiter. The bucket refills at r tokens per second, up to its capacity b. Each request takes one token.", [appear("n1", "n2", "n3")]),
        R("An empty bucket means 429. ++It allows short bursts up to b++, while the long-run rate stays at r. In our example, b = 3 and r = 1 per second.", [appear("n4")], YR("token hai toh andar, bucket khaali toh 429.")),
      ], { source: `${G} 10.1` }),
    S("c02-name2", "name", "Name it: three other algorithms",
      tb("algos", { hidden: [...rowIds("algos", "Leaky bucket"), ...rowIds("algos", "Fixed window counter"), ...rowIds("algos", "Sliding window")] }),
      [
        R("A **leaky bucket** works the other way: requests wait in a line and leave at a fixed rate, like water dripping from a hole. The output is smooth, with no bursts.", [appear(...rowIds("algos", "Leaky bucket"))]),
        R("Our minute counter is a **fixed window counter**: count per minute, reset at :00. It is simple, but up to 2× the limit can slip through at the window edge.", [appear(...rowIds("algos", "Fixed window counter"))]),
        R("A **sliding window** counts the requests in the last 60 seconds, measured back from now, exactly or by a weighted estimate. It is accurate but needs more memory.", [appear(...rowIds("algos", "Sliding window"))]),
      ], { source: `${G} 10.1 table` }),
    S("c02-watch", "watchout", "Watch out: the window edge",
      st(code("lim", "limit: 100 per minute", 500, 60),
        label("fw", "fixed window", 150, 170), code("fwr", "100 + 100 = 200 pass", 600, 170, { tone: "trap", hidden: true }),
        label("sw", "sliding window", 150, 290), code("swr", "100 pass, 100 → 429", 600, 290, { tone: "reason", hidden: true }),
        label("k1", "edge bursts → fixed window", 500, 400, H),
        label("k2", "smooth, fixed rate → leaky bucket", 500, 455, H),
        label("k3", "bursts up to b → token bucket", 500, 510, H)),
      [
        R("Limit 100 a minute: 100 requests at 12:00:59, then 100 at 12:01:00. A fixed window sees two different minutes with 100 each. !!It allows all 200 in 2 seconds.!!", [appear("fwr")]),
        R("A sliding window looks back 60 seconds from 12:01:00. It already sees 100, so ++it refuses the second batch++.", [appear("swr")]),
        R("Match the clue to the algorithm. Edge bursts point to the fixed window. A smooth, fixed output rate points to the leaky bucket. Bursts allowed up to a size point to the token bucket.", [appear("k1", "k2", "k3")]),
      ], { source: `${G} 10.1 table` }),
    S("c02-check", "check", "Check: count the refusals",
      st(code("g1", "b = 5, r = 1 per second, full at t = 0", 500, 200), code("g2", "t = 0: 8 requests · t = 2 s: 3 requests", 500, 300)),
      [R("Spend the tokens at t = 0, then add what refills before t = 2 s.")],
      { check: {
        prompt: "A token bucket has capacity 5 and refills 1 token per second. It starts full. 8 requests arrive together at t = 0, and 3 more arrive together at t = 2 s. How many of the 11 requests get 429?",
        options: ["3", "4", "6", "1"],
        answer: 1,
        why: "At t = 0 the 5 tokens serve 5 requests and 3 get 429; the bucket is now empty. By t = 2 s, 2 tokens have dropped in, so 2 of the 3 new requests are served and 1 gets 429. Total refused: 3 + 1 = 4.",
        wrong: { 0: "3 counts only the first burst. At t = 2 s only 2 tokens have refilled, so one of the 3 new requests is refused too.", 2: "6 forgets the refill: 2 tokens drop in between t = 0 and t = 2 s, so 2 of the later requests are served.", 3: "1 counts only the second burst. At t = 0, 8 requests meet just 5 tokens, so 3 are refused there." },
      } }),
    S("c02-exam", "exam", "Exam: write the rate-limiting answer",
      st(code("d1", "1 What: cap requests per client per window", 500, 90, H),
        code("d2", "2 How: token bucket at the API gateway,", 500, 180, H),
        code("d3", "counters in Redis, excess → 429", 500, 240, H),
        code("d4", "3 Example: ticket bot → 429 + Retry-After", 500, 340, H),
        code("d5", "4 Trade-off: too strict refuses real users", 500, 440, H)),
      [
        R("[[Written variant \"Why rate limiting? How?\" Step 1, definition:]] rate limiting caps how many requests a client, by API key, user or IP, may make per time window.", [appear("d1")]),
        R("[[Step 2, how:]] a token bucket or sliding window at the API gateway, counters in Redis, excess refused with 429.", [appear("d2", "d3")]),
        R("[[Step 3, example:]] a scalper bot gets 429 and Retry-After; it stops abuse and DoS, keeps use fair, controls cost.", [appear("d4")]),
        R("[[Step 4, trade-off:]] a limit set too low refuses real users, so allow bursts with the token bucket.", [appear("d5")]),
      ], { source: "pr_written.html, variant \"Why rate limiting? How?\"" }),
  ]);

// ===== c03 · Idempotency =====
C("c03", "Idempotency",
  "Idempotent = doing it many times has the same effect as doing it once. GET, PUT and DELETE are idempotent; POST is not (two POST /payments = two charges).",
  [
    S("c03-why", "why", "The reply that never came back",
      st(box("app", "app", 130, 220), box("srv", "payment server", 520, 220), code("ch", "charged: ₹0", 850, 220),
        label("lost", "reply lost on the way back", 330, 330, { tone: "trap", hidden: true }),
        label("retry", "the app tries again", 330, 110, H)),
      [
        R("You tap Pay on a ₹500 ticket. Your app sends the request, and the server charges your card.", [arrow("app", "srv"), set("ch", "charged: ₹500")]),
        R("The reply is on its way back when the network drops it. ==Your app waits, then times out==. It cannot tell whether the payment happened.", [appear("lost")]),
        R("So the app tries again, which seems sensible. !!The server sees a brand-new payment and charges again!!. You paid ₹1,000 for one ticket.", [appear("retry"), set("ch", "charged: ₹1,000"), tone("trap", "ch")]),
      ], { source: `${G} 10.2 ("pay ₹500 … the response is lost")` }),
    S("c03-picture", "picture", "Picture it: a lift button",
      st(box("btn", "lift button", 280, 250), code("pressed", "pressed 5 times", 280, 380, H),
        box("lift", "the lift comes once", 720, 250, { tone: "reason", hidden: true })),
      [
        R("You are in a hurry, so you press the lift button five times. Does the lift come five times? No.", [appear("pressed")]),
        R("The first press calls the lift. ++Every extra press changes nothing++: the lift is already coming. Pressing again is always safe. A payment is the opposite: every extra 'press' takes more money.", [appear("lift"), arrow("btn", "lift")]),
      ], { source: `${G} 10.2 (analogy)` }),
    S("c03-build", "build", "Send each request twice",
      tb("methods", { hidden: tables.methods.rows.flatMap((r) => tables.methods.cols.map((c) => `${r.head}:${c}`)) }),
      [
        R("Let us send four kinds of request twice each. GET reads seat 14C. Reading twice changes nothing on the server.", [appear("GET /seats/14C:Sent twice", "GET /seats/14C:Safe to repeat?")]),
        R("PUT sets user 7's email to a value. Setting the same value twice leaves the same email.", [appear("PUT /users/7/email:Sent twice", "PUT /users/7/email:Safe to repeat?")]),
        R("DELETE removes cart item 3. The second time it is already gone, so nothing more changes.", [appear("DELETE /cart/items/3:Sent twice", "DELETE /cart/items/3:Safe to repeat?")]),
        R("POST /payments creates a new payment each time. !!Twice means two payments and two charges!!. That is our ₹1,000 bug.", [appear("POST /payments:Sent twice", "POST /payments:Safe to repeat?"), tone("trap", "POST /payments:Safe to repeat?")]),
      ], { source: `${G} 10.2` }),
    S("c03-name", "name", "Name it: idempotent",
      st(code("n1", "many times = the same effect as once", 500, 120, H),
        chip("get", "GET", 300, 260, { tone: "reason", hidden: true }), chip("put", "PUT", 500, 260, { tone: "reason", hidden: true }),
        chip("del", "DELETE", 700, 260, { tone: "reason", hidden: true }),
        chip("post", "POST", 500, 390, { tone: "trap", hidden: true }), label("postl", "not idempotent", 500, 460, H)),
      [
        R("An operation is **idempotent** if doing it many times has the same effect as doing it once. Pressing the lift button is idempotent.", [appear("n1")]),
        R("GET, PUT and DELETE are idempotent by design, so they are safe to repeat. POST is not: two POST /payments calls mean two charges.", [appear("get", "put", "del", "post", "postl")], YR("idempotent = kitni bhi baar karo, asar ek hi baar.")),
      ], { source: `${G} 10.2` }),
    S("c03-watch", "watchout", "Watch out: the reply may differ",
      st(code("d1", "DELETE /cart/items/3 → 200 OK", 500, 140),
        code("d2", "DELETE /cart/items/3 → 404", 500, 240, H),
        code("st", "server: item 3 gone, once", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Delete cart item 3. The first DELETE removes it and replies 200 OK. The second DELETE finds nothing and may reply 404 Not Found.", [appear("d2")]),
        R("The replies differ, but !!that does not break idempotency!!. The effect on the server is the same: item 3 is gone, once. ++Idempotent is about the effect, not the reply.++", [appear("st")]),
      ], { source: `${G} 10.2` }),
    S("c03-check", "check", "Check: which one is unsafe to repeat?",
      st(code("q", "request timed out: send it again?", 500, 250)),
      [R("Ask of each request: does the second copy change anything more?")],
      { check: {
        prompt: "Each request below timed out, and the client cannot tell whether it ran. Which one is NOT safe to send again as it is?",
        options: ["GET /orders/42", "PUT /users/7/email with the same new email", "POST /payments with amount ₹500", "DELETE /cart/items/3"],
        answer: 2,
        why: "POST is not idempotent: each POST /payments creates a new payment, so a repeat after an unseen success charges ₹500 again. GET only reads, PUT sets the same value again and DELETE removes something already gone.",
        wrong: { 0: "GET only reads data. Reading twice changes nothing, so it is safe to repeat.", 1: "PUT sets the email to the same value. The second time the email is already that value, so the effect is the same.", 3: "DELETE is idempotent: the second time, item 3 is already gone, so nothing more changes, even if the reply is 404." },
      } }),
    S("c03-exam", "exam", "Exam line: idempotent",
      st(code("e1", "idempotent: many times = once", 500, 170), code("e2", "GET, PUT, DELETE: yes · POST: no", 500, 290, H)),
      [
        R("[[Definition to write: an operation is idempotent if doing it many times has the same effect as doing it once.]]"),
        R("[[Know the split: GET, PUT and DELETE are idempotent; POST is not, so two POST /payments calls mean two charges.]] An MCQ may hide this inside a payment or order story.", [appear("e2")]),
      ], { source: `${G} 10.2` }),
  ]);

// ===== c04 · Idempotency key =====
C("c04", "Idempotency key",
  "The client sends a unique idempotency key (a UUID) per logical operation with every retry; the server stores key → result and returns the saved result for a repeat; a unique constraint on the key stops races.",
  [
    S("c04-why", "why", "We still have to retry",
      st(box("app", "app", 160, 220), box("srv", "payment server", 600, 220),
        label("must", "a timeout leaves the user unsure", 380, 330, { tone: "trap" }),
        label("goal", "goal: a retry that can never charge twice", 500, 450, { tone: "reason", hidden: true })),
      [
        R("We cannot simply stop retrying. After a timeout the user does not know if they paid, and the network fails often. Often the first try never even reached the server.", [arrow("app", "srv")]),
        R("But a payment is a POST, and repeating a POST charges again. ==So we need a retry that the server can recognise== as the same payment. That is the goal.", [appear("goal")]),
      ], { source: `${G} 10.2` }),
    S("c04-build1", "build", "A key for one payment",
      st(box("app", "app", 110, 200), chip("key", "key 7f3a", 110, 330, H),
        box("srv", "payment server", 470, 200), code("ch", "charged: ₹0", 830, 200),
        box("store", "saved: (none)", 470, 400),
        label("lost", "reply lost, app times out", 290, 110, { tone: "trap", hidden: true })),
      [
        R("Before paying, the app makes up a unique key for this one payment, say 7f3a. It sends the key along with the request.", [appear("key"), arrow("app", "srv")]),
        R("The server checks its saved keys. 7f3a is new, so it charges ₹500 and ==saves 7f3a → paid, receipt R1==.", [set("ch", "charged: ₹500"), set("store", "saved: 7f3a → paid, R1"), arrow("srv", "store")]),
        R("The reply is lost again and the app times out. It retries, ++with the same key 7f3a++, because this is still the same payment.", [appear("lost"), mark("key")]),
      ], { source: `${G} 10.2` }),
    S("c04-build2", "build", "The retry finds the key",
      st(box("app", "app", 110, 200), chip("key", "key 7f3a", 110, 330),
        box("srv", "payment server", 470, 200), code("ch", "charged: ₹500", 830, 200),
        box("store", "saved: 7f3a → paid, R1", 470, 400),
        label("done", "app shows: Payment done", 290, 110, { tone: "reason", hidden: true }),
        chip("key2", "key 9b21", 830, 480, H), label("k2l", "next week: new payment, new key", 790, 550, H)),
      [
        R("The retry arrives. The server looks up 7f3a and finds it. It does not charge again. ==It returns the saved result==: paid, receipt R1.", [arrow("app", "srv"), arrow("srv", "store"), mark("store")]),
        R("Charged stays at ₹500. The app gets its answer and shows Payment done. The user paid once, however many retries it took.", [appear("done"), tone("reason", "ch")]),
        R("A different payment, say a second ticket next week, gets a new key such as 9b21, so it is charged normally. ++One key means one logical payment.++", [appear("key2", "k2l")]),
      ], { source: `${G} 10.2` }),
    S("c04-name", "name", "Name it: idempotency key, unique constraint",
      st(code("h", "Idempotency-Key: 7f3a", 500, 110, H), code("sv", "server saves: key → result", 500, 210, H),
        code("uq", "UNIQUE (idempotency_key)", 500, 330, H), label("uql", "two retries at once: only one insert wins", 500, 410, H)),
      [
        R("The key is an **idempotency key**: a unique ID per logical operation, usually a UUID (Universally Unique Identifier), sent with every retry in a header like Idempotency-Key: 7f3a.", [appear("h")]),
        R("The server stores key → result. If the key was already processed, it returns the saved result instead of acting again.", [appear("sv")]),
        R("If two retries arrive at the same instant, a **unique constraint** on the key column in the DB (database) lets only one insert win; the other reads the saved result.", [appear("uq", "uql")], YR("same key, same result: paisa ek hi baar katega.")),
      ], { source: `${G} 10.2` }),
    S("c04-watch", "watchout", "Watch out: a new key on every try",
      st(code("w1", "try 1: key a1 → charge", 500, 120), code("w2", "retry: key c9 → charge again", 500, 210, { tone: "trap", hidden: true }),
        code("r1", "make the key once, before try 1", 500, 350, { tone: "reason", hidden: true }),
        code("r2", "reuse it on every retry", 500, 440, { tone: "reason", hidden: true })),
      [
        R("A common mistake: the app makes a fresh key each time it sends. Try 1 goes with key a1, the retry with key c9. !!The server sees two different payments and charges twice.!!", [appear("w2")]),
        R("The key belongs to the payment, not to the attempt. ++Make it once, before the first try++, keep it, and send the same key on every retry of that payment.", [appear("r1", "r2")]),
      ], { source: `${G} 10.2 ("unique key per logical operation and sends it with every retry")` }),
    S("c04-check", "check", "Check: the second attempt",
      st(code("q", "same Idempotency-Key, second attempt", 500, 250)),
      [R("The first attempt already charged the card. What does the server do now?")],
      { check: {
        prompt: "A client retries POST /payments after a timeout, sending the same Idempotency-Key it used the first time. The first attempt had in fact charged the card. What should the server do?",
        options: ["Charge again, since it is a new HTTP request", "Return the saved result of the first attempt without charging", "Reply 429 Too Many Requests", "Refund the first charge, then charge again"],
        answer: 1,
        why: "The server stored key → result when it charged the first time. Seeing the same key, it knows this is the same payment, so it returns that saved result and charges nothing. The user pays exactly once.",
        wrong: { 0: "Charging again is exactly the double charge the key exists to prevent. Same key means same payment.", 2: "429 is for clients over a rate limit. One retry is not too many requests, and it would leave the user unsure.", 3: "Refund and recharge does pointless money movement and can fail halfway. The saved result already answers the client." },
      } }),
    S("c04-exam", "exam", "Exam: write the idempotency answer",
      st(code("d1", "1 What: many times = same effect as once", 500, 90, H),
        code("d2", "2 Why: reply lost → client retries", 500, 180, H),
        code("d3", "3 Example: POST /payments twice = 2 charges", 500, 270, H),
        code("d4", "4 Fix: key per operation, saved result", 500, 360, H),
        label("d5", "the last line (retry timing) comes in the next concept", 500, 460, H)),
      [
        R("[[Written variant \"What is idempotency? Why does it matter for retries?\" Step 1:]] an operation is idempotent if repeating it has the same effect as doing it once.", [appear("d1")]),
        R("[[Step 2:]] networks fail after the server acts but before the client hears back, so clients retry.", [appear("d2")]),
        R("[[Step 3:]] for a POST payment, that retry charges twice.", [appear("d3")]),
        R("[[Step 4:]] send an idempotency key with the request and every retry; the server stores the result per key and returns it for repeats.", [appear("d4", "d5")]),
      ], { source: "pr_written.html, variant \"What is idempotency? Why does it matter for retries?\"" }),
  ]);

// ===== c05 · Safe retries =====
C("c05", "Safe retries",
  "Retry only transient errors (timeouts, 503), with exponential backoff (1 s, 2 s, 4 s …) plus jitter, a maximum retry count, and only for idempotent operations or with an idempotency key.",
  [
    S("c05-why", "why", "Retrying the wrong way",
      st(code("t0", "10,000 clients time out at once", 500, 110),
        box("srv", "struggling server", 500, 240),
        code("t1", "all 10,000 retry at once", 500, 370, { tone: "trap", hidden: true }),
        label("nb", "it never gets a moment to recover", 500, 460, { tone: "trap", hidden: true })),
      [
        R("A server slows down for a moment. 10,000 phones are waiting on it, and all of them time out at the same second.", [arrow("t0", "srv")]),
        R("If every phone retries straight away, the server is hit by 10,000 requests again, then again, and again. !!It never gets a moment to recover.!! So retries need rules: when to retry, how long to wait, and when to stop.", [appear("t1", "nb")]),
      ], { source: `${G} 10.2` }),
    S("c05-build", "build", "Wait longer each time, plus a little randomness",
      st(label("la", "client A: waits 1 s, 2 s, 4 s", 500, 120),
        chip("a1", "#1", 90, 200, { tone: "trap" }), chip("a2", "#2", 210, 200, { tone: "trap", hidden: true }),
        chip("a3", "#3", 450, 200, { tone: "trap", hidden: true }), chip("a4", "#4", 930, 200, { tone: "trap", hidden: true }),
        label("wa1", "1 s", 150, 260, H), label("wa2", "2 s", 330, 260, H), label("wa3", "4 s", 690, 260, H),
        label("lb", "client B: same waits, plus a random extra", 500, 350, H),
        chip("b1", "#1", 90, 420, H), chip("b2", "#2", 246, 420, H), chip("b3", "#3", 498, 420, H), chip("b4", "#4", 906, 420, H),
        label("stop", "after 3 retries: stop and show an error", 500, 520, { tone: "trap", hidden: true })),
      [
        R("Client A's try 1 at 0 s times out. It waits 1 second, then sends try 2.", [appear("a2", "wa1")]),
        R("Try 2 fails too. Wait 2 seconds, try 3 at 3 s. Then wait 4 seconds, try 4 at 7 s. ==Each wait doubles.==", [appear("a3", "a4", "wa2", "wa3"), trace("a1", "a2", "a3", "a4")]),
        R("Client B uses the same waits plus a small random extra. Its tries land at 0, 1.3, 3.4 and 6.8 s. ++Ten thousand clients spread out instead of striking together.++", [appear("lb", "b1", "b2", "b3", "b4")]),
        R("Stop after a set number of retries, here 3, and show an error. Retrying forever only adds load.", [appear("stop")]),
      ], { source: `${G} 10.2 (1 s, 2 s, 4 s; new example jitter values)` }),
    S("c05-name", "name", "Name it: transient error, exponential backoff, jitter",
      st(code("n1", "retry: timeout, 503", 500, 100, { tone: "reason", hidden: true }),
        code("n2", "never retry: 400 Bad Request", 500, 190, { tone: "trap", hidden: true }),
        code("n3", "wait 1 s, 2 s, 4 s … + random", 500, 300, H),
        code("n4", "max 3 retries; idempotent or keyed", 500, 410, H)),
      [
        R("Retry only on a **transient error**: a failure that may pass by itself, like a timeout or 503 Service Unavailable. A 400 Bad Request will fail the same way every time, so never retry it.", [appear("n1", "n2")]),
        R("Waiting 1 s, 2 s, 4 s, doubling each time, is **exponential backoff**. The random extra is **jitter**; it stops clients retrying in sync.", [appear("n3")]),
        R("Cap the number of retries, and retry only operations that are idempotent or carry an idempotency key.", [appear("n4")], YR("ruko, double karo, thoda random jodo, aur gin ke retry karo.")),
      ], { source: `${G} 10.2 ("Safe retries")` }),
    S("c05-watch", "watchout", "Watch out: retrying a 429 at once",
      st(code("r", "429 · Retry-After: 30", 500, 120),
        code("bad", "retry at once → 429 again", 500, 240, { tone: "trap", hidden: true }),
        code("good", "wait 30 s, then retry", 500, 360, { tone: "reason", hidden: true })),
      [
        R("A rate-limited client gets 429 with Retry-After: 30. !!Retrying at once just earns another 429!!, and it burns more of the server's time.", [appear("bad")]),
        R("A 429 is not a reason to give up, nor to hammer. ++Wait the time the server asked for++, then retry. If there is no Retry-After header, use exponential backoff with jitter.", [appear("good")]),
      ], { source: `${G} 10.1–10.2` }),
    S("c05-check", "check", "Check: the safest policy",
      st(code("q", "POST /orders + key · timed out", 500, 250)),
      [R("Think about load on the server and about double orders.")],
      { check: {
        prompt: "A mobile app's POST /orders request, sent with an idempotency key, times out. Which retry policy is the safest?",
        options: ["Retry immediately in a loop until it succeeds", "Retry up to 3 times, waiting 1 s, 2 s, then 4 s, each plus a random extra", "Retry exactly every 1 second, with no limit", "Retry with a new idempotency key each time"],
        answer: 1,
        why: "A timeout is transient, and the key makes the POST safe to repeat. Exponential backoff with jitter gives the server room to recover and spreads clients out, and the cap of 3 stops endless load.",
        wrong: { 0: "Retrying at once in a loop is the retry flood that keeps a struggling server down.", 2: "Fixed 1-second retries from many clients land in sync, and with no limit they never stop.", 3: "A new key makes each retry look like a new order, so the server may create duplicates." },
      } }),
    S("c05-exam", "exam", "Exam line: safe retries",
      st(code("e1", "transient only: timeout, 503", 500, 130), code("e2", "1 s, 2 s, 4 s + jitter, max N", 500, 240, H),
        code("e3", "idempotent, or with a key", 500, 350, H)),
      [
        R("[[Safe retries: only on transient errors such as timeouts and 503, with exponential backoff plus jitter, a maximum retry count, and only for idempotent operations or with an idempotency key.]]", [appear("e2", "e3")]),
        R("This is also the last line of the idempotency written answer: retries should use exponential backoff with jitter."),
      ], { source: `${G} 10.2; pr_written.html idempotency variant` }),
  ]);

// ===== c06 · Seat hold race =====
C("c06", "Seat hold race",
  "Read-then-write lets two users both hold one seat (a race condition). Make check-and-set atomic, e.g. Redis SET seat:14C user42 NX EX 600, so the seat gets a temporary hold that expires.",
  [
    S("c06-why", "why", "Two people, one seat",
      st(chip("asha", "Asha", 250, 180), chip("ravi", "Ravi", 750, 180),
        box("seat", "seat 14C: free", 500, 350),
        label("twice", "sold twice?", 500, 460, { tone: "trap", hidden: true })),
      [
        R("A movie show is almost full. Seat 14C is free. Asha and Ravi, on two phones, tap 14C at the same moment.", [arrow("asha", "seat"), arrow("ravi", "seat")]),
        R("If both get the seat, one of them will reach the cinema and find someone in it. !!Selling one seat twice is the worst bug a booking system can have.!! Let us see how simple code lets it happen.", [appear("twice")]),
      ], { source: `${G} 10.3` }),
    S("c06-build1", "build", "The simple way: read, then write",
      st(label("ha", "Asha's request", 260, 70), label("hr", "Ravi's request", 740, 70), label("time", "time ↓", 500, 230),
        code("a1", "read 14C → free", 260, 150), code("r1", "read 14C → free", 740, 230, H),
        code("a2", "write 14C = held", 260, 310, H), code("r2", "write 14C = held", 740, 390, H),
        code("res", "both told: the seat is yours", 500, 500, { tone: "trap", hidden: true })),
      [
        R("The simple code does two steps: first read the seat, then write held. Asha's request reads 14C and sees free.", [mark("a1")]),
        R("Before Asha's write lands, Ravi's request also reads 14C. ==It still sees free==.", [appear("r1")]),
        R("Asha's request writes held. Then Ravi's request writes held right over it. !!Both are told the seat is theirs.!! ++The gap between the read and the write let both in.++", [appear("a2", "r2", "res")]),
      ], { source: `${G} 10.3 (new example names)` }),
    S("c06-build2", "build", "One step that cannot be split",
      st(code("c1", "SET seat:14C asha NX EX 600", 420, 150), code("o1", "OK", 820, 150, { tone: "reason", hidden: true }),
        code("c2", "SET seat:14C ravi NX EX 600", 420, 260, H), code("o2", "(nil): taken", 820, 260, { tone: "trap", hidden: true }),
        label("l1", "NX: only if nobody has it", 420, 345), label("l2", "EX 600: gone after 10 minutes", 420, 395),
        label("gap", "check and set happen as one step", 500, 490, { tone: "reason", hidden: true })),
      [
        R("The fix: make check and set one step. Redis does this. NX (only if Not eXists) means set the key only if nobody holds it. EX (EXpire) 600 means delete it after 600 seconds."),
        R("Asha's command arrives first: OK, she holds 14C. Ravi's arrives a moment later. The key already exists, so ==nothing is set==, and he sees seat taken.", [appear("o1", "c2", "o2")]),
        R("++Nobody can slip between the check and the set.++ Asha has 600 seconds, 10 minutes, to pay. If she leaves, the key expires and 14C is free.", [appear("gap")]),
      ], { source: `${G} 10.3 ("SET seat:14C user42 NX EX 600")` }),
    S("c06-name", "name", "Name it: race condition, atomic, temporary hold",
      st(code("n1", "read-then-write gap", 500, 110, { tone: "trap", hidden: true }),
        code("n2", "one step, no gap", 500, 230, { tone: "reason", hidden: true }),
        code("n3", "held for Asha · expires in 600 s", 500, 350, H)),
      [
        R("Two requests slipping through a read-then-write gap is a **race condition**.", [appear("n1")]),
        R("An operation that happens all at once, with no gap anyone can slip into, is **atomic**. SET with NX is atomic.", [appear("n2")]),
        R("Held for Asha, expiring in 10 minutes, is a **temporary hold**: a lock with an expiry, its TTL (time to live). The hold must be atomic, so two users can never both get it.", [appear("n3")], YR("check aur set ek hi step mein, warna do log ek seat le jayenge.")),
      ], { source: `${G} 10.3` }),
    S("c06-check", "check", "Check: the if-then-set code",
      st(code("c1", "if seat.status == 'AVAILABLE':", 500, 200), code("c2", "    seat.status = 'HELD'", 500, 270),
        label("l", "two requests run this at the same moment", 500, 380)),
      [R("Picture the two requests running these two lines side by side.")],
      { check: {
        prompt: "The booking code is: if seat.status == 'AVAILABLE': seat.status = 'HELD'. Two users' requests run it for the same seat at the same moment. What can happen?",
        options: ["Only the first request can win, because the code checks the status", "Both requests can read AVAILABLE before either writes, so both users are told they hold the seat", "The database always rejects the second write", "The seat goes straight to BOOKED"],
        answer: 1,
        why: "The read and the write are two separate steps, with a gap between them. Both requests can pass the if before either writes HELD, so both succeed. This race condition needs an atomic hold.",
        wrong: { 0: "The check helps only if nothing happens between the check and the write. Here both checks can run first.", 2: "A plain UPDATE of a status column is accepted both times. Only an atomic hold or a unique constraint would stop it.", 3: "Nothing here books the seat; the code only sets HELD, and payment comes later." },
      } }),
    S("c06-exam", "exam", "Exam line: the atomic hold",
      st(code("e1", "select seat → atomic hold + expiry", 500, 170), code("e2", "SET seat:14C user42 NX EX 600", 500, 290, H)),
      [
        R("[[When two users can grab the same seat, write: place a temporary hold that is atomic and has an expiry, for example SET seat:14C user42 NX EX 600.]]", [appear("e2")]),
        R("Name the bug too: the read-then-write gap is a race condition. The next concept gives the database ways to do the same thing."),
      ], { source: `${G} 10.3` }),
  ]);

// ===== c07 · Ways to make the hold atomic =====
C("c07", "Ways to make the hold atomic",
  "Pessimistic locking (SELECT … FOR UPDATE), optimistic locking (version column; 0 rows updated = someone else won), Redis SET NX EX, and a unique constraint on (show_id, seat_id) as the last line of defence. Lock at select, not at view.",
  [
    S("c07-why", "why", "The seats also live in a database",
      st(box("rd", "Redis: SET … NX EX", 260, 230), box("db", "seats table", 740, 230),
        label("dbl", "the real seat rows live here", 740, 310)),
      [
        R("Redis is one way to make the hold one step. But the show's seats and bookings live in a SQL (Structured Query Language) database too, as rows in a seats table.", [mark("db")]),
        R("Databases have two classic ways to stop two buyers from writing the same row at once, plus a safety net at the end. We build each on seat 14C."),
      ], { source: `${G} 10.3` }),
    S("c07-build1", "build", "A version number on the row",
      st(code("row", "14C: AVAILABLE, version 7", 500, 60),
        code("u1", "UPDATE seats SET status='HELD',", 500, 150), code("u2", "version = version + 1", 500, 205),
        code("u3", "WHERE id='14C'", 500, 260), code("u4", "AND status='AVAILABLE' AND version=7", 500, 315),
        code("ra", "Asha: 1 row updated → held, v8", 500, 410, { tone: "reason", hidden: true }),
        code("rr", "Ravi: 0 rows updated → taken", 500, 490, { tone: "trap", hidden: true })),
      [
        R("Give the row a version number. Seat 14C is AVAILABLE at version 7, and both Asha's and Ravi's requests read version 7.", [mark("row")]),
        R("Each request sends this UPDATE. It changes the row only if it is still AVAILABLE and still at version 7. Asha's runs first: ==1 row updated==, the seat is held, version 8.", [appear("ra")]),
        R("Ravi's UPDATE now finds version 8, not 7. ++0 rows updated means someone else won++, so the app tells Ravi the seat is taken.", [appear("rr")]),
      ], { source: `${G} 10.3` }),
    S("c07-build2", "build", "Lock the row before reading it",
      st(code("b1", "BEGIN;", 500, 70), code("b2", "SELECT * FROM seats", 500, 130), code("b3", "WHERE id='14C' FOR UPDATE;", 500, 190),
        label("la", "Asha: gets the row lock", 260, 290, { tone: "reason", hidden: true }), label("lr", "Ravi: waits…", 740, 290, H),
        code("a2", "Asha: set HELD, COMMIT", 260, 390, H), code("r2", "Ravi: sees HELD → fails", 740, 470, { tone: "trap", hidden: true })),
      [
        R("The other way: lock the row before reading it. Inside a transaction, SELECT … FOR UPDATE reads seat 14C and locks that row.", [trace("b1", "b2", "b3")]),
        R("Asha's request gets the lock first. Ravi's request runs the same SELECT, but ==it must wait== until Asha's transaction ends.", [appear("la", "lr")]),
        R("Asha's request sets HELD and commits, which frees the lock. Ravi's request now reads the row, sees HELD, and fails cleanly with seat taken.", [appear("a2", "r2")]),
      ], { source: `${G} 10.3` }),
    S("c07-name", "name", "Name it: pessimistic and optimistic locking",
      tb("locks", { hidden: tables.locks.rows.flatMap((r) => rowIds("locks", r.head)) }),
      [
        R("Locking the row first, expecting a clash, is **pessimistic locking**: SELECT … FOR UPDATE, and the second user waits, then fails.", [appear(...rowIds("locks", "Pessimistic locking"))]),
        R("Checking a version number at write time, expecting clashes to be rare, is **optimistic locking**: 0 rows updated tells the loser.", [appear(...rowIds("locks", "Optimistic locking"))]),
        R("Redis SET with NX and EX is the third way. A unique constraint on (show_id, seat_id) in bookings is the last line of defence: the DB refuses a second booking row.", [appear(...rowIds("locks", "Redis atomic set"), ...rowIds("locks", "Unique constraint"))], YR("pessimistic pehle taala lagata hai, optimistic baad mein version check karta hai.")),
      ], { source: `${G} 10.3` }),
    S("c07-watch", "watchout", "Watch out: locking when people only look",
      st(box("map", "seat map: 5,000 people looking", 500, 120),
        code("bad", "lock on view → everyone blocked", 500, 250, { tone: "trap", hidden: true }),
        code("good", "lock on select, for 10 minutes", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Why not lock a seat as soon as someone opens the seat map? Thousands of people browse a big show. !!Locks on view would block thousands of browsers!!, and most of them never buy.", [appear("bad")]),
        R("Lock only when a user selects a seat, and keep the hold short-lived, like 5 to 10 minutes. ++Browsing stays free; only a real choice takes a seat.++", [appear("good")]),
      ], { source: `${G} 10.3 ("Why not lock at view seat map?")` }),
    S("c07-check", "check", "Check: zero rows",
      st(code("c1", "UPDATE seats SET status='HELD', version=version+1", 500, 200),
        code("c2", "WHERE id='14C' AND version=7", 500, 270), code("r", "→ 0 rows updated", 500, 370)),
      [R("Read the WHERE clause again: what must still be true for the row to change?")],
      { check: {
        prompt: "UPDATE seats SET status='HELD', version=version+1 WHERE id='14C' AND status='AVAILABLE' AND version=7 reports 0 rows updated. What does that mean?",
        options: ["The database is down; send the same UPDATE again", "Someone else changed the seat first; tell the user the seat is taken", "The seat is now held for this user", "The UPDATE is still waiting for a row lock"],
        answer: 1,
        why: "The row changes only if it is still AVAILABLE at version 7. Zero rows means that is no longer true: another request already updated it, so this user lost the race and should see seat taken. This is optimistic locking.",
        wrong: { 0: "A down database returns an error, not a count of 0. Sending it again just gives 0 rows again.", 2: "The seat is held only when the UPDATE reports 1 row updated.", 3: "Optimistic locking takes no lock and does not wait; it finishes at once with a row count." },
      } }),
    S("c07-exam", "exam", "Exam line: the ways to hold a seat",
      st(code("e1", "FOR UPDATE · version · NX EX", 500, 170), code("e2", "+ UNIQUE (show_id, seat_id)", 500, 290, H)),
      [
        R("[[Name at least two ways: pessimistic locking (SELECT FOR UPDATE), optimistic locking (a version column) or an atomic Redis SET NX EX.]] [[Add a unique constraint on (show_id, seat_id) as the last line of defence.]]", [appear("e2")]),
        R("Add one line: lock at select, not at view, and keep the hold short."),
      ], { source: `${G} 10.3` }),
  ]);

// ===== c08 · Payment outcomes =====
C("c08", "Payment success, failure and the unknown",
  "Success → BOOKED and hold released in one transaction, ticket sent later; failure or leaving → the hold expires (TTL) or is released; money taken but booking failed → refund (compensation, saga); unknown → pending, ask the provider or wait for its webhook.",
  [
    S("c08-why", "why", "The seat is held. Now the money",
      st(box("h", "14C held for Asha", 200, 200), box("p", "Asha pays ₹500", 500, 200), box("q", "?", 760, 200),
        label("o1", "it works", 760, 300, H), label("o2", "it fails", 760, 350, H), label("o3", "no answer", 760, 400, { tone: "trap", hidden: true })),
      [
        R("Asha holds 14C for 10 minutes. Now she pays, with an idempotency key so a retry cannot charge her twice.", [arrow("h", "p"), arrow("p", "q")]),
        R("Three things can happen next. The payment works, the payment fails, or ==no clear answer comes back==. A good design has a plan for each, so nobody loses a seat or money for nothing.", [appear("o1", "o2", "o3")]),
      ], { source: `${G} 10.3` }),
    S("c08-build1", "build", "The payment works",
      st(box("s1", "hold 14C", 150, 150), box("s2", "pay, with key", 430, 150), box("s3", "payment OK", 740, 150),
        box("t", "one transaction: BOOKED + hold released", 500, 310, H),
        label("tk", "ticket sent later, in the background", 500, 430, H)),
      [
        R("Asha's payment succeeds.", [arrow("s1", "s2"), arrow("s2", "s3")]),
        R("In one database transaction, the system marks 14C BOOKED and releases the hold. ==Both happen, or neither does==, so the seat is never booked and free at once.", [appear("t"), arrow("s3", "t")]),
        R("Sending the ticket by email or SMS (Short Message Service) is slow, so it happens later, in the background. ++The user sees success straight away.++", [appear("tk")]),
      ], { source: `${G} 10.3` }),
    S("c08-build2", "build", "The payment fails, or the user leaves",
      st(box("f1", "payment failed, or user left", 500, 90),
        box("f2", "hold expires (10 min) or is released now", 500, 210),
        box("f3", "14C: AVAILABLE again", 500, 330, { tone: "reason" }),
        label("m", "money taken, but booking failed?", 500, 430, { tone: "trap", hidden: true }),
        code("rf", "automatic refund, never a silent loss", 500, 510, { tone: "reason", hidden: true })),
      [
        R("If the payment fails, or Asha closes the app, the hold is not needed. It expires by itself when its 10 minutes run out, or the system releases it at once.", [arrow("f1", "f2")]),
        R("Either way 14C becomes AVAILABLE again, and Ravi can now buy it.", [arrow("f2", "f3")]),
        R("A nasty case: the card was charged but the booking step then failed. ==The system must refund automatically==. ++Money is never silently kept++ without a ticket.", [appear("m", "rf")]),
      ], { source: `${G} 10.3` }),
    S("c08-build3", "build", "No answer from the payment provider",
      st(box("u1", "payment call times out", 500, 80), code("u2", "booking: PENDING", 500, 180),
        label("x1", "do not charge again", 220, 270, { tone: "trap", hidden: true }), label("x2", "do not release 14C yet", 780, 270, { tone: "trap", hidden: true }),
        box("u3", "ask the provider, or wait for its call", 500, 390, H),
        code("u4", "known → BOOKED or released", 500, 500, H)),
      [
        R("The payment call times out. Did the money move? Nobody knows yet. The system marks the booking PENDING.", [arrow("u1", "u2")]),
        R("Two rules while it is pending. ==Do not charge again==, and do not release the seat, because the money may already be taken.", [appear("x1", "x2")]),
        R("Then find out. The system asks the payment provider for the status, or waits for the provider to call back with the result. ++Once the status is known++, it books the seat or releases it.", [appear("u3", "u4"), arrow("u2", "u3"), arrow("u3", "u4")]),
      ], { source: `${G} 10.3` }),
    S("c08-name", "name", "Name it: compensation, saga, webhook",
      st(code("n1", "charged, not booked → refund", 500, 120, H), code("n2", "each step has an undo step", 500, 240, H),
        code("n3", "provider → your server: result", 500, 360, H)),
      [
        R("Undoing an earlier step with a new step, such as a refund for a charge, is **compensation**.", [appear("n1")]),
        R("A chain of steps across services, where each step has a compensating step if a later one fails, is a **saga**. Hold, pay, book is a small saga.", [appear("n2")]),
        R("The provider calling your server back with the final status is a **webhook**.", [appear("n3")], YR("status pata nahi? PENDING rakho, dobara charge mat karo, seat mat chhodo.")),
      ], { source: `${G} 10.3` }),
    S("c08-watch", "watchout", "Watch out: guessing on a timeout",
      st(code("w1", "release 14C → sold again, money taken", 500, 120, { tone: "trap", hidden: true }),
        code("w2", "charge again → paid twice", 500, 230, { tone: "trap", hidden: true }),
        code("ok", "PENDING until the provider answers", 500, 370, { tone: "reason", hidden: true })),
      [
        R("Two tempting guesses after a timeout are both wrong. !!Releasing the seat!! may sell 14C to Ravi while Asha's money is already taken. Charging again may take her money twice.", [appear("w1", "w2")]),
        R("The right move is to wait for the truth. ++Mark it PENDING++, keep the hold, and ask the provider or wait for its webhook.", [appear("ok")]),
      ], { source: `${G} 10.3` }),
    S("c08-check", "check", "Check: the unknown payment",
      st(code("q", "pay for held 14C → timeout", 500, 250)),
      [R("Neither the seat nor the money may be lost or doubled.")],
      { check: {
        prompt: "A user pays for held seat 14C. The payment call times out, and the payment status is unknown. What should the booking system do?",
        options: ["Release the seat at once so others can buy it", "Charge the card again to be sure", "Mark the booking pending, keep the hold, and get the status from the provider or its webhook", "Mark the seat BOOKED straight away"],
        answer: 2,
        why: "The money may or may not have moved. Pending keeps the seat safe and charges nothing new. Once the provider's status arrives, the system books the seat or releases it.",
        wrong: { 0: "If the payment did go through, the seat could be sold to someone else while this user has paid.", 1: "If the first payment did go through, this charges the user twice.", 3: "If the payment failed, the seat would be booked for someone who never paid." },
      } }),
    S("c08-exam", "exam", "Exam: write the double-booking answer",
      st(code("d1", "1 What: one seat, two buyers at once", 500, 70, H),
        code("d2", "2 How: atomic hold + expiry", 500, 150, H),
        code("d3", "FOR UPDATE · version · NX EX · UNIQUE", 500, 210, H),
        code("d4", "3 Pay with a key: OK → BOOKED", 500, 300, H),
        code("d5", "fail → release, refund if charged", 500, 360, H),
        code("d6", "4 Trade-off: refuse, never two owners", 500, 460, H)),
      [
        R("[[Written variant \"How do you prevent double-booking of a seat?\" Step 1:]] two users must never hold one seat.", [appear("d1")]),
        R("[[Step 2:]] make the hold atomic with SELECT FOR UPDATE, a version column or Redis SET NX with expiry, backed by a unique constraint on (show, seat).", [appear("d2", "d3")]),
        R("[[Step 3:]] pay with an idempotency key; on success book in one transaction, on failure release the hold and refund if charged.", [appear("d4", "d5")]),
        R("[[Step 4:]] this is a CP choice (Consistency and Partition tolerance, block 11): refuse rather than risk two owners.", [appear("d6")]),
      ], { source: "pr_written.html, variant \"How do you prevent double-booking of a seat?\"" }),
  ]);

// ===== c09 · Recap =====
C("c09", "Recap and the exam card",
  "429 + token bucket at the gateway; idempotency keys and backoff with jitter for retries; atomic seat hold with expiry, then book, release or refund.",
  [
    S("c09-recap1", "recap", "Recap: rate limiting",
      st(code("r1", "per client per window → 429 + Retry-After", 500, 110),
        code("r2", "at the API gateway, counters in Redis", 500, 210),
        code("r3", "token bucket: b tokens, refill r", 500, 310),
        code("r4", "fixed window: 2× burst at the edge", 500, 410)),
      [R("Rate limiting caps each client's requests per time window and refuses the extra with 429 Too Many Requests and Retry-After. It runs at the API gateway, with counters in a shared store like Redis. The token bucket refills r tokens per second up to b and allows bursts up to b. The leaky bucket is smooth, the fixed window lets 2× through at the edge, and the sliding window is accurate.")]),
    S("c09-recap2", "recap", "Recap: idempotency and retries",
      st(code("r1", "POST is not idempotent", 500, 110),
        code("r2", "same key → saved result, one charge", 500, 210),
        code("r3", "transient only · 1 s, 2 s, 4 s + jitter", 500, 310),
        code("r4", "max retries", 500, 410)),
      [R("Idempotent means many times has the same effect as once. GET, PUT and DELETE are; POST is not. A lost reply plus a retry would charge twice, so the client sends one idempotency key per payment and the server returns the saved result for a repeat. Retry only transient errors, with exponential backoff, jitter and a maximum count.")]),
    S("c09-recap3", "recap", "Recap: seats and payment",
      st(code("r1", "atomic hold + expiry (NX EX 600)", 500, 100),
        code("r2", "FOR UPDATE · version · UNIQUE", 500, 200),
        code("r3", "OK → BOOKED · fail → release/refund", 500, 300),
        code("r4", "unknown → PENDING", 500, 400),
        label("pdf", "PDFs: on the finish screen", 500, 500)),
      [R("A seat needs an atomic temporary hold with an expiry: pessimistic, optimistic or Redis, plus a unique constraint. Success books in one transaction; failure releases or refunds; unknown stays pending. This block has no Practice Bank pattern of its own, but the Practice Bank, Coding Guide and Syllabus & Exam Guide PDFs are linked on the finish screen.")]),
    S("c09-exam", "exam", "Exam card: what the paper asks",
      st(code("e1", "MCQ: 429 · token bucket · POST", 500, 120), code("e2", "MCQ: same key retry · 0 rows", 500, 220),
        code("e3", "written: 3 variants, 4 steps each", 500, 320), code("e4", "design: flash sale, movie tickets", 500, 420)),
      [
        R("[[MCQs: the status code for too many requests (429) and what a token bucket allows.]] [[Also: which method is not idempotent, what a retry with the same key does, and what 0 rows updated means.]]"),
        R("[[Written: rate limiting, idempotency, double-booking, each in four steps.]] In the design question (block 15), the flash sale and movie booking reuse all three ideas."),
      ], { source: "Guide last-hour sheet; pr_written.html variants" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // earlier blocks
  "API gateway": "The single entry point in front of the backend services: routing, authentication and rate limiting happen there once (block 13).",
  "load balancer": "A machine that spreads incoming requests across several servers (block 07).",
  "Redis": "A fast in-memory key-value store, often used as a shared cache, counter store or lock store.",
  "transaction": "A group of database changes that all happen or none happen.",
  // abbreviations
  "API": "Application Programming Interface: the set of requests a service accepts, such as POST /payments.",
  "HTTP": "HyperText Transfer Protocol: the request/response protocol of the web, with methods (GET, POST …) and status codes (200, 404, 429 …).",
  "ID": "Identifier: a value that names one thing, such as a user ID.",
  "IP": "Internet Protocol: an IP address is the numeric address of a machine on the network.",
  "DoS": "Denial of Service: an attack that floods a service with requests so real users cannot get through.",
  "UUID": "Universally Unique Identifier: a 128-bit random-looking ID that is, in practice, never repeated.",
  "DB": "Database.",
  "TTL": "Time to live: how long a key or hold lasts before it expires by itself.",
  "NX": "Redis option meaning only if Not eXists (if not exists): set the key only if nobody holds it yet.",
  "EX": "Redis option meaning EXpire (expire) after this many seconds.",
  "SQL": "Structured Query Language: the language of relational databases (SELECT, UPDATE …).",
  "SMS": "Short Message Service: a text message to a phone.",
  "CP": "Consistency and Partition tolerance: during a network split, refuse rather than give a possibly wrong answer (block 11).",
  // this block
  "rate limiting": "Capping how many requests one client (by API key, user ID or IP) may make in a time window, and refusing the extra.",
  "429 Too Many Requests": "The HTTP status code a rate limiter returns for a request over the limit.",
  "Retry-After": "A response header that tells the client how many seconds to wait before trying again.",
  "token bucket": "Rate-limiting algorithm: the bucket refills r tokens per second up to capacity b; each request takes a token; empty → 429. Allows bursts up to b.",
  "leaky bucket": "Rate-limiting algorithm: requests wait in a line and leave at a fixed rate. Smooth output, no bursts.",
  "fixed window counter": "Rate-limiting algorithm: count requests per fixed minute, reset at :00. Simple, but up to 2× the limit can pass at the window edge.",
  "sliding window": "Rate-limiting algorithm: count requests over the last 60 seconds measured back from now. Accurate, uses more memory.",
  "idempotent": "Doing an operation many times has the same effect as doing it once. GET, PUT, DELETE are; POST is not.",
  "idempotency key": "A unique ID (usually a UUID) per logical operation, sent with every retry; the server saves key → result and returns it for repeats.",
  "unique constraint": "A database rule that no two rows may have the same value in a column (or set of columns); a second insert fails.",
  "transient error": "A failure that may pass by itself, like a timeout or 503 Service Unavailable. Worth retrying.",
  "exponential backoff": "Waiting longer before each retry, doubling each time: 1 s, 2 s, 4 s …",
  "jitter": "A small random extra added to each retry wait so that many clients do not retry at the same instant.",
  "race condition": "A bug where two requests slip through the gap between a read and a write, so the result depends on timing.",
  "atomic": "Happening all at once, with no gap another request can slip into.",
  "temporary hold": "A short-lived lock on a seat with an expiry (TTL), e.g. 5–10 minutes, placed when the user selects it.",
  "pessimistic locking": "Lock the row before reading it (SELECT … FOR UPDATE inside a transaction); the second user waits, then fails.",
  "optimistic locking": "No lock; the UPDATE checks a version number, and 0 rows updated means someone else changed the row first.",
  "compensation": "Undoing an earlier step with a new step, such as refunding a charge when booking fails.",
  "saga": "A chain of steps across services where each step has a compensating step if a later one fails.",
  "webhook": "The payment provider calling your server back with the final status of a payment.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "HLD 10 · API protection", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
