// Generates walk.json for System Design block 15, end-to-end design problems
// (walkthrough v2, research/walkthrough-v2/spec.md §7; research/system-design/walk-brief.md).
// Edit this file, then run:  node lessons/sd-15-design-problems/build_walk.mjs
// and check with:            node lessons/sd-15-design-problems/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Architecture diagrams follow the guide's SVGs (p8_hld11_written.html 11.1, 11.2.1–11.2.5):
// the same boxes, sub-labels and arrows, fitted to a 4-column, 3-row grid. Each cell is a
// box (id) with its sub-label under it (id-s). An arrow between rows runs from the upper
// cell's sub-label to the lower cell's box, so it never crosses the sub-label.
// No lesson.js and no film: no legacyStep.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text");
const stack = E("stack");
const H = { hidden: true };
const st = (...groups) => ({ kind: "elements", items: groups.flat(Infinity) });
const tb = (ref, o = {}) => ({ kind: "table", ref, ...o });
const R = (txt, moves, hinglish) => {
  const r = { text: txt };
  if (hinglish) r.hinglish = hinglish;
  if (moves && moves.length) r.moves = moves.flat();
  return r;
};
const appear = (...ids) => ({ do: "appear", ids: ids.flat() });
const hide = (...ids) => ({ do: "hide", ids: ids.flat() });
const dim = (...ids) => ({ do: "dim", ids: ids.flat() });
const undim = (...ids) => ({ do: "undim", ids: ids.flat() });
const mark = (...ids) => ({ do: "mark", ids: ids.flat() });
const unmark = (...ids) => ({ do: "unmark", ids: ids.flat() });
const trace = (...path) => ({ do: "trace", path: path.flat() });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids: ids.flat(), tone: t });
const push = (stk, t, id) => (id ? { do: "push", stack: stk, text: t, id } : { do: "push", stack: stk, text: t });
const pop = (stk, count) => (count ? { do: "pop", stack: stk, count } : { do: "pop", stack: stk });

const YR = (s) => "Yaad rakho: " + s;

// ---------- diagrams (the guide's SVGs, fitted to 1000 x 600) ----------
const COL = [115, 370, 625, 880];
const ROW = [80, 260, 440];
const SUB = 50; // sub-label centre below the box centre
const DIAG = {};
// cells: [id, title, sub, col, row, x?]; arrows: [from, to, label?]
const dg = (name, cells, arrows) => {
  DIAG[name] = {
    cells: Object.fromEntries(cells.map(([id, title, sub, c, r, x]) => [id, { title, sub, x: x ?? COL[c], y: ROW[r] }])),
    arrows,
  };
};
const ids = (name) => Object.keys(DIAG[name].cells);
const withSubs = (list) => list.flatMap((id) => [id, `${id}-s`]);
/** The diagram's elements. show: "all" or the cell ids visible at the start. */
const diagram = (name, show = "all", o = {}) =>
  Object.entries(DIAG[name].cells).flatMap(([id, c]) => {
    const vis = show === "all" || show.includes(id);
    const t = o.tones?.[id];
    return [
      box(id, c.title, c.x, c.y, { ...(vis ? {} : H), ...(t ? { tone: t } : {}) }),
      label(`${id}-s`, c.sub, c.x, c.y + SUB, { tone: "muted", ...(vis ? {} : H) }),
    ];
  });
/** The arrow move from cell a to cell b, with the diagram's label. */
const link = (name, a, b) => {
  const d = DIAG[name];
  const def = d.arrows.find(([f, t]) => f === a && t === b);
  if (!def) throw new Error(`no arrow ${a} → ${b} in diagram ${name}`);
  const A = d.cells[a], B = d.cells[b];
  const from = A.y < B.y ? `${a}-s` : a;
  const to = A.y > B.y ? `${b}-s` : b;
  return arrow(from, to, def[2]);
};
/** Arrow moves for every arrow whose two ends are both in `list` (default: all). */
const links = (name, list = ids(name)) =>
  DIAG[name].arrows.filter(([f, t]) => list.includes(f) && list.includes(t)).map(([f, t]) => link(name, f, t));
const show = (...list) => appear(withSubs(list.flat()));

// 11.1 Instagram (the demo's diagram, redrawn by the guide)
dg("ig", [
  ["cl", "Client", "mobile / web app", 0, 0], ["gw", "API gateway", "auth, rate limits", 1, 0],
  ["ps", "Post service", "create posts, likes", 2, 0], ["pdb", "Posts DB", "Cassandra: post rows", 3, 0],
  ["cdn", "CDN", "serves media nearby", 0, 1], ["us", "User service", "profiles, follows", 1, 1, 310],
  ["q", "Queue (Kafka)", "new-post events", 2, 1], ["fo", "Fan-out workers", "feed per follower", 3, 1],
  ["obj", "Object storage", "S3: photos, videos", 0, 2], ["udb", "Users DB", "PostgreSQL", 1, 2, 310],
  ["fs", "Feed service", "builds home feed", 2, 2, 580], ["fc", "Feed cache", "Redis: post IDs", 3, 2],
], [
  ["cl", "gw"], ["gw", "ps"], ["ps", "pdb"], ["cl", "cdn", "media"], ["cdn", "obj", "on miss"],
  ["gw", "us"], ["us", "udb"], ["ps", "q", "new post"], ["q", "fo"], ["fo", "fc", "push"],
  ["gw", "fs"], ["fs", "fc"],
]);
// a small blog app (new example) for learning to read a diagram
dg("blog", [
  ["cl", "Client", "browser / app", 0, 0], ["gw", "API gateway", "one front door", 1, 0],
  ["ws", "Write service", "create posts", 2, 0], ["pdb", "Posts DB", "SQL", 3, 0],
  ["cdn", "CDN", "images", 0, 1], ["rs", "Read service", "show posts", 2, 1], ["ca", "Cache", "Redis", 3, 1],
  ["obj", "Object storage", "image files", 0, 2],
], [
  ["cl", "gw"], ["gw", "ws"], ["ws", "pdb"], ["cl", "cdn", "images"], ["cdn", "obj", "on miss"],
  ["gw", "rs"], ["rs", "ca"], ["ca", "pdb", "miss"],
]);
// 11.2.1 bookstore (Queue + workers and Search index swap columns so no arrow crosses a box)
dg("bk", [
  ["cl", "Client", "web / mobile", 0, 0], ["gw", "API gateway", "rate limit, routing", 1, 0],
  ["cat", "Catalog service", "stateless, autoscaled", 2, 0], ["rc", "Redis cache", "hot books, with TTL", 3, 0],
  ["cdn", "CDN", "covers, static pages", 0, 1], ["ord", "Order service", "cart, checkout", 1, 1],
  ["srch", "Search service", "title / author", 2, 1], ["rep", "Read replicas", "SQL, catalog reads", 3, 1],
  ["obj", "Object storage", "cover images", 0, 2], ["ldr", "SQL leader", "stock, orders", 1, 2],
  ["qw", "Queue + workers", "email, invoice", 2, 2], ["idx", "Search index", "Elasticsearch", 3, 2],
], [
  ["cl", "gw"], ["gw", "cat"], ["cat", "rc"], ["rc", "rep", "on miss"], ["cl", "cdn", "images"],
  ["cdn", "obj", "on miss"], ["gw", "ord", "checkout"], ["ord", "ldr", "stock txn"], ["cat", "srch", "search"],
  ["srch", "idx"], ["ldr", "qw"],
]);
// 11.2.2 flash sale
dg("fl", [
  ["cl", "Client", "app / web", 0, 0], ["gw", "API gateway", "429s, waiting room", 1, 0],
  ["ord", "Order service", "validate, enqueue", 2, 0], ["q", "Queue (Kafka)", "absorbs the burst", 3, 0],
  ["cdn", "CDN", "pages, images", 0, 1], ["prod", "Product service", "cached details", 1, 1],
  ["pay", "Payment service", "idempotency key", 2, 1], ["wk", "Order workers", "steady rate", 3, 1],
  ["obj", "Object storage", "images", 0, 2], ["rd", "Redis", "product cache, carts", 1, 2],
  ["nt", "Notification", "SMS / email", 2, 2], ["inv", "Inventory DB", "SQL: stock, orders", 3, 2],
], [
  ["cl", "gw"], ["gw", "ord"], ["ord", "q"], ["q", "wk"], ["wk", "inv", "if qty>0"], ["wk", "pay"],
  ["pay", "nt", "confirm"], ["cl", "cdn", "static"], ["cdn", "obj", "on miss"], ["gw", "prod", "browse"],
  ["prod", "rd", "cache"],
]);
// 11.2.3 live scores
dg("ls", [
  ["sc", "Scorer app", "official input", 0, 0], ["ss", "Score service", "validates each ball", 1, 0],
  ["tp", "Pub/sub topic", "Kafka / Redis", 2, 0], ["px", "Push servers", "SSE / WebSocket", 3, 0],
  ["sdb", "Score DB", "SQL, source of truth", 1, 1], ["rd", "Redis", "latest score/match", 2, 1],
  ["lb", "Load balancer", "least connections", 3, 1],
  ["cdn", "CDN", "static match page", 2, 2], ["vw", "Viewers", "10M connected", 3, 2],
], [
  ["sc", "ss"], ["ss", "tp"], ["tp", "px"], ["ss", "sdb", "save"], ["ss", "rd", "latest"],
  ["px", "lb", "push"], ["lb", "vw", "score"], ["vw", "cdn"],
]);
// 11.2.4 news app
dg("nw", [
  ["rdr", "Reader", "app / browser", 0, 0], ["dns", "GeoDNS", "nearest region", 1, 0],
  ["edge", "CDN edge", "articles, images", 2, 0], ["olb", "Origin LB", "only on CDN miss", 3, 0],
  ["psh", "Push service", "breaking news", 0, 1], ["evq", "Event queue", "publish events", 1, 1],
  ["rc", "Redis cache", "hot headlines", 2, 1], ["art", "Article service", "renders pages", 3, 1],
  ["cms", "Editor CMS", "publish, correct", 0, 2], ["ldr", "Articles DB leader", "origin region", 1, 2],
  ["rep", "Read replicas", "one per region", 2, 2], ["obj", "Object storage", "images, video", 3, 2],
], [
  ["rdr", "dns"], ["dns", "edge"], ["edge", "olb"], ["olb", "art"], ["art", "rc"], ["rc", "rep", "on miss"],
  ["art", "obj", "media"], ["cms", "ldr"], ["ldr", "rep"], ["ldr", "evq", "event"], ["evq", "psh"],
  ["psh", "rdr", "notify"], ["evq", "edge", "purge"],
]);
// 11.2.5 movie tickets
dg("mv", [
  ["cl", "Client", "app / web", 0, 0], ["gw", "API gateway", "auth, rate limit", 1, 0],
  ["bk", "Booking service", "hold → pay → confirm", 2, 0], ["sh", "Seat holds", "Redis SET NX EX 600", 3, 0],
  ["cdn", "CDN", "posters, trailers", 0, 1], ["shw", "Show service", "movies, show times", 1, 1],
  ["pay", "Payment service", "idempotency key", 2, 1], ["bdb", "Bookings DB", "unique(show, seat)", 3, 1],
  ["ca", "Cache", "show list, seat map", 1, 2], ["q", "Queue", "booking confirmed", 2, 2],
  ["nt", "Notification", "ticket SMS / email", 3, 2],
], [
  ["cl", "gw"], ["gw", "bk"], ["bk", "sh"], ["cl", "cdn", "posters"], ["gw", "shw", "browse"],
  ["shw", "ca", "cached"], ["bk", "pay", "pay"], ["pay", "q", "paid"], ["q", "nt"], ["bk", "bdb", "confirm"],
]);
// food-delivery tracking (new example, c11): the customer sits top right, so pushes go straight up
dg("fd", [
  ["odb", "Orders DB", "SQL, payments", 0, 0], ["ord", "Order service", "place, pay", 1, 0],
  ["gw", "API gateway", "auth, rate limit", 2, 0], ["cu", "Customer app", "live map", 3, 0],
  ["rider", "Rider app", "GPS every 4 s", 0, 1], ["loc", "Location service", "takes GPS points", 1, 1],
  ["rd", "Redis", "latest point/rider", 2, 1], ["px", "Push servers", "WebSocket / SSE", 3, 1],
  ["hist", "History store", "Cassandra, batched", 1, 2],
], [
  ["cu", "gw"], ["gw", "ord"], ["ord", "odb"], ["rider", "loc"], ["loc", "rd"], ["rd", "px"],
  ["px", "cu", "live"], ["loc", "hist", "batch"],
]);

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const rowCells = (name, ...heads) => heads.flat().flatMap((h) => tables[name].cols.map((c) => `${h}:${c}`));
const allCells = (name) => rowCells(name, tables[name].rows.map((r) => r.head));
const cell = (row, col) => `${row}:${col}`;

