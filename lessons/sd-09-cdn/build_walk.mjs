// Generates walk.json for System Design block 09, HLD 5 · CDN (walkthrough v2,
// research/walkthrough-v2/spec.md §7 and research/system-design/walk-brief.md).
// Edit this file, then run:  node lessons/sd-09-cdn/build_walk.mjs
// and check with:            node lessons/sd-09-cdn/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Table stages use data.tables (cells "<head>:<col>"). No lesson.js and no film: no legacyStep.
// Content source: sources/system-design/guide/p6_hld5_7.html (HLD 5), pr_mcq_hld.html A.28,
// pr_written.html (the CDN model answer), portal quizzes (see each scene's `source`).

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), slot = E("slot");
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

const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cells = (name, ...cols) => tables[name].rows.flatMap((r) => cols.map((c) => `${r.head}:${c}`));
const cell = (row, col) => `${row}:${col}`;

// HLD 5 table "Suits a CDN / Does not suit a CDN" turned into a decision grid.
T("fit", ["same for all?", "changes often?", "on the CDN?"], [
  ["logo, fonts", "yes", "rarely", "yes"],
  ["video segments", "yes", "rarely", "yes"],
  ["JavaScript, CSS", "yes", "rarely", "yes"],
  ["public article", "yes", "rarely", "yes"],
  ["your feed", "no", "yes", "no"],
  ["your cart", "no", "yes", "no"],
  ["bank balance", "no", "yes", "no"],
  ["live stock count", "yes", "every sale", "no"],
], { corner: "content" });

T("pp", ["Pull CDN", "Push CDN"], [
  ["who copies", "edge, on a miss", "you, in advance"],
  ["first request", "slow (a miss)", "fast (already there)"],
  ["best for", "many rarely seen files", "big, known-popular files"],
  ["example", "a photo library", "a 2 GB game release"],
]);

