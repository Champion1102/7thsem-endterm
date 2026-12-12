// Generates walk.json for System Design block 08, HLD 4 · Caching (walkthrough v2, research/walkthrough-v2/spec.md §7).
// Edit this file, then run:  node lessons/sd-08-caching/build_walk.mjs
// and check with:            node lessons/sd-08-caching/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: sources/system-design/guide/p5_hld1_4.html (HLD 4),
// pr_mcq_hld.html A.26–A.27, pr_written.html, and the portal quizzes cited per scene.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), slot = E("slot"), stack = E("stack");
const H = { hidden: true };
const st = (...groups) => ({ kind: "elements", items: groups.flat(Infinity) });
const tb = (ref, o = {}) => ({ kind: "table", ref, ...o });
const R = (txt, moves, hinglish) => {
  const r = { text: txt };
  if (hinglish) r.hinglish = hinglish;
  if (moves && moves.length) r.moves = moves.flat(Infinity);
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
const fly = (id, to) => ({ do: "fly", id, to });
const copy = (id, to, as) => ({ do: "copy", id, to, as });

const YR = (s) => "Yaad rakho: " + s;

// A stack element driven by its list of chip texts (floor first). `to(list)` pops back to the
// common prefix and pushes the rest, so the tray always shows exactly `list`.
function tray(id) {
  const s = { id, chips: [], seq: 0 };
  s.to = (texts) => {
    let p = 0;
    while (p < s.chips.length && p < texts.length && s.chips[p].text === texts[p]) p++;
    const moves = [];
    const n = s.chips.length - p;
    if (n) moves.push({ do: "pop", stack: id, count: n });
    s.chips = s.chips.slice(0, p);
    for (const t of texts.slice(p)) { s.chips.push({ id: `${id}:${s.seq++}`, text: t }); moves.push({ do: "push", stack: id, text: t }); }
    return moves;
  };
  s.rename = (from, to) => { const c = s.chips.find((x) => x.text === from); c.text = to; return set(c.id, to); };
  return s;
}

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;

T("ttl", ["TTL"], [
  ["logo, CSS, old article", "hours or a day"],
  ["headline, weather", "minutes"],
  ["live cricket score", "seconds"],
  ["wallet, payment status", "don't cache"],
], { corner: "data" });
// Worksheet trace (guide 4.1): counter cached at 500, then 20 more views arrive.
T("counter", ["cache", "DB", "lost if crash"], [
  ["DB + delete key", "–", "–", "–"],
  ["both at once", "–", "–", "–"],
  ["cache now, DB later", "–", "–", "–"],
], { corner: "write rule" });
T("evict", ["throws out", "good for"], [
  ["LRU", "not used for longest", "default choice"],
  ["LFU", "fewest uses", "steady favourites"],
  ["FIFO", "oldest inserted", "rarely good"],
  ["TTL / random", "expired / random", "simple cases"],
], { corner: "policy" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Guide HLD 4";

// shared three-box picture: App, Cache (top), Database (bottom), hidden waypoints beside them
const tri = (cacheText = "Cache", dbText = "Database") => [
  box("app", "App", 140, 300, { w: 140 }),
  box("cache", cacheText, 520, 140, { w: 200 }),
  box("db", dbText, 520, 470, { w: 200 }),
  slot("s-c", "", 715, 140, H), slot("s-d", "", 715, 470, H), slot("s-a", "", 140, 190, H),
];

// ===== c01 · What a cache is: hit, miss, hit ratio =====
C("c01", "What a cache is: hit, miss, hit ratio",
  "MCQs ask you to name a hit or a miss, and to work out the DB load from a hit ratio: DB load = total × (1 − hit ratio).",
  [
    S("c01-why", "why", "The same question, 10,000 times a second",
      st(box("page", "Product page", 170, 300), box("db", "Database", 760, 300, { w: 200 }),
        label("slow", "slow disk trip", 470, 250), code("load", "10,000 req/s", 760, 420, { tone: "trap", hidden: true })),
      [
        R("A shopping site shows a product page. Every visit asks the database (DB) for the name and price. The DB keeps data safely on disk, so each trip is slow.", [arrow("page", "db")]),
        R("At a sale, 10,000 requests per second (req/s) ask for the same page. The DB answers the ==same question again and again==, gets overloaded, and slows down for everyone.", [appear("load"), tone("trap", "db")]),
        R("The price barely changes. ++Fetching an answer we already have is wasted work++. What if we kept a copy close by?"),
      ], { source: `${G} (intro)` }),
    S("c01-pic", "picture", "Picture it: notes on your desk",
      st(box("desk", "Your desk", 250, 260, { w: 200 }), box("lib", "Library", 750, 260, { w: 200 }),
        label("d-t", "10 seconds", 250, 330), label("l-t", "20 minutes", 750, 330),
        chip("note", "today's notes", 250, 440, H)),
      [
        R("Think of exam prep. The library has every book, but the walk takes 20 minutes. So you keep today's notes on your desk. Grabbing them takes ten seconds.", [appear("note")]),
        R("If the note you need is on the desk, you are done fast. If not, you walk to the library, read it, and ==put a copy on your desk== for next time. ++The desk is small++, so it holds only what you use most.", [arrow("lib", "desk", "copy")]),
      ], { source: `${G} analogy` }),
    S("c01-build1", "build", "First visit slow, second visit fast",
      st(tri("Fast store"), chip("q", "price?", 140, 190), chip("q2", "price?", 140, 420, H),
        chip("v", "₹499", 870, 470, H)),
      [
        R("A customer opens the page. The app server first looks in a ==small, fast store== kept in memory. It is empty, so nothing is found.", [arrow("app", "cache"), fly("q", "s-c")]),
        R("So the app takes the slow trip to the database and gets the price, ₹499.", [arrow("app", "db"), fly("q", "s-d"), appear("v")]),
        R("Before answering, the app ++saves a copy in the fast store++. Then it returns ₹499 to the customer.", [copy("v", [870, 140], "v2"), fly("q", "s-a")]),
        R("A second customer asks for the same page. The price is found in the fast store. No database trip, so the answer comes back many times faster.", [appear("q2"), fly("q2", "s-c"), mark("v2"), dim("db", "v")]),
      ], { source: `${G} (intro); new example` }),
    S("c01-build2", "build", "Count ten requests",
      st(Array.from({ length: 10 }, (_, i) => chip(`r${i + 1}`, `R${i + 1}`, 95 + i * 90, 160)),
        code("tally", "found 9 · database 1", 500, 330, H), code("pct", "9 ÷ 10 = 90%", 500, 450, { tone: "look", hidden: true })),
      [
        R("Now ten requests come for popular pages. Each one ==looks in the fast store first==.", [trace(...Array.from({ length: 10 }, (_, i) => `r${i + 1}`))]),
        R("Only R1, the very first, finds nothing and goes to the database. R2 to R10 find their answer in memory.", [tone("trap", "r1"), tone("reason", ...Array.from({ length: 9 }, (_, i) => `r${i + 2}`)), appear("tally")]),
        R("So 9 out of 10, or 90%, are answered from memory. Only 10% of the traffic still reaches the database. ++The slow store now carries a tenth of the load++. That is the whole point.", [appear("pct")]),
      ], { source: `${G} (intro); new example` }),
    S("c01-name1", "name", "Name it: cache, key, Redis",
      st(box("cache", "Cache", 500, 130, { w: 200 }), code("kv", "key product:42 → value {₹499}", 500, 280, H),
        code("tools", "Redis · Memcached", 500, 420, H)),
      [
        R("The small, fast store in front of a slow one is a **cache**. It helps ++read-heavy data++: read many times, changed rarely."),
        R("Each saved item sits under a name, its **key** (like `product:42`), next to its value, the data itself.", [appear("kv")]),
        R("The usual caches are **Redis** and Memcached. Both are in-memory key-value stores: they keep every key and value in RAM (random access memory), which is far faster than disk.", [appear("tools")], YR("cache = desk ki copy, DB = library. Pehle desk dekho.")),
      ], { source: `${G} (intro)` }),
    S("c01-name2", "name", "Name it: hit, miss, hit ratio",
      st(code("f1", "hit ratio = hits ÷ total", 500, 110, H),
        code("f2", "90% hits: 10,000 × 0.10 = 1,000 to DB", 500, 250, H),
        code("f3", "99% hits: 10,000 × 0.01 = 100 to DB", 500, 370, H),
        label("ten", "ten times less DB load", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Found in the cache is a **cache hit**. Not found, so the app must go to the DB, is a **cache miss**."),
        R("The share of hits is the **hit ratio**: hits ÷ total. Our ten requests gave 9 ÷ 10 = 90%. Only misses reach the DB.", [appear("f1")]),
        R("At 10,000 req/s with 90% hits, 1,000 req/s reach the DB. At 99% hits, only 100. Going from 90% to 99% looks small, but it ==cuts DB load ten times==.", [appear("f2", "f3", "ten")]),
      ], { source: `${G} (intro): "At 10,000 req/s with 90% hits, 1,000 req/s reach the DB; at 99%, only 100"` }),
    S("c01-watch", "watchout", "Watch out: a miss is normal, not a failure",
      st(code("ok", "not found → read DB → fill cache", 500, 130, { tone: "reason" }),
        code("bad", "not found = error ✗", 500, 240, { tone: "trap", hidden: true }),
        code("good", "read often, change rarely ✓", 500, 380, H), code("poor", "must be exact right now ✗", 500, 480, { tone: "trap", hidden: true })),
      [
        R("A portal question says the profile is \"not available in the cache\" and asks for the name. It is a miss. !!A miss is not an error!!: the app simply reads the DB and fills the cache. Other options name other events, such as throwing an item out of a full cache, which you meet later.", [appear("bad")]),
        R("Caching pays when data is read often and changes rarely, like product pages. A value that must be exact right now, like a wallet balance at payment, should come from the DB.", [appear("good", "poor")]),
      ], { source: "Portal: Caching and CDN revision Q2; guide 4.5 (where to cache)" }),
    S("c01-check", "check", "Check: name the situation",
      st(chip("ask", "profile?", 200, 300), box("cache", "Cache", 560, 300, { w: 200 }), label("nf", "not there", 560, 380)),
      [R("A real portal question. Read the situation, then pick its name.")],
      { check: {
        prompt: "An application requests a user's profile information, but the requested information is not available in the cache. What is this situation called?",
        options: ["Cache eviction", "Cache invalidation", "Cache hit", "Cache miss"],
        answer: 3,
        why: "Looking in the cache and not finding the key is a cache miss. The app then reads the profile from the database, stores it in the cache, and returns it, so the next request is a hit.",
        wrong: { 0: "Eviction means removing an item because a full cache needs space. Nothing was removed here; the item was simply never found.", 1: "Invalidation means deliberately deleting or updating a cached copy because the source data changed. That is not what happened.", 2: "A hit is the opposite: the data was found in the cache." },
      }, source: "Portal: Caching and CDN revision Q2" }),
    S("c01-exam", "exam", "Exam line: hit, miss and DB load",
      st(code("e1", "hit = found · miss = go to DB", 500, 150), code("e2", "DB load = total × (1 − hit ratio)", 500, 270, H),
        code("e3", "10,000 at 90% → 1,000 · at 99% → 100", 500, 390, H)),
      [
        R("In the paper, the words come first: found in the cache is a hit, not found is a miss, and a cache suits read-heavy data.", [appear("e2")]),
        R("[[For numbers, DB load = total requests × (1 − hit ratio)]]. Write the formula, then the answer: 10,000 req/s at 90% hits sends 1,000 req/s to the DB.", [appear("e3")]),
      ], { source: "Practice Bank A.26" }),
  ]);

// ===== c02 · TTL =====
const tl = (y) => [label("axis", "time in seconds →", 500, y + 70)];
C("c02", "TTL: the expiry timer",
  "Expiry = stored time + TTL; at exactly that moment it is already expired, and hits do not extend it. Short TTL: fresher, more misses; long TTL: more hits, older data.",
  [
    S("c02-why", "why", "A copy cannot live forever",
      st(box("cache", "Cache: ₹499", 280, 250, { w: 220 }), box("db", "DB: ₹499", 720, 250, { w: 220 }),
        label("forever", "kept for ever?", 280, 330, { tone: "trap", hidden: true }), label("timer", "⏱ expiry timer", 280, 400, { tone: "reason", hidden: true })),
      [
        R("The cache holds the price ₹499. Next week the shop cuts it to ₹449 in the DB. If the cached copy lived for ever, customers would ==see ₹499 for ever==.", [set("db", "DB: ₹449"), appear("forever"), tone("trap", "cache")]),
        R("So every cached item gets an ++expiry timer++. When the timer runs out, the item is gone. The next request misses and fetches a fresh copy from the DB.", [appear("timer")]),
      ], { source: `${G} 4.2` }),
    S("c02-build1", "build", "A 60-second timer on a timeline",
      st(chip("t0", "t=0", 100, 200), chip("t20", "t=20", 300, 200, H), chip("t59", "t=59", 500, 200, H), chip("t60", "t=60", 700, 200, H), chip("t120", "t=120", 890, 200, H),
        label("l0", "stored", 100, 270), label("l20", "hit", 300, 270, { tone: "reason", hidden: true }), label("l59", "hit", 500, 270, { tone: "reason", hidden: true }),
        label("l60", "miss → DB", 700, 270, { tone: "trap", hidden: true }), label("l120", "new expiry", 890, 270, { hidden: true }),
        code("exp", "expires at 0 + 60 = 60", 500, 420)),
      [
        R("At time t = 0 the app stores the price with a 60-second timer. So it ==expires at 0 + 60 = 60==."),
        R("Requests at t = 20 and t = 59 find the price in the cache: two hits.", [appear("t20", "l20", "t59", "l59")]),
        R("A request at exactly t = 60 misses. ++At t + 60 the item is already expired++, not \"about to expire\". The app reads the DB and stores a fresh copy with a new timer, which expires at t = 120.", [appear("t60", "l60", "t120", "l120"), set("exp", "refilled at 60 → expires at 120")]),
      ], { source: `${G} 4.2 ("at exactly t+60 it is already expired")` }),
    S("c02-build2", "build", "Hits do not reset the timer; short vs long",
      st(chip("h10", "hit t=10", 180, 150), chip("h30", "hit t=30", 500, 150), chip("h50", "hit t=50", 820, 150),
        code("still", "expiry still 60", 500, 260, { tone: "look", hidden: true }),
        code("short", "10 s timer: fresh, DB trip every 10 s", 500, 390, H), code("long", "1 h timer: many hits, copy up to 1 h old", 500, 490, H)),
      [
        R("A busy item gets hits at t = 10, 30 and 50. Does each hit restart the timer? No. ==The expiry stays at 60==, however many hits it gets.", [appear("still")]),
        R("Now compare timer lengths. A short timer, say 10 seconds, keeps data fresh, but every 10 seconds someone must go back to the DB.", [appear("short")]),
        R("A long timer, say one hour, gives many hits and a quiet DB, but ++the copy may be up to an hour old++. Choosing the timer is a trade-off.", [appear("long")]),
      ], { source: `${G} 4.2` }),
    S("c02-name1", "name", "Name it: TTL, time to live",
      st(code("f", "expires at = stored time + TTL", 500, 110), code("a", "at exactly t + TTL → already expired", 500, 220, H),
        code("b", "a hit does not extend the expiry", 500, 320, H),
        code("s", "short TTL: fresher, more misses, more DB load", 500, 430, H), code("l", "long TTL: more hits, older data", 500, 520, H)),
      [
        R("The expiry timer is the **TTL**, time to live. An item stored at time t with TTL 60 expires at t + 60.", [appear("a", "b")]),
        R("Short TTL: fresher data, more misses, more DB load. Long TTL: more hits, but the copy can be older. ++There is no free choice; you pick per kind of data++.", [appear("s", "l")], YR("TTL = copy ki expiry date. Hit se expiry aage nahi badhti.")),
      ], { source: `${G} 4.2` }),
    S("c02-name2", "name", "Name it: choosing a TTL",
      tb("ttl", { hidden: ["headline, weather", "headline, weather:TTL", "live cricket score", "live cricket score:TTL", "wallet, payment status", "wallet, payment status:TTL"] }),
      [
        R("Match the TTL to how fast the data changes. A logo, CSS (Cascading Style Sheets, the page's styling) or an old article hardly changes: hours or a day."),
        R("Headlines and weather change every few minutes: a TTL of minutes. A live cricket score changes every ball: seconds.", [appear("headline, weather", "headline, weather:TTL", "live cricket score", "live cricket score:TTL")]),
        R("A wallet balance or payment status must be exact at the moment you use it. ==Do not cache it at all==; read it from the DB.", [appear("wallet, payment status", "wallet, payment status:TTL"), tone("trap", "wallet, payment status:TTL")]),
      ], { source: `${G} 4.2 (TTL guide)` }),
    S("c02-watch", "watchout", "Watch out: two TTL traps",
      st(code("q", "stored 10:00:00 · TTL 60 s", 500, 110), code("ask", "request at 10:01:00 → ?", 500, 220),
        code("wrong1", "hit at 10:00:50 → expiry 10:01:50 ✗", 500, 360, { tone: "trap", hidden: true }),
        code("right", "expiry 10:01:00, fixed", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Stored at 10:00:00 with TTL 60 seconds. A request comes at exactly 10:01:00. Many students say \"still a hit, it has one second left\". !!No: at t + 60 it is already expired!!, so it is a miss.", [set("ask", "request at 10:01:00 → miss")]),
        R("Second trap: \"a hit at 10:00:50 pushes the expiry to 10:01:50\". A hit does not extend the TTL. The expiry was fixed when the item was stored.", [appear("wrong1", "right")]),
      ], { source: `${G} 4.2` }),
    S("c02-check", "check", "Check: a cached answer outlives a change",
      st(code("dns", "portal.example.org → old server", 500, 200), label("cached", "cached record, TTL not over", 500, 290, { tone: "look" })),
      [R("A real portal question from the HLD intro quiz. DNS (Domain Name System) turns a site name into an IP (Internet Protocol) address, and resolvers cache its answers with a TTL. HTTP is the HyperText Transfer Protocol; POST is one of its request types.")],
      { check: {
        prompt: "A company updates the DNS record for portal.example.org to point to a new server. A user continues reaching the previous server because a DNS resolver still has an unexpired cached record. What is the most appropriate explanation?",
        options: ["HTTP responses automatically override DNS records.", "The browser must use POST to refresh the domain.", "IP addresses cannot change after a domain is registered.", "The cached DNS answer remains usable until it expires or is refreshed."],
        answer: 3,
        why: "This is TTL at work in DNS. The resolver cached the old answer with a TTL. Until that TTL ends (or someone refreshes it) the resolver keeps serving the old address, exactly like a cache serving an old price.",
        wrong: { 0: "HTTP carries web pages; it never rewrites DNS records. The old address comes from the resolver's cache.", 1: "POST sends data in an HTTP request. It has nothing to do with refreshing a DNS record.", 2: "The company just did change the address. The user sees the old one only because of the cached record." },
      }, source: "Portal: Post-class quiz, HLD introduction Q4" }),
    S("c02-exam", "exam", "Exam line: TTL arithmetic and trade-off",
      st(code("e1", "expiry = stored time + TTL", 500, 150), code("e2", "at t + TTL: already expired", 500, 260, H), code("e3", "short = fresh, more misses", 500, 370, H), code("e4", "long = more hits, older", 500, 470, H)),
      [
        R("An MCQ may give a store time, a TTL and a request time. Add, then compare: before the expiry it is a hit; at it or after it, a miss.", [appear("e2")]),
        R("[[For a written answer, state the trade-off: short TTL gives fresher data but more misses and DB load; long TTL gives more hits but older data]]. Then give one TTL example per kind of data.", [appear("e3", "e4")]),
      ], { source: `${G} 4.2` }),
  ]);

// ===== c03 · Stale data =====
C("c03", "Stale data after a DB update",
  "Stale data = an old cached value served after the DB changed. Fix: delete or update the key on write, keep TTL as a safety net; TTL = 1 s for everything floods the DB.",
  [
    S("c03-why", "why", "The DB changed, the cache did not",
      st(box("db", "DB: headline v2", 720, 250, { w: 260 }), box("cache", "Cache: headline v1", 280, 250, { w: 260 }),
        chip("reader", "reader", 280, 420, H)),
      [
        R("A news site caches its top headline. An editor fixes a typo in the DB. The DB now has version 2, but the cache still holds version 1.", [tone("look", "db")]),
        R("Readers are served from the cache, so they keep seeing ==the old headline with the typo==. Nothing crashed and every request was fast. ++The answer was simply out of date++.", [appear("reader"), arrow("cache", "reader"), tone("trap", "cache")]),
      ], { source: `${G} 4.2` }),
    S("c03-build", "build", "From 9:00 to 10:00 with a 1-hour TTL",
      st(chip("a", "9:00", 120, 170), chip("b", "9:01", 370, 170, H), chip("c", "9:30", 620, 170, H), chip("d", "10:00", 870, 170, H),
        label("la", "cached, TTL 1 h", 120, 240), label("lb", "DB fixed", 370, 240, { hidden: true }),
        label("lc", "hit: old one", 620, 240, { tone: "trap", hidden: true }), label("ld", "expired → new", 870, 240, { tone: "reason", hidden: true }),
        code("win", "old headline served 9:01 → 10:00", 500, 420, { tone: "trap", hidden: true })),
      [
        R("At 9:00 a reader misses and the app caches the headline, typo and all, with a TTL of one hour. So it expires at 10:00."),
        R("At 9:01 the editor fixes the typo in the DB only. The cache is not told.", [appear("b", "lb")]),
        R("At 9:30 readers hit the cache and get ==the old headline==. A hit that returns an out-of-date answer.", [appear("c", "lc")]),
        R("At 10:00 the TTL ends. The next reader misses and gets the fixed headline. ++The old version was served for about an hour++.", [appear("d", "ld", "win")]),
      ], { source: `${G} 4.2 ("headline edited at 9:00, 1-hour TTL → readers see the old one till 10:00")` }),
    S("c03-name", "name", "Name it: stale data, and the fix",
      st(code("def", "stale = cache older than DB", 500, 120), code("fix1", "on write: delete (or update) the key", 500, 250, H),
        code("fix2", "TTL stays as a safety net", 500, 360, H)),
      [
        R("A cached value that is older than the latest value in the DB is **stale data**. It is still served fast, so nobody notices at first."),
        R("The fix: ==when you write the DB, delete or update the cached key==. Then the next read cannot get the old copy.", [appear("fix1")]),
        R("Keep a TTL anyway, as a ++safety net++: if some write path forgets to delete the key, the old copy still dies at its expiry.", [appear("fix2")], YR("DB badla, cache nahi badla = stale. Write pe key delete karo.")),
      ], { source: `${G} 4.2` }),
    S("c03-watch", "watchout", "Watch out: TTL = 1 second for everything",
      st(code("idea", "TTL = 1 s for every key?", 500, 110, { tone: "trap" }),
        code("r1", "almost every request misses", 500, 240, H), code("r2", "≈ 10,000 req/s hit the DB", 500, 350, { tone: "trap", hidden: true }),
        code("r3", "fix = delete on write", 500, 470, { tone: "reason", hidden: true })),
      [
        R("A tempting answer: \"make every TTL one second, then data is never more than a second old\". !!That is not a fix!!.", [appear("r1")]),
        R("With a 1-second TTL almost every request misses. At 10,000 req/s nearly all the traffic goes back to the DB, the very overload the cache was meant to stop.", [appear("r2")]),
        R("The real fix targets the cause: ++the write did not touch the cache++. Delete the key when you write, and keep a sensible TTL.", [appear("r3")]),
      ], { source: `${G} 4.2 ("Setting TTL = 1 s for everything is not a fix")` }),
    S("c03-check", "check", "Check: name the old value",
      st(box("cache", "Cache: profile v1", 300, 300, { w: 240 }), box("db", "DB: profile v2", 720, 300, { w: 240 })),
      [R("A real question from the System Design milestone quiz. Name what the user received.")],
      { check: {
        prompt: "A user requests the latest profile information but receives an older version from cache. The data is best described as:",
        options: ["Cache Miss", "Cache Eviction", "Stale Data", "Data Sharding"],
        answer: 2,
        why: "The cache answered (so it was found), but its copy is older than the database's latest version. A cached value older than the source is stale data. Deleting the key on write, with a TTL as a safety net, prevents it.",
        wrong: { 0: "A miss means nothing was found in the cache. Here the cache did return something, just an old version.", 1: "Eviction is removing an item to free space. An evicted item would not be returned at all.", 3: "Sharding splits a database across machines (block 10). It does not describe an old cached copy." },
      }, source: "Portal: System Design milestone Q20" }),
    S("c03-exam", "exam", "Exam line: stale data",
      st(code("e1", "stale = served after the DB changed", 500, 160), code("e2", "fix: delete key on write + TTL", 500, 280, H), code("e3", "not: TTL = 1 s for all", 500, 400, { tone: "trap", hidden: true })),
      [
        R("If an MCQ says a user \"receives an older version from cache\", the word is stale data.", [appear("e2")]),
        R("[[For a \"most directly fixes\" question, pick deleting the key on write; reject \"TTL = 1 s for everything\", which floods the DB]]. Keep the TTL as the safety net.", [appear("e3")]),
      ], { source: `${G} 4.2; Practice Bank A.26` }),
  ]);

// ===== c04 · Cache invalidation =====
C("c04", "Cache invalidation: four ways, and delete beats update",
  "Four ways: TTL expiry, delete on write, update on write, event-driven delete for many copies. Delete is safer than update because concurrent updates can leave the older value.",
  [
    S("c04-why", "why", "One of the two hard things",
      st(text("quote", "keeping every copy correct is hard", 500, 170, { w: 640 }),
        box("c1", "copy 1", 200, 380, { w: 140 }), box("c2", "copy 2", 400, 380, { w: 140 }), box("c3", "copy 3", 600, 380, { w: 140 }), box("c4", "copy 4", 800, 380, { w: 140 })),
      [
        R("A famous programmers' joke says keeping cached copies correct is ==one of the two hardest things== in computing."),
        R("Why so hard? The truth lives in the DB, but copies sit in many places: several app servers, a shared cache, servers near users. ++Every copy must learn that the DB changed++, at the right time.", [tone("trap", "c1", "c2", "c3", "c4")]),
      ], { source: `${G} 4.3` }),
    S("c04-build", "build", "Four ways to retire an old copy",
      st(code("w1", "1. wait for the TTL", 500, 90), code("w2", "2. on write: delete the key", 500, 200, H),
        code("w3", "3. on write: update the key", 500, 310, H), code("w4", "4. DB change → event → delete", 500, 420, H)),
      [
        R("Way 1: just wait for the TTL. Simple, but the old value lives until expiry."),
        R("Way 2: when you write the DB, delete the cached key. The next read misses and loads the fresh value.", [appear("w2")]),
        R("Way 3: when you write the DB, also write the new value into the cache.", [appear("w3")]),
        R("Way 4: the DB change publishes a message, an event. Every service holding a copy listens and deletes its key. ++You need this when many caches hold copies++.", [appear("w4")]),
      ], { source: `${G} 4.3` }),
    S("c04-name", "name", "Name it: cache invalidation",
      st(text("quote", "\"Two hard things: cache invalidation and naming things.\"", 500, 70, { w: 720, hidden: true }), code("def", "invalidate = remove or update a stale copy", 500, 170), code("ev", "event-driven: DB change → event → delete keys", 500, 290, H)),
      [
        R("Removing or updating a cached copy because the source changed is **cache invalidation**. Ways 1 to 4 are its four options. Now the joke reads in full.", [appear("quote")]),
        R("Way 4 is **event-driven invalidation**: the DB change publishes an event and subscribers delete their keys. It reaches copies the writing code does not even know about.", [appear("ev")], YR("invalidation = purani copy ko hatao jab DB badle.")),
      ], { source: `${G} 4.3` }),
    S("c04-watch", "watchout", "Watch out: updating the cache can go wrong",
      st(chip("w1", "W1: ₹100", 200, 110), chip("w2", "W2: ₹120", 200, 220),
        box("db", "DB: ₹120", 720, 110, { w: 240 }), box("cache", "Cache: ₹80", 720, 300, { w: 240 }),
        label("late", "W1's update lands last", 720, 380, { tone: "trap", hidden: true }), code("del", "delete → next read loads ₹120", 500, 500, { tone: "reason", hidden: true })),
      [
        R("Two admins change a price at the same moment. W1 sets ₹100, then W2 sets ₹120. The DB ends at ₹120, which is correct.", [arrow("w2", "db")]),
        R("With way 3, each also updates the cache. Networks are uneven: W2's cache update lands first, then W1's late one. The cache ends at !!₹100 while the DB says ₹120!!.", [set("cache", "Cache: ₹100"), appear("late"), tone("trap", "cache")]),
        R("With way 2, both just delete the key. Order no longer matters: the next read misses and loads ₹120. ++Delete is safer than update++.", [set("cache", "Cache: ₹120"), tone("reason", "cache"), appear("del")]),
      ], { source: `${G} 4.3 ("Delete is safer than update: two concurrent updates can leave the older value")` }),
    S("c04-exam", "exam", "Exam line: invalidation",
      st(code("e1", "TTL · delete · update · event", 500, 180), code("e2", "delete > update (race)", 500, 320, H)),
      [
        R("Learn the four options in order: TTL expiry, delete on write, update on write, event-driven.", [appear("e2")]),
        R("[[When asked which is safer, say delete-on-write: two concurrent updates can leave the older value in the cache; a delete just forces a fresh read]]. Add event-driven invalidation when many caches hold copies."),
      ], { source: `${G} 4.3` }),
  ]);

// ===== c05 · Cache-aside =====
C("c05", "Cache-aside (lazy loading)",
  "Demo written Q4: cache-aside = the app checks the cache; on a miss it reads the DB, stores the value with a TTL, returns it; on a write it updates the DB and deletes the key.",
  [
    S("c05-why", "why", "Who puts data into the cache?",
      st(box("app", "App", 160, 300, { w: 140 }), box("cache", "Cache", 520, 160, { w: 200 }), box("db", "Database", 520, 440, { w: 200 }),
        label("who", "who fills it, and when?", 760, 300, { tone: "look" })),
      [
        R("So far the cache filled itself \"somehow\". In a real system someone must decide ==when a value goes in== and when it comes out."),
        R("The most common answer: the app code itself. The cache is a plain key-value store sitting beside the app. ++The app talks to both the cache and the DB++, and moves data between them only when it needs to.", [arrow("app", "cache"), arrow("app", "db")]),
      ], { source: `${G} 4.1` }),
    S("c05-build1", "build", "The miss path: four steps",
      st(tri(), chip("q", "p42?", 140, 190), chip("v", "p42 = ₹499", 880, 470, H), label("trips", "3 trips", 140, 420, { tone: "trap", hidden: true })),
      [
        R("Step 1: a request for product 42 reaches the app. The app ==checks the cache first==. The key is not there: a miss.", [arrow("app", "cache", "1"), fly("q", "s-c")]),
        R("Step 2: the app reads product 42 from the DB.", [arrow("app", "db", "2"), fly("q", "s-d"), appear("v")]),
        R("Step 3: the app ++stores the value in the cache with a TTL++, say 10 minutes. Step 4: it returns the answer. The miss cost three trips: cache, DB, cache again.", [copy("v", [880, 140], "v2"), fly("q", "s-a"), appear("trips")]),
      ], { source: `${G} 4.1; pr_written (cache-aside)` }),
    S("c05-build2", "build", "The hit path: one trip",
      st(tri(), chip("v2", "p42 = ₹499", 880, 140), chip("q", "p42?", 140, 190), label("trip", "1 trip, DB untouched", 140, 420, { tone: "reason", hidden: true })),
      [
        R("Ten seconds later another customer opens product 42. The app checks the cache. The key is there: ==a hit==.", [arrow("app", "cache"), fly("q", "s-c"), mark("v2")]),
        R("The app returns the value straight away. One trip, and the DB is not touched. ++Until the TTL ends, every request for product 42 is this fast++, which is why a high hit ratio protects the DB.", [fly("q", "s-a"), appear("trip"), dim("db")]),
      ], { source: `${G} 4.1` }),
    S("c05-build3", "build", "The write path: update the DB, delete the key",
      st(tri(), chip("v2", "p42 = ₹499", 880, 140), chip("v", "p42 = ₹499", 880, 470), chip("w", "₹449", 140, 190),
        chip("v3", "p42 = ₹449", 880, 140, H)),
      [
        R("An admin changes the price to ₹449. The app ==writes the DB first==.", [arrow("app", "db"), fly("w", "s-d"), set("v", "p42 = ₹449")]),
        R("Then it ++deletes the key from the cache++ instead of updating it. The old copy is gone, so nobody can read ₹499 any more.", [tone("trap", "v2"), hide("v2")]),
        R("The next read misses, reads ₹449 from the DB and fills the cache again. Fresh data, and no special update code: the normal miss path does the work.", [appear("v3")]),
      ], { source: `${G} 4.1 ("On write: update DB, delete the cache key")` }),
    S("c05-name", "name", "Name it: cache-aside and read-through",
      st(code("ca", "cache-aside: the app moves the data", 500, 150), code("rt", "read-through: the cache library loads it", 500, 300, H),
        label("same", "both pay a slow first miss", 500, 400, { tone: "trap", hidden: true })),
      [
        R("This pattern is **cache-aside**, also called lazy loading. The cache sits aside; the app does the work. \"Lazy\" because ==a value is cached only after someone asks for it==."),
        R("A close cousin is **read-through**: on a miss, the cache library itself loads from the DB, so app code is simpler. Both pay the same slow first miss.", [appear("rt", "same")], YR("cache-aside mein app khud DB se laata hai aur cache bharta hai.")),
      ], { source: `${G} 4.1 (table)` }),
    S("c05-watch", "watchout", "Watch out: who reads the DB, and what a write does",
      st(code("t1", "on a miss, the cache reads the DB ✗", 500, 130, { tone: "trap" }), code("r1", "on a miss, the app reads the DB ✓", 500, 230, { tone: "reason", hidden: true }),
        code("t2", "on a write, put the new value in cache ✗", 500, 370, { tone: "trap", hidden: true }), code("r2", "on a write: update DB, delete key ✓", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Near miss 1: \"in cache-aside, the cache fetches from the DB on a miss\". !!That describes read-through!!. In cache-aside the app does it.", [appear("r1")]),
        R("Near miss 2: \"on a write, cache-aside writes the new value into the cache\". No: it updates the DB and deletes the key. ++Deleting avoids the update race you just saw++.", [appear("t2", "r2")]),
      ], { source: `${G} 4.1, 4.3` }),
    S("c05-exam", "exam", "Exam: write the cache-aside answer",
      st(text("a1", "Definition: the app manages the cache; it reads the cache first.", 500, 80, { w: 900 }),
        text("a2", "Miss: (1) read the DB (2) store in cache with TTL (3) return it.", 500, 170, { w: 900, hidden: true }),
        text("a3", "Write: update the DB, then delete the cache key.", 500, 260, { w: 900, hidden: true }),
        text("a4", "Example: product page; first view misses, the next views hit.", 500, 350, { w: 900, hidden: true }),
        text("a5", "+ only requested data cached; cache down → app still works", 500, 440, { w: 900, tone: "reason", hidden: true }),
        text("a6", "− first request slow; stale until TTL or invalidation", 500, 520, { w: 900, tone: "trap", hidden: true })),
      [
        R("Demo written Q4: \"Explain cache-aside (lazy loading). What happens on a cache miss?\" [[Answer in four steps: definition, how it works, example, trade-off]]. Start with the definition."),
        R("How it works: number the miss steps, which the question asks for, then add the write rule.", [appear("a2", "a3")]),
        R("Example: a product page whose first view misses and whose later views hit.", [appear("a4")]),
        R("Trade-off: only requested data is cached, and a cache failure is not fatal. But the first request is slow and data can be stale.", [appear("a5", "a6")]),
      ], { source: "Demo contest Section 3 Q4; model answer pr_written.html" }),
  ]);

// ===== c06 · Write-through vs write-back =====
C("c06", "Write-through vs write-back (and write-around)",
  "Demo written Q6: write-through writes cache and DB together (safe, slower writes); write-back writes the cache and flushes later (fast, but a crash before the flush loses data).",
  [
    S("c06-why", "why", "Reads are solved. What about writes?",
      st(chip("view", "+1 view", 140, 300), box("cache", "Cache: 500", 520, 160, { w: 220 }), box("db", "DB: 500", 520, 440, { w: 220 }),
        label("q", "where does +1 go first?", 820, 300, { tone: "look", hidden: true })),
      [
        R("A video shows its view count, 500, kept in the cache and in the DB. Now views pour in, one write per view.", [appear("q")]),
        R("Each new view could go to the cache, to the DB, or to both. ==When does the DB learn about it?== The answer changes speed, freshness and, as you will see, whether data can be lost.", [arrow("view", "cache"), arrow("view", "db")]),
      ], { source: `${G} 4.1 (worksheet counter trace)` }),
    S("c06-build1", "build", "Rule one: write both, then say OK",
      st(box("app", "App", 140, 300, { w: 140 }), box("cache", "Cache: 500", 520, 140, { w: 220 }), box("db", "DB: 500", 520, 470, { w: 220 }),
        chip("ok", "OK", 140, 420, H), label("wait", "waits for the slow DB", 830, 470, { tone: "trap", hidden: true })),
      [
        R("One view arrives. Rule one: write the new count to ==the cache and the DB together==.", [arrow("app", "cache"), arrow("app", "db"), set("cache", "Cache: 501"), set("db", "DB: 501")]),
        R("Only when both writes finish does the app say OK. The cache is always fresh and ++nothing can be lost++. The cost: every write waits for the slow DB, and the cache may fill with values nobody reads.", [appear("ok", "wait")]),
      ], { source: `${G} 4.1` }),
    S("c06-build2", "build", "Rule two: write the cache now, the DB later",
      st(box("app", "App", 140, 300, { w: 140 }), box("cache", "Cache: 500", 520, 140, { w: 220 }), box("db", "DB: 500", 520, 470, { w: 220 }),
        chip("ok", "OK", 140, 420, H), label("batch", "batch: +20 in one write", 820, 330, { tone: "reason", hidden: true })),
      [
        R("Rule two: write the new count to ==the cache only==, and say OK at once. Very fast.", [arrow("app", "cache"), set("cache", "Cache: 501"), appear("ok")]),
        R("Twenty views arrive this way. The cache now says 520, while the DB still says 500.", [set("cache", "Cache: 520")]),
        R("Every few seconds the cache copies its changed values to the DB in one batch. ++Twenty views become one DB write++. Great for bursts such as views, likes and votes.", [arrow("cache", "db"), appear("batch"), set("db", "DB: 520")]),
      ], { source: `${G} 4.1` }),
    S("c06-build3", "build", "The counter trace: 500, then 20 more views",
      tb("counter", { reason: "count cached at 500, then 20 views" }),
      [
        R("The worksheet trace. The count is cached at 500, then 20 more views arrive. Row 1 is the cache-aside rule: each view updates the DB and deletes the key. DB 520, nothing cached, ==nothing to lose==.", [set(cell("DB + delete key", "cache"), "(deleted)"), set(cell("DB + delete key", "DB"), "520"), set(cell("DB + delete key", "lost if crash"), "0")]),
        R("Row 2, rule one: both are written every time. Cache 520, DB 520, nothing to lose.", [set(cell("both at once", "cache"), "520"), set(cell("both at once", "DB"), "520"), set(cell("both at once", "lost if crash"), "0")]),
        R("Row 3, rule two, just before its batch: cache 520, DB still 500. If the cache crashes now, ++the 20 views exist nowhere else++.", [set(cell("cache now, DB later", "cache"), "520"), set(cell("cache now, DB later", "DB"), "500"), set(cell("cache now, DB later", "lost if crash"), "20"), tone("trap", cell("cache now, DB later", "lost if crash")), set("reason", "only rule two can lose data")]),
      ], { source: `${G} 4.1 ("Worksheet trace: counter cached at 500, then 20 more views arrive")` }),
    S("c06-build4", "build", "The crash",
      st(box("cache", "Cache: 520", 280, 220, { w: 240 }), box("db", "DB: 500", 720, 220, { w: 240 }),
        label("due", "next batch due in 3 s", 280, 300), chip("boom", "✗ crash", 280, 400, { tone: "trap", hidden: true }),
        code("lost", "after restart: 500 · 20 views lost", 500, 520, { tone: "trap", hidden: true })),
      [
        R("Rule two again. The cache holds 520; its next batch to the DB is due in three seconds. The DB still says 500."),
        R("The cache machine crashes before that batch. Its memory is wiped, and ==the 20 newest views were only there==.", [appear("boom"), tone("trap", "cache"), set("cache", "Cache: (empty)")]),
        R("After the restart the count is read from the DB: 500. Twenty views are gone for good. ++For view counts that is a shrug; for orders or payments it is a disaster++.", [appear("lost"), mark("db")]),
      ], { source: `${G} 4.1; pr_written (write-through vs write-back)` }),
    S("c06-name", "name", "Name it: write-through, write-back, write-around",
      st(code("wt", "write-through: cache + DB, then OK", 500, 100), code("wb", "write-back: cache, OK, DB later", 500, 210, H),
        code("fl", "flush = the later copy to the DB", 500, 320, H), code("wa", "write-around: DB only; cache fills on reads", 500, 440, H)),
      [
        R("Rule one is **write-through**: every write goes to the cache and the DB synchronously; success only when both are done."),
        R("Rule two is **write-back**, also called write-behind. The later batch copy to the DB is the **flush**. A crash before the flush loses the writes.", [appear("wb", "fl")], YR("write-back fast hai, par flush se pehle crash = data gaya.")),
        R("One more: **write-around** writes only the DB, and the cache fills on later reads. It avoids filling the cache with data written once and never read, but recent writes miss.", [appear("wa")]),
      ], { source: `${G} 4.1 (table)` }),
    S("c06-watch", "watchout", "Watch out: which one risks data loss?",
      st(code("t", "write-through risks loss (it is slow) ✗", 500, 130, { tone: "trap" }),
        code("r", "write-back risks loss, before the flush ✓", 500, 240, { tone: "reason", hidden: true }),
        code("u1", "write-back: views, likes, votes", 500, 380, H), code("u2", "write-through: orders, subscriptions", 500, 480, H)),
      [
        R("A common slip: \"write-through is slower, so it must be the risky one\". !!Slow is not unsafe!!. Write-through never acknowledges until the DB has the data.", [appear("r")]),
        R("Write-back is the risky one, and only in a window: between the OK and the flush. So use it only where ++losing a few updates is acceptable++. Use write-through for orders and subscriptions.", [appear("u1", "u2")]),
      ], { source: "pr_written (write-through vs write-back)" }),
    S("c06-exam", "exam", "Exam: write the comparison answer",
      st(text("a1", "Write-through: cache + DB synchronously; OK after both.", 500, 80, { w: 900 }),
        text("a2", "Always fresh, no loss; slower writes.", 500, 160, { w: 900, hidden: true }),
        text("a3", "Write-back: cache only, OK at once, flush to DB later in batches.", 500, 250, { w: 900, hidden: true }),
        text("a4", "Very fast, absorbs bursts; DB is behind for a while.", 500, 330, { w: 900, hidden: true }),
        text("a5", "Loss: cache crashes before flush (cache 520, DB 500 → 20 lost).", 500, 430, { w: 900, tone: "trap", hidden: true }),
        text("a6", "Use: write-through for orders; write-back for views, likes.", 500, 520, { w: 900, tone: "reason", hidden: true })),
      [
        R("Demo written Q6: \"Compare write-through and write-back caching. Which risks data loss, and when?\" [[Define each, say which loses data and exactly when, give the numbers, then where each fits]]."),
        R("Write-through: both at once, always fresh, no loss, slower writes.", [appear("a2")]),
        R("Write-back: the cache only, flushed later in batches. Very fast, and it absorbs bursts.", [appear("a3", "a4")]),
        R("The \"when\": a crash before the flush. Quote the trace, then finish with where each one fits.", [appear("a5", "a6")]),
      ], { source: "Demo contest Section 3 Q6; model answer pr_written.html" }),
  ]);

// ===== c07 · Cache stampede =====
const reqs = (x) => Array.from({ length: 6 }, (_, i) => chip(`r${i + 1}`, `R${i + 1}`, x, 100 + i * 80));
const dslots = Array.from({ length: 6 }, (_, i) => slot(`d${i + 1}`, "", 620, 100 + i * 80, H));
const cslots = Array.from({ length: 6 }, (_, i) => slot(`k${i + 1}`, "", 260, 100 + i * 80, H));
const R6 = ["r1", "r2", "r3", "r4", "r5", "r6"];
C("c07", "Cache stampede (thundering herd)",
  "A hot key expires → thousands of misses hit the DB together, every TTL. Fix the cause: a lock / single-flight (request coalescing), plus early refresh, TTL jitter, stale-while-revalidate.",
  [
    S("c07-why", "why", "A spike every minute",
      st(code("graph", "DB load: ▁▁▁█▁▁▁█▁▁▁█", 500, 180), label("tick", "every 60 s", 500, 250, { tone: "trap" }),
        code("ttl", "menu cached, TTL 60 s", 500, 400, { hidden: true })),
      [
        R("A food app at lunch peak. The DB's CPU (central processing unit, its processor) jumps to the top for a few seconds, ==every single minute==, then calms down."),
        R("The clue: the menu, the most requested item, is cached with a TTL of 60 seconds. ++The spikes keep the same beat as the TTL++. Something happens each time that one item expires.", [appear("ttl")]),
      ], { source: "Portal: Contest Placement Q9" }),
    S("c07-build1", "build", "Everyone misses at once",
      st(reqs(100), dslots, box("cache", "menu ✓", 420, 300, { w: 180 }), box("db", "Database", 840, 300, { w: 200 })),
      [
        R("At t = 60 the menu's TTL ends and the key disappears from the cache.", [set("cache", "menu: expired"), tone("trap", "cache")]),
        R("In that same second six requests arrive; in real life, thousands. ==All six miss==, and all six go to the DB at once.", [...R6.map((r, i) => fly(r, `d${i + 1}`))]),
        R("The DB runs the same heavy menu query six times in parallel and its CPU spikes. One of them refills the cache, and calm returns ++until the next expiry, 60 seconds later++.", [tone("trap", "db")]),
      ], { source: `${G} 4.4` }),
    S("c07-build2", "build", "One request rebuilds, the rest wait",
      st(reqs(100), dslots, cslots, box("cache", "menu: expired", 420, 300, { w: 180, tone: "trap" }), box("db", "Database", 840, 300, { w: 200 }),
        chip("flag", "rebuilding: R1", 420, 420, { tone: "look", hidden: true })),
      [
        R("Same moment, smarter code. The first request that misses raises a flag: ==\"I am rebuilding the menu\"==. Only R1 goes to the DB.", [appear("flag"), fly("r1", "d1")]),
        R("R2 to R6 see the flag and wait a moment, or are handed the old menu meanwhile.", [tone("muted", "r2", "r3", "r4", "r5", "r6")]),
        R("R1 puts the fresh menu in the cache and lowers the flag. The five waiting requests now hit the cache. ++The DB did the work once instead of six times++.", [set("cache", "menu ✓"), tone("reason", "cache"), hide("flag"), ...["r2", "r3", "r4", "r5", "r6"].map((r, i) => fly(r, `k${i + 2}`)), tone("reason", "r2", "r3", "r4", "r5", "r6")]),
      ], { source: `${G} 4.4 (fix 1)` }),
    S("c07-name1", "name", "Name it: cache stampede, hot key, lock",
      st(code("n1", "hot key expires → herd of misses → DB", 500, 130), code("n2", "repeats every TTL", 500, 240, { tone: "trap", hidden: true }),
        code("n3", "fix: one rebuilds, others wait", 500, 380, { tone: "reason", hidden: true })),
      [
        R("A very popular key is a **hot key**. When it expires and a crowd of misses hits the DB together, that is a **cache stampede**, also called the thundering herd. It repeats every TTL.", [appear("n2")]),
        R("The flag is a **single-flight lock**: only the lock holder rebuilds the value. Merging identical waiting requests into one DB call is **request coalescing**.", [appear("n3")], YR("hot key expire hua, sab DB pe toot pade: stampede. Ek hi request rebuild kare.")),
      ], { source: `${G} 4.4; Practice Bank A.27` }),
    S("c07-name2", "name", "Name it: four more fixes, and jitter",
      st(code("k", "3 keys stored at t = 0, TTL 60", 500, 90),
        chip("j1", "k1 → 60", 220, 200), chip("j2", "k2 → 60", 500, 200), chip("j3", "k3 → 60", 780, 200),
        code("f2", "early refresh before expiry", 500, 330, H), code("f4", "serve stale while revalidating", 500, 420, H), code("f5", "never expire truly hot keys", 500, 510, H)),
      [
        R("Many keys stored together expire together. **TTL jitter** adds a few random seconds to each TTL, so 60 becomes 57, 61 or 64 and ++the expiries spread out++.", [set("j1", "k1 → 57"), set("j2", "k2 → 61"), set("j3", "k3 → 64")]),
        R("Three more fixes. Refresh a hot key in the background just before it expires. Serve the stale value while one request fetches the new one. Or never expire truly hot keys, and refresh them on every write.", [appear("f2", "f4", "f5")]),
      ], { source: `${G} 4.4 (fixes 2–5)` }),
    S("c07-watch", "watchout", "Watch out: fixes that miss the cause",
      st(code("b", "double the app servers ✗", 500, 110, { tone: "trap" }), code("c", "change who leaves a full cache ✗", 500, 220, { tone: "trap", hidden: true }),
        code("d", "shorten the TTL to 10 s ✗", 500, 330, { tone: "trap", hidden: true }), code("a", "one rebuilds, others wait ✓", 500, 470, { tone: "reason", hidden: true })),
      [
        R("The portal question offers tempting fixes. More app servers? !!More servers means more callers!!, so the herd only grows.", []),
        R("Change the policy for which item leaves a full cache? The menu is not being pushed out; it simply expires. Unrelated.", [appear("c")]),
        R("Shorter TTL? Then the stampede happens every 10 seconds instead of every 60. ++Only the lock removes the herd itself++.", [appear("d", "a")]),
      ], { source: "Portal: Contest Placement Q9 (distractors); Practice Bank A.27" }),
    S("c07-check", "check", "Check: the spike every minute",
      st(code("graph", "DB load: ▁▁▁█▁▁▁█▁▁▁█", 500, 200), code("ttl", "menu key, TTL 60 s", 500, 330)),
      [R("A real question from the Contest Placement quiz. Pick the change aimed at the cause.")],
      { check: {
        prompt: "A popular menu key has a 60-second TTL. At peak, database CPU spikes for a few seconds every minute. Which change targets the cause most directly?",
        options: ["Let one request rebuild the key while others wait", "Double the number of app servers behind the load balancer tier", "Switch eviction to FIFO", "Shorten the TTL to 10 s"],
        answer: 0,
        why: "A spike every minute with a 60-second TTL means a cache stampede: when the hot key expires, many requests miss together and all query the database. A lock (single-flight) lets one request rebuild the key, so the database does that work once per expiry.",
        wrong: { 1: "More app servers send even more simultaneous misses to the same database. The herd gets bigger, not smaller.", 2: "FIFO (first in, first out) is an eviction policy: it decides which item leaves a full cache. The menu is not evicted; it expires on its TTL, so the policy is irrelevant.", 3: "A 10-second TTL makes the key expire six times as often, so the stampede repeats every 10 seconds." },
      }, source: "Portal: Contest Placement Q9" }),
    S("c07-exam", "exam", "Exam line: stampede",
      st(code("e1", "spike every TTL = stampede", 500, 160), code("e2", "lock / single-flight / coalescing", 500, 280, H), code("e3", "+ early refresh, jitter, stale-while-revalidate", 500, 400, H)),
      [
        R("Spot the pattern: a hot key, a fixed TTL, and DB spikes with the same beat. That is a stampede.", [appear("e2")]),
        R("[[Answer with the cause-fix first: one request rebuilds the key while others wait (lock, single-flight, request coalescing)]]. Then add early refresh, TTL jitter and serve-stale. Reject more servers, a new removal rule and a shorter TTL.", [appear("e3")]),
      ], { source: "Practice Bank A.27; pr_written (stampede)" }),
  ]);

// ===== c08 · LRU =====
const chai = tray("lru");
const news = tray("nw");
const newsB = tray("nw2");
const seqRow = (pre, ids) => ["S", "T", "S", "W", "B", "S", "T", "W"].map((t, i) => chip(`${pre}${i}`, t, 150 + i * 100, 80, ids?.[i] ?? {}));
const legend = text("legend", "S Sports · T Tech · W World · B Business", 500, 140);
const ends = [label("old", "← used longest ago", 300, 395), label("new", "just used →", 700, 395)];
// LRU on the news sequence, capacity 3 (guide 4.5)
const nb1 = [news.to(["Sports", "Tech"]), news.to(["Tech", "Sports"]), news.to(["Tech", "Sports", "World"]), news.to(["Sports", "World", "Business"])];
newsB.to(["Sports", "World", "Business"]);
const nb2 = [newsB.to(["World", "Business", "Sports"]), newsB.to(["Business", "Sports", "Tech"]), newsB.to(["Sports", "Tech", "World"])];
const ch = [chai.to(["Dosa", "Idli", "Vada"]), chai.to(["Idli", "Vada", "Dosa"]), chai.to(["Vada", "Dosa", "Upma"])];
C("c08", "LRU: least recently used",
  "LRU evicts the item unused for the longest time. Trace it as a list from oldest-used to newest-used: every access moves the item to the new end; when full, remove from the old end.",
  [
    S("c08-why", "why", "The cache is full. Who leaves?",
      st(box("c1", "item", 300, 250, { w: 140 }), box("c2", "item", 500, 250, { w: 140 }), box("c3", "item", 700, 250, { w: 140 }),
        chip("newc", "new item", 500, 420, { tone: "look" }), label("cap", "room for 3", 500, 330)),
      [
        R("A cache lives in memory, and memory is small. Say ours has room for only 3 items, and all 3 places are taken."),
        R("A new item arrives. ==One old item must leave== to make room. Which one? Pick badly and you throw out something that will be asked for again in a second, causing an extra miss. ++A good rule keeps the items most likely to be used next++.", [tone("trap", "c1", "c2", "c3")]),
      ], { source: `${G} 4.5` }),
    S("c08-build1", "build", "Dosa, Idli, Vada, Dosa, Upma",
      st(stack("lru", "", 500, 300, { w: 460 }), ...ends,
        ["Dosa", "Idli", "Vada", "Dosa", "Upma"].map((t, i) => chip(`o${i}`, t, 140 + i * 180, 120)),
        code("out", "removed: —", 500, 500)),
      [
        R("Rule: remove the item ==not used for the longest time==. Keep a row: left end used longest ago, right end just used. Dosa, Idli, Vada arrive and fill it.", [trace("o0", "o1", "o2"), ch[0]]),
        R("Dosa is asked again: a hit. Being used makes Dosa the newest, so it moves to the right end. Idli is now the one untouched for longest.", [trace("o3"), ch[1]]),
        R("Upma arrives and the cache is full. Remove from the left end: ++Idli leaves++, not Dosa. Upma joins at the right end.", [trace("o4"), ch[2], set("out", "removed: Idli")]),
      ], { source: "Practice Bank A.26 (how to trace); new example, same pattern as Contest Placement Q8" }),
    S("c08-build2", "build", "The news trace, part 1",
      st(seqRow("s"), legend, stack("nw", "", 500, 300, { w: 520 }), ...ends, code("out", "removed: —", 300, 510), code("hits", "hits: 0", 760, 510)),
      [
        R("Worksheet trace, room for 3. Readers open Sports, Tech, Sports, World, Business, Sports, Tech, World. First Sports and Tech: both misses, both join.", [trace("s0", "s1"), nb1[0]]),
        R("Sports again: a hit. ==Sports moves to the right end==, the just-used end.", [trace("s2"), nb1[1], set("hits", "hits: 1")]),
        R("World: a miss. There is still room, so it joins at the right end.", [trace("s3"), nb1[2]]),
        R("Business: a miss, and the cache is full. Tech sits at the left end, used longest ago, so ++Tech leaves++. Business joins on the right.", [trace("s4"), nb1[3], set("out", "removed: Tech")]),
      ], { source: `${G} 4.5 (simulation, capacity 3)` }),
    S("c08-build3", "build", "The news trace, part 2",
      st(seqRow("s", [{ tone: "muted" }, { tone: "muted" }, { tone: "muted" }, { tone: "muted" }, { tone: "muted" }]), legend,
        stack("nw2", "Sports World Business", 500, 300, { w: 520 }), ...ends, code("out", "removed: Tech", 300, 510), code("hits", "hits: 1", 760, 510)),
      [
        R("We left the row at Sports, World, Business. Sports is asked again: a hit, the second one. ==Sports moves to the right end==.", [trace("s5"), nb2[0], set("hits", "hits: 2")]),
        R("Tech: a miss. World is at the left end, so World leaves and Tech joins.", [trace("s6"), nb2[1], set("out", "removed: World")]),
        R("World: a miss again. Business is now at the left end, so Business leaves. Final row: Sports, Tech, World. ++2 hits out of 8 requests++, and Sports, the favourite, was never thrown out.", [trace("s7"), nb2[2], set("out", "removed: Business")]),
      ], { source: `${G} 4.5 ("LRU … → 2 hits")` }),
    S("c08-name", "name", "Name it: eviction, LRU",
      st(code("ev", "eviction = removing an item to make room", 500, 140), code("lru", "LRU: remove the least recently used", 500, 270, H),
        code("how", "every access → move to the new end", 500, 400, H)),
      [
        R("Removing an item from a full cache is **eviction**. The rule that picks the item is the eviction policy."),
        R("Our rule is **LRU**, least recently used: evict the item not used for the longest time. It is the ++default choice++: something used recently is likely to be used again.", [appear("lru", "how")], YR("LRU = jo sabse purana use hua, woh bahar. Hit pe item aage (right end) aata hai.")),
      ], { source: `${G} 4.5; Practice Bank A.26` }),
    S("c08-watch", "watchout", "Watch out: first in is not least recent",
      st(code("t", "came in first → evict it ✗", 500, 160, { tone: "trap" }), code("r", "longest since last use → evict ✓", 500, 290, { tone: "reason", hidden: true }),
        label("why", "a hit renews an item", 500, 380, { hidden: true })),
      [
        R("In the portal's LRU question, one tempting option is the item that came in first. In our Dosa trace that would be Dosa. !!That is a different rule!!: removing the first one inserted, ignoring hits.", []),
        R("LRU counts the latest use, not the arrival. The second Dosa request ++made Dosa the most recently used++, so Idli was the one untouched for longest. Always move an item on a hit.", [appear("r", "why")]),
      ], { source: "Portal: Contest Placement Q8; Practice Bank A.26" }),
    S("c08-check", "check", "Check: who leaves when Poha arrives?",
      st(["Chai", "Samosa", "Maggi", "Chai", "Poha"].map((t, i) => chip(`o${i}`, t, 140 + i * 180, 250)), label("cap", "LRU, room for 3", 500, 360)),
      [R("A real question from the Contest Placement quiz. Trace it on paper first.")],
      { check: {
        prompt: "An LRU cache holds 3 items. Requests arrive in this order: Chai, Samosa, Maggi, Chai, Poha. Which item is evicted when Poha arrives?",
        options: ["Chai", "Samosa", "Maggi", "Nothing is evicted"],
        answer: 1,
        why: "After Chai, Samosa, Maggi the order from oldest-used to newest-used is Chai, Samosa, Maggi. The second Chai is a hit and moves Chai to the newest end: Samosa, Maggi, Chai. Poha needs space, so the oldest-used item leaves: Samosa.",
        wrong: { 0: "Chai came in first, but the second request used it again, making it the most recently used. Evicting Chai is the first-in-first-out answer.", 2: "Maggi was used after Samosa, so Samosa has waited longer since its last use.", 3: "Three items fill a 3-item cache, and Poha is a fourth, different item, so one must leave." },
      }, source: "Portal: Contest Placement Q8" }),
    S("c08-exam", "exam", "Exam line: tracing LRU",
      st(code("e1", "row: oldest-used → newest-used", 500, 160), code("e2", "access → move to the newest end", 500, 270, H), code("e3", "full → remove from the oldest end", 500, 380, H)),
      [
        R("LRU questions give a capacity and a request order. Write the row after every request.", [appear("e2")]),
        R("[[On every access, insert or hit, move the item to the newest end; when full, remove from the oldest end]]. Count the hits as you go: the news trace gives 2.", [appear("e3")]),
      ], { source: "Practice Bank A.26" }),
  ]);

// ===== c09 · LFU and FIFO =====
const fifo = tray("ff");
const lfu = tray("lf");
const fb = [
  [fifo.to(["Sports", "Tech"])],
  [fifo.to(["Sports", "Tech", "World"])],
  [fifo.to(["Tech", "World", "Business"])],
  [fifo.to(["World", "Business", "Sports"])],
  [fifo.to(["Business", "Sports", "Tech"]), fifo.to(["Sports", "Tech", "World"])],
];
const lb = [];
lb.push([lfu.to(["Sports×1", "Tech×1"]), lfu.rename("Sports×1", "Sports×2")]);
lb.push([lfu.to(["Sports×2", "Tech×1", "World×1"])]);
lb.push([lfu.to(["Sports×2", "World×1", "Business×1"])]);
lb.push([lfu.rename("Sports×2", "Sports×3"), lfu.to(["Sports×3", "Business×1", "Tech×1"])]);
lb.push([lfu.to(["Sports×3", "Tech×1", "World×1"])]);
const fends = [label("old", "← came in first", 300, 395), label("new", "came in last →", 700, 395)];
C("c09", "LFU and FIFO",
  "LFU evicts the item with the fewest uses (tie → the one that came in first); FIFO evicts the oldest inserted even if popular. On the news trace FIFO gets 1 hit and throws out Sports.",
  [
    S("c09-why", "why", "Two other rules",
      st(code("r1", "remove whoever came in first?", 500, 200), code("r2", "remove whoever is used least often?", 500, 330)),
      [
        R("\"Least recently used\" is one rule. Two other rules are just as easy to state: ==remove whoever came in first==, like a queue at a ticket window, or remove whoever has been used the fewest times."),
        R("Run all three on the same requests and they keep different items. ++The exam asks you to trace each one++, and to know why one of them is usually a bad idea. Let us trace them on the news sequence.", []),
      ], { source: `${G} 4.5` }),
    S("c09-build1", "build", "Rule: whoever came in first leaves",
      st(seqRow("f"), legend, stack("ff", "", 500, 300, { w: 520 }), ...fends, code("out", "removed: —", 300, 510), code("hits", "hits: 0", 760, 510)),
      [
        R("Now the row is in arrival order, and ==hits do not move anything==. Sports, Tech, then Sports again: a hit, but the row stays Sports, Tech.", [trace("f0", "f1", "f2"), fb[0], set("hits", "hits: 1")]),
        R("World: a miss; it joins. The cache is full.", [trace("f3"), fb[1]]),
        R("Business: remove whoever came in first. That is Sports, ++the most popular item++!", [trace("f4"), fb[2], set("out", "removed: Sports")]),
        R("Sports: now a miss. Tech came in first, so Tech leaves.", [trace("f5"), fb[3], set("out", "removed: Tech")]),
        R("Tech: a miss, World leaves. World: a miss, Business leaves. Only 1 hit out of 8.", [trace("f6", "f7"), fb[4], set("out", "removed: Business")]),
      ], { source: `${G} 4.5 ("FIFO … → 1 hit")` }),
    S("c09-build2", "build", "Rule: fewest uses",
      st(seqRow("u"), legend, stack("lf", "", 500, 300, { w: 560 }), ...fends, code("out", "removed: —", 300, 510), code("hits", "hits: 0", 760, 510)),
      [
        R("Each item now carries a count of its uses. Sports, Tech, Sports: Sports×2, Tech×1, and one hit.", [trace("u0", "u1", "u2"), lb[0], set("hits", "hits: 1")]),
        R("World joins with ×1. Full.", [trace("u3"), lb[1]]),
        R("Business: the fewest uses is 1, a tie between Tech and World. ==Tie → remove the one that came in first==: Tech.", [trace("u4"), lb[2], set("out", "removed: Tech")]),
        R("Sports: a hit, ×3. Tech: World and Business tie at 1; World came first, so World leaves.", [trace("u5", "u6"), lb[3], set("hits", "hits: 2"), set("out", "removed: World")]),
        R("World: Business and Tech tie; Business came first and leaves. 2 hits. ++Sports, used 3 times, is safe++.", [trace("u7"), lb[4], set("out", "removed: Business")]),
      ], { source: `${G} 4.5 (LFU rule "fewest uses, tie → older one"); trace: new example` }),
    S("c09-name", "name", "Name it: FIFO and LFU",
      st(code("ff", "FIFO: evict the oldest inserted", 500, 150), code("lf", "LFU: evict the fewest uses", 500, 280, H), code("tie", "tie → the one inserted first", 500, 390, H)),
      [
        R("The arrival-order rule is **FIFO**, first in, first out: evict the oldest inserted item, even if it is popular. Hits change nothing."),
        R("The count rule is **LFU**, least frequently used: evict the item with the fewest uses; on a tie, ==evict the one inserted first==. It suits steady favourites, such as top products.", [appear("lf", "tie")], YR("LFU = sabse kam baar use hua. FIFO = jo pehle aaya, pehle gaya.")),
      ], { source: `${G} 4.5 (table)` }),
    S("c09-watch", "watchout", "Watch out: FIFO threw out the favourite",
      tb("evict", { reason: "LRU 2 hits · FIFO 1 hit · LFU 2 hits" }),
      [
        R("Compare the three runs on the same eight requests: LRU 2 hits, LFU 2 hits, FIFO 1. !!FIFO threw out Sports!!, the most popular item, just because it arrived first.", [tone("trap", cell("FIFO", "throws out"))]),
        R("That is ++the standard argument for LRU++: recent use predicts the next use. Two more policies exist for simple cases: evict expired items first, or a random one.", [tone("reason", cell("LRU", "good for"))]),
      ], { source: `${G} 4.5 ("FIFO threw out Sports … the standard argument for LRU")` }),
    S("c09-check", "check", "Check: what does LFU remove?",
      st(code("lf", "LFU (Least Frequently Used)", 500, 250), label("full", "space is required", 500, 340)),
      [R("A real question from the portal's caching revision quiz. One option describes a different rule in disguise.")],
      { check: {
        prompt: "A cache has limited storage capacity and uses the LFU (Least Frequently Used) eviction policy. Which item will be removed when space is required?",
        options: ["The item that was inserted most recently", "The item that was accessed most recently", "The item that has been accessed fewest times", "The item that occupies the most memory in size"],
        answer: 2,
        why: "LFU counts how many times each item has been used and evicts the one with the smallest count. LRU would instead look at when each item was last used, and FIFO at when it was inserted. Size plays no part in either.",
        wrong: { 0: "The newest insert is the one FIFO keeps longest. No standard policy evicts the item that just arrived.", 1: "The most recently accessed item is exactly what LRU keeps. Neither LRU nor LFU removes it.", 3: "LFU counts uses, not bytes. Size-based eviction is a different policy." },
      }, source: "Portal: Caching and CDN revision Q3" }),
    S("c09-exam", "exam", "Exam line: three policies",
      st(code("e1", "LRU: longest since last use", 500, 150), code("e2", "LFU: fewest uses (tie → first in)", 500, 260), code("e3", "FIFO: first inserted, even if popular", 500, 370)),
      [
        R("Definition MCQs turn on one word: recently (LRU), frequently (LFU), first (FIFO). Read the option for that word.", []),
        R("[[For a trace, write the row after each request and count the hits; on the news sequence LRU and LFU give 2 hits, FIFO gives 1]]. Then say why FIFO is rarely good."),
      ], { source: "Practice Bank A.26; Milestone Q23" }),
  ]);

// ===== c10 · Where to cache =====
C("c10", "Where to cache",
  "Layers: browser cache → CDN → app cache (Redis) → DB buffer cache. Never cache data that must be exact at the moment of use, such as a balance during payment.",
  [
    S("c10-why", "why", "Caches at every step of the trip",
      st(box("u", "You", 100, 300, { w: 110 }), box("far", "Origin servers far away", 640, 300, { w: 320 }), label("km", "a long round trip", 370, 250, { tone: "trap" })),
      [
        R("A request travels from your phone, across the internet, to app servers, and finally to the DB. ==Every hop costs time==.", [arrow("u", "far")]),
        R("So copies are kept at several points along the way, each holding the data that suits it. ++The closer the copy, the faster the answer++, but the closer copies are also the hardest to update.", []),
      ], { source: `${G} 4.5 (where to cache)` }),
    S("c10-build", "build", "Four places, nearest first",
      st(box("b", "Browser", 110, 260, { w: 130 }), box("e", "Edge server", 350, 260, { w: 180 }, ), box("a", "App + Redis", 610, 260, { w: 180 }), box("d", "DB memory", 860, 260, { w: 170 }),
        label("lb", "logo, CSS", 110, 340, H), label("le", "photos, videos", 350, 340, H), label("la", "sessions, feeds", 610, 340, H), label("ld", "hot table pages", 860, 340, H)),
      [
        R("Nearest: your own browser keeps the site's logo and styling, for you alone.", [appear("lb")]),
        R("Next, edge servers in your city keep photos, videos and static files, shared by everyone nearby.", [arrow("b", "e"), appear("le")]),
        R("Then Redis beside the app keeps sessions, personalised feeds and DB query results. Last, the DB keeps its hot pages in memory.", [arrow("e", "a"), arrow("a", "d"), appear("la", "ld")]),
      ], { source: `${G} 4.5 (where to cache)` }),
    S("c10-name", "name", "Name it: browser cache, CDN",
      st(code("n1", "browser cache: one user's static files", 500, 140), code("n2", "CDN: edge copies for everyone", 500, 260, H), code("n3", "app cache (Redis) · DB buffer cache", 500, 380, H)),
      [
        R("The first layer is the **browser cache**. The edge servers form a **CDN**, a content delivery network, which block 09 covers in detail.", [appear("n2")]),
        R("Then the app cache, usually Redis, and the DB's own buffer cache in memory. Pick the layer by ==who shares the data and how often it changes==.", [appear("n3")], YR("jitna paas cache, utna fast; par update karna utna mushkil.")),
      ], { source: `${G} 4.5` }),
    S("c10-watch", "watchout", "Watch out: never cache a balance at payment",
      st(code("t", "wallet ₹500 cached, real ₹50", 500, 160, { tone: "trap" }), code("r", "pay ₹300 → approved on stale data ✗", 500, 280, { tone: "trap", hidden: true }),
        code("f", "read balance from the DB ✓", 500, 420, { tone: "reason", hidden: true })),
      [
        R("A wallet balance cached at ₹500, while the real balance is now ₹50. A ₹300 payment checks the cache and is approved. !!That is real money lost!!.", [appear("r")]),
        R("Never cache data that ++must be exact at the moment of use++: a balance during payment, payment status, stock at checkout. Read it from the DB, which has the truth.", [appear("f")]),
      ], { source: `${G} 4.5 ("Never cache data that must be exact at the moment of use")` }),
    S("c10-exam", "exam", "Exam line: where to cache",
      st(code("e1", "browser → CDN → Redis → DB buffer", 500, 180), code("e2", "exact-at-use data: no cache", 500, 320, { tone: "trap", hidden: true })),
      [
        R("In the design question, name the layer with a reason: CDN for photos and videos, Redis for feeds and sessions.", [appear("e2")]),
        R("[[Write one sentence on what you will not cache, such as a balance during payment, and why]]: it must be exact when used."),
      ], { source: `${G} 4.5; block 15 diagram question` }),
  ]);

// ===== c11 · Recap =====
C("c11", "Recap and the exam card",
  "Cache-aside, write-through vs write-back, TTL and stale data, invalidation, stampede, LRU/LFU/FIFO: Practice Bank A.26 and A.27, demo written Q4 and Q6.",
  [
    S("c11-recap1", "recap", "Recap: reading and writing",
      st(code("r1", "hit ratio → DB load = total × misses", 500, 90), code("r2", "cache-aside: miss → DB → fill (TTL)", 500, 180),
        code("r3", "write: update DB, delete key", 500, 270), code("r4", "write-through: safe, slower", 500, 360), code("r5", "write-back: fast, loses data on crash", 500, 450)),
      [R("A cache is a small, fast copy in front of the DB; the hit ratio decides how much load the DB still sees. Cache-aside: the app checks the cache, reads the DB on a miss, stores the value with a TTL, and deletes the key on a write. Write-through writes both and is safe but slower; write-back writes the cache and flushes later, so a crash before the flush loses data.")]),
    S("c11-recap2", "recap", "Recap: expiry, eviction, and your PDFs",
      st(code("r1", "TTL: expiry = t + TTL, hits don't extend", 500, 90), code("r2", "stale → delete on write + TTL net", 500, 180),
        code("r3", "stampede → lock + jitter + early refresh", 500, 270), code("r4", "LRU 2 hits · LFU 2 · FIFO 1", 500, 360), code("r5", "Practice Bank A.26, A.27", 500, 450, { tone: "exam" })),
      [R("TTL sets expiry; at t + TTL it is gone. Stale data needs delete-on-write with TTL as a net. A hot key expiring causes a stampede; fix it with a lock, jitter and early refresh. LRU is the default eviction; FIFO can throw out the favourite. The finish screen links the Practice Bank PDF (patterns A.26 and A.27), the Coding Guide and the Syllabus & Exam Guide.")]),
    S("c11-exam", "exam", "Exam card: what the paper asks from caching",
      st(code("x1", "written: cache-aside (demo Q4)", 500, 90), code("x2", "written: write-through vs back (demo Q6)", 500, 190, H),
        code("x3", "MCQ: miss / stale / LFU definitions", 500, 290, H), code("x4", "MCQ: LRU trace (Chai … Poha)", 500, 390, H), code("x5", "MCQ: stampede fix = lock", 500, 490, H)),
      [
        R("[[Two of the ten written answers come from this block: cache-aside and write-through vs write-back]]. Use the four steps: definition, how it works, example, trade-off.", [appear("x2")]),
        R("The MCQs follow Practice Bank patterns A.26 (hit, miss, eviction, traces) and A.27 (stampede). Trace on paper, and pick the fix aimed at the cause.", [appear("x3", "x4", "x5")]),
        R("In the diagram question, say what you cache, where, with what TTL, and what you never cache. The three PDFs on the finish screen hold every past question.", []),
      ], { source: "Demo contest Sections 1 and 3; Practice Bank A.26–A.27" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "DB": "Database: the permanent store of the system's data, kept on disk. Safe but slower than memory.",
  "req/s": "Requests per second: how many requests arrive each second.",
  "RAM": "Random access memory: the fast working memory of a computer. Wiped when the machine restarts.",
  "CPU": "Central processing unit: the processor. A CPU spike means the machine is suddenly very busy.",
  "DNS": "Domain Name System: turns a name like portal.example.org into an IP address. Its answers are cached with a TTL.",
  "IP": "Internet Protocol: an IP address is the numeric address of a machine on the network.",
  "HTTP": "HyperText Transfer Protocol: the request–response protocol of the web (GET, POST, …).",
  "CSS": "Cascading Style Sheets: the file that styles a web page. Rarely changes, so it can be cached for long.",
  "cache": "A small, fast store (usually in memory) in front of a slower store such as a database, holding copies of popular data.",
  "key": "The name a cached item is stored under, such as product:42. The value is the data itself.",
  "Redis": "A popular in-memory key-value store used as a cache (Memcached is another).",
  "cache hit": "The requested key is found in the cache, so the answer comes back without a DB trip.",
  "cache miss": "The requested key is not in the cache, so the app must read the DB (and usually fill the cache).",
  "hit ratio": "Hits ÷ total requests. DB load = total × (1 − hit ratio): 10,000 req/s at 90% → 1,000 to the DB.",
  "TTL": "Time to live: the expiry timer on a cached item. Stored at t with TTL 60 → expired at t + 60. Hits do not extend it.",
  "stale data": "A cached value that is older than the latest value in the database.",
  "cache invalidation": "Removing or updating a cached copy because the source data changed: TTL, delete on write, update on write, events.",
  "event-driven invalidation": "The DB change publishes an event; every service holding a copy listens and deletes its key.",
  "cache-aside": "Lazy loading: the app checks the cache; on a miss it reads the DB, stores the value with a TTL and returns it; on a write it updates the DB and deletes the key.",
  "read-through": "The cache library itself loads from the DB on a miss, so app code is simpler.",
  "write-through": "Every write goes to the cache and the DB synchronously; success only when both are done. Fresh, no loss, slower writes.",
  "write-back": "Write-behind: write to the cache only, acknowledge, and flush to the DB later in batches. Fast, but a crash before the flush loses data.",
  "flush": "In write-back, the later copy of changed cache values to the DB, often in a batch.",
  "write-around": "Write to the DB only; the cache fills on later reads. Avoids caching write-once data; recent writes miss.",
  "hot key": "A cache key requested far more than others, such as the home page or the sale product.",
  "cache stampede": "Thundering herd: a hot key expires and many requests miss at once, all hitting the DB together. Repeats every TTL.",
  "single-flight lock": "Only the request holding the lock rebuilds an expired key; the others wait or get the old value.",
  "request coalescing": "Merging identical waiting requests so the DB is asked once and every caller gets that one answer.",
  "TTL jitter": "Adding a few random seconds to each TTL so that keys stored together do not expire together.",
  "eviction": "Removing an item from a full cache to make room. The eviction policy decides which item.",
  "LRU": "Least recently used: evict the item not used for the longest time. The default choice.",
  "FIFO": "First in, first out: evict the oldest inserted item, even if it is popular. Hits change nothing.",
  "LFU": "Least frequently used: evict the item with the fewest uses; on a tie, the one inserted first.",
  "browser cache": "Copies of static files (logo, CSS) kept by one user's browser.",
  "CDN": "Content delivery network: edge servers near users that cache photos, videos and static files for everyone (block 09).",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "HLD 4 · Caching", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