T("parts", ["exam name", "a full-mark answer"], [
  ["1", "functional (FR)", "5 × 'User can …' + pick 2 for v1"],
  ["2", "non-functional (NFR)", "4 qualities, each with a number"],
  ["3", "C vs A", "one word + one reason per feature"],
  ["4", "database choice", "a store + a reason per data type"],
  ["5", "the hard problem", "what breaks → fix → its cost"],
], { corner: "part" });
T("carule", ["choose", "because"], [
  ["money, payments", "C", "a wrong balance costs real money"],
  ["stock, seats", "C", "never sell one item twice"],
  ["login, security", "C", "a ban must hold everywhere"],
  ["feeds, counts", "A", "a few seconds old is fine"],
  ["browsing, display", "A", "an error page is worse"],
], { corner: "feature" });
T("stores", ["store", "because"], [
  ["related rows, transactions", "SQL", "joins, unique rules"],
  ["huge write stream per user", "wide-column", "Cassandra scales writes"],
  ["photos, videos", "object storage + CDN", "DB keeps only the URL"],
  ["hot or pre-computed data", "Redis", "in memory, fast"],
  ["text search", "search index", "finds words fast"],
], { corner: "data" });
T("nines", ["down per year"], [
  ["99.9%", "8.76 hours"],
  ["99.95%", "4.38 hours"],
  ["99.99%", "52.56 minutes"],
  ["99.999%", "5.26 minutes"],
], { corner: "available" });
T("hpmap", ["what breaks", "key fix"], [
  ["Instagram", "celebrity post → 100M writes", "push most, pull celebrities"],
  ["Bookstore", "read flood; hot key expires", "cache + replicas; a lock"],
  ["Flash sale", "50× spike; overselling", "queue; atomic stock"],
  ["Live scores", "millions polling", "publish once → push"],
  ["News app", "far readers; stale fixes", "CDN edges; purge"],
  ["Movie tickets", "two users, one seat", "atomic hold + unique rule"],
], { corner: "system" });
T("igca", ["choose", "why"], [
  ["Home feed", "A", "seconds old is fine; an error page is not"],
  ["Like counts", "A", "1,203 vs 1,205 harms nobody"],
  ["Login", "C", "a ban must hold everywhere at once"],
  ["Deleting a post", "C", "gone everywhere; then clear caches, CDN"],
], { corner: "feature" });
T("igdb", ["store", "why"], [
  ["Users, follows", "PostgreSQL + replicas", "relational, unique names, transactions"],
  ["Post details", "Cassandra, key user_id", "1,200+ writes/s, newest first"],
  ["Media", "S3 + CDN (URL in DB)", "~200 TB/day, durable, near users"],
  ["Home feed", "Redis: last ~500 IDs", "< 200 ms reads, rebuildable"],
], { corner: "data" });
T("pushpull", ["writes", "reads", "breaks when"], [
  ["fan-out on write", "1 per follower", "fast, pre-built", "a celebrity posts"],
  ["fan-out on read", "1 per post", "slow, merged", "you follow many"],
  ["hybrid fan-out", "push most users", "merge a few stars", "rarely"],
], { corner: "model" });
T("bkca", ["choose", "why"], [
  ["Browsing, search", "A", "slightly old reviews are fine"],
  ["Displayed stock", "A, short TTL", "re-checked at checkout"],
  ["Checkout stock, price", "C", "re-read from the leader in the txn"],
], { corner: "feature" });
T("bkdb", ["store", "why"], [
  ["Books, stock, orders", "SQL + read replicas", "relational, transactions"],
  ["Hot book pages", "Redis, cache-aside", "most reads stop here"],
  ["Full-text search", "search index", "words inside titles"],
  ["Cover images", "object storage + CDN", "big files, near users"],
], { corner: "data" });
T("flca", ["choose", "why"], [
  ["Product page", "A", "a cached copy is fine"],
  ["Price display", "A", "served from cache"],
  ["Inventory decrement", "C", "never sell phone 1,001"],
  ["Payment", "C", "never charge twice"],
  ["Order status", "eventual", "pending → confirmed"],
], { corner: "feature" });
T("fldb", ["store", "why"], [
  ["Inventory, orders, payments", "SQL (ACID)", "stock and money exact"],
  ["Fast stock gate", "Redis atomic DECR", "then the SQL write"],
  ["Carts, sessions", "Redis", "fast, short-lived"],
  ["Product pages", "CDN + cache", "same page for everyone"],
], { corner: "data" });
T("lsca", ["choose", "why"], [
  ["Score viewers see", "A", "a second old beats an error"],
  ["Official record", "C", "one writer, stored in SQL"],
  ["Notifications", "eventual", "a late alert harms nobody"],
], { corner: "feature" });
T("lsdb", ["store", "why"], [
  ["Match events", "SQL", "official source of truth"],
  ["Latest score", "Redis", "page load and reconnects"],
  ["Distributing updates", "pub/sub topic", "publish once, many readers"],
  ["Static assets", "CDN", "same files for everyone"],
], { corner: "data" });
T("nwca", ["choose", "why"], [
  ["Reading articles", "A", "minutes stale is fine"],
  ["Publishing, corrections", "C at origin", "one true version, then spread"],
  ["Subscriptions", "C", "paid access must be right"],
], { corner: "feature" });
T("nwdb", ["store", "why"], [
  ["Articles", "document store or SQL", "replica in each region"],
  ["Rendered pages, images", "CDN", "one page, millions of readers"],
  ["Hot headlines", "Redis", "read every second"],
  ["Media files", "object storage", "big, durable, cheap"],
], { corner: "data" });
T("mvca", ["choose", "why"], [
  ["Movie list, show times", "A", "cached; rarely changes"],
  ["Seat map display", "A", "re-checked on select"],
  ["Seat hold, booking, payment", "C", "refuse, never sell twice"],
], { corner: "feature" });
T("mvdb", ["store", "why"], [
  ["Shows, seats, bookings", "SQL", "transactions, unique(show, seat)"],
  ["Payments", "SQL", "exact money, same transaction"],
  ["Seat holds", "Redis + TTL", "expire after 10 minutes"],
  ["Movie catalog", "cache + CDN", "read by everyone"],
], { corner: "data" });
T("locks", ["how", "the loser sees"], [
  ["pessimistic", "SELECT … FOR UPDATE", "waits, then finds it taken"],
  ["optimistic", "UPDATE … WHERE version = 7", "0 rows updated"],
  ["Redis hold", "SET … NX EX 600", "nil: key exists"],
], { corner: "way" });
T("fdca", ["choose", "why"], [
  ["Place order, pay", "?", "?"],
  ["Rider on the map", "?", "?"],
  ["Arrival time", "?", "?"],
], { corner: "feature" });
T("fddb", ["store", "why"], [
  ["Orders, payments", "?", "?"],
  ["Latest location", "?", "?"],
  ["Location history", "?", "?"],
  ["Menus, photos", "?", "?"],
], { corner: "data" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Syllabus & Exam Guide HLD 11";
/** Text lines of a question, top-down. */
const lines = (prefix, list, y0 = 50, dy = 42, o = {}) => list.map((t, i) => text(`${prefix}${i + 1}`, t, 500, y0 + i * dy, o));
const codeLines = (prefix, list, y0, dy, o = {}) => list.map((t, i) => code(`${prefix}${i + 1}`, t, 500, y0 + i * dy, o));
const nums = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix}${i + 1}`);

// ===== c01 · The question and its five parts =====
C("c01", "The question and its five parts",
  "The diagram question always has five numbered parts: FRs + v1, NFRs with numbers, C vs A per feature, a store per data type, the hard problem. Answer each, in order, with a reason.",
  [
    S("c01-why", "why", "One story, one diagram, five parts",
      st(box("story", "story: product, users, numbers", 260, 70), box("pic", "diagram: boxes + arrows", 740, 70),
        chip("p1", "1. What can users do?", 500, 170, H), chip("p2", "2. How well? With numbers", 500, 232, H),
        chip("p3", "3. Refuse, or a stale answer?", 500, 294, H), chip("p4", "4. Which store for which data?", 500, 356, H),
        chip("p5", "5. What breaks at scale?", 500, 418, H),
        label("ai", "the marker checks: terms · numbers · reasons", 500, 520, { tone: "look", hidden: true })),
      [
        R("The biggest question on the HLD (high-level design) side is a design story: the big boxes of a system and how requests flow between them. You get a short story with numbers and a diagram.", [mark("story", "pic")]),
        R("Then come five numbered parts. They are the same five, in the same order, for every system you could be given.", [appear(nums("p", 5))]),
        R("An AI (artificial intelligence) marks it. It looks for ==the right terms==, ++a number on every quality++, and a reason after every choice. Clever designs with no numbers score low.", [appear("ai")]),
      ], { source: `${G} 11.0; demo end-sem Section 4` }),
    S("c01-picture", "picture", "Picture the college canteen at lunch",
      st(text("a1", "menu: dosa, chai, thali", 300, 90), chip("b1", "1 features", 800, 90, H),
        text("a2", "serve 2,000 students in 20 min", 300, 190, H), chip("b2", "2 how well + number", 800, 190, H),
        text("a3", "bill exact; queue board may lag", 300, 290, H), chip("b3", "3 exact or always on", 800, 290, H),
        text("a4", "fridge · shelf · cash locker", 300, 390, H), chip("b4", "4 where things live", 800, 390, H),
        text("a5", "the lunch bell: everyone at once", 300, 490, H), chip("b5", "5 what breaks", 800, 490, H)),
      [
        R("Picture an app for the college canteen. What can a student do? See the menu, order, pay: part 1.", [appear("b1")]),
        R("How well must it work? 'Serve 2,000 students in 20 minutes' is a quality with a number. That is part 2.", [appear("a2", "b2")]),
        R("The bill must be exact, but the 'orders waiting' board may lag a little. Exact or always-on: part 3.", [appear("a3", "b3")]),
        R("Milk in the fridge, cups on the shelf, cash in the locker: part 4. And the lunch bell, when everyone arrives at once, is part 5.", [appear("a4", "b4", "a5", "b5")]),
      ], { source: "new example" }),
    S("c01-build1", "build", "Part 1: what a user can do",
      st(codeLines("f", ["User can see the menu", "User can place an order", "User can pay online", "User can track the order", "User can rate the food"], 80, 62),
        label("v1", "first version: menu + order", 500, 420, { tone: "look", hidden: true }),
        label("why1", "no menu → nothing to order; no order → nothing happens", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Part 1 asks what a user can do. Write features, not technology: no 'Redis', no 'Kafka' here. Start each line with 'User can …'. Five lines are enough."),
        R("Then pick two for the first version you would ship: ==the smallest set that makes the product useful==. Here, seeing the menu and placing an order.", [tone("look", "f1", "f2"), appear("v1")]),
        R("Add one line of why. ++Without the menu nobody knows what to order; without ordering, nothing happens.++ Paying online and ratings can come later.", [appear("why1")]),
      ], { source: `${G} 11.0 (part 1)` }),
    S("c01-build2", "build", "Part 2: how well, with a number",
      st(code("bad", "\"the app should be fast\"", 500, 70, { tone: "trap" }),
        codeLines("q", ["available 99.9% of the time", "menu loads < 300 ms (99 of 100)", "2,000 orders in 20 min at lunch", "no paid order is ever lost"], 190, 75, H)),
      [
        R("Part 2 asks how well it must work. The usual mistake is a line like 'the app should be fast'. !!A quality with no number earns nothing.!!", [mark("bad")]),
        R("Give four qualities, each with a target. Availability: up 99.9% of the time. Speed: the menu loads in under 300 milliseconds for 99 out of 100 requests.", [appear("q1", "q2"), dim("bad")]),
        R("Scale: 2,000 orders in 20 minutes at lunch. Safety: no paid order is ever lost. ++Take the numbers from the story++; if it gives none, assume them and say so.", [appear("q3", "q4")]),
      ], { source: `${G} 11.0 (part 2); HLD 1.3` }),
    S("c01-build3", "build", "Part 3: refuse, or answer with old data?",
      tb("carule", { hidden: allCells("carule"), reason: "one word + one reason per feature" }),
      [
        R("Part 3 imagines the network splitting. Each feature chooses: refuse until it can be correct, or answer with maybe-old data. This is the CAP theorem (consistency, availability, partition tolerance) from block 11."),
        R("Refusing keeps consistency, C. Payments choose C: money must be exact. Stock and seats choose C: never sell one item twice.", [appear(rowCells("carule", "money, payments", "stock, seats"))]),
        R("Login chooses C: a banned account is blocked everywhere at once.", [appear(rowCells("carule", "login, security"))]),
        R("Feeds, counts and browsing keep availability, A: ==a page a few seconds old is fine; an error page is not==.", [appear(rowCells("carule", "feeds, counts", "browsing, display")), mark("reason")]),
      ], { source: `${G} 11.0 (part 3 rule)` }),
    S("c01-build4", "build", "Part 4: a store for each kind of data",
      tb("stores", { hidden: allCells("stores") }),
      [
        R("Part 4: which store holds each kind of data? Users, orders and anything needing transactions: SQL (Structured Query Language) databases such as PostgreSQL.", [appear(rowCells("stores", "related rows, transactions"))]),
        R("A huge stream of writes, read back per user: a wide-column store such as Cassandra, which spreads writes over many machines.", [appear(rowCells("stores", "huge write stream per user"))]),
        R("Photos and videos: object storage, served by a CDN (content delivery network); the database keeps only the file's web address, its URL.", [appear(rowCells("stores", "photos, videos"))]),
        R("Hot or pre-computed data: Redis, kept in memory, so very fast. Text search: a search index. ++Each row needs a reason.++", [appear(rowCells("stores", "hot or pre-computed data", "text search"))]),
      ], { source: `${G} 11.0 (part 4)` }),
    S("c01-build5", "build", "Part 5: what breaks, the fix, the cost",
      st(chip("k1", "breaks + number", 180, 120), chip("k2", "the fix", 500, 120, H), chip("k3", "its cost", 820, 120, H),
        text("e1", "2,000 students hit one counter at 1:00", 500, 260, H),
        text("e2", "tokens: pay, then wait for your number", 500, 340, H),
        text("e3", "everyone waits a few minutes", 500, 420, { tone: "trap", hidden: true })),
      [
        R("Part 5 names the one thing that breaks this system at scale. Start with what goes wrong, and put a number from the story on it.", [appear("e1")]),
        R("Canteen: 2,000 students hit one counter when the bell rings, and the line jams. Then give the fix: hand out tokens and cook the orders in turn.", [appear("k2", "e2"), arrow("k1", "k2")]),
        R("Finish with the fix's cost: ++everyone waits a few minutes for their number.++ Naming the cost shows judgement, and the marker looks for it.", [appear("k3", "e3"), arrow("k2", "k3")]),
      ], { source: `${G} 11.0 (part 5, step 6)` }),
    S("c01-name", "name", "Name it: FR, NFR, v1, trade-off",
      tb("parts", { hidden: allCells("parts") }),
      [
        R("Now the exam words. Part 1 is the **functional requirements** (FR): what the system does. Part 2 is the **non-functional requirements** (NFR): how well it does it, each with a target number.", [appear(rowCells("parts", "1", "2"))]),
        R("The two features you ship first are **version 1** (v1). Part 3 is consistency versus availability, C vs A. Part 4 is the database choice.", [appear(rowCells("parts", "3", "4"))]),
        R("Part 5 is the hard problem: what breaks, the fix, and its **trade-off**, the cost you accept for the fix.", [appear(rowCells("parts", "5"))], YR("har choice ke baad 'because …', har NFR ke saath ek number.")),
      ], { source: `${G} 11.0 table "What a full-mark answer contains"` }),
    S("c01-watch", "watchout", "Watch out: three habits that lose marks",
      st(code("w1", "one long essay, parts merged", 260, 120, { tone: "trap", hidden: true }), code("r1", "under 1 … 5, in order", 760, 120, { hidden: true }),
        code("w2", "\"fast and scalable\"", 260, 280, { tone: "trap", hidden: true }), code("r2", "\"feed loads < 200 ms\"", 760, 280, { hidden: true }),
        code("w3", "\"use Cassandra\"", 260, 440, { tone: "trap", hidden: true }), code("r3", "\"Cassandra, because …\"", 760, 440, { hidden: true })),
      [
        R("Three habits lose marks. !!One long essay!!: the AI looks under each number, so write under 1 to 5 in the order asked, never merged.", [appear("w1", "r1")]),
        R("!!A quality with no number!!: 'fast and scalable' earns nothing; 'the feed loads in under 200 ms' earns the mark.", [appear("w2", "r2")]),
        R("!!A choice with no reason!!: 'use Cassandra' is half an answer. 'Cassandra, because it takes 1,200 writes a second' is whole.", [appear("w3", "r3")]),
      ], { source: `${G} 11.0; HLD 1.3 trap` }),
    S("c01-exam", "exam", "Exam line: five parts, in order",
      st(codeLines("x", ["1  5 FRs + v1 pick + why", "2  4 NFRs, each with a number", "3  C or A + reason, per feature", "4  store + reason, per data", "5  breaks → fix → trade-off"], 90, 90)),
      [
        R("[[Write under the numbers 1 to 5, in the order asked: FRs with a v1 pick, NFRs with numbers, C or A per feature, a store per data type, the hard problem with its trade-off.]]"),
        R("Every system in this block is answered in exactly this shape. Learn the shape once, then fill it with each system's numbers and boxes."),
      ], { source: `${G} 11.0` }),
  ]);

// ===== c02 · The numbers =====
C("c02", "The numbers: per second, peak, storage, nines",
  "QPS = DAU × actions ÷ 86,400; peak ≈ 2–3× average; storage = items × size; 99.99% ≈ 52 min down a year. Write the assumption next to each number.",
  [
    S("c02-why", "why", "Stories count per day; servers count per second",
      st(code("d1", "500 million people a day", 500, 150), code("d2", "100 million photos a day", 500, 240),
        code("ps", "? per second", 500, 400, { tone: "look", hidden: true })),
      [
        R("Stories give daily numbers: 500 million people use the app each day, 100 million photos are uploaded each day.", [mark("d1", "d2")]),
        R("But servers, caches and databases are sized per second. So the first job is to turn 'per day' into 'per second', and then find the busiest second. ++Part 2 needs these numbers, and so does part 5.++", [appear("ps"), arrow("d2", "ps")]),
      ], { source: `${G} HLD 1.2` }),
    S("c02-build1", "build", "Per day to per second",
      st(code("m1", "24 × 60 × 60 = 86,400 s a day", 500, 110), code("m2", "500M × 10 = 5,000M feed views a day", 500, 250, H),
        code("m3", "5,000M ÷ 86,400 ≈ 57,870 a second", 500, 360, H), code("m4", "≈ 60,000 feed reads a second", 500, 470, { tone: "look", hidden: true })),
      [
        R("A day has 24 hours × 60 minutes × 60 seconds = 86,400 seconds. For quick mental maths, round it to 100,000.", [mark("m1")]),
        R("Instagram's story: 500 million people a day. Assume each opens the feed 10 times a day. That makes 5,000 million feed views a day.", [appear("m2")]),
        R("Divide by 86,400: about 57,870 a second. Round it: ==about 60,000 feed reads a second==, on average. ++Write the assumption, 10 views a day, beside the number.++", [appear("m3", "m4")]),
      ], { source: `${G} HLD 1.2 (Instagram example)` }),
    S("c02-build2", "build", "The busiest second, and the writes",
      st(code("p1", "60,000 × 2.5 ≈ 150,000 reads/s at peak", 500, 110), code("p2", "100M ÷ 86,400 ≈ 1,157 ≈ 1,200 writes/s", 500, 250, H),
        code("p3", "60,000 : 1,200 = 50 : 1", 500, 390, { tone: "look", hidden: true }), label("p4", "reads win → cache + CDN", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Traffic is not flat: evenings are busier than 4 a.m. The busiest moment is about 2 to 3 times the average. 60,000 × 2.5 gives about 150,000 reads a second at peak.", [mark("p1")]),
        R("Uploads: 100 million photos a day ÷ 86,400 ≈ 1,157 a second. Call it about 1,200 writes a second.", [appear("p2")]),
        R("Compare them: 60,000 reads to 1,200 writes is ==50 to 1==. ++So the reads matter most, and the answer leans on caches and the CDN.++", [appear("p3", "p4")]),
      ], { source: `${G} HLD 1.2; 11.1 part 2` }),
    S("c02-build3", "build", "Storage per day",
      st(code("s1", "100M photos × 2 MB", 500, 130), code("s2", "= 200,000,000 MB", 500, 250, H),
        code("s3", "= 200 TB of new media a day", 500, 370, { tone: "look", hidden: true }), label("s4", "too big for a database → object storage", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Storage uses the same idea: items per day × the size of one item. Assume one photo is 2 MB (megabytes).", [mark("s1")]),
        R("100 million × 2 MB = 200 million MB. A million megabytes is a terabyte (TB), so that is ==200 TB of new media every day==.", [appear("s2", "s3")]),
        R("That number picks the store for you. 200 TB a day will not fit in a normal database. ++It goes to object storage, and the database keeps only each file's address.++", [appear("s4")]),
      ], { source: `${G} HLD 1.2; 11.1 part 2` }),
    S("c02-build4", "build", "Availability in nines",
      tb("nines", { hidden: allCells("nines"), reason: "a year = 525,600 minutes" }),
      [
        R("Availability is written in nines. A year has 525,600 minutes. 99.9% up means 0.1% down: about 8.76 hours a year.", [appear(rowCells("nines", "99.9%")), mark("reason")]),
        R("99.95% allows about 4.38 hours. 99.99%, the usual target for a feed, allows ==about 52 minutes a year==.", [appear(rowCells("nines", "99.95%", "99.99%"))]),
        R("99.999% allows only about 5 minutes. Each extra nine costs a lot more money, ++so give it only to what truly must stay up.++", [appear(rowCells("nines", "99.999%"))]),
      ], { source: `${G} 11.0 part 2; 11.1 ("~52 min downtime per year")` }),
    S("c02-name", "name", "Name it: DAU, QPS, peak factor, p99",
      st(code("n1", "DAU = daily active users", 500, 90, H), code("n2", "QPS = DAU × actions ÷ 86,400", 500, 190, H),
        code("n3", "peak = average × 2 to 3", 500, 290, H), code("n4", "p99 < 200 ms: 99 of 100 faster", 500, 390, H)),
      [
        R("The exam words. **DAU** means daily active users: '500M DAU' is the 500 million. **QPS** means queries per second, the requests a second you just worked out.", [appear("n1", "n2")]),
        R("The **peak factor** is the 2 to 3 you multiply by for the busiest second. When reads far outnumber writes, the system is **read-heavy**.", [appear("n3")]),
        R("Speed targets use **p99**, the 99th percentile: 99 of every 100 requests are faster than it. 'Feed p99 < 200 ms' is a complete NFR.", [appear("n4")], YR("din ka number ÷ 86,400 = per second; peak = 2–3 guna.")),
      ], { source: `${G} HLD 1.1–1.2` }),
    S("c02-watch", "watchout", "Watch out: write the assumption",
      st(code("a1", "500M × 10 ÷ 86,400 ≈ 58k ≈ 60k", 500, 110), code("a2", "500M × 20 ÷ 86,400 ≈ 115k", 500, 220, H),
        code("a3", "500M × 10 ÷ 3,600 ✗", 500, 350, { tone: "trap", hidden: true }), code("a4", "12.5 servers → 13", 500, 460, { hidden: true })),
      [
        R("The guide's method page assumes 20 feed views a day and gets about 115,000 a second. The full Instagram answer assumes 10 and gets about 60,000. ++Both are right, because each states its assumption.++", [appear("a2")]),
        R("Marks are lost when !!no assumption is written!!, or when a daily number is divided by 3,600. That is the seconds in an hour, not a day.", [appear("a3")]),
        R("For servers or workers, always round up: 12.5 servers means 13.", [appear("a4")]),
      ], { source: `${G} 11.0 step 2 (20 views) vs 11.1 and HLD 1.2 (10 views)` }),
    S("c02-check", "check", "Check: the demo's capacity question",
      st(code("g1", "7,200 requests per hour", 500, 180), code("g2", "5 s each, one at a time per worker", 500, 290)),
      [R("This is the real demo MCQ (multiple-choice question). Turn the hour into seconds first, then use one worker's speed.")],
      { source: "Demo Q20", check: {
        prompt: "A payment-processing service must handle 7,200 requests per hour. Assume each worker processes one request at a time, takes exactly 5 seconds per request, and operates continuously at full capacity. What is the minimum number of workers required to meet this average workload, ignoring overhead and traffic spikes?",
        options: ["5 workers", "8 workers", "10 workers", "12 workers"],
        answer: 2,
        why: "7,200 ÷ 3,600 = 2 requests a second. One worker finishes one request every 5 seconds, which is 0.2 a second. 2 ÷ 0.2 = 10 workers. Little's law gives the same: 2 a second × 5 seconds = 10 busy at once. Check: one worker does 720 an hour, and 10 × 720 = 7,200.",
        wrong: { 0: "5 workers do 5 × 720 = 3,600 an hour, only half the load.", 1: "8 workers do 8 × 720 = 5,760 an hour, short of 7,200.", 3: "12 workers do 8,640 an hour. That works, but the question asks for the minimum." },
      } }),
    S("c02-exam", "exam", "Exam line: the one-line maths",
      st(codeLines("x", ["500M × 10 ÷ 86,400 ≈ 60k reads/s", "peak × 2.5 ≈ 150k reads/s", "100M ÷ 86,400 ≈ 1,200 writes/s", "100M × 2 MB = 200 TB/day", "99.99% ≈ 52 min down/year"], 90, 95)),
      [
        R("[[In part 2, show the maths in one line each: about 60k reads a second, 150k at peak, 1,200 writes a second, 200 TB a day, 99.99% ≈ 52 minutes a year.]]"),
        R("Numbers turn a vague answer into a full-mark one. Also, ++they choose your design++: 50 to 1 reads means caches; 200 TB a day means object storage."),
      ], { source: `${G} 11.0 step 2; 11.1 part 2` }),
  ]);

// ===== c03 · Reading a diagram =====
C("c03", "Reading the diagram: write path and read path",
  "Trace the given diagram twice, the write path and the read path, and use its box names. The shaded box is the heart of the hard problem.",
  [
    S("c03-why", "why", "The diagram is half the answer",
      st(diagram("blog", "all")),
      [
        R("The paper gives you a diagram. Boxes are the parts of the system; arrows show how a request travels between them. Most students glance at it and start writing.", [dim(withSubs(ids("blog")))]),
        R("That wastes it. ++The diagram tells you the design++, and its box names are the terms the marker looks for. Here is a small blog app (our own example). Its API gateway is the front door; API means application programming interface.", [undim(withSubs(ids("blog")))]),
      ], { source: `${G} 11.0 step 3` }),
    S("c03-build1", "build", "Build the blog app box by box",
      st(diagram("blog", [])),
      [
        R("Every request starts at the Client, the phone app or browser, and goes through the API gateway, the one front door that checks who you are.", [show("cl", "gw"), links("blog", ["cl", "gw"])]),
        R("Creating a post goes to the Write service, which saves it in the Posts DB (database), a SQL database.", [show("ws", "pdb"), links("blog", ["cl", "gw", "ws", "pdb"])]),
        R("Reading goes to the Read service. It asks the Cache first and the Posts DB only on a miss.", [show("rs", "ca"), links("blog", ["cl", "gw", "ws", "pdb", "rs", "ca"])]),
        R("Images take their own road: the CDN serves them, fetching from Object storage when it has no copy.", [show("cdn", "obj"), links("blog", ["cl", "cdn", "obj"])]),
      ], { source: "new example" }),
    S("c03-build2", "build", "Trace it twice: creating, then viewing",
      st(diagram("blog", "all")),
      [
        R("Now trace a user publishing a post. Follow the arrows: Client → API gateway → Write service → Posts DB. Something new is created and saved.", [links("blog"), trace("cl", "gw", "ws", "pdb")]),
        R("Now trace a user opening the blog: Client → API gateway → Read service → Cache. ==Only on a miss== does it go on to the Posts DB.", [trace("cl", "gw", "rs", "ca", "pdb")]),
        R("Pictures take a separate road: Client → CDN, and Object storage only when the CDN lacks a copy. ++Two roads: one for creating, one for viewing.++", [trace("cl", "cdn", "obj")]),
      ], { source: "new example" }),
    S("c03-build3", "build", "The map: what breaks in each system",
      tb("hpmap", { hidden: allCells("hpmap") }),
      [
        R("Each syllabus system has one thing that breaks at scale, and the diagram usually shades its box. Here is the map; you will build every row.", [appear(rowCells("hpmap", "Instagram"))]),
        R("Bookstore: the read flood, and a hot cache key expiring. Flash sale: a 50× spike and overselling.", [appear(rowCells("hpmap", "Bookstore", "Flash sale"))]),
        R("Live scores: millions asking every second. News: far-away readers and stale corrections. Movie tickets: two users, one seat.", [appear(rowCells("hpmap", "Live scores", "News app", "Movie tickets"))]),
        R("++The fixes repeat++: cache and CDN for reads, a queue for spikes, SQL with locks for money and seats, push for live data.", [mark(cell("Flash sale", "key fix"))]),
      ], { source: `${G} 11.0 hard-problem map; 11.2 takeaway` }),
    S("c03-build4", "build", "The method for 25 minutes",
      st(codeLines("m", ["1  read twice: numbers + verbs", "2  the maths in one line", "3  trace write + read roads", "4  write under 1–5, in order", "5  'because' + a number each", "6  part 5 ends with the cost"], 70, 88, H)),
      [
        R("The method, for about 25 minutes. Read the story twice. Underline the numbers and the verbs: upload, follow, book, pay. ==The verbs become your features.==", [appear("m1")]),
        R("Do the maths in one line. Trace both roads through the diagram, using its box names.", [appear("m2", "m3")]),
        R("Write under the numbers 1 to 5, in the order asked. Put 'because' after every choice and a number on every quality. End part 5 with the cost of your fix.", [appear("m4", "m5", "m6")]),
      ], { source: `${G} 11.0 "Exam method"` }),
    S("c03-name", "name", "Name it: write path, read path",
      st(code("n1", "write path = what happens on create", 500, 200, H), code("n2", "read path = what happens on view", 500, 320, H)),
      [
        R("The road a request takes when a user creates something is the **write path**. The road it takes when a user views something is the **read path**.", [appear("n1", "n2")]),
        R("Most exam systems are read-heavy, so the read path gets the caches and the CDN. The write path gets the queue and the careful database. ++Name both paths in one line each before part 1.++", [], YR("do raaste: write path banata hai, read path dikhata hai.")),
      ], { source: `${G} 11.0 step 3` }),
    S("c03-watch", "watchout", "Watch out: use the box names",
      st(code("bad", "\"the request goes to the database\"", 500, 180, { tone: "trap" }),
        code("good", "\"Read service → Cache, Posts DB on a miss\"", 500, 330, H)),
      [
        R("!!Generic words lose marks!!. 'The request goes to the database' could describe any system, so it shows nothing.", [mark("bad")]),
        R("'The Read service reads the Cache, and the Posts DB only on a miss' uses this diagram's names, so the marker sees you read it.", [appear("good")]),
        R("Also, do not trace only one road. ++The hard problem usually sits on one of the two paths++, so a full answer names both.", []),
      ], { source: `${G} 11.0 step 3` }),
    S("c03-exam", "exam", "Exam line: trace before you write",
      st(code("x1", "write path: Client → … → store", 500, 200), code("x2", "read path: Client → … → cache", 500, 320)),
      [
        R("[[Before part 1, trace the write path and the read path through the given diagram, and use its box names in every part.]]"),
        R("The map of hard problems tells you where part 5 is heading before you even read the fifth question. Instagram's is the celebrity post, so let us build Instagram next."),
      ], { source: `${G} 11.0` }),
  ]);

// ===== c04 · Instagram (1) =====
const IGQ = [
  "You are the backend engineer at a startup building a photo-sharing app like",
  "Instagram. Users can sign up, follow other users, upload photos and short",
  "videos with a caption, like and comment on posts, and scroll a home feed of",
  "recent posts from people they follow. The app has 500M daily active users and",
  "100M new photos a day. Feed views far outnumber uploads.",
];
const IGP = [
  "1. Functional requirements: list 5, and pick 2 for a first version.",
  "2. Non-functional requirements: list 4, each with a target number.",
  "3. C vs A: the feed, like counts, login and deleting a post.",
  "4. Database: users and follows, post details, media, the home feed.",
  "5. Celebrity problem: someone with 100M followers posts. Fix it.",
];
C("c04", "Instagram (1): the question, the diagram, parts 1–2",
  "Instagram: trace Post service → Posts DB + Kafka → fan-out workers → Feed cache (write) and Feed service → Feed cache, media via CDN (read); FRs with v1 = upload + feed; NFRs 99.99%, p99 < 200 ms, 60k/150k reads/s, 1,200 writes/s, 11 nines, within 5 s.",
  [
    S("c04-why", "why", "The real demo question",
      st(lines("q", IGQ, 45, 40), lines("p", IGP, 300, 42, H)),
      [
        R("This is the real demo question, word for word. Read it once for the story: a photo-sharing app like Instagram, where people post photos and scroll a feed.", []),
        R("Read it again and underline. The numbers: ==500M daily active users and 100M photos a day==. And 'feed views far outnumber uploads', which says read-heavy.", [mark("q4", "q5")]),
        R("The verbs: sign up, follow, upload, like, comment, scroll. Those become part 1. ++Then come the five parts, and part 5 names its hard problem for you: the celebrity.++", [appear(nums("p", 5))]),
      ], { source: "Demo end-sem Section 4 (exact text; the five parts shortened on the stage)" }),
    S("c04-build1", "build", "Build the diagram: requests, media, users",
      st(diagram("ig", [])),
      [
        R("Build the guide's diagram box by box. The Client (mobile or web app) talks only to the API gateway, which checks login and rate limits.", [show("cl", "gw"), link("ig", "cl", "gw")]),
        R("A new post goes to the Post service, which saves it in the Posts DB, a Cassandra table of post rows.", [show("ps", "pdb"), link("ig", "gw", "ps"), link("ig", "ps", "pdb")]),
        R("Photo files skip the services. The Client fetches media from a nearby CDN, which pulls from Object storage, S3 (Amazon Simple Storage Service), on a miss.", [show("cdn", "obj"), link("ig", "cl", "cdn"), link("ig", "cdn", "obj")]),
        R("Profiles and who-follows-whom go to the User service and its Users DB, PostgreSQL.", [show("us", "udb"), link("ig", "gw", "us"), link("ig", "us", "udb")]),
      ], { source: `${G} 11.1 diagram` }),
    S("c04-build2", "build", "Build the feed machinery",
      st(diagram("ig", ["cl", "gw", "ps", "pdb", "cdn", "us", "obj", "udb"])),
      [
        R("Now the feed half. After saving, the Post service drops a 'new post' event into a Queue (Kafka) and moves on. It does not wait.", [links("ig", ["cl", "gw", "ps", "pdb", "cdn", "us", "obj", "udb"]), show("q"), link("ig", "ps", "q")]),
        R("Fan-out workers take each event, look up the poster's followers, and write the new post's ID (identifier) into every follower's list in the Feed cache, which is Redis.", [show("fo", "fc"), link("ig", "q", "fo"), link("ig", "fo", "fc")]),
        R("Opening the app sends GET /feed through the gateway to the Feed service, which reads that ready-made list. ++The work was done when the post was written, so reading is fast.++", [show("fs"), link("ig", "gw", "fs"), link("ig", "fs", "fc")]),
      ], { source: `${G} 11.1 diagram` }),
    S("c04-build3", "build", "Trace the write path",
      st(diagram("ig", "all")),
      [
        R("Write path, step one: Client → API gateway → Post service → Posts DB. The caption, owner and time are saved as a post row.", [links("ig"), trace("cl", "gw", "ps", "pdb")]),
        R("Step two: the Post service puts an event on the Queue. Fan-out workers copy the post ID into each follower's list in the Feed cache.", [trace("ps", "q", "fo", "fc")]),
        R("The photo file itself goes to Object storage; ==the Posts DB keeps only its address==. In your answer, say this whole path in one line, using these box names.", [mark("obj")]),
      ], { source: `${G} 11.1 "How to read it"` }),
    S("c04-build4", "build", "Trace the read path",
      st(diagram("ig", "all")),
      [
        R("Read path: Client → API gateway → Feed service → Feed cache. The Feed service gets the user's list of post IDs, already sorted newest first.", [links("ig"), trace("cl", "gw", "fs", "fc")]),
        R("It then fetches the details of those posts from the Posts DB: caption, owner, like count. A few fast lookups.", [trace("fs", "pdb")]),
        R("Images load separately: Client → CDN, which serves a nearby copy and pulls from Object storage only on a miss. ++This whole read path must finish in under 200 ms.++", [trace("cl", "cdn", "obj")]),
      ], { source: `${G} 11.1 "How to read it"` }),
    S("c04-build5", "build", "Part 1: five FRs and the v1 pick",
      st(codeLines("f", ["(1) Sign up / log in", "(2) Upload a photo or video + caption", "(3) Follow / unfollow users", "(4) View a home feed", "(5) Like and comment on posts"], 70, 66),
        chip("v1", "v1 = upload + feed (+ follow)", 500, 430, { tone: "look", hidden: true }),
        label("why", "no upload → no content; no feed → nobody sees it", 500, 510, { tone: "reason", hidden: true })),
      [
        R("Part 1. Turn the verbs into five lines: sign up or log in, upload a photo or short video with a caption, follow or unfollow, view the home feed, like and comment.", [mark("f2", "f4")]),
        R("Version 1 = upload a post + view the home feed, together with follow, because the feed needs it.", [appear("v1")]),
        R("Why: ++without upload there is no content; without the feed, nobody sees it++. Likes and comments are engagement features; they can come next.", [appear("why")]),
      ], { source: `${G} 11.1 part 1` }),
    S("c04-build6", "build", "Part 2: four NFRs with numbers",
      st(codeLines("n", ["available 99.99% (≈ 52 min/year)", "feed p99 < 200 ms · image < 500 ms", "upload acknowledged < 2 s", "60k reads/s · 150k peak · 1,200 w/s", "no media lost: 99.999999999%", "new post in feeds within ~5 s"], 60, 88, H)),
      [
        R("Part 2: qualities with numbers. Availability 99.99% for feed reads, about 52 minutes down a year.", [appear("n1")]),
        R("Latency: feed p99 under 200 ms, first image under 500 ms, upload acknowledged under 2 seconds.", [appear("n2", "n3")]),
        R("Scale, from our maths: 60,000 reads a second, 150,000 at peak, 1,200 writes a second, 50 to 1.", [appear("n4")]),
        R("Durability: no photo ever lost, 99.999999999% (S3's '11 nines'), at 200 TB a day. Consistency: a new post reaches followers' feeds ==within about 5 seconds==.", [appear("n5", "n6")]),
      ], { source: `${G} 11.1 part 2` }),
    S("c04-name", "name", "Name it: durability, eventual consistency, object storage",
      st(code("d1", "durability: saved = never lost", 500, 150, H), code("d2", "eventual: agree within ~5 s", 500, 270, H),
        code("d3", "object storage: files by name (S3)", 500, 390, H)),
      [
        R("Three words from part 2. **Durability** means once saved, never lost. S3 promises 99.999999999%, called '11 nines'.", [appear("d1")]),
        R("**Eventual consistency** means copies may disagree for a moment but soon agree. A new post reaches all feeds within about 5 seconds, not instantly, and that is fine for a feed.", [appear("d2")]),
        R("**Object storage** keeps big files by name, cheaply and durably, like S3. The database row holds only the file's address.", [appear("d3")], YR("photo S3 mein, uska address DB mein.")),
      ], { source: `${G} 11.1 parts 2 and 4` }),
    S("c04-exam", "exam", "Exam line: Instagram parts 1–2",
      st(code("x1", "v1 = upload + feed (+ follow)", 500, 160), code("x2", "99.99% · p99 < 200 ms · 60k/150k r/s", 500, 280),
        code("x3", "1,200 w/s · 11 nines · 200 TB/day · 5 s", 500, 400)),
      [
        R("[[Parts 1–2 for Instagram: five 'User can' lines and v1 = upload + feed; NFRs 99.99%, feed p99 < 200 ms, 60k reads/s (150k peak), 1,200 writes/s, 11 nines, new posts within 5 s.]]"),
        R("Write the one-line maths beside the scale NFR, so the marker sees where 60k came from. Next: parts 3, 4 and the celebrity."),
      ], { source: `${G} 11.1` }),
  ]);

// ===== c05 · Instagram (2) =====
C("c05", "Instagram (2): parts 3–5 and the celebrity problem",
  "Instagram parts 3–5: feed and likes A, login and delete C; PostgreSQL, Cassandra, S3 + CDN, Redis; a 100M-follower post makes 100M writes under fan-out on write → hybrid fan-out (push most, pull celebrities).",
  [
    S("c05-why", "why", "One post, how many writes?",
      st(chip("asha", "Asha: 300 followers", 250, 150), chip("star", "★ star: 100M followers", 700, 150),
        code("c1", "1 post → 300 writes", 250, 300, H), code("c2", "1 post → ? writes", 700, 300, { tone: "trap", hidden: true })),
      [
        R("The design you just traced copies every new post into every follower's list. For a normal user with 300 followers, that is 300 quick writes.", [appear("c1")]),
        R("Now a film star with ==100 million followers== posts one photo. How many writes is that, and what happens to everyone else's posts while they run?", [appear("c2")]),
        R("That is part 5, the celebrity problem. ++First, parts 3 and 4, which use the same diagram.++", []),
      ], { source: `${G} 11.1 part 5` }),
    S("c05-build1", "build", "Part 3: C or A for each feature",
      tb("igca", { hidden: allCells("igca") }),
      [
        R("Part 3, one row for each feature the question names. Home feed: availability. A feed a few seconds old is fine; an error page is not.", [appear(rowCells("igca", "Home feed"))]),
        R("Like counts: availability. 1,203 or 1,205 likes harms nobody; the counts catch up later.", [appear(rowCells("igca", "Like counts"))]),
        R("Login: consistency. ==A changed password or a banned account must hold everywhere at once==; security beats uptime.", [appear(rowCells("igca", "Login"))]),
        R("Deleting a post: consistency on the delete. The user expects it gone everywhere. Delete in the Posts DB, then clear feed caches and purge the CDN copy.", [appear(rowCells("igca", "Deleting a post"))]),
      ], { source: `${G} 11.1 part 3` }),
    S("c05-build2", "build", "Part 4: a store for each kind of data",
      tb("igdb", { hidden: allCells("igdb") }),
      [
        R("Part 4. Users and follows: PostgreSQL with read replicas. The data is relational, usernames must be unique, and changes need transactions.", [appear(rowCells("igdb", "Users, follows"))]),
        R("Post details: Cassandra, a wide-column store, partitioned by user_id and sorted by time. It takes 1,200+ writes a second and answers 'newest posts of user X' fast.", [appear(rowCells("igdb", "Post details"))]),
        R("Media: S3 + CDN, about 200 TB a day; the DB keeps only the URL. Home feed: a Redis list of the last ~500 post IDs per user, ==in memory, for reads under 200 ms==, and rebuildable if lost.", [appear(rowCells("igdb", "Media", "Home feed"))]),
      ], { source: `${G} 11.1 part 4` }),
    S("c05-build3", "build", "A normal post: copy into each list",
      st(chip("post", "Asha's post", 130, 110), box("q", "Queue", 420, 110), box("fo", "Fan-out worker", 760, 110),
        chip("l1", "Ravi's list", 220, 330, H), chip("l2", "Meena's list", 500, 330, H), chip("l3", "Sam's list", 780, 330, H),
        label("more", "… 300 lists in all", 500, 410, { hidden: true }), code("cnt", "feed writes: 0", 500, 510)),
      [
        R("Asha, a normal user, posts a photo. The Post service saves it and puts one event on the Queue.", [arrow("post", "q"), arrow("q", "fo")]),
        R("A fan-out worker reads the event and writes the post ID into each follower's list in Redis: Ravi's, Meena's, Sam's, and so on.", [appear("l1", "l2", "l3", "more"), arrow("fo", "l1"), arrow("fo", "l2"), arrow("fo", "l3"), set("cnt", "feed writes: 300")]),
        R("300 writes, done in well under a second. Later, when Ravi opens the app, his list is already built. ++Pay at write time, and reading is almost free.++", [mark("l1")]),
      ], { source: `${G} 11.1 part 5` }),
    S("c05-build4", "build", "A celebrity post: 100 million writes",
      st(chip("star", "★ star post", 145, 110), box("q", "Queue", 420, 110), box("fo", "Fan-out workers", 760, 110),
        code("cnt", "feed writes: 0", 500, 260), chip("asha", "Asha's post, waiting", 420, 400, { tone: "trap", hidden: true }),
        label("late", "followers see it minutes or hours late", 500, 500, { tone: "trap", hidden: true })),
      [
        R("Now the star posts. The same rule means one write per follower: ==100,000,000 Redis writes== for one photo.", [arrow("star", "q"), arrow("q", "fo"), set("cnt", "feed writes: 100,000,000"), tone("trap", "cnt")]),
        R("The Queue backs up and the workers stay busy for minutes. Asha's new post sits behind it, so normal posts arrive late too. Writes pile onto a few partitions: a hot partition.", [appear("asha"), tone("trap", "q")]),
        R("Followers see the star's post minutes or hours late. And the cost is huge, ++because most of those 100 million followers are not even online++.", [appear("late")]),
      ], { source: `${G} 11.1 part 5 "What goes wrong"` }),
    S("c05-build5", "build", "The fix: pull the star's posts at read time",
      st(label("rule1", "under 10k followers: push, as before", 260, 70, { tone: "reason", hidden: true }),
        label("rule2", "celebrity: no push", 760, 70, { tone: "trap", hidden: true }),
        chip("mine", "Ravi's pushed list", 220, 220, H), chip("celeb", "star's recent posts (cached)", 700, 220, H),
        box("fs", "Feed service merges", 460, 380, H), chip("feed", "Ravi's feed", 460, 520, { tone: "look", hidden: true })),
      [
        R("Fix: treat stars differently. Normal users, say those under 10,000 followers, keep the push: their posts are copied into lists as before.", [appear("rule1", "mine")]),
        R("A star's post is not copied anywhere. It goes into one 'celebrity recent posts' list, heavily cached.", [appear("rule2", "celeb")]),
        R("When Ravi opens the app, the Feed service merges his pushed list with the latest posts of the few stars he follows. ++One star post: one write, read by many.++", [appear("fs", "feed"), arrow("mine", "fs"), arrow("celeb", "fs"), arrow("fs", "feed")]),
      ], { source: `${G} 11.1 part 5 "Fix"` }),
    S("c05-build6", "build", "Three extras and the trade-off",
      st(codeLines("e", ["push only to active followers", "star posts in a separate queue", "cache the star's post: CDN + cache"], 110, 100, H),
        code("cost", "cost: a merge on every feed read", 500, 460, { tone: "trap", hidden: true })),
      [
        R("Three extras earn marks. Push only to followers who were active recently. Send star posts through a separate queue, so they never block normal posts.", [appear("e1", "e2")]),
        R("Cache the star's post object at the CDN and in the cache, since millions will open it within minutes.", [appear("e3")]),
        R("Then the trade-off: ++a feed read now does a small merge++, so it is a little slower for people who follow stars. That is far cheaper than 100 million writes.", [appear("cost")]),
      ], { source: `${G} 11.1 part 5 "Also"` }),
    S("c05-name", "name", "Name it: fan-out on write, on read, hybrid",
      tb("pushpull", { hidden: allCells("pushpull") }),
      [
        R("The exam names. Copying a post into every follower's list when it is written is **fan-out on write**, the push model: fast reads, costly writes, and it breaks for celebrities.", [appear(rowCells("pushpull", "fan-out on write"))]),
        R("Building the feed when it is read, by collecting the latest posts then, is **fan-out on read**, the pull model: cheap writes, slow reads.", [appear(rowCells("pushpull", "fan-out on read"))]),
        R("Push for most users and pull for celebrities is **hybrid fan-out**. Instagram-style apps use it.", [appear(rowCells("pushpull", "hybrid fan-out"))], YR("normal user → push, celebrity → pull; dono milake hybrid.")),
      ], { source: `${G} 11.1 "Push vs pull feed"` }),
    S("c05-watch", "watchout", "Watch out: two fixes that do not work",
      st(code("w1", "\"add more fan-out workers\"", 500, 120, { tone: "trap", hidden: true }),
        code("w2", "\"switch everyone to pull\"", 500, 260, { tone: "trap", hidden: true }),
        code("ok", "hybrid: push most, pull stars", 500, 420, H)),
      [
        R("!!'Add more workers'!! does not fix it. More workers still make 100 million writes, paid for, for followers who may never look.", [appear("w1")]),
        R("!!'Switch everyone to pull'!! moves the pain to reads: every feed open must merge hundreds of people's posts, at 150,000 reads a second.", [appear("w2")]),
        R("++Only the hybrid removes the 100 million writes and keeps normal reads fast.++", [appear("ok")]),
      ], { source: `${G} 11.1 part 5` }),
    S("c05-check", "check", "Check: fix the famous poster",
      st(chip("s", "★ 80M followers", 500, 200), code("r", "every post copied into every follower's list", 500, 340)),
      [R("Think about where the 80 million writes come from, and which change removes them.")],
      { source: "new (pattern of Demo Section 4 part 5)", check: {
        prompt: "A photo app copies every new post into each follower's feed list in Redis. A user with 80 million followers posts, and feeds everywhere fall behind. Which change fixes this best?",
        options: ["Add more fan-out workers so the 80 million writes finish sooner", "Stop copying this user's posts; merge their recent posts into each feed when it is read", "Build every user's feed at read time, for all users", "Keep the feed lists in Redis for longer before they expire"],
        answer: 1,
        why: "The cause is fan-out on write: one write per follower. For a celebrity, skip the copy and pull their few recent posts at read time, merging them with the follower's pushed list. Normal users keep push, so normal reads stay fast. This is hybrid fan-out, with a small merge cost on reads.",
        wrong: { 0: "More workers still perform 80 million writes and still cost as much. The delay shrinks a little; the waste stays.", 2: "Pull for everyone makes every one of the 150k feed reads a second merge many users' posts: slow reads for all.", 3: "How long lists live in Redis does not change how many writes one post causes." },
      } }),
    S("c05-exam", "exam", "Exam line: Instagram parts 3–5",
      st(code("x1", "feed A · likes A · login C · delete C", 500, 130), code("x2", "PostgreSQL · Cassandra · S3+CDN · Redis", 500, 250),
        code("x3", "100M writes → hybrid fan-out", 500, 370), code("x4", "trade-off: merge on read", 500, 470)),
      [
        R("[[Part 5: fan-out on write makes 100M Redis writes for one celebrity post, so the queue backs up and posts arrive late; fix with hybrid fan-out (push for normal users, pull for celebrities); trade-off: a merge on each feed read.]]"),
        R("Parts 3 and 4 need one reason per row. That completes the demo question. The next five systems use the same five parts."),
      ], { source: `${G} 11.1` }),
  ]);

// ===== c06 · Bookstore =====
C("c06", "Online bookstore catalog under peak load",
  "Bookstore: 20,000 views/s at the sale, 95% reads → CDN + Redis cache-aside + read replicas + autoscaled stateless servers; a hot key expiring causes a stampede → single-flight lock, TTL jitter, early refresh.",
  [
    S("c06-why", "why", "The question: a festival sale",
      st(lines("q", [
        "You are designing the catalog of an online bookstore. Users browse categories,",
        "search books by title or author, open a book page (price, stock, reviews) and",
        "place orders. Normal traffic is 2,000 page views per second; during a festival",
        "sale it rises 10× to 20,000/s, and 95% of requests are reads. Last year the",
        "database crashed at the start of the sale.",
      ], 45, 40), lines("p", [
        "3. C vs A: browsing/search, displayed stock, checkout",
        "4. Database: books and orders, hot book pages, search, cover images",
        "5. Why does the DB melt at peak? What if a bestseller's cache entry expires?",
      ], 330, 44, H)),
      [
        R("The second system: an online bookstore at a festival sale. The guide writes this question in the demo's format, with the same five parts.", [appear(nums("p", 3))]),
        R("Underline the numbers: ==2,000 views a second, 10× at the sale, 95% reads==. And the clue: the database crashed last year.", [mark("q3", "q4")]),
        R("Almost everything is a read. ++So the whole answer is about keeping reads away from the database.++", []),
      ], { source: `${G} 11.2.1 (question in the demo's format)` }),
    S("c06-build1", "build", "Build the diagram: the catalog side",
      st(diagram("bk", [])),
      [
        R("Top row: Client → API gateway (rate limits, routing) → Catalog service. The Catalog service is stateless and autoscaled, so extra copies start when the sale begins.", [show("cl", "gw", "cat"), links("bk", ["cl", "gw", "cat"])]),
        R("It reads the Redis cache first: the hot books, each kept for a TTL (time to live), after which the copy expires. On a miss, it reads the Read replicas, copies of the SQL database.", [show("rc", "rep"), links("bk", ["cat", "rc", "rep"])]),
        R("Covers and static pages come from the CDN, which pulls from Object storage on a miss. Searches go to the Search service and its Search index (Elasticsearch).", [show("cdn", "obj", "srch", "idx"), links("bk", ["cl", "cdn", "obj", "cat", "srch", "idx"])]),
      ], { source: `${G} 11.2.1 diagram` }),
    S("c06-build2", "build", "Build the diagram: the order side",
      st(diagram("bk", ["cl", "gw", "cat", "rc", "rep", "cdn", "obj", "srch", "idx"])),
      [
        R("Checkout takes a different road. The API gateway sends it to the Order service.", [links("bk", ["cl", "gw", "cat", "rc", "rep", "cdn", "obj", "srch", "idx"]), show("ord"), link("bk", "gw", "ord")]),
        R("The Order service runs one stock transaction on the SQL leader, the main copy of the database, where stock and orders live with ACID guarantees (atomic, consistent, isolated, durable).", [show("ldr"), link("bk", "ord", "ldr")]),
        R("A placed order sends an event to a Queue with workers, which send the email and the invoice later. ++The customer does not wait for them.++", [show("qw"), link("bk", "ldr", "qw")]),
      ], { source: `${G} 11.2.1 diagram` }),
    S("c06-build3", "build", "Trace both paths",
      st(diagram("bk", "all")),
      [
        R("Read path: Client → API gateway → Catalog service → Redis cache. On a hit, the page is built from memory and the database is never touched.", [links("bk"), trace("cl", "gw", "cat", "rc")]),
        R("On a miss: Redis cache → Read replicas, and the result is stored in Redis for the next reader. That is cache-aside: read the cache first, fill it on a miss.", [trace("rc", "rep")]),
        R("Write path: Client → API gateway → Order service → SQL leader, one transaction, then an event to the Queue. ++Reads have three shields; writes go to one careful leader.++", [trace("cl", "gw", "ord", "ldr", "qw")]),
      ], { source: `${G} 11.2.1 "How to read it"` }),
    S("c06-build4", "build", "Parts 1–2: features and numbers",
      st(codeLines("n", ["browse · search · details · cart · order", "v1 = search + view details", "99.95% · page p99 < 300 ms", "20,000 views/s × 95% = 19,000 reads/s", "hit ratio > 90% → DB ≤ 1,900 reads/s", "price, stock ≤ 60 s stale"], 60, 88, H)),
      [
        R("Part 1: browse categories, search by title or author, view book details, add to cart, place an order. V1 = search + view details: a catalog must first be findable and readable.", [appear("n1", "n2")]),
        R("Part 2: 99.95% availability, catalog page p99 under 300 ms, and 10× load at peak: 20,000 views a second, 95% of them reads, so 19,000 reads a second.", [appear("n3", "n4")]),
        R("A cache hit ratio above 90%, so at most 1,900 of those reads reach the database (our maths). Price and stock shown ==at most 60 seconds stale==.", [appear("n5", "n6")]),
      ], { source: `${G} 11.2.1 parts 1–2 (the 19,000 and 1,900 lines are our maths)` }),
    S("c06-build5", "build", "Part 3: C or A",
      tb("bkca", { hidden: allCells("bkca") }),
      [
        R("Part 3. Browsing and search: availability. Slightly old reviews or rankings harm nobody, and an error page loses the sale.", [appear(rowCells("bkca", "Browsing, search"))]),
        R("Displayed stock: availability with a short TTL. 'Only 3 left' may be a minute old, because it is checked again at checkout.", [appear(rowCells("bkca", "Displayed stock"))]),
        R("Checkout stock and price: consistency. ==Re-read them from the leader inside the order transaction==, so nobody pays a stale price or buys a book that is gone.", [appear(rowCells("bkca", "Checkout stock, price"))]),
      ], { source: `${G} 11.2.1 part 3` }),
    S("c06-build6", "build", "Part 4: the stores",
      tb("bkdb", { hidden: allCells("bkdb") }),
      [
        R("Part 4. Books, prices, stock and orders: SQL with read replicas, because the data is relational and orders need transactions.", [appear(rowCells("bkdb", "Books, stock, orders"))]),
        R("Hot book pages: Redis, cache-aside with a TTL, because most reads should stop there.", [appear(rowCells("bkdb", "Hot book pages"))]),
        R("Full-text search: a search index, because finding words inside titles and author names is its job. Cover images: object storage + CDN, ++because they are big files best served near the reader++.", [appear(rowCells("bkdb", "Full-text search", "Cover images"))]),
      ], { source: `${G} 11.2.1 part 4` }),
    S("c06-build7", "build", "Why the database melted",
      st(code("in", "20,000 views/s", 150, 300), box("cdn", "CDN: covers, pages", 450, 110, H), box("rc", "Redis: 90% of pages", 450, 300, H),
        box("rep", "Read replicas", 800, 470), label("rep-l", "≤ 1,900 reads/s", 800, 535, { tone: "reason", hidden: true }),
        label("auto", "stateless servers autoscale for 10×", 420, 540, { tone: "reason", hidden: true })),
      [
        R("Last year every page view went straight to the database: 20,000 a second at the sale. One database cannot take that, so it fell over.", [arrow("in", "rep"), tone("trap", "rep")]),
        R("Now the reads meet shields. The CDN answers covers and static pages. Redis answers 90% of book pages from memory.", [appear("cdn", "rc"), arrow("in", "cdn"), arrow("in", "rc")]),
        R("Only the misses, at most 1,900 a second, reach the read replicas, and you can add more replicas. ++The stateless Catalog servers autoscale for the 10× peak.++", [appear("rep-l", "auto"), arrow("rc", "rep"), tone("ink", "rep")]),
      ], { source: `${G} 11.2.1 part 5` }),
    S("c06-build8", "build", "A bestseller's key expires",
      st(chip("r1", "request", 110, 120), chip("r2", "request", 110, 240), chip("r3", "request", 110, 360), chip("r4", "request", 110, 480),
        box("key", "Redis: bestseller page", 470, 300), box("db", "Read replicas", 840, 300),
        label("db-l", "thousands of identical queries", 840, 370, { tone: "trap", hidden: true }),
        label("fix", "one rebuilds; the rest wait", 470, 470, { tone: "reason", hidden: true })),
      [
        R("The second problem. The bestseller's page sits in Redis with a TTL, serving thousands of readers a second.", [arrow("r1", "key"), arrow("r2", "key"), arrow("r3", "key"), arrow("r4", "key")]),
        R("The TTL runs out. Every request misses at once, and ==all of them query the database for the same book==.", [set("key", "Redis: expired!"), tone("trap", "key"), arrow("key", "db"), appear("db-l")]),
        R("Fix 1: let ++one request rebuild the key while the others wait++, then read the fresh copy. The database works once per expiry.", [set("key", "Redis: one rebuild"), tone("reason", "key"), appear("fix")]),
        R("Fix 2: add a small random extra to each TTL, so hot keys never expire together. Fix 3: refresh hot keys early. When a price changes, delete its key.", [set("key", "Redis: bestseller page"), tone("ink", "key")]),
      ], { source: `${G} 11.2.1 part 5` }),
    S("c06-name", "name", "Name it: stampede, single-flight, TTL jitter",
      st(code("n1", "cache stampede: many miss one key at once", 500, 160, H), code("n2", "single-flight: one rebuilds, rest wait", 500, 290, H),
        code("n3", "TTL jitter: TTL + a random extra", 500, 420, H)),
      [
        R("The exam words. Many requests missing the same expired key at once, and all hitting the database, is a **cache stampede**.", [appear("n1")]),
        R("Letting one request rebuild the key while the rest wait for it is **single-flight**. It is done with a short lock on that key.", [appear("n2")]),
        R("Adding a small random amount to each TTL, so hot keys expire at different times, is **TTL jitter**.", [appear("n3")], YR("hot key expire hua → sab DB pe; ek rebuild kare, baaki wait kare.")),
      ], { source: `${G} 11.2.1; HLD 4 (cache stampede)` }),
    S("c06-watch", "watchout", "Watch out: fixes that miss the cause",
      st(code("w1", "\"shorten the TTL to 10 s\"", 500, 120, { tone: "trap", hidden: true }), code("w2", "\"double the app servers\"", 500, 260, { tone: "trap", hidden: true }),
        code("ok", "one request rebuilds the key", 500, 420, H)),
      [
        R("!!Shortening the TTL!! makes the key expire six times as often, so the stampede happens six times as often.", [appear("w1")]),
        R("!!Doubling the app servers!! does nothing for the database. More servers send even more identical queries the moment the key expires.", [appear("w2")]),
        R("++The cause is many misses on one key at one moment, so the fix must make it one miss.++", [appear("ok")]),
      ], { source: "Placement Q9 options" }),
    S("c06-check", "check", "Check: the menu key that spikes the database",
      st(code("k", "menu key · TTL 60 s", 500, 200), code("c", "DB CPU spikes every minute", 500, 320, { tone: "trap" })),
      [R("This is a real placement-contest question. Ask what happens at the moment the key expires.")],
      { source: "Placement Q9", check: {
        prompt: "A popular menu key has a 60-second TTL. At peak, database CPU spikes for a few seconds every minute. Which change targets the cause most directly?",
        options: ["Let one request rebuild the key while others wait", "Double the number of app servers behind the load balancer tier", "Switch eviction to FIFO", "Shorten the TTL to 10 s"],
        answer: 0,
        why: "A database CPU (central processing unit) spike every 60 seconds matches the TTL: each time the key expires, thousands of requests miss at once and all query the database. That is a cache stampede. Single-flight (a lock so one request rebuilds the key while the others wait) means the database does the work once per expiry.",
        wrong: { 1: "More app servers do not reduce the identical database queries at expiry; they can send even more.", 2: "FIFO (first in, first out) is an eviction rule, and eviction decides what leaves a full cache. This key leaves because its TTL ends, not because the cache is full.", 3: "A 10-second TTL makes the key expire six times as often, so the spikes come six times as often." },
      } }),
    S("c06-exam", "exam", "Exam line: bookstore part 5",
      st(code("x1", "CDN + Redis + read replicas", 500, 150), code("x2", "autoscaled stateless servers", 500, 260), code("x3", "stampede → single-flight, jitter", 500, 370)),
      [
        R("[[Bookstore part 5: the read flood is handled by CDN + Redis cache-aside + read replicas + autoscaled stateless servers; a hot key expiring causes a stampede, fixed by a lock (single-flight), TTL jitter and early refresh.]]"),
        R("Add the trade-off: cached stock can be up to 60 seconds old, which is why checkout re-reads the leader."),
      ], { source: `${G} 11.2.1` }),
  ]);

