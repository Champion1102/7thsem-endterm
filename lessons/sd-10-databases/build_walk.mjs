// Generates walk.json for System Design block 10, HLD 6 · Databases (walkthrough v2,
// research/walkthrough-v2/spec.md §7, research/system-design/walk-brief.md).
// Edit this file, then run:  node lessons/sd-10-databases/build_walk.mjs
// and check with:            node lessons/sd-10-databases/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Table stages use data.tables (cells "<head>:<col>"). No lesson.js and no film: no legacyStep.
// Source of truth: sources/system-design/guide/p6_hld5_7.html (HLD 6) and pr_mcq_hld.html A.29–A.31.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label");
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
const cell = (row, col) => `${row}:${col}`;

// HLD 6.1 table, shortened to fit the stage.
T("sqlnosql", ["SQL", "NoSQL"], [
  ["data", "tables, fixed schema", "flexible records"],
  ["links", "joins across tables", "few or no joins"],
  ["promise", "transactions", "copies catch up later"],
  ["scaling", "bigger machine + copies", "add more machines"],
  ["use for", "money, orders, seats", "feeds, logs, carts"],
]);
// HLD 6.1 "Picks the worksheet expects".
T("picks", ["store", "reason"], [
  ["payments", "SQL", "transactions"],
  ["doctor profiles", "document", "fields vary"],
  ["OTP, 5-min expiry", "key-value", "TTL expiry"],
  ["heart-rate stream", "wide-column", "huge writes"],
  ["referral network", "graph", "follow links"],
], { corner: "need" });
// Composite index (status, created_at): 8 orders, kept sorted by status, then date (new example).
const COMP = [
  ["1", "cancelled", "02-Dec", "#12"],
  ["2", "cancelled", "10-Dec", "#40"],
  ["3", "paid", "01-Dec", "#5"],
  ["4", "paid", "04-Dec", "#19"],
  ["5", "paid", "09-Dec", "#33"],
  ["6", "paid", "12-Dec", "#47"],
  ["7", "shipped", "03-Dec", "#15"],
  ["8", "shipped", "08-Dec", "#30"],
];
T("comp", ["status", "created_at", "order"], COMP, { corner: "pos" });
// Sync vs async (HLD 6.3).
T("sync", ["asynchronous", "synchronous"], [
  ["says saved", "at once", "after a follower\nconfirms"],
  ["write speed", "fast", "slower"],
  ["leader crash", "recent writes\ncan be lost", "no loss"],
  ["followers", "lag behind", "up to date"],
]);
// HLD 6.4 sharding table, in two-line cells.
T("shardcmp", ["how", "good", "bad"], [
  ["range", "ids 1–1M, 1M–2M\nA–M, or dates", "range query\non one shard", "newest shard\ngets all writes"],
  ["hash", "hash(key)\nmod N", "even\nspread", "range query\nhits all shards"],
  ["directory", "lookup table\nor by city", "flexible,\nnear users", "lookup is a\nbottleneck"],
]);
// Rebalancing 4 → 5 shards with id mod N (guide: "6 of 8 ids moved"; ids are a new example).
const REMAP_IDS = [102, 103, 104, 105, 106, 107, 108, 109];
T("remap", ["mod 4", "mod 5", "moves?"], REMAP_IDS.map((id) => [String(id), String(id % 4), String(id % 5), id % 4 === id % 5 ? "stays" : "moves"]), { corner: "id" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Guide HLD 6";

// ===== c01 · SQL vs NoSQL =====
C("c01", "SQL vs NoSQL",
  "SQL: tables, fixed schema, joins, transactions → money, orders, bookings. NoSQL: flexible records over many machines → feeds, logs, sessions, carts. Always give the reason.",
  [
    S("c01-why", "why", "Two very different kinds of data",
      st(box("app", "App", 130, 300), box("db", "Database (DB)", 430, 300),
        code("ord", "order #81: ₹499, paid", 760, 160, H),
        code("like", "like #9,000,123", 760, 300, H),
        code("prod", "shoe: {size, colour}", 760, 440, H)),
      [
        R("Every app stores its data in a database (DB): a program that saves data on disk and finds it again. The app sends it requests such as 'give me order 81'.", [arrow("app", "db")]),
        R("Some data is neat and must be exact: orders, payments, seat bookings. ==A single lost rupee is a real bug==.", [appear("ord"), mark("ord")]),
        R("Other data is huge and messy: millions of likes a minute, products whose fields differ. ++One kind of database cannot be best at both++, so picking the store is your first design choice.", [appear("like", "prod")]),
      ], { source: `${G} 6.1` }),
    S("c01-build1", "build", "Neat data: tables with fixed columns",
      st(code("uh", "users (id, name, city)", 500, 80), code("ur", "7 · Asha · Pune", 500, 145),
        label("lnk", "user_id 7 points to user 7", 800, 205, { tone: "reason", hidden: true }),
        code("oh", "orders (id, user_id, amount)", 500, 265, H), code("or", "81 · 7 · ₹499", 500, 330, H),
        code("tx", "transfer: −₹500 from A, +₹500 to B", 500, 440, H),
        label("txl", "both happen, or neither", 500, 505, { tone: "reason", hidden: true })),
      [
        R("The neat kind keeps data in tables. Every row of `users` has the same three columns: id, name and city. The columns are fixed before any data goes in."),
        R("A second table, `orders`, stores user_id 7 instead of copying Asha's name. One request can ==combine the two tables on that id==: 'every order with its buyer's city'.", [appear("oh", "or", "lnk"), mark("or", "ur")]),
        R("Money needs one more promise. A transfer takes ₹500 from A and adds ₹500 to B. ++Both steps happen, or neither does++, even if the power fails halfway.", [appear("tx", "txl")]),
      ], { source: `${G} 6.1` }),
    S("c01-build2", "build", "Messy data: flexible records on many machines",
      st(code("p1", "{ name: \"shoe\", size: 9 }", 500, 80), code("p2", "{ name: \"phone\", memory: 8, camera: 50 }", 500, 150),
        label("pl", "two products, different fields", 500, 210),
        box("m1", "machine 1", 140, 320, H), box("m2", "machine 2", 380, 320, H), box("m3", "machine 3", 620, 320, H), box("m4", "machine 4", 860, 320, H),
        label("lk", "a million likes a minute, split four ways", 500, 410, H),
        label("sc", "busier? add machine 5", 500, 480, { tone: "reason", hidden: true })),
      [
        R("The messy kind has no fixed columns. A shoe has a size; a phone has memory and a camera. Each record carries its own fields, so ==a new field needs no change to any table==.", [mark("p2")]),
        R("These stores are built to spread data over many ordinary machines. A million likes a minute are split between them, so no single machine takes them all.", [appear("m1", "m2", "m3", "m4", "lk")]),
        R("Need more room? ++Add another machine++. The price: many such stores relax the strict all-or-nothing promise, and combining records from different places is hard.", [appear("sc")]),
      ], { source: `${G} 6.1` }),
    S("c01-name1", "name", "Name it: relational database, SQL, schema, join, transaction",
      st(code("n1", "relational database = tables", 500, 80, H), code("n2", "SQL = the language you ask in", 500, 160, H),
        code("n3", "schema = the fixed columns", 500, 260, H), code("n4", "join = combine tables on an id", 500, 340, H),
        code("n5", "transaction = all or nothing", 500, 440, H), label("n6", "PostgreSQL · MySQL", 500, 520, H)),
      [
        R("A database made of tables is a **relational database**. You ask it questions in **SQL** (Structured Query Language), for example `SELECT * FROM orders WHERE id = 81`. PostgreSQL and MySQL are common ones.", [appear("n1", "n2", "n6")]),
        R("The fixed set of columns, decided in advance, is the **schema**. Combining two tables on a shared id is a **join**.", [appear("n3", "n4")]),
        R("A group of steps that all happen or none happen is a **transaction**. SQL databases give strong transactions, called ACID (Atomicity, Consistency, Isolation, Durability; block 11 explains each).", [appear("n5")], YR("paisa, order, booking → SQL, kyunki transaction chahiye.")),
      ], { source: `${G} 6.1` }),
    S("c01-name2", "name", "Name it: NoSQL, and the comparison",
      tb("sqlnosql"),
      [
        R("The flexible kind is called **NoSQL** ('Not only SQL'). It is a family of stores, not one product. You meet its four types in the next concept.", [mark("col:NoSQL")]),
        R("Read the table row by row. SQL: tables, joins, transactions; it grows mainly with a bigger machine plus read-only copies. NoSQL: flexible records over many machines; copies may catch up a moment later.", [trace("data", "links", "promise", "scaling")]),
        R("The choosing rule: money, orders or bookings ++need transactions, so SQL++. Huge, simple, fast-growing traffic with a loose shape → NoSQL.", [mark(cell("use for", "SQL"), cell("use for", "NoSQL"))]),
      ], { source: `${G} 6.1 table` }),
    S("c01-watch", "watchout", "Watch out: size alone never decides",
      st(code("q", "orders table: 50 million rows", 500, 130),
        chip("bad", "NoSQL, it's big", 290, 280, { tone: "trap", hidden: true }),
        chip("good", "SQL: needs transactions", 710, 280, { tone: "reason", hidden: true }),
        label("rule", "first ask: transactions and joins? then ask: scale?", 500, 420, H)),
      [
        R("A common slip: 'the orders table has 50 million rows, so pick NoSQL.' !!Size alone does not decide!!.", [appear("bad")]),
        R("Orders still need all-or-nothing payment steps, so they stay in SQL. SQL databases handle tens of millions of rows with the tools you learn next: sorted lookups, copies and splitting. Ask first whether the data needs transactions and joins. Only then ask about scale.", [appear("good", "rule")]),
      ], { source: `${G} 6.1 ("Use for" row)` }),
    S("c01-exam", "exam", "Exam line: SQL vs NoSQL",
      st(code("e1", "SQL: schema, joins, transactions", 500, 150), code("e2", "→ money, orders, bookings, users", 500, 230),
        code("e3", "NoSQL: flexible, many machines", 500, 350, H), code("e4", "→ feeds, logs, sessions, carts", 500, 430, H)),
      [
        R("[[Written answer: SQL = tables, fixed schema, joins and transactions, scaled mainly by a bigger machine plus read copies; use it for money, orders, bookings and users.]]"),
        R("[[NoSQL = flexible schema, built to add machines; use it for feeds, logs, sessions and carts.]] Every database choice in the diagram question needs its reason.", [appear("e3", "e4")]),
      ], { source: "pr_written.html, 'SQL vs NoSQL — when each?'" }),
  ]);

// ===== c02 · NoSQL families =====
C("c02", "The four NoSQL families and picking a store",
  "Match the need to the store and say why: varying fields → document; lookup by key with expiry → key-value; huge write stream → wide-column; friends-of-friends → graph; money → SQL.",
  [
    S("c02-why", "why", "'Use NoSQL' is not an answer yet",
      st(box("v", "vehicle?", 500, 140), box("b1", "bike", 230, 330, H), box("b2", "truck", 500, 330, H), box("b3", "train", 770, 330, H),
        label("vl", "same family, different jobs", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Saying 'use NoSQL' is like saying 'use a vehicle'. Fine, but which one?"),
        R("A bike, a truck and a train are all vehicles, yet each fits a different job. ==NoSQL stores come in four shapes==, and the exam asks you to pick the right shape for a stated need, with a reason.", [appear("b1", "b2", "b3", "vl")]),
      ], { source: `${G} 6.1` }),
    S("c02-build", "build", "Four shapes of data",
      st(box("t1", "one record = one file", 250, 80, H), code("s1", "{name, fees, timings}", 250, 160, H), label("l1", "doctor profile", 250, 220, H),
        box("t2", "one key → one value", 750, 80, H), code("s2", "otp:98xx → 4821", 750, 160, H), label("l2", "expires after 5 minutes", 750, 220, H),
        box("t3", "endless fast rows", 250, 340, H), code("s3", "watch7 · 10:01 · 72", 250, 420, H), label("l3", "2 lakh watches, every second", 250, 480, H),
        box("t4", "people and links", 750, 340, H), code("s4", "Asha → Ravi → Rahul", 750, 420, H), label("l4", "who follows whom", 750, 480, H)),
      [
        R("Shape 1: each record is one self-contained file of fields, like a doctor's profile. Two doctors may list different fields.", [appear("t1", "s1", "l1")]),
        R("Shape 2: look up by one key, like a locker number. Store a one-time password (OTP) under the phone number with a 5-minute TTL (time to live, block 08).", [appear("t2", "s2", "l2")]),
        R("Shape 3: rows that arrive endlessly, like heart-rate readings from 2 lakh smart watches. ==Built for huge write volume==.", [appear("t3", "s3", "l3")]),
        R("Shape 4: people as dots and follows as links, so 'friends of friends' is a short walk.", [appear("t4", "s4", "l4")]),
      ], { source: `${G} 6.1 (worksheet picks)` }),
    S("c02-name", "name", "Name it: document, key-value, wide-column, graph",
      st(code("d", "document store · MongoDB", 500, 110, H), code("k", "key-value store · Redis, DynamoDB", 500, 220, H),
        code("w", "wide-column store · Cassandra", 500, 330, H), code("g", "graph database · Neo4j", 500, 440, H)),
      [
        R("Shape 1 is a **document store**, such as MongoDB. Shape 2 is a **key-value store**, such as Redis or DynamoDB; Redis can expire a key by itself.", [appear("d", "k")]),
        R("Shape 3 is a **wide-column store**, such as Cassandra, made for massive write streams and time series. Shape 4 is a **graph database**, such as Neo4j: relationships are stored as links, so hopping across them is cheap.", [appear("w", "g")], YR("OTP → Redis, profile → Mongo, sensor stream → Cassandra, friends-of-friends → Neo4j.")),
      ], { source: `${G} 6.1; A.29` }),
    S("c02-check", "check", "Check: the Rahul question",
      st(code("q", "users who follow people who follow Rahul", 500, 260)),
      [R("A real portal question. Think about what the query walks along.")],
      { source: "Portal: SDSE Quiz Contest Q10", check: {
        prompt: "You need \"which users follow people who follow Rahul?\" answered fast. Best-fit store:",
        options: ["Key-value store (e.g., Redis)", "Wide-column store (e.g., Cassandra)", "Graph database (e.g., Neo4j)", "A relational table queried with repeated self-joins"],
        answer: 2,
        why: "The question is two hops along follow links: Rahul → the people who follow him → the people who follow them. A graph database stores relationships as links, so each hop is a cheap, native step. This is exactly the friends-of-friends query graphs are built for.",
        wrong: { 0: "A key-value store looks up one value by its exact key. It has no idea of links between users.", 1: "Wide-column stores shine at huge write streams such as sensor data, not at walking relationships.", 3: "It works, but every extra hop is another join over a big table, which gets slow. The question asks for fast." },
      } }),
    S("c02-exam", "exam", "Exam line: the worksheet picks",
      tb("picks"),
      [
        R("[[Worksheet picks: payments → SQL; doctor profiles with varying fields → document; OTP with a 5-minute expiry → key-value (Redis with TTL).]]", [trace("payments", "doctor profiles", "OTP, 5-min expiry")]),
        R("[[Heart-rate stream from 2 lakh watches → wide-column (Cassandra); referral network → graph.]] Always write the reason column too: the diagram question gives marks for a reason with every choice.", [trace("heart-rate stream", "referral network"), mark("col:reason")]),
      ], { source: `${G} 6.1 ("Picks the worksheet expects")` }),
  ]);

// ===== c03 · Index =====
C("c03", "Index: B-tree lookup vs full table scan",
  "MCQ: a B-tree index finds a row by stepping down a few index levels. Written: an index makes a filtered read about log₂ N steps instead of reading all N rows.",
  [
    S("c03-why", "why", "Find Asha among a million users",
      st(code("q", "SELECT * FROM users WHERE email = 'asha@x.in'", 500, 140),
        label("n", "1,000,000 rows, stored in sign-up order", 500, 260),
        label("t", "and thousands of logins every second", 500, 330, { tone: "trap", hidden: true })),
      [
        R("Your users table has a million rows, kept in the order people signed up. Login runs this request: find the row whose email is asha@x.in."),
        R("Nothing tells the database where Asha's row sits. ++It has to be fast thousands of times a second++. How does it find her?", [appear("t")]),
      ], { source: `${G} 6.2` }),
    S("c03-picture", "picture", "Picture it: the list at the back of a textbook",
      st(box("book", "textbook · 600 pages", 260, 220), code("ix", "photosynthesis → p. 214", 680, 220, H),
        label("az", "sorted A to Z: jump to P", 400, 320, { tone: "reason", hidden: true }), box("pg", "open page 214", 680, 420, H)),
      [
        R("To find 'photosynthesis' in a textbook, you don't read all 600 pages. You turn to the alphabetical list at the back."),
        R("That list is ==sorted A to Z==, so you jump to P, find the word, and read 'p. 214'. Then you open page 214 directly. A database can keep the same kind of sorted list for one column.", [appear("ix", "az", "pg"), arrow("ix", "pg")]),
      ], { source: `${G} 6.2 (analogy: the index at the back of a textbook)` }),
    S("c03-build1", "build", "With no help: check every row",
      st(code("r1", "#1 ravi@x.in", 250, 90), code("r2", "#2 meena@x.in", 250, 160), code("r3", "#3 john@x.in", 250, 230),
        code("r4", "⋮", 250, 300), code("r5", "#1,000,000 zoya@x.in", 250, 370),
        code("cnt", "rows checked: 0", 730, 230), label("fs", "one login = up to 1,000,000 checks", 500, 490, { tone: "trap", hidden: true })),
      [
        R("With no help, the database starts at row 1 and checks each email in turn. Ravi? No. Meena? No. John? No.", [trace("r1", "r2", "r3"), set("cnt", "rows checked: 3")]),
        R("Asha signed up somewhere in the middle, or near the end. In the worst case it reads ==every one of the 1,000,000 rows== for one login.", [trace("r4", "r5"), set("cnt", "rows checked: 1,000,000"), appear("fs")]),
        R("Thousands of logins a second, each reading up to a million rows, is far too slow. ++The work grows with the table++: double the users, double the reading."),
      ], { source: `${G} 6.2` }),
    S("c03-build2", "build", "With a sorted tree: three hops",
      st(box("rt", "a–m ◂ ▸ n–z", 500, 80), box("L", "a–f ◂ ▸ g–m", 290, 200, H), box("Rt", "n–s ◂ ▸ t–z", 710, 200, H),
        code("lf", "asha@x.in → row 812,407", 290, 320, H), code("row", "#812,407 · Asha · Pune", 290, 440, H),
        code("cnt", "hops: 0", 760, 340), label("note", "real boxes hold hundreds of keys", 730, 440, { tone: "reason", hidden: true })),
      [
        R("Now keep a helper beside the table: every email, ==kept sorted==, inside a small tree of boxes. The top box only says which half to go to: a–m left, n–z right.", [appear("L", "Rt"), arrow("rt", "L"), arrow("rt", "Rt")]),
        R("'asha' starts with a, so go left. In the next box, a–f, go left again. The bottom box lists asha's email with her row number.", [appear("lf"), arrow("L", "lf"), trace("rt", "L", "lf"), set("cnt", "hops: 3")]),
        R("Jump straight to row 812,407. ++Three hops instead of a million reads++. Real boxes hold hundreds of keys each, so even 50 million rows need only three or four levels.", [appear("row", "note"), arrow("lf", "row")]),
      ], { source: `${G} 6.2; A.29 ("stepping down a few index levels")` }),
    S("c03-name", "name", "Name it: full table scan, index, B-tree",
      st(code("a", "full table scan: reads all N rows", 500, 90, H), code("b", "index (B-tree): about log₂ N steps", 500, 190, H),
        code("c", "N = 1,000,000 → log₂ N ≈ 20", 500, 300, H), code("d", "N = 50,000,000 → log₂ N ≈ 26", 500, 380, H),
        label("e", "only 3–4 levels deep", 500, 470, H)),
      [
        R("Reading every row is a **full table scan**: N rows, up to N checks.", [appear("a")]),
        R("The sorted helper is an **index**, like the list at the back of a textbook. Databases usually build it as a **B-tree**: a balanced tree, where every path from top to bottom has the same length.", [appear("b")]),
        R("Its cost grows like log₂ N: how often you can halve N. ==A million rows need about 20 comparisons==, 50 million about 26, over only 3–4 levels.", [appear("c", "d", "e")], YR("index = kitaab ke peeche wali list; full scan = poori kitaab padhna.")),
      ], { source: `${G} 6.2 ("about log2N steps (20 for a million rows)")` }),
    S("c03-check", "check", "Check: how a B-tree finds a row",
      st(code("q", "50,000,000 rows · B-tree index on id", 500, 260)),
      [R("A real portal revision question. Picture the tree you just walked down.")],
      { source: "Portal: Database Design Revision Q1", check: {
        prompt: "On a 50-million-row table, a B-tree index finds a row by:",
        options: ["Stepping down a few index levels to the row", "Re-reading the entire table in sorted order first", "Asking every shard for its own copy", "Loading the whole table into the cache"],
        answer: 0,
        why: "The B-tree's top box sends you to one child, that child to one of its children, and the bottom box points at the row. With hundreds of keys per box, 50 million rows need only 3–4 levels, about 26 comparisons in all.",
        wrong: { 1: "Re-reading the whole table is the full table scan that the index exists to avoid.", 2: "Shards are parts of a table split across machines (later in this block). The index works inside one database, not by asking machines.", 3: "A cache holds hot results in memory (block 08). The index finds the row without loading the table." },
      } }),
    S("c03-exam", "exam", "Exam line: index",
      st(code("e1", "B-tree: a few levels, about log₂ N", 500, 200), code("e2", "full scan: all N rows", 500, 300)),
      [
        R("[[MCQ (multiple-choice question) form: 'a B-tree index finds a row by stepping down a few index levels'.]]"),
        R("[[Written form: an index (usually a B-tree) finds rows in about log N steps instead of a full table scan, so filtered reads get much faster.]] The next concept gives the price you must add to that answer.", [mark("e1")]),
      ], { source: "A.29; pr_written.html 'Indexes: why faster reads but slower writes'" }),
  ]);

// ===== c04 · Index write cost =====
C("c04", "Indexes tax every write",
  "Too many indexes hurt a write-heavy table because every insert, update and delete must also update each index (plus extra disk). Index only columns used in frequent WHERE, JOIN and ORDER BY.",
  [
    S("c04-why", "why", "Fast reads for free?",
      st(box("t", "orders table", 500, 150), box("i1", "index", 200, 330, { dimmed: true }), box("i2", "index", 400, 330, { dimmed: true }),
        box("i3", "index", 600, 330, { dimmed: true }), box("i4", "index", 800, 330, { dimmed: true }),
        label("q", "one on every column?", 500, 450, { tone: "trap" })),
      [
        R("If an index makes reads so fast, why not put one on every column?"),
        R("Because an index is a ==second, sorted copy of that column==, and it must always stay correct. Whenever the table changes, every index on it must change too. That work is not free.", [mark("i1", "i2", "i3", "i4")]),
      ], { source: `${G} 6.2 ("Cost")` }),
    S("c04-build", "build", "One insert, five writes",
      st(code("ins", "INSERT order #81 (user 7, paid, 13-Dec, Pune)", 500, 70), box("tb", "orders table", 500, 190),
        box("i1", "index: user_id", 130, 330, H), box("i2", "index: status", 370, 330, H),
        box("i3", "index: created_at", 620, 330, H), box("i4", "index: city", 860, 330, H),
        code("cnt", "writes: 0", 500, 460), label("tax", "the same tax on every update and delete", 500, 530, { tone: "trap", hidden: true })),
      [
        R("A new order arrives. First the database writes the row into the orders table. That is one write.", [arrow("ins", "tb"), set("cnt", "writes: 1")]),
        R("This table has four indexes. Each is a sorted list, so the new order must be ==slotted into the right place in all four==. That is four more writes.", [appear("i1", "i2", "i3", "i4"), arrow("tb", "i1"), arrow("tb", "i2"), arrow("tb", "i3"), arrow("tb", "i4"), set("cnt", "writes: 5")]),
        R("So one insert now costs five writes, and the indexes take extra disk. Updates and deletes pay the same tax. ++On a table taking thousands of writes a second, everything slows down++.", [appear("tax")]),
      ], { source: `${G} 6.2; Demo Q13 explanation ("a write tax on each operation")` }),
    S("c04-name", "name", "Name it: write-heavy tables and what to index",
      st(code("a", "write-heavy: many writes per second", 500, 90, H), code("b", "index: WHERE, JOIN, ORDER BY columns", 500, 200, H),
        code("c", "skip: rarely searched, always changing", 500, 290, H), code("d", "too many: slow writes, wasted disk", 500, 400, H),
        label("e", "and the database may pick a poor plan", 500, 470, H)),
      [
        R("A table that receives many inserts, updates or deletes per second is **write-heavy**: sale-day orders, sensor readings.", [appear("a")]),
        R("Rule: index columns your frequent requests filter, join or sort on (`WHERE`, `JOIN`, `ORDER BY`). Skip columns nobody searches, or ones that change on every update.", [appear("b", "c")]),
        R("Too many indexes mean slow writes, wasted disk, and the **query optimiser**, the part that chooses how to run a request, may pick a poor index.", [appear("d", "e")], YR("index se read tez, write slow. Har index ek extra write.")),
      ], { source: `${G} 6.2` }),
    S("c04-watch", "watchout", "Watch out: the opposite effect",
      st(chip("bad", "indexes make reads scan everything", 500, 170, { tone: "trap", hidden: true }),
        chip("good", "indexes tax every write", 500, 330, { tone: "reason", hidden: true }),
        label("l", "reads: faster · writes: slower", 500, 450, H)),
      [
        R("Demo Q13 offered this wrong option: too many indexes 'force all reads to scan the full table first'. !!That is the opposite of what an index does!!: an index exists to avoid the full scan.", [appear("bad")]),
        R("The real cost is on the write side. Indexes never make a table unreadable or uncacheable either. Learn the pair: ++indexes speed up reads and slow down writes++.", [appear("good", "l")]),
      ], { source: "Demo Q13 options B–D" }),
    S("c04-check", "check", "Check: Demo Q13",
      st(code("q", "write-heavy table · 9 indexes", 500, 260)),
      [R("This is the instructor's own demo question. Think about what happens on each insert.")],
      { source: "Demo Q13", check: {
        prompt: "Why can too many indexes hurt a write-heavy table?",
        options: ["Every insert must also update each index", "They make the table unreadable to queries", "They stop the table from ever being cached", "They force all reads to scan the full table first"],
        answer: 0,
        why: "Each index is a sorted copy of a column, so every insert, update and delete must also change every index. With many indexes a write-heavy table pays that tax on each write, plus extra disk. That is why you index only the columns you actually filter and sort by.",
        wrong: { 1: "Indexes never block reading. Queries still run; they usually run faster.", 2: "Indexes and caching are unrelated. A table with indexes can still be cached.", 3: "This is the opposite: an index lets reads skip the full table scan." },
      } }),
    S("c04-exam", "exam", "Exam line: faster reads, slower writes",
      st(code("e1", "read: about log N, not N", 500, 180), code("e2", "write: + 1 per index", 500, 280), code("e3", "too many: slow writes, disk", 500, 380)),
      [
        R("[[Written form: an index lets the database find rows in about log N steps instead of scanning the table, so reads get faster.]]"),
        R("[[But every insert, update or delete must also update every index, so writes slow down and storage grows. Index only columns in frequent WHERE, JOIN and ORDER BY clauses.]]"),
      ], { source: "pr_written.html 'Indexes: why faster reads but slower writes; what if too many?'" }),
  ]);

// ===== c05 · Composite index =====
C("c05", "Composite index (status, created_at)",
  "A composite index (status, created_at) is sorted by status, then by date inside each status: it helps 'status = X and a date range' and 'status alone', but not 'date alone'.",
  [
    S("c05-why", "why", "A request with two conditions",
      st(code("q", "status = 'paid' AND date in December", 500, 150),
        label("l1", "a helper on status alone: every paid order ever", 500, 270, H),
        label("l2", "then check each one's date", 500, 330, { tone: "trap", hidden: true })),
      [
        R("The orders page shows 'your paid orders this month'. The request filters on two columns at once: the status, then a date range."),
        R("A sorted helper on status alone jumps to every paid order ever made, maybe millions, and then ==still checks each one's date==. Can one helper cover both columns?", [appear("l1", "l2")]),
      ], { source: "A.29; Portal: Database Design Revision Q3" }),
    S("c05-picture", "picture", "Picture it: a phone book",
      st(code("p1", "Sharma, Amit", 300, 100), code("p2", "Sharma, Neha", 300, 170), code("p3", "Sharma, Ravi", 300, 240),
        code("p4", "Verma, Anil", 300, 310), code("p5", "Verma, Neha", 300, 380),
        label("ok", "'Sharma, Neha': quick", 720, 170, { tone: "reason", hidden: true }),
        label("bad", "every 'Neha': read it all", 720, 380, { tone: "trap", hidden: true })),
      [
        R("A phone book is sorted by surname, and inside each surname by first name. Finding 'Sharma, Neha' is quick, and so is finding every Sharma.", [appear("ok"), trace("p1", "p2", "p3")]),
        R("But finding everyone called Neha means reading the whole book: ==the Nehas are scattered under every surname==. The second column is sorted only inside the first.", [appear("bad"), mark("p2", "p5")]),
      ], { source: "A.29 (\"like a phone book sorted by surname then first name\")" }),
    S("c05-build", "build", "Sorted by status, then by date",
      tb("comp"),
      [
        R("Here is a helper sorted by two columns: ==first by status==, then by date inside each status. Cancelled orders come first, then paid, then shipped.", [mark("col:status")]),
        R("Request: status = 'paid' and date from 04-Dec to 12-Dec. Jump to the paid block, then to 04-Dec: rows 4, 5 and 6 sit side by side. ++One jump, then read straight down++.", [mark(cell("4", "created_at"), cell("5", "created_at"), cell("6", "created_at"))]),
        R("Now ask by date alone: orders from 08-Dec to 10-Dec. They are rows 2, 5 and 8, !!scattered across every status block!!. The sort order is no help, just like finding every Neha.", [tone("trap", cell("2", "created_at"), cell("5", "created_at"), cell("8", "created_at"))]),
      ], { source: "A.29; new example rows" }),
    S("c05-name", "name", "Name it: composite index, leftmost column",
      st(code("a", "INDEX (status, created_at)", 500, 90, H),
        code("y1", "status = 'paid' → helps", 500, 190, H), code("y2", "status + date range → helps most", 500, 270, H),
        code("n1", "date alone → no help", 500, 350, { tone: "trap", hidden: true }),
        code("g", "(city, date): city ✓ city+date ✓ date ✗", 500, 460, H)),
      [
        R("An index on two or more columns together is a **composite index**. Ours is (status, created_at).", [appear("a")]),
        R("Its first column is the **leftmost column**. The index helps any request that uses the leftmost column: status alone, or ==status and then a date range==, which is the best case.", [appear("y1", "y2")]),
        R("A request on the second column alone gets no help. The guide's other example, (city, date), works the same way.", [appear("n1", "g")], YR("composite index phone book jaisa: pehle surname, phir naam.")),
      ], { source: `${G} 6.2 ("Composite index (city, date)")` }),
    S("c05-check", "check", "Check: which request does it help?",
      st(code("q", "INDEX (status, created_at)", 500, 260)),
      [R("A real portal revision question. Remember which column the index is sorted by first.")],
      { source: "Portal: Database Design Revision Q3", check: {
        prompt: "A composite index on (status, created_at) helps most when you:",
        options: ["Filter by order date alone, with no status given", "Filter by status and then by order date", "Filter by total amount between two values", "Sort by order date when no status is filtered at all"],
        answer: 1,
        why: "The index is sorted by status first and by created_at inside each status. Filtering by status lands you on one block, and the date range inside it is already in order, so the database reads one run of rows. Without the status, the dates are scattered across the blocks.",
        wrong: { 0: "Date alone skips the leftmost column. Matching dates are scattered under every status, like every Neha in a phone book.", 2: "The amount is not in this index at all.", 3: "Sorting by date across all statuses also skips the leftmost column, so the index order does not match." },
      } }),
    S("c05-exam", "exam", "Exam line: composite index",
      st(code("e1", "(status, created_at)", 500, 200), code("e2", "status ✓ · status + date ✓ · date ✗", 500, 300)),
      [
        R("[[MCQ form: a composite index (status, created_at) helps most when you filter by status and then by date.]]"),
        R("[[The trap option is 'date alone': it skips the leftmost column.]] If asked why, compare it to the phone book sorted by surname, then first name.", [mark("e2")]),
      ], { source: "A.29 'Other forms'" }),
  ]);

// ===== c06 · Replication =====
C("c06", "Leader–follower replication",
  "Writes are accepted by the leader; it streams changes to followers, which serve reads. Benefits: read scaling, failover (high availability), backups. Replication scales reads, not writes.",
  [
    S("c06-why", "why", "One database, two problems",
      st(box("a1", "app server", 160, 150), box("a2", "app server", 160, 300), box("a3", "app server", 160, 450),
        box("db", "the only DB", 600, 300, { tone: "trap" }),
        label("l1", "dies → whole app stops", 600, 390, H), label("l2", "100 reads for every write", 600, 210, H)),
      [
        R("All three app servers use one database machine. If it dies, the whole app stops: a single point of failure (SPOF, from the scaling blocks).", [arrow("a1", "db"), arrow("a2", "db"), arrow("a3", "db"), appear("l1")]),
        R("Second problem: a feed app ==reads far more than it writes==, maybe 100 reads for each write. One machine must answer every one of those reads.", [appear("l2")]),
      ], { source: `${G} 6.3` }),
    S("c06-picture", "picture", "Picture it: the board and the notebooks",
      st(box("t", "teacher at the board", 500, 120), box("s1", "student notebook", 220, 360), box("s2", "student notebook", 500, 360), box("s3", "student notebook", 780, 360),
        label("l", "copied a moment later", 500, 460, { tone: "reason", hidden: true })),
      [
        R("A teacher writes on the board. Only the teacher writes there; nobody else touches the chalk."),
        R("Students copy the board into their notebooks ==a moment later==. Classmates who missed the lecture can read any notebook, so many people read without crowding the board.", [arrow("t", "s1"), arrow("t", "s2"), arrow("t", "s3"), appear("l")]),
      ], { source: `${G} 6.3 (analogy)` }),
    S("c06-build", "build", "One main copy takes the writes",
      st(box("app", "app server", 130, 300), box("m", "Main DB · bio: Hi", 480, 130),
        box("c1", "Copy 1 · bio: Hi", 800, 230), box("c2", "Copy 2 · bio: Hi", 560, 500),
        label("w", "all writes", 200, 120, H), label("r", "reads", 470, 420, H)),
      [
        R("Keep one main copy of the database. ==Every write goes to it, and only to it==. Priya changes her bio from 'Hi' to 'Hello'.", [appear("w"), arrow("app", "m"), set("m", "Main DB · bio: Hello")]),
        R("The main copy then sends each change to two extra copies on other machines. A moment later both say 'Hello' too.", [arrow("m", "c1"), arrow("m", "c2"), set("c1", "Copy 1 · bio: Hello"), set("c2", "Copy 2 · bio: Hello")]),
        R("Reads go to the extra copies. Since reads far outnumber writes, ++each new copy adds read capacity++. And if the main copy dies, a copy can take over.", [appear("r"), arrow("app", "c1"), arrow("app", "c2")]),
      ], { source: `${G} 6.3` }),
    S("c06-name", "name", "Name it: replication, leader, follower, replica, failover",
      st(box("l", "Leader (primary)", 500, 90, H), box("f1", "Follower 1", 280, 250, H), box("f2", "Follower 2", 720, 250, H),
        code("rule", "writes → leader · reads → followers", 500, 380, H), label("fo", "leader dies → promote a follower", 500, 470, H)),
      [
        R("Keeping copies of a database on several machines is **replication**. The main copy that accepts every write is the **leader** (also called the primary).", [appear("l")]),
        R("The copies that receive its changes and serve reads are **followers**. Any copy is a **replica**, so followers are also called read replicas.", [appear("f1", "f2", "rule"), arrow("l", "f1"), arrow("l", "f2")]),
        R("When the leader dies, promoting a follower to be the new leader is **failover**. That is how replication gives high availability, plus backups and copies in other regions.", [appear("fo")], YR("likhna leader pe, padhna followers se.")),
      ], { source: `${G} 6.3; A.30` }),
    S("c06-watch", "watchout", "Watch out: copies do not help writes",
      st(box("l", "leader: every write", 500, 140, { tone: "trap" }), box("f1", "follower", 200, 320), box("f2", "follower", 500, 320), box("f3", "follower", 800, 320),
        label("x", "more followers = more reads, same writes", 500, 440, H)),
      [
        R("A trap option: 'writes are overloading the database, so add read replicas'. !!Every write still lands on the one leader!!, and each new follower even adds copying work for it.", [mark("l")]),
        R("Replication scales reads, not writes. When writes are the bottleneck, you must ++split the data itself across machines++, which you learn later in this block.", [appear("x")]),
      ], { source: `${G} 6.3 ("Replication scales reads, not writes"); Contest Placement Q10 option A` }),
    S("c06-check", "check", "Check: who accepts writes?",
      st(box("l", "?", 500, 160), box("f1", "copy", 300, 340), box("f2", "copy", 700, 340)),
      [R("A real portal revision question. Look back at Priya's bio change.")],
      { source: "Portal: Database Design Revision Q2", check: {
        prompt: "In leader–follower replication, write operations are accepted by:",
        options: ["Any follower that happens to be closest", "A random replica chosen per request", "The leader", "The load balancer sitting in front of the cluster"],
        answer: 2,
        why: "All writes go to the one leader, which then streams the change to its followers. Followers only serve reads. Keeping a single writer is what keeps the copies in agreement.",
        wrong: { 0: "Followers only copy the leader's changes and answer reads. If they accepted writes, copies would disagree.", 1: "A random replica would split writes across copies that don't talk back to each other.", 3: "A load balancer forwards requests to servers (block 07). It stores no data and accepts no writes itself." },
      } }),
    S("c06-exam", "exam", "Exam line: replication",
      st(code("e1", "writes → leader", 500, 160), code("e2", "leader → followers (reads)", 500, 260), code("e3", "+ read scaling, failover", 500, 360)),
      [
        R("[[MCQ form: in leader–follower replication, writes are accepted by the leader.]]"),
        R("[[Written form: all writes go to the leader, which streams changes to followers that serve reads; this scales reads and gives failover.]] Remember the limit: it scales reads, not writes."),
      ], { source: "A.30; Demo written Q7" }),
  ]);

// ===== c07 · Replication lag =====
C("c07", "Replication lag, its bugs and fixes",
  "Replication lag = the delay before a follower has a write the leader already has. Bug: read-after-write (my edit 'disappeared'). Fix: read your own recent writes from the leader.",
  [
    S("c07-why", "why", "The copies are a moment behind",
      st(box("l", "Leader · bio: Hello", 300, 220), box("f", "Follower 2 · bio: Hi", 700, 220),
        label("g", "copy arrives in 2 s", 500, 330, { tone: "trap", hidden: true })),
      [
        R("Sending a change from the leader to a follower takes time: usually milliseconds, but seconds when the system is busy.", [arrow("l", "f")]),
        R("During that gap the leader says 'Hello' and follower 2 still says 'Hi'. ==Both answer reads==. What does a user see if their read lands on follower 2?", [appear("g"), mark("f")]),
      ], { source: `${G} 6.3` }),
    S("c07-build1", "build", "Priya's bio 'disappears'",
      st(code("t0", "t = 0 s    write 'Hello' → leader", 500, 90),
        code("t1", "t = 0.5 s  Priya refreshes → follower 2", 500, 180, H),
        code("t2", "follower 2 answers: Hi", 500, 270, { tone: "trap", hidden: true }),
        code("t3", "t = 2 s    follower 2 gets 'Hello'", 500, 360, H),
        label("oops", "she thinks the edit failed, and types it again", 500, 460, H)),
      [
        R("At t = 0 Priya saves 'Hello'. The write goes to the leader, which replies 'saved'."),
        R("Half a second later she refreshes the page. Her read lands on follower 2, which ==has not received the change yet==. The page shows 'Hi'.", [appear("t1", "t2")]),
        R("At t = 2 s the change arrives and follower 2 says 'Hello'. Too late: Priya saw her edit vanish. ++She may type it again, or think the app is broken++.", [appear("t3", "oops")]),
      ], { source: `${G} 6.3 ("User-visible bugs from lag")` }),
    S("c07-build2", "build", "The fix: your recent writes come from the leader",
      st(box("app", "app server", 120, 300), box("l", "Leader", 420, 150), box("f", "Follower 2", 420, 450),
        code("r1", "Priya, wrote < 10 s ago", 750, 150, H), code("r2", "everyone else", 750, 450, H)),
      [
        R("The app remembers when each user last wrote. For a short time after Priya writes, say 10 seconds, ==her reads go to the leader==, which always has her latest write.", [appear("r1"), arrow("app", "l")]),
        R("Everyone else, and Priya after 10 seconds, still reads from followers. ++Only her own recent reads move++, so the leader is not flooded. Another version: anything a user owns, like their own profile, is always read from the leader.", [appear("r2"), arrow("app", "f")]),
      ], { source: `${G} 6.3 ("Fixes"); Contest Placement Q6` }),
    S("c07-build3", "build", "Two more bugs from the same gap",
      st(code("b1", "leader: 4 pm slot booked", 500, 80), code("b2", "lagging follower: 4 pm free", 500, 150, { tone: "trap" }),
        label("b3", "a second patient books it → double booking", 500, 215, H),
        code("c1", "refresh 1 → follower 1: comment shown", 500, 320, H), code("c2", "refresh 2 → follower 2: comment gone", 500, 390, { tone: "trap", hidden: true }),
        label("fx", "fixes: critical reads → leader · one user → one follower", 500, 490, { tone: "reason", hidden: true })),
      [
        R("A clinic books the 4 pm slot on the leader. Another patient reads a lagging follower, sees 4 pm still free, and books it too. ==Double booking==.", [appear("b3")]),
        R("Refreshing can jump between followers: one already has a new comment, the next does not. The comment appears, vanishes, appears again.", [appear("c1", "c2")]),
        R("Fixes: read critical data, such as a balance or a seat, ++from the leader++. Keep each user on one follower, so their view never goes backwards. Or wait until the follower has caught up to the write.", [appear("fx")]),
      ], { source: `${G} 6.3` }),
    S("c07-name", "name", "Name it: replication lag, read-your-writes, monotonic reads",
      st(code("a", "lag = leader has it, follower not yet", 500, 120, H), code("b", "read-your-writes: see your own change", 500, 250, H),
        code("c", "monotonic reads: never go backwards", 500, 380, H)),
      [
        R("The delay before a follower has a write the leader already has is **replication lag**. Usually milliseconds; seconds under load.", [appear("a")]),
        R("The promise that you always see your own changes is **read-your-writes** (also called read-after-write consistency). Priya's vanishing bio breaks it; reading her recent writes from the leader restores it.", [appear("b")]),
        R("The promise that a refresh never shows older data than the last one is **monotonic reads**. Sticking each user to one follower keeps it.", [appear("c")], YR("lag = follower peeche hai; apna likha leader se padho.")),
      ], { source: `${G} 6.3` }),
    S("c07-watch", "watchout", "Watch out: blame the follower, not the CDN",
      st(code("s", "add to wishlist → reload → missing for 1 s", 500, 120),
        chip("w1", "CDN edge served old page", 300, 270, { tone: "trap", hidden: true }), chip("w2", "index dropped", 760, 270, { tone: "trap", hidden: true }),
        chip("ok", "reload hit a lagging follower", 500, 420, { tone: "reason", hidden: true })),
      [
        R("A portal question: a buyer adds an item to the wishlist, reloads, and it is missing for a second. Options blamed a CDN (content delivery network, block 09) edge, a dropped index, or a full disk.", [appear("w1", "w2")]),
        R("!!A wishlist is personal data!!, so no CDN caches it, and a dropped index or full disk would not fix itself in a second. 'Missing briefly, then back' is ++the fingerprint of replication lag++.", [appear("ok")]),
      ], { source: "Portal: Database Design Revision Q4" }),
    S("c07-check", "check", "Check: Contest Placement Q6",
      st(code("q", "update → refresh → old value, briefly", 500, 260)),
      [R("This one appeared in the placement contest, with the instructor's key.")],
      { source: "Portal: Contest Placement Q6", check: {
        prompt: "Reads go to followers. A user updates her profile, refreshes, and briefly sees the old value. Which fix addresses this?",
        options: ["Shard the table by user ID", "Add a second index on the profile table's primary key column", "Read the user's own recent writes from the leader", "Lower the cache TTL"],
        answer: 2,
        why: "The stale value comes from replication lag: her refresh read a follower that had not caught up. The leader always has the latest write, so routing her reads to the leader for a short time after she writes guarantees she sees her own change.",
        wrong: { 0: "Splitting the table across machines by user ID does not change how fast followers copy the leader.", 1: "An index speeds up finding rows. The row was found; it was just an old copy.", 3: "There is no cache in this story. The old value came from a follower." },
      } }),
    S("c07-exam1", "exam", "Written Q7, lines 1–2: definition and how it works",
      st(code("w1", "1 · definition: writes → leader → followers", 500, 130), code("w2", "2 · lag: ms to seconds behind", 500, 250, H)),
      [
        R("Demo written Q7 asks: what is leader–follower replication, what is replication lag, and one user-visible bug. Build it in four steps. [[Step 1: all writes go to one leader, which streams its changes to followers that serve reads; this scales reads and allows failover.]]"),
        R("[[Step 2: replication lag is the delay between a write committing on the leader and appearing on a follower. It lasts milliseconds to seconds, because copying usually happens after the leader has replied.]]", [appear("w2")]),
      ], { source: "Demo written Q7; model answer pr_written.html" }),
    S("c07-exam2", "exam", "Written Q7, lines 3–4: the bug and the fix",
      st(code("w3", "3 · bug: my edit 'disappeared'", 500, 130), code("w4", "4 · fix: own recent writes ← leader", 500, 250, H),
        label("tip", "definition → how → example → trade-off", 500, 380, { tone: "reason" })),
      [
        R("[[Step 3, the bug: read-after-write. A user edits her profile, the next page load reads a lagging follower, and her change seems to vanish, so she may submit it twice.]]"),
        R("[[Step 4, the fix: read the user's own recent writes from the leader, or route her to a caught-up replica.]] Name both terms, give the example, then the fix.", [appear("w4")]),
      ], { source: "Demo written Q7; model answer pr_written.html" }),
  ]);

// ===== c08 · Sync vs async =====
C("c08", "Synchronous vs asynchronous replication",
  "Asynchronous: the leader says 'saved' at once (fast writes) but a crash before copying loses recent writes. Synchronous: it waits for a follower (no loss, slower writes).",
  [
    S("c08-why", "why", "When does the leader say 'saved'?",
      st(box("l", "Leader", 300, 250), box("f", "Follower", 700, 250), code("q", "reply 'saved' now, or after the copy?", 500, 420)),
      [
        R("A user deposits ₹500. The leader writes it. Now it has a choice: reply 'saved' to the user at once, or first wait until a follower has the copy?", [arrow("l", "f")]),
        R("This one choice decides two things the exam asks about: ==how fast writes are==, and whether a crash can lose a write the user was told was saved.", [mark("q")]),
      ], { source: `${G} 6.3` }),
    S("c08-build1", "build", "Reply first, copy later",
      st(code("s1", "1 · leader saves ₹500", 500, 80), code("s2", "2 · replies 'saved' ✓ (fast)", 500, 170, H),
        code("s3", "3 · crashes before copying", 500, 260, { tone: "trap", hidden: true }), code("s4", "4 · follower promoted: no ₹500", 500, 350, { tone: "trap", hidden: true }),
        label("l", "the user was told 'saved', yet the money is gone", 500, 450, H)),
      [
        R("Option one: the leader saves the deposit and replies 'saved' at once. It sends the copy to followers a moment later. The user waits for nothing.", [appear("s2")]),
        R("Now the bad moment. The leader crashes ==after replying but before copying==. Failover promotes a follower, and that follower never got the ₹500.", [appear("s3", "s4")]),
        R("The user was told 'saved', yet the deposit is gone. ++Fast writes, but a crash can lose the most recent ones++.", [appear("l")]),
      ], { source: `${G} 6.3 ("With asynchronous replication…")` }),
    S("c08-build2", "build", "Copy first, then reply",
      st(code("s1", "1 · leader saves ₹500", 500, 80), code("s2", "2 · waits: follower says 'got it'", 500, 170, H),
        code("s3", "3 · replies 'saved' ✓", 500, 260, H), code("s4", "leader crashes? follower has ₹500", 500, 350, { tone: "reason", hidden: true }),
        label("l", "cost: every write waits for the network", 500, 450, { tone: "trap", hidden: true })),
      [
        R("Option two: the leader saves the deposit, sends it to a follower, and ==waits until the follower answers 'got it'==.", [appear("s2")]),
        R("Only then does it reply 'saved'. If the leader crashes now, the promoted follower already has the ₹500. No confirmed write is lost.", [appear("s3", "s4")]),
        R("The price: every write waits for a network round trip to a follower, and a slow follower slows every write. ++Safety costs speed++.", [appear("l")]),
      ], { source: `${G} 6.3 ("Synchronous replication avoids this but makes every write wait")` }),
    S("c08-name", "name", "Name it: synchronous and asynchronous replication",
      tb("sync"),
      [
        R("Reply first, copy later is **asynchronous replication**. Copy to a follower first, then reply, is **synchronous replication**.", [mark("col:asynchronous", "col:synchronous")]),
        R("Read the rows. Asynchronous: 'saved' at once, fast writes, followers lag, and ==a leader crash can lose recent writes==. Synchronous: slower writes, followers up to date, no loss.", [trace("says saved", "write speed", "leader crash", "followers")]),
        R("Most systems copy asynchronously because it is fast, which is exactly why replication lag exists.", [mark(cell("followers", "asynchronous"))], YR("async = tez par risky; sync = safe par slow.")),
      ], { source: `${G} 6.3; A.30` }),
    S("c08-check", "check", "Check: switching to asynchronous",
      st(box("a", "sync", 330, 260), box("b", "async", 670, 260)),
      [R("A real portal revision question. Remember the crashed deposit.")],
      { source: "Portal: Database Design Revision Q5", check: {
        prompt: "A multi-region service switches from synchronous to asynchronous replication. Which single statement is true?",
        options: ["Writes speed up, but a leader crash can lose recent writes", "Writes slow down, yet no write is ever lost", "Reads stop working during the whole switchover window", "Every follower instantly holds each write the moment it commits"],
        answer: 0,
        why: "Asynchronous replication replies 'saved' without waiting for a follower, so writes get faster. But a write the leader confirmed and had not yet copied is lost if the leader crashes and a follower is promoted.",
        wrong: { 1: "That describes synchronous replication, the setting the service is leaving.", 2: "Reads keep working from the followers; the switch changes how writes are copied.", 3: "With asynchronous copying, followers lag behind. 'Instantly' is never true for them." },
      } }),
    S("c08-exam", "exam", "Exam line: sync vs async",
      st(code("e1", "sync → async: writes faster", 500, 200), code("e2", "+ a crash can lose recent writes", 500, 300)),
      [
        R("[[MCQ form: synchronous to asynchronous → writes get faster, but a leader crash can lose recent writes.]]"),
        R("[[Written form: asynchronous copying is why lag exists; synchronous avoids loss but makes every write wait.]] Use this as the trade-off line in written Q7."),
      ], { source: "A.30 'Other forms'" }),
  ]);

// ===== c09 · Sharding =====
C("c09", "Partitioning and sharding",
  "Partitioning divides data into smaller parts; sharding puts those parts on different database servers to spread storage and write load. The shard key decides where each row goes.",
  [
    S("c09-why", "why", "Too many writes for one leader",
      st(box("l", "Leader", 500, 160, { tone: "trap" }), label("w", "sale day: more writes than one machine takes", 500, 260),
        label("d", "and the data outgrows one disk", 500, 320, H), label("v", "a bigger machine has a ceiling", 500, 380, { tone: "trap", hidden: true })),
      [
        R("Followers help reads. But on a sale day the orders table takes more writes than one leader machine can handle, and the data no longer fits on one disk.", [appear("d")]),
        R("A bigger machine helps only up to a hardware ceiling, as you saw in the scaling block. ==We need to split the data itself== so that different machines take different rows.", [appear("v")]),
      ], { source: `${G} 6.3–6.4` }),
    S("c09-picture", "picture", "Picture it: a library with branches",
      st(box("lib", "one huge library", 500, 110), box("b1", "branch: A–M", 300, 300, H), box("b2", "branch: N–Z", 700, 300, H),
        label("l", "each branch serves its own visitors", 500, 400, { tone: "reason", hidden: true })),
      [
        R("One library holds too many books and has queues out the door."),
        R("Split it into branches: books A–M in one building, N–Z in another. ==Each branch serves its own visitors==, so the queues split too. You just need a rule that says which branch holds which book.", [appear("b1", "b2", "l"), arrow("lib", "b1"), arrow("lib", "b2")]),
      ], { source: "A.31 (\"like splitting a library's books across branches\")" }),
    S("c09-build", "build", "40 million orders on four machines",
      st(box("all", "orders · 40 M rows", 500, 80),
        box("p1", "part 1 · 10 M", 140, 230, H), box("p2", "part 2 · 10 M", 380, 230, H), box("p3", "part 3 · 10 M", 620, 230, H), box("p4", "part 4 · 10 M", 860, 230, H),
        code("q1", "order #81 → one part", 500, 350, H), code("q2", "orders over ₹10,000 → all 4, merge", 500, 450, H)),
      [
        R("Split the 40 million orders into four parts of 10 million rows, and put each part on its own database machine. ==Writes now spread over four machines==.", [appear("p1", "p2", "p3", "p4"), arrow("all", "p1"), arrow("all", "p2"), arrow("all", "p3"), arrow("all", "p4")]),
        R("A rule based on the order id says which part holds each order. So 'get order 81' goes to exactly one machine.", [appear("q1")]),
        R("But 'all orders over ₹10,000' could be anywhere. ++It must ask all four machines and merge the answers++, which is slower.", [appear("q2")]),
      ], { source: `${G} 6.4` }),
    S("c09-name", "name", "Name it: partitioning, sharding, shard, shard key, scatter-gather",
      st(code("a", "partitioning = split into parts", 500, 90, H), code("b", "sharding = parts on different servers", 500, 180, H),
        code("c", "shard key = column that picks the part", 500, 300, H), code("d", "scatter-gather = ask all, merge", 500, 420, H)),
      [
        R("Splitting a big table into smaller parts is **partitioning**. Putting those parts on different database servers is **sharding**, and each part is a **shard**.", [appear("a", "b")]),
        R("The column whose value decides a row's shard is the **shard key**; here, the order id. Pick it so most requests need only one shard.", [appear("c")]),
        R("A request that must ask every shard and merge the answers is **scatter-gather**. Sharding makes joins and transactions across shards hard, so it comes last.", [appear("d")], YR("shard = tukda; shard key decide karta hai kaunsa tukda.")),
      ], { source: `${G} 6.4; A.31; Milestone Q3, Q8` }),
    S("c09-check", "check", "Check: what sharding is for",
      st(box("a", "DB 1", 300, 260), box("b", "DB 2", 500, 260), box("c", "DB 3", 700, 260)),
      [R("From the System Design milestone quiz, with the instructor's key.")],
      { source: "Portal: System Design Milestone Q8", check: {
        prompt: "Sharding is primarily used to:",
        options: ["Encrypt database records", "Split data across databases", "Improve code readability", "Compress network packets"],
        answer: 1,
        why: "Sharding divides one table's rows across several database machines, so storage and write load spread out. Each shard holds a part of the data, chosen by the shard key.",
        wrong: { 0: "Encryption protects data from being read; it does not spread it over machines.", 2: "Sharding is about where data lives, not how code is written.", 3: "Compression shrinks data sent over a network. Sharding moves rows to different databases." },
      } }),
    S("c09-exam", "exam", "Exam line: partitioning and sharding",
      st(code("e1", "partitioning: smaller parts", 500, 200), code("e2", "sharding: parts on different DBs", 500, 300)),
      [
        R("[[MCQ forms: partitioning means dividing data into smaller parts; sharding splits data across databases.]]"),
        R("[[In a design answer: replicas for read load, shards for write load, with the shard key named and justified.]] For example: shard posts by user_id, so one user's posts sit together."),
      ], { source: "Milestone Q3, Q8; Guide HLD 6 takeaway" }),
  ]);

// ===== c10 · Range vs hash =====
C("c10", "Range vs hash vs directory sharding",
  "Range sharding keeps range queries on one shard but sends every new auto-increment id to the last shard. Hash sharding spreads writes evenly but a range query hits every shard.",
  [
    S("c10-why", "why", "Which machine gets order 3,000,001?",
      st(box("s1", "?", 140, 300), box("s2", "?", 380, 300), box("s3", "?", 620, 300), box("s4", "?", 860, 300),
        code("n", "new order: 3,000,001", 500, 140)),
      [
        R("You have four shards and a new order, id 3,000,001. The shard key is the order id. Which shard should store it?"),
        R("There are two common rules. ==Each one is good at something and bad at something else==, and the exam asks exactly that trade-off.", [mark("n")]),
      ], { source: `${G} 6.4` }),
    S("c10-build1", "build", "Rule 1: by ranges of the id",
      st(code("n", "new: 3,000,001 · 3,000,002 · 3,000,003", 500, 90),
        box("s1", "S1: 1–1M", 140, 250), box("s2", "S2: 1M–2M", 380, 250), box("s3", "S3: 2M–3M", 620, 250), box("s4", "S4: 3M–4M", 860, 250),
        label("u1", "idle", 140, 330, H), label("u2", "idle", 380, 330, H), label("u3", "idle", 620, 330, H), label("u4", "all new writes", 860, 330, { tone: "trap", hidden: true }),
        code("rq", "orders 1,500–1,600 → S1 only", 500, 460, H)),
      [
        R("Rule 1 gives each shard a range of ids: 1 to 1 million on S1, the next million on S2, and so on.", [trace("s1", "s2", "s3", "s4")]),
        R("Order ids count upwards, so every new order has the highest id. 3,000,001, 3,000,002, 3,000,003: ==all land on S4==. S4 is swamped while S1 to S3 sit idle.", [arrow("n", "s4"), appear("u1", "u2", "u3", "u4"), tone("trap", "s4")]),
        R("The upside: a request for orders 1,500 to 1,600 touches ++only S1++, because neighbouring ids live together.", [appear("rq"), mark("s1")]),
      ], { source: `${G} 6.4; Contest Placement Q10` }),
    S("c10-build2", "build", "Rule 2: hash the id, then mod 4",
      st(code("f", "shard = hash(id) mod 4", 500, 80),
        box("s0", "S0", 140, 240), box("s1", "S1", 380, 240), box("s2", "S2", 620, 240), box("s3", "S3", 860, 240),
        label("k1", "3,000,004", 140, 320, H), label("k2", "3,000,001", 380, 320, H), label("k3", "3,000,002", 620, 320, H), label("k4", "3,000,003", 860, 320, H),
        code("rq", "orders 1,500–1,600 → S0, S1, S2, S3", 500, 450, H)),
      [
        R("Rule 2 scrambles the id with a hash function, then takes the remainder after dividing by 4. To keep the picture simple, say the hash of an id is the id itself.", [mark("f")]),
        R("3,000,001 mod 4 = 1, so S1. 3,000,002 goes to S2, 3,000,003 to S3, 3,000,004 to S0. ==Consecutive ids scatter evenly==; no shard is swamped.", [appear("k2", "k3", "k4", "k1")]),
        R("The price: ids 1,500 to 1,600 are now spread over every shard. ++A range query must ask all four++ and merge the answers.", [appear("rq")]),
      ], { source: `${G} 6.4; A.31` }),
    S("c10-name", "name", "Name it: range-based, hash-based, directory-based sharding",
      tb("shardcmp"),
      [
        R("Rule 1 is **range-based sharding**: ranges of ids, letters or dates. Range queries stay on one shard; the newest range gets all writes.", [mark("range")]),
        R("Rule 2 is **hash-based sharding**: hash(key) mod N. The spread is even, but ==range queries hit every shard==.", [mark("hash")]),
        R("A third option is **directory-based sharding**: a lookup table, or a split by city. Flexible and near users, but the lookup can become a bottleneck.", [mark("directory")], YR("range → range query sasta, naya data ek shard pe; hash → barabar, par range query sab shards pe.")),
      ], { source: `${G} 6.4 table` }),
    S("c10-watch", "watchout", "Watch out: fixes that miss the cause",
      st(code("p", "cause: new ids pile onto the last shard", 500, 90),
        chip("w1", "read replicas", 200, 240, { tone: "trap", hidden: true }), chip("w2", "index on id", 500, 240, { tone: "trap", hidden: true }), chip("w3", "LRU eviction", 800, 240, { tone: "trap", hidden: true }),
        chip("ok", "hash the key", 500, 400, { tone: "reason", hidden: true })),
      [
        R("A placement question offered three fixes that miss the cause. Read replicas help reads, not writes. An index changes no data's location. LRU (least recently used) eviction belongs to caches.", [appear("w1", "w2", "w3")]),
        R("!!Pick the fix aimed at the stated cause!!: writes pile onto the newest range, so change how rows are placed. Hashing does that, and you must also name its cost.", [appear("ok")]),
      ], { source: "Portal: Contest Placement Q10 options A, B, D" }),
    S("c10-check", "check", "Check: Contest Placement Q10",
      st(box("s1", "idle", 200, 260), box("s2", "idle", 400, 260), box("s3", "idle", 600, 260), box("s4", "overloaded", 820, 260, { tone: "trap" })),
      [R("From the placement contest, with the instructor's key. Choose the fix and its cost.")],
      { source: "Portal: Contest Placement Q10", check: {
        prompt: "Orders are sharded by ranges of an auto-incrementing order ID. One shard is overloaded with writes while the others sit idle. Which change fixes the imbalance, and what does it cost?",
        options: ["Add read replicas; replication lag appears", "Add an index on order ID; every write then becomes slightly slower", "Hash the key; range queries now hit every shard", "Use LRU eviction; hit ratio drops"],
        answer: 2,
        why: "New orders always get the highest ids, so they all land on the last range. Hashing the key scatters consecutive ids evenly across shards. The price is that a range query can no longer be answered by a single shard.",
        wrong: { 0: "Replicas copy the overloaded shard's data for reads; every write still hits the same shard's leader.", 1: "An index speeds up finding rows inside a shard. It moves no data, so the last shard still gets every write.", 3: "LRU is an eviction rule for caches. There is no cache in this problem." },
      } }),
    S("c10-exam", "exam", "Exam line: range vs hash",
      st(code("e1", "range: range query 1 shard · hot newest", 500, 200), code("e2", "hash: even spread · range query all", 500, 300)),
      [
        R("[[MCQ form: range-sharded auto-increment ids overload one shard → hash the key; the cost is range queries hit every shard.]]"),
        R("[[Written form: range sharding keeps range queries on one shard but overloads the newest shard; hash sharding spreads writes evenly.]] Always state both the gain and the cost."),
      ], { source: "A.31; pr_written.html 'Range-based sharding and hotspots?'" }),
  ]);

// ===== c11 · Hotspots and rebalancing =====
C("c11", "Hotspots, rebalancing and the scaling ladder",
  "A shard with far more traffic than the rest is a hot partition (celebrity, newest range, one big city). With hash mod N, going from 4 to 5 shards moves about 80% of keys; consistent hashing moves about 1/N. Shard last.",
  [
    S("c11-why", "why", "One shard on fire",
      st(box("s1", "Mumbai", 140, 250, { tone: "trap" }), box("s2", "Pune", 380, 250), box("s3", "Jaipur", 620, 250), box("s4", "Kochi", 860, 250),
        label("u1", "very busy", 140, 330, H), label("u2", "quiet", 380, 330, H), label("u3", "quiet", 620, 330, H), label("u4", "quiet", 860, 330, H)),
      [
        R("A food app splits users by city, one shard per city. Fair? No: Mumbai has many times more users than Kochi.", [appear("u1", "u2", "u3", "u4")]),
        R("So the Mumbai shard is ==swamped while the others idle==, the same problem as the newest-range shard. A celebrity with millions of followers can do the same to whichever shard holds their key.", [mark("s1")]),
      ], { source: `${G} 6.4 ("Hotspots")` }),
    S("c11-build1", "build", "Three ways to cool a busy shard",
      st(code("f1", "1 · shard key: hash(user_id), not city", 500, 120, H), code("f2", "2 · split the busy shard in two", 500, 240, H),
        code("f3", "3 · hot key + suffix: celeb#1 … celeb#4", 500, 360, H), label("l", "goal: spread the busy part", 500, 470, { tone: "reason" })),
      [
        R("Fix 1: pick a better shard key. Hashing user_id spreads Mumbai's users over every shard, because ==the hash ignores the city==.", [appear("f1")]),
        R("Fix 2: split the busy shard into two smaller shards on two machines, so each takes half of its traffic.", [appear("f2")]),
        R("Fix 3, for one very hot key such as a celebrity: add a random suffix, so writes for that key go to celeb#1 to celeb#4 on different shards. ++Reads then gather the four parts++.", [appear("f3")]),
      ], { source: `${G} 6.4 ("Fix:")` }),
    S("c11-build2", "build", "Adding a fifth shard with mod N",
      tb("remap", { hidden: [...REMAP_IDS.flatMap((id) => [cell(String(id), "mod 5"), cell(String(id), "moves?")])] }),
      [
        R("Hash sharding with mod 4 is full, so we add a fifth shard. Now the rule is id mod 5. Take eight ids, 102 to 109, with mod 4 shown.", [mark("col:mod 4")]),
        R("Work out id mod 5 for each. 102 gives 2 both times, 103 gives 3 both times. Every other id gets a new answer.", [appear(...REMAP_IDS.map((id) => cell(String(id), "mod 5")))]),
        R("So ==6 of the 8 ids move== to a different shard. Across many ids, a key stays only 1 time in 5: ++about 80% of the data moves++ for one new machine.", [appear(...REMAP_IDS.map((id) => cell(String(id), "moves?"))), mark(cell("102", "moves?"), cell("103", "moves?"))]),
      ], { source: `${G} 6.4 ("going from 4 to 5 shards moves about 80% of keys (worksheet: 6 of 8 ids moved)"); ids are a new example` }),
    S("c11-name", "name", "Name it: hot partition, rebalancing",
      st(code("a", "hot partition: one shard far busier", 500, 110, H), code("b", "rebalancing: move data to new shards", 500, 230, H),
        code("c", "mod N, 4 → 5: about 80% moves", 500, 340, H), code("d", "consistent hashing: about 1/N moves", 500, 430, { tone: "reason", hidden: true })),
      [
        R("A shard that gets far more traffic than the others is a **hot partition**, also called a hotspot or hot shard. Causes: a celebrity, the newest range, one big city.", [appear("a")]),
        R("Moving data when you add or remove shards is **rebalancing**. With hash mod N, adding one shard moves most of the data.", [appear("b", "c")]),
        R("Block 11 teaches consistent hashing, which ==moves only about 1/N of the keys==. For now remember the contrast.", [appear("d")], YR("mod N badla to lagbhag sab keys hil jaati hain.")),
      ], { source: `${G} 6.4` }),
    S("c11-watch", "watchout", "Watch out: shard last",
      st(code("l1", "1 · index", 500, 60, H), code("l2", "2 · cache", 500, 140, H), code("l3", "3 · read replicas", 500, 220, H),
        code("l4", "4 · bigger machine", 500, 300, H), code("l5", "5 · partition", 500, 380, H), code("l6", "6 · shard (last)", 500, 460, { tone: "trap", hidden: true }),
        label("w", "shards make joins, transactions and changes hard", 500, 540, { tone: "trap", hidden: true })),
      [
        R("A trap in design answers: jumping straight to sharding. The guide's scaling ladder says to climb in this order: add an index, add a cache, add read replicas, buy a bigger machine, partition.", [appear("l1", "l2", "l3", "l4", "l5")]),
        R("!!Shard last!!. Once rows live on different machines, joins and transactions across them are hard, and every change is harder. Shard only when writes or data truly outgrow one leader.", [appear("l6", "w")]),
      ], { source: `${G} 6.4 ("Scaling ladder")` }),
    S("c11-check", "check", "Check: name the uneven shard",
      st(box("s1", "shard A · very busy", 300, 260, { tone: "trap" }), box("s2", "shard B · quiet", 700, 260)),
      [R("From the milestone quiz, with the instructor's key.")],
      { source: "Portal: System Design Milestone Q24", check: {
        prompt: "A system uses database sharding but experiences uneven load because some users generate significantly more traffic than others. This problem is called:",
        options: ["Cache Hit", "Strong Consistency", "Data Replication", "Hot Partition"],
        answer: 3,
        why: "When a few heavy users or keys live on one shard, that shard receives far more requests than the rest. That shard is a hot partition. Fixes include a better shard key, splitting the shard, or a suffix on hot keys.",
        wrong: { 0: "A cache hit is finding data in the cache. It names a good event, not an uneven load.", 1: "Strong consistency is about every read seeing the latest write (block 11), not about load.", 2: "Replication keeps copies of the same data. The problem here is one part getting too much traffic." },
      } }),
    S("c11-exam", "exam", "Exam line: hotspots and rebalancing",
      st(code("e1", "uneven shard → hot partition", 500, 160), code("e2", "hash % N, N → N+1: nearly all move", 500, 260), code("e3", "consistent hashing: about 1/N", 500, 360)),
      [
        R("[[MCQ forms: uneven load across shards → hot partition. hash(key) % N and a node is added → nearly all keys are remapped.]]"),
        R("[[Written form: fix a hotspot with a better shard key, splitting the hot shard, or a suffix on hot keys.]] Mention consistent hashing for rebalancing; block 11 shows the ring."),
      ], { source: "Milestone Q24, Q25; Guide HLD 6.4" }),
  ]);

// ===== c12 · Recap =====
C("c12", "Recap and the exam card",
  "Indexes speed reads and slow writes; replicas scale reads and cause lag bugs; shards scale writes and cause hotspots.",
  [
    S("c12-recap1", "recap", "Recap: choosing and indexing",
      st(code("r1", "money, orders → SQL (transactions)", 500, 90), code("r2", "document · key-value · wide-column · graph", 500, 190),
        code("r3", "index: about log₂ N, not N", 500, 290), code("r4", "+1 write per index", 500, 390), code("r5", "(status, created_at): status first", 500, 490)),
      [R("Pick SQL when data needs transactions and joins: money, orders, bookings. Pick a NoSQL family by shape: document for varying fields, key-value for lookups with expiry, wide-column for huge write streams, graph for friends-of-friends. A B-tree index finds a row in a few levels instead of a full scan, but every write must update every index. A composite index helps its leftmost column first.")]),
    S("c12-recap2", "recap", "Recap: copies and splits",
      st(code("r1", "writes → leader; reads → followers", 500, 90), code("r2", "lag → read your own writes from leader", 500, 190),
        code("r3", "async: fast, crash can lose writes", 500, 290), code("r4", "range: hot newest · hash: range → all", 500, 390), code("r5", "Practice Bank A.29 · A.30 · A.31", 500, 490, { tone: "exam" })),
      [R("Replicas scale reads, not writes; lag causes the vanishing edit, so read your recent writes from the leader. Async is fast but can lose writes. Shards scale writes: range keeps range queries local but heats the newest shard; hash spreads evenly. The Practice Bank patterns are A.29, A.30 and A.31; the three PDFs (Portable Document Format books) are linked on the finish screen.")]),
    S("c12-exam", "exam", "Exam card: what the paper asks from this block",
      st(code("a", "Demo Q13: insert updates each index", 500, 90), code("b", "written Q7: leader, lag, bug, fix", 500, 190, H),
        code("c", "composite · B-tree · sync/async", 500, 290, H), code("d", "range → hash · hot partition", 500, 390, H),
        code("e", "diagram: DB choice + a reason", 500, 490, H)),
      [
        R("[[MCQ: too many indexes tax every write (Demo Q13).]] Expect B-tree levels, composite index order, who accepts writes, and the lagging-follower symptom too.", [appear("c")]),
        R("[[Written Q7: define leader–follower replication, define lag, give the vanishing-edit bug, and the fix.]]", [appear("b")]),
        R("[[Sharding MCQs: range → hash and its cost; uneven load = hot partition.]] In the diagram question, every database choice needs its reason.", [appear("d", "e")]),
      ], { source: "Guide HLD 6; Practice Bank A.29–A.31" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // earlier blocks (reminded in plain words at first use; exempt from the Name-it rule)
  "DB": "Database: a program that stores data on disk and finds it again on request.",
  "TTL": "Time to live: how long a stored value stays before it expires (block 08).",
  "SPOF": "Single point of failure: one part whose failure stops the whole system (HLD 2–3).",
  "cache": "A fast store, usually in memory, that keeps copies of hot data so the database is asked less (block 08).",
  "load balancer": "A component that spreads incoming requests across several servers (block 07).",
  "CDN": "Content delivery network: edge servers near users that keep copies of static files (block 09).",
  "LRU": "Least recently used: a cache eviction rule that removes the item untouched for the longest time (block 08).",
  "OTP": "One-time password: a short code sent to your phone that expires after a few minutes.",
  "ACID": "Atomicity, Consistency, Isolation, Durability: the four promises of a database transaction (block 11).",
  "consistent hashing": "A way to place keys and servers on a ring so that adding or removing a server moves only about 1/N of the keys (block 11).",
  // this block
  "relational database": "A database that stores data in tables of rows and fixed columns and links them by ids (PostgreSQL, MySQL).",
  "SQL": "Structured Query Language: the language for asking a relational database questions, e.g. SELECT * FROM orders WHERE id = 81.",
  "schema": "The fixed set of columns (and their types) a table must have, decided before data goes in.",
  "join": "Combining rows of two tables on a shared id, e.g. orders with their buyer's city.",
  "transaction": "A group of steps that all happen or none happen, e.g. a transfer that debits and credits together.",
  "NoSQL": "'Not only SQL': stores with flexible records, built to spread over many machines. Four families: document, key-value, wide-column, graph.",
  "document store": "A NoSQL store where each record is a self-contained document of fields that can differ (MongoDB).",
  "key-value store": "A NoSQL store that looks up a value by its exact key, often with an expiry (Redis, DynamoDB).",
  "wide-column store": "A NoSQL store built for massive write streams and time series (Cassandra).",
  "graph database": "A database that stores entities as nodes and relationships as edges, so multi-hop queries are cheap (Neo4j).",
  "full table scan": "Reading every row of a table to find matches: N rows, up to N checks.",
  "index": "A sorted helper structure on a column that lets the database jump to matching rows, like the list at the back of a textbook.",
  "B-tree": "The usual index structure: a balanced tree of boxes holding many sorted keys; a lookup steps down a few levels (about log₂ N comparisons).",
  "write-heavy": "A table that receives many inserts, updates or deletes per second.",
  "query optimiser": "The part of the database that decides how to run a request, e.g. which index to use.",
  "composite index": "One index on two or more columns together, sorted by the first, then by the next inside it.",
  "leftmost column": "The first column of a composite index. The index helps only requests that use it.",
  "replication": "Keeping copies of a database on several machines.",
  "leader": "The one copy (primary) that accepts every write and streams changes to the followers.",
  "follower": "A copy that receives the leader's changes and serves reads (a read replica, secondary).",
  "replica": "Any copy of the database kept by replication.",
  "failover": "Promoting a follower to leader when the leader dies.",
  "replication lag": "The delay before a follower has a write the leader already has: milliseconds, seconds under load.",
  "read-your-writes": "Read-after-write consistency: a user always sees their own changes. Fix for lag: read your recent writes from the leader.",
  "monotonic reads": "A refresh never shows older data than the previous read. Kept by sticking a user to one replica.",
  "asynchronous replication": "The leader replies 'saved' first and copies later: fast writes, but a crash can lose recent writes.",
  "synchronous replication": "The leader waits for a follower to confirm before replying 'saved': no loss, slower writes.",
  "partitioning": "Dividing a big table into smaller parts.",
  "sharding": "Putting the parts of a table on different database servers to spread storage and write load.",
  "shard": "One part of a sharded table, on its own database server.",
  "shard key": "The column whose value decides which shard a row goes to.",
  "scatter-gather": "A request that must ask every shard and merge the answers.",
  "range-based sharding": "Each shard holds a range of the key (ids 1–1M, A–M, dates). Range queries stay local; the newest range gets hot.",
  "hash-based sharding": "shard = hash(key) mod N. Even spread; range queries hit every shard; changing N moves most keys.",
  "directory-based sharding": "A lookup table (or a split by city or region) says where each key lives. Flexible, but the lookup can be a bottleneck.",
  "hot partition": "A shard that gets far more traffic than the others (a celebrity, the newest range, one big city). Also hotspot.",
  "rebalancing": "Moving data between shards when shards are added or removed.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "HLD 6 · Databases", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
