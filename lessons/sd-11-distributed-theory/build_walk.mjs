// Generates walk.json for System Design block 11, distributed-systems theory (walkthrough v2).
// Edit this file, then run:  node lessons/sd-11-distributed-theory/build_walk.mjs
// and check with:            node lessons/sd-11-distributed-theory/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Ring stages place servers and keys on a circle from their ring position 0–99 (see RING).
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
const unmark = (...ids) => ({ do: "unmark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });

const YR = (s) => "Yaad rakho: " + s;

// ---------- the ring ----------
// Ring positions run 0–99 clockwise from the top. A key belongs to the first server at or
// after its position, going clockwise (wrapping past 99 to 0). verify_walk.mjs recomputes this.
export const RING = {
  cx: 330, cy: 300, rs: 225, rk: 135,
  servers: { A: 10, B: 35, C: 60, D: 85 },
  added: { E: 50 },
  keys: [5, 20, 30, 45, 55, 70, 80, 92],
  // uneven ring (one point per server) and the same three servers with 3 virtual nodes each
  uneven: { A: 10, B: 20, C: 60 },
  vnodes: [["A", 10], ["B", 20], ["C", 33], ["B", 45], ["A", 55], ["C", 67], ["B", 78], ["A", 90], ["C", 99]],
  // mod-N example: hashes 22–29 (ids 1–8 would move only 5 of 8; see walk-plan.md)
  modKeys: [22, 23, 24, 25, 26, 27, 28, 29],
};
const pt = (p, r) => {
  const t = (2 * Math.PI * p) / 100;
  return [Math.round(RING.cx + r * Math.sin(t)), Math.round(RING.cy - r * Math.cos(t))];
};
const circDist = (a, b) => Math.min(Math.abs(a - b), 100 - Math.abs(a - b));
// dots every 5 units on the server circle, skipping spots taken by servers; "0" marks the top
const dots = (taken, pre = "dot") => {
  const out = [];
  for (let p = 0; p < 100; p += 5) {
    if (taken.some((s) => circDist(s, p) < 5)) continue;
    const [x, y] = pt(p, RING.rs);
    out.push(label(`${pre}${p}`, p === 0 ? "0" : "·", x, y, { tone: "muted" }));
  }
  return out;
};
const server = (id, name, p, o = {}) => { const [x, y] = pt(p, RING.rs); return chip(id, name, x, y, o); };
const keyChip = (p, o = {}) => { const [x, y] = pt(p, RING.rk); return chip(`k${p}`, String(p), x, y, o); };
const centre = (t = "clockwise ↻") => label("centre", t, RING.cx, RING.cy, { tone: "muted" });

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const rowIds = (name, ...heads) => heads.flatMap((h) => [h, ...tables[name].cols.map((c) => `${h}:${c}`)]);
const colCells = (name, col) => tables[name].rows.map((r) => `${r.head}:${col}`);

T("cap", ["choose", "because"], [
  ["Bank ledger", "CP", "wrong balance: unacceptable"],
  ["Likes, views", "AP", "off by a few: harmless"],
  ["Seats, sale stock", "CP", "one item, one buyer"],
  ["Feed, reviews, DNS", "AP", "slightly old is fine"],
  ["Login, password", "CP", "a ban applies everywhere"],
  ["Delete a post", "lean CP", "must stop showing"],
], { corner: "feature" });
T("modn", ["% 4", "% 5", "moves?"], RING.modKeys.map((k) => [String(k), String(k % 4), String(k % 5), k % 4 === k % 5 ? "stays" : "moves"]), { corner: "hash" });
T("acidbase", ["ACID", "BASE"], [
  ["promise", "all or nothing", "answers now"],
  ["reads", "latest value", "may be stale"],
  ["found in", "SQL databases", "NoSQL stores"],
  ["use for", "banking, orders", "feeds, likes"],
], { corner: "" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Guide HLD 7";

// two-site picture shared by c01 and c02
const twoSites = (l, r, o = {}) => [
  box("n1", l, 230, 300, { w: 220 }), box("n2", r, 770, 300, { w: 220 }),
  code("v1", o.v1 ?? "balance ₹500", 230, 400), code("v2", o.v2 ?? "balance ₹500", 770, 400),
  label("link", o.link ?? "network link", 500, 300),
];

// ===== c01 · Many machines, one network =====
C("c01", "Many machines, one network",
  "A partition question describes a cut link, a lost phone line or a firewall between two nodes that are both still running.",
  [
    S("c01-why", "why", "Why big apps keep copies in many places",
      st(box("one", "one machine", 500, 160), label("one-l", "the whole country uses it", 500, 225, { tone: "trap", hidden: true }),
        twoSites("Mumbai copy", "Delhi copy", { link: "" }).map((e) => ({ ...e, hidden: true }))),
      [
        R("Picture a wallet app that keeps every balance on one machine. If that machine dies, nobody can pay. One machine also cannot answer a whole country at once.", [appear("one-l")]),
        R("So big apps keep ==copies of the same data on several machines==, often in different cities. You met these copies in block 10 as replicas. ++More copies means more readers served and no single machine whose failure stops everything.++", [hide("one", "one-l"), appear("n1", "n2", "v1", "v2")]),
      ], { source: `${G} intro; block 10 (replication)` }),
    S("c01-build", "build", "The copies talk over a network, and the network can break",
      st(twoSites("Mumbai copy", "Delhi copy"), label("cut", "✗ link cut", 500, 220, { tone: "trap", hidden: true }),
        chip("user", "Delhi user: pay ₹200", 770, 140, H)),
      [
        R("The two copies stay equal by sending every change across the network link between them. A change made in Mumbai travels to Delhi a moment later.", [trace("n1", "link", "n2"), mark("link")]),
        R("Now a cable is cut or a router fails. ==Both machines are still running== and still reach their own users. They just cannot reach each other.", [appear("cut"), unmark("link"), tone("trap", "link")]),
        R("A Delhi user pays ₹200. Delhi's copy changes; Mumbai never hears. ++The two copies now disagree++, and each still answers its own users.", [appear("user"), set("v2", "balance ₹300"), tone("look", "v2")]),
      ], { source: `${G} 7.1 (bank branches losing the phone line)` }),
    S("c01-name", "name", "Name it: distributed system, node, network partition",
      st(box("n1", "node", 230, 300, { w: 220, hidden: true }), box("n2", "node", 770, 300, { w: 220, hidden: true }), label("cut", "✗ cannot talk", 500, 300, { tone: "trap", hidden: true }),
        text("def", "both nodes up · each serves its own users · no messages between them", 500, 470, H)),
      [
        R("A **distributed system** keeps data and work on many machines that cooperate over a network. Each machine in it is a **node**.", [appear("n1", "n2")]),
        R("When nodes are running but cannot talk to each other, that is a **network partition**. ++It is not a crash: both halves keep working, so their data can drift apart.++", [appear("cut", "def")], YR("partition = dono zinda hain, bas baat nahi ho rahi.")),
      ], { source: `${G} 7.1` }),
    S("c01-watch", "watchout", "Watch out: a partition is not a dead server",
      st(box("crash", "crashed node", 250, 250, { w: 240, tone: "muted" }), label("crash-l", "answers nobody", 250, 330),
        box("part", "partitioned node", 750, 250, { w: 260 }), label("part-l", "still answers its clients", 750, 330, { tone: "look" }),
        text("fw", "firewall blocks traffic between two running DB nodes", 500, 480, { tone: "trap", hidden: true })),
      [
        R("A crashed node answers nobody, so it cannot give a wrong answer. A partitioned node ==keeps answering its own clients==. That is exactly why partitions are the hard case.", []),
        R("The paper disguises a partition. A !!firewall rule between two running database (DB) nodes!! is a partition too, even though no cable is cut.", [appear("fw")]),
      ], { source: "Portal: SDSE Quiz Contest Q9" }),
    S("c01-exam", "exam", "Exam line: spot the partition",
      st(code("e1", "cable cut · router down · firewall rule", 500, 200), code("e2", "both sides up, cannot talk", 500, 320, { tone: "look" })),
      [
        R("[[MCQs describe a partition in many costumes: a cut link, a lost phone line between bank branches, a firewall between two DB nodes.]] Whatever the costume, check two things.", []),
        R("Are both sides still running and serving their users? Can they no longer exchange messages? If yes to both, you are looking at a network partition, and the next question is what each side should do.", [mark("e2")]),
      ], { source: "Practice Bank A.32" }),
  ]);

// ===== c02 · CAP =====
const capStage = (extra = []) => st(
  box("n1", "Node 1", 230, 300, { w: 200 }), box("n2", "Node 2", 770, 300, { w: 200 }),
  code("v1", "x = 5", 230, 400), code("v2", "x = 5", 770, 400),
  label("link", "link", 500, 300),
  chip("w", "write x = 7", 230, 160, H), chip("r", "read x", 770, 160, H), extra);
C("c02", "CAP: consistency or availability during a partition",
  "State CAP as: during a network partition a distributed store keeps consistency (CP) or availability (AP), not both; P is not optional.",
  [
    S("c02-why", "why", "One read, two honest answers",
      capStage([label("cut", "✗ cut", 500, 230, { tone: "trap", hidden: true })]),
      [
        R("Both nodes hold x = 5. The link is cut. Now a client writes x = 7 on Node 1. Node 2 never hears about it.", [appear("w", "cut"), set("v1", "x = 7"), tone("look", "v1")]),
        R("A second client asks Node 2 for x. ==Node 2 knows it might be behind==, but it cannot check. What should it do? ++There are only two honest options, and every distributed database must pick one.++", [appear("r"), mark("n2")]),
      ], { source: `${G} 7.1` }),
    S("c02-picture", "picture", "Picture it: two bank branches lose their phone line",
      st(box("b1", "Branch 1", 250, 250, { w: 200 }), box("b2", "Branch 2", 750, 250, { w: 200 }), label("cut", "✗ phone line down", 500, 250, { tone: "trap" }),
        code("o1", "refuse until the line is back", 500, 400, H), code("o2", "allow, risk a wrong balance", 500, 480, H)),
      [
        R("Two branches of one bank share your account. Their phone line goes down. You walk into Branch 2 to withdraw money.", []),
        R("Branch 2 can ==refuse until the line is back==: safe, but you leave empty-handed. Or it can pay you and ++risk the balance going wrong++ if you also withdrew at Branch 1.", [appear("o1", "o2")], YR("line kati to ya mana karo, ya risk lo. Teesra raasta nahi.")),
      ], { source: `${G} 7.1 (analogy)` }),
    S("c02-build", "build", "Option 1 refuses, option 2 answers old data",
      capStage([label("cut", "✗ cut", 500, 230, { tone: "trap" }),
        code("cp", "error: try again later", 770, 500, { tone: "trap", hidden: true }),
        code("ap", "x = 5 (old)", 770, 500, { tone: "look", hidden: true })]),
      [
        R("Node 1 has x = 7, Node 2 still has x = 5, and Node 2 gets a read.", [appear("w", "r"), set("v1", "x = 7")]),
        R("Option 1: Node 2 ==returns an error==. The client gets no answer, but it never gets a wrong one. Correct data, lost service on that side.", [appear("cp")]),
        R("Option 2: Node 2 answers with what it has, x = 5. The client is served, but ++the value is old++. Service kept, correctness lost for a while.", [hide("cp"), appear("ap")]),
      ], { source: `${G} 7.1` }),
    S("c02-name1", "name", "Name it: the CAP theorem",
      st(code("c", "C  every read gets the latest write (or an error)", 500, 160, H), code("a", "A  every request gets a non-error answer", 500, 260, H),
        code("p", "P  keeps working while the network is split", 500, 360, H)),
      [
        R("The **CAP theorem** is about three properties. **Consistency**: every read gets the latest write, or an error. Option 1 kept it.", [appear("c")]),
        R("**Availability**: every request gets a non-error answer, maybe old. Option 2 kept it. **Partition tolerance**: the system keeps working while the network is split.", [appear("a", "p")]),
        R("So CAP stands for Consistency, Availability and Partition tolerance. The theorem: when a partition happens, a distributed store can keep only one of C and A.", []),
      ], { source: `${G} 7.1 (statement)` }),
    S("c02-name2", "name", "Name it: CP and AP",
      st(box("cp", "CP: refuse, stay correct", 270, 250, { w: 340, hidden: true }), box("ap", "AP: answer, maybe stale", 730, 250, { w: 340, hidden: true }),
        text("np", "no partition → you get both C and A", 500, 420, H)),
      [
        R("Real networks do split, so partition tolerance is not optional. The real choice is between two pairs of letters. **CP** (Consistency + Partition tolerance) refuses during a split. **AP** (Availability + Partition tolerance) answers, maybe stale.", [appear("cp", "ap")]),
        R("CAP is only about the time of a partition. ++When the network is healthy, a system gives both consistency and availability.++", [appear("np")]),
      ], { source: `${G} 7.1` }),
    S("c02-watch", "watchout", "Watch out: the choice is C or A, never “C or P”",
      st(code("ok", "choose: Consistency or Availability", 500, 220, { tone: "look" }), code("bad", "choose: Consistency or Partition tolerance", 500, 340, { tone: "trap", hidden: true })),
      [
        R("A milestone MCQ asked which two properties a system must choose between during a partition. The right pair is ==Consistency and Availability==.", []),
        R("The trap option says !!Consistency and Partition tolerance!!. P is the situation you are in, not a prize you give up. During a partition you already need P; you pick C or A.", [appear("bad")]),
      ], { source: "Portal: System Design Milestone Q11" }),
    S("c02-check", "check", "Check: the wallet that refuses",
      capStage([label("cut", "✗ cut", 500, 230, { tone: "trap" })]),
      [R("A real placement question. Ask yourself: during the split, did it stay correct or stay answering?")],
      { check: {
        prompt: "During a network partition, the wallet service refuses transactions rather than risk a wrong balance. Which choice is it making?",
        options: ["CP", "AP", "CA", "BASE"],
        answer: 0,
        why: "Refusing requests keeps every copy correct and gives up availability while the network is split. Keeping Consistency during a Partition is CP. Money is the classic CP case: a wrong balance is worse than a short outage.",
        wrong: { 1: "AP would keep accepting transactions on both sides and risk a wrong balance. The wallet did the opposite.", 2: "CA is not a choice during a partition: partition tolerance is not optional, so the real options are CP and AP.", 3: "The fourth option is not a CAP choice at all: it names a family of availability-first databases, taught later in this block. Refusing is the strict, consistency-first behaviour." },
      }, source: "Portal: Contest Placement Q7" }),
    S("c02-exam", "exam", "Exam line: stating CAP",
      st(code("e1", "partition → keep C (CP) or A (AP)", 500, 220), code("e2", "P is not optional", 500, 320)),
      [
        R("[[Write CAP like this: in a distributed data store, when a network partition happens, you can keep consistency or availability, not both.]] [[P is not optional, so the real choice is CP or AP.]]", []),
        R("Then define C and A in one line each. That definition earns the first mark of written Q8.", [mark("e1")]),
      ], { source: "Demo written Q8; Practice Bank A.32" }),
  ]);

// ===== c03 · Choosing CP or AP per feature =====
const capRows = tables.cap.rows.map((r) => r.head);
C("c03", "Choosing CP or AP, feature by feature",
  "Money, stock, seats and login → CP; likes, views, feeds and reviews → AP. Always give the reason: is a wrong answer or no answer worse?",
  [
    S("c03-why", "why", "Not one choice for the whole app",
      st(code("q", "Which is worse here: a wrong answer or no answer?", 500, 250), chip("cp", "wrong is worse → CP", 280, 380, H), chip("ap", "no answer is worse → AP", 720, 380, H)),
      [
        R("One app has many features, and each feature makes its own CAP choice. A banking app's balance and its promo banner do not need the same rule.", []),
        R("Ask one question per feature: ==which is worse, a wrong answer or no answer?== ++If a wrong answer hurts someone, choose CP. If an outage hurts more, choose AP.++", [appear("cp", "ap")]),
      ], { source: `${G} 7.1 (table)` }),
    S("c03-build", "build", "Building the CP / AP table",
      tb("cap", { hidden: capRows.flatMap((h) => rowIds("cap", h)) }),
      [
        R("Bank ledger: a wrong balance is unacceptable, so CP. Likes: showing 1,203 instead of 1,205 for a few seconds harms nobody, so AP.", [appear(...rowIds("cap", capRows[0], capRows[1]))]),
        R("Seats and flash-sale stock: one item, one buyer, so CP. Feed, reviews and DNS (Domain Name System): slightly old is fine, so AP.", [appear(...rowIds("cap", capRows[2], capRows[3]))]),
        R("Login and passwords: a ban must apply everywhere, so CP. Deleting a post leans CP: a deleted post must stop showing.", [appear(...rowIds("cap", capRows[4], capRows[5]))], YR("paisa, stock, seat, login → C. Likes, views, feed → A.")),
      ], { source: `${G} 7.1 (CP/AP table)` }),
    S("c03-name", "name", "The rule of thumb",
      st(box("c", "CP: money · stock · seats · login", 500, 200, { w: 520 }), box("a", "AP: likes · views · feeds · reviews", 500, 330, { w: 520 }),
        text("w", "the reason earns the mark, not just the letters", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Every CAP question in this course fits this rule. ==Money, stock, seats and login go CP==. Likes, views, feeds and reviews go AP.", [mark("c")]),
        R("In the paper, ++always add the reason++: for CP, a wrong value would hurt someone; for AP, a slightly old value harms nobody and the app must stay up.", [appear("w")]),
      ], { source: "Guide p9 elimination rules" }),
    S("c03-check", "check", "Check: both nodes keep accepting",
      st(box("n1", "DB node 1", 230, 280, { w: 200 }), box("n2", "DB node 2", 770, 280, { w: 200 }), label("fw", "firewall", 500, 280, { tone: "trap" }),
        label("l1", "accepts writes", 230, 360), label("l2", "accepts writes", 770, 360)),
      [R("A real quiz contest question. Look at what both nodes do while they cannot see each other.")],
      { check: {
        prompt: "You add a firewall rule that blocks all traffic between two running database nodes, leaving both powered on and serving their own clients. Each node now reports the other as unreachable, yet both keep accepting writes. The configuration is behaving as:",
        options: ["AP", "CP", "CA", "A design that has lost partition tolerance and can no longer function at all"],
        answer: 0,
        why: "The firewall creates a partition. Both nodes keep answering instead of refusing, and accept that their copies will drift apart. Answering during a partition at the cost of consistency is the availability-first side: AP.",
        wrong: { 1: "CP would make at least one side refuse writes so the copies cannot disagree. Here both sides accept.", 2: "CA is not available during a partition, and this is a partition.", 3: "The system is clearly still working on both sides; it is tolerating the partition by choosing availability." },
      }, source: "Portal: SDSE Quiz Contest Q9" }),
    S("c03-exam", "exam", "Written Q8: CAP for a ledger and a likes counter",
      st(text("q", "Q8. State CAP. Banking ledger vs likes counter: which two, and why?", 500, 60, { tone: "muted" }),
        text("s1", "1 Definition: C, A, P; at most two; P is unavoidable", 500, 160, H),
        text("s2", "2 How: during a partition choose C (refuse) or A (answer)", 500, 250, H),
        text("s3", "3 Example: ledger → CP (no wrong balance); likes → AP", 500, 340, H),
        text("s4", "4 Trade-off: CP loses uptime; AP shows stale counts", 500, 430, H)),
      [
        R("[[Step 1, definition: a distributed store can guarantee at most two of Consistency, Availability and Partition tolerance.]]", [appear("s1")]),
        R("Step 2, how it works: partitions are unavoidable, so during one the choice is C (refuse or delay) or A (answer, maybe stale).", [appear("s2")]),
        R("Step 3, examples: the banking ledger is CP, since balances must never be wrong. The likes counter is AP: a count off by a few harms no one.", [appear("s3")]),
        R("Step 4, trade-off: CP rejects some requests during the split; AP lets replicas converge later.", [appear("s4")]),
      ], { source: "Demo written Q8; Practice Bank Part B model answer" }),
  ]);

// ===== c04 · Two edge cases: one machine, and majority quorum =====
const reps = [["r1", 140], ["r2", 290], ["r3", 440], ["r4", 640], ["r5", 790]];
C("c04", "Edge cases: one machine, and majority quorum",
  "One server with one database: no partition, so no CAP trade-off. Five replicas with majority 3: in a 3 | 2 split the 3 keep working and the 2 refuse.",
  [
    S("c04-why", "why", "Two cases the revision quiz loves",
      st(box("one", "1 app + 1 DB", 280, 280, { w: 240 }), box("five", "5 copies that vote", 720, 280, { w: 260 }), label("q", "?", 280, 370), label("q2", "?", 720, 370)),
      [
        R("CAP tells you what to do when copies are split apart. Two exam cases test whether you really understand that sentence.", []),
        R("First: a small app with ==one server and one database==. Second: a system with five copies that changes a value only when most of them agree. ++Each one bends the CP-or-AP answer in its own way.++", [mark("one", "five")]),
      ], { source: "Portal: DB Sharding and Distributed Revision Q1, Q2" }),
    S("c04-build1", "build", "One machine: nothing to split",
      st(box("app", "attendance app", 300, 280, { w: 240 }), box("db", "one database", 700, 280, { w: 240 }),
        text("no", "no second copy → nothing can drift apart", 500, 430, H)),
      [
        R("A college attendance app runs on exactly one server with one database. Every read and write goes to the same single copy.", [arrow("app", "db")]),
        R("A partition splits copies apart. Here ==there is no second copy== to split from. The theorem is about distributed systems; ++with one copy, CAP forces no trade-off at all++.", [appear("no")]),
      ], { source: `${G} 7.1 (edge case 1)` }),
    S("c04-build2", "build", "Five copies: a 3 | 2 split",
      st(reps.map(([id, x], i) => box(id, `copy ${i + 1}`, x, 260, { w: 130 })), label("cut", "✗", 540, 260, { tone: "trap", hidden: true }),
        code("g3", "3 of 5 agree → accept ✓", 290, 400, { tone: "look", hidden: true }), code("g2", "2 of 5 → refuse ✗", 715, 400, { tone: "trap", hidden: true })),
      [
        R("A metro-card system keeps five copies of each balance. It changes a balance only when ==more than half==, so at least 3 of 5, agree.", []),
        R("A partition splits them into a group of 3 and a group of 2. The left group has 3 votes. That is enough, so it keeps accepting changes.", [appear("cut", "g3")]),
        R("The right group can collect only 2 votes, which is not more than half. It refuses. ++Two groups can never both have more than half++, so the balances never disagree.", [appear("g2")]),
      ], { source: `${G} 7.1 (edge case 2)` }),
    S("c04-name", "name", "Name it: majority quorum",
      st(code("f", "majority of N = ⌊N / 2⌋ + 1", 500, 200), code("n5", "N = 5 → 3", 500, 300), code("n3", "N = 3 → 2", 500, 380)),
      [
        R("A **majority quorum** means a change counts only when more than half the copies agree. For 5 copies that is 3; for 3 copies it is 2.", [mark("n5")]),
        R("During a partition only one side can hold a majority. That side keeps working; the other refuses. ++This is how CP systems stay correct and still stay partly available.++", [], YR("5 mein se 3 = majority. Chhota group mana karega.")),
      ], { source: `${G} 7.1; Practice Bank A.32` }),
    S("c04-watch", "watchout", "Watch out: the single server is not “forced to be CA”",
      st(code("ok", "None: no partition to tolerate", 500, 220, { tone: "look" }), code("bad", "It must be CA, the only combination …", 500, 340, { tone: "trap", hidden: true })),
      [
        R("The quiz asked which CAP trade-off the one-server attendance app is forced to make. The best answer is ==none, because there is no partition to tolerate==.", []),
        R("The near miss says !!it must be CA!!. Some books do call a single machine “CA”, but nothing forces a choice: the trade-off only exists when copies can be split.", [appear("bad")]),
      ], { source: "Portal: DB Sharding and Distributed Revision Q1" }),
    S("c04-check", "check", "Check: the metro card",
      st(reps.map(([id, x], i) => box(id, `copy ${i + 1}`, x, 280, { w: 130 })), label("cut", "✗", 540, 280, { tone: "trap" })),
      [R("A real revision quiz question. Count the votes on each side.")],
      { check: {
        prompt: "A metro-card system keeps 5 replicas of each balance and changes a balance only when a majority of replicas agree. A partition splits the replicas into a group of 3 and a group of 2. What happens?",
        options: [
          "The group of 3 keeps accepting changes and the group of 2 refuses them",
          "The group of 2 is promoted because it has fewer machines to coordinate",
          "Both groups keep accepting changes and merge their results after the partition heals",
          "Both groups refuse all changes until the partition heals and all five replicas can reach each other again",
        ],
        answer: 0,
        why: "A majority of 5 is 3. The group of 3 can still gather 3 agreeing replicas, so it keeps working. The group of 2 cannot reach a majority, so it refuses. Only one side can ever hold a majority, so balances never conflict.",
        wrong: { 1: "Fewer machines is not an advantage: 2 of 5 is not a majority, so that group must refuse.", 2: "Both sides accepting is AP behaviour, and the majority rule exists to prevent exactly that.", 3: "The group of 3 still has a majority, so the system stays partly available. Only the minority refuses." },
      }, source: "Portal: DB Sharding and Distributed Revision Q2" }),
    S("c04-exam", "exam", "Exam line: the two edge cases",
      st(code("e1", "1 server + 1 DB → no trade-off", 500, 220), code("e2", "5 replicas, 3 | 2 → 3 accept, 2 refuse", 500, 320)),
      [
        R("[[One server with one database: no partition can happen, so CAP forces no trade-off.]] Pick “none” over “must be CA”.", []),
        R("[[Majority quorum: count votes. The side with more than half keeps working, the other side refuses.]] For 5 copies the magic number is 3.", [mark("e2")]),
      ], { source: "Practice Bank A.32 (other forms)" }),
  ]);

// ===== c05 · Strong vs eventual consistency =====
const lf = (o = {}) => [
  box("ld", "leader", 200, 300, { w: 180 }), box("f1", "follower 1", 720, 200, { w: 200 }), box("f2", "follower 2", 720, 400, { w: 200 }),
  code("vl", "x = 7", 200, 400), code("v1", o.v1 ?? "x = 5", 900, 200, { w: 120 }), code("v2", o.v2 ?? "x = 5", 900, 400, { w: 120 }),
];
C("c05", "Strong vs eventual consistency",
  "Strong: after a write completes, every reader sees it (slower, less available). Eventual: copies may differ for a while but converge (fast, may be stale).",
  [
    S("c05-why", "why", "After a write, when does everyone see it?",
      st(lf()),
      [
        R("Recall leader and followers from block 10. A write of x = 7 lands on the leader. The followers still say x = 5 until the change reaches them.", [mark("vl")]),
        R("So when should the leader tell the user “saved”? ==Before the followers have it, or after?== That one timing choice decides what every later reader sees.", [arrow("ld", "f1"), arrow("ld", "f2")]),
      ], { source: `${G} 7.2; block 10 (replication)` }),
    S("c05-picture", "picture", "Picture it: a phone call vs a WhatsApp group",
      st(chip("call", "phone call", 270, 250), chip("wa", "WhatsApp group", 730, 250),
        label("cl", "everyone hears it at once", 270, 330), label("wl", "everyone sees it… eventually", 730, 330)),
      [
        R("On a live phone call, everyone hears your words at the same moment. Nobody can hear an older version.", [mark("call")]),
        R("In a WhatsApp group, the message reaches each phone when it gets signal. For a while some phones show it and some do not. ++If nobody sends anything new, all phones end up showing the same chat.++", [mark("wa")], YR("call = sab ek saath; WhatsApp = sab ko, thodi der mein.")),
      ], { source: `${G} 7.2 (analogy)` }),
    S("c05-build", "build", "Wait for the copies, or answer at once",
      st(lf(), chip("ok", "“saved” ✓", 200, 170, H), label("t", "", 450, 520, { w: 420 })),
      [
        R("Way 1: the leader ==waits until both followers have x = 7==, then says “saved”. Every reader, anywhere, now sees 7. Writes are slower, and if a follower is unreachable the write must wait or fail.", [arrow("ld", "f1"), arrow("ld", "f2"), set("v1", "x = 7"), set("v2", "x = 7"), appear("ok"), set("t", "way 1: wait, then answer")]),
        R("Way 2: the leader says “saved” at once and ships the change later. Writes are fast, but for a short time ++a reader on a follower can still get x = 5++.", [set("v1", "x = 5"), set("v2", "x = 5"), tone("trap", "v1", "v2"), set("t", "way 2: answer now, copy later")]),
      ], { source: `${G} 7.2` }),
    S("c05-name", "name", "Name it: strong and eventual consistency",
      st(box("s", "strong: every reader sees the write", 500, 200, { w: 540 }), box("e", "eventual: copies converge later", 500, 330, { w: 540 }),
        text("how", "single leader · synchronous copies · quorum reads  vs  asynchronous copies", 500, 460, H)),
      [
        R("Way 1 is **strong consistency**: once a write completes, every reader sees it. It is slower and less available.", [mark("s")]),
        R("Way 2 is **eventual consistency**: copies may differ for a while, but if writes stop they all converge. Fast and available, ++but a reader can see stale data++.", [appear("how")]),
      ], { source: `${G} 7.2` }),
    S("c05-check", "check", "Check: choosing availability",
      st(box("n", "AP system during a failure", 500, 250, { w: 420 }), label("l", "it keeps answering", 500, 340)),
      [R("A real milestone question. Think about what an always-answering node may hand back.")],
      { check: {
        prompt: "A system chooses Availability over Consistency during a network failure. Which behaviour is expected?",
        options: ["The system stops responding", "Requests may return stale data", "Data remains fully synchronized", "Transactions stop completely"],
        answer: 1,
        why: "Choosing availability means every node keeps answering from its own copy, even when that copy has missed recent writes. So responses can be stale for a while, and the copies converge later: eventual consistency.",
        wrong: { 0: "Stopping is what a consistency-first (CP) system does on the cut-off side, not an availability-first one.", 2: "Fully synchronized data during a failure needs coordination, which is the consistency choice.", 3: "Refusing transactions is the CP behaviour. AP keeps accepting them." },
      }, source: "Portal: System Design Milestone Q22" }),
    S("c05-exam", "exam", "Exam line: strong vs eventual",
      st(code("e1", "strong = latest, slower", 500, 220), code("e2", "eventual = fast, maybe stale", 500, 320)),
      [
        R("[[Availability-first means requests may return stale data; consistency-first means some requests wait or fail.]] That pairing answers most MCQs on this topic.", []),
        R("In a written answer, name the model and its cost together: strong consistency costs speed and availability; eventual consistency costs freshness for a while.", [mark("e1", "e2")]),
      ], { source: "Practice Bank A.32, A.33" }),
  ]);

// ===== c06 · ACID =====
const bank = (o = {}) => [
  box("asha", "Asha", 250, 200, { w: 180 }), box("ravi", "Ravi", 750, 200, { w: 180 }),
  code("ba", o.a ?? "₹500", 250, 300), code("br", o.r ?? "₹100", 750, 300),
  code("tot", o.t ?? "total ₹600", 500, 440),
];
C("c06", "ACID: transactions you can trust",
  "ACID = Atomicity, Consistency, Isolation, Durability. “Fully completed or completely rolled back” = atomicity.",
  [
    S("c06-why", "why", "A money transfer has two steps",
      st(bank(), chip("tx", "send ₹200", 500, 200, H)),
      [
        R("Asha sends Ravi ₹200. The database does two steps: take ₹200 from Asha, then add ₹200 to Ravi. Together they hold ₹600 now, and they must hold ₹600 afterwards.", [appear("tx")]),
        R("What if the machine ==crashes between the two steps==? Or two payments touch Asha's account at the same moment? ++Money must never vanish or appear from nowhere.++", [mark("tx")]),
      ], { source: `${G} 7.3` }),
    S("c06-build", "build", "The crash in the middle",
      st(bank(), label("crash", "⚡ crash", 500, 300, { tone: "trap", hidden: true })),
      [
        R("Step 1 runs: Asha's ₹500 becomes ₹300.", [set("ba", "₹300"), tone("look", "ba")]),
        R("Then the power fails ==before step 2==. Ravi still has ₹100. The total is now ₹400: ₹200 has vanished.", [appear("crash"), set("tot", "total ₹400"), tone("trap", "tot")]),
        R("The fix: treat both steps as one unit. On restart, the half-done unit is undone. ++Asha is back to ₹500, the total is ₹600 again, and she can simply retry.++", [set("ba", "₹500"), set("tot", "total ₹600"), tone("ink", "ba", "tot")], YR("ya to poora, ya bilkul nahi.")),
      ], { source: `${G} 7.3 (atomicity example)` }),
    S("c06-name1", "name", "Name it: ACID and atomicity",
      st(code("a", "A  ?", 300, 140), code("c", "C  ?", 300, 230), code("i", "I  ?", 300, 320), code("d", "D  ?", 300, 410),
        label("al", "all or nothing", 740, 140, { tone: "look", hidden: true })),
      [
        R("A transaction (block 10) is a group of database steps that run as one unit. SQL (Structured Query Language) databases promise four things about transactions, called **ACID**, one per letter.", []),
        R("**Atomicity**: all or nothing. Either money leaves and arrives, or neither happens. That is the fix you just watched: the half-done transfer was rolled back.", [set("a", "A  Atomicity"), appear("al"), mark("a")]),
      ], { source: `${G} 7.3` }),
    S("c06-name2", "name", "Name it: consistency, isolation, durability",
      st(code("a", "A  Atomicity", 300, 140, { tone: "muted" }), code("c", "C  ?", 300, 230), code("i", "I  ?", 300, 320), code("d", "D  ?", 300, 410),
        label("cl", "balance never below 0", 740, 230, H), label("il", "two taps, one payment", 740, 320, H), label("dl", "survives a power cut", 740, 410, H)),
      [
        R("Consistency, in ACID: the rules always hold, for example a balance never goes below 0.", [set("c", "C  Consistency (rules)"), appear("cl")]),
        R("**Isolation**: transactions running at the same time do not see each other's half-done work, so two quick taps on “pay” make one payment.", [set("i", "I  Isolation"), appear("il")]),
        R("**Durability**: once a transaction is committed, it survives a crash or power loss. Banking, orders and bookings need all four.", [set("d", "D  Durability"), appear("dl")]),
      ], { source: `${G} 7.3` }),
    S("c06-check", "check", "Check: fully done or rolled back",
      st(bank(), label("l", "all or nothing?", 500, 520)),
      [R("A real milestone question. Match the phrase to its letter.")],
      { check: {
        prompt: "Which ACID property ensures that a transaction is either fully completed or completely rolled back?",
        options: ["Consistency", "Isolation", "Atomicity", "Durability"],
        answer: 2,
        why: "Atomicity means all or nothing: every step of the transaction happens, or none does. The half-done transfer, ₹200 taken from Asha but never given to Ravi, is rolled back so the total stays ₹600.",
        wrong: { 0: "Consistency means the rules (like no negative balance) hold before and after. It does not by itself undo half-done work.", 1: "Isolation keeps concurrent transactions from seeing each other's half-done work; it is about overlap, not rollback.", 3: "Durability is about committed data surviving a crash, not about undoing an unfinished transaction." },
      }, source: "Portal: System Design Milestone Q13" }),
    S("c06-exam", "exam", "Exam line: the four letters",
      st(code("e1", "A all or nothing · C rules hold", 500, 220), code("e2", "I no interference · D survives a crash", 500, 320)),
      [
        R("[[Learn one phrase per letter: atomicity, all or nothing; consistency, rules hold; isolation, no interference; durability, survives a crash.]]", []),
        R("MCQs give the phrase and ask for the letter. The most common is “fully completed or completely rolled back”, which is atomicity. Use money examples in written answers.", []),
      ], { source: "Practice Bank A.33" }),
  ]);

// ===== c07 · BASE and ACID vs BASE =====
const likes = [["l1", 200], ["l2", 500], ["l3", 800]];
C("c07", "BASE, and ACID vs BASE",
  "BASE favours availability now, with replicas converging later. The C in ACID (rules) is not the C in CAP (latest value).",
  [
    S("c07-why", "why", "A billion likes cannot wait for locks",
      st(likes.map(([id, x], i) => box(id, `copy ${i + 1}`, x, 250, { w: 180 })), likes.map(([id, x]) => code(`${id}v`, "1,203", x, 350))),
      [
        R("A popular post gets thousands of likes per second, stored on copies in many regions. With ACID rules, every like would wait for every copy to agree.", []),
        R("That would be slow, and a split network would block likes entirely. ==For a like, nobody needs the exact number this second.== ++So huge systems often choose a looser promise.++", []),
      ], { source: `${G} 7.3` }),
    S("c07-build", "build", "Copies drift, then agree",
      st(likes.map(([id, x], i) => box(id, `copy ${i + 1}`, x, 250, { w: 180 })), likes.map(([id, x]) => code(`${id}v`, "1,203", x, 350)),
        chip("in", "+2 likes", 200, 130, H), label("t", "", 500, 470, { w: 400 })),
      [
        R("Two new likes land on copy 1. It shows 1,205 at once and answers every reader immediately.", [appear("in"), set("l1v", "1,205"), tone("look", "l1v")]),
        R("Copies 2 and 3 still show 1,203. Their values will change soon, ==even though no user touched them==, as the update flows in.", [tone("trap", "l2v", "l3v"), set("t", "copies differ for a moment")]),
        R("A moment later every copy shows 1,205. ++Nobody was refused and nobody was harmed by the short gap.++", [set("l2v", "1,205"), set("l3v", "1,205"), tone("ink", "l1v", "l2v", "l3v"), set("t", "all copies agree")]),
      ], { source: `${G} 7.3` }),
    S("c07-name", "name", "Name it: BASE",
      st(code("b", "B A  Basically Available", 500, 180, H), code("s", "S    Soft state", 500, 280, H), code("e", "E    Eventually consistent", 500, 380, H)),
      [
        R("That behaviour has a name: **BASE**. **Basically available**: the system answers even during failures, like copy 1 answering at once.", [appear("b"), mark("b")]),
        R("**Soft state**: data may change without new input while copies sync, like copies 2 and 3 updating by themselves. Eventually consistent: they converge over time. Many NoSQL (Not only SQL) stores work this way.", [appear("s", "e")], YR("BASE = abhi jawab do, baad mein sab copies mil jaayengi.")),
      ], { source: `${G} 7.3` }),
    S("c07-name2", "name", "ACID vs BASE side by side",
      tb("acidbase", { hidden: [...colCells("acidbase", "ACID"), ...colCells("acidbase", "BASE")] }),
      [
        R("ACID promises a correct, all-or-nothing result and the latest value. BASE promises an answer, maybe stale for a while.", [appear("promise:ACID", "promise:BASE", "reads:ACID", "reads:BASE")]),
        R("ACID lives in SQL databases for banking, orders and bookings. BASE lives in many NoSQL stores for feeds, likes and analytics at huge scale. ++Each trades away what the other keeps.++", [appear("found in:ACID", "found in:BASE", "use for:ACID", "use for:BASE")]),
      ], { source: `${G} 7.3 (table); Practice Bank Part B (ACID vs BASE)` }),
    S("c07-watch", "watchout", "Watch out: two different Cs",
      st(box("acid", "C in ACID", 270, 200, { w: 260 }), box("cap", "C in CAP", 730, 200, { w: 260 }),
        label("al", "rules hold (balance ≥ 0)", 270, 290), label("cl", "read gets the latest write", 730, 290),
        text("t", "same letter, different meaning", 500, 430, { tone: "trap", hidden: true })),
      [
        R("ACID's C means ==the rules always hold==, such as a balance never below zero. CAP's C means every read gets the latest write.", []),
        R("They share a letter but !!not a meaning!!. A single database can keep its rules perfectly and still have nothing to do with CAP, which is about copies on many nodes.", [appear("t")]),
      ], { source: `${G} 7.3 (note)` }),
    S("c07-check", "check", "Check: what BASE favours",
      st(likes.map(([id, x], i) => box(id, `copy ${i + 1}`, x, 250, { w: 180 })), likes.map(([id, x]) => code(`${id}v`, "1,205", x, 350))),
      [R("A real demo MCQ. Remember what copy 1 did when the likes arrived.")],
      { check: {
        prompt: "BASE, the relaxed cousin of ACID, deliberately favours:",
        options: ["Strict, immediate consistency on every single read", "Locking all rows until each write fully finishes", "Availability now, with replicas converging later", "Blocking any request that might return slightly stale data"],
        answer: 2,
        why: "BASE stands for Basically Available, Soft state, Eventually consistent. It keeps answering requests and lets the copies catch up over time, trading strict consistency for availability and scale.",
        wrong: { 0: "Strict, immediate consistency on every read is what BASE gives up; it describes strong consistency.", 1: "Locking rows until writes finish is the strict ACID-style behaviour BASE relaxes.", 3: "Blocking possibly stale reads is the consistency-first choice. BASE accepts stale reads to stay available." },
      }, source: "Demo Q14" }),
    S("c07-exam", "exam", "Exam line: ACID vs BASE",
      st(code("e1", "ACID: correct now · banking", 500, 220), code("e2", "BASE: answer now, agree later · likes", 500, 320)),
      [
        R("[[BASE favours availability now, with replicas converging later. Options with strict consistency, row locks or blocking stale reads describe ACID instead.]]", []),
        R("In a written comparison, expand both acronyms and give one use each: banking vs likes. End with the trade: ACID gives up availability and scale for correctness; BASE does the opposite.", [mark("e1", "e2")]),
      ], { source: "Demo Q14; Practice Bank A.33" }),
  ]);

// ===== c08 · Partitions, double-booking, overselling =====
const inv = (o = {}) => [
  box("a", "A", 160, 260, { w: 120 }), box("b", "B", 360, 260, { w: 120 }), box("c", "C", 800, 260, { w: 120 }),
  code("sa", o.a ?? "stock 1", 160, 350), code("sb", o.b ?? "stock 1", 360, 350), code("sc", o.c ?? "stock 1", 800, 350),
  label("cut", "✗ partition", 580, 260, { tone: "trap", ...(o.cut ? {} : H) }),
];
C("c08", "Partitions, double-booking and overselling",
  "Never confirm more sales than stock: during a partition the side that cannot reach the majority queues or rejects the purchase (CP).",
  [
    S("c08-why", "why", "The last item, the last seat",
      st(inv()),
      [
        R("Likes can be off by two. Some numbers cannot. A shop has ==exactly 1 item left==, and the stock count is kept on three copies: A, B and C.", [mark("sa", "sb", "sc")]),
        R("If two buyers both get “order confirmed” for that one item, someone gets an apology instead of a parcel. ++The same goes for two people booking seat 14C on one flight.++", []),
      ], { source: "Demo Q19; " + `${G} 7.4` }),
    S("c08-build1", "build", "The partition and the first buyer",
      st(inv(), chip("u1", "buyer 1", 260, 120, H), chip("u2", "buyer 2", 800, 120, H)),
      [
        R("A partition cuts C off from A and B. All three still run.", [appear("cut")]),
        R("Buyer 1 reaches A. A and B agree on the purchase, and both now show stock 0. That sale was correct.", [appear("u1"), arrow("u1", "a"), set("sa", "stock 0"), set("sb", "stock 0")]),
        R("Buyer 2 reaches C. ==C never heard about the first sale==, so it still shows stock 1. What should C do?", [appear("u2"), arrow("u2", "c"), mark("sc")]),
      ], { source: "Demo Q19" }),
    S("c08-build2", "build", "C sells anyway, or C waits",
      st(inv({ a: "stock 0", b: "stock 0", cut: true }), code("sold", "", 500, 500, { w: 600, hidden: true })),
      [
        R("Choice 1, keep answering: C confirms the sale. Now two buyers hold confirmations for one item. ++The shop sold 2 of a stock of 1.++", [set("sc", "stock 0"), appear("sold"), set("sold", "sold 2, had 1 ✗"), tone("trap", "sold")]),
        R("Choice 2, stay correct: C sees it cannot reach the others and ==queues the purchase== with “please wait”. When the link heals, C learns stock is 0 and declines buyer 2 honestly.", [set("sc", "queued ⏳"), set("sold", "sold 1, had 1 ✓"), tone("look", "sold")], YR("pakka na ho, to bechna mat: queue karo.")),
      ], { source: "Demo Q19; " + `${G} 7.4` }),
    S("c08-name", "name", "Name it: overselling and double-booking",
      st(box("o", "overselling: more sold than stock", 500, 180, { w: 520, hidden: true }), box("d", "double-booking: one seat, two owners", 500, 300, { w: 520, hidden: true }),
        text("fix", "fix: route the item's writes to one leader or a majority; the cut-off side waits", 500, 440, H)),
      [
        R("Choice 1 is **overselling**: confirming more purchases than the stock. With seats it is **double-booking**: one seat, two owners.", [appear("o", "d")]),
        R("Both come from the AP choice on a scarce item. The fix is CP for the decrement: send all writes for that item to one leader or a majority; ++the side that cannot reach the majority rejects or queues++.", [appear("fix")]),
      ], { source: `${G} 7.4` }),
    S("c08-name2", "name", "Name it: the conditional update",
      st(code("u1", "UPDATE stock SET qty = qty - 1", 500, 200), code("u2", "WHERE id = 7 AND qty > 0;", 500, 270),
        label("r0", "qty was 0 → 0 rows changed → “sold out”", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Inside one database, use a transaction with a row lock, or a **conditional update**: the decrement happens only if stock is still above zero.", [mark("u2")]),
        R("If two buyers race, the first one changes the row. The second finds qty = 0, changes nothing, and gets “sold out”. Seat holds that expire after a few minutes come in block 14.", [appear("r0")]),
      ], { source: `${G} 7.4` }),
    S("c08-watch", "watchout", "Watch out: “fix it later” still oversells",
      st(code("ok", "queue C's purchase until the link returns", 500, 180, { tone: "look" }),
        code("b1", "accept now, reconcile stock later", 500, 290, { tone: "trap", hidden: true }),
        code("b2", "replicate C's purchase asynchronously", 500, 380, { tone: "trap", hidden: true })),
      [
        R("Demo Q19 asked for the decision that ==prioritises consistency==. Only one option makes C wait before confirming.", []),
        R("The traps sound sensible: !!accept now and reconcile later!!, or copy C's purchase to A and B in the background. Both confirm the sale first. By the time they reconcile, two buyers already have a confirmation.", [appear("b1", "b2")]),
      ], { source: "Demo Q19" }),
    S("c08-check", "check", "Check: Demo Q19",
      st(inv({ a: "stock 0", b: "stock 0", c: "stock 1", cut: true })),
      [R("The demo paper's own question. Read the third bullet twice: it is the rule.")],
      { check: {
        prompt: "A distributed inventory system stores stock across three replicas: A, B and C. Initially all replicas have 1 item available. A network partition separates C from A and B. During the partition: A and B successfully process a purchase, reducing their stock to 0. C receives another purchase request and still has the old stock value of 1. The system must never confirm more purchases than the actual available stock. Which design decision correctly handles this situation while prioritizing consistency?",
        options: ["Allow C to process its purchase independently.", "Queue C's purchase until connectivity returns.", "Accept the purchase and reconcile stock later.", "Replicate C's purchase asynchronously to A and B."],
        answer: 1,
        why: "C's stock value may be stale, so it must not confirm. Deferring the purchase keeps consistency and gives up availability on C for a while: the CP choice. When the link heals, C sees stock 0 and the second sale is declined.",
        wrong: { 0: "Processing independently means C confirms a sale with stale stock: two confirmations for one item, which oversells.", 2: "Reconciling later still confirms the sale now, so the buyer is promised an item that does not exist.", 3: "Asynchronous replication sends the change after confirming, so the oversell has already happened." },
      }, source: "Demo Q19" }),
    S("c08-exam", "exam", "Exam line: scarce items go CP",
      st(code("e1", "scarce item + partition → queue or reject", 500, 220), code("e2", "UPDATE … WHERE qty > 0", 500, 320)),
      [
        R("[[When the question says “never confirm more than the stock”, pick the option that waits, queues or rejects on the cut-off side.]] Reject every “accept now, fix later” option.", []),
        R("In a design answer for ticket booking or a flash sale, write CP for seats and stock. Add a majority or single leader for the decrement, and a conditional update or row lock in the database.", [mark("e1")]),
      ], { source: "Demo Q19; Practice Bank A.32" }),
  ]);

// ===== c09 · Why not hash % N =====
const modRows = tables.modn.rows.map((r) => r.head);
C("c09", "Why not hash % N",
  "With hash(key) % N, changing N remaps nearly all keys (4 → 5 servers: about 80%), causing a cache miss storm.",
  [
    S("c09-why", "why", "Which server holds this key?",
      st(chip("k", "user:22", 500, 120), box("s0", "server 0", 160, 330, { w: 150 }), box("s1", "server 1", 380, 330, { w: 150 }), box("s2", "server 2", 600, 330, { w: 150 }), box("s3", "server 3", 820, 330, { w: 150 }),
        label("q", "every app server must compute the same answer", 500, 450, { tone: "reason" })),
      [
        R("A big cache is spread over 4 cache servers. When an app server needs the cached data for `user:22`, it must know which cache server to ask, ==without asking around==.", []),
        R("So we need a rule that turns a key into a server number. Every app server runs the same rule and gets the same answer. ++The simple rule is the one you saw for hash sharding in block 10.++", [mark("k")]),
      ], { source: `${G} 7.5` }),
    S("c09-build1", "build", "The simple rule: remainder by 4",
      tb("modn", { hidden: [...colCells("modn", "% 4"), ...colCells("modn", "% 5"), ...colCells("modn", "moves?")], reason: "server = hash % 4" }),
      [
        R("A hash function turns each key into a number. Here the eight keys hash to 22 to 29. The rule: server = hash % 4, the remainder after dividing by 4.", []),
        R("22 % 4 = 2, so key 22 lives on server 2. 23 gives 3, 24 gives 0, and so on. ==The keys spread evenly== over servers 0 to 3.", [appear(...colCells("modn", "% 4"))]),
      ], { source: `${G} 7.5; Practice Bank A.25` }),
    S("c09-build2", "build", "Add a fifth server",
      tb("modn", { reason: "server = hash % 5", hidden: [...colCells("modn", "% 5"), ...colCells("modn", "moves?")] }),
      [
        R("Traffic grows, so we add a fifth server. The rule becomes hash % 5. Every key's server is computed again.", [appear(...colCells("modn", "% 5"))]),
        R("Compare the columns. Only 22 and 23 keep their server. ==Six of the eight keys move==, and every moved key is a miss on its new server.", [appear(...colCells("modn", "moves?")), set("reason", "6 of 8 keys move"), tone("trap", "reason")]),
        R("For a database this means moving most of the data. For a cache, ++almost every request misses at once and hits the database together++.", []),
      ], { source: `${G} 7.5 (mod 4 → mod 5)` }),
    S("c09-name", "name", "Name it: modulo hashing and the miss storm",
      st(code("f", "server = hash(key) % N", 500, 170), code("c", "N changes → nearly every key moves", 500, 270, { tone: "trap" }),
        text("p", "4 → 5 servers: a key stays only if hash % 20 is 0, 1, 2 or 3 → 20% stay", 500, 400, H)),
      [
        R("Placing keys by server = hash(key) % N is **modulo hashing**. It spreads keys evenly, but its answer depends on N itself.", [mark("f")]),
        R("Going from 4 to 5 servers, about 80% of keys move. The flood of misses that follows is a **cache miss storm**. ++We want a rule where adding one server moves only a small slice.++", [appear("p")], YR("N badla, to lagbhag sab keys hil jaati hain.")),
      ], { source: `${G} 6.4, 7.5` }),
    S("c09-watch", "watchout", "Watch out: it is not “only a few keys”",
      st(code("ok", "nearly all keys are remapped", 500, 200, { tone: "look" }), code("bad", "only a few keys move", 500, 310, { tone: "trap", hidden: true }), code("bad2", "only hot keys move", 500, 400, { tone: "trap", hidden: true })),
      [
        R("Students guess that adding one server moves only the keys the new server takes. That is true for the ring you will meet next, ==not for % N==.", []),
        R("With % N, !!only a few keys move!! and only hot keys move are both wrong. The remainder changes for most numbers when the divisor changes.", [appear("bad", "bad2")]),
      ], { source: "Portal: System Design Milestone Q25" }),
    S("c09-check", "check", "Check: N becomes N + 1",
      tb("modn"),
      [R("A real milestone question. Look at the moves column you just built.")],
      { check: {
        prompt: "A system assigns keys to shards using hash(key) % N. What happens when a node is added, changing N to N+1?",
        options: ["Only a few keys move", "Nearly all keys are remapped", "No keys need to move", "Only hot keys are remapped"],
        answer: 1,
        why: "The remainder after dividing by N+1 differs from the remainder after dividing by N for most numbers. In our table 6 of 8 keys moved going from 4 to 5; across all keys about 80% move. The ring scheme in the next concept reduces this.",
        wrong: { 0: "That is what the ring scheme in the next concept achieves, not % N. With % N most remainders change.", 2: "Changing N changes the answer of the formula, so keys must move.", 3: "The formula does not know which keys are hot; it remaps by remainder, and most remainders change." },
      }, source: "Portal: System Design Milestone Q25" }),
    S("c09-exam", "exam", "Exam line: why not % N",
      st(code("e1", "% N: N changes → ~all keys move", 500, 220), code("e2", "cache: miss storm · DB: mass data move", 500, 320)),
      [
        R("[[Written Q9 starts here: with hash(key) % N, adding or removing one server changes N, so almost every key maps to a different server.]]", []),
        R("Say what that costs: for a cache, a mass miss storm on the database; for a database, moving most of the data. Then introduce the fix, which comes next.", [mark("e2")]),
      ], { source: "Demo written Q9" }),
  ]);

// ===== c10 · Consistent hashing =====
const S4 = RING.servers;
const ringBase = (extra = [], o = {}) => st(
  dots([...Object.values(S4), ...(o.withE ? [RING.added.E] : [])]),
  Object.entries(S4).map(([n, p]) => server(n, n, p, o.hideServers ? H : {})),
  o.withE ? [server("E", "E", RING.added.E, H)] : [],
  RING.keys.map((k) => keyChip(k, o.hideKeys ? H : {})),
  centre(),
  extra);
const own = (servers, k) => {
  const list = Object.entries(servers).sort((a, b) => a[1] - b[1]);
  return (list.find(([, p]) => p >= k) ?? list[0])[0];
};
const ownersOf = (servers) => Object.fromEntries(Object.keys(servers).map((s) => [s, RING.keys.filter((k) => own(servers, k) === s)]));
const ownLine = (s, ks) => `${s} owns ${ks.length ? ks.join(", ") : "—"}`;
const panel = (servers, o = {}) => Object.keys(servers).map((s, i) => code(`p${s}`, ownLine(s, (o.owners ?? ownersOf(servers))[s] ?? []), 800, 120 + i * 80, { w: 380, ...(o.hidden || o.hide?.includes(s) ? H : {}) }));
const before = ownersOf(S4);
const noC = Object.fromEntries(Object.entries(S4).filter(([n]) => n !== "C"));
const afterRemove = ownersOf(noC);
const withE = { ...S4, ...RING.added };
const afterAdd = ownersOf(withE);

C("c10", "Consistent hashing: the ring",
  "Consistent hashing places servers and keys on a ring; a key belongs to the first server clockwise. Removing a server moves only its keys, to the next server clockwise (Demo Q18).",
  [
    S("c10-why", "why", "We want small moves",
      st(code("bad", "% N: add 1 server → ~80% of keys move", 500, 220, { tone: "trap" }), code("good", "goal: add 1 server → only its share moves", 500, 330, { tone: "look", hidden: true })),
      [
        R("With % N, one new server shuffles almost everything. ==What we actually want== is gentler: a new server should take over only its fair share of keys and leave every other key where it is.", [appear("good")]),
        R("The same when a server leaves: only the keys it held should need a new home. ++The trick is to stop dividing by N and place everything on a circle instead.++", []),
      ], { source: `${G} 7.5` }),
    S("c10-picture", "picture", "Picture it: a circular bus route",
      st(chip("stop1", "stop", 250, 250), chip("stop2", "stop", 750, 250), chip("you", "you", 430, 250), label("cw", "walk clockwise →", 500, 360)),
      [
        R("Picture a circular bus route with a few stops. Wherever you stand on the circle, you ==walk clockwise to the next stop== and wait there.", [mark("you")]),
        R("If one stop closes, only the people who used it walk on to the following stop. Everyone else's stop is unchanged. ++That is the whole idea of the ring.++", [], YR("ghadi ki sui ki disha mein agla server: wahi malik.")),
      ], { source: "new analogy" }),
    S("c10-build1", "build", "Servers and keys on one circle",
      ringBase(panel(S4, { hidden: true }), { hideKeys: true, hideServers: true }),
      [
        R("Take a circle numbered 0 to 99, clockwise from the top. Hash each server's name to a spot: A at 10, B at 35, C at 60, D at 85.", [appear("A", "B", "C", "D")]),
        R("Hash every key onto the same circle: 5, 20, 30, 45, 55, 70, 80 and 92. ==Servers and keys share one circle.==", [appear(...RING.keys.map((k) => `k${k}`))]),
        R("Rule: a key belongs to the first server going clockwise. 20 and 30 walk to B. 45 and 55 walk to C. ++92 passes 99, wraps to 0 and reaches A.++", [trace("k20", "k30", "B"), trace("k45", "k55", "C"), appear("pA", "pB", "pC", "pD")]),
      ], { source: `${G} 7.5 (how it works)` }),
    S("c10-build2", "build", "Remove server C",
      ringBase([...panel(S4), code("moved", "", 800, 470, { w: 380, hidden: true })]),
      [
        R("Server C crashes and is removed. Nothing else changes: A, B and D stay where they were.", [dim("C"), tone("trap", "C")]),
        R("Keys 45 and 55 walk clockwise past C's empty spot and reach D. ==Only C's keys moved, and they went to the next server clockwise.==", [tone("look", "k45", "k55"), mark("D"), set("pC", "C removed"), set("pD", ownLine("D", afterRemove.D))]),
        R("A's and B's keys never moved. ++Here 2 of 8 keys moved, about one server's share. With % N it would have been most of them.++", [appear("moved"), set("moved", `moved: ${RING.keys.filter((k) => own(S4, k) !== own(noC, k)).length} of ${RING.keys.length}`)]),
      ], { source: `${G} 7.5; Demo Q18` }),
    S("c10-build3", "build", "Add server E",
      ringBase([...panel(withE, { owners: before, hide: ["E"] }), code("moved", "", 800, 520, { w: 380, hidden: true })], { withE: true }),
      [
        R("Back to four servers. Now we add server E, which hashes to spot 50, between B at 35 and C at 60.", [appear("E"), mark("E")]),
        R("Only keys between E's predecessor B and E change owner. ==Key 45 now stops at E== instead of walking on to C.", [tone("look", "k45"), set("pC", ownLine("C", afterAdd.C)), appear("pE"), set("pE", ownLine("E", afterAdd.E))]),
        R("++One key out of eight moved, all of it taken from C.++ Every other key keeps its server, so the cache stays warm.", [appear("moved"), set("moved", `moved: ${RING.keys.filter((k) => own(S4, k) !== own(withE, k)).length} of ${RING.keys.length}`)]),
      ], { source: `${G} 7.5 (add server D in the guide's figure)` }),
    S("c10-name", "name", "Name it: consistent hashing and the hash ring",
      st(code("r1", "1. servers and keys on one ring", 500, 150), code("r2", "2. key → first server clockwise", 500, 240), code("r3", "remove → its keys go to the next one", 500, 330), code("r4", "add → it takes keys from one neighbour", 500, 420),
        text("n", "about 1/N of keys move", 500, 510, { tone: "look" })),
      [
        R("This scheme is **consistent hashing**. The circle is the **hash ring**, usually numbered 0 to 2³² (about 4.3 billion) rather than 0 to 99.", []),
        R("On a change, only about 1/N of the keys move. It routes keys in DynamoDB, Cassandra, Memcached clients, CDN (Content Delivery Network) request routing and sharded caches. ++It also keeps game players on their server as servers are added (Demo Q17).++", [mark("n")]),
      ], { source: `${G} 7.5; Demo Q17; Practice Bank A.25` }),
    S("c10-watch", "watchout", "Watch out: the three wrong stories about removal",
      st(code("ok", "only C's keys move, to the next server clockwise", 500, 140, { tone: "look" }),
        code("b1", "every key is reassigned", 500, 260, { tone: "trap", hidden: true }), code("b2", "all of B's keys move to D", 500, 350, { tone: "trap", hidden: true }),
        code("b3", "C's keys are lost forever", 500, 440, { tone: "trap", hidden: true })),
      [
        R("Demo Q18 removes server C from a ring of A, B, C and D. The true story is the one you animated: ==only C's keys move, to the next server clockwise==.", []),
        R("Three traps. !!Every key is reassigned!!: that is % N. B's keys move to D: B's keys never changed owner. C's keys are lost forever: they get a new owner, and their values are fetched again from the database.", [appear("b1", "b2", "b3")]),
      ], { source: "Demo Q18" }),
    S("c10-check", "check", "Check: Demo Q18",
      ringBase([], {}),
      [R("The demo paper's ring question. Picture C disappearing from this ring.")],
      { check: {
        prompt: "A distributed cache has four servers: A, B, C and D. Each key is assigned to the first server clockwise from its hash position. Server C is removed, and no replication is used. Assume the hash ring positions of A, B and D remain unchanged. Which statement is correct?",
        options: [
          "Every key must be reassigned because the cluster membership changed.",
          "Only keys previously owned by C need reassignment; they move to the next clockwise server.",
          "All keys owned by B move to D, regardless of their hash positions.",
          "Keys previously owned by C are permanently lost from the hash ring and cannot be reassigned.",
        ],
        answer: 1,
        why: "Consistent hashing keeps the owner of every key whose server is unaffected. C's keys walk clockwise to the next server, D on our ring. Without replication their cached values are fetched again from the data store, but they are not lost.",
        wrong: { 0: "Reassigning every key is the % N problem that consistent hashing was invented to avoid.", 2: "B's keys still reach B first going clockwise, so their owner does not change.", 3: "The keys are not lost: they get a new owner, the next server clockwise. Only their cached copies must be refilled." },
      }, source: "Demo Q18" }),
    S("c10-exam", "exam", "Exam line: ring questions",
      st(code("e1", "remove X → X's keys go to next clockwise", 500, 180), code("e2", "add Y → Y takes keys from its successor", 500, 270),
        code("e3", "main advantage: minimises key redistribution", 500, 360), code("e4", "keep sessions on the same server → this", 500, 450)),
      [
        R("[[Ring MCQs: removal moves only the removed server's keys to the next server clockwise; an addition takes keys only from one neighbour.]]", []),
        R("[[Asked for the main advantage, answer “minimises key redistribution”.]] Asked how to keep players on their server while the pool grows, answer consistent hashing for routing.", [mark("e3", "e4")]),
      ], { source: "Demo Q17, Q18; Portal: Traffic, LB and Gateway Revision Q2" }),
  ]);

// ===== c11 · Virtual nodes =====
const U = RING.uneven;
const arcShare = (points) => {
  // points: [name, pos][]; each point owns the arc from the previous point (exclusive) to itself
  const sorted = [...points].sort((a, b) => a[1] - b[1]);
  const share = {};
  sorted.forEach(([n, p], i) => {
    const prev = sorted[(i - 1 + sorted.length) % sorted.length][1];
    const len = (p - prev + 100) % 100 || 100;
    share[n] = (share[n] ?? 0) + len;
  });
  return share;
};
const uShare = arcShare(Object.entries(U));
const vShare = arcShare(RING.vnodes);
const vNoB = arcShare(RING.vnodes.filter(([n]) => n !== "B"));
const gain = { A: vNoB.A - vShare.A, C: vNoB.C - vShare.C };
const vChips = RING.vnodes.map(([n, p], i) => server(`v${i}`, n, p));
const vPanel = (sh) => ["A", "B", "C"].map((s, i) => code(`q${s}`, `${s} owns ${sh[s]}%`, 800, 160 + i * 90, { w: 280 }));
const arcLabel = (id, txt, p) => { const [x, y] = pt(p, 150); return label(id, txt, x, y); };

C("c11", "Virtual nodes",
  "Virtual nodes give each server many points on the ring: even load, a failed server's keys spread over all others, and weighting by capacity.",
  [
    S("c11-why", "why", "Three points, three very different arcs",
      st(dots(Object.values(U)), Object.entries(U).map(([n, p]) => server(n, n, p)), centre(),
        arcLabel("aA", `A: ${uShare.A}%`, 85), arcLabel("aB", `B: ${uShare.B}%`, 15), arcLabel("aC", `C: ${uShare.C}%`, 40),
        vPanel(uShare)),
      [
        R("Hash positions are random. Here three servers landed at 10, 20 and 60. Each owns the arc that ends at its own point.", []),
        R("A owns the long stretch from 60 round to 10: ==half the ring==. B owns only 10 to 20. ++One server does five times the work of another, though the machines are identical.++", [mark("aA"), tone("trap", "qA")]),
      ], { source: `${G} 7.5 (what virtual nodes add)` }),
    S("c11-build1", "build", "Give every server several points",
      st(dots(RING.vnodes.map(([, p]) => p)), vChips.map((c) => ({ ...c, hidden: true })), centre(), vPanel(vShare).map((c) => ({ ...c, hidden: true }))),
      [
        R("Instead of one point, hash each server three times, for example “A#1”, “A#2”, “A#3”. Now A, B and C each appear at three spots.", [appear(...vChips.map((c) => c.id))]),
        R("Add up each server's three small arcs. ==A owns 33%, B 33%, C 34%.== Many small random arcs average out. ++Real systems use 100 to 200 points per server, which makes the shares even closer.++", [appear("qA", "qB", "qC")]),
      ], { source: `${G} 7.5` }),
    S("c11-build2", "build", "Remove B: its load spreads out",
      st(dots(RING.vnodes.map(([, p]) => p)), vChips, centre(), vPanel(vShare), code("g", "", 800, 470, { w: 300, hidden: true })),
      [
        R("Now B fails. Its three points disappear.", [dim(...vChips.filter((c) => c.text === "B").map((c) => c.id)), tone("trap", ...vChips.filter((c) => c.text === "B").map((c) => c.id))]),
        R("Each of B's arcs walks clockwise to whatever comes next: one reaches C, two reach A. ==B's work splits between A and C== instead of landing on one neighbour.", [set("qA", `A owns ${vNoB.A}%`), set("qB", "B owns 0%"), set("qC", `C owns ${vNoB.C}%`), appear("g"), set("g", `A +${gain.A} · C +${gain.C}`)]),
        R("With one point per server, a failure dumps everything on a single neighbour, which can overload it too. ++With many points, every survivor takes a small piece.++", [], YR("zyada points = load sab mein barabar bant jaata hai.")),
      ], { source: `${G} 7.5` }),
    S("c11-name", "name", "Name it: virtual nodes",
      st(code("v1", "even load", 500, 170), code("v2", "failed server's keys spread over all", 500, 260), code("v3", "2× stronger server → 2× the points", 500, 350)),
      [
        R("Each extra point of a server on the ring is a **virtual node**. One physical server, many virtual nodes.", []),
        R("They add three things: ==even load==, a failed server's keys spread over all others, and weighting: a server twice as powerful gets twice as many virtual nodes.", [mark("v1", "v2", "v3")]),
      ], { source: `${G} 7.5; Practice Bank A.25` }),
    S("c11-check", "check", "Check: one server gets too many keys",
      st(dots(Object.values(U)), Object.entries(U).map(([n, p]) => server(n, n, p)), centre(), vPanel(uShare)),
      [R("A real revision quiz question. The ring itself should stay; only the placement changes.")],
      { check: {
        prompt: "A cache cluster uses consistent hashing. Each physical server is assigned one position on the ring, and one server receives a disproportionately large share of keys. The team wants to improve key distribution without changing the basic hashing approach. Which change is most appropriate?",
        options: ["Use a single shared cache server.", "Assign multiple virtual nodes to each physical server.", "Route requests using basic Round Robin.", "Replicate every key to all physical servers."],
        answer: 1,
        why: "With one point each, arcs are uneven, like A owning 50% on our ring. Giving every server many virtual nodes splits its share into many small arcs that average out, so the load evens, while the ring and the clockwise rule stay the same.",
        wrong: { 0: "One shared server removes the distribution altogether and becomes a single point of failure.", 2: "Round robin ignores the key, so the same key would land on different servers and the cache would keep missing.", 3: "Copying every key everywhere wastes memory and does not fix how ownership is split." },
      }, source: "Portal: Traffic, LB and Gateway Revision Q5" }),
    S("c11-exam", "exam", "Written Q9: consistent hashing",
      st(text("q", "Q9. Explain consistent hashing. Why not hash % N? What do virtual nodes add?", 500, 60, { tone: "muted" }),
        text("s1", "1 Definition: servers and keys on one ring; key → first server clockwise", 500, 160, H),
        text("s2", "2 How: add takes keys from one neighbour; remove → next clockwise", 500, 250, H),
        text("s3", "3 Why not % N: N changes → almost every key moves (miss storm)", 500, 340, H),
        text("s4", "4 Virtual nodes: even load · spread on failure · weights", 500, 430, H)),
      [
        R("[[Step 1, definition: servers and keys are hashed onto one circular space; each key is stored on the first server clockwise.]]", [appear("s1")]),
        R("Step 2, how it works: an added server takes only the keys between it and its predecessor; a removed server's keys go to the next one clockwise. About 1/N move.", [appear("s2")]),
        R("Step 3, contrast: with hash(key) % N, changing N remaps almost every key.", [appear("s3")]),
        R("Step 4, virtual nodes: many positions per server even the load, spread a failed server's keys, and allow weighting. Cassandra and DynamoDB use it.", [appear("s4")]),
      ], { source: "Demo written Q9; Practice Bank Part B model answer" }),
  ]);

// ===== c12 · Recap and exam card =====
C("c12", "Recap and the exam card",
  "CAP → CP or AP per feature; quorum 3 of 5; ACID vs BASE; queue or reject to avoid overselling; % N remaps most keys, the ring moves ~1/N, virtual nodes balance.",
  [
    S("c12-recap1", "recap", "Recap: CAP, consistency, ACID and BASE",
      st(code("r1", "partition → CP refuses · AP answers stale", 500, 100), code("r2", "money, stock, seats, login → CP", 500, 190),
        code("r3", "likes, views, feeds → AP", 500, 280), code("r4", "quorum: 5 copies, 3 | 2 → 3 work", 500, 370), code("r5", "ACID correct now · BASE agree later", 500, 460)),
      [R("A network partition leaves nodes running but unable to talk. CAP: during one, keep consistency (CP, refuse) or availability (AP, answer stale). Money, stock, seats and login go CP; likes and feeds go AP. One server has no trade-off; with a majority quorum the bigger side works. Strong consistency waits for copies; eventual consistency converges later. ACID is all-or-nothing; BASE answers now. Scarce items: queue or reject, never oversell.")]),
    S("c12-recap2", "recap", "Recap: hashing, and where to practise",
      st(code("r1", "% N: 4 → 5 servers, 6 of 8 keys moved", 500, 100), code("r2", "ring: key → first server clockwise", 500, 190),
        code("r3", "remove C → only C's keys, to D", 500, 280), code("r4", "virtual nodes: 50/10/40 → 33/33/34", 500, 370), code("r5", "Practice Bank A.25 · A.32 · A.33", 500, 460, { tone: "look" })),
      [R("Modulo hashing remaps nearly all keys when N changes. Consistent hashing puts servers and keys on a ring; removing a server moves only its keys to the next one clockwise, about 1/N. Virtual nodes even out the arcs and spread a failure. For more practice, the three PDFs are linked on the finish screen: in the Practice Bank, see patterns A.25, A.32 and A.33.")]),
    S("c12-exam", "exam", "Exam card: what the paper asks from this block",
      st(code("m", "MCQ: Q14 BASE · Q17 routing · Q18 ring · Q19 oversell", 500, 150), code("w8", "written Q8: CAP, ledger CP vs likes AP", 500, 260, H),
        code("w9", "written Q9: ring vs % N, virtual nodes", 500, 350, H), code("d", "diagram: C or A for each feature, with a reason", 500, 460, H)),
      [
        R("[[MCQs: demo Q14 (BASE), Q17 (session routing), Q18 (ring removal) and Q19 (never oversell), plus CP-or-AP and quorum questions.]]", []),
        R("[[Written: Q8 (CAP with a ledger and a likes counter) and Q9 (consistent hashing). Use the four steps: definition, how it works, example, trade-off.]]", [appear("w8", "w9")]),
        R("[[The diagram question asks C or A for each feature.]] Give the letter and the reason every time.", [appear("d")]),
      ], { source: "Demo contest sections 1, 3 and 4" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // prior blocks (exempt from the Name-it rule)
  "server": "A computer that answers requests from other computers (block 05).",
  "database": "The system that stores an app's data and answers queries; DB for short (block 10).",
  "cache": "A fast store, usually in memory, holding copies of data that is read often (block 08).",
  "replica": "A copy of a database kept on another machine (block 10).",
  "leader": "In leader–follower replication, the one copy that accepts all writes (block 10).",
  "follower": "A copy that receives the leader's changes and serves reads (block 10).",
  "transaction": "A group of database steps that run as one unit (block 10).",
  "hash function": "A rule that turns a key into a number, the same number every time (blocks 07 and 10).",
  "SQL": "Structured Query Language: the language of relational databases with tables and transactions (block 10).",
  "NoSQL": "Not only SQL: document, key-value, wide-column and graph databases (block 10).",
  "DNS": "Domain Name System: turns a name like example.com into an IP address (block 05).",
  // this block
  "distributed system": "Data and work spread over many machines that cooperate over a network.",
  "node": "One machine in a distributed system.",
  "network partition": "Nodes are running but cannot talk to each other, for example after a cable cut or a firewall rule.",
  "CAP theorem": "CAP = Consistency, Availability, Partition tolerance. During a network partition a distributed store can keep consistency or availability, not both.",
  "consistency": "In CAP: every read gets the latest write, or an error. (ACID's consistency means the rules always hold.)",
  "availability": "In CAP: every request gets a non-error answer, maybe with old data.",
  "partition tolerance": "The system keeps working while the network is split. Not optional in a real network.",
  "CP": "Consistency + Partition tolerance: during a partition, refuse or delay rather than give a possibly wrong answer.",
  "AP": "Availability + Partition tolerance: during a partition, keep answering, maybe with stale data.",
  "majority quorum": "A change counts only when more than half the copies agree: 3 of 5, 2 of 3. Only one side of a split can hold it.",
  "strong consistency": "After a write completes, every reader sees it. Slower and less available.",
  "eventual consistency": "Copies may differ for a while but converge if writes stop. Fast and available, may be stale.",
  "ACID": "Atomicity, Consistency, Isolation, Durability: the four promises of SQL transactions.",
  "atomicity": "All or nothing: every step of a transaction happens, or none does (rolled back).",
  "isolation": "Transactions running at the same time do not see each other's half-done work.",
  "durability": "Once a transaction is committed, it survives a crash or power loss.",
  "BASE": "Basically Available, Soft state, Eventually consistent: answer now, let copies agree later.",
  "basically available": "The system answers even during failures.",
  "soft state": "Data may change without new input while copies sync.",
  "overselling": "Confirming more purchases than the stock that exists.",
  "double-booking": "Two people confirmed for the same seat or slot.",
  "conditional update": "A write that happens only if a condition still holds, e.g. UPDATE … SET qty = qty − 1 WHERE id = 7 AND qty > 0.",
  "modulo hashing": "Placing a key on server hash(key) % N. Even spread, but changing N moves nearly every key.",
  "cache miss storm": "Almost every request misses the cache at once (e.g. after keys are remapped) and the load hits the database.",
  "consistent hashing": "Servers and keys hashed onto one ring; a key belongs to the first server clockwise. A change moves only about 1/N of keys.",
  "hash ring": "The circular hash space (0 to 2³²) used by consistent hashing.",
  "virtual node": "One of many points a physical server takes on the hash ring. Evens load, spreads a failure, allows weights.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "Distributed-systems theory", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