// ===== c07 · Flash sale =====
C("c07", "E-commerce flash sale",
  "Flash sale: 2,000 → 100,000 req/s (50×) and 1,000 phones → pre-scale + CDN, rate limit (429) + waiting room, queue to a steady rate, atomic stock decrement (qty > 0), idempotency key against double charges.",
  [
    S("c07-why", "why", "The question: 50× in one second",
      st(lines("q", [
        "An e-commerce site runs a 12:00 pm flash sale: 1,000 phones at a huge discount.",
        "Normal traffic is 2,000 requests/s; at 12:00 it jumps to 100,000 requests/s.",
        "Users view the product, add it to the cart, pay, and get a confirmation.",
      ], 60, 42), lines("p", [
        "3. C vs A: product page, price display, inventory, payment, order status",
        "4. Database: inventory/orders/payments, carts, product pages",
        "5. Survive the spike, never sell more than 1,000, never charge twice",
      ], 300, 44, H)),
      [
        R("Third system: a flash sale. ==2,000 requests a second jumps to 100,000 at 12:00==. That is 50 times, within one second.", [mark("q2")]),
        R("Only 1,000 phones exist. So three things must hold at once: the site survives, it never sells phone number 1,001, and it never charges anyone twice.", [appear(nums("p", 3))]),
        R("The guide's diagram shades two boxes: the Queue and the inventory database. ++Those two boxes are where the answer lives.++", []),
      ], { source: `${G} 11.2.2 (question in the demo's format)` }),
    S("c07-build1", "build", "Build the diagram: the order road",
      st(diagram("fl", [], { tones: { q: "look", inv: "look" } })),
      [
        R("Client → API gateway, which limits request rates and can hold people in a waiting room → Order service, which checks each order and puts it on the Queue (Kafka).", [show("cl", "gw", "ord", "q"), links("fl", ["cl", "gw", "ord", "q"])]),
        R("Order workers take orders off the Queue at a steady rate and reduce the stock in the Inventory DB, only if it is above zero.", [show("wk", "inv"), links("fl", ["q", "wk", "inv"])]),
        R("Then a worker calls the Payment service, which uses an idempotency key, and Notification sends an SMS (text message) or email.", [show("pay", "nt"), links("fl", ["wk", "pay", "nt"])]),
        R("Browsing stays separate: static pages from the CDN, product details from the Product service and Redis.", [show("cdn", "obj", "prod", "rd"), links("fl", ["cl", "cdn", "obj", "gw", "prod", "rd"])]),
      ], { source: `${G} 11.2.2 diagram` }),
    S("c07-build2", "build", "Trace both paths",
      st(diagram("fl", "all", { tones: { q: "look", inv: "look" } })),
      [
        R("Read path, for browsing: Client → CDN for static pages, and Client → API gateway → Product service → Redis for details. ==The database is not on this road.==", [links("fl"), trace("cl", "cdn"), trace("cl", "gw", "prod", "rd")]),
        R("Write path, for buying: Client → API gateway → Order service → Queue → Order workers → Inventory DB.", [trace("cl", "gw", "ord", "q", "wk", "inv")]),
        R("Then Order workers → Payment service → Notification. ++Every step after the Queue runs at a pace the system chooses, not the crowd.++", [trace("wk", "pay", "nt")]),
      ], { source: `${G} 11.2.2 "How to read it"` }),
    S("c07-build3", "build", "Parts 1–2: features and numbers",
      st(codeLines("n", ["view · cart · pay · status · confirmation", "v1 = view product + checkout/pay", "survive 50× (100k req/s), no downtime", "zero overselling · no double charge", "ack p99 < 1 s · processed < 30 s", "99.99% for browsing"], 60, 88, H)),
      [
        R("Part 1: view sale products, add to cart, check out and pay, see order status, get a confirmation. V1 = view the product + check out and pay.", [appear("n1", "n2")]),
        R("Part 2: survive a 50× spike, 100,000 requests a second, with no downtime. ==Zero overselling and no double charge== are numbers too: both zero.", [appear("n3", "n4")]),
        R("Order acknowledged with p99 under 1 second, fully processed within 30 seconds. 99.99% availability for browsing.", [appear("n5", "n6")]),
      ], { source: `${G} 11.2.2 parts 1–2` }),
    S("c07-build4", "build", "Part 3: C or A",
      tb("flca", { hidden: allCells("flca") }),
      [
        R("Part 3. Product page and price display: availability. They are served from the cache, and a page a few seconds old is fine.", [appear(rowCells("flca", "Product page", "Price display"))]),
        R("Inventory decrement and payment: consistency. ==Selling phone 1,001 or charging twice is never acceptable==, so refuse or wait instead.", [appear(rowCells("flca", "Inventory decrement", "Payment"))]),
        R("Order status: eventual. It shows 'pending', then turns 'confirmed' a few seconds later, ++and the user is told so++.", [appear(rowCells("flca", "Order status"))]),
      ], { source: `${G} 11.2.2 part 3` }),
    S("c07-build5", "build", "Part 4: the stores",
      tb("fldb", { hidden: allCells("fldb") }),
      [
        R("Part 4. Inventory, orders and payments: SQL, because its ACID transactions keep stock and money exact.", [appear(rowCells("fldb", "Inventory, orders, payments"))]),
        R("A fast extra gate in front: a Redis stock counter reduced with DECR (decrement), which Redis does in one step. Only buyers who get a phone there go on to the SQL write.", [appear(rowCells("fldb", "Fast stock gate"))]),
        R("Carts and sessions: Redis, fast and short-lived. Product pages: CDN + cache, ++because every visitor sees the same page++.", [appear(rowCells("fldb", "Carts, sessions", "Product pages"))]),
      ], { source: `${G} 11.2.2 part 4` }),
    S("c07-build6", "build", "Surviving the spike",
      st(code("in", "12:00 → 100,000 requests/s", 500, 60), box("gw", "API gateway", 220, 180),
        label("l429", "extra requests → 429 Too Many Requests", 640, 180, { tone: "trap", hidden: true }),
        stack("qq", "", 500, 320, { w: 560, hidden: true }), label("ql", "Queue", 160, 320, { hidden: true }),
        box("wk", "Order workers", 260, 480, H), box("db", "Inventory DB", 720, 480, H)),
      [
        R("12:00. 100,000 requests arrive in one second. First, scale the servers up before the sale starts, and serve the static pages from the CDN.", [mark("in")]),
        R("The API gateway limits each user and bot: extra requests get HTTP (HyperText Transfer Protocol) status 429, Too Many Requests. A waiting page lets people in a few at a time.", [appear("l429"), arrow("in", "gw")]),
        R("Accepted orders go onto the Queue. ==The burst just makes the queue longer.==", [appear("qq", "ql"), push("qq", "order"), push("qq", "order"), push("qq", "order"), push("qq", "order"), push("qq", "order")]),
        R("Workers take orders at a steady rate the database can handle. ++The database sees a calm stream, not the spike.++", [appear("wk", "db"), pop("qq", 2), arrow("wk", "db")]),
      ], { source: `${G} 11.2.2 part 5` }),
    S("c07-build7", "build", "The last phone: two buyers, one moment",
      st(code("stock", "stock: qty = 1", 500, 60), chip("a", "Worker A", 250, 160), chip("b", "Worker B", 750, 160),
        code("a1", "reads qty = 1 ✓", 250, 250, H), code("b1", "reads qty = 1 ✓", 750, 250, H),
        code("a2", "sells → qty = 0", 250, 340, H), code("b2", "sells → qty = −1", 750, 340, { tone: "trap", hidden: true }),
        code("u1", "UPDATE stock SET qty = qty − 1", 500, 450, H), code("u2", "WHERE id = ? AND qty > 0", 500, 520, H)),
      [
        R("Now overselling. One phone is left. Workers A and B handle two orders at the same moment.", [mark("stock")]),
        R("The naive way: read the stock, see 1, then sell. Both read 1 before either writes, so ==both sell==: stock −1, phone 1,001 sold.", [appear("a1", "b1", "a2", "b2"), set("stock", "stock: qty = −1"), tone("trap", "stock")]),
        R("The fix does the check and the change in one statement. The database tests qty > 0 at the moment it writes.", [hide("a1", "b1", "a2", "b2"), set("stock", "stock: qty = 1"), tone("ink", "stock"), appear("u1", "u2")]),
        R("The database applies these one at a time on that row. A's update changes 1 row: sold. ++B's changes 0 rows: sold out.++", [set("stock", "stock: qty = 0"), set("a", "A: 1 row ✓"), set("b", "B: 0 rows")]),
      ], { source: `${G} 11.2.2 parts 4–5` }),
    S("c07-build8", "build", "No double charge",
      st(chip("p1", "pay · key 7f3", 180, 150), chip("p2", "retry · key 7f3", 180, 330, H), box("pay", "Payment service", 560, 240),
        code("seen", "key 7f3 seen → same result", 560, 400, { tone: "reason", hidden: true }), code("once", "charged once", 860, 240, H),
        label("cb", "provider down → circuit breaker", 500, 520, { hidden: true })),
      [
        R("Last: the payment call times out, and the worker retries. Did the first try charge the card? It might have.", [arrow("p1", "pay")]),
        R("So every payment request carries an idempotency key, one unique ID per order. The Payment service remembers the keys it has already processed.", [appear("once"), arrow("pay", "once")]),
        R("The retry arrives with the same key. ==The service returns the first result instead of charging again==.", [appear("p2", "seen"), arrow("p2", "pay")]),
        R("And if the payment provider goes down, a circuit breaker stops calling it for a while, ++so browsing and queuing keep working++.", [appear("cb")]),
      ], { source: `${G} 11.2.2 part 5` }),
    S("c07-name", "name", "Name it: atomic decrement, waiting room, idempotency key",
      st(code("n1", "atomic decrement: check + change, one step", 500, 160, H), code("n2", "virtual waiting room: let in at a pace", 500, 290, H),
        code("n3", "idempotency key: a repeat acts once", 500, 420, H)),
      [
        R("The exam words. Checking and reducing stock in one indivisible step, qty > 0 and qty − 1 together, is an **atomic decrement**.", [appear("n1")]),
        R("A holding page that lets users in at a steady pace is a **virtual waiting room**. It works together with rate limiting and its 429 replies.", [appear("n2")]),
        R("A unique ID sent with a request, so a repeat does the action only once, is an **idempotency key**.", [appear("n3")], YR("spike → queue, stock → atomic, payment → idempotency key.")),
      ], { source: `${G} 11.2.2; HLD 10` }),
    S("c07-watch", "watchout", "Watch out: accept now, fix later",
      st(code("w1", "\"accept all, fix stock later\"", 500, 140, { tone: "trap", hidden: true }), code("w2", "\"add more servers\"", 500, 280, { tone: "trap", hidden: true }),
        code("ok", "stock and money: refuse or wait", 500, 430, H)),
      [
        R("A tempting wrong answer: !!'accept every order and fix the stock later'!!. That sells phones that do not exist, and then you must cancel and refund angry buyers.", [appear("w1")]),
        R("Another: !!'just add more servers'!!. More servers make the race for the last phone worse; the database row is the only judge.", [appear("w2")]),
        R("++For stock and money, refuse or wait rather than guess.++", [appear("ok")]),
      ], { source: `${G} 11.2.2; Demo Q19 option C` }),
    S("c07-check", "check", "Check: the partitioned inventory",
      st(code("ab", "A, B: stock 0", 300, 220), code("c", "C (cut off): stock 1", 700, 220, { tone: "trap" }), label("rule", "never confirm more than the real stock", 500, 360)),
      [R("This is the real demo MCQ. Which choice keeps the stock correct while C is cut off?")],
      { source: "Demo Q19", check: {
        prompt: "A distributed inventory system stores stock information across three replicas: A, B, and C. Initially, all replicas have 1 item available. A network partition separates C from A and B. During the partition: A and B successfully process a purchase, reducing their stock to 0. C receives another purchase request and still has the old stock value of 1. The system must never confirm more purchases than the actual available stock. Which design decision correctly handles this situation while prioritizing consistency?",
        options: ["Allow C to process its purchase independently.", "Queue C's purchase until connectivity returns.", "Accept the purchase and reconcile stock later.", "Replicate C's purchase asynchronously to A and B."],
        answer: 1,
        why: "C's stock value may be stale, so it cannot safely confirm a sale. Holding the purchase until the partition heals keeps consistency and gives up availability for that request: the C choice for inventory. This is the flash-sale rule: stock and money choose C.",
        wrong: { 0: "C would sell its stale '1', and the one item would be sold twice.", 2: "Reconciling later means confirming a sale that may be impossible: overselling, then refunds.", 3: "Asynchronous copying still confirms the sale first, so it oversells too." },
      } }),
    S("c07-exam", "exam", "Exam line: flash sale part 5",
      st(code("x1", "pre-scale + CDN · 429 + waiting room", 500, 130), code("x2", "queue → steady rate", 500, 240),
        code("x3", "UPDATE … WHERE qty > 0", 500, 350), code("x4", "idempotency key · circuit breaker", 500, 460)),
      [
        R("[[Flash sale part 5: pre-scale and CDN; rate limiting (429) and a virtual waiting room; a queue so the DB sees a steady rate; atomic stock decrement (qty > 0) against overselling; idempotency keys against double charges.]]"),
        R("Trade-off to end with: buyers wait in a queue, and some are told 'sold out' or 'try again' instead of being served at once."),
      ], { source: `${G} 11.2.2` }),
  ]);

