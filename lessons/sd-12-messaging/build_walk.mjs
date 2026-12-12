// Generates walk.json for System Design block 12, HLD 8 messaging (walkthrough v2, research/walkthrough-v2/spec.md §7).
// Edit this file, then run:  node lessons/sd-12-messaging/build_walk.mjs
// and check with:            node lessons/sd-12-messaging/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Source of facts: sources/system-design/guide/p7_hld8_10.html §8.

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
  if (moves && moves.length) r.moves = moves.flat();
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
const fly = (id, to) => ({ do: "fly", id, to });
const copy = (id, to, as) => ({ do: "copy", id, to, as });

const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };

T("qvp", ["Queue", "Pub/sub"], [
  ["who gets it", "one consumer", "every subscriber"],
  ["analogy", "bank token counter", "YouTube subscribers"],
  ["use", "share out jobs", "one event, many reactions"],
  ["tools", "SQS, RabbitMQ queue", "Kafka topic, SNS"],
], { corner: "" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Guide HLD 8";

// shared pieces: a producer box, a consumer box, five queue slots (front on the left)
const QX = [260, 380, 500, 620, 740];
const qSlots = (y = 330) => QX.map((x, i) => slot(`q${i + 1}`, "", x, y, { w: 100 }));

// ===== c01 · What a message queue is =====
C("c01", "What a message queue is",
  "Define it first: the producer puts a message in a durable queue and moves on; the consumer takes it at its own pace.",
  [
    S("c01-why", "why", "When one service waits for another",
      st(chip("user", "Riya", 110, 160),
        box("ord", "Order service", 380, 160), box("mail", "Email service", 760, 160),
        label("wait", "waits for the reply", 570, 250, H),
        label("down", "crashed", 760, 250, { tone: "trap", hidden: true }),
        code("fail", "order failed ✗", 380, 400, { tone: "trap", hidden: true })),
      [
        R("Riya places an order. The Order service saves it, then calls the Email service to send her a receipt. ==It waits for the reply== before it tells Riya anything.", [arrow("user", "ord"), arrow("ord", "mail"), appear("wait")]),
        R("Now the Email service crashes. The call never comes back. The Order service gives up, and ++Riya's order fails because of an email++. A small helper has knocked out the most important job.", [tone("trap", "mail"), appear("down", "fail")]),
        R("We want the Order service to finish its own work and move on, and let the email happen whenever the Email service is ready."),
      ], { source: `${G} §8.1` }),
    S("c01-picture", "picture", "Picture it: the order rail in a kitchen",
      st(box("waiter", "Waiter", 140, 200), box("cook", "Cook", 860, 200),
        ...[300, 420, 540, 660].map((x, i) => slot(`r${i + 1}`, "", x, 200, { w: 100 })),
        label("rail", "the rail", 480, 270),
        chip("s1", "T4", 140, 320, H), chip("s2", "T7", 140, 320, H), chip("s3", "T2", 140, 320, H),
        slot("hand", "", 860, 320, { w: 100 })),
      [
        R("In a busy restaurant, a waiter writes an order slip and pins it on a rail. ==The waiter does not stand at the stove== waiting. He goes back to the tables.", [appear("s1"), fly("s1", "r1")]),
        R("More slips arrive: table 7, table 2. A rush of fifty orders just makes the rail longer. ++The kitchen does not crash++; the slips wait their turn.", [appear("s2"), fly("s2", "r2"), appear("s3"), fly("s3", "r3")]),
        R("The cook takes the oldest slip when free, cooks it, then takes the next. Waiter and cook never wait for each other. The rail sits in the middle.", [fly("s1", "hand"), fly("s2", "r1"), fly("s3", "r2")]),
      ], { source: `${G} §8.1 (analogy: a restaurant order rail)` }),
    S("c01-build", "build", "Build it: a box in the middle",
      st(box("ord", "Order service", 150, 130), box("mail", "Email service", 850, 130),
        ...qSlots(),
        label("front", "front", 260, 400), label("back", "back", 740, 400),
        chip("n1", "#101", 150, 230, H), chip("n2", "#102", 150, 230, H), chip("n3", "#103", 150, 230, H),
        code("ok", "\"Order placed\" to Riya", 360, 520, { tone: "reason", hidden: true }),
        slot("take", "", 850, 230, { w: 100 })),
      [
        R("Put a box between the two services. The Order service writes a small note, ==#101: send a receipt==, and drops it at the front of the box.", [appear("n1"), fly("n1", "q1")]),
        R("Then it replies to Riya at once. ++It never calls the Email service++, so it cannot be blocked by it. Two more orders add notes #102 and #103 behind the first.", [appear("ok", "n2"), fly("n2", "q2"), appear("n3"), fly("n3", "q3")]),
        R("When the Email service is free, it takes the note at the front, #101. The others move up one place. The oldest note always goes first: first in, first out (FIFO).", [fly("n1", "take"), fly("n2", "q1"), fly("n3", "q2")]),
      ], { source: `${G} §8.1` }),
    S("c01-name", "name", "Name it: message queue, producer, consumer",
      st(box("p", "Producer", 150, 150, H), box("q", "Message queue", 500, 150, H), box("c", "Consumer", 850, 150, H),
        label("pl", "Order service", 150, 225, H), label("cl", "Email service", 850, 225, H),
        code("m", "message: #101 send receipt", 500, 330, H),
        code("tools", "Kafka · RabbitMQ · SQS", 500, 460, H)),
      [
        R("The box in the middle is a **message queue**. Each note in it is a **message**: a small piece of data saying what happened or what to do.", [appear("q", "m")]),
        R("The service that puts messages in is the **producer**. The service that takes them out and does the work is the **consumer**. Here: Order service produces, Email service consumes.", [appear("p", "c", "pl", "cl"), arrow("p", "q"), arrow("q", "c")]),
        R("The queue stores messages safely on disk until a consumer handles them. Real products: Kafka, RabbitMQ and SQS (Amazon Simple Queue Service).", [appear("tools")], YR("producer daalta hai, consumer uthata hai, beech mein queue.")),
      ], { source: `${G} §8.1; Practice Bank B, demo Q10` }),
    S("c01-exam", "exam", "Exam line: start with the definition",
      st(code("d1", "producer → queue → consumer", 500, 200), code("d2", "\"puts and moves on\"", 500, 320, H)),
      [
        R("The demo paper asks: [[Why put a message queue (Kafka, RabbitMQ, SQS) between two services? Give two benefits and one new problem.]]"),
        R("Your first sentence is the definition: the producer puts a message in a durable queue (kept safely on disk) and moves on; the consumer processes it at its own pace. The next concepts give you the two benefits and the problem.", [appear("d2")]),
      ], { source: "Demo contest, Section 3 written Q10 (Practice Bank B, demo Q10)" }),
  ]);

// ===== c02 · Decoupling and a faster response =====
C("c02", "Decoupling and a faster response",
  "Benefit 1, decoupling: the producer does not wait for, or even know, the consumer; if the consumer is down, messages wait and nothing is lost.",
  [
    S("c02-why", "why", "Two problems with calling directly",
      st(box("ord", "Order service", 200, 150), box("mail", "Email service", 800, 150),
        code("p1", "1. Email down → order fails", 500, 320, { tone: "trap", hidden: true }),
        code("p2", "2. Riya waits for slow work", 500, 420, { tone: "trap", hidden: true })),
      [
        R("Look again at the direct call from the Order service to the Email service. It causes two separate problems.", [arrow("ord", "mail")]),
        R("First, ==the two services live or die together==. If the Email service is down, orders fail too.", [appear("p1")]),
        R("Second, the user waits for every step in the chain, even work she does not need to wait for. ++A slow helper makes the whole request slow.++ The queue fixes both.", [appear("p2")]),
      ], { source: `${G} §8.1` }),
    S("c02-build1", "build", "Build it: the consumer goes down",
      st(box("ord", "Order service", 150, 130), box("mail", "Email service", 850, 130),
        ...qSlots(),
        chip("n1", "#101", 150, 230, H), chip("n2", "#102", 150, 230, H), chip("n3", "#103", 150, 230, H),
        label("down", "down for 10 minutes", 850, 210, { tone: "trap", hidden: true }),
        code("ok", "every order: \"placed\" ✓", 370, 500, { tone: "reason", hidden: true }),
        slot("take", "", 850, 290, { w: 100 })),
      [
        R("The Email service crashes and stays down for ten minutes. During that time, orders keep coming in.", [tone("trap", "mail"), appear("down")]),
        R("The Order service does not notice. It drops #101, #102 and #103 into the queue and tells each customer the order is placed. ==Orders keep working.==", [appear("n1"), fly("n1", "q1"), appear("n2"), fly("n2", "q2"), appear("n3"), fly("n3", "q3"), appear("ok")]),
        R("The Email service comes back. The notes are still there, ++stored safely until someone handles them++. It starts with #101. No receipt is lost; they are just late.", [tone("ink", "mail"), hide("down"), fly("n1", "take"), fly("n2", "q1"), fly("n3", "q2")]),
      ], { source: `${G} §8.1 table, row Decoupling` }),
    S("c02-build2", "build", "Build it: slow work leaves the request",
      st(chip("user", "Aman", 100, 130), box("up", "Upload service", 370, 130),
        code("fast", "\"Upload received\" ✓", 370, 250, { tone: "reason", hidden: true }),
        slot("q1", "", 640, 130, { w: 120 }), chip("job", "video", 370, 360, H),
        box("tr", "Transcoder", 880, 130, H), label("later", "runs later, minutes", 880, 210, H)),
      [
        R("Aman uploads a video. Turning it into many sizes (transcoding) takes minutes. With a direct call he would stare at a spinner the whole time.", [arrow("user", "up")]),
        R("Instead, the Upload service saves the file, drops a note \"transcode this video\" in a queue, and ==replies at once==: Upload received.", [appear("job"), fly("job", "q1"), appear("fast")]),
        R("A Transcoder service takes the note and does the slow work later. ++The slow work has left the request path++, so the user's wait is short.", [appear("tr", "later"), arrow("q1", "tr")]),
      ], { source: `${G} §8.1 table, row Faster response` }),
    S("c02-name", "name", "Name it: synchronous, asynchronous, decoupling",
      st(code("sync", "call → wait → reply", 500, 140, H), code("async", "drop note → move on", 500, 270, H),
        code("dec", "producer does not know the consumer", 500, 420, H)),
      [
        R("A **synchronous call** means the caller waits for the reply before it continues, like a phone call. The direct call was synchronous.", [appear("sync")]),
        R("**Asynchronous** means the caller hands off the work and continues without waiting, like a letter in a post box. A queue makes the call asynchronous.", [appear("async")]),
        R("**Decoupling** means the producer does not depend on the consumer: it does not wait for it, need it to be up, or even know who it is.", [appear("dec")], YR("decoupling = ek gire toh doosra chalta rahe.")),
      ], { source: `${G} §8.1 table` }),
    S("c02-watch", "watchout", "Watch out: decoupled is not instant",
      st(code("right", "order: instant ✓", 280, 200), code("late", "email: later", 720, 200, { tone: "trap" }),
        label("ec", "eventual consistency", 720, 290, H)),
      [
        R("A common slip: \"the queue makes the email faster\". !!It does not!!. The order is fast because the email is no longer in its path. The email itself arrives a little later.", [mark("late")]),
        R("So the result is not visible at once. The receipt shows up seconds or minutes later. That is eventual consistency, from block 11: the parts agree after a delay.", [appear("ec")]),
      ], { source: `${G} §8.1, "New problems": eventual consistency and delay` }),
    S("c02-check", "check", "Check: the consumer is down",
      st(box("ord", "Order service", 200, 220), box("q", "queue", 500, 220), box("mail", "Email service", 800, 220, { tone: "trap" })),
      [R("Think about where the notes wait while the Email service is down.")],
      { check: {
        prompt: "The Order service puts a message in a queue for every order. The Email service, the consumer, is down for 10 minutes. What happens to orders placed in those 10 minutes?",
        options: ["The orders fail until the Email service is back", "The orders succeed; their messages wait in the queue and the emails go out when the Email service recovers", "The orders succeed, but their emails are lost for good", "The queue sends the emails itself"],
        answer: 1,
        why: "This is decoupling. The producer only needs the queue to be up, not the consumer. The messages are stored durably until a consumer handles them, so the emails are late but not lost. The orders never noticed the crash.",
        wrong: { 0: "That is what happens with a direct synchronous call. With a queue the Order service never calls the Email service.", 2: "The queue stores messages until they are handled, so nothing is lost; the emails are only delayed.", 3: "A queue only stores and hands out messages. The consumer does the work." },
      } }),
    S("c02-exam", "exam", "Exam line: benefit 1",
      st(code("b1", "Benefit 1: decoupling", 500, 200), label("eg", "Email service down → orders still work", 500, 290)),
      [
        R("[[Benefit 1, decoupling: the producer does not wait for or know the consumer; if the Email service is down, messages wait and nothing is lost.]]"),
        R("Add the faster response as a bonus point: slow work such as video transcoding leaves the request path, so the user gets \"Upload received\" at once."),
      ], { source: "Practice Bank B, demo Q10" }),
  ]);

// ===== c03 · Absorbing spikes =====
C("c03", "Absorbing spikes: load levelling",
  "Benefit 2, absorbing spikes: a burst just makes the queue longer, and consumers drain it at a steady rate instead of the database falling over.",
  [
    S("c03-why", "why", "A sale at noon",
      st(code("clock", "12:00 sale opens", 500, 100),
        code("in", "50,000 orders in 1 minute", 500, 210, { hidden: true }),
        code("cap", "database: 5,000 a minute", 500, 320, { hidden: true }),
        code("boom", "10 times too many ✗", 500, 450, { tone: "trap", hidden: true })),
      [
        R("A flash sale opens at 12:00. In the first minute, 50,000 people place orders. Then it calms down.", [appear("in")]),
        R("The order-processing workers and their database can safely handle ==5,000 orders a minute==. That is plenty on a normal day.", [appear("cap")]),
        R("Sent straight through, the database gets 50,000 ÷ 5,000 = ++10 times more than it can take++ in that minute. It slows down, times out and may crash, so even the normal orders fail.", [appear("boom")]),
      ], { source: `${G} §8.1 table, row Absorbing traffic spikes` }),
    S("c03-build1", "build", "Build it: the queue fills",
      st(box("shop", "Order service", 150, 120), box("work", "Workers: 5,000 a minute", 790, 120),
        ...[180, 305, 430, 555, 680, 805].map((x, i) => chip(`o${i + 1}`, "order", x, 300, H)),
        code("time", "12:00", 150, 460), code("wait", "waiting: 0", 560, 460)),
      [
        R("Put a queue in front of the workers. At 12:00 the orders pour in. Each one becomes a message in the queue, and ==the queue simply gets longer==.", [appear("o1", "o2", "o3", "o4", "o5", "o6"), set("wait", "waiting: 50,000")]),
        R("The workers do not speed up. They keep taking 5,000 orders a minute, their safe pace. ++The database never sees more than it can handle.++", [arrow("shop", "work"), mark("work")]),
        R("At 12:01 the rush is over. The workers have finished 5,000, so 50,000 − 5,000 = 45,000 orders are still waiting.", [set("time", "12:01"), set("wait", "waiting: 45,000"), hide("o1")]),
      ], { source: `${G} §8.1 (numbers: 50k a minute queued, workers 5k a minute)` }),
    S("c03-build2", "build", "Build it: the queue drains",
      st(box("work", "Workers: 5,000 a minute", 500, 110),
        ...[250, 375, 500, 625, 750].map((x, i) => chip(`o${i + 2}`, "order", x, 270)),
        code("time", "12:01", 260, 430), code("wait", "waiting: 45,000", 640, 430)),
      [
        R("No new rush arrives, so each minute the waiting count drops by 5,000. At 12:02 it is 40,000.", [set("time", "12:02"), set("wait", "waiting: 40,000"), hide("o2")]),
        R("At 12:05 it is 25,000. The workers have kept the same steady pace the whole time. ==Nothing crashed.==", [set("time", "12:05"), set("wait", "waiting: 25,000"), hide("o3", "o4")]),
        R("At 12:10 the queue is empty: 50,000 orders ÷ 5,000 a minute = 10 minutes. ++The price is delay++: the last customers got their confirmation email ten minutes late.", [set("time", "12:10"), set("wait", "waiting: 0"), hide("o5", "o6")]),
      ], { source: `${G} §8.1` }),
    S("c03-name", "name", "Name it: load levelling, backlog, consumer lag",
      st(code("in", "in: a spike", 180, 150), box("q", "queue", 500, 150), code("out", "out: steady", 820, 150),
        code("bl", "backlog at 12:01: 45,000", 500, 300, H), code("lag", "consumer lag: how far behind", 500, 420, H)),
      [
        R("Turning a spike of arrivals into a steady flow of work is **load levelling** (also called absorbing spikes). The queue is the shock absorber.", [arrow("in", "q"), arrow("q", "out")]),
        R("The messages waiting in the queue are the **backlog**. At 12:01 the backlog was 45,000.", [appear("bl")]),
        R("How far the consumers are behind the producers is the **consumer lag**. Teams watch queue length and lag to know when to add workers.", [appear("lag")], YR("queue lambi ho sakti hai, database nahi girta.")),
      ], { source: `${G} §8.1 ("monitor queue length, consumer lag")` }),
    S("c03-watch", "watchout", "Watch out: a queue does not add capacity",
      st(code("bad", "in 6,000 a minute, forever", 500, 130, { tone: "trap" }), code("grow", "backlog grows by 1,000 a minute", 500, 240, { tone: "trap", hidden: true }),
        code("fix", "double the workers: 10,000 a minute", 500, 380, { tone: "reason", hidden: true }), code("five", "50,000 ÷ 10,000 = 5 minutes", 500, 480, { hidden: true })),
      [
        R("A queue only helps with ==bursts==. If orders arrive at 6,000 a minute all day and workers do 5,000, !!the backlog grows forever!!. The queue hides the problem; it does not solve it.", [appear("grow")]),
        R("The real fix is more consumers. Because they are separate from the producer, you can add workers when the queue grows: independent scaling. With twice the workers, the noon burst clears in 5 minutes.", [appear("fix", "five")]),
      ], { source: `${G} §8.1 table, row Independent scaling` }),
    S("c03-check", "check", "Check: when is it empty?",
      st(code("a", "30,000 jobs arrive in one minute", 500, 200), code("b", "workers: 3,000 a minute", 500, 320)),
      [R("Count from the moment the burst starts. Workers start at once.")],
      { check: {
        prompt: "A burst of 30,000 jobs arrives in one minute and then stops. Workers take jobs from the queue at a steady 3,000 a minute, starting at once. When is the queue empty?",
        options: ["10 minutes after the burst starts", "1 minute after the burst starts", "30 minutes after the burst starts", "Never; the queue keeps growing"],
        answer: 0,
        why: "The workers finish 3,000 jobs every minute from the start, so 30,000 ÷ 3,000 = 10 minutes. After the first minute 27,000 are still waiting, and those take 9 more minutes. That delay is the price of load levelling.",
        wrong: { 1: "That assumes the workers keep up with the burst. They only do 3,000 a minute, so the rest waits.", 2: "That divides by 1,000 instead of 3,000. Workers do 3,000 a minute.", 3: "The arrivals stop after one minute, so the workers catch up. A queue grows forever only when arrivals stay above the work rate." },
      } }),
    S("c03-exam", "exam", "Exam line: benefit 2",
      st(code("b2", "Benefit 2: absorbing spikes", 500, 200), label("eg", "50,000 in a minute, drained at 5,000 a minute", 500, 290)),
      [
        R("[[Benefit 2, absorbing spikes (load levelling): a burst just grows the queue; workers drain it steadily instead of the database crashing.]]"),
        R("Give the number example: a sale queues 50,000 orders a minute while workers process 5,000 a minute. Name the extras too: retries and independent scaling (add consumers when the queue grows)."),
      ], { source: "Practice Bank B, demo Q10" }),
  ]);

// ===== c04 · Acknowledgements and duplicates =====
C("c04", "Acknowledgements and duplicates",
  "The new problem: delivery is at-least-once, so a consumer that crashes before acknowledging gets the message again: double email, double charge.",
  [
    S("c04-why", "why", "What if the consumer crashes halfway?",
      st(box("q", "queue", 200, 200), box("w", "Payment worker", 750, 200),
        chip("m", "m7: charge ₹500", 470, 340), label("crash", "crashes mid-way", 750, 280, { tone: "trap", hidden: true })),
      [
        R("A payment worker takes message m7, \"charge Riya ₹500\", from the queue. Halfway through, the machine loses power.", [appear("crash"), tone("trap", "w")]),
        R("If the queue deleted m7 the moment it was handed out, ==m7 would be gone for good==. Riya's order would never be paid. The queue needs a rule for this: when may it delete a message?"),
        R("The answer is the one rule behind both the queue's safety and its biggest new problem."),
      ], { source: `${G} §8.1 table, row Reliability / retries` }),
    S("c04-build1", "build", "Build it: \"done\" before delete",
      st(box("q", "queue", 170, 200), box("w", "Worker A", 800, 200),
        chip("m", "m7", 170, 320), slot("at", "", 800, 320, { w: 100 }),
        code("done", "\"done with m7\"", 500, 450, { tone: "reason", hidden: true }),
        label("kept", "kept until done", 170, 390)),
      [
        R("The rule: the queue hands m7 to a worker but ==keeps its own copy==. It deletes m7 only when the worker says \"done\".", [copy("m", "at", "m-a")]),
        R("Worker A charges ₹500 and then sends \"done with m7\". Now the queue deletes m7. Normal case: one charge.", [appear("done"), arrow("w", "q")]),
        R("If no \"done\" arrives within a time limit, the queue assumes the worker died and ++gives m7 to another worker++. So a crash never loses a message.", [mark("kept")]),
      ], { source: `${G} §8.1 ("Message stays in the queue until acknowledged")` }),
    S("c04-build2", "build", "Build it: crash after the work, before \"done\"",
      st(box("q", "queue", 150, 150), box("a", "Worker A", 500, 150), box("b", "Worker B", 850, 150),
        chip("m", "m7", 150, 270), slot("sa", "", 500, 270, { w: 100 }), slot("sb", "", 850, 270, { w: 100 }),
        code("c1", "charged ₹500", 500, 390, { hidden: true }), code("c2", "charged ₹500", 850, 390, { hidden: true }),
        code("tot", "Riya pays ₹1,000 ✗", 500, 510, { tone: "trap", hidden: true })),
      [
        R("Now the unlucky timing. Worker A takes m7 and ==charges ₹500==. Then it crashes, just before it can say \"done\".", [copy("m", "sa", "m-a"), appear("c1"), tone("trap", "a")]),
        R("The queue waited, heard no \"done\", and handed m7 out again, to Worker B. Worker B has no idea that m7 was already charged.", [copy("m", "sb", "m-b")]),
        R("Worker B charges ₹500 again. ++Riya pays ₹1,000 for one order.++ The same could send her two emails. The safety rule caused a duplicate.", [appear("c2", "tot")]),
      ], { source: `${G} §8.1, "New problems": duplicates` }),
    S("c04-name", "name", "Name it: acknowledgement, at-least-once, dead-letter queue",
      st(code("ack", "ack = \"done with m7\"", 500, 110, H), code("alo", "at-least-once: never lost, maybe twice", 500, 220, H),
        code("poi", "fails every time → stop retrying", 500, 340, H), box("dlq", "dead-letter queue", 500, 460, H)),
      [
        R("The \"done\" signal is an **acknowledgement**, ack for short. The queue deletes a message only after the ack.", [appear("ack")]),
        R("So every message is delivered one or more times: **at-least-once delivery**. It is never lost, but a crash before the ack means a second copy. Most queues work this way.", [appear("alo")]),
        R("A **poison message** is one that crashes every consumer, again and again. After a few tries the queue moves it to a **dead-letter queue**, a side queue that people inspect by hand.", [appear("poi", "dlq")], YR("ack nahi aaya toh message dobara aayega.")),
      ], { source: `${G} §8.1 (acknowledged; dead-letter queue; poison messages)` }),
    S("c04-watch", "watchout", "Watch out: not \"exactly once\"",
      st(code("w", "\"the queue delivers exactly once\"", 500, 180, { tone: "trap" }), code("r", "at-least-once → duplicates possible", 500, 320, { tone: "reason", hidden: true })),
      [
        R("The trap answer: !!\"a queue guarantees each message is processed exactly once\"!!. The usual guarantee is weaker.", [mark("w")]),
        R("At-least-once means duplicates are the price of never losing a message. ++The queue cannot fix this alone++, because only the consumer knows whether the work already happened. The fix lives in the consumer: the next concept.", [appear("r")]),
      ], { source: `${G} §8.1 ("delivery is usually at-least-once")` }),
    S("c04-exam", "exam", "Exam line: the new problem",
      st(code("p", "Problem: duplicates", 500, 200), label("eg", "crash before ack → charged twice", 500, 290)),
      [
        R("[[New problem, duplicates: delivery is at-least-once, so a consumer that crashes before acknowledging gets the message again and could charge or email twice.]]"),
        R("Always name the fix in the same answer: a consumer that makes the repeat harmless, explained next. The demo's model answer also mentions ordering as a second problem."),
      ], { source: "Practice Bank B, demo Q10" }),
  ]);

// ===== c05 · Idempotent consumers =====
C("c05", "Idempotent consumers",
  "Fix for duplicates: make consumers idempotent; store processed message IDs and check before acting.",
  [
    S("c05-why", "why", "Make the second copy harmless",
      st(chip("m1", "m7", 300, 220), chip("m2", "m7", 700, 220), code("goal", "2 deliveries → 1 charge", 500, 380, { tone: "reason", hidden: true })),
      [
        R("We cannot stop the queue from sending m7 twice. That is the price of never losing it.", [mark("m1", "m2")]),
        R("So change the question. Instead of \"how do we stop the second copy?\", ask ==\"how do we make the second copy do nothing?\"== If a repeat is harmless, duplicates stop mattering.", [appear("goal")]),
      ], { source: `${G} §8.1 ("Fix: make consumers idempotent")` }),
    S("c05-picture", "picture", "Picture it: the lift button",
      st(box("btn", "lift button", 300, 220), code("p", "press × 5", 300, 340, { hidden: true }), code("one", "lift called once", 700, 280, { tone: "reason", hidden: true })),
      [
        R("Press the lift button once and it lights up. The lift is called. Now press it four more times, impatiently.", [appear("p")]),
        R("The lift still comes ==once==. The button checks \"am I already lit?\" and does nothing new. Pressing again is harmless. We want our payment worker to behave like that button.", [appear("one"), arrow("p", "one")]),
      ], { source: "Guide HLD 10.2 (analogy: a lift button)" }),
    S("c05-build1", "build", "Build it: a list of finished jobs",
      st(box("w", "Payment worker", 200, 120), code("list", "done: m5, m6", 700, 120),
        chip("m", "m7", 200, 250), code("q1", "is m7 in the list? no", 500, 360, { hidden: true }),
        code("act", "charge ₹500 + save m7", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Give the worker a small table in its database (DB): the identifiers (IDs) of messages it has finished. Right now it holds m5 and m6.", [mark("list")]),
        R("m7 arrives. Before doing anything, the worker checks: ==is m7 in the list?== It is not, so this is new work.", [appear("q1")]),
        R("It charges ₹500 and adds m7 to the list, ++in one database step that either fully happens or does not happen at all++. Then, unluckily, it crashes before the ack.", [appear("act"), set("list", "done: m5, m6, m7"), tone("trap", "w")]),
      ], { source: `${G} §8.1 ("store processed message IDs; check before acting")` }),
    S("c05-build2", "build", "Build it: the repeat does nothing",
      st(box("w", "Worker B", 200, 120), code("list", "done: m5, m6, m7", 700, 120),
        chip("m", "m7 again", 200, 250), code("q1", "is m7 in the list? yes", 500, 360, { hidden: true }),
        code("skip", "skip the charge, send ack", 500, 460, { hidden: true }), code("tot", "Riya pays ₹500 ✓", 830, 250, { tone: "reason", hidden: true })),
      [
        R("No ack came, so the queue hands m7 to Worker B, exactly as before. Worker B reads the same list.", [mark("m")]),
        R("It checks: is m7 in the list? ==Yes.== So the charge already happened.", [appear("q1")]),
        R("Worker B skips the charge and just sends the ack, so the queue finally deletes m7. ++Riya pays ₹500 once++, even though m7 was delivered twice.", [appear("skip", "tot")]),
      ], { source: `${G} §8.1` }),
    S("c05-name", "name", "Name it: idempotent consumer",
      st(code("def", "f(f(x)) = f(x)", 500, 130, H), code("ic", "check ID → act → save ID", 500, 270, H),
        code("eg", "lift button · set status = PAID", 500, 410, H)),
      [
        R("An operation is **idempotent** if doing it many times has the same effect as doing it once. Pressing the lift button is idempotent. \"Charge ₹500\" on its own is not.", [appear("def", "eg")]),
        R("A consumer that turns repeats into no-ops is an **idempotent consumer**. The usual recipe: keep the IDs of processed messages, check before acting, and save the ID together with the work.", [appear("ic")], YR("ek baar karo ya paanch baar, result same: idempotent.")),
      ], { source: `${G} §8.1; HLD 10.2 definition` }),
    S("c05-watch", "watchout", "Watch out: save the ID with the work",
      st(code("bad1", "1. charge ₹500", 300, 170, { tone: "trap" }), code("gap", "crash here", 300, 270, { tone: "trap", hidden: true }), code("bad2", "2. save m7", 300, 370, { tone: "trap" }),
        code("good", "charge + save m7: one step", 720, 270, { tone: "reason", hidden: true })),
      [
        R("A near miss: charge first, and save the ID later in a separate step. !!If the worker crashes between the two!!, m7 is not in the list, and the repeat charges again.", [appear("gap")]),
        R("So the ID must be saved ==in the same all-or-nothing database step as the work==, or the work itself must refuse repeats (for example a unique ID column). Then there is no gap to fall into.", [appear("good")]),
      ], { source: `${G} §8.1; HLD 10.2 ("A unique DB constraint on the key stops races")` }),
    S("c05-check", "check", "Check: the double welcome email",
      st(box("q", "queue", 250, 220), box("e", "Email consumer", 700, 220), code("x", "welcome email × 2", 700, 340, { tone: "trap" })),
      [R("The crashes cannot be prevented. Pick the fix that makes a repeat harmless.")],
      { check: {
        prompt: "An email consumer sometimes sends the same welcome email twice: it crashes after sending but before acknowledging, and the queue redelivers. What is the best fix?",
        options: ["Switch the producer to a direct synchronous call", "Add more email consumers", "Make the consumer idempotent: store each processed message ID and skip a message whose ID is already stored", "Stop sending acknowledgements"],
        answer: 2,
        why: "Redelivery after a crash is how at-least-once delivery protects messages, so it will keep happening. An idempotent consumer checks the message ID before acting, so the second copy is skipped and only acknowledged.",
        wrong: { 0: "That throws away decoupling: a down email service would block sign-ups again. The fix belongs in the consumer.", 1: "More consumers drain faster but still redeliver after a crash; any of them could send the duplicate.", 3: "Without acknowledgements the queue never deletes messages and redelivers everything, so duplicates get worse." },
      } }),
    S("c05-exam", "exam", "Exam line: the fix",
      st(code("f", "Fix: idempotent consumers", 500, 200), label("eg", "track processed message IDs", 500, 290)),
      [
        R("[[Fix for duplicates: make consumers idempotent; track processed message IDs and skip a message already done.]]"),
        R("One sentence is enough in the written answer, but never leave it out. A problem with no fix scores less than a problem with its fix."),
      ], { source: "Practice Bank B, demo Q10" }),
  ]);

// ===== c06 · Ordering and the other costs =====
C("c06", "Ordering, partition keys and other costs",
  "Ordering can break across partitions or consumers: use the entity ID (order_id) as the partition key, or sequence numbers; queues also add delay and extra infrastructure.",
  [
    S("c06-why", "why", "Two messages, wrong order",
      st(chip("c", "#42 created", 300, 200), chip("x", "#42 cancelled", 700, 200),
        code("want", "final: cancelled", 500, 360, { tone: "reason", hidden: true })),
      [
        R("A customer places order #42 and, a second later, cancels it. The producer sends two messages, in this order: \"#42 created\", then \"#42 cancelled\".", [arrow("c", "x")]),
        R("The right final state is ==cancelled==. But with several consumers working side by side, who promises that the first message is handled first?", [appear("want")]),
      ], { source: `${G} §8.1, "New problems": ordering` }),
    S("c06-build1", "build", "Build it: two lanes race",
      st(box("q", "queue", 120, 300),
        box("w1", "Worker 1 (slow)", 520, 160), box("w2", "Worker 2 (fast)", 520, 440),
        chip("c", "created", 120, 160, H), chip("x", "cancelled", 120, 440, H),
        code("db", "order #42: ?", 800, 300),
        slot("s1", "", 760, 160, { w: 160 }), slot("s2", "", 760, 440, { w: 190 })),
      [
        R("The queue hands \"created\" to Worker 1 and \"cancelled\" to Worker 2, in the right order. Both start at once.", [appear("c", "x")]),
        R("Worker 1 is slow today. Worker 2 finishes first and writes ==cancelled==.", [fly("x", "s2"), set("db", "order #42: cancelled")]),
        R("Then Worker 1 finishes and writes created. ++The order is active again, after the customer cancelled it.++ Each worker did its job correctly; the order of the work broke.", [fly("c", "s1"), set("db", "order #42: active ✗"), tone("trap", "db")]),
      ], { source: `${G} §8.1` }),
    S("c06-build2", "build", "Build it: one lane per order",
      st(code("l1", "lane 1: #42 …", 300, 160), code("l2", "lane 2: #57 …", 300, 300), code("l3", "lane 3: #63 …", 300, 440),
        box("w1", "Worker 1", 760, 160), box("w2", "Worker 2", 760, 300), box("w3", "Worker 3", 760, 440),
        code("rule", "lane = hash(order_id)", 500, 550, { tone: "reason", hidden: true })),
      [
        R("Fix: split the queue into lanes, and send ==every message about one order down the same lane==. Each lane is handled by one worker, in arrival order.", [arrow("l1", "w1"), arrow("l2", "w2"), arrow("l3", "w3")]),
        R("Pick the lane from the order's identifier, so #42's \"created\" and \"cancelled\" both go to lane 1. Worker 1 handles created, then cancelled. Final state: cancelled ✓.", [appear("rule"), mark("l1")]),
        R("Different orders still run in parallel on other lanes, so ++we keep the speed and get the order back++ where it matters: within one order."),
      ], { source: `${G} §8.1 ("use the entity ID (order_id) as the partition key")` }),
    S("c06-name", "name", "Name it: partition and partition key",
      st(code("p", "partition = one ordered lane", 500, 150, H), code("k", "partition key = order_id", 500, 280, H),
        code("v", "or: sequence number / version check", 500, 420, H)),
      [
        R("Each lane is a **partition**. Kafka keeps messages in order only within a partition, never across partitions.", [appear("p")]),
        R("The field that chooses the partition is the **partition key**. Use the entity's ID, here order_id, so all events of one order stay in one partition, in order.", [appear("k")], YR("ek order ke saare messages, ek hi partition mein.")),
        R("Another fix: put a sequence number or version in each message, and let the consumer ignore anything older than what it has already applied.", [appear("v")]),
      ], { source: `${G} §8.1` }),
    S("c06-watch", "watchout", "Watch out: a queue is not free",
      st(code("d", "delay: result not instant", 500, 100, { tone: "trap" }), code("i", "one more system to run and watch", 500, 210, { tone: "trap", hidden: true }),
        code("m", "watch queue length, consumer lag", 500, 320, { hidden: true }), code("g", "harder debugging; dead-letter queue", 500, 430, { tone: "trap", hidden: true })),
      [
        R("Duplicates and ordering are the big two, but list the other costs too. First, delay: ==the result is not visible immediately== (eventual consistency).", [mark("d")]),
        R("Second, ++extra infrastructure++: the queue is one more system to run, keep available and monitor (queue length, consumer lag).", [appear("i", "m")]),
        R("Third, harder debugging: one request now hops across services at different times, and poison messages need a dead-letter queue.", [appear("g")]),
      ], { source: `${G} §8.1, "New problems"` }),
    S("c06-check", "check", "Check: pick the partition key",
      st(code("e", "PaymentStarted · PaymentFailed · PaymentRetried", 500, 220), label("n", "events for many payments, 12 partitions", 500, 320)),
      [R("The events of one payment must be processed in the order they were sent.")],
      { check: {
        prompt: "Payment events (started, failed, retried) go to Kafka, split into 12 partitions. Events of the same payment must be processed in order. Which partition key works?",
        options: ["A random number, to spread the load evenly", "The event type, such as \"failed\"", "The payment ID", "The current time in seconds"],
        answer: 2,
        why: "Kafka keeps order only inside one partition. Keying by payment ID sends every event of one payment to the same partition, so they stay in order, while different payments still spread across all 12 partitions.",
        wrong: { 0: "Random keys scatter one payment's events over many partitions, so they can be processed out of order.", 1: "All \"failed\" events would share a partition, but one payment's started and failed events would sit in different partitions.", 3: "Events of one payment sent in different seconds land in different partitions and can race." },
      } }),
    S("c06-exam", "exam", "Exam line: ordering",
      st(code("o", "Ordering → partition key = entity ID", 500, 220)),
      [
        R("[[Ordering can break across partitions or consumers; use the entity ID (order_id) as the partition key, or sequence numbers and version checks.]]"),
        R("In the demo answer this is the second problem, after duplicates. One line is enough, but always pair the problem with its fix, exactly as you did for duplicates."),
      ], { source: "Practice Bank B, demo Q10" }),
  ]);

// ===== c07 · Queue vs pub/sub =====
C("c07", "Queue vs publish/subscribe",
  "Queue: each message goes to exactly one consumer (share out jobs). Pub/sub: every subscriber gets its own copy (one event, many reactions).",
  [
    S("c07-why", "why", "One event, four teams",
      st(chip("ev", "OrderPlaced", 500, 120),
        box("inv", "Inventory", 140, 380), box("em", "Email", 380, 380), box("an", "Analytics", 620, 380), box("lo", "Loyalty", 860, 380),
        label("need", "each team needs it", 500, 480, H)),
      [
        R("When an order is placed, four services care: Inventory reduces stock, Email sends a receipt, Analytics counts the sale, Loyalty adds points.", [appear("need")]),
        R("With the queue we built, ==each message goes to only one worker==. If all four services read one queue, each order reaches just one of them. ++Three teams would miss it.++ We need a second kind of delivery.", [mark("ev")]),
      ], { source: `${G} §8.2` }),
    S("c07-build1", "build", "Build it: share out the jobs",
      st(...[1, 2, 3, 4, 5, 6].map((i) => chip(`j${i}`, `job ${i}`, 90 + (i - 1) * 140, 110)),
        box("w1", "Worker 1", 200, 300), box("w2", "Worker 2", 500, 300), box("w3", "Worker 3", 800, 300),
        ...["w1", "w2", "w3"].flatMap((w, k) => [slot(`${w}a`, "", 140 + k * 300, 420, { w: 110 }), slot(`${w}b`, "", 260 + k * 300, 420, { w: 110 })]),
        code("each", "6 jobs, 3 workers: 2 each", 500, 530, { hidden: true })),
      [
        R("First, the kind we know. Six photos need resizing. Three identical workers read the same queue, and ==each job goes to one worker only==.", [fly("j1", "w1a"), fly("j2", "w2a"), fly("j3", "w3a")]),
        R("Whoever is free takes the next job. No photo is resized twice, and the work is shared out: 6 jobs, 3 workers, 2 each.", [fly("j4", "w1b"), fly("j5", "w2b"), fly("j6", "w3b"), appear("each")]),
        R("Add a fourth worker and each does less. ++This is for spreading work.++"),
      ], { source: `${G} §8.2 table` }),
    S("c07-build2", "build", "Build it: a copy for everyone",
      st(chip("ev", "OrderPlaced", 500, 110),
        box("inv", "Inventory", 140, 300), box("em", "Email", 380, 300), box("an", "Analytics", 620, 300), box("lo", "Loyalty", 860, 300),
        ...["inv", "em", "an", "lo"].map((b, k) => slot(`${b}s`, "", 140 + k * 240, 420, { w: 200 })),
        code("n", "1 event → 4 copies", 500, 540, { hidden: true })),
      [
        R("Now the second kind. The Order service announces \"OrderPlaced\" on a named channel. Each interested service has signed up to that channel.", [mark("ev")]),
        R("==Every signed-up service gets its own copy==: Inventory, Email, Analytics and Loyalty each receive OrderPlaced. 1 event → 4 copies.", [copy("ev", "invs", "c1"), copy("ev", "ems", "c2"), copy("ev", "ans", "c3"), copy("ev", "los", "c4"), appear("n")]),
        R("Adding a fifth service needs ++no change to the Order service++: the new service just signs up."),
      ], { source: `${G} §8.2 ("OrderPlaced → inventory, email, analytics, loyalty")` }),
    S("c07-name1", "name", "Name it: point-to-point queue, competing consumers",
      st(code("a", "point-to-point: one consumer each", 500, 180, H), code("b", "competing consumers share the work", 500, 300, H),
        code("t", "SQS · RabbitMQ queue", 500, 430, H)),
      [
        R("The first kind is a **point-to-point queue**: each message goes to exactly one consumer. It is like a bank token queue: each token is served at one counter.", [appear("a")]),
        R("Several workers reading one such queue are **competing consumers**: they compete for the next message, so the work is shared out. Tools: SQS and RabbitMQ queues.", [appear("b", "t")]),
      ], { source: `${G} §8.2` }),
    S("c07-name2", "name", "Name it: publish/subscribe, topic, subscriber, fan-out",
      st(code("c", "publish/subscribe: every subscriber", 500, 110, H), code("d", "topic = the named channel", 500, 220, H),
        code("e", "1 → many copies = fan-out", 500, 330, H), code("t", "Kafka topic · SNS · Redis pub/sub", 500, 450, H)),
      [
        R("The second kind is **publish/subscribe** (pub/sub). The producer publishes to a **topic**, the named channel, and every **subscriber** gets its own copy, like a YouTube upload reaching all subscribers.", [appear("c", "d")]),
        R("One message turning into many copies is **fan-out**. Tools: Kafka topics, SNS (Amazon Simple Notification Service), Redis pub/sub. Pub/sub is the Observer pattern from block 04, at system level.", [appear("e", "t")], YR("queue: ek ko milega; pub/sub: sabko copy.")),
      ], { source: `${G} §8.2` }),
    S("c07-watch", "watchout", "Watch out: the two side by side",
      tb("qvp", { reason: "Kafka does both: consumer groups" }),
      [
        R("Keep the table in your head. The trap: !!thinking every subscriber shares the work!!. In pub/sub each subscriber gets the whole stream; in a queue each message is handled once.", [mark("who gets it:Queue", "who gets it:Pub/sub")]),
        R("Kafka can do both. Each subscribing service is a consumer group, a named team of consumers. ==Every group gets every message==, and inside one group the members share them out like a queue.", [mark("reason")]),
      ], { source: `${G} §8.2 table; Practice Bank B variant "Queue vs pub/sub?"` }),
    S("c07-check", "check", "Check: which one?",
      st(code("a", "each uploaded photo → resize once", 500, 200), code("b", "5 identical resize workers", 500, 310)),
      [R("Ask: should one message reach one worker, or every listener?")],
      { check: {
        prompt: "Each uploaded photo must be resized exactly once, and five identical resize workers share the load. Which messaging style fits?",
        options: ["Publish/subscribe, so every worker gets every photo", "A point-to-point queue with competing consumers", "A direct synchronous call from the upload service to all five workers", "A dead-letter queue"],
        answer: 1,
        why: "Sharing out jobs so that each is done once is exactly what a point-to-point queue does: the five workers compete, and each message goes to one of them. Pub/sub is for one event that many different services must all react to.",
        wrong: { 0: "Every worker would resize every photo: five copies of the same work.", 2: "That couples the upload service to the workers and loses the queue's buffering. Calling all five would also resize five times.", 3: "A dead-letter queue only holds messages that keep failing; it does not share out work." },
      } }),
    S("c07-exam", "exam", "Exam line: queue vs pub/sub",
      st(code("q", "queue = work distribution", 500, 180), code("p", "pub/sub = event broadcast", 500, 300)),
      [
        R("[[Queue: each message is consumed by exactly one consumer (resize images, send each email once). Pub/sub: every subscriber gets its own copy (OrderPlaced → inventory, email, analytics).]]"),
        R("This is the likely variant of the demo question. It also returns in block 15: live scores and the Instagram feed use pub/sub fan-out behind the servers."),
      ], { source: "Practice Bank B variant; checklist line \"Queue = one consumer; pub/sub = all subscribers\"" }),
  ]);

// ===== c08 · Writing the answer =====
C("c08", "Writing demo Q1 and its variant",
  "Definition → benefit 1 with example → benefit 2 with numbers → the problem and its fix; 5–8 lines, every term with a reason.",
  [
    S("c08-why", "why", "The marker reads for parts",
      st(code("q", "two benefits + one problem", 500, 120),
        code("s1", "1. definition", 500, 230, H), code("s2", "2. how it works", 500, 310, H), code("s3", "3. example", 500, 390, H), code("s4", "4. trade-off", 500, 470, H)),
      [
        R("The written answers are marked by an AI checker looking for the right terms, numbers, and a reason for every choice. A vague paragraph loses marks even when it is true.", [mark("q")]),
        R("So every written answer in this course has the same four steps: ==definition, how it works, an example, the trade-off==. For demo Q1 the trade-off is the new problem.", [appear("s1", "s2", "s3", "s4")]),
      ], { source: "Practice Bank Part B introduction" }),
    S("c08-build", "build", "Build it: the skeleton",
      st(code("l1", "def: producer → queue → consumer", 500, 100), code("l2", "benefit 1: decoupling + example", 500, 200, H),
        code("l3", "benefit 2: spikes + sale numbers", 500, 300, H), code("l4", "problem: duplicates → idempotent", 500, 400, H), code("l5", "also: ordering → partition key", 500, 500, H)),
      [
        R("Before writing, jot the skeleton. Line 1: the definition you learned in concept 1.", [mark("l1")]),
        R("Lines 2 and 3: the two benefits, each with its example. Decoupling with the Email service being down; spikes with the sale numbers.", [appear("l2", "l3")]),
        R("Lines 4 and 5: the problem with its fix, plus ordering. ++Five lines, nothing missing.++", [appear("l4", "l5")]),
      ], { source: "Practice Bank B, demo Q10" }),
    S("c08-name", "name", "Name it: the terms the marker looks for",
      st(code("t", "decoupling · load levelling · retries", 500, 160), code("u", "at-least-once · idempotent consumer", 500, 280), code("v", "partition key · eventual consistency", 500, 400)),
      [
        R("These are the exact terms to use. Each one is a scoring word, so write it in full, not a paraphrase: decoupling, absorbing spikes or load levelling, retries and independent scaling.", [mark("t")]),
        R("For the problem side: at-least-once delivery, duplicates, idempotent consumer, processed message IDs, ordering, partition key.", [mark("u", "v")], YR("term likho, reason likho, example likho.")),
      ], { source: "Practice Bank B, demo Q10" }),
    S("c08-exam1", "exam", "The model answer, line by line",
      st(code("a1", "Producer puts a message in a durable queue, moves on", 500, 90),
        code("a2", "Benefit 1, decoupling: Email down, nothing lost", 500, 190, H),
        code("a3", "Benefit 2, spikes: 50,000 queued, 5,000 a minute", 500, 290, H),
        code("a4", "Problem: at-least-once → duplicates", 500, 390, H),
        code("a5", "Fix: idempotent consumers (message IDs)", 500, 490, H)),
      [
        R("[[A message queue lets the producer put a message in a durable buffer and move on; the consumer processes it at its own pace.]]"),
        R("[[Benefit 1, decoupling: the producer neither waits for nor knows the consumer; if Email is down, messages wait and nothing is lost.]]", [appear("a2")]),
        R("[[Benefit 2, absorbing spikes: a sale's burst grows the queue; workers drain it steadily.]] Add retries and independent scaling.", [appear("a3")]),
        R("[[Problem, duplicates: delivery is at-least-once, so a crash before the ack repeats a message; make consumers idempotent (track message IDs).]] Also ordering: partition by order_id.", [appear("a4", "a5")]),
      ], { source: "Practice Bank B, demo Q10 (model answer)" }),
    S("c08-exam2", "exam", "Variant: queue vs pub/sub in four lines",
      st(code("v1", "def: queue → one consumer each", 500, 110), code("v2", "def: pub/sub → every subscriber a copy", 500, 220, H),
        code("v3", "eg: resize photos vs OrderPlaced", 500, 330, H), code("v4", "work distribution vs event broadcast", 500, 440, H)),
      [
        R("Now the same shape for the likely variant. Definition first: [[in a point-to-point queue each message is consumed by exactly one consumer; workers compete to share the load.]]"),
        R("[[In publish/subscribe, a message published to a topic is delivered to every subscriber, each getting its own copy.]]", [appear("v2")]),
        R("Examples and the one-line contrast: resizing images versus OrderPlaced reaching four services. [[Queue = work distribution; pub/sub = event broadcast; Kafka consumer groups support both.]]", [appear("v3", "v4")]),
      ], { source: "Practice Bank B, variant \"Queue vs pub/sub?\"" }),
  ]);

// ===== c09 · Recap =====
C("c09", "Recap and the exam card",
  "Queue: decouple + absorb spikes; brings duplicates (→ idempotent consumers) and ordering (→ partition key). Queue = one consumer; pub/sub = all subscribers.",
  [
    S("c09-recap1", "recap", "Recap: why a queue",
      st(code("r1", "producer → queue → consumer", 500, 100), code("r2", "decoupling: consumer down, nothing lost", 500, 200),
        code("r3", "faster response: slow work leaves the request", 500, 300), code("r4", "load levelling: 50k in, 5k a minute out", 500, 400), code("r5", "independent scaling: add consumers", 500, 500)),
      [R("A message queue sits between a producer and a consumer. The producer drops a message and moves on, so the two are decoupled: a down consumer loses nothing, and slow work leaves the user's request. A burst just grows the backlog, and consumers drain it at a steady rate, so the database never sees the spike. When the queue stays long, add consumers.")]),
    S("c09-recap2", "recap", "Recap: what it costs",
      st(code("r1", "ack before delete → at-least-once", 500, 100), code("r2", "crash before ack → duplicate", 500, 200),
        code("r3", "idempotent consumer: check, act, save ID", 500, 300), code("r4", "ordering: partition key = order_id", 500, 400), code("r5", "queue → one each · pub/sub → all copies", 500, 500)),
      [R("The queue deletes a message only after the ack, so delivery is at-least-once: a crash before the ack gives a duplicate. Idempotent consumers check the message ID before acting. Parallel consumers can reorder events, so key the partition by order_id. Queue: each message to one consumer. Pub/sub: every subscriber gets a copy.")]),
    S("c09-exam", "exam", "Exam card: what the paper asks",
      st(code("e1", "Written Q1: 2 benefits + 1 problem", 500, 130), code("e2", "Variant: queue vs pub/sub", 500, 250),
        code("e3", "Practice Bank B, demo Q10", 500, 370), label("e4", "PDFs on the finish screen", 500, 470)),
      [
        R("[[The paper asks demo written Q1: why a message queue, two benefits and one new problem.]] The likely variant is queue vs pub/sub. Blocks 13 and 15 reuse pub/sub fan-out for live updates and feeds."),
        R("This block has no MCQ pattern of its own (A.n) in the Practice Bank; its model answers are in Practice Bank Part B, demo Q10 and the variant. The three PDFs are linked on the finish screen."),
      ], { source: "Checklist (p9); Practice Bank Part B" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // earlier blocks and everyday words
  "service": "A separate program with one job (orders, email, payments) that other programs call over the network.",
  "database": "The system that stores the data permanently, for example the orders table.",
  "throughput": "How much work a system finishes per unit of time, for example 5,000 orders a minute.",
  "Observer pattern": "Block 04: subjects notify every registered observer when something happens. Pub/sub is the same idea between services.",
  "eventual consistency": "Block 11: different parts may disagree for a short time, but they all catch up and agree later.",
  // abbreviations
  "SQS": "Amazon Simple Queue Service: a hosted message queue.",
  "SNS": "Amazon Simple Notification Service: a hosted pub/sub service.",
  "DB": "Short for database.",
  "ID": "Identifier: a unique name or number for one thing, such as message m7 or order #42.",
  "FIFO": "First in, first out: the oldest item leaves first, like a line at a ticket counter.",
  // this block
  "message queue": "A durable buffer between services: the producer puts messages in and moves on; consumers take them out at their own pace. Examples: Kafka, RabbitMQ, SQS.",
  "message": "A small piece of data in a queue saying what happened or what to do, for example \"#101: send a receipt\".",
  "producer": "The service that puts messages into a queue (the Order service).",
  "consumer": "The service that takes messages from a queue and does the work (the Email service).",
  "synchronous call": "A call where the caller waits for the reply before continuing, like a phone call.",
  "asynchronous": "Handing work off and continuing without waiting for it to finish, like posting a letter.",
  "decoupling": "The producer does not wait for, need, or even know the consumer; either can fail or change without breaking the other.",
  "load levelling": "Absorbing a spike: arrivals pile up in the queue and consumers work through them at a steady rate.",
  "backlog": "The messages waiting in a queue that have not been handled yet.",
  "consumer lag": "How far the consumers are behind the producers; watched to decide when to add consumers.",
  "acknowledgement": "Ack: the consumer's \"done\" signal. The queue deletes a message only after it.",
  "at-least-once delivery": "Every message is delivered one or more times: never lost, but a crash before the ack causes a duplicate.",
  "dead-letter queue": "A side queue where messages that keep failing are moved, so they stop blocking others and people can inspect them.",
  "poison message": "A message that makes every consumer fail, again and again.",
  "idempotent": "Doing it many times has the same effect as doing it once, like pressing a lift button.",
  "idempotent consumer": "A consumer that keeps processed message IDs and skips any message it has already handled, so duplicates are harmless.",
  "partition": "One ordered lane of a topic or queue; Kafka keeps order only within a partition.",
  "partition key": "The field that chooses a message's partition, such as order_id, so all events of one entity stay in order.",
  "point-to-point queue": "A queue where each message is consumed by exactly one consumer.",
  "competing consumers": "Several consumers reading one queue and sharing its messages, each message going to one of them.",
  "publish/subscribe": "Pub/sub: a message published to a topic is delivered to every subscriber, each getting its own copy.",
  "topic": "The named channel that publishers send to and subscribers listen on.",
  "subscriber": "A service signed up to a topic; it receives a copy of every message published there.",
  "fan-out": "One message turning into many copies, one for each subscriber.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "HLD 8 · Messaging", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
