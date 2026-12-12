window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'sd-12-01', block: '12',
    topic: 'Why a message queue: decoupling and absorbing spikes',
    skill: 'recognize', type: 'mcq',
    prompt: 'The Order service puts a message in a queue for every order. The Email service (the consumer) is down for 10 minutes. What happens to orders placed during those 10 minutes?',
    options: [
      'The orders fail until the Email service is back',
      'The orders succeed; their messages wait in the queue and the emails go out when the Email service recovers',
      'The orders succeed, but their emails are lost for good',
      'The queue sends the emails itself'
    ],
    answer: 1,
    why: 'This is decoupling: the producer needs only the queue to be up, not the consumer. Messages are stored durably until a consumer handles them, so emails are late but not lost.',
    wrong: {
      0: 'That is what happens with a direct synchronous call; with a queue the Order service never calls the Email service.',
      2: 'The queue keeps every message until it is acknowledged, so nothing is lost, only delayed.',
      3: 'A queue only stores and hands out messages; the consumer does the work.'
    },
    source: 'adapted from Demo written Q1 (Practice Bank B)'
  },
  {
    id: 'sd-12-02', block: '12',
    topic: 'Why a message queue: decoupling and absorbing spikes',
    skill: 'recognize', type: 'mcq',
    prompt: 'At 12:00 a flash sale sends 50,000 orders in one minute. The order workers can safely process 5,000 a minute. A queue is placed in front of the workers. Which benefit of a message queue does this show?',
    options: [
      'Strong consistency',
      'Absorbing traffic spikes (load levelling)',
      'Exactly-once delivery',
      'Lower storage cost'
    ],
    answer: 1,
    why: 'The burst just makes the queue longer, and the workers drain it at their steady 5,000 a minute, so the database never sees the spike. That is load levelling.',
    wrong: {
      0: 'Strong consistency is about every read seeing the latest write; a queue actually adds delay.',
      2: 'Queues usually deliver at-least-once, not exactly-once.',
      3: 'The queue adds a system to run; it is not about saving storage.'
    },
    source: 'new (numbers from guide HLD 8.1)'
  },
  {
    id: 'sd-12-03', block: '12',
    topic: 'Why a message queue: decoupling and absorbing spikes',
    skill: 'produce', type: 'input',
    prompt: 'A burst of 30,000 jobs arrives in one minute and then stops. Workers take 3,000 jobs a minute from the queue, starting at once. How many minutes after the burst starts is the queue empty? (number only)',
    accept: ['10'],
    why: 'The workers finish 3,000 a minute from the start: 30,000 ÷ 3,000 = 10 minutes. After minute 1, 27,000 are still waiting, which take 9 more minutes.',
    source: 'new'
  },
  {
    id: 'sd-12-04', block: '12',
    topic: 'Why a message queue: decoupling and absorbing spikes',
    skill: 'explain', type: 'mcq',
    prompt: 'Orders arrive at a steady 6,000 a minute all day, and the queue\'s workers process 5,000 a minute. What happens, and what is the fix?',
    options: [
      'Nothing; the queue absorbs it',
      'The backlog grows by 1,000 a minute without end; add consumers (independent scaling)',
      'The queue drops 1,000 orders a minute; switch to pub/sub',
      'The producer slows down to 5,000 a minute automatically'
    ],
    answer: 1,
    why: 'A queue absorbs bursts, not a permanent overload. When arrivals stay above the work rate the backlog grows forever, so you add consumers, which a queue makes easy because they scale independently of the producer.',
    wrong: {
      0: 'It only absorbs bursts; a steady overload keeps growing the backlog.',
      2: 'A durable queue keeps messages; pub/sub would copy each order to every subscriber, which does not add capacity.',
      3: 'Decoupling means the producer does not wait for or slow down to the consumer.'
    },
    source: 'new'
  },
  {
    id: 'sd-12-05', block: '12',
    topic: 'Why a message queue: decoupling and absorbing spikes',
    skill: 'recognize', type: 'mcq',
    prompt: 'A video app returns "Upload received" immediately and transcodes the video a few minutes later through a queue. Which benefit of a message queue is this?',
    options: [
      'Faster response: slow work leaves the request path',
      'Ordering per partition',
      'Fan-out to every subscriber',
      'Exactly-once processing'
    ],
    answer: 0,
    why: 'The slow transcoding no longer runs while the user waits; the upload request only drops a message and replies, and a worker does the slow job later.',
    wrong: {
      1: 'Ordering is a problem queues introduce, not this benefit.',
      2: 'Fan-out is pub/sub delivering copies to many services; here one worker does one job.',
      3: 'Queues are usually at-least-once.'
    },
    source: 'new (guide HLD 8.1 table)'
  },
  {
    id: 'sd-12-06', block: '12',
    topic: 'Duplicates, ordering and idempotent consumers',
    skill: 'explain', type: 'mcq',
    prompt: 'A payment consumer takes message m7 ("charge ₹500"), charges the card, and crashes before acknowledging. What happens next with a typical message queue?',
    options: [
      'm7 is lost, so the customer is never charged',
      'm7 is redelivered to a consumer, which may charge ₹500 again',
      'The queue rolls back the charge',
      'The queue marks m7 done because the charge succeeded'
    ],
    answer: 1,
    why: 'The queue deletes a message only after the acknowledgement. No ack arrived, so it redelivers m7: at-least-once delivery. Without an idempotent consumer the customer pays ₹1,000.',
    wrong: {
      0: 'The queue keeps m7 until it is acknowledged, so it is not lost.',
      2: 'The queue knows nothing about the card; it only stores and redelivers messages.',
      3: 'The queue cannot see the charge; it only sees that no ack came.'
    },
    source: 'new (guide HLD 8.1 "New problems")'
  },
  {
    id: 'sd-12-07', block: '12',
    topic: 'Duplicates, ordering and idempotent consumers',
    skill: 'recognize', type: 'mcq',
    prompt: 'An email consumer sometimes sends the same welcome email twice, because it crashes after sending but before acknowledging. What is the best fix?',
    options: [
      'Switch the producer to a direct synchronous call',
      'Add more email consumers',
      'Make the consumer idempotent: store each processed message ID and skip a message whose ID is already stored',
      'Stop sending acknowledgements'
    ],
    answer: 2,
    why: 'Redelivery after a crash is how at-least-once delivery protects messages, so it will keep happening. An idempotent consumer checks the message ID before acting, so the repeat is skipped and only acknowledged.',
    wrong: {
      0: 'That throws away decoupling; a down Email service would block sign-ups again.',
      1: 'More consumers still redeliver after a crash; any of them could send the duplicate.',
      3: 'Without acks the queue never deletes messages and redelivers everything.'
    },
    source: 'new'
  },
  {
    id: 'sd-12-08', block: '12',
    topic: 'Duplicates, ordering and idempotent consumers',
    skill: 'explain', type: 'mcq',
    prompt: 'An idempotent consumer charges the card first, then saves the message ID in a separate step. Where can a duplicate charge still happen?',
    options: [
      'Nowhere; storing IDs removes all duplicates',
      'If it crashes after charging but before saving the ID, the redelivered message is not in the list and is charged again',
      'Only if two producers send the same message',
      'Only if the queue uses pub/sub'
    ],
    answer: 1,
    why: 'The gap between the two steps is the problem. Save the ID in the same transaction as the work, or let a unique constraint reject the repeat, so there is no moment where the work is done but the ID is missing.',
    wrong: {
      0: 'Storing IDs works only if the ID is saved together with the work.',
      2: 'The risky case here is a consumer crash, not a second producer.',
      3: 'The gap exists with any delivery style.'
    },
    source: 'new'
  },
  {
    id: 'sd-12-09', block: '12',
    topic: 'Duplicates, ordering and idempotent consumers',
    skill: 'recognize', type: 'mcq',
    prompt: 'Payment events (started, failed, retried) go to Kafka, split into 12 partitions. Events of the same payment must be processed in order. Which partition key works?',
    options: [
      'A random number, to spread the load evenly',
      'The event type, such as "failed"',
      'The payment ID',
      'The current time in seconds'
    ],
    answer: 2,
    why: 'Kafka keeps order only inside one partition. Keying by payment ID sends every event of one payment to the same partition, so they stay in order, while different payments still spread over all 12.',
    wrong: {
      0: 'Random keys scatter one payment\'s events over many partitions, so they can be reordered.',
      1: 'One payment\'s "started" and "failed" events would land in different partitions.',
      3: 'Events sent in different seconds land in different partitions and can race.'
    },
    source: 'new (guide HLD 8.1: entity ID as the partition key)'
  },
  {
    id: 'sd-12-10', block: '12',
    topic: 'Duplicates, ordering and idempotent consumers',
    skill: 'explain', type: 'mcq',
    prompt: 'A student writes: "A message queue guarantees that each message is processed exactly once, so duplicates cannot happen." What is wrong?',
    options: [
      'Nothing; that is the main benefit of a queue',
      'Delivery is usually at-least-once: a crash before the ack causes redelivery, so consumers must be idempotent',
      'Queues deliver at-most-once, so messages are lost instead',
      'Only pub/sub can produce duplicates'
    ],
    answer: 1,
    why: 'The queue deletes a message only after the acknowledgement, so it never loses one but may deliver it twice. Duplicates are the new problem a queue introduces, and the fix is in the consumer.',
    wrong: {
      0: 'Exactly-once is not the usual guarantee; that is the trap.',
      2: 'Messages stay until acknowledged, so the usual risk is a repeat, not a loss.',
      3: 'Point-to-point queues redeliver after a crash too.'
    },
    source: 'new (checklist: "Queue: decouple + absorb spikes; brings duplicates, ordering")'
  },
  {
    id: 'sd-12-11', block: '12',
    topic: 'Queue vs pub/sub',
    skill: 'recognize', type: 'mcq',
    prompt: 'Each uploaded photo must be resized exactly once, and five identical resize workers share the load. Which messaging style fits?',
    options: [
      'Publish/subscribe, so every worker gets every photo',
      'A point-to-point queue with competing consumers',
      'A direct synchronous call from the upload service to all five workers',
      'A dead-letter queue'
    ],
    answer: 1,
    why: 'Sharing out jobs so each is done once is what a point-to-point queue does: the workers compete and each message goes to one of them.',
    wrong: {
      0: 'Every worker would resize every photo: five copies of the same work.',
      2: 'That couples the services and would resize five times.',
      3: 'A dead-letter queue only holds messages that keep failing.'
    },
    source: 'new (guide HLD 8.2)'
  },
  {
    id: 'sd-12-12', block: '12',
    topic: 'Queue vs pub/sub',
    skill: 'recognize', type: 'mcq',
    prompt: 'When an order is placed, the Inventory, Email, Analytics and Loyalty services must all react to the same "OrderPlaced" event. Which design fits?',
    options: [
      'One point-to-point queue read by all four services',
      'Publish/subscribe: each service subscribes to the topic and gets its own copy',
      'The Order service calls the four services one after another and waits for each',
      'A load balancer in front of the four services'
    ],
    answer: 1,
    why: 'One event, many reactions is pub/sub: every subscriber gets a copy (fan-out), and adding a fifth service needs no change to the Order service.',
    wrong: {
      0: 'In a queue each message goes to only one consumer, so three services would miss each order.',
      2: 'That is synchronous and coupled: one slow or down service blocks the order.',
      3: 'A load balancer sends each request to one server of the same kind; it does not copy events.'
    },
    source: 'new (guide HLD 8.2 example)'
  },
  {
    id: 'sd-12-13', block: '12',
    topic: 'Queue vs pub/sub',
    skill: 'recognize', type: 'mcq',
    prompt: 'Publish/subscribe between services is the system-level version of which design pattern?',
    options: ['Singleton', 'Observer', 'Adapter', 'Factory'],
    answer: 1,
    why: 'In Observer, a subject notifies every registered observer. In pub/sub, a publisher\'s message reaches every subscriber of the topic. Same idea, across the network.',
    wrong: {
      0: 'Singleton ensures only one instance of a class.',
      2: 'Adapter converts one interface into another.',
      3: 'Factory decides which object to create.'
    },
    source: 'new (guide HLD 8.2)'
  },
  {
    id: 'sd-12-14', block: '12',
    topic: 'Why a message queue: decoupling and absorbing spikes',
    skill: 'explain', type: 'mcq',
    prompt: 'Demo written Q1 asks: "Why put a message queue (Kafka, RabbitMQ, SQS) between two services? Give two benefits and one new problem." Which outline earns full marks?',
    options: [
      'Queues are fast and scalable; they make systems better',
      'Definition; decoupling with an example; absorbing spikes with numbers; duplicates from at-least-once delivery, fixed by idempotent consumers',
      'Definition; strong consistency; exactly-once delivery; no new problems',
      'Kafka is better than RabbitMQ; use Kafka'
    ],
    answer: 1,
    why: 'The AI-evaluated answer needs the terms, an example for each benefit, and a problem with its fix, in the 4-step shape: definition, how it works, example, trade-off.',
    wrong: {
      0: 'No terms, no example, no problem: a vague paragraph loses marks.',
      2: 'Queues add delay (not strong consistency) and are usually at-least-once; the question asks for a problem.',
      3: 'A product comparison does not answer the question.'
    },
    source: 'adapted from Demo written Q1 (Practice Bank B)'
  }
);