// ===== c08 · Live scores =====
C("c08", "Live sports score updates",
  "Live scores: polling every second from 10M clients = 10M req/s of mostly empty answers → publish each ball once to a pub/sub topic; push servers forward it over SSE/WebSocket; least connections; Redis holds the latest score.",
  [
    S("c08-why", "why", "The question: one writer, ten million readers",
      st(lines("q", [
        "Design live score updates for a cricket app. During a final, 10 million people",
        "follow the same match. The official scorer enters each ball (one event every",
        "few seconds). Viewers must see a new score within 2 seconds.",
      ], 60, 42), lines("p", [
        "3. C vs A: the score viewers see, the official record, notifications",
        "4. Database: match events, latest score, distributing updates",
        "5. Why does 'poll every second' fail at 10M viewers? How do you push instead?",
      ], 300, 44, H)),
      [
        R("Fourth system: live cricket scores in a final. Underline: ==10 million viewers, one scorer, a new score within 2 seconds==.", [mark("q1", "q3")]),
        R("That shape is unusual. One writer types roughly one ball every few seconds, and ten million readers want each ball at once.", [appear(nums("p", 3))]),
        R("++So writing is easy; delivering is the whole problem.++ The guide's diagram shades the Pub/sub topic (publish/subscribe).", []),
      ], { source: `${G} 11.2.3 (question in the demo's format)` }),
    S("c08-build1", "build", "Build the diagram",
      st(diagram("ls", [], { tones: { tp: "look" } })),
      [
        R("The Scorer app sends each ball to the Score service, which validates it and saves it in the Score DB (SQL), the official source of truth.", [show("sc", "ss", "sdb"), links("ls", ["sc", "ss", "sdb"])]),
        R("Then it publishes the ball once to a Pub/sub topic (publish/subscribe: one message, many listeners), and writes the latest score into Redis.", [show("tp", "rd"), links("ls", ["ss", "tp", "rd"])]),
        R("Push servers listen to the topic. Each keeps open connections to many viewers, using SSE (server-sent events) or WebSockets. A load balancer spreads the viewers across them.", [show("px", "lb", "vw"), links("ls", ["tp", "px", "lb", "vw"])]),
        R("The match page itself never changes, so viewers load it from the CDN.", [show("cdn"), link("ls", "vw", "cdn")]),
      ], { source: `${G} 11.2.3 diagram` }),
    S("c08-build2", "build", "Trace both paths",
      st(diagram("ls", "all", { tones: { tp: "look" } })),
      [
        R("Write path: Scorer app → Score service → Score DB. One small write per ball.", [links("ls"), trace("sc", "ss", "sdb")]),
        R("Delivery: Score service → Pub/sub topic → Push servers → Load balancer → Viewers. ==The ball is sent once and arrives at every viewer.==", [trace("ss", "tp", "px", "lb", "vw")]),
        R("Read path, when a viewer opens the app: the page from the CDN, the current score from Redis. ++After that, the viewer never asks again; new balls are pushed to it.++", [trace("vw", "cdn"), mark("rd")]),
      ], { source: `${G} 11.2.3 "How to read it"` }),
    S("c08-build3", "build", "Parts 1–2: features and numbers",
      st(codeLines("n", ["live score · commentary · matches · alerts · scorecard", "v1 = live score + match list", "new score to viewers < 2 s", "10M concurrent viewers", "99.99% during matches", "scorer writes ≈ 1/s per match"], 60, 88, H)),
      [
        R("Part 1: see the live score, ball-by-ball commentary, the match list and schedule, alerts for key events such as a wicket, and the scorecard history. V1 = live score + match list.", [appear("n1", "n2")]),
        R("Part 2: every update reaches viewers within 2 seconds; 10 million concurrent viewers in a final; 99.99% availability during matches.", [appear("n3", "n4", "n5")]),
        R("And state the shape: scorer writes are tiny, about one a second per match. ++The system is extremely read-heavy and fan-out-heavy.++", [appear("n6")]),
      ], { source: `${G} 11.2.3 parts 1–2` }),
    S("c08-build4", "build", "Part 3: C or A",
      tb("lsca", { hidden: allCells("lsca") }),
      [
        R("Part 3. The score viewers see: availability. A score one second old is fine; ==an error screen during a final is not==.", [appear(rowCells("lsca", "Score viewers see"))]),
        R("The official record: consistency. There is one writer, the scorer, and the record is stored in SQL, so it must never be wrong or lost.", [appear(rowCells("lsca", "Official record"))]),
        R("Notifications: eventual. A wicket alert a few seconds late harms nobody, ++so it can travel through a queue at its own pace++.", [appear(rowCells("lsca", "Notifications"))]),
      ], { source: `${G} 11.2.3 part 3` }),
    S("c08-build5", "build", "Part 4: the stores",
      tb("lsdb", { hidden: allCells("lsdb") }),
      [
        R("Part 4. Official match events: SQL, the source of truth, because the record must be exact and complete.", [appear(rowCells("lsdb", "Match events"))]),
        R("Latest score per match: Redis, served to anyone who opens the page or reconnects, because it is one tiny value read constantly.", [appear(rowCells("lsdb", "Latest score"))]),
        R("Distributing updates: a pub/sub topic, ++because one message must reach many listeners++. Static assets: the CDN.", [appear(rowCells("lsdb", "Distributing updates", "Static assets"))]),
      ], { source: `${G} 11.2.3 part 4` }),
    S("c08-build6", "build", "Why 'ask every second' fails",
      st(code("m1", "10,000,000 viewers × 1 request/s", 500, 110), code("m2", "= 10,000,000 requests/s", 500, 220, { tone: "trap", hidden: true }),
        code("m3", "a new ball only every few seconds", 500, 340, H), code("m4", "→ most answers: \"no change\"", 500, 450, { tone: "trap", hidden: true })),
      [
        R("Why not let each app ask 'any new score?' every second? Count it: 10 million viewers × 1 request a second = ==10 million requests a second==.", [appear("m2")]),
        R("But a ball comes only every few seconds. So most of those answers say 'no change'. ++Huge load, almost no news.++", [appear("m3", "m4")]),
        R("Asking more often makes the load worse. Asking less often breaks the 2-second promise. Asking is the wrong idea.", []),
      ], { source: `${G} 11.2.3 part 5` }),
    S("c08-build7", "build", "Publish once, push to everyone",
      st(chip("ball", "ball: FOUR", 500, 60), box("tp", "Pub/sub topic", 500, 170),
        box("s1", "push server 1", 180, 320, H), box("s2", "push server 2", 500, 320, H), box("s3", "push server 100", 820, 320, H),
        label("c1", "~100k viewers", 180, 380, H), label("c2", "~100k viewers", 500, 380, H), label("c3", "~100k viewers", 820, 380, H),
        code("sum", "10M ÷ 100k = 100 push servers", 500, 470, H), label("lc", "least connections · reconnect → Redis", 500, 540, { tone: "reason", hidden: true })),
      [
        R("Turn it around. The score service publishes the ball once, to the topic.", [arrow("ball", "tp")]),
        R("Every push server listens to the topic, so each gets that one message and ==forwards it down the connections it already holds open==.", [appear("s1", "s2", "s3"), arrow("tp", "s1"), arrow("tp", "s2"), arrow("tp", "s3")]),
        R("Say one server holds 100,000 connections (our example): 10 million viewers need about 100 push servers. Add more as viewers grow.", [appear("c1", "c2", "c3", "sum")]),
        R("Connections stay open for hours, so the load balancer uses least connections, not round robin. ++If a viewer drops and reconnects, the app reads the latest score from Redis.++", [appear("lc")]),
      ], { source: `${G} 11.2.3 part 5 (100k per server is our example)` }),
    S("c08-name", "name", "Name it: long-lived connection, SSE, WebSocket",
      st(code("n1", "long-lived: open for the whole match", 500, 150, H), code("n2", "SSE: server → browser, one way", 500, 270, H),
        code("n3", "WebSocket: both ways, any time", 500, 390, H)),
      [
        R("A connection that stays open for the whole match is a **long-lived connection**. Each one sits on a push server for hours.", [appear("n1")]),
        R("**Server-sent events** (SSE) keep one open connection on which the server sends updates one way, and the browser reconnects by itself. A **WebSocket** is two-way: either side can send at any time.", [appear("n2", "n3")]),
        R("Scores flow one way, so SSE is enough. A chat, where both sides talk, needs WebSocket.", [], YR("ek baar publish, push servers sabko bhejte hain; poll mat karo.")),
      ], { source: `${G} 11.2.3; HLD 9 (polling, SSE, WebSocket)` }),
    S("c08-watch", "watchout", "Watch out: round robin and polling",
      st(code("w1", "round robin for push servers", 500, 140, { tone: "trap", hidden: true }), code("w2", "\"poll faster for freshness\"", 500, 280, { tone: "trap", hidden: true }),
        code("ok", "least connections · server push", 500, 430, H)),
      [
        R("!!Round robin!! counts new connections, not open ones. Servers that got their viewers early stay full for hours, while it keeps sending them more.", [appear("w1")]),
        R("!!'Poll faster'!! multiplies the empty answers. Freshness comes from push, not from asking more.", [appear("w2")]),
        R("++Long-lived connections → least connections. Live data → server push.++", [appear("ok")]),
      ], { source: `${G} 11.2.3; HLD 3 (least connections)` }),
    S("c08-check", "check", "Check: the two-way channel",
      st(code("c", "client ⇄ server", 500, 220), label("l", "either side can send at any time", 500, 320)),
      [R("This is a real placement-contest question. Compare one-way and two-way channels.")],
      { source: "Placement Q4", check: {
        prompt: "Which technique gives a persistent, two-way channel between client and server?",
        options: ["Short polling", "Long polling", "WebSocket", "Server-sent events"],
        answer: 2,
        why: "A WebSocket upgrades one HTTP connection into a full-duplex channel: it stays open, and either side can send a message at any time. Server-sent events stay open too, but only the server sends. For live scores SSE is enough; for chat you need WebSocket.",
        wrong: { 0: "Short polling opens a new request each time and gets an answer at once; nothing stays open.", 1: "Long polling holds one request open until there is news, then it closes and the client asks again.", 3: "SSE is persistent but one-way: only the server sends updates." },
      } }),
    S("c08-exam", "exam", "Exam line: live scores part 5",
      st(code("x1", "poll: 10M × 1/s = 10M req/s, mostly empty", 500, 150), code("x2", "publish once → topic → push servers", 500, 270),
        code("x3", "SSE / WebSocket · least connections · Redis", 500, 390)),
      [
        R("[[Live scores part 5: polling every second from 10M clients is 10M req/s of mostly empty answers; publish each ball once to a pub/sub topic, push servers forward it over SSE or WebSocket, scaled out and balanced by least connections; reconnects read Redis.]]"),
        R("Trade-off: thousands of open connections per server must be kept alive and re-balanced when a server dies."),
      ], { source: `${G} 11.2.3` }),
  ]);