T("fix", ["works?", "why"], [
  ["purge the path", "yes", "edge copy removed now"],
  ["versioned name", "yes", "new URL is a sure miss"],
  ["shorter TTL", "partly", "old copy dies sooner"],
  ["bigger origin", "no", "origin is already right"],
  ["more app servers", "no", "not where the copy is"],
  ["DB replication", "no", "database is not involved"],
], { corner: "fix" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Guide HLD 5 (p6_hld5_7)";

// ===== c01 · Distance is delay =====
C("c01", "Distance is delay",
  "A far server means long round trips; the MCQ cure for 'slow far away' is a copy near the user.",
  [
    S("c01-why", "why", "A page that loads slowly far away",
      st(box("user", "Mumbai reader", 150, 300),
        box("srv", "Server · US", 830, 300),
        label("far", "other side of the world", 490, 380, H),
        code("t1", "1 photo: 300 ms", 490, 460, H),
        code("t10", "10 photos: 10 × 300 = 3,000 ms", 490, 540, H)),
      [
        R("You open a news site in Mumbai. The page has 10 photos. The computer that stores them sits in the US, on the other side of the world. Every photo request must travel there and back.", [arrow("user", "srv", "there and back"), appear("far")]),
        R("One trip takes about ==300 ms== (milliseconds; 1,000 ms make one second). If the photos come one after another, 10 photos cost 10 × 300 = 3,000 ms. That is three full seconds of waiting.", [appear("t1", "t10"), mark("t10")]),
      ], { source: `${G}: worksheet maths, 10 photos × 300 ms` }),
    S("c01-picture", "picture", "Picture it: one factory, many local warehouses",
      st(box("fac", "Factory", 850, 300),
        chip("s1", "Pune shop", 150, 170), chip("s2", "Delhi shop", 150, 430),
        box("w1", "Warehouse", 470, 80, H), box("w2", "Warehouse", 470, 520, H),
        label("slow", "far: a week", 850, 380), label("fast", "near: next day", 230, 300, H)),
      [
        R("A biscuit company has one factory. Every shop in the country orders from it, and each delivery takes a week. The factory is far from most shops.", [arrow("s1", "fac"), arrow("s2", "fac")]),
        R("So the company builds ==local warehouses== and stocks them with the popular biscuits. A shop now gets them the next day from the warehouse nearby.", [appear("w1", "w2", "fast"), arrow("s1", "w1"), arrow("s2", "w2")]),
        R("The factory still makes everything and still sends rare items. ++The warehouses only keep copies++ of what sells a lot. Hold this picture: the next idea works the same way.", [mark("w1", "w2")]),
      ], { source: `${G}: "Analogy: a chain of local warehouses instead of one factory"` }),
    S("c01-build", "build", "Build it: the same photos from nearby",
      st(code("far1", "far server: 300 ms per photo", 500, 110),
        code("far10", "10 × 300 = 3,000 ms", 500, 190),
        code("near1", "nearby copy: 20 ms per photo", 500, 320, H),
        code("near10", "10 × 20 = 200 ms", 500, 400, H),
        label("gain", "15 times faster, same photos", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Start with the slow case. Each photo travels to the far server and back: 300 ms. Ten photos cost 3,000 ms.", [mark("far10")]),
        R("Now put a copy of the photos on a computer in Mumbai. One trip is now about 20 ms. Ten photos cost 10 × 20 = 200 ms.", [appear("near1", "near10")]),
        R("Nothing about the photos changed. Only the distance did. ++Light in a fibre cable needs about 100 ms or more to cross the world and come back++, and no upgrade can make light faster. So we move the copy, not the wire.", [appear("gain"), unmark("far10"), mark("near10")]),
      ], { source: `${G}: "10 photos × 300 ms = 3,000 ms; from a nearby edge 10 × 20 ms = 200 ms"` }),
    S("c01-name", "name", "Name it: origin, round trip, geographic latency",
      st(box("org", "origin server", 780, 200),
        code("rt", "request out + reply back", 330, 200),
        code("gl", "far away → slow, every time", 500, 400, H)),
      [
        R("The computer that holds the true, master copy of the files is the **origin server**. In our story it is the server in the US.", [mark("org")]),
        R("A request going out and its reply coming back is one **round trip**. The 300 ms was one round trip.", [mark("rt")]),
        R("The extra delay caused only by distance is **geographic latency**. Latency (block 05) is the time a response takes. Distance adds to it on every single trip.", [appear("gl")], YR("door ka server = har trip mein der. Copy paas rakho.")),
      ], { source: `${G}: "Distance = latency: light in fibre needs ~100+ ms for a round trip"` }),
    S("c01-exam", "exam", "Exam line: slow far away",
      st(text("q", "\"Origin in Delhi. Users in Chennai see slow images.\"", 500, 180),
        code("a", "cause: distance → fix: a copy near Chennai", 500, 330, H)),
      [
        R("The paper describes this as a story: the origin is in one city, and users in a far city see slow images. The data is fine; ++only the distance hurts++.", [mark("q")]),
        R("[[When an MCQ (multiple-choice question) says users far from the origin are slow, pick the option that serves a copy from near them.]] The next concept names the service that does this.", [appear("a")]),
      ], { source: "Portal: Caching and CDN Revision Q1" }),
  ]);

// ===== c02 · What a CDN is =====
const worldUsers = [chip("u1", "Mumbai user", 140, 120), chip("u2", "London user", 140, 300), chip("u3", "Sydney user", 140, 480)];
C("c02", "What a CDN is",
  "A CDN is servers spread across the world that keep copies of content near users; each user is served by the nearest edge.",
  [
    S("c02-why", "why", "Copies in every city, but who runs them?",
      st(worldUsers, box("org", "Origin · US", 840, 300)),
      [
        R("Users are everywhere: Mumbai, London, Sydney. If every one of them talks to the origin in the US, every one of them pays the long round trip.", [arrow("u1", "org"), arrow("u2", "org"), arrow("u3", "org")]),
        R("Building your own copy servers in a hundred cities is too much work for one company. ++You want a service that already has servers in those cities++ and keeps your copies for you. That service exists, and almost every big site uses one.", [mark("org")]),
      ], { source: G }),
    S("c02-build", "build", "Build it: copies near every user",
      st(worldUsers, box("org", "Origin · US", 840, 300),
        box("e1", "Mumbai copy", 470, 120, H), box("e2", "London copy", 470, 300, H), box("e3", "Sydney copy", 470, 480, H)),
      [
        R("Step 1: servers are placed in many cities around the world. Each one keeps copies of the origin's files.", [appear("e1", "e2", "e3"), arrow("org", "e1"), arrow("org", "e2"), arrow("org", "e3")]),
        R("Step 2: each user is sent to the ==nearest copy==, not to the US. The Mumbai user talks to Mumbai, the London user to London.", [arrow("u1", "e1"), arrow("u2", "e2"), arrow("u3", "e3")]),
        R("Step 3: the origin is still the master. ++Most requests now stop at a nearby copy++, so each user waits about 20 ms per trip instead of 300 ms.", [mark("e1", "e2", "e3")]),
      ], { source: `${G}: "A user in Mumbai gets the file from a Mumbai edge, not from the origin server in the US"` }),
    S("c02-name", "name", "Name it: CDN, edge server, PoP",
      st(code("cdn", "CDN = Content Delivery Network", 500, 110),
        box("edge", "edge server", 300, 270, H), box("pop", "PoP: point of presence", 680, 270, H),
        text("def", "servers spread across the world, keeping copies near users", 500, 420, H)),
      [
        R("This whole service is a **CDN**, a Content Delivery Network. ==It is a set of servers spread across the world that keep copies of content near users.==", [mark("cdn"), appear("def")]),
        R("Each nearby copy server is an **edge server** (an edge, for short): it sits at the edge of the network, close to users.", [appear("edge")]),
        R("A CDN site in one city is a **PoP**, a point of presence. Edge and PoP name the same idea: the place near you that answers.", [appear("pop")], YR("CDN = duniya bhar mein copies; edge = tumhare shehar wala server.")),
      ], { source: `${G}: "edges, also called PoPs, points of presence"` }),
    S("c02-watch", "watchout", "Watch out: what a CDN does not do",
      st(box("ok", "edge serves a copy", 260, 130, { tone: "reason" }),
        box("t1", "move the database", 740, 130, { tone: "trap", hidden: true }),
        box("t2", "bigger browser cache", 260, 330, { tone: "trap", hidden: true }),
        box("t3", "send all to origin", 740, 330, { tone: "trap", hidden: true })),
      [
        R("A CDN fixes distance by ==serving a copy from an edge==. Three wrong answers sound close. Moving the origin database to Chennai only helps Chennai, and !!makes every other city far instead!!.", [appear("t1")]),
        R("A bigger browser cache helps only a person who already saw the image. The first visit is still slow. And !!sending every request to the origin!! is the exact problem we started with.", [appear("t2", "t3")]),
      ], { source: "Portal: Caching and CDN Revision Q1 (its options)" }),
    S("c02-check", "check", "Check: Delhi origin, Chennai users",
      st(box("org", "Origin · Delhi", 760, 250), chip("u", "Chennai users", 220, 250), label("s", "slow image loading", 220, 330)),
      [R("This is a real portal question. Think about where the delay comes from.")],
      { check: {
        prompt: "A news website has its origin server located in Delhi. Users accessing the website from Chennai experience slow image loading. How can a CDN help?",
        options: ["By moving the origin database to Chennai", "By serving images from a nearby CDN edge server", "By increasing the size of the user's browser cache", "By sending every image request to the origin server"],
        answer: 1,
        why: "The delay is distance: every image travels from Delhi to Chennai and back. A CDN keeps copies of the images on an edge server near Chennai, so most requests are answered nearby and never reach Delhi. The origin stays where it is.",
        wrong: { 0: "Moving the database is not what a CDN does, and it would make Delhi users far instead. The images are files, not database rows.", 2: "A browser cache helps only repeat visits by the same person; the first load is still slow, and the CDN is not involved.", 3: "That is the slow situation already described. A CDN exists so most requests do not go to the origin." },
      }, source: "Portal: Caching and CDN Revision Q1" }),
    S("c02-exam", "exam", "Exam line: define a CDN",
      st(code("d", "edges near users + copies of content", 500, 200), code("e", "nearest edge answers → low latency", 500, 320, H)),
      [
        R("[[Written answer, first line: a CDN is a geographically distributed set of edge servers that cache copies of content close to users.]]", [mark("d")]),
        R("Then say why it helps: a request is served by the nearest edge instead of the far origin, so it ++cuts the long round trips++. Every marked answer in this block starts here.", [appear("e")]),
      ], { source: "Demo written Q3 (model answer, Practice Bank Part B)" }),
  ]);

// ===== c03 · What suits a CDN =====
C("c03", "Which content suits a CDN",
  "Static, read-many, same-for-everyone content goes on a CDN; personalised, private, fast-changing data and writes do not.",
  [
    S("c03-why", "why", "Can everything be copied to the edges?",
      st(chip("logo", "logo.png", 300, 200), chip("bal", "your balance", 700, 200),
        label("l1", "same for 10 million people", 300, 280, H), label("l2", "different for each person", 700, 280, H),
        label("l3", "changes every minute", 700, 340, H)),
      [
        R("A copy is useful only if many people can use the same copy. The site logo is the same for 10 million visitors, and it almost never changes.", [appear("l1"), mark("logo")]),
        R("Your bank balance is different for every person and changes all day. ++A copy made a minute ago may already be wrong++, and showing it to anyone else would be a privacy leak.", [appear("l2", "l3"), mark("bal")]),
      ], { source: G }),
    S("c03-build", "build", "Build it: sort the content",
      tb("fit", { hidden: [...cells("fit", "on the CDN?"), ...cells("fit", "same for all?"), ...cells("fit", "changes often?")] }),
      [
        R("Ask two questions. Is it the same for everyone? Does it change often? The logo, fonts and video segments: same for all, rarely changing.", [appear(...["logo, fonts", "video segments"].flatMap((h) => [cell(h, "same for all?"), cell(h, "changes often?")]))]),
        R("So they go on the CDN. So do JavaScript files, CSS (Cascading Style Sheets) files and a public news article.", [appear(cell("logo, fonts", "on the CDN?"), cell("video segments", "on the CDN?"), ...["JavaScript, CSS", "public article"].flatMap((h) => [cell(h, "same for all?"), cell(h, "changes often?"), cell(h, "on the CDN?")])), tone("reason", ...cells("fit", "on the CDN?").slice(0, 4))]),
        R("Now your feed, your cart and your balance. ==Each is different per person== and changes often, so they stay with the origin.", [appear(...["your feed", "your cart", "bank balance"].flatMap((h) => [cell(h, "same for all?"), cell(h, "changes often?"), cell(h, "on the CDN?")])), tone("trap", ...["your feed", "your cart", "bank balance"].map((h) => cell(h, "on the CDN?")))]),
        R("Last, the live stock count. It is the same for everyone, but ++it changes with every sale++, so it stays off the CDN too.", [appear(cell("live stock count", "same for all?"), cell("live stock count", "changes often?"), cell("live stock count", "on the CDN?")), tone("trap", cell("live stock count", "on the CDN?"))]),
      ], { source: `${G}: table "Suits a CDN / Does not suit a CDN"` }),
    S("c03-name", "name", "Name it: static and dynamic content",
      st(box("s", "static content", 260, 120), box("d", "dynamic content", 740, 120, H),
        text("s1", "images, video, JavaScript, CSS,", 260, 210), text("s2", "fonts, downloads, updates", 260, 260),
        text("d1", "feed, cart, balance,", 740, 210, H), text("d2", "payment status, live stock", 740, 260, H),
        label("w", "writes (uploads, orders) always go to the origin", 500, 400, { tone: "trap", hidden: true })),
      [
        R("Files that are the same for everyone and change rarely are **static content**: images, video segments, JavaScript, CSS, fonts, downloads, software updates and public articles. These suit a CDN.", [mark("s")]),
        R("Data that is personalised, private or changing fast is **dynamic content**: your feed, cart, balance, payment status, live stock. The origin must build it fresh.", [appear("d", "d1", "d2")]),
        R("One more rule: ==a CDN serves reads==. !!Writes, such as an upload or an order, always go to the origin!!.", [appear("w")], YR("sabke liye same aur kam badalta = CDN. Mera wala data = origin.")),
      ], { source: `${G}: "Static, read-many, same for everyone" vs "Personalised or private data … writes"` }),
    S("c03-watch", "watchout", "Watch out: popular is not the same as cacheable",
      st(chip("cart", "your cart", 260, 200), label("pop", "opened by millions every day", 260, 280),
        chip("vid", "trailer video", 740, 200), label("same", "one file, same for everyone", 740, 280),
        code("rule", "test: one copy, many users?", 500, 430, H)),
      [
        R("A cart page is opened by millions of people every day, so it feels like a CDN job. But !!each cart is private and different!!. One copy can serve only one person, so copying helps nobody.", [mark("cart")]),
        R("A trailer is one file watched by millions. One edge copy serves all of them. ==Ask: can one copy serve many users?== That decides it, not how busy the page is.", [appear("rule"), mark("vid")]),
      ], { source: `${G}: "Does not suit a CDN: personalised or private data"` }),
    S("c03-check", "check", "Check: the worst fit",
      st(text("t", "An online shop wants to put content on a CDN.", 500, 250)),
      [R("Use the two questions: same for everyone? changes often?")],
      { check: {
        prompt: "An online shop is choosing what to serve from its CDN. Which of these is the worst fit for a CDN?",
        options: ["Product photos", "The JavaScript file of the site", "Each user's cart total", "A public blog post about a sale"],
        answer: 2,
        why: "A cart total is personal and changes whenever the user adds or removes an item, so one cached copy cannot serve other users and quickly goes stale. Photos, the JavaScript file and a public post are the same for every visitor and change rarely: static content, ideal for a CDN.",
        wrong: { 0: "Product photos are the same for every visitor and rarely change: classic static content.", 1: "The site's JavaScript file is identical for everyone until the next release: a perfect CDN file.", 3: "A public post is the same for every reader and changes rarely, so it suits a CDN well." },
      }, source: "new (pattern A.28; guide HLD 5 table)" }),
    S("c03-exam", "exam", "Exam line: which content benefits",
      st(code("y", "suits: static, large, same for all", 500, 200), code("n", "not: personal, private, fast-changing", 500, 320, H)),
      [
        R("[[Second half of written Q3: content that benefits most is static, large and the same for everyone: images, video segments, audio, JavaScript, CSS, fonts, downloads, public pages.]]", [mark("y")]),
        R("Add the contrast for full marks: personalised, private or ++rapidly changing data does not suit++ a CDN, such as a cart, a balance or live inventory.", [appear("n")]),
      ], { source: "Demo written Q3 (model answer)" }),
  ]);

// ===== c04 · What a CDN buys you =====
const fiveUsers = ["U1", "U2", "U3", "U4", "U5"].map((u, i) => chip(u.toLowerCase(), u, 110, 100 + i * 100));
C("c04", "Four benefits of a CDN",
  "Benefits to list: lower latency, offloading the origin, absorbing spikes and DDoS attacks, and higher availability.",
  [
    S("c04-why", "why", "One origin, one viral video",
      st(box("org", "Origin · US", 800, 300), code("n", "1,000,000 viewers in one hour", 400, 120), label("hot", "one machine, one network link", 800, 380, H)),
      [
        R("A video goes viral. A million people press play in the same hour. Without copies, ==every one of those requests reaches the origin==.", [mark("n")]),
        R("The origin is one place with one network link. ++It can be swamped by honest viewers++, and an attacker can swamp it on purpose. Copies at the edges change this.", [appear("hot"), tone("trap", "org")]),
      ], { source: G }),
    S("c04-build", "build", "Build it: count what reaches the origin",
      st(fiveUsers, box("edge", "Mumbai edge", 470, 300), box("org", "Origin · US", 830, 300),
        label("cnt", "origin asked: 0 times", 830, 400), label("down", "origin down: edge still answers", 640, 520, { tone: "reason", hidden: true })),
      [
        R("Five users in Mumbai ask for the same video. U1 is first. The edge has no copy yet, so it asks the origin once and keeps the copy.", [arrow("u1", "edge"), arrow("edge", "org"), set("cnt", "origin asked: 1 time")]),
        R("U2 to U5 get the edge's copy. ==The origin was asked once for five viewers.== With a million viewers per region, it is still asked about once per edge.", [arrow("u2", "edge"), arrow("u3", "edge"), arrow("u4", "edge"), arrow("u5", "edge"), mark("cnt")]),
        R("Now the origin crashes. The edge still has its copy, so ++viewers keep watching++ while the origin is repaired.", [tone("trap", "org"), set("org", "Origin · down"), appear("down")]),
      ], { source: `${G}: "most requests never reach it"; "serves cached copies if origin is down"` }),
    S("c04-name", "name", "Name it: the four benefits",
      st(code("b1", "1. lower latency for far users", 500, 100),
        code("b2", "2. offload the origin", 500, 200, H),
        code("b3", "3. absorb spikes and DDoS", 500, 300, H),
        code("b4", "4. higher availability", 500, 400, H)),
      [
        R("Benefit 1: lower latency, because the copy is near. Benefit 2: to **offload** the origin, taking most of its work away.", [appear("b2")]),
        R("Benefit 3: a crowd is spread over hundreds of edges, including a **DDoS** attack (distributed denial-of-service): floods of fake requests from many machines, meant to knock a site offline.", [appear("b3")]),
        R("Benefit 4: higher availability. Edges can serve cached copies even if the origin is down.", [appear("b4"), mark("b1", "b2", "b3", "b4")], YR("CDN ke chaar fayde: tez, origin halka, spike/DDoS jhel le, origin gira tab bhi chale.")),
      ], { source: `${G}: "Benefits: lower latency …; offloads the origin …; absorbs traffic spikes and DDoS …; higher availability"` }),
    S("c04-exam", "exam", "Exam line: list the benefits",
      st(code("l", "latency · offload · spikes/DDoS · availability", 500, 260)),
      [
        R("[[In written Q3, after the definition, list the benefits: lower latency, offloading the origin, absorbing traffic spikes and DDoS attacks, and higher availability.]]", [mark("l")]),
        R("Four short reasons, each tied to the edge copy, show the marker you know ++why++ a CDN helps, not just what it is. Keep them in this order so none is forgotten.", []),
      ], { source: "Demo written Q3 (model answer)" }),
  ]);

// ===== c05 · Pull CDN =====
C("c05", "Pull CDN: fetch on the first miss",
  "Pull CDN: on a miss the edge fetches from the origin, caches the file with a TTL and serves it; later users in that region get a hit.",
  [
    S("c05-why", "why", "How does a copy reach the edge?",
      st(box("edge", "Mumbai edge", 300, 250), slot("sl", "", 300, 350), box("org", "Origin · US", 760, 250), chip("f", "logo.png", 760, 350),
        label("q", "empty at the start", 300, 420)),
      [
        R("A new edge server starts empty. The origin has every file. Someone has to move a copy from the origin to the edge.", [mark("sl")]),
        R("There are only two ways. ++Either the edge fetches the file itself when somebody first asks for it, or you send it there before anybody asks.++ We build the first way now.", [mark("f")]),
      ], { source: G }),
    S("c05-build1", "build", "Build it: the first request in a region",
      st(chip("ua", "User A", 120, 250), box("edge", "Mumbai edge", 470, 250), slot("sl", "", 470, 350),
        box("org", "Origin · US", 830, 250), chip("f", "logo.png", 830, 350),
        label("ttl", "kept for its TTL: 1 day", 470, 420, H), label("slow", "User A waited for the far trip", 300, 520, { tone: "trap", hidden: true })),
      [
        R("User A in Mumbai asks for `logo.png`. The request goes to the Mumbai edge. The edge looks in its store: nothing there. That is a cache miss (block 08).", [arrow("ua", "edge", "ask"), mark("sl")]),
        R("So the edge itself ==fetches the file from the origin==, making the long round trip once.", [arrow("edge", "org", "fetch")]),
        R("It keeps a copy for a while, set by its TTL (time to live, block 08), here one day.", [copy("f", "sl", "fc"), appear("ttl"), unmark("sl")]),
        R("Then it serves the file to User A. ++User A waited for the far trip++, because the copy was not there yet.", [copy("fc", [120, 350], "ga"), appear("slow")]),
      ], { source: `${G}: "Pull CDN: edge fetches from origin on the first miss, then caches with a TTL. First user in a region is slow."` }),
    S("c05-build2", "build", "Build it: the next users",
      st(chip("ub", "User B · Mumbai", 160, 160), box("e1", "Mumbai edge", 520, 160), chip("c1", "logo.png", 520, 250),
        chip("uc", "User C · London", 160, 420), box("e2", "London edge", 520, 420), slot("s2", "", 520, 510),
        box("org", "Origin · US", 850, 300), chip("f", "logo.png", 850, 390, H), label("cnt", "origin asked: 0", 850, 210)),
      [
        R("User B in Mumbai asks for the same logo a minute later. The Mumbai edge has it: a cache hit. ==The origin is not asked at all.==", [arrow("ub", "e1", "hit"), mark("c1")]),
        R("User C is in London. The London edge has its own store, and it is empty. So London misses and fetches once, just like Mumbai did.", [arrow("uc", "e2"), appear("f"), arrow("e2", "org", "fetch"), set("cnt", "origin asked: 1")]),
        R("++The first user in each region pays the far trip; everyone after is fast.++", [copy("f", "s2", "fc2")]),
      ], { source: `${G}: "First user in a region is slow."` }),
    S("c05-name", "name", "Name it: pull CDN",
      st(code("p1", "1. miss at the edge", 500, 120), code("p2", "2. fetch from the origin", 500, 220), code("p3", "3. cache it (with a TTL)", 500, 320), code("p4", "4. serve it", 500, 420),
        label("good", "good for: many files, each viewed rarely", 500, 510, { tone: "reason", hidden: true })),
      [
        R("A CDN that waits for a miss and then copies the file itself is a **pull CDN**: the edge pulls the file from the origin when it is first needed.", [trace("p1", "p2", "p3", "p4")]),
        R("Its recipe has three verbs after the miss: ==fetch, cache, serve==. It needs no work from you, and only files someone actually asked for take up edge space.", [mark("p2", "p3", "p4")]),
        R("That makes it good for a site with many files, each viewed rarely, like a large photo library.", [appear("good")], YR("pull = pehli baar miss, phir fetch, cache, serve.")),
      ], { source: `${G}: "Good for many rarely viewed files."` }),
    S("c05-watch", "watchout", "Watch out: forwarding is not caching",
      st(box("ok", "fetch, cache, serve", 500, 110, { tone: "reason" }),
        box("t1", "forward it to the origin for processing", 500, 250, { tone: "trap", hidden: true }),
        box("t2", "redirect every request to the origin", 500, 370, { tone: "trap", hidden: true }),
        box("t3", "clean expired files, then respond", 500, 490, { tone: "trap", hidden: true })),
      [
        R("The portal's wrong options sound like CDN words. !!Forwarding the request to the origin for processing!! skips the copy, so the next user also waits. A CDN keeps the file.", [appear("t1")]),
        R("Redirecting every request to the origin is the slow world again. And clearing expired files is housekeeping, not an answer to a missing file. ==Look for the option with all three: fetch, cache, serve.==", [appear("t2", "t3")]),
      ], { source: "Portal: Caching and CDN Revision Q4 (its options)" }),
    S("c05-check", "check", "Check: the pull CDN miss",
      st(chip("u", "user", 150, 250), box("e", "nearest edge", 500, 250), slot("s", "", 500, 350), box("o", "origin", 830, 250)),
      [R("A real portal question. The image is not at the nearest edge yet.")],
      { check: {
        prompt: "A website uses a pull-based CDN. A user requests an image that is not currently available at the nearest CDN edge server. What happens next?",
        options: ["The CDN retrieves the image from the origin server, caches it, and serves it.", "The CDN receives the request and forwards it to the origin server for processing.", "The CDN checks its cache and removes expired image files before responding.", "The CDN redirects the user's request to the origin server for every image request."],
        answer: 0,
        why: "That is the pull recipe: on a miss the edge fetches the image from the origin, stores a copy (with a TTL) and serves it. The next user in that region gets a hit from the edge, and the origin is not asked again until the copy expires.",
        wrong: { 1: "Forwarding without keeping a copy is plain proxying. The next user would miss again, so nothing is cached at the edge.", 2: "Removing expired files is housekeeping. It does not get the missing image to the user.", 3: "Sending every request to the origin defeats the CDN; a pull CDN goes to the origin only on a miss." },
      }, source: "Portal: Caching and CDN Revision Q4" }),
    S("c05-exam", "exam", "Exam line: describe a pull CDN",
      st(code("a", "miss → fetch → cache (TTL) → serve", 500, 250)),
      [
        R("[[Pull CDN in one line: on a miss the edge fetches the file from the origin, caches it with a TTL and serves it; later users in that region get a hit.]]", [mark("a")]),
        R("For a written answer, add the cost: ++the first user in each region is slow++, because the copy is not there yet. That trade-off is what the next idea fixes.", []),
      ], { source: "Practice Bank A.28" }),
  ]);

// ===== c06 · Push CDN =====
const edges3 = [box("e1", "Mumbai edge", 470, 110), box("e2", "London edge", 470, 300), box("e3", "Sydney edge", 470, 490)];
C("c06", "Push CDN: upload before anyone asks",
  "Push CDN: you upload content to the edges in advance; best for big files known to be popular. Pull: fetched on first miss.",
  [
    S("c06-why", "why", "Launch night: everyone misses at once",
      st(edges3, box("org", "Origin · US", 840, 300), code("g", "game.zip · 2 GB", 840, 400),
        label("t", "00:00 launch, millions at once", 160, 300, H)),
      [
        R("A game studio releases a 2 GB (gigabyte) update at midnight. Millions of players will download it in the first hour, in every region.", [appear("t"), mark("g")]),
        R("With a pull CDN, every edge is empty at 00:00. ==Every edge misses at the same moment== and fetches 2 GB from the origin together. ++The slow first request now happens everywhere at once++, at the worst time.", [arrow("e1", "org"), arrow("e2", "org"), arrow("e3", "org"), tone("trap", "org")]),
      ], { source: `${G}: "a 2 GB release expected to get millions of views"` }),
    S("c06-build", "build", "Build it: copy first, launch later",
      st(edges3, slot("s1", "", 470, 190), slot("s2", "", 470, 380), slot("s3", "", 470, 570 - 0),
        box("org", "Origin · US", 840, 300), chip("g", "game.zip", 840, 400), label("clock", "23:00: one hour before launch", 160, 300)),
      [
        R("At 23:00, before launch, ==you upload the file to every edge yourself==.", [arrow("org", "e1"), arrow("org", "e2"), arrow("org", "e3")]),
        R("Each edge now holds the full copy. Nobody has asked for it yet.", [copy("g", "s1", "g1"), copy("g", "s2", "g2"), copy("g", "s3", "g3")]),
        R("At midnight, the very first player in every region gets a hit. ++The origin does no work at launch.++ You did the copying early, when it was quiet.", [set("clock", "00:00: all first requests hit"), mark("g1", "g2", "g3")]),
      ], { source: `${G}: "Push CDN: you upload content to the edges in advance."` }),
    S("c06-name", "name", "Name it: push CDN, and the comparison",
      tb("pp", { hidden: cells("pp", "Push CDN") }),
      [
        R("Copying files to the edges before any user asks is a **push CDN**: you push the content out. A pull CDN waits for a miss.", [appear(...cells("pp", "Push CDN").slice(0, 1))]),
        R("Compare the first request. In a pull CDN it is a slow miss. In a push CDN the copy is already there, so it is fast.", [appear(...cells("pp", "Push CDN").slice(1, 2)), mark(cell("first request", "Pull CDN"), cell("first request", "Push CDN"))]),
        R("Use push for ==big files known to be popular==, like the 2 GB release. Use pull for many files that are each viewed rarely.", [appear(...cells("pp", "Push CDN").slice(2)), unmark(cell("first request", "Pull CDN"), cell("first request", "Push CDN"))], YR("pull = edge khud laata hai; push = hum pehle se rakh dete hain.")),
      ], { source: `${G}: "Benefits, push vs pull"` }),
    S("c06-check", "check", "Check: pick the CDN type",
      st(code("g", "2 GB update · millions on launch night", 500, 250)),
      [R("Think about what happens to the first request in every region.")],
      { check: {
        prompt: "A studio will release a 2 GB update that millions of players are expected to download on launch night, in every region. Which CDN approach fits best?",
        options: ["A pull CDN, so each edge fetches the file on its first miss", "A push CDN: upload the file to the edges before the launch", "No CDN: serve everything from a bigger origin server", "Rely on each player's browser cache"],
        answer: 1,
        why: "The file is big and known in advance to be popular. Pushing it to every edge before launch means even the first request in each region is a hit, and the origin is not hit by every edge missing at midnight together.",
        wrong: { 0: "Pull works, but every edge would miss at launch together and fetch 2 GB from the origin at the worst moment.", 2: "A bigger origin is still far from most players and still one place for millions of downloads.", 3: "A browser cache is empty for a brand-new file, so it cannot help the first download." },
      }, source: "new (guide HLD 5: push CDN example)" }),
    S("c06-exam", "exam", "Exam line: pull vs push",
      st(code("pl", "pull: fetched on first miss", 500, 200), code("ps", "push: uploaded in advance", 500, 320)),
      [
        R("[[Pull CDN: the edge fetches on the first miss, so the first user in a region is slow. Push CDN: you upload to the edges in advance.]]", [mark("pl", "ps")]),
        R("Then choose by the content. Push suits big, known-popular files; pull suits a huge library of rarely viewed files. ++Always give the reason with the choice++.", []),
      ], { source: "Practice Bank A.28; guide HLD 5" }),
  ]);

// ===== c07 · Stale copies, purge and versioned names =====
C("c07", "Edge cache purge and invalidation",
  "Stale edge copy after an update → purge (invalidate) the path on the CDN, or use a versioned file name; more servers do not help.",
  [
    S("c07-why", "why", "The new video that nobody sees",
      st(box("org", "Origin", 830, 160), chip("ov", "video v1", 830, 260),
        box("edge", "Mumbai edge", 470, 160), chip("ev", "video v1", 470, 260),
        chip("vw", "Viewer", 130, 160), label("ttl", "TTL left: 20 hours", 470, 330)),
      [
        R("A streaming site replaces a video with a fixed version. The origin now holds version 2. ==Viewers in Mumbai still get version 1.==", [set("ov", "video v2"), tone("reason", "ov"), arrow("vw", "edge"), tone("trap", "ev")]),
        R("Why? The Mumbai edge kept version 1 with a TTL of one day. ++The edge does not know the origin changed++. It will keep serving its old copy for 20 more hours.", [mark("ttl")]),
      ], { source: "Demo Q16 (stale CDN video)" }),
    S("c07-build1", "build", "Build it: the edge serves a stale copy",
      st(chip("vw", "Viewer", 130, 160), box("edge", "Mumbai edge", 470, 160), chip("ev", "video v1", 470, 260),
        box("org", "Origin", 830, 160), chip("ov", "video v2", 830, 260, { tone: "reason" }),
        label("hit", "hit, but the wrong version", 300, 450, { tone: "trap", hidden: true })),
      [
        R("Trace one request. The viewer asks the Mumbai edge for the video. The edge finds a copy in its store: a cache hit.", [arrow("vw", "edge", "ask")]),
        R("It serves that copy at once. The viewer gets version 1.", [copy("ev", [130, 350], "got"), tone("trap", "got"), appear("hit")]),
        R("Notice what did not happen. ==The edge never asked the origin==. On a hit it has no reason to. So the fix cannot be at the origin; ++the old copy at the edge must go++.", [mark("ev")]),
      ], { source: `${G}: "edges keep serving the old copy until their TTL ends"` }),
    S("c07-build2", "build", "Build it: delete the old copies",
      st(code("api", "delete /video at all edges", 470, 60, H), box("edge", "Mumbai edge", 470, 160), chip("ev", "video v1", 470, 260), slot("es", "", 470, 260, H),
        box("org", "Origin", 830, 160), chip("ov", "video v2", 830, 260, { tone: "reason" }),
        chip("vw", "Viewer", 130, 160), label("st", "store: has video v1", 470, 330)),
      [
        R("After updating the origin, the team calls the CDN's API (application programming interface): ==remove the copy of this path from every edge==.", [appear("api"), arrow("api", "edge")]),
        R("Each edge deletes its old copy at once. It does not wait for the TTL.", [hide("ev"), appear("es"), set("st", "store: empty")]),
        R("The next request misses. The edge fetches version 2 from the origin, caches it and serves it. ++Everyone now gets the new video.++", [arrow("vw", "edge", "miss"), arrow("edge", "org", "fetch"), copy("ov", "es", "nv"), set("st", "store: has video v2")]),
      ], { source: `${G}: "purge / invalidate the path on the CDN through its API after updating"` }),
    S("c07-build3", "build", "Build it: give the new file a new name",
      st(code("req", "page asks for logo.v1.png", 500, 70),
        box("edge", "Mumbai edge", 300, 200), chip("c1", "logo.v1.png", 300, 300),
        box("org", "Origin", 760, 200), chip("o2", "logo.v2.png", 760, 300, H), slot("s2", "", 300, 400),
        label("old", "old copy: nobody asks any more", 300, 470, { tone: "muted", hidden: true })),
      [
        R("A second fix: never change a file under the same name. The page asks for `logo.v1.png`, and the edge has that copy.", [mark("c1")]),
        R("For a new logo, upload it as `logo.v2.png` and change the page to ask for the new name.", [appear("o2"), set("req", "page asks for logo.v2.png"), unmark("c1")]),
        R("The edge has never seen that name, so ==it is a sure miss==. It fetches the new file. ++The old copy is simply never asked for again++.", [arrow("edge", "org", "fetch"), copy("o2", "s2", "c2"), appear("old"), dim("c1")]),
      ], { source: `${G}: "versioned file names (logo.v2.png, app.3f9a.js) so the new URL is a guaranteed miss"` }),
    S("c07-name", "name", "Name it: purge, versioned file name",
      tb("fix", { hidden: [...cells("fix", "works?"), ...cells("fix", "why")] }),
      [
        R("Deleting edge copies of a path on demand is a **purge**, also called invalidation (block 08). It is the most direct fix for a stale edge copy.", [appear(cell("purge the path", "works?"), cell("purge the path", "why"))]),
        R("Putting a version in the name, like `logo.v2.png` or `app.3f9a.js`, is a **versioned file name**. ==The new URL (Uniform Resource Locator, the web address) is a sure miss==, so it is the cleanest fix.", [appear(cell("versioned name", "works?"), cell("versioned name", "why"))]),
        R("A shorter TTL helps for files that change often, but old copies live until it runs out.", [appear(cell("shorter TTL", "works?"), cell("shorter TTL", "why"))], YR("update ke baad stale? purge karo ya naam badlo (v2).")),
      ], { source: `${G}: 5.1 "Fixes: (1) purge … (2) versioned file names … (3) shorter TTL"` }),
    S("c07-watch", "watchout", "Watch out: more servers do not remove old copies",
      tb("fix", { hidden: [...["bigger origin", "more app servers", "DB replication"].flatMap((h) => [cell(h, "works?"), cell(h, "why")])] }),
      [
        R("The demo MCQ adds three tempting options: a bigger origin, more application servers, database replication. !!They all add capacity somewhere!!, and that feels like progress.", [appear(...["bigger origin", "more app servers", "DB replication"].map((h) => cell(h, "works?"))), tone("trap", ...["bigger origin", "more app servers", "DB replication"].map((h) => cell(h, "works?")))]),
        R("But ==the origin already has the new file==, and the old copy sits at the edge. Capacity added anywhere else leaves that copy in place. Pick the fix aimed at the stated cause.", [appear(...["bigger origin", "more app servers", "DB replication"].map((h) => cell(h, "why")))]),
      ], { source: "Demo Q16 (its options); guide p9 elimination rule \"most directly solves\"" }),
    S("c07-check", "check", "Check: the stale video",
      st(box("org", "Origin: new video", 780, 250), box("edge", "Edge: old video", 300, 250), label("s", "some users still get the old one", 300, 330)),
      [R("A real demo question from your instructor's mock paper.")],
      { check: {
        prompt: "A video streaming platform serves users across multiple countries. It stores popular video segments on CDN edge servers. After a video is replaced with a newer version, some users continue receiving the old version even though the origin server has the updated file. Which action would most directly solve this issue?",
        options: ["Increase the origin server capacity", "Invalidate the cached CDN content", "Add more application servers", "Enable database replication"],
        answer: 1,
        why: "The origin is already correct; the stale copies sit on the edge servers and will be served until their TTL runs out. Invalidating (purging) the cached content removes them, so the next request misses and fetches the new version from the origin.",
        wrong: { 0: "The origin already has the new file. More origin capacity does not touch the old copies at the edges.", 2: "Application servers are not where the old video is stored; the edges keep serving it.", 3: "Videos come from the origin's files and the CDN, not from a database replica, so replication changes nothing here." },
      }, source: "Demo Q16" }),
    S("c07-exam", "exam", "Exam line: stale after update",
      st(code("a", "stale after update → purge or version the URL", 500, 260)),
      [
        R("[[Stale content after an update means stale edge copies: invalidate (purge) the CDN cache, or use versioned file names.]]", [mark("a")]),
        R("In a \"most directly solves\" question, ++reject options that add capacity++ (origin, app servers, replicas). They do not remove the old copy at the edge.", []),
      ], { source: "Demo Q16; Practice Bank A.28" }),
  ]);

// ===== c08 · The written answer =====
C("c08", "Writing the CDN answer",
  "Demo written Q3 in four steps: definition → how it works → which content (with examples) → trade-off and invalidation.",
  [
    S("c08-why", "why", "The question, and how it is marked",
      st(text("q", "\"What is a CDN? Which kinds of content benefit most from it?\"", 500, 140),
        label("m", "short answer, AI-evaluated", 500, 230),
        code("s", "definition → how → example → trade-off", 500, 360, H)),
      [
        R("Your paper's written section asked exactly this. It is marked by an AI (artificial intelligence) checker that looks for the right terms, a reason for every claim, and concrete examples.", [mark("q")]),
        R("Every written answer in this subject uses the same four steps. ==Definition, how it works, an example, a trade-off.== Five to eight lines are enough.", [appear("s")]),
      ], { source: "Demo written Q3; Practice Bank Part B intro" }),
    S("c08-build", "build", "Build it: fill the four steps",
      st(box("k1", "1 · definition", 180, 110), text("v1", "edges near users keep copies", 620, 110, H),
        box("k2", "2 · how it works", 180, 230), text("v2", "nearest edge answers; miss → origin", 620, 230, H),
        box("k3", "3 · what suits", 180, 350), text("v3", "static, large, same for all", 620, 350, H),
        box("k4", "4 · trade-off", 180, 470), text("v4", "not personal data; purge on change", 620, 470, H)),
      [
        R("Step 1, the definition: edge servers spread across the world keep copies near users.", [appear("v1")]),
        R("Step 2, how it works and why it helps: the nearest edge answers, which cuts latency, offloads the origin, absorbs spikes and DDoS, and keeps serving if the origin is down.", [appear("v2")]),
        R("Step 3, the content: static, large, the same for everyone, with real examples.", [appear("v3")]),
        R("Step 4, the limit: not for personal or fast-changing data, and ++purge or version files when they change++.", [appear("v4"), mark("k4")]),
      ], { source: "Practice Bank Part B: DEMO answer on CDN" }),
    S("c08-name", "name", "Name it: what the checker looks for",
      st(code("t1", "edge servers · origin · nearest", 500, 120), code("t2", "latency · offload · DDoS · availability", 500, 220),
        code("t3", "images, video, JavaScript, CSS", 500, 320), code("t4", "not: cart, balance · purge", 500, 420)),
      [
        R("Each step has its key words. Step 1: edge servers, origin, nearest. Step 2: latency, offload, DDoS, availability.", [mark("t1", "t2")]),
        R("Step 3: images, video segments, JavaScript, CSS, fonts, downloads. Step 4: cart, balance, live inventory, purge or versioned names. ==An answer that uses these words, each with its reason, earns the marks.==", [unmark("t1", "t2"), mark("t3", "t4")], YR("har claim ke saath ek reason aur ek example likho.")),
      ], { source: "Practice Bank Part B" }),
    S("c08-exam1", "exam", "Model answer, part 1: definition and how it works",
      st(text("a1", "A CDN is a geographically distributed set of edge", 500, 90), text("a2", "servers that cache copies of content close to users.", 500, 140),
        text("b1", "Requests go to the nearest edge instead of the far", 500, 260, H), text("b2", "origin: lower latency, origin offloaded, spikes and", 500, 310, H),
        text("b3", "DDoS absorbed, higher availability.", 500, 360, H)),
      [
        R("[[A Content Delivery Network is a geographically distributed set of edge servers that cache copies of content close to users.]]", [mark("a1")]),
        R("[[A request is served from the nearest edge instead of the far origin, which cuts latency, offloads the origin, absorbs traffic spikes and DDoS, and improves availability.]]", [appear("b1", "b2", "b3")]),
      ], { source: "Demo written Q3; model answer from Practice Bank Part B" }),
    S("c08-exam2", "exam", "Model answer, part 2: what suits, and the limit",
      st(text("c1", "Best: static, large, same for everyone: images,", 500, 90), text("c2", "video segments, audio, JavaScript, CSS, fonts.", 500, 140),
        text("d1", "Not: personal, private or fast-changing data", 500, 260, H), text("d2", "(cart, balance, live stock). On change: purge", 500, 310, H),
        text("d3", "the edge copies or use versioned file names.", 500, 360, H)),
      [
        R("[[Content that benefits most is static, large and the same for everyone: images, video segments, audio, JavaScript, CSS, fonts, downloads, public pages.]]", [mark("c1")]),
        R("[[Personalised, private or rapidly changing data does not suit it. When content changes, purge it at the edge or use versioned file names.]]", [appear("d1", "d2", "d3")]),
      ], { source: "Demo written Q3; model answer from Practice Bank Part B" }),
  ]);

// ===== c09 · Recap =====
C("c09", "Recap and the exam card",
  "CDN = edge copies near users; static content only; pull vs push; stale after update → purge or version the URL.",
  [
    S("c09-recap1", "recap", "Recap: what a CDN is and what it holds",
      st(code("r1", "far origin: 10 × 300 = 3,000 ms", 500, 90), code("r2", "near edge: 10 × 20 = 200 ms", 500, 180),
        code("r3", "CDN = edge servers (PoPs) with copies", 500, 270), code("r4", "static: yes · personal or changing: no", 500, 360),
        code("r5", "latency · offload · DDoS · availability", 500, 450)),
      [R("Distance is delay: 10 photos from a far origin take 3,000 ms, from a nearby edge 200 ms. A CDN is a set of edge servers, or PoPs, that keep copies near users. Put static, read-many, same-for-everyone content on it; keep personal, private and fast-changing data and all writes at the origin. It buys lower latency, an offloaded origin, protection from spikes and DDoS, and higher availability.")]),
    S("c09-recap2", "recap", "Recap: getting copies there, and fixing stale ones",
      st(code("r1", "pull: miss → fetch → cache → serve", 500, 120), code("r2", "push: upload before launch", 500, 220),
        code("r3", "stale: purge, or logo.v2.png", 500, 320), code("r4", "Practice Bank pattern A.28", 500, 420)),
      [R("A pull CDN fetches on the first miss in each region, caches with a TTL and serves; the first user there is slow. A push CDN gets your upload in advance, best for big known-popular files. After an update, edges serve stale copies until the TTL ends: purge the path or use versioned file names. Practise pattern A.28 in the Practice Bank; the PDFs are linked on the finish screen.")]),
    S("c09-exam", "exam", "Exam card: what the paper asks from this block",
      st(code("m1", "MCQ: stale CDN video → invalidate (Demo Q16)", 500, 110), code("m2", "MCQ: far users slow → nearby edge", 500, 200, H),
        code("m3", "MCQ: pull miss → fetch, cache, serve", 500, 290, H), code("w", "Written Q3: define + what suits", 500, 400, H)),
      [
        R("[[MCQs: a stale video after an update is fixed by invalidating the CDN cache (Demo Q16).]]", [mark("m1")]),
        R("[[Slow far-away users are fixed by a nearby edge; a pull CDN on a miss fetches, caches and serves.]]", [appear("m2", "m3")]),
        R("[[Written Q3: definition, how it works, the content that suits it with examples, and the limit.]] Rebuild that answer from a blank page once before the exam.", [appear("w")]),
      ], { source: "Demo Q16; demo written Q3; Portal: Caching and CDN Revision Q1, Q4" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // prior blocks (reminded in plain words at first use; exempt from the Name-it rule)
  "latency": "The time one request takes to get its response (block 05).",
  "cache": "A fast store that keeps copies of data so later requests need not go to the slow source (block 08).",
  "cache hit": "The requested item is already in the cache, so it is served at once (block 08).",
  "cache miss": "The requested item is not in the cache, so it must be fetched from the source (block 08).",
  "TTL": "Time to live: how long a cached copy is kept before it expires (block 08).",
  "stale data": "A copy that is older than the latest version at the source (block 08).",
  "cache invalidation": "Removing or marking a cached copy as out of date so the next read fetches fresh data (block 08).",
  "ms": "Milliseconds: 1,000 ms make one second.",
  "API": "Application programming interface: the set of requests a service accepts from programs.",
  "URL": "Uniform Resource Locator: the web address of a file or page.",
  "MCQ": "Multiple-choice question.",
  // this block
  "origin server": "The server that holds the master copy of a site's files; the CDN copies from it.",
  "round trip": "A request going out and its reply coming back. A page needs many round trips.",
  "geographic latency": "Extra delay caused only by the distance between the user and the server.",
  "CDN": "Content Delivery Network: servers spread across the world that keep copies of content near users.",
  "edge server": "A CDN server in a city near users that keeps copies and answers their requests (an edge).",
  "PoP": "Point of presence: one CDN site in a city; another name for where the edge servers sit.",
  "static content": "Files that are the same for everyone and change rarely: images, video segments, JavaScript, CSS, fonts, downloads, public articles. Ideal for a CDN.",
  "dynamic content": "Data that is personalised, private or changes fast: feed, cart, balance, payment status, live stock. Not for a CDN.",
  "offload": "To take work away from a server; a CDN offloads the origin because most requests stop at the edges.",
  "DDoS": "Distributed denial-of-service: floods of fake requests from many machines meant to knock a site offline. Edges absorb them.",
  "pull CDN": "A CDN whose edge fetches a file from the origin on the first miss, caches it with a TTL and serves it.",
  "push CDN": "A CDN to which you upload content in advance, before users ask. Best for big files known to be popular.",
  "purge": "Deleting the edge copies of a path on demand through the CDN's API (invalidation), so the next request fetches fresh content.",
  "versioned file name": "A file name that carries a version (logo.v2.png, app.3f9a.js); a new version has a new URL, so it is a guaranteed miss.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "HLD 5 · CDN", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