// ===== c09 · News app =====
C("c09", "News app serving a global audience",
  "News: far readers are slow and corrections stay stale → CDN edges + GeoDNS, TTL by type (old articles hours, headlines 1–5 min), purge or versioned URLs on correction; the CDN absorbs a 20× spike.",
  [
    S("c09-why", "why", "The question: readers everywhere, servers in Mumbai",
      st(lines("q", [
        "A news app serves readers in India, the US, Europe and Australia. Editors",
        "publish from one office, and the origin servers are in Mumbai. Breaking news",
        "causes a 20× traffic spike within minutes, and corrections must reach every",
        "reader quickly.",
      ], 50, 42), lines("p", [
        "3. C vs A: reading articles, publishing/corrections, subscriptions",
        "4. Database: articles, rendered pages and images, headlines",
        "5. Page load under 1 s in Sydney? A correction vs cached copies?",
      ], 320, 44, H)),
      [
        R("Fifth system: a news app read around the world, with ==origin servers in Mumbai==. Underline: four regions, a 20× spike, corrections that must spread fast.", [mark("q2", "q3")]),
        R("Two enemies here: distance and old copies. A reader in Sydney is far from Mumbai. ++Once copies are cached everywhere, a correction must chase them.++", [appear(nums("p", 3))]),
        R("The guide's diagram shades the CDN edge, the server near each reader.", []),
      ], { source: `${G} 11.2.4 (question in the demo's format)` }),
    S("c09-build1", "build", "Build the diagram: the reading side",
      st(diagram("nw", [], { tones: { edge: "look" } })),
      [
        R("Reader → GeoDNS → CDN edge → Origin LB. DNS (Domain Name System) turns a site name into an address; GeoDNS picks the region nearest the reader. The Origin LB (load balancer) is used only when the edge lacks the page.", [show("rdr", "dns", "edge", "olb"), links("nw", ["rdr", "dns", "edge", "olb"])]),
        R("At the origin, the Article service renders pages and keeps hot headlines in the Redis cache. On a miss it reads the Read replicas, one per region.", [show("art", "rc", "rep"), links("nw", ["olb", "art", "rc", "rep"])]),
        R("Images and video live in Object storage.", [show("obj"), link("nw", "art", "obj")]),
      ], { source: `${G} 11.2.4 diagram` }),
    S("c09-build2", "build", "Build the diagram: the publishing side",
      st(diagram("nw", ["rdr", "dns", "edge", "olb", "art", "rc", "rep", "obj"], { tones: { edge: "look" } })),
      [
        R("Editors publish and correct in the Editor CMS (content management system). It writes to the Articles DB leader, which copies changes to the replicas.", [links("nw", ["rdr", "dns", "edge", "olb", "art", "rc", "rep", "obj"]), show("cms", "ldr"), links("nw", ["cms", "ldr", "rep"])]),
        R("Every publish also sends an event to the Event queue.", [show("evq"), link("nw", "ldr", "evq")]),
        R("The event does two jobs: it tells the CDN edges to drop the old copy, and it asks the Push service to send a breaking-news alert to readers. ++One event, two jobs.++", [show("psh"), link("nw", "evq", "edge"), link("nw", "evq", "psh"), link("nw", "psh", "rdr")]),
      ], { source: `${G} 11.2.4 diagram` }),
    S("c09-build3", "build", "Trace both paths",
      st(diagram("nw", "all", { tones: { edge: "look" } })),
      [
        R("Read path: Reader → GeoDNS → CDN edge. On a hit, ==the page comes from a server in the reader's own region== and the trip ends there.", [links("nw"), trace("rdr", "dns", "edge")]),
        R("On a miss: CDN edge → Origin LB → Article service → Redis cache, then the Read replicas if needed. The edge keeps the page for the next reader.", [trace("edge", "olb", "art", "rc", "rep")]),
        R("Write path for a correction: Editor CMS → Articles DB leader → Event queue → CDN edge, which drops the stale copy. ++The correction travels to the edges instead of waiting for them.++", [trace("cms", "ldr", "evq", "edge")]),
      ], { source: `${G} 11.2.4 "How to read it"` }),
    S("c09-build4", "build", "Parts 1–2: features and numbers",
      st(codeLines("n", ["headlines · article · region · search · alerts", "v1 = headlines + read article", "page < 1 s everywhere · edge p99 < 100 ms", "99.99% · survive a 20× spike", "correction worldwide < 1 min", "CDN hit ratio > 95%"], 60, 88, H)),
      [
        R("Part 1: read top headlines, read an article, browse by category or region, search, get breaking-news alerts. V1 = headlines + read an article.", [appear("n1", "n2")]),
        R("Part 2: page load under 1 second in every region, with edge p99 under 100 ms; 99.99% availability; survive a 20× breaking-news spike.", [appear("n3", "n4")]),
        R("A correction visible worldwide within 1 minute. CDN hit ratio above 95%, ++so the origin sees under 5% of reads++.", [appear("n5", "n6")]),
      ], { source: `${G} 11.2.4 parts 1–2` }),
    S("c09-build5", "build", "Part 3: C or A",
      tb("nwca", { hidden: allCells("nwca") }),
      [
        R("Part 3. Reading articles and headlines: availability. Seconds or minutes stale is fine; a blank page during breaking news is not.", [appear(rowCells("nwca", "Reading articles"))]),
        R("Publishing and corrections: consistency at the origin. There is one true version of each article, in the leader, and then it spreads fast.", [appear(rowCells("nwca", "Publishing, corrections"))]),
        R("User accounts and subscriptions: consistency. ==Paid access must be right==: no reader charged and locked out, none reading free.", [appear(rowCells("nwca", "Subscriptions"))]),
      ], { source: `${G} 11.2.4 part 3` }),
    S("c09-build6", "build", "Part 4: the stores",
      tb("nwdb", { hidden: allCells("nwdb") }),
      [
        R("Part 4. Articles: a document store or SQL at the origin, with read replicas in each region, because articles are read far more than written.", [appear(rowCells("nwdb", "Articles"))]),
        R("Rendered articles and images: the CDN, because the same page goes to millions of readers.", [appear(rowCells("nwdb", "Rendered pages, images"))]),
        R("Hot headlines: Redis, because they are read every second. Media files: object storage, ++because they are big, and must be durable and cheap++.", [appear(rowCells("nwdb", "Hot headlines", "Media files"))]),
      ], { source: `${G} 11.2.4 part 4` }),
    S("c09-build7", "build", "Distance: the Sydney reader",
      st(chip("mum", "Mumbai origin", 200, 140), chip("syd", "Sydney reader", 760, 470), chip("edge", "Sydney CDN edge", 760, 250, H),
        label("far", "long trip for every page, image, script", 250, 420, { tone: "trap" }),
        label("near", "short trip", 900, 360, { tone: "reason", hidden: true }),
        code("ttl", "TTL: old articles hours · headlines 1–5 min", 500, 560, H)),
      [
        R("A Sydney reader who asks Mumbai for every page pays a long round trip each time, for every image and script too. The page takes seconds.", [arrow("syd", "mum")]),
        R("With a CDN edge in Sydney, ==the trip is short==. The edge already has the page, because thousands of nearby readers asked before.", [appear("edge", "near"), arrow("syd", "edge"), dim("far")]),
        R("TTL by type: old articles can stay at the edge for hours, headlines for 1 to 5 minutes. A breaking-news spike lands on the edges, ++and the origin is shielded by its cache and autoscaling++.", [appear("ttl")]),
      ], { source: `${G} 11.2.4 part 5` }),
    S("c09-build8", "build", "Correction: chase the stale copies",
      st(chip("org", "origin: article v2 (corrected)", 500, 70),
        chip("e1", "Sydney edge: v1", 180, 250, { tone: "trap" }), chip("e2", "London edge: v1", 500, 250, { tone: "trap" }), chip("e3", "Delhi edge: v1", 820, 250, { tone: "trap" }),
        code("purge", "publish event → purge v1 at every edge", 500, 390, H), code("ver", "or link a new address: story-123-v2", 500, 480, H)),
      [
        R("An editor corrects a wrong number. The origin now has version 2, but the edges in Sydney, London and Delhi still hold version 1 until their TTL ends.", [mark("org")]),
        R("Fix 1: the publish event triggers a CDN purge. ==The edges drop the old copy== and fetch version 2 on the next request.", [appear("purge"), set("e1", "Sydney edge: v2"), set("e2", "London edge: v2"), set("e3", "Delhi edge: v2"), tone("reason", "e1", "e2", "e3")]),
        R("Fix 2: put the version in the address. The page links to story-123-v2, so no edge holds a stale copy of it. ++Trade-off: right after a purge, the origin gets a burst of misses.++", [appear("ver")]),
      ], { source: `${G} 11.2.4 part 5` }),
    S("c09-name", "name", "Name it: GeoDNS, purge, versioned URL",
      st(code("n1", "GeoDNS: nearest region's address", 500, 160, H), code("n2", "purge: drop the edge copy now", 500, 290, H),
        code("n3", "versioned URL: new name per version", 500, 420, H)),
      [
        R("**GeoDNS** answers a name lookup with the address of the region nearest the reader.", [appear("n1")]),
        R("A **purge**, also called CDN invalidation, tells the edges to drop a cached copy before its TTL ends.", [appear("n2")]),
        R("A **versioned URL** puts the version in the address, so a changed file gets a new name and old cached copies are simply never used again.", [appear("n3")], YR("door ka reader → CDN edge; correction → purge ya naya URL.")),
      ], { source: `${G} 11.2.4; HLD 5 (CDN)` }),
    S("c09-watch", "watchout", "Watch out: fixing the wrong enemy",
      st(code("w1", "\"increase origin capacity\"", 500, 130, { tone: "trap", hidden: true }), code("w2", "\"move the database nearer\"", 500, 270, { tone: "trap", hidden: true }),
        code("ok", "stale → purge · far → edge", 500, 430, H)),
      [
        R("!!'Increase origin capacity'!! does not fix stale pages. The edges do not ask the origin again until their TTL ends, however big it is.", [appear("w1")]),
        R("!!'Move the database nearer'!! does not help a far reader either. The slow part is the trip to fetch the page, which only a nearby edge removes.", [appear("w2")]),
        R("++Staleness needs a purge or a versioned URL. Distance needs a CDN edge.++", [appear("ok")]),
      ], { source: "Demo Q16 options; caching/CDN revision Q1" }),
    S("c09-check", "check", "Check: the replaced video",
      st(code("o", "origin: new video", 500, 180), code("e", "edges: old video, still served", 500, 300, { tone: "trap" })),
      [R("This is the real demo MCQ. Ask which box holds the old copy.")],
      { source: "Demo Q16", check: {
        prompt: "A video streaming platform serves users across multiple countries. It stores popular video segments on CDN edge servers. After a video is replaced with a newer version, some users continue receiving the old version even though the origin server has the updated file. Which action would most directly solve this issue?",
        options: ["Increase the origin server capacity", "Invalidate the cached CDN content", "Add more application servers", "Enable database replication"],
        answer: 1,
        why: "The old version lives on the CDN edges, which keep serving it until its TTL ends. Invalidating (purging) the cached CDN content removes it, so the next request fetches the new file from the origin. Versioned URLs avoid the problem in the first place.",
        wrong: { 0: "The origin already has the new file. The edges are not asking it, so its capacity does not matter.", 2: "Application servers are not serving these video segments; the CDN edges are.", 3: "Replication copies database rows between database servers. It does not touch files cached at CDN edges." },
      } }),
    S("c09-exam", "exam", "Exam line: news part 5",
      st(code("x1", "CDN edges + GeoDNS for far readers", 500, 150), code("x2", "TTL by type · spike absorbed by CDN", 500, 270),
        code("x3", "correction → purge or versioned URL", 500, 390)),
      [
        R("[[News part 5: serve from CDN edges near readers (GeoDNS picks the region), with TTL by type; a correction triggers a CDN purge or uses a versioned URL; the 20× spike lands on the CDN, and cache + autoscaling protect the origin.]]"),
        R("Trade-off: a purge sends a burst of misses to the origin, and short TTLs on headlines mean more origin traffic."),
      ], { source: `${G} 11.2.4` }),
  ]);

// ===== c10 · Movie tickets =====
C("c10", "Movie ticket booking: one seat, sold once",
  "Movie tickets: two users on seat 14C → an atomic hold (Redis SET NX EX 600, or SELECT … FOR UPDATE, or a version check) + a unique constraint on (show_id, seat_id); a failed payment releases the hold; refund as compensation; idempotency key.",
  [
    S("c10-why", "why", "The question: everyone wants the same seats",
      st(lines("q", [
        "Design ticket booking for a cinema chain. Users browse movies and show times,",
        "see a seat map, select seats, pay, and get a ticket. When a big movie opens,",
        "5,000 bookings per second arrive and many users try to grab the same seats.",
      ], 60, 42), lines("p", [
        "3. C vs A: movie list, seat map display, seat hold / booking / payment",
        "4. Database: shows, seats, bookings, payments, seat holds, catalog",
        "5. Two users click seat 14C at once. What if payment fails after the hold?",
      ], 300, 44, H)),
      [
        R("Last syllabus system: movie tickets. Underline ==5,000 bookings a second== and 'many users try to grab the same seats'.", [mark("q3")]),
        R("Most of it, the movie list and the posters, can be cached. One thing cannot: a seat is sold once.", [appear(nums("p", 3))]),
        R("++Two users clicking 14C in the same moment is the whole question.++ The guide shades the seat-hold store and the bookings database.", []),
      ], { source: `${G} 11.2.5 (question in the demo's format)` }),
    S("c10-build1", "build", "Build the diagram",
      st(diagram("mv", [], { tones: { sh: "look", bdb: "look" } })),
      [
        R("Client → API gateway → Booking service, which runs hold → pay → confirm. It holds a seat in Redis with SET … NX EX 600: set only if the key does not exist (NX), expire in 600 seconds (EX).", [show("cl", "gw", "bk", "sh"), links("mv", ["cl", "gw", "bk", "sh"])]),
        R("It calls the Payment service with an idempotency key, then confirms in the Bookings DB (SQL), where each (show, seat) pair may appear only once.", [show("pay", "bdb"), links("mv", ["bk", "pay", "bdb"])]),
        R("A paid booking goes on the Queue; Notification sends the ticket.", [show("q", "nt"), links("mv", ["pay", "q", "nt"])]),
        R("Browsing is cached: posters from the CDN, show lists and seat maps from the Show service's Cache.", [show("cdn", "shw", "ca"), links("mv", ["cl", "cdn", "gw", "shw", "ca"])]),
      ], { source: `${G} 11.2.5 diagram` }),
    S("c10-build2", "build", "Trace both paths",
      st(diagram("mv", "all", { tones: { sh: "look", bdb: "look" } })),
      [
        R("Read path: Client → CDN for posters, and Client → API gateway → Show service → Cache for show times and the seat map. ==Nothing here touches a seat.==", [links("mv"), trace("cl", "cdn"), trace("cl", "gw", "shw", "ca")]),
        R("Write path: Client → API gateway → Booking service → Seat holds. The seat is held first.", [trace("cl", "gw", "bk", "sh")]),
        R("Then Booking service → Payment service → Queue → Notification, and the booking is confirmed in the Bookings DB. ++Hold, pay, confirm, in that order.++", [trace("bk", "pay", "q", "nt"), trace("bk", "bdb")]),
      ], { source: `${G} 11.2.5 "How to read it"` }),
    S("c10-build3", "build", "Parts 1–2: features and numbers",
      st(codeLines("n", ["browse · seat map · hold · pay + confirm · ticket", "v1 = seat map + book (hold → pay → confirm)", "zero double-booking · no double charge", "seat hold lasts 10 min", "confirmed p99 < 2 s after payment", "5,000 bookings/s · 99.95%"], 60, 88, H)),
      [
        R("Part 1: browse movies and shows, view the seat map, select and hold seats, pay and confirm, get or cancel a ticket. V1 = seat map + booking (hold → pay → confirm).", [appear("n1", "n2")]),
        R("Part 2: zero double-booking and no double charge; ==a seat hold lasts 10 minutes==; booking confirmed with p99 under 2 seconds after payment.", [appear("n3", "n4", "n5")]),
        R("Handle a big-release rush of 5,000 bookings a second, with 99.95% availability.", [appear("n6")]),
      ], { source: `${G} 11.2.5 parts 1–2` }),
    S("c10-build4", "build", "Part 3: C or A",
      tb("mvca", { hidden: allCells("mvca") }),
      [
        R("Part 3. Movie list and show times: availability. They come from the cache and rarely change.", [appear(rowCells("mvca", "Movie list, show times"))]),
        R("Seat map display: availability. It may be a few seconds old, ==because the seat is checked again when you select it==.", [appear(rowCells("mvca", "Seat map display"))]),
        R("Seat hold, booking and payment: consistency. ++Refuse rather than sell a seat twice.++ A user told 'try again' is annoyed; two users with one seat is a fight in the hall.", [appear(rowCells("mvca", "Seat hold, booking, payment"))]),
      ], { source: `${G} 11.2.5 part 3` }),
    S("c10-build5", "build", "Part 4: the stores",
      tb("mvdb", { hidden: allCells("mvdb") }),
      [
        R("Part 4. Shows, seats and bookings: SQL, for transactions and a unique rule on (show_id, seat_id). Payments: SQL too, so money and booking change together.", [appear(rowCells("mvdb", "Shows, seats, bookings", "Payments"))]),
        R("Seat holds: Redis with a TTL, so an unpaid hold disappears by itself after 10 minutes.", [appear(rowCells("mvdb", "Seat holds"))]),
        R("Movie catalog: cache + CDN, ++because every user reads the same posters and lists++.", [appear(rowCells("mvdb", "Movie catalog"))]),
      ], { source: `${G} 11.2.5 part 4` }),
    S("c10-build6", "build", "Two users, seat 14C",
      st(chip("pr", "Priya", 200, 80), chip("ra", "Rahul", 800, 80), chip("seat", "14C", 500, 200),
        code("cmd", "SET seat:14C <name> NX EX 600", 500, 310, H),
        code("ok", "OK → Priya holds 14C", 250, 420, { tone: "reason", hidden: true }), code("nil", "nil → seat taken", 760, 420, { tone: "trap", hidden: true }),
        label("uc", "on payment: INSERT (show, 14C) · unique", 500, 520, { hidden: true })),
      [
        R("Priya and Rahul click seat 14C in the same millisecond. Both requests reach the Booking service.", [arrow("pr", "seat"), arrow("ra", "seat")]),
        R("Each sends one command: SET seat:14C with its name, NX, EX 600. Redis runs commands one at a time; NX means 'only if nobody holds it'.", [appear("cmd")]),
        R("Priya's arrives first: OK, she holds 14C for 600 seconds. ==Rahul's gets nil==: the key exists, so he sees 'seat taken'.", [appear("ok", "nil"), tone("reason", "seat")]),
        R("When Priya pays, the Bookings DB inserts (show, 14C). ++The unique rule is the last defence++: a second insert for that seat fails.", [appear("uc")]),
      ], { source: `${G} 11.2.5 part 5` }),
    S("c10-build7", "build", "Three ways to make the hold atomic",
      tb("locks", { hidden: allCells("locks") }),
      [
        R("Inside SQL there are two classic ways. One: lock the row while you check it, SELECT … FOR UPDATE. The second user waits, then finds the seat taken.", [appear(rowCells("locks", "pessimistic"))]),
        R("Two: do not lock; keep a version number. UPDATE the seat WHERE version = 7. If someone changed it first, ==0 rows are updated== and you lost the seat.", [appear(rowCells("locks", "optimistic"))]),
        R("Three: Redis's SET NX EX, which does the same job in memory and ++comes with a built-in expiry++.", [appear(rowCells("locks", "Redis hold"))]),
      ], { source: `${G} 11.2.5 part 5` }),
    S("c10-build8", "build", "When payment fails",
      st(codeLines("f", ["no payment → hold expires (10 min) → seat free", "charged, booking failed → refund", "timeout → 'pending' → webhook confirms", "retry + same idempotency key → one charge", "ticket sent later through the queue"], 90, 95, H)),
      [
        R("Now the second half of part 5: payment fails after the hold. Nothing special is needed. The hold's TTL ends after 10 minutes, and the seat returns to sale.", [appear("f1")]),
        R("Charged, but the booking failed? Refund the money: an undo step that reverses what already happened.", [appear("f2")]),
        R("Payment timed out? Mark the booking 'pending' and confirm it when the provider's webhook, a call back to our server, arrives. ++Retries carry the same idempotency key, so the card is charged once.++ The ticket goes out through the queue.", [appear("f3", "f4", "f5")]),
      ], { source: `${G} 11.2.5 part 5` }),
    S("c10-name", "name", "Name it: pessimistic, optimistic, unique, compensation",
      st(code("n1", "pessimistic lock: lock, then check", 500, 110, H), code("n2", "optimistic lock: check version on write", 500, 220, H),
        code("n3", "unique constraint: (show_id, seat_id) once", 500, 330, H), code("n4", "compensation: undo step (refund)", 500, 440, H)),
      [
        R("Locking the row before checking it is a **pessimistic lock**: it expects clashes. Checking a version number at write time is an **optimistic lock**: it expects clashes to be rare.", [appear("n1", "n2")]),
        R("A database rule that no two rows may share the same (show_id, seat_id) is a **unique constraint**.", [appear("n3")]),
        R("An undo step that reverses a finished action, such as a refund, is a **compensation**.", [appear("n4")], YR("seat ek hi baar bikegi: hold atomic, unique constraint last defence.")),
      ], { source: `${G} 11.2.5 part 5; HLD 10` }),
    S("c10-watch", "watchout", "Watch out: check, then book",
      st(code("a", "Priya: is 14C free? yes", 260, 130, { hidden: true }), code("b", "Rahul: is 14C free? yes", 740, 130, { hidden: true }),
        code("a2", "Priya: book 14C", 260, 250, { tone: "trap", hidden: true }), code("b2", "Rahul: book 14C", 740, 250, { tone: "trap", hidden: true }),
        code("ok", "check + book = one atomic step", 500, 420, H)),
      [
        R("The common wrong answer: !!'check if 14C is free, then book it'!!. Both users check, both see free, and both book.", [appear("a", "b", "a2", "b2")]),
        R("The check and the booking must be one atomic step: SET NX, SELECT … FOR UPDATE, or a version check. ++Keep the unique constraint underneath, in case anything slips.++", [appear("ok")]),
      ], { source: `${G} 11.2.5` }),
    S("c10-check", "check", "Check: who gets 14C?",
      st(chip("p", "Priya (first)", 260, 200), chip("r", "Rahul", 740, 200), code("c", "SET seat:14C <user> NX EX 600", 500, 340)),
      [R("Both users send the same Redis command at almost the same moment, and Priya's arrives first.")],
      { source: "new (pattern of Guide 11.2.5 part 5)", check: {
        prompt: "Priya and Rahul both send SET seat:14C <user> NX EX 600 to Redis at nearly the same moment, and Priya's command arrives first. What happens?",
        options: ["Both get OK, and Rahul's later command overwrites Priya's hold", "Priya gets OK and holds 14C for 600 seconds; Rahul gets nil and is told the seat is taken", "Both get nil because the two commands clashed", "Rahul gets OK because NX keeps the newest value"],
        answer: 1,
        why: "Redis runs commands one at a time. NX sets the key only if it does not exist yet, so Priya's command creates the hold and the key expires after 600 seconds (EX 600). Rahul's command finds the key and returns nil. The unique constraint in SQL is the backup.",
        wrong: { 0: "That is what a plain SET would do. NX refuses to overwrite an existing key.", 2: "Redis never runs two commands at once, so they cannot clash; one is simply first.", 3: "NX keeps the first value, not the newest: it means 'only if not exists'." },
      } }),
    S("c10-exam", "exam", "Exam line: movie tickets part 5",
      st(code("x1", "atomic hold: SET NX EX 600", 500, 120), code("x2", "or FOR UPDATE · or version check", 500, 230),
        code("x3", "unique (show_id, seat_id)", 500, 340), code("x4", "expiry · refund · webhook · idem. key", 500, 450)),
      [
        R("[[Movie part 5: an atomic seat hold (Redis SET NX EX 600, SELECT … FOR UPDATE, or an optimistic version check) plus a unique constraint on (show_id, seat_id); on payment failure the hold expires, a charge without booking is refunded (compensation), and an idempotency key prevents double charges.]]"),
        R("Trade-off: a held seat is unavailable to others for up to 10 minutes, even if its holder walks away."),
      ], { source: `${G} 11.2.5` }),
  ]);

// ===== c11 · Your turn: food-delivery tracking (faded worked example, new) =====
C("c11", "Your turn: food-delivery tracking",
  "A new system uses the same method: underline, one-line maths (10M ÷ 86,400 ≈ 116 orders/s; 500,000 ÷ 4 = 125,000 location writes/s), both paths, the five parts, and a hard problem with fix and cost.",
  [
    S("c11-why", "why", "A system you have not seen",
      st(lines("q", [
        "Design live order tracking for a food-delivery app. Customers order from",
        "restaurants and watch the rider on a map until the food arrives. The app has",
        "10M orders a day; at the dinner peak 500,000 riders are on the road, each",
        "phone sending its GPS location every 4 seconds.",
      ], 50, 42), lines("p", [
        "3. C vs A: placing an order and paying, the rider on the map, arrival time",
        "4. Database: orders and payments, latest location, history, menus",
        "5. The flood of location updates, and showing them live",
      ], 320, 44, H)),
      [
        R("A new system, in the demo's format (our own example): food-delivery tracking. The method is the same. ==This time you do the thinking first==; each Continue shows the answer.", [appear(nums("p", 3))]),
        R("Step 1: read it twice and underline. Numbers: 10 million orders a day, 500,000 riders at peak, a GPS (Global Positioning System) point every 4 seconds. Verbs: order, pay, watch, arrive.", [mark("q3", "q4")]),
      ], { source: "new example" }),
    S("c11-build1", "build", "Part 1 with prompts",
      st(label("pr", "prompt: verbs → five 'User can …' lines", 500, 50, { tone: "look" }),
        codeLines("f", ["browse restaurants and menus", "place an order and pay", "track the rider live on a map", "see the arrival time", "rate the order"], 130, 66, H),
        chip("v1", "v1 = order + track", 500, 490, { tone: "look", hidden: true })),
      [
        R("Prompt: which verbs did you underline? Order, pay, watch the rider, get the food. Write your five 'User can' lines on paper before you continue."),
        R("Answer: browse restaurants and menus, place an order and pay, track the rider live on a map, see the arrival time, rate the order.", [appear(nums("f", 5))]),
        R("V1: place an order + track it. ++Ordering is the business; tracking is what this question is about.++", [appear("v1")]),
      ], { source: "new example" }),
    S("c11-build2", "build", "Part 2: the maths, with prompts",
      st(code("m1", "10M ÷ 86,400 ≈ ?", 500, 110), code("m2", "peak × 3 ≈ ?", 500, 220, H), code("m3", "500,000 riders ÷ 4 s = ?", 500, 350, H),
        label("big", "the location stream is the giant", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Prompt: turn the daily orders into a per-second number, then the peak with a factor of 3.", [mark("m1")]),
        R("Answer: 10 million ÷ 86,400 ≈ 116 orders a second; at a peak factor of 3, about 350.", [set("m1", "10M ÷ 86,400 ≈ 116 orders/s"), appear("m2"), set("m2", "peak × 3 ≈ 350 orders/s")]),
        R("Prompt: how many location points arrive each second at dinner?", [appear("m3")]),
        R("Answer: 500,000 riders ÷ 4 seconds = ==125,000 writes a second==. ++Orders are small; the location stream is the giant.++", [set("m3", "500,000 ÷ 4 s = 125,000 writes/s"), appear("big")]),
      ], { source: "new example" }),
    S("c11-build3", "build", "The diagram: think, then look",
      st(diagram("fd", [])),
      [
        R("The order side is an ordinary shop: Customer app → API gateway → Order service → Orders DB, a SQL database.", [show("cu", "gw", "ord", "odb"), links("fd", ["cu", "gw", "ord", "odb"])]),
        R("Prompt: where should 125,000 location points a second go, and how does the customer's map hear about them? Sketch it first."),
        R("Answer: Rider app → Location service → Redis, which keeps only the latest point per rider. Points go in batches to a History store, and Push servers send each new point to the customer watching.", [show("rider", "loc", "rd", "px", "hist"), links("fd")]),
      ], { source: "new example" }),
    S("c11-build4", "build", "Part 3, mostly blank",
      tb("fdca"),
      [
        R("Fill part 3 on paper: C or A, and a reason, for each row. Then continue."),
        R("Answers: placing an order and paying is C, because money must be exact. The rider's position on the map is A: a point 4 seconds old is fine.", [set(cell("Place order, pay", "choose"), "C"), set(cell("Place order, pay", "why"), "money must be exact"), set(cell("Rider on the map", "choose"), "A"), set(cell("Rider on the map", "why"), "4 seconds old is fine")]),
        R("The arrival time is A too: ++it is an estimate anyway++, so a slightly old one harms nobody.", [set(cell("Arrival time", "choose"), "A"), set(cell("Arrival time", "why"), "an estimate anyway")]),
      ], { source: "new example" }),
    S("c11-build5", "build", "Part 4, blank",
      tb("fddb"),
      [
        R("Now part 4, on your own: a store and a reason for each kind of data."),
        R("Orders and payments: SQL, for transactions. Latest location: Redis, overwritten every 4 seconds, so it never grows.", [set(cell("Orders, payments", "store"), "SQL"), set(cell("Orders, payments", "why"), "transactions"), set(cell("Latest location", "store"), "Redis"), set(cell("Latest location", "why"), "overwrite, never grows")]),
        R("Location history: a wide-column store such as Cassandra, written in batches. Menus and photos: object storage + CDN.", [set(cell("Location history", "store"), "Cassandra"), set(cell("Location history", "why"), "huge stream, batched"), set(cell("Menus, photos", "store"), "object storage + CDN"), set(cell("Menus, photos", "why"), "big files, near users")]),
      ], { source: "new example" }),
    S("c11-build6", "build", "Part 5, blank",
      st(code("k1", "what breaks (number): ?", 500, 120), code("k2", "fix: ?", 500, 270), code("k3", "cost: ?", 500, 420)),
      [
        R("Part 5, blank. Write three lines on paper: what breaks with a number, the fix, its cost."),
        R("What breaks: 125,000 writes a second would swamp a SQL database if each point were a new row, and maps asking for updates would add more.", [set("k1", "125,000 rows/s swamp SQL"), tone("trap", "k1")]),
        R("Fix: overwrite the latest point in Redis, batch the history, push each point over WebSocket or SSE to the one customer watching. ++Cost: history lags a little, and open connections must be managed.++", [set("k2", "Redis latest + batch + push"), set("k3", "history lags; connections to manage"), tone("reason", "k2")]),
      ], { source: "new example" }),
    S("c11-name", "name", "Name it: ETA, batch write",
      st(code("n1", "ETA = estimated time of arrival", 500, 200, H), code("n2", "batch write: many points, one write", 500, 330, H)),
      [
        R("Two words for this answer. The arrival time on the map is the **ETA**, the estimated time of arrival. Name it in part 3.", [appear("n1")]),
        R("Saving many points together in one go, instead of one write per point, is a **batch write**. It turns 125,000 tiny writes a second into far fewer big ones.", [appear("n2")], YR("naya system? wahi 6 steps, wahi 5 parts.")),
      ], { source: "new example" }),
    S("c11-check", "check", "Check: the demo's food-delivery question",
      st(box("o", "orders", 200, 220), box("p", "payments", 500, 220, { tone: "trap" }), box("t", "tracking", 800, 220), label("l", "payments down · browsing still works", 500, 340)),
      [R("This is the real demo MCQ, on a food-delivery app split into services.")],
      { source: "Demo Q15", check: {
        prompt: "A food delivery application has separate services for order management, payments, and delivery tracking. During a festival, the payment service becomes unavailable, but users can still browse restaurants and add items to their carts. Which property of a distributed system does this architecture demonstrate?",
        options: ["Data normalization", "Fault isolation", "Strong consistency", "Centralized processing"],
        answer: 1,
        why: "Because the services are separate, a failure in one (payments) does not bring down the others: browsing and carts keep working. That is fault isolation. In a design answer, say it whenever a service such as Payment fails: the rest stays up.",
        wrong: { 0: "Normalization is about table design in a database, not about failures between services.", 2: "Strong consistency means every read sees the latest write. It says nothing about one service failing alone.", 3: "Separate services are the opposite of centralized processing." },
      } }),
    S("c11-exam", "exam", "Exam line: any new system",
      st(codeLines("x", ["1 underline numbers + verbs", "2 one-line maths", "3 trace write + read", "4 parts 1–5, in order", "5 'because' + numbers", "6 fix + its cost"], 70, 88)),
      [
        R("[[For a system you have never seen, run the same six steps and five parts; the numbers and the hard problem change, the shape does not.]]"),
        R("Find the hard problem by asking: what does the story have far too much of? Here, location points. In Instagram, followers. In the flash sale, buyers at one second."),
      ], { source: `${G} 11.0 method` }),
  ]);

// ===== c12 · Recap =====
C("c12", "Recap and the exam card",
  "Five parts with numbers and reasons; QPS maths; write and read paths; each system's hard problem and fix.",
  [
    S("c12-recap1", "recap", "Recap: the method",
      st(codeLines("r", ["FR+v1 · NFR+numbers · C/A · store · hard problem", "QPS = DAU × actions ÷ 86,400; peak × 2–3", "storage = items × size; 99.99% ≈ 52 min/yr", "trace the write path and the read path", "'because' after every choice"], 90, 95)),
      [R("Every diagram question has five numbered parts: FRs with a v1 pick, NFRs with numbers, C or A per feature, a store per data type, and the hard problem with its fix and trade-off. Turn daily numbers into per-second ones by dividing by 86,400, and multiply by 2 to 3 for the peak. Trace both paths through the given diagram and use its box names. Put a reason after every choice.")]),
    S("c12-recap2", "recap", "Recap: six systems, six hard problems",
      st(codeLines("r", ["Instagram: 100M writes → hybrid fan-out", "Bookstore: read flood, stampede → cache, lock", "Flash sale: spike → queue; atomic −1; idem. key", "Live scores: polling → publish once, push", "News: distance, stale → edge, purge", "Movie: 14C race → atomic hold + unique"], 70, 90)),
      [R("Instagram: a celebrity post means 100M feed writes, so push for most and pull for celebrities. Bookstore: shield reads with the CDN, Redis and replicas, and stop stampedes with a lock and jitter. Flash sale: a queue for the spike, an atomic decrement for stock, an idempotency key for payment. Live scores: publish once, push servers fan out. News: CDN edges and purges. Movie tickets: an atomic hold and a unique constraint.")]),
    S("c12-recap3", "recap", "Recap: where to practise next",
      st(code("l1", "Practice Bank PDF: A.22 · A.27 · A.28 · A.29", 500, 150), code("l2", "A.32 · A.34 · A.35 + Part B answers", 500, 260),
        code("l3", "Syllabus & Exam Guide: HLD 11, all six systems", 500, 370)),
      [R("This block has no MCQ pattern of its own, but its systems use the Practice Bank's A.22 (capacity maths), A.27 (stampede), A.28 (CDN), A.29 (choosing a database), A.32 (CP or AP), A.34 (fault isolation) and A.35 (real-time updates). The Practice Bank, Coding Guide and Syllabus & Exam Guide PDFs (Portable Document Format files) are linked on the finish screen. The Syllabus & Exam Guide holds all six answers written out in full.")]),
    S("c12-exam", "exam", "Exam card: the numbers to know",
      st(code("a", "500M DAU → ~60k reads/s · ~150k peak", 500, 90), code("b", "100M/day ≈ 1,200 writes/s · 200 TB/day", 500, 190, H),
        code("c", "99.99% ≈ 52 min/yr · p99 < 200 ms · 5 s", 500, 290, H), code("d", "20k/s × 95% · 50× · 10M × 1/s", 500, 400, H),
        code("e", "hold 10 min = EX 600 · unique(show, seat)", 500, 500, H)),
      [
        R("[[Instagram's numbers: 500M DAU at 10 feed views a day ≈ 60k reads a second, about 150k at peak; 1,200 writes a second; 200 TB a day.]]"),
        R("[[NFR targets: 99.99% ≈ 52 minutes a year, feed p99 < 200 ms, new posts within 5 s, 11 nines for media.]]", [appear("b", "c")]),
        R("[[The other systems: 20,000 views/s with 95% reads, a 50× spike to 100k req/s, 10M polls a second, a 10-minute hold (EX 600).]] Rebuild one system's full answer from a blank page tonight.", [appear("d", "e")]),
      ], { source: `${G}; Practice Bank` }),
  ]);

// ---------- glossary ----------
const glossary = {
  // abbreviations and earlier-block terms (reminded in plain words at first use)
  "HLD": "High-level design: the big boxes of a system (services, stores, queues) and how requests flow between them.",
  "CAP theorem": "Consistency, availability, partition tolerance: when the network splits, a distributed store must choose to refuse (C) or answer with maybe-stale data (A).",
  "CAP": "Consistency, availability, partition tolerance (see CAP theorem).",
  "SSE": "Server-sent events: one open connection on which the server pushes updates one way.",
  "SQL": "Structured Query Language; a SQL database (PostgreSQL, MySQL) keeps related tables with transactions and unique rules.",
  "CDN": "Content delivery network: servers near users that keep copies of files and pages.",
  "URL": "A web address, such as the address of a photo file.",
  "API": "Application programming interface: the requests a client may send to a server.",
  "API gateway": "The single front door of a backend: checks login, applies rate limits, routes each request to the right service.",
  "DB": "Database.",
  "ID": "Identifier: a unique number or code for one item, such as a post ID.",
  "MB": "Megabyte: about a million bytes. A photo is about 2 MB.",
  "TB": "Terabyte: a million megabytes.",
  "S3": "Amazon Simple Storage Service, the best-known object storage.",
  "TTL": "Time to live: how long a cached copy is kept before it expires.",
  "ACID": "Atomic, consistent, isolated, durable: the guarantees of a database transaction.",
  "HTTP": "HyperText Transfer Protocol: how browsers and apps talk to servers. Status 429 means Too Many Requests.",
  "SMS": "A text message to a phone.",
  "DNS": "Domain Name System: turns a site's name into a server address.",
  "LB": "Load balancer: spreads requests over many servers.",
  "CMS": "Content management system: the tool editors use to write and publish articles.",
  "GPS": "Global Positioning System: how a phone knows its location.",
  "NX": "A Redis option: set the key only if it does not exist yet.",
  "EX": "A Redis option: expire the key after this many seconds (EX 600 = 10 minutes).",
  "Pub/sub": "Publish/subscribe: a message published once to a topic reaches every subscriber.",
  "cache-aside": "Read the cache first; on a miss, read the database and put the result in the cache (block 08).",
  "Redis": "An in-memory data store, used as a cache, counter, list or lock.",
  "Kafka": "A durable message queue / log: producers add events, consumers read them at their own pace.",
  "Cassandra": "A wide-column NoSQL database that spreads huge write volumes over many machines.",
  "PostgreSQL": "A popular SQL database.",
  "wide-column store": "A NoSQL database (such as Cassandra) storing rows by a partition key, good for huge write streams read back per key.",
  "read replica": "A copy of the database that serves reads; the leader takes the writes.",
  "Little's law": "Busy workers at once = arrival rate × time per request.",
  "trade-off": "The cost you accept to gain something else, such as slower reads for cheaper writes.",
  "circuit breaker": "Stops calling a failing service for a while, so the failure does not spread.",
  "rate limiting": "Capping how many requests one user or client may send per second; extra ones get 429.",
  "fault isolation": "A failure in one service does not bring down the others.",
  "hot partition": "One shard or partition getting far more traffic than the rest.",
  "webhook": "A call from another company's server back to ours, for example 'payment succeeded'.",
  // named in this block
  "functional requirements": "What the system does: features written as 'User can …' (FR).",
  "non-functional requirements": "How well it must work: qualities with target numbers, such as 99.99% or p99 < 200 ms (NFR).",
  "version 1": "v1: the smallest set of features that makes the product useful, shipped first.",
  "DAU": "Daily active users: the number of different people who use the app in a day.",
  "QPS": "Queries per second: requests per second. QPS = DAU × actions per user per day ÷ 86,400.",
  "peak factor": "How many times the average the busiest second is: about 2 to 3 (state the one you assume).",
  "read-heavy": "A system with far more reads than writes (Instagram: 50 to 1), so caches and CDNs matter most.",
  "p99": "99th percentile latency: 99 of every 100 requests are faster than this.",
  "write path": "The route a request takes when a user creates something.",
  "read path": "The route a request takes when a user views something.",
  "durability": "Once saved, never lost. S3 promises 99.999999999% ('11 nines').",
  "eventual consistency": "Copies may disagree for a moment but agree soon, such as a post reaching all feeds within 5 seconds.",
  "object storage": "A store for big files by name (photos, videos), such as S3: cheap and durable; the database keeps the URL.",
  "fan-out on write": "The push model: copy each new post into every follower's feed list when it is written. Fast reads, costly writes.",
  "fan-out on read": "The pull model: build the feed when it is opened by collecting the latest posts then. Cheap writes, slow reads.",
  "hybrid fan-out": "Push for normal users, pull for celebrities; the feed service merges the two at read time.",
  "cache stampede": "Many requests miss the same expired key at once and all hit the database.",
  "single-flight": "Only one request rebuilds a missing cache key (holding a short lock); the others wait for it.",
  "TTL jitter": "A small random amount added to each TTL so hot keys do not expire together.",
  "atomic decrement": "Check and reduce stock in one indivisible step (UPDATE … SET qty = qty − 1 WHERE qty > 0), so the last item is sold once.",
  "virtual waiting room": "A holding page that lets users into a sale at a steady pace.",
  "idempotency key": "A unique ID sent with a request so that a repeat of it acts only once (no double charge).",
  "long-lived connection": "A connection that stays open for a long time (a whole match), such as SSE or a WebSocket.",
  "server-sent events": "SSE: one open connection on which the server sends updates one way; the browser reconnects by itself.",
  "WebSocket": "A persistent two-way connection: either side can send at any time.",
  "GeoDNS": "A DNS service that answers with the address of the region nearest the user.",
  "purge": "CDN invalidation: tell the edges to drop a cached copy before its TTL ends.",
  "versioned URL": "A file address that includes its version (story-123-v2), so a change gets a new address and stale copies are never used.",
  "pessimistic lock": "Lock the row before checking it (SELECT … FOR UPDATE); others wait.",
  "optimistic lock": "No lock; write only if the version number is unchanged (0 rows updated = you lost).",
  "unique constraint": "A database rule that no two rows may share the same values, such as (show_id, seat_id).",
  "compensation": "An undo step that reverses a finished action, such as a refund.",
  "ETA": "Estimated time of arrival.",
  "batch write": "Saving many items together in one write instead of one write per item.",
};

const links_ = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "End-to-end design problems", glossary, concepts, data: { tables }, links: links_ };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
