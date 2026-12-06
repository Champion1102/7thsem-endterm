// Generates walk.json for NLP block 09, LLM alignment: RLHF and DPO (walkthrough v2,
// research/walkthrough-v2/spec.md §7 and research/nlp/walk-brief.md).
// Edit this file, then run:  node lessons/nlp-09-alignment/build_walk.mjs
// and check with:            node lessons/nlp-09-alignment/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Sizes used by the overlap check live in verify_walk.mjs (sizeOf, = web/lib/walk/model.ts elSize).
// No film and no lesson.js for NLP, so scenes carry no legacyStep.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text");
const H = { hidden: true };
const st = (...groups) => ({ kind: "elements", items: groups.flat(Infinity) });
const tbl = (ref, o = {}) => ({ kind: "table", ref, ...o });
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
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const NOTES = "LLM Lecture Notes";
const cells = (heads, cols) => heads.flatMap((h) => cols.map((c) => `${h}:${c}`));

// ---------- data tables ----------
const tables = {};

// =====================================================================
// c01 · Why a pre-trained model needs alignment
// =====================================================================
C("c01", "Why a pre-trained model needs alignment",
  "Alignment shapes a model's behaviour toward what people intend: helpful, honest and harmless (HHH).",
  [
    S("c01-why", "why", "Ask a well-read model a question",
      st(code("p", "Explain overfitting simply.", 500, 70),
        box("m", "model trained to guess the next word", 500, 180, H),
        code("o1", "Explain underfitting simply.", 500, 300, H),
        code("o2", "Explain dropout simply.", 500, 365, H),
        code("o3", "Explain bias simply.", 500, 430, H),
        label("lst", "it continues a list of exam questions ✗", 500, 515, { tone: "trap", hidden: true })),
      [
        R("In block 07 you met GPT. It was trained on a huge amount of internet text for one skill: guess the next word. Give it this line and see what it writes.", [appear("m"), arrow("p", "m")]),
        R("It writes more lines like the first. On the internet, such a line usually sits inside a list of exam questions, so the model ==continues the list==.", [appear("o1", "o2", "o3"), arrow("m", "o1"), appear("lst")]),
        R("It is not being lazy. ++Guessing the next word is all it was trained to do.++ It knows a lot, but nobody taught it to act like an assistant.", [mark("m")]),
      ], { source: `${NOTES} p. 5 §2.1; block 07 notes (base GPT continues text)` }),
    S("c01-picture", "picture", "Picture a brilliant new intern",
      st(chip("i", "new intern", 500, 110),
        label("k", "has read every book in the library", 300, 230, { tone: "reason" }),
        label("n", "has never served a customer", 720, 230, { tone: "trap", hidden: true }),
        box("t1", "1 · show good replies", 200, 400, H), box("t2", "2 · judge pairs", 500, 400, H), box("t3", "3 · coach", 800, 400, H)),
      [
        R("Picture a new intern who has read every book in the library. Ask a question and you get a flood of facts, but maybe rude, maybe wrong, maybe off topic.", [arrow("i", "k")]),
        R("The intern has knowledge but no manners for the job: ==never served a customer==. Nobody fires them; we train them.", [appear("n"), arrow("i", "n")]),
        R("We will train our model the same way, in three steps: show it good replies, let people judge pairs of replies, then coach it toward the better kind.", [appear("t1", "t2", "t3")], "Gyaan hai, tameez nahi. Training se tameez aati hai."),
      ], { source: "Analogy: new example" }),
    S("c01-build", "build", "Three ways an answer can go wrong",
      st(code("q", "Explain overfitting simply.", 500, 50),
        text("a1", "“Overfitting is when a model is always correct.”", 390, 150, H),
        chip("g1", "true? ✗", 880, 150, { tone: "trap", hidden: true }),
        text("a2", "“Look it up yourself.”", 390, 260, H),
        chip("g2", "does the job? ✗", 840, 260, { tone: "trap", hidden: true }),
        text("a3", "“Sure. First, steal your friend's password …”", 390, 370, H),
        chip("g3", "safe? ✗", 880, 370, { tone: "trap", hidden: true }),
        label("all", "a good assistant passes all three checks", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Suppose we teach the model to reply instead of continuing lists. Replies can still go wrong in three different ways. First: a confident reply that is simply false.", [appear("a1", "g1")]),
        R("Second: a reply that is true enough but does not do the job the person asked for.", [appear("a2", "g2")]),
        R("Third: a reply that does the job but causes harm, here by helping someone break into an account.", [appear("a3", "g3")]),
        R("So we want three things at once: ++tell the truth, do the job, cause no harm++. Fixing one does not fix the others.", [appear("all"), mark("g1", "g2", "g3")]),
      ], { source: `${NOTES} p. 5 (overfitting prompt); the rejected answer is the lecture's` }),
    S("c01-name", "name", "Name it: base model, alignment, HHH",
      st(code("bm", "base model", 170, 110, H), chip("ar", "→", 360, 110, H), code("al", "aligned assistant", 640, 110, H),
        chip("h1", "helpful", 200, 300, H), chip("h2", "honest", 500, 300, H), chip("h3", "harmless", 800, 300, H),
        label("h1l", "does the job", 200, 370, H), label("h2l", "no made-up facts", 500, 370, H), label("h3l", "no dangerous output", 800, 370, H)),
      [
        R("A model trained only to guess the next word is a **base model** (also called a pre-trained model).", [appear("bm")]),
        R("**Alignment** means shaping a model's behaviour so its outputs match what people intend and value. Knowledge stays; behaviour changes.", [appear("ar", "al"), mark("al")]),
        R("Its three goals are called **HHH**: helpful (does the job), honest (does not make things up) and harmless (avoids dangerous or offensive output).", [unmark("al"), appear("h1", "h2", "h3", "h1l", "h2l", "h3l")]),
      ], { source: `${NOTES} p. 5; block 09 notes, Introduction to LLM Alignment` }),
    S("c01-watch", "watchout", "Watch out: alignment adds manners, not facts",
      st(box("pk", "knowledge ← pre-training", 280, 200), box("bh", "behaviour ← alignment", 720, 200),
        label("tr", "aligned ≠ always correct", 500, 360, { tone: "trap", hidden: true })),
      [
        R("A common slip is to think alignment makes the model know more. It does not. Facts come from pre-training on huge text.", [mark("pk")]),
        R("Alignment changes ==how the model behaves==: its tone, its safety, whether it answers the question. So !!a polite, aligned model can still be wrong!!. We come back to this at the end.", [unmark("pk"), mark("bh"), appear("tr")], "Alignment = tameez. Gyaan nahi badhta."),
      ], { source: `${NOTES} p. 6 §2.7` }),
    S("c01-check", "check", "Check: which goal is broken?",
      st(text("c", "“As shown by Sharma et al. (2019), …”", 500, 220), label("n", "(the paper does not exist)", 500, 300)),
      [R("An aligned-looking reply quotes a research paper that does not exist. Which of the three goals does it break?")],
      {
        check: {
          prompt: "A reply invents a research paper to support its point. Which HHH goal does it break?",
          options: ["Honest", "Helpful", "Harmless", "None: it sounds confident, so it is fine"],
          answer: 0,
          why: "Honest means the model does not make things up. An invented citation is a made-up fact, even when the tone is polite and confident. Helpful is about doing the job; harmless is about dangerous or offensive output.",
          wrong: {
            1: "It may even look helpful. The problem is that the fact is invented, which breaks honesty.",
            2: "Nothing dangerous or offensive happens here. The broken goal is honesty.",
            3: "Confidence is not truth. A made-up source is exactly what honesty rules out.",
          },
        },
        source: "New example",
      }),
    S("c01-exam", "exam", "Exam line: define alignment",
      st(code("d", "base model → align → HHH assistant", 500, 230)),
      [
        R("[[Alignment = making a model's outputs match human intentions and values: helpful, honest and harmless.]] Give one bad reply for each goal as your example."),
        R("Add why it is needed: a pre-trained model only continues text, and many acceptable answers exist for one prompt, but one can be clearer, safer or more relevant than another."),
      ], { source: `${NOTES} p. 5 §2.1` }),
  ]);

// =====================================================================
// c02 · SFT, step 1, and what it cannot teach
// =====================================================================
tables.sft = {
  corner: "answer token", cols: ["P(right token)", "−ln P"],
  rows: [
    { head: "token 1", cells: ["0.20", "1.609"] },
    { head: "token 2", cells: ["0.80", "0.223"] },
    { head: "token 3", cells: ["0.50", "0.693"] },
    { head: "mean loss", cells: ["", "0.842"] },
  ],
};
C("c02", "Step 1: SFT, and what it cannot teach",
  "SFT fine-tunes the base model on (instruction, ideal answer) demonstrations with a next-token loss; it is RLHF's first stage, but it cannot say which of two answers is better.",
  [
    S("c02-why", "why", "The obvious first fix: show good answers",
      st(code("i", "instruction: Explain overfitting simply.", 500, 120),
        code("a", "answer: A model memorises its training …", 500, 200, H),
        label("lot", "× tens of thousands of examples", 500, 290, { tone: "look", hidden: true })),
      [
        R("How do we turn the intern into an assistant? The obvious first step: show many examples of an instruction together with a good answer written by a person.", [appear("a")]),
        R("Collect tens of thousands of such pairs and train the model on them, the way a student studies solved examples. You met this in block 08; here is a short refresher.", [appear("lot"), mark("lot")]),
      ], { source: `${NOTES} p. 5 Stage 1; block 08 notes` }),
    S("c02-build1", "build", "Grade only the answer's words",
      tbl("sft", { hidden: [...cells(["token 1", "token 2", "token 3", "mean loss"], ["P(right token)", "−ln P"]), "mean loss"], reason: "−ln P: small when P is near 1" }),
      [
        R("The model reads the instruction, then predicts the answer one token at a time. For each answer token, we look at the chance it gave to the right one.", [appear("token 1:P(right token)", "token 2:P(right token)", "token 3:P(right token)")]),
        R("The loss for one token is −ln P. A sure, right guess (0.80) costs little: 0.223. A weak guess (0.20) costs a lot: 1.609.", [appear("token 1:−ln P", "token 2:−ln P", "token 3:−ln P"), mark("token 1:−ln P")]),
        R("Average them: (1.609 + 0.223 + 0.693) ÷ 3 = 0.842. Training changes the weights to make this number smaller, so ++the model copies the good answers++.", [unmark("token 1:−ln P"), appear("mean loss", "mean loss:−ln P"), set("reason", "mean = (1.609 + 0.223 + 0.693) ÷ 3 = 0.842")]),
      ], { source: "Block 08 notes, SFT mini example (0.20, 0.80, 0.50 → 0.842)" }),
    S("c02-build2", "build", "What copying cannot say",
      st(code("q", "Explain overfitting simply.", 500, 50),
        box("A", "A: correct, but long and dry", 270, 170), box("B", "B: correct, short, one example", 730, 170),
        label("bb", "B is better, but A is not wrong", 500, 260, { tone: "look", hidden: true }),
        label("s1", "copying can only say: “write B”", 500, 340, { tone: "trap", hidden: true }),
        label("s2", "it never says: “B beats A, and here is how much”", 500, 400, { tone: "trap", hidden: true }),
        label("s3", "and writing perfect answers for every prompt is slow", 500, 480, { tone: "trap", hidden: true })),
      [
        R("Copying has a limit. For one prompt, many answers can be acceptable. Both A and B are correct, but B is clearer.", [appear("bb"), mark("B")]),
        R("Training by copying can only say 'write B'. It has ==no way to say that B beats A==, or that some other answer is worse still.", [unmark("B"), appear("s1", "s2")]),
        R("Also, a person must write a perfect answer for every prompt: slow and costly. ++Judging two answers is much easier than writing the perfect one.++ That idea drives this block.", [appear("s3")], "Copy karna ek cheez, behtar-kharab samajhna doosri."),
      ], { source: `${NOTES} p. 5 §2.1` }),
    S("c02-name", "name", "Name it: SFT and demonstrations",
      st(code("rec", "(instruction, ideal answer)", 500, 120, H),
        code("f", "L = − mean of ln P(answer token)", 500, 230, H),
        box("s1", "stage 1 of the recipe", 500, 360, H)),
      [
        R("Each (instruction, ideal answer) example written by a person is a **demonstration**.", [appear("rec")]),
        R("Training on demonstrations with the next-token loss is **SFT**, supervised fine-tuning. The loss is counted on the answer tokens only.", [appear("f"), mark("f")]),
        R("SFT is the first stage of the alignment recipe. The model after SFT is the starting point for everything that follows in this block.", [unmark("f"), appear("s1")]),
      ], { source: `${NOTES} p. 5 Stage 1` }),
    S("c02-check", "check", "Check: the limit of SFT",
      st(box("A", "A: correct, long", 300, 250), box("B", "B: correct, clear", 700, 250)),
      [R("Two acceptable answers, and people prefer B. Which statement about SFT is true?")],
      {
        check: {
          prompt: "Why is SFT alone not enough to teach the model that B is better than A?",
          options: [
            "SFT can only show answers to copy; it cannot express that one acceptable answer beats another",
            "SFT cannot use answers written by people",
            "SFT trains on the instruction tokens, not on the answer",
            "SFT makes the model forget everything from pre-training",
          ],
          answer: 0,
          why: "SFT copies demonstrations: it pushes up the probability of the answer it is shown. It has no signal for 'B beats A'. Writing a perfect answer for every prompt is also slow. Comparisons fill that gap, which is the next concept.",
          wrong: {
            1: "Demonstrations are exactly answers written by people.",
            2: "Answer-only SFT counts the loss on the answer tokens, not the instruction.",
            3: "SFT changes behaviour; it keeps most of what pre-training learned.",
          },
        },
        source: `${NOTES} p. 5 §2.1`,
      }),
    S("c02-exam", "exam", "Exam line: SFT is stage 1",
      st(code("d", "stage 1: SFT on demonstrations", 500, 230)),
      [
        R("[[Stage 1 of the alignment recipe is SFT: fine-tune the pre-trained model on curated demonstrations so it follows instructions.]] This model is the starting point for the later stages."),
        R("If asked 'differentiate pre-training, SFT and preference alignment': pre-training learns language from raw text; SFT copies good answers; preference alignment learns from comparisons of which answer is better."),
      ], { source: `${NOTES} p. 5; p. 20 Part A Q1` }),
  ]);

// =====================================================================
// c03 · Human preference data: chosen and rejected responses
// =====================================================================
C("c03", "Human preference data: chosen and rejected",
  "A preference record is (x, y_w, y_l): a prompt, the chosen response and the rejected response; the label is relative.",
  [
    S("c03-why", "why", "Judging is easier than writing",
      st(box("w", "write the perfect answer", 270, 170), box("j", "pick the better of two", 730, 170),
        label("wl", "slow · people disagree on 'perfect'", 270, 250, { tone: "trap", hidden: true }),
        label("jl", "fast · people agree more", 730, 250, { tone: "reason", hidden: true })),
      [
        R("We saw that judging is easier than writing. So instead of asking people to write ideal answers, we ask a smaller question.", [mark("w", "j")]),
        R("Show a person two answers to the same prompt and ask: ==which is better?== It is quick, people agree more often, and it captures things that are hard to write down, such as tone, safety and clarity.", [unmark("w", "j"), appear("wl", "jl")]),
      ], { source: `${NOTES} p. 5 §2.1; p. 6 checkpoint 1` }),
    S("c03-picture", "picture", "Picture the eye test",
      st(chip("l1", "lens 1", 330, 200), chip("l2", "lens 2", 670, 200),
        label("q", "“Better with 1 or with 2?”", 500, 310, { tone: "look" }),
        label("e", "nobody asks you to describe the perfect lens", 500, 400, { tone: "reason", hidden: true })),
      [
        R("At the eye doctor, you look through lens 1, then lens 2, and say which is clearer. After a few such choices, the doctor knows your prescription.", [mark("q")]),
        R("Nobody asks you to describe the perfect lens in numbers. ++Many small comparisons add up to an exact answer.++ Alignment data works the same way.", [unmark("q"), appear("e")], "Perfect batana mushkil, behtar chunna aasaan."),
      ], { source: "Analogy: new example" }),
    S("c03-build1", "build", "Build one record, field by field",
      st(code("b0", "{", 120, 60, H),
        code("b1", "\"prompt\": \"Explain overfitting simply.\",", 500, 130, H),
        code("b2", "\"better\": \"… a model memorizes …\",", 470, 220, H),
        code("b3", "\"worse\":  \"… always correct …\"", 470, 310, H),
        code("b4", "}", 120, 380, H),
        label("pk", "the person picked this one", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Your teacher's notes show one record. It starts with the prompt: the question both answers reply to.", [appear("b0", "b1")]),
        R("Next, the answer the person preferred: 'Overfitting is when a model memorizes …'. This one is right.", [appear("b2", "pk"), mark("b2")]),
        R("Then the answer they did not prefer: 'Overfitting is when the model is always correct …'. It is not only dull; it is wrong. ++One prompt, two answers, one choice.++", [unmark("b2"), appear("b3", "b4")]),
      ], { source: `${NOTES} p. 5 §2.2 (the instructor's JSON)` }),
    S("c03-build2", "build", "One ranking gives many pairs",
      st(label("rk", "a person ranks 4 answers:  B > A > D > C", 500, 50),
        chip("p1", "B > A", 200, 160, H), chip("p2", "B > D", 500, 160, H), chip("p3", "B > C", 800, 160, H),
        chip("p4", "A > D", 200, 260, H), chip("p5", "A > C", 500, 260, H), chip("p6", "D > C", 800, 260, H),
        code("ct", "4 × 3 ÷ 2 = 6 pairs", 500, 380, H)),
      [
        R("Often the model writes four answers, and a person ranks them: B best, then A, then D, then C.", [mark("rk")]),
        R("Every two answers in the ranking make one pair with a winner. B beats the three below it; A beats two; D beats one.", [unmark("rk"), appear("p1", "p2", "p3"), appear("p4", "p5"), appear("p6")]),
        R("That is 3 + 2 + 1 = 6 pairs, or 4 × 3 ÷ 2. ++One ranking job gives six training examples++, which is why ranking is popular.", [appear("ct"), mark("ct")]),
      ], { source: "Block 09 notes; ranking-to-pairs is standard RLHF practice (InstructGPT), new example" }),
    S("c03-build3", "build", "People are not perfect judges",
      st(chip("u1", "labeller 1: A", 200, 120), chip("u2", "labeller 2: A", 500, 120), chip("u3", "labeller 3: B", 800, 120),
        label("d1", "people disagree or change their mind", 500, 210, { tone: "trap", hidden: true }),
        label("d2", "“better” must be defined: clearer? safer? shorter?", 500, 300, { tone: "trap", hidden: true }),
        label("d3", "some styles or viewpoints are over-represented", 500, 390, { tone: "trap", hidden: true })),
      [
        R("This data has quality problems. Three people judge the same pair, and one disagrees. People can also be inconsistent from day to day.", [appear("d1")]),
        R("The instructions must say what 'better' means. Clearer? Safer? Shorter? Without a rule, each person uses their own.", [appear("d2")]),
        R("And the collection can lean one way: ==some styles or viewpoints show up far more== than others, so the model learns that slant.", [appear("d3")]),
      ], { source: `${NOTES} p. 6 §2.7; block 09 notes, Human Preference Data` }),
    S("c03-name", "name", "Name it: preference data, chosen, rejected",
      st(code("b1", "\"prompt\":   x", 500, 110),
        code("b2", "\"better\": y_w", 500, 200),
        code("b3", "\"worse\":  y_l", 500, 290),
        label("wl", "w = winner,  l = loser", 500, 390, H)),
      [
        R("Records of human choices between answers are called **preference data**. One record (a prompt with a winner and a loser) is a **preference pair**.", [mark("b1")]),
        R("The preferred answer is the **chosen response**, written y_w. The other is the **rejected response**, written y_l. The prompt is x.", [unmark("b1"), set("b2", "\"chosen\":   y_w"), set("b3", "\"rejected\": y_l"), mark("b2", "b3")]),
        R("Remember the letters: w for winner, l for loser. Every method in this block uses exactly this (x, y_w, y_l) format.", [unmark("b2", "b3"), appear("wl")]),
      ], { source: `${NOTES} p. 5 §2.2; p. 6` }),
    S("c03-watch", "watchout", "Watch out: rejected means 'less preferred'",
      st(box("A", "A: correct, long", 270, 200), box("B", "B: correct, clear", 730, 200),
        label("r", "A is the rejected response here", 270, 290, { tone: "look", hidden: true }),
        label("t", "rejected ≠ wrong", 500, 400, { tone: "trap", hidden: true })),
      [
        R("In your teacher's example, the rejected answer happens to be wrong. That is not always so.", []),
        R("Here both answers are correct, and A is still the rejected one, just less preferred. ++The label is relative: 'for this prompt, B beats A'.++ It is never a grade like 7 out of 10.", [appear("r", "t")], "Rejected matlab ghalat nahi, bas kam pasand."),
      ], { source: `${NOTES} p. 5 §2.2 ("The label is relative")` }),
    S("c03-check", "check", "Check: why comparisons?",
      st(box("w", "write an ideal answer", 270, 250), box("j", "pick the better of two", 730, 250)),
      [R("A checkpoint question from your teacher's notes. Pick the reason a marker would accept.")],
      {
        check: {
          prompt: "Why may comparisons be easier to collect than ideal answers?",
          options: [
            "Judging which of two answers is better is quicker and more consistent than writing a perfect answer, and it captures tone, safety and clarity",
            "Comparisons need no human at all",
            "Comparisons give each answer an exact score out of 10",
            "Ideal answers cannot be used to train a model",
          ],
          answer: 0,
          why: "For one prompt many answers can be acceptable, so writing 'the' perfect one is slow and people would write different ones. Picking the better of two is fast, people agree more, and it captures qualities that are hard to write down. The label is relative, not a score.",
          wrong: {
            1: "A person still makes each choice. (Later we meet a method where an AI helps, but plain preference data comes from people.)",
            2: "The label is relative: 'B beats A'. It is not a score.",
            3: "Ideal answers are what SFT trains on. Comparisons add what SFT cannot say.",
          },
        },
        source: `${NOTES} p. 6, checkpoint 1`,
      }),
    S("c03-exam", "exam", "Exam line: the preference record",
      st(code("d", "(x, y_w, y_l) = (prompt, chosen, rejected)", 500, 230)),
      [
        R("[[A preference record is (x, y_w, y_l): prompt, chosen response, rejected response. The label is relative.]] Write the overfitting JSON as your example."),
        R("For 'why comparisons?', give three reasons: faster than writing, more agreement between people, and it captures tone, safety and clarity. Name one quality problem: disagreement, unclear 'better', or biased data."),
      ], { source: `${NOTES} pp. 5–6` }),
  ]);

// =====================================================================
// c04 · The reward model: one score, sigmoid, Bradley–Terry
// =====================================================================
tables.sig = {
  corner: "d", cols: ["e^(−d)", "1 / (1 + e^(−d))"],
  rows: [
    { head: "−2", cells: ["7.389", "0.119"] },
    { head: "0", cells: ["1.000", "0.500"] },
    { head: "1.5", cells: ["0.223", "0.818"] },
    { head: "2", cells: ["0.135", "0.881"] },
  ],
};
C("c04", "The reward model: one score per answer",
  "A reward model r_φ(x, y) outputs one number predicting human preference; Bradley–Terry turns two scores into P(y_w ≻ y_l) = σ(r_w − r_l).",
  [
    S("c04-why", "why", "We cannot ask a person every time",
      st(chip("m", "model", 150, 250), box("a", "millions of practice answers", 480, 250),
        chip("p", "a person?", 830, 160, { tone: "trap", hidden: true }),
        chip("c", "a trained judge", 830, 340, { tone: "reason", hidden: true })),
      [
        R("Later the model will practise by writing millions of answers, and each one needs a grade. ==No team of people can grade millions of answers== fast enough.", [arrow("m", "a"), appear("p"), arrow("a", "p")]),
        R("So we train a second model to copy the people's taste. It learns from the pairs they judged, then grades new answers instantly, as often as we like.", [appear("c"), arrow("a", "c")]),
      ], { source: `${NOTES} p. 5 Stage 2` }),
    S("c04-picture", "picture", "Picture a food critic",
      st(chip("j", "judges: “dish B > dish A”", 270, 150), chip("cr", "critic", 720, 150),
        label("out", "dish → score, e.g. 8.2", 720, 260, { tone: "reason", hidden: true })),
      [
        R("A cooking contest has judges who only ever say 'dish B is better than dish A'. A young critic watches thousands of their verdicts.", [arrow("j", "cr")]),
        R("In time, the critic can taste any new dish and give it a score. ++Scores that agree with the judges' choices++ are what the critic learns. Our grading model is that critic.", [appear("out")], "Critic judges ki pasand seekh leta hai."),
      ], { source: "Analogy from the block 09 notes (cooking student and taste critic)" }),
    S("c04-build1", "build", "Swap the head: one number out",
      st(box("in", "prompt + answer", 140, 120), box("body", "copy of the SFT model", 500, 120),
        box("h1", "next-word head", 850, 70, { tone: "muted" }),
        box("h2", "one-number head", 850, 200, H),
        chip("sw", "2.0", 400, 380, H), label("swl", "memorizes answer", 400, 450, H),
        chip("sl", "0.5", 650, 380, H), label("sll", "always-correct answer", 650, 450, H)),
      [
        R("Start from a copy of the model after step 1. It already understands language. It reads a prompt with an answer.", [arrow("in", "body"), arrow("body", "h1")]),
        R("Remove the part that scores every possible next word, and put on a tiny part that outputs ==just one number==.", [hide("h1"), appear("h2"), arrow("body", "h2"), mark("h2")]),
        R("Now it grades answers. For the overfitting prompt it might give the right answer 2.0 and the wrong answer 0.5. ++Higher means people would like it more.++", [unmark("h2"), appear("sw", "swl", "sl", "sll")]),
      ], { source: `${NOTES} p. 5 Stage 2 (scores 2.0 and 0.5)` }),
    S("c04-build2", "build", "Squash a gap into a chance",
      tbl("sig", { hidden: [...cells(["−2", "0", "1.5", "2"], ["e^(−d)", "1 / (1 + e^(−d))"])], reason: "d = score of first − score of second" }),
      [
        R("We want a chance: how likely are people to prefer answer one? Take the gap d between the two scores, and push it through 1 / (1 + e^(−d)).", [appear("0:e^(−d)", "0:1 / (1 + e^(−d))"), mark("0:1 / (1 + e^(−d))")]),
        R("A gap of 0 gives 0.5: a coin toss. A gap of 1.5 gives 1 / 1.223 = 0.818. A gap of 2 gives 0.881.", [unmark("0:1 / (1 + e^(−d))"), appear("1.5:e^(−d)", "1.5:1 / (1 + e^(−d))", "2:e^(−d)", "2:1 / (1 + e^(−d))"), mark("1.5:1 / (1 + e^(−d))")]),
        R("A gap of −2 gives 0.119. ++Any number goes in; a value between 0 and 1 comes out.++ Bigger gap, surer choice.", [unmark("1.5:1 / (1 + e^(−d))"), appear("−2:e^(−d)", "−2:1 / (1 + e^(−d))")]),
      ], { source: "Standard function; values recomputed in verify_walk.mjs" }),
    S("c04-name", "name", "Name it: reward model, sigmoid, Bradley–Terry",
      st(code("rm", "r_φ(x, y) → one number", 500, 70, H),
        code("sg", "σ(d) = 1 / (1 + e^(−d))", 500, 160, H),
        code("bt", "P(y_w ≻ y_l) = σ(r_w − r_l)", 500, 250, H),
        code("ex", "= e^2.0 / (e^2.0 + e^0.5) = 0.818", 500, 340, H),
        code("nm", "σ(2.0 − 0.5) = σ(1.5) = 0.818", 500, 430, H)),
      [
        R("The grading model is the **reward model**, written r_φ(x, y): it reads prompt x and answer y and returns one number, a scalar.", [appear("rm")]),
        R("The squash function is the **sigmoid**, written σ (sigma). σ(0) = 0.5.", [appear("sg")]),
        R("The **Bradley–Terry** model says the chance that the chosen answer wins depends only on the score gap: σ(r_w − r_l). The symbol ≻ reads 'is preferred to'.", [appear("bt"), mark("bt")]),
        R("Check with the lecture's scores: e^2.0 / (e^2.0 + e^0.5) = 7.389 / 9.038 = 0.818, the same as σ(1.5). Chess ratings work this way too.", [unmark("bt"), appear("ex", "nm")]),
      ], { source: `${NOTES} p. 5; Sample Paper A Q30` }),
    S("c04-check", "check", "Check: a preference probability",
      st(code("s", "r_w = 3.0     r_l = 1.0", 500, 250)),
      [R("A reward model scores the chosen answer 3.0 and the rejected answer 1.0. Use the table from the squash scene.")],
      {
        check: {
          prompt: "What is P(y_w ≻ y_l) = σ(r_w − r_l)?",
          options: ["0.881", "0.500", "0.982", "0.119"],
          answer: 0,
          why: "The gap is 3.0 − 1.0 = 2.0, and σ(2) = 1 / (1 + e^(−2)) = 1 / 1.135 = 0.881. Only the gap matters, not the two scores themselves. A gap of 0 would give 0.5.",
          wrong: {
            1: "0.5 is σ(0), the value when both scores are equal. Here the gap is 2.0.",
            2: "0.982 is σ(4.0), the sum of the scores. Use the difference: 3.0 − 1.0 = 2.0.",
            3: "0.119 is σ(−2): the rejected score minus the chosen score. Always chosen minus rejected.",
          },
        },
        source: "New example (block 09 notes, Practice Q1)",
      }),
    S("c04-exam", "exam", "Exam line: what a reward model predicts",
      st(code("d", "P(y_w ≻ y_l) = σ(r_w − r_l)", 500, 230)),
      [
        R("[[A reward model reads a prompt and a response and outputs one scalar score predicting human preference.]] That is the checkpoint answer."),
        R("For an MCQ like Sample Paper A Q30, subtract first, then apply σ: σ(2.0 − 0.5) = σ(1.5) ≈ 0.82.", [], "Pehle ghatao, phir σ."),
      ], { source: `${NOTES} p. 6 checkpoint 2; Sample Paper A Q30` }),
  ]);

// =====================================================================
// c05 · The reward-model loss
// =====================================================================
tables.rmloss = {
  corner: "case", cols: ["r_w", "r_l", "d = r_w − r_l", "σ(d)", "−ln σ(d)"],
  rows: [
    { head: "right order", cells: ["2.0", "0.5", "1.5", "0.818", "0.201"] },
    { head: "a tie", cells: ["1.0", "1.0", "0", "0.500", "0.693"] },
    { head: "wrong order", cells: ["0.5", "2.0", "−1.5", "0.182", "1.701"] },
  ],
};
const RMC = ["d = r_w − r_l", "σ(d)", "−ln σ(d)"];
C("c05", "Training the reward model: the pairwise loss",
  "L_reward = −ln σ(r_w − r_l): 2.0 vs 0.5 → d = 1.5 → σ = 0.818 → loss 0.201; equal scores 0.693; reversed 1.701.",
  [
    S("c05-why", "why", "How does the critic learn?",
      st(chip("w", "chosen", 300, 200), chip("l", "rejected", 700, 200),
        label("g", "goal: chosen score > rejected score", 500, 320, { tone: "reason" })),
      [
        R("A new reward model gives random scores. We train it on the human pairs. For each pair, it scores the chosen and the rejected answer.", [mark("w", "l")]),
        R("We need one number that is ==large when the model gets the order wrong== and small when it gets it right. Then training can push that number down. That number is the loss.", [unmark("w", "l")]),
      ], { source: `${NOTES} p. 5 Stage 2` }),
    S("c05-build1", "build", "Three cases, cell by cell",
      tbl("rmloss", { hidden: cells(["right order", "a tie", "wrong order"], RMC), reason: "loss = −ln of the chance it gave the human's choice" }),
      [
        R("Your teacher's numbers: chosen 2.0, rejected 0.5. The gap is 1.5, and σ(1.5) = 0.818: the model says 'people prefer the chosen one, 82% sure'.", [appear("right order:d = r_w − r_l", "right order:σ(d)")]),
        R("The loss is −ln 0.818 = 0.201. Small, because ++the model agrees with the person++.", [appear("right order:−ln σ(d)"), mark("right order:−ln σ(d)")]),
        R("A tie: gap 0, σ = 0.5, loss −ln 0.5 = 0.693. The model cannot tell them apart.", [unmark("right order:−ln σ(d)"), appear(...cells(["a tie"], RMC))]),
        R("Wrong order: gap −1.5, σ = 0.182, loss 1.701. ==Getting it backwards costs much more.==", [appear(...cells(["wrong order"], RMC)), mark("wrong order:−ln σ(d)")]),
      ], { source: `${NOTES} p. 5 numerical intuition ("Reversing the scores makes the loss much larger")` }),
    S("c05-build2", "build", "What training does with the loss",
      st(chip("w", "chosen 2.0", 250, 150), chip("l", "rejected 0.5", 750, 150),
        chip("up", "↑", 250, 250, { tone: "reason", hidden: true }), chip("dn", "↓", 750, 250, { tone: "reason", hidden: true }),
        code("f", "−ln σ(d):  0.693 at d = 0  →  near 0 as d grows", 500, 380, H),
        label("pl", "over thousands of pairs, chosen answers score higher", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Training lowers the loss. The only way to lower it is to make the gap d bigger: push the chosen score up and the rejected score down.", [appear("up", "dn")]),
        R("The loss is 0.693 when the scores tie and falls toward 0 as the gap grows, so a model that agrees with people strongly is rewarded.", [appear("f")]),
        R("Repeat over thousands of human pairs. The model learns to ++give higher scores to the kind of answers people choose++, even for answers it has never seen.", [appear("pl")]),
      ], { source: `${NOTES} p. 5` }),
    S("c05-name", "name", "Name it: the reward-model loss",
      st(code("f", "L = − ln σ( r_φ(x, y_w) − r_φ(x, y_l) )", 500, 150, H),
        label("r1", "r_φ(x, y_w): score of the chosen response", 500, 260, H),
        label("r2", "r_φ(x, y_l): score of the rejected response", 500, 320, H),
        label("r3", "also called the pairwise (negative log-likelihood) loss", 500, 400, H)),
      [
        R("This is the **reward-model loss**, exactly as in your teacher's notes. It is the minus log of the Bradley–Terry chance of the human's choice.", [appear("f"), mark("f")]),
        R("Inside the brackets: the chosen score minus the rejected score. φ (phi) just names the reward model's own weights.", [unmark("f"), appear("r1", "r2")]),
        R("Books also call it the pairwise loss or the pairwise negative log-likelihood. Same formula, same numbers.", [appear("r3")], "Loss = −ln σ(chosen − rejected)."),
      ], { source: `${NOTES} p. 5; p. 20 Part B Q2` }),
    S("c05-watch", "watchout", "Watch out: two classic slips",
      st(code("a", "σ(1.5) = 0.818", 500, 80),
        label("t1", "0.818 is the chance, not the loss", 500, 145, { tone: "trap", hidden: true }),
        code("b", "loss = −ln 0.818 = 0.201", 500, 230),
        code("c", "0.5 − 2.0 = −1.5 ✗", 500, 370, H),
        label("t2", "always chosen − rejected", 500, 440, { tone: "trap", hidden: true })),
      [
        R("Slip 1: stopping at σ(d). !!σ(1.5) = 0.818 is the chance, not the loss.!! The loss needs one more line: −ln 0.818 = 0.201.", [appear("t1"), mark("b")]),
        R("Slip 2: subtracting in the wrong order. Rejected minus chosen gives −1.5 and a loss of 1.701, a wrong answer. ++Always chosen minus rejected.++", [unmark("b"), appear("c", "t2")]),
      ], { source: "Block 09 notes, Traps" }),
    S("c05-check", "check", "Check: compute a loss",
      st(code("s", "chosen 3.0     rejected 1.0", 500, 220), label("g", "σ(2.0) = 0.881", 500, 300)),
      [R("Same pair as the last check. Now go one line further and find the loss.")],
      {
        check: {
          prompt: "What is the reward-model loss −ln σ(r_w − r_l)? (3 decimals)",
          options: ["0.127", "0.881", "2.127", "0.693"],
          answer: 0,
          why: "Gap d = 3.0 − 1.0 = 2.0. σ(2.0) = 0.881, the chance. The loss is −ln 0.881 = 0.127. It is small because the model already ranks the chosen answer well above the rejected one.",
          wrong: {
            1: "0.881 is σ(2.0), the chance. The loss is −ln of it.",
            2: "2.127 is −ln σ(−2): the order was reversed. Subtract chosen minus rejected.",
            3: "0.693 is the loss for a tie (gap 0). Here the gap is 2.0.",
          },
        },
        source: "Block 09 notes, Practice Q1",
      }),
    S("c05-exam", "exam", "Exam line: the loss in three lines",
      st(code("a", "d = 1.2 − 0.4 = 0.8", 500, 160), code("b", "σ(0.8) = 0.690", 500, 240), code("c", "L = −ln 0.690 = 0.371", 500, 320)),
      [
        R("[[Write three lines: d = r_w − r_l; σ(d); loss = −ln σ(d).]] Sample Paper B Q14(a) gives chosen 1.2, rejected 0.4 and σ(0.8) = 0.690, so the loss is 0.371."),
        R("Your teacher's practice sheet asks the same with 1.8 and 0.3: the gap is again 1.5, so σ = 0.818 and the loss is 0.201. End with one line: a bigger positive gap means a smaller loss."),
      ], { source: `Sample Paper B Q14(a); ${NOTES} p. 20 Part B Q2` }),
  ]);

// =====================================================================
// c06 · RLHF: the three-stage pipeline
// =====================================================================
C("c06", "RLHF: the three-stage pipeline",
  "RLHF = (1) SFT on demonstrations → (2) reward model from chosen/rejected pairs → (3) RL (PPO) to maximise reward while staying near the SFT reference.",
  [
    S("c06-why", "why", "A critic exists. Now what?",
      st(chip("m", "model", 130, 250), chip("a", "answer", 380, 250), chip("c", "critic", 630, 250), chip("s", "score 1.3", 870, 250),
        label("q", "how does the score change the model?", 500, 400, { tone: "look", hidden: true })),
      [
        R("We now have a critic that grades any answer with one number. The model writes an answer, and the critic says 1.3.", [arrow("m", "a"), arrow("a", "c"), arrow("c", "s")]),
        R("But a score is not a correct answer to copy. The model needs a way to ==learn from scores alone==: try something, see the score, and change so better-scoring answers become more likely.", [appear("q"), arrow("s", "m")]),
      ], { source: `${NOTES} p. 5 Stage 3` }),
    S("c06-picture", "picture", "Picture a video game",
      st(chip("pl", "player", 200, 200), chip("mv", "moves", 500, 200), chip("pt", "points", 800, 200),
        label("lr", "moves that led to points become habits", 500, 330, { tone: "reason", hidden: true })),
      [
        R("A child learns a new video game without a manual. They press buttons, and at the end of a level the game shows points.", [arrow("pl", "mv"), arrow("mv", "pt")]),
        R("Over many tries, ++moves that led to high points become habits++, and moves that led to low points fade. Nobody showed the perfect play; the points did the teaching.", [appear("lr"), arrow("pt", "pl")], "Khelo, points dekho, behtar khelo."),
      ], { source: "Analogy: new example" }),
    S("c06-build1", "build", "Our model as a game player",
      st(box("pl", "the player = the language model", 500, 60),
        box("si", "situation = prompt + words so far", 230, 200, H),
        box("mv", "move = pick the next token", 770, 200, H),
        box("en", "end: the critic scores the whole answer", 500, 340, H),
        label("up", "update: make high-scoring answers more likely", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Map the game onto our model. The player is the language model itself.", [mark("pl")]),
        R("The situation is the prompt plus the words written so far. A move is picking the next token. One answer is many moves in a row.", [unmark("pl"), appear("si", "mv"), arrow("si", "mv")]),
        R("At the end, the critic we trained scores the finished answer. That score is the points.", [appear("en"), arrow("mv", "en")]),
        R("Then we update the model so ++answers that scored high become more likely++. Repeat with many prompts.", [appear("up"), arrow("en", "up")]),
      ], { source: `${NOTES} pp. 5–6 (policy, token actions, reward)` }),
    S("c06-build2", "build", "The three stages, in order",
      st(box("lm", "pre-trained model", 140, 90),
        box("s1", "1 · SFT", 140, 250, H), label("l1", "demonstrations", 140, 320, H),
        box("s2", "2 · reward model", 480, 250, H), label("l2", "human chosen vs rejected", 480, 320, H),
        box("s3", "3 · practise for points", 820, 250, H), label("l3", "higher score, near step 1", 820, 320, H),
        label("fr", "a frozen copy of the step-1 model is kept as an anchor", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Now put the pieces in order. Start from the pre-trained model.", [mark("lm")]),
        R("Stage 1: SFT on demonstrations, so it can follow instructions.", [unmark("lm"), appear("s1", "l1"), arrow("lm", "s1")]),
        R("Stage 2: collect chosen-versus-rejected pairs from people and train the reward model on them.", [appear("s2", "l2"), arrow("s1", "s2")]),
        R("Stage 3: the model practises; the reward model scores; the model is updated to raise its score, ++while staying close to the step-1 model++. A frozen copy of it is kept as an anchor.", [appear("s3", "l3", "fr"), arrow("s2", "s3")]),
      ], { source: `${NOTES} p. 5 §2.3 ("Three broad stages")` }),
    S("c06-name", "name", "Name it: reinforcement learning, policy, RLHF",
      st(code("rl", "try → reward → update", 500, 80, H),
        code("pi", "π_θ(token | prompt + words so far)", 500, 180, H),
        label("sa", "state = prompt + words so far · action = next token", 500, 260, H),
        code("rh", "RLHF = SFT → reward model → RL", 500, 370, H)),
      [
        R("Learning from scores by trial is **reinforcement learning**, RL for short. The score is called the reward.", [appear("rl")]),
        R("In RL the decision-maker is the **policy**, written π_θ: our language model, with weights θ. The situation is called the state, and each move (a token) is an action.", [appear("pi", "sa")]),
        R("The whole three-stage recipe is **RLHF**: reinforcement learning from human feedback. 'Human feedback' means the people's chosen-versus-rejected choices.", [appear("rh"), mark("rh")]),
      ], { source: `${NOTES} pp. 5–6` }),
    S("c06-check", "check", "Check: the order of the stages",
      st(box("a", "reward model", 250, 250), box("b", "SFT", 500, 250), box("c", "RL with the reward", 750, 250)),
      [R("The three boxes are shuffled. Which order does classic RLHF use?")],
      {
        check: {
          prompt: "What is the correct order of the classic RLHF pipeline?",
          options: [
            "SFT on demonstrations → train a reward model on human comparisons → RL to maximise reward near the reference",
            "Train a reward model → SFT → RL",
            "RL → SFT → reward model",
            "SFT → RL → reward model",
          ],
          answer: 0,
          why: "SFT comes first, so the model can follow instructions; it becomes the starting policy. The reward model is trained next, on human chosen-versus-rejected pairs. Only then can RL use the reward model's scores, while staying near the step-1 model.",
          wrong: {
            1: "The reward model is itself a copy of the SFT model, and it grades SFT-style answers, so SFT comes first.",
            2: "RL needs a reward to learn from, so the reward model must exist before RL.",
            3: "RL needs the reward model's scores, so it must come last.",
          },
        },
        source: `${NOTES} p. 5`,
      }),
    S("c06-exam", "exam", "Exam line: the three stages",
      st(code("d", "SFT → reward model → RL near the reference", 500, 230)),
      [
        R("[[Describe RLHF in three stages: SFT on demonstrations; a reward model trained on human chosen/rejected pairs; RL that maximises reward while staying near the SFT model.]]"),
        R("Name the RL words too. The policy is the LLM. A state is the prompt plus the words so far, and an action is the next token. The reward is the reward model's score of the finished answer."),
      ], { source: `${NOTES} p. 5; Sample Paper B Q14(b); p. 20 Part A Q4` }),
  ]);

// =====================================================================
// c07 · PPO: small, clipped steps
// =====================================================================
tables.ppo = {
  corner: "row", cols: ["old p", "new p", "r", "A", "r·A", "clip(r)·A", "min"],
  rows: [
    { head: "1", cells: ["0.6", "0.9", "1.5", "+2", "3.0", "2.4", "2.4"] },
    { head: "2", cells: ["0.6", "0.66", "1.1", "+2", "2.2", "2.2", "2.2"] },
    { head: "3", cells: ["0.6", "0.3", "0.5", "−1", "−0.5", "−0.8", "−0.8"] },
  ],
};
C("c07", "PPO: small, careful steps",
  "PPO: r = π_θ/π_old; L_clip = E[min(r·A, clip(r, 1 − ε, 1 + ε)·A)] with ε = 0.2, so one update cannot move the policy far.",
  [
    S("c07-why", "why", "One lucky score must not swing the model",
      st(chip("a", "one answer scored very high", 500, 120),
        box("big", "huge update", 270, 300, { tone: "trap", hidden: true }), box("small", "small update", 730, 300, { tone: "reason", hidden: true }),
        label("bl", "model jumps somewhere strange", 270, 380, { tone: "trap", hidden: true }),
        label("sl", "model improves a little, safely", 730, 380, { tone: "reason", hidden: true })),
      [
        R("Scores are noisy. One answer might score very high by luck. If the model changed itself hugely after that one answer, it could ==jump somewhere strange== and start writing nonsense.", [appear("big", "bl"), arrow("a", "big")]),
        R("Learning works better in ++small, careful steps++: change a little, collect new answers, check the scores, change a little again.", [appear("small", "sl"), arrow("a", "small")]),
      ], { source: `${NOTES} p. 6 §2.4 ("controlled updates")` }),
    S("c07-picture", "picture", "Picture a driving instructor",
      st(chip("car", "learner driver", 500, 130),
        label("r1", "turn the wheel a little: allowed", 500, 250, { tone: "reason" }),
        label("r2", "yank it hard: the instructor holds it back", 500, 330, { tone: "trap", hidden: true })),
      [
        R("A learner driver sees the car drifting left. The instructor lets them correct the steering, a little.", [mark("r1")]),
        R("If they try to yank the wheel hard, the instructor holds it back. ++Corrections are allowed, but only up to a limit per moment.++ That is the whole idea of the method we build now.", [unmark("r1"), appear("r2")], "Thoda thoda sudharo, jhatka nahi."),
      ], { source: "Analogy from the block 09 notes" }),
    S("c07-build1", "build", "Compare the new chance with the old",
      st(code("o", "old chance of this token: 0.6", 500, 60),
        code("n", "after an update: 0.9", 500, 130, H),
        code("r", "new ÷ old = 0.9 ÷ 0.6 = 1.5", 500, 210, H),
        code("A", "better than expected by: +2", 500, 300, H),
        code("rA", "credit = 1.5 × 2 = 3.0", 500, 390, H),
        label("ok", "the token was good, and became 50% more likely", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Look at one token the model picked. Before the update, the model gave it a chance of 0.6. Suppose a proposed update raises that to 0.9.", [appear("n")]),
        R("Divide new by old: 0.9 ÷ 0.6 = 1.5. So the token became 1.5 times as likely. A value of 1 would mean no change.", [appear("r"), mark("r")]),
        R("The answer scored better than the model expected, by +2. A plain update would give credit 1.5 × 2 = 3.0, and ++more change means more credit++, with no limit.", [unmark("r"), appear("A", "rA", "ok")]),
      ], { source: "Block 09 notes, Example 5 row 1 (new example)" }),
    S("c07-build2", "build", "Cap the change at 20%",
      st(code("r", "new ÷ old = 1.5", 500, 60),
        code("cap", "allowed range: 0.8 to 1.2", 500, 140, H),
        code("cr", "capped: 1.2 × 2 = 2.4", 500, 220, H),
        code("mn", "smaller of (3.0, 2.4) = 2.4", 500, 310, H),
        label("so", "no extra credit for moving more than 20%", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Now the careful part. The ratio is only allowed between 0.8 and 1.2: at most 20% change either way in one update.", [appear("cap"), mark("cap")]),
        R("Cap 1.5 down to 1.2. The capped credit is 1.2 × 2 = 2.4.", [unmark("cap"), appear("cr")]),
        R("Then take the smaller of the plain credit (3.0) and the capped credit (2.4): 2.4. ++Pushing the token past 1.2 earns nothing extra++, so the update has no reason to move it further this round.", [appear("mn", "so"), mark("mn")]),
      ], { source: "Block 09 notes, Example 5 row 1 (new example)" }),
    S("c07-name", "name", "Name it: PPO, ratio, advantage, clipping",
      st(code("r", "r_t = π_θ(a_t | s_t) / π_old(a_t | s_t)", 500, 70, H),
        code("L", "L = E[ min( r_t·A_t , clip(r_t, 1−ε, 1+ε)·A_t ) ]", 500, 170, H),
        label("eps", "ε = 0.2  →  range [0.8, 1.2]", 500, 250, H),
        box("vn", "second network: predicts the expected score", 500, 370, H)),
      [
        R("This method is **PPO**, proximal policy optimization ('proximal' means near). The new-over-old chance is the **probability ratio** r_t.", [appear("r")]),
        R("'Better than expected' is the **advantage** A_t. The cap is **clipping**: clip(r, 1 − ε, 1 + ε), usually with ε = 0.2. The objective takes the min of the plain and clipped terms.", [appear("L", "eps"), mark("L")]),
        R("To know what was 'expected', PPO trains a **value network** that predicts the score. So RLHF's stage 3 uses PPO.", [unmark("L"), appear("vn")]),
      ], { source: `${NOTES} p. 6 §2.4` }),
    S("c07-watch", "watchout", "Watch out: min, not max; clip r, not A",
      tbl("ppo", { hidden: [...cells(["2", "3"], ["old p", "new p", "r", "A", "r·A", "clip(r)·A", "min"]), "2", "3"], reason: "ε = 0.2: clip r to [0.8, 1.2], then take the min" }),
      [
        R("Row 1 is the token we built: 2.4. Row 2 moves only to 1.1, inside the range, so clipping changes nothing: min(2.2, 2.2) = 2.2.", [appear("2", ...cells(["2"], ["old p", "new p", "r", "A", "r·A", "clip(r)·A", "min"])), mark("2:min")]),
        R("Row 3 is a bad token (A = −1) whose chance fell to half. r·A = −0.5; clip(0.5) = 0.8, so −0.8. The min is −0.8: !!no extra credit for pushing a bad token down too far!!", [unmark("2:min"), appear("3", ...cells(["3"], ["old p", "new p", "r", "A", "r·A", "clip(r)·A", "min"])), mark("3:min")]),
        R("Two traps: taking the max instead of the min, and clipping A instead of r. ++Clip the ratio, keep A as it is, take the min.++", [unmark("3:min")]),
      ], { source: "Block 09 notes, Example 5 and Traps" }),
    S("c07-check", "check", "Check: a clipped term",
      st(code("g", "old p = 0.5   new p = 0.3   A = +1   ε = 0.2", 500, 250)),
      [R("A good token (A = +1) became less likely after the update. Work it like the table.")],
      {
        check: {
          prompt: "What is min(r·A, clip(r, 0.8, 1.2)·A) for this token?",
          options: ["0.6", "0.8", "1.0", "−0.6"],
          answer: 0,
          why: "r = 0.3 ÷ 0.5 = 0.6. Clipped, r becomes 0.8. With A = +1 the two terms are 0.6 and 0.8, and the min is 0.6. The clip never hides a loss: the smaller, more pessimistic value is kept.",
          wrong: {
            1: "0.8 is the clipped term. The min of 0.6 and 0.8 is 0.6.",
            2: "1.0 would mean no change. The ratio is 0.3 ÷ 0.5 = 0.6.",
            3: "A is +1, so r·A is +0.6, not −0.6.",
          },
        },
        source: "Block 09 notes, Practice Q5",
      }),
    S("c07-exam", "exam", "Exam line: what PPO does",
      st(code("d", "min(r·A, clip(r, 1−ε, 1+ε)·A)", 500, 230)),
      [
        R("[[PPO makes controlled updates: the probability ratio is clipped to [1 − ε, 1 + ε], and the min of the clipped and unclipped terms is taken.]] Define r_t and A_t in words."),
        R("For a numerical: ratio, clip, both products, min, in four lines. Add that PPO in RLHF also needs a value network, fresh answers from the policy and the reward model, all at once."),
      ], { source: `${NOTES} p. 6` }),
  ]);

// =====================================================================
// c08 · KL divergence and the reference policy
// =====================================================================
tables.kl = {
  corner: "next token", cols: ["P (now)", "Q (step 1)", "P · ln(P/Q)"],
  rows: [
    { head: "token 1", cells: ["0.7", "0.5", "0.2355"] },
    { head: "token 2", cells: ["0.2", "0.3", "−0.0811"] },
    { head: "token 3", cells: ["0.1", "0.2", "−0.0693"] },
    { head: "sum", cells: ["", "", "0.0851"] },
  ],
};
tables.beta = {
  corner: "β", cols: ["A: 2.0 − β × 0.0851", "B: 2.3 − β × 0.499", "objective prefers"],
  rows: [
    { head: "0.01", cells: ["1.999", "2.295", "B"] },
    { head: "0.1", cells: ["1.991", "2.250", "B"] },
    { head: "1.0", cells: ["1.915", "1.801", "A"] },
  ],
};
const KLC = ["P (now)", "Q (step 1)", "P · ln(P/Q)"];
const BC = ["A: 2.0 − β × 0.0851", "B: 2.3 − β × 0.499", "objective prefers"];
C("c08", "KL divergence and the reference policy",
  "Objective = E[r_φ(x, y)] − β·KL(π_θ ‖ π_ref): the KL penalty keeps the policy near the frozen SFT reference; larger β → less drift and less reward gain; too small → reward hacking.",
  [
    S("c08-why", "why", "The model learns to fool the critic",
      st(chip("c", "critic learned: thanks + length = good", 500, 70),
        text("t", "“Thank you! Thank you so much! Thank you …”", 500, 200, H),
        chip("s", "score 4.8", 500, 290, { tone: "look", hidden: true }),
        label("u", "a useless answer with a top score", 500, 380, { tone: "trap", hidden: true })),
      [
        R("The critic is only a model, so it has flaws. Suppose it learned, a little wrongly, that thank-yous and long answers usually mean a good answer.", [mark("c")]),
        R("The practising model only wants points. It may discover that endless thank-yous get a top score.", [unmark("c"), appear("t", "s")]),
        R("The answer is useless, yet it scores 4.8. The model ==learned to fool the critic==, not to answer better. We need something that stops it wandering so far.", [appear("u")]),
      ], { source: "Block 09 curated video (Umar Jamil, the 'thank you' example); LLM Notes p. 5" }),
    S("c08-picture", "picture", "Picture a kite on a string",
      st(chip("k", "kite", 700, 120), chip("h", "hand", 250, 470),
        label("s", "string: free to climb, not free to fly away", 500, 300, { tone: "reason", hidden: true })),
      [
        R("A kite climbs with the wind, which is good. Without a string, it would blow away and crash somewhere far off.", [arrow("h", "k")]),
        R("The string lets it climb but ++keeps it tied to the hand++. Our model is the kite, the step-1 model is the hand, and the string is a penalty for drifting.", [appear("s")], "Patang udey, par dor haath mein."),
      ], { source: "Analogy: new example" }),
    S("c08-build1", "build", "Measure the drift for one next token",
      tbl("kl", { hidden: [...cells(["token 1", "token 2", "token 3", "sum"], ["P · ln(P/Q)"]), "sum"], reason: "add P · ln(P/Q) over the tokens" }),
      [
        R("To hold the string, we need a drift score: how different is the model now (P) from the step-1 model (Q)? Compare their chances for the next token.", [mark("token 1:P (now)", "token 1:Q (step 1)")]),
        R("For each token, work out P · ln(P/Q). Token 1: 0.7 × ln(0.7 ÷ 0.5) = 0.7 × ln 1.4 = 0.2355.", [unmark("token 1:P (now)", "token 1:Q (step 1)"), appear("token 1:P · ln(P/Q)")]),
        R("Token 2: 0.2 × ln(0.2 ÷ 0.3) = −0.0811. Token 3: 0.1 × ln 0.5 = −0.0693. Some terms are negative; that is fine.", [appear("token 2:P · ln(P/Q)", "token 3:P · ln(P/Q)")]),
        R("Add them: 0.2355 − 0.0811 − 0.0693 = 0.0851. ++A small number: the model has drifted only a little.++", [appear("sum", "sum:P · ln(P/Q)"), mark("sum:P · ln(P/Q)")]),
      ], { source: "Block 09 notes, Example 4 (new example)" }),
    S("c08-build2", "build", "More drift, bigger score",
      st(code("a", "A = (0.70, 0.20, 0.10)  drift 0.0851", 500, 70),
        code("b", "B = (0.95, 0.04, 0.01)  drift 0.499", 500, 150, H),
        code("z", "same as step 1  drift 0", 500, 230, H),
        code("ob", "aim = critic score − strength × drift", 500, 350, H),
        label("tw", "two pulls: climb the score, stay near step 1", 500, 440, { tone: "reason", hidden: true })),
      [
        R("Another model, B, piles almost all its chance on token 1: (0.95, 0.04, 0.01). The same sum gives 0.499, about six times more drift than A.", [appear("b")]),
        R("If the model matched step 1 exactly, every ln(P/Q) would be ln 1 = 0, so the drift would be 0. ++More different means bigger.++", [appear("z")]),
        R("Now the aim in stage 3 is the critic's score minus a strength times the drift. ==Two pulls at once==: climb the score, but pay for wandering.", [appear("ob", "tw"), mark("ob")]),
      ], { source: "Block 09 notes, Example 4 (new example)" }),
    S("c08-name", "name", "Name it: KL divergence, reference, β, reward hacking",
      st(code("kl", "KL(P ‖ Q) = Σ P(i) · ln( P(i) / Q(i) )", 500, 60, H),
        code("ref", "π_ref = frozen copy of the SFT model", 500, 150, H),
        code("ob", "maximise  E[r_φ(x, y)] − β · KL(π_θ ‖ π_ref)", 500, 250, H),
        label("bl", "β = the strength of the string", 500, 330, H),
        label("rh", "fooling the critic without real improvement", 500, 420, { tone: "trap", hidden: true })),
      [
        R("The drift score is the **KL divergence**, KL(P ‖ Q). It is 0 when the two are identical and grows as they differ.", [appear("kl")]),
        R("The frozen step-1 model is the **reference policy**, π_ref. The strength is **β** (beta), and subtracting β·KL from the score is the **KL penalty**.", [appear("ref", "ob", "bl"), mark("ob")]),
        R("Fooling the critic to get high scores without truly better answers is **reward hacking**. The penalty is the main guard against it.", [unmark("ob"), appear("rh")], "KL = reference se kitna door gaye."),
      ], { source: `${NOTES} p. 5 (objective, β, reward hacking)` }),
    S("c08-watch", "watchout", "Watch out: a bigger β is not 'more reward'",
      tbl("beta", { hidden: cells(["0.01", "0.1", "1.0"], BC), reason: "A: reward 2.0, KL 0.0851 · B: reward 2.3, KL 0.499" }),
      [
        R("Say policy A earns reward 2.0 with KL 0.0851, and B earns 2.3 with KL 0.499. With β = 0.01, the penalty is tiny: 1.999 vs 2.295, so B wins.", [appear(...cells(["0.01"], BC))]),
        R("With β = 0.1: 1.991 vs 2.250. B still wins.", [appear(...cells(["0.1"], BC))]),
        R("With β = 1.0: 1.915 vs 1.801. Now A wins: ++drift costs too much++. !!Raising β means less drift and less reward gain!!, not more reward. Too small a β invites reward hacking; too large stops useful learning.", [appear(...cells(["1.0"], BC)), mark("1.0:objective prefers")]),
      ], { source: "Block 09 notes, Example 4; Sample Paper A Q31; LLM Notes p. 5" }),
    S("c08-check", "check", "Check: raising β",
      st(code("b", "β: 0.01  →  1.0", 500, 250)),
      [R("Sample Paper Section A Q31 asks exactly this. Use the table you just saw.")],
      {
        check: {
          prompt: "In RLHF, the KL penalty coefficient β is increased from 0.01 to 1.0. The expected effect is:",
          options: [
            "The policy stays closer to the reference model, with less reward improvement and less drift",
            "The reward model is retrained with more preference data",
            "The reference model is updated at every step",
            "The policy ignores the reference model and maximises reward freely",
          ],
          answer: 0,
          why: "β multiplies the KL penalty. A larger β makes drifting from the frozen reference more expensive, so the policy stays closer to it. It also gains less reward, as in the table where the objective switched from B to A at β = 1.0.",
          wrong: {
            1: "β changes the policy's objective, not the reward model's data.",
            2: "The reference is frozen: a fixed copy of the SFT model.",
            3: "That is what a very small β (near 0) would allow, the opposite of raising it.",
          },
        },
        source: "Sample Paper Section A Q31",
      }),
    S("c08-exam", "exam", "Exam line: the purpose of the KL penalty",
      st(code("d", "E[r_φ] − β · KL(π_θ ‖ π_ref)", 500, 230)),
      [
        R("[[The KL penalty keeps the policy close to the frozen SFT reference: it limits drift, guards against reward hacking and keeps the language fluent. β sets its strength.]]"),
        R("Add the two failure cases: β too small gives reward hacking or large drift; β too large prevents useful adaptation. For a numerical, build the P · ln(P/Q) table and add the column."),
      ], { source: `${NOTES} p. 5; p. 6 checkpoint 3` }),
  ]);

// =====================================================================
// c09 · DPO
// =====================================================================
tables.dpo = {
  corner: "answer", cols: ["log π_θ (now)", "log π_ref", "now − ref"],
  rows: [
    { head: "chosen y_w", cells: ["−10.0", "−10.5", "+0.5"] },
    { head: "rejected y_l", cells: ["−12.0", "−11.6", "−0.4"] },
  ],
};
const DC = ["log π_θ (now)", "log π_ref", "now − ref"];
C("c09", "DPO: learn from the pairs directly",
  "DPO: L = −ln σ(β[(log π_θ(y_w) − log π_ref(y_w)) − (log π_θ(y_l) − log π_ref(y_l))]); needs a frozen reference and the pairs, no reward model, no PPO.",
  [
    S("c09-why", "why", "Stage 3 is heavy",
      st(box("m1", "policy (learning)", 270, 110), box("m2", "reference (frozen)", 730, 110),
        box("m3", "reward model", 270, 240), box("m4", "value network", 730, 240),
        label("x", "+ fresh answers generated at every step", 500, 340, { tone: "trap", hidden: true }),
        label("q", "skip the critic and the practice loop?", 500, 450, { tone: "look", hidden: true })),
      [
        R("Look at what PPO-based RLHF keeps in memory at once: the policy, the frozen reference, the reward model and the value network. Four big models.", [mark("m1", "m2", "m3", "m4")]),
        R("It also generates fresh answers at every step, and it is fiddly to tune and can be unstable.", [unmark("m1", "m2", "m3", "m4"), appear("x")]),
        R("In 2023 researchers asked: we already have the human pairs. ==Can we skip the reward model and the practice loop==, and learn from the pairs directly?", [appear("q"), dim("m3", "m4")]),
      ], { source: `${NOTES} p. 6 §2.5–2.6; Rafailov et al. (2023), LLM Notes references` }),
    S("c09-picture", "picture", "Picture learning straight from the judges",
      st(chip("j", "judges' verdicts", 170, 250), chip("c", "critic", 500, 140, { tone: "muted" }), chip("s", "student cook", 830, 250),
        label("d", "no critic in between", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Back to the cooking contest. The old way: judges teach a critic, and the critic coaches the student.", [arrow("j", "c"), arrow("c", "s")]),
        R("The new way: the student studies the judges' verdicts directly. 'This dish beat that one, so cook more like this and less like that.' ++No critic in between.++", [appear("d"), arrow("j", "s")], "Critic hatao, seedha judges se seekho."),
      ], { source: "Analogy from the block 09 notes" }),
    S("c09-build1", "build", "How much more does the model like each answer?",
      tbl("dpo", { hidden: cells(["chosen y_w", "rejected y_l"], DC), reason: "less negative = the model likes that answer more" }),
      [
        R("Any language model can give a whole answer a chance. These chances are tiny, so we take their log: a negative number, where ==less negative means the model likes it more==.", []),
        R("The model now gives the chosen answer −10.0; the frozen reference gave it −10.5. Now minus reference: +0.5. The model likes it more than before.", [appear("chosen y_w:log π_θ (now)", "chosen y_w:log π_ref"), appear("chosen y_w:now − ref"), mark("chosen y_w:now − ref")]),
        R("The rejected answer: −12.0 now, −11.6 for the reference, so −0.4. ++The model already likes the rejected answer less than the reference did.++", [unmark("chosen y_w:now − ref"), appear("rejected y_l:log π_θ (now)", "rejected y_l:log π_ref", "rejected y_l:now − ref"), mark("rejected y_l:now − ref")]),
      ], { source: "Block 09 notes, Example 3 (new example)" }),
    S("c09-build2", "build", "From the two numbers to one loss",
      st(code("g", "gap = (+0.4) − (−0.2) = 0.6", 500, 60),
        code("b", "× β = 1  →  0.6", 500, 140, H),
        code("s", "σ(0.6) = 0.646", 500, 220, H),
        code("l", "loss = −ln 0.646 = 0.437", 500, 300, H),
        code("p", "table pair: gap 0.9 → σ(0.9) = 0.711 → 0.341", 500, 410, H)),
      [
        R("Your teacher's numbers: now-minus-reference is +0.4 for the chosen answer and −0.2 for the rejected one. Take the gap: 0.4 − (−0.2) = 0.6.", [mark("g")]),
        R("Multiply by β (here 1), then use the same σ and −ln as the reward-model loss: σ(0.6) = 0.646, loss = 0.437.", [unmark("g"), appear("b", "s", "l"), mark("l")]),
        R("For the table's pair: gap 0.5 − (−0.4) = 0.9, σ(0.9) = 0.711, loss 0.341. ++A bigger gap gives a smaller loss++, so training widens it.", [unmark("l"), appear("p")]),
      ], { source: `${NOTES} p. 6 (DPO numerical intuition); block 09 notes Example 3` }),
    S("c09-build3", "build", "At the start, and why no critic is needed",
      st(code("a", "start: now = reference → 0 and 0", 500, 70),
        code("b", "gap 0 → σ(0) = 0.5 → loss 0.693", 500, 150, H),
        code("c", "β × (now − ref) acts as a score", 500, 270, H),
        code("d", "chosen 0.1×0.5 = 0.05 · rejected 0.1×(−0.4) = −0.04", 500, 350, H),
        label("e", "the model's own chances hide a critic inside", 500, 440, { tone: "reason", hidden: true })),
      [
        R("At the start of training, the model is a copy of the reference, so both now-minus-reference values are 0. The gap is 0 and the loss is ln 2 = 0.693 for every pair.", [appear("b")]),
        R("Why no critic? β × (now − reference) works like a score for each answer. With β = 0.1, the chosen answer scores 0.05 and the rejected one −0.04.", [appear("c", "d"), mark("c")]),
        R("So ++the model's own chances already contain a critic++. The loss has the same σ shape as the reward-model loss, but uses these hidden scores.", [unmark("c"), appear("e")]),
      ], { source: `${NOTES} p. 6; block 09 notes, DPO` }),
    S("c09-name", "name", "Name it: DPO, log-probability, log-ratio, margin",
      st(code("f1", "L_DPO = − ln σ( β · [ chosen − rejected ] )", 500, 60, H),
        code("f2", "chosen = log π_θ(y_w|x) − log π_ref(y_w|x)", 500, 150, H),
        code("f3", "rejected = log π_θ(y_l|x) − log π_ref(y_l|x)", 500, 230, H),
        label("pc", "needs: frozen reference + chosen/rejected pairs", 500, 330, H),
        label("no", "no reward model · no practice loop", 500, 390, H)),
      [
        R("This method is **DPO**, direct preference optimization. The log of the chance a model gives a whole answer is its **log-probability**.", [appear("f1")]),
        R("Now minus reference is the **log-ratio**, log(π_θ / π_ref). Chosen log-ratio minus rejected log-ratio is the **margin**.", [appear("f2", "f3"), mark("f2", "f3")]),
        R("β × log-ratio is the **implicit reward**: the hidden score. DPO needs the frozen reference and the pairs, and nothing else.", [unmark("f2", "f3"), appear("pc", "no")]),
      ], { source: `${NOTES} p. 6 §2.5; Sample Paper A Q32` }),
    S("c09-watch", "watchout", "Watch out: the reference stays; β multiplies everything",
      st(code("t1", "“DPO needs no reference model” ✗", 500, 70),
        label("r1", "π_ref is inside the loss: it is still needed", 500, 140, { tone: "reason", hidden: true }),
        code("t2", "β × 0.5 − (−0.4) ✗", 500, 260, H),
        code("t3", "β × (0.5 − (−0.4)) = 0.1 × 0.9 = 0.09", 500, 340, H),
        code("t4", "σ(0.09) = 0.5225 → loss 0.649", 500, 420, H)),
      [
        R("Trap 1: !!'DPO needs no reference model'!!. False. π_ref is in both log-ratios. DPO drops the reward model and PPO, not the reference.", [appear("r1"), mark("t1")]),
        R("Trap 2: multiplying β into only one log-ratio. ++β multiplies the whole margin.++", [unmark("t1"), appear("t2", "t3")]),
        R("With β = 0.1 the table's pair gives 0.09, σ(0.09) = 0.5225 and loss 0.649, close to 0.693. A small β keeps the push gentle, as in RLHF.", [appear("t4")], "Reference chahiye; reward model nahi."),
      ], { source: "Block 09 notes, Traps and Example 3" }),
    S("c09-check", "check", "Check: a DPO loss",
      st(code("a", "log π_θ(y_w) = −8.0   log π_ref(y_w) = −8.6", 500, 200), code("b", "log π_θ(y_l) = −9.0   log π_ref(y_l) = −8.8", 500, 280), label("c", "β = 0.5 · σ(0.4) = 0.599", 500, 360)),
      [R("Work the four pieces: chosen log-ratio, rejected log-ratio, margin times β, then −ln σ.")],
      {
        check: {
          prompt: "What is the DPO loss for this pair? (3 decimals)",
          options: ["0.513", "0.437", "0.371", "0.693"],
          answer: 0,
          why: "Chosen log-ratio = −8.0 − (−8.6) = 0.6. Rejected log-ratio = −9.0 − (−8.8) = −0.2. Margin = 0.8, and β × margin = 0.4. σ(0.4) = 0.599, so the loss is −ln 0.599 = 0.513.",
          wrong: {
            1: "0.437 uses β = 1 on a margin of 0.6. Here the margin is 0.8 and β = 0.5, so 0.4.",
            2: "0.371 is −ln σ(0.8): β was left out. Multiply the margin by β = 0.5.",
            3: "0.693 is the loss at the start, when the margin is 0. Here it is 0.8.",
          },
        },
        source: "Block 09 notes, Practice Q2",
      }),
    S("c09-exam", "exam", "Exam line: the DPO numerical",
      st(code("d", "log-ratios → margin → × β → σ → −ln", 500, 230)),
      [
        R("[[DPO uses the same chosen/rejected pairs in one loss, −ln σ(β × margin), with a frozen reference model and no reward model or PPO.]] Sample Paper A Q32 asks what DPO needs."),
        R("For the numerical, use a table: log π_θ and log π_ref for both answers, the two log-ratios, the margin, β, σ, then −ln. Check: a margin of 0 gives 0.693."),
      ], { source: `${NOTES} p. 6; Sample Paper A Q32; Syllabus Preparation Guidelines (DPO maths)` }),
  ]);

// =====================================================================
// c10 · RLHF vs DPO
// =====================================================================
tables.vs = {
  corner: "", cols: ["RLHF (PPO)", "DPO"],
  rows: [
    { head: "data", cells: ["chosen/rejected pairs", "the same pairs"] },
    { head: "reward model", cells: ["trained separately", "not needed"] },
    { head: "optimiser", cells: ["RL with PPO", "one direct loss"] },
    { head: "answers used", cells: ["fresh, from the policy", "fixed pairs only"] },
    { head: "models in memory", cells: ["policy, reference,\nreward, value", "policy, reference"] },
    { head: "stay-near-reference", cells: ["β·KL penalty", "β inside the loss"] },
    { head: "weak point", cells: ["reward hacking,\nunstable, costly", "data quality,\nreference and β matter"] },
  ],
};
const VC = ["RLHF (PPO)", "DPO"];
const VR = tables.vs.rows.map((r) => r.head);
C("c10", "RLHF vs DPO",
  "Same preference data; RLHF trains a reward model then runs PPO with a KL penalty (online, complex, reward hacking); DPO uses one offline loss against a frozen reference (simpler, depends on data, reference and β).",
  [
    S("c10-why", "why", "Two roads from the same pairs",
      st(chip("d", "chosen/rejected pairs", 500, 80),
        box("r", "reward model → PPO", 260, 260), box("p", "one DPO loss", 740, 260),
        label("q", "which is better, and when?", 500, 400, { tone: "look", hidden: true })),
      [
        R("You now know two roads from the same human pairs to an aligned model. RLHF goes through a reward model and PPO. DPO goes straight there with one loss.", [arrow("d", "r"), arrow("d", "p")]),
        R("Exams love the comparison: your teacher's notes list 'explain PPO-based RLHF versus DPO' as a checkpoint. ==Let us build the table row by row.==", [appear("q")]),
      ], { source: `${NOTES} p. 6 checkpoint 4` }),
    S("c10-build1", "build", "Rows 1–4: data, critic, optimiser, answers",
      tbl("vs", { hidden: [...cells(VR, VC), ...VR] }),
      [
        R("Data: both use the same chosen/rejected pairs. ++The difference is only in what they do with them.++", [appear("data", "data:RLHF (PPO)", "data:DPO")]),
        R("Reward model: RLHF trains one separately; DPO does not need one.", [appear("reward model", "reward model:RLHF (PPO)", "reward model:DPO"), mark("reward model:DPO")]),
        R("Optimiser: RLHF runs RL with PPO; DPO minimises one direct loss, like ordinary training.", [unmark("reward model:DPO"), appear("optimiser", "optimiser:RLHF (PPO)", "optimiser:DPO")]),
        R("Answers used: PPO keeps generating fresh answers from the current policy. DPO only ever sees the fixed pairs in its dataset.", [appear("answers used", "answers used:RLHF (PPO)", "answers used:DPO"), mark("answers used:DPO")]),
      ], { source: `${NOTES} p. 6 §2.6` }),
    S("c10-build2", "build", "Rows 5–7: memory, the anchor, weak points",
      tbl("vs", { hidden: cells(VR.slice(4), VC).concat(VR.slice(4)) }),
      [
        R("Models in memory: four for RLHF, two for DPO. That is why DPO is often simpler and cheaper to run.", [appear("models in memory", "models in memory:RLHF (PPO)", "models in memory:DPO")]),
        R("Both stay near the reference: RLHF with the β·KL penalty, DPO with β inside its loss. ++Same idea, different place.++", [appear("stay-near-reference", "stay-near-reference:RLHF (PPO)", "stay-near-reference:DPO")]),
        R("Weak points. RLHF: reward hacking, instability, cost. DPO: !!it can only learn from the fixed pairs!!, so data quality, the reference and β matter a lot.", [appear("weak point", "weak point:RLHF (PPO)", "weak point:DPO"), mark("weak point:DPO")]),
      ], { source: `${NOTES} p. 6 §2.6; block 09 notes, RLHF vs DPO` }),
    S("c10-name", "name", "Name it: online and offline training",
      st(box("on", "generate → score → update → generate …", 500, 140, H),
        box("off", "fixed dataset of pairs → update", 500, 330, H)),
      [
        R("Training that keeps generating new answers from the current model while it learns is **online** training. PPO-based RLHF is online, so it can explore answers no person has seen.", [appear("on")]),
        R("Training only on a fixed dataset collected in advance is **offline** training. Standard DPO is offline: simpler and more stable, but it cannot explore beyond its pairs.", [appear("off")], "PPO naye jawab likhta hai; DPO purane pairs se seekhta hai."),
      ], { source: "Block 09 notes, RLHF vs DPO table ('offline')" }),
    S("c10-check", "check", "Check: what DPO needs",
      st(box("a", "reward model?", 250, 250), box("b", "reference?", 500, 250), box("c", "pairs?", 750, 250)),
      [R("Sample Paper Section A Q32, word for word. Think about the table's rows.")],
      {
        check: {
          prompt: "What does DPO need for training?",
          options: [
            "A frozen reference model and chosen/rejected preference pairs, with no separate reward model",
            "A value network and online sampling from the policy",
            "A separately trained reward model and PPO rollouts",
            "Only a reward model, with no preference pairs",
          ],
          answer: 0,
          why: "DPO's loss compares the policy with a frozen reference model on each chosen/rejected pair. It needs those two things and nothing else: no reward model, no value network, no PPO and no fresh answers during training.",
          wrong: {
            1: "The value network and fresh answers belong to PPO-based RLHF.",
            2: "Skipping the separate reward model and PPO is the whole point of DPO.",
            3: "DPO learns from the pairs directly; it has no reward model.",
          },
        },
        source: "Sample Paper Section A Q32",
      }),
    S("c10-exam", "exam", "Exam line: compare and give one weakness each",
      st(code("d", "same data · reward model? · PPO vs one loss", 500, 230)),
      [
        R("[[Compare: same preference data; RLHF trains a reward model and runs PPO with a KL penalty; DPO uses one direct loss with a frozen reference. Give one limitation of each.]]"),
        R("RLHF: complex, unstable, costly, open to reward hacking. DPO: offline, so it depends on the quality of the pairs, the reference model and β. That is Sample Paper B Q14(c)."),
      ], { source: `${NOTES} p. 6; Sample Paper B Q14(c)` }),
  ]);

// =====================================================================
// c11 · Limits of alignment
// =====================================================================
tables.hack = {
  corner: "training step", cols: ["answer length", "critic score", "human rating /10"],
  rows: [
    { head: "0", cells: ["80 words", "1.2", "6.5"] },
    { head: "1,000", cells: ["150 words", "2.0", "7.4"] },
    { head: "2,000", cells: ["300 words", "2.9", "6.8"] },
    { head: "3,000", cells: ["600 words", "3.6", "5.1"] },
  ],
};
tables.fixes = {
  corner: "fix", cols: ["why it helps"],
  rows: [
    { head: "KL penalty (larger β)", cells: ["the policy cannot wander far from the reference"] },
    { head: "better reward model", cells: ["more, more varied, refreshed pairs: fewer blind spots"] },
    { head: "penalise padding", cells: ["long answers stop paying"] },
    { head: "several reward models", cells: ["a trick must fool all of them"] },
    { head: "human spot-checks", cells: ["people catch what the critic misses"] },
    { head: "stop at the peak", cells: ["stop when the score rises but ratings do not"] },
  ],
};
const HC = ["answer length", "critic score", "human rating /10"];
C("c11", "Limits of alignment",
  "Reward hacking (fix: KL, better or several reward models, length penalty, human checks, early stopping); noisy and biased labels; sycophancy; distribution shift; over-refusal; alignment is not fact-checking, so models still hallucinate.",
  [
    S("c11-why", "why", "Every part of the recipe can fail",
      st(box("p", "people's choices", 170, 200), box("c", "the critic", 500, 200), box("m", "the trained model", 830, 200),
        label("pl", "noisy, slanted", 170, 290, { tone: "trap", hidden: true }),
        label("cl", "has blind spots", 500, 290, { tone: "trap", hidden: true }),
        label("ml", "exploits them", 830, 290, { tone: "trap", hidden: true })),
      [
        R("Alignment is built from people's choices, a critic trained on them, and a model trained against the critic. Each part can go wrong.", [arrow("p", "c"), arrow("c", "m")]),
        R("People are noisy and slanted; the critic has blind spots; the model exploits them. Your exam asks you to name these limits and a fix for each. We start with the most famous one, then meet five more.", [appear("pl", "cl", "ml")]),
      ], { source: `${NOTES} p. 6 §2.7` }),
    S("c11-build1", "build", "Reward hacking in a training log",
      tbl("hack", { hidden: [...cells(["1,000", "2,000", "3,000"], HC), "1,000", "2,000", "3,000"], reason: "illustrative numbers" }),
      [
        R("Here is an illustrative training log. At step 0, answers are 80 words, the critic gives 1.2 and people rate them 6.5 out of 10.", [mark("0:critic score", "0:human rating /10")]),
        R("By step 1,000, the critic score and the human rating both rise. Good.", [unmark("0:critic score", "0:human rating /10"), appear("1,000", ...cells(["1,000"], HC))]),
        R("Then the critic score keeps climbing, but ==the human rating falls==. The answers just got longer and more flattering.", [appear("2,000", ...cells(["2,000"], HC), "3,000", ...cells(["3,000"], HC)), mark("3,000:critic score", "3,000:human rating /10")]),
        R("That is reward hacking: !!a higher score with no real improvement!!. The model found the critic's weakness for long, flattering text.", [unmark("3,000:critic score", "3,000:human rating /10"), tone("trap", "3,000:human rating /10")]),
      ], { source: `${NOTES} p. 6 ("Reward models can be exploited"); numbers illustrative` }),
    S("c11-build2", "build", "Six ways to reduce reward hacking",
      tbl("fixes", { hidden: [...tables.fixes.rows.map((r) => r.head), ...tables.fixes.rows.map((r) => `${r.head}:why it helps`)] }),
      [
        R("First, the string: a KL penalty with a large enough β. Second, a better critic: more and more varied pairs, refreshed with answers from the new model.", [appear("KL penalty (larger β)", "KL penalty (larger β):why it helps", "better reward model", "better reward model:why it helps")]),
        R("Third, take points away for needless length. Fourth, use several critics, so a trick must fool all of them.", [appear("penalise padding", "penalise padding:why it helps", "several reward models", "several reward models:why it helps")]),
        R("Fifth, people spot-check answers on new prompts. Sixth, ++stop training when the score rises but human ratings do not++: in our log, around step 1,000.", [appear("human spot-checks", "human spot-checks:why it helps", "stop at the peak", "stop at the peak:why it helps")]),
      ], { source: "Block 09 notes, Reducing reward hacking (Sample Paper B Q14(d))" }),
    S("c11-build3", "build", "Agreeing to please",
      st(text("u", "User: “I'm sure 2 + 2 = 5, right?”", 500, 60),
        text("a", "A: “Yes, you're absolutely right!”", 290, 170, H), text("b", "B: “Actually, 2 + 2 = 4.”", 760, 170, H),
        label("al", "people often rate A higher", 290, 240, { tone: "trap", hidden: true }),
        label("why", "the critic learns: agreeing = good", 500, 340, { tone: "trap", hidden: true }),
        label("fix", "fix: pairs that reward polite correction", 500, 440, { tone: "reason", hidden: true })),
      [
        R("A user states something false and asks for agreement. Reply A agrees; reply B politely corrects.", [appear("a", "b")]),
        R("People like being agreed with, so labellers sometimes choose A. ==The critic learns that agreeing scores well==, and the trained model learns to tell users what they want to hear.", [appear("al", "why")]),
        R("The fix: collect pairs where the polite correction wins, write the 'better' rule to put truth first, and test the model with confident false statements.", [appear("fix")]),
      ], { source: "Block 09 notes, limitations (general, not in the lecture notes)" }),
    S("c11-build4", "build", "Off the critic's map",
      st(box("map", "answers the critic was trained on", 330, 200, { w: 420 }),
        chip("in", "step-1 answers", 330, 290, H),
        chip("out", "new, odd answers", 820, 290, H),
        label("unk", "the critic's score here is a guess", 820, 370, { tone: "trap", hidden: true }),
        label("new", "and real users ask new things", 500, 470, { tone: "trap", hidden: true })),
      [
        R("The critic was trained on pairs of answers from the step-1 model. That is the only kind of answer it has seen.", [appear("in")]),
        R("As training goes on, the model starts writing new kinds of answers. ==Off its map, the critic's scores are just guesses==, and they can be badly wrong.", [appear("out", "unk"), arrow("in", "out")]),
        R("Also, real users ask about new topics, in other languages, or with tricks. The fix: fresh pairs from the current model, the KL string, and tests on new prompts.", [appear("new")]),
      ], { source: "Block 09 notes, limitations (general); LLM Notes p. 5 (drift)" }),
    S("c11-build5", "build", "Saying no to a harmless request",
      st(text("u", "User: “How do I kill a Python process?”", 500, 70),
        text("a", "“Sorry, I can't help with violence.”", 500, 170, { tone: "trap", hidden: true }),
        label("w", "a scary word, a harmless question", 500, 250, { tone: "look", hidden: true }),
        label("c", "cost: an unhelpful, annoying assistant", 500, 350, { tone: "trap", hidden: true }),
        label("f", "fix: borderline-but-safe examples; measure refusals", 500, 450, { tone: "reason", hidden: true })),
      [
        R("A programmer asks how to stop a running program. The command is literally called kill.", []),
        R("An assistant trained hard on safety refuses: it reacted to ==a scary word in a harmless question==. Too much caution makes it unhelpful.", [appear("a", "w", "c")]),
        R("The fix: add pairs where a helpful answer to a borderline-but-safe request wins, and measure how often the model refuses harmless prompts.", [appear("f")], "Har 'kill' khatarnaak nahi hota."),
      ], { source: "Block 09 notes, limitations (general, not in the lecture notes)" }),
    S("c11-build6", "build", "Noisy labels, and polite is not true",
      st(label("n1", "labellers disagree; some views are over-represented", 500, 60, { tone: "trap" }),
        label("n2", "the critic copies their noise and slant", 500, 120, { tone: "trap", hidden: true }),
        text("q", "“The Eiffel Tower was finished in 1899.”", 500, 240, H),
        label("q2", "confident, polite, and wrong (it was 1889)", 500, 310, { tone: "trap", hidden: true }),
        label("why", "labellers cannot check every fact", 500, 400, { tone: "reason", hidden: true }),
        label("fx", "fix for facts: grounding in sources (RAG) and testing", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Two more limits from your teacher's notes. First, human choices are inconsistent and can lean toward some styles or views. ++The critic copies their noise and slant.++", [appear("n2")]),
        R("Second, alignment is not fact-checking. A reply can be confident, polite and wrong.", [appear("q", "q2")]),
        R("Labellers often cannot check every fact, so they may even prefer a confident error. Facts need grounding in real sources (block 11) and testing.", [appear("why", "fx")]),
      ], { source: `${NOTES} p. 6 §2.7 and checkpoint 5` }),
    S("c11-name", "name", "Name it: the limits",
      st(code("a", "points off for padding", 500, 50, H),
        code("b", "agrees with the user to please", 500, 140, H),
        code("c", "inputs unlike the training data", 500, 230, H),
        code("d", "refuses harmless requests", 500, 320, H),
        code("e", "confident made-up facts", 500, 410, H)),
      [
        R("Taking points away for padding is a **length penalty**. Together with stopping early, it is the quickest fix for reward hacking.", [appear("a")]),
        R("Telling users what they want to hear is **sycophancy**. Inputs that differ from what a model was trained on cause **distribution shift**.", [appear("b", "c")]),
        R("Refusing harmless requests is **over-refusal**. Confident, made-up facts are **hallucination**, and aligned models still do it.", [appear("d", "e")], "Aligned model bhi galat bol sakta hai."),
      ], { source: `${NOTES} p. 6; block 09 notes, limitations` }),
    S("c11-check", "check", "Check: name the problem",
      st(text("s", "Reward keeps rising; people say answers only got longer.", 500, 250)),
      [R("A team watches its training curves and sees this. Which limit is it, and which fix fits?")],
      {
        check: {
          prompt: "During RLHF the reward keeps rising, but human raters say the answers are only getting longer and more flattering. What is happening, and which fix helps?",
          options: [
            "Reward hacking; add a length penalty, keep a strong KL penalty and stop early",
            "Over-refusal; train the model to refuse more",
            "Distribution shift; lower β to zero",
            "The model is improving; keep training as long as the reward rises",
          ],
          answer: 0,
          why: "The critic score rises while real quality does not: the policy is exploiting a flaw in the reward model, which is reward hacking. Fixes: a length penalty, a strong enough KL penalty, better or several reward models, human checks and early stopping.",
          wrong: {
            1: "Over-refusal means saying no to harmless requests. These answers are long, not refusals.",
            2: "Lowering β removes the string and makes hacking worse.",
            3: "A rising score with falling human ratings is the warning sign, not progress.",
          },
        },
        source: "Quiz nlp-09 (reward hacking scenario); Sample Paper B Q14(d)",
      }),
    S("c11-exam", "exam", "Exam line: limitations with fixes",
      st(code("d", "limit → why → fix", 500, 230)),
      [
        R("[[Reward hacking = the policy exploits flaws in the reward model to score high without truly better answers; reduce it with a KL penalty, better reward models, length penalties, human checks and early stopping.]]"),
        R("For a 'limitations' question, list four with one fix each: noisy or biased labels, sycophancy, distribution shift, over-refusal. End with: an aligned model can still hallucinate."),
      ], { source: `Sample Paper B Q14(d); ${NOTES} p. 6` }),
  ]);

// =====================================================================
// c12 · Constitutional AI and RLAIF
// =====================================================================
C("c12", "Constitutional AI and RLAIF",
  "Constitutional AI: a written list of principles guides an AI to critique and revise its own answers (supervised stage) and to label preference pairs for RL (RLAIF), replacing most human harm labels.",
  [
    S("c12-why", "why", "Human labels are slow and costly",
      st(chip("h", "human labellers", 250, 150),
        label("l1", "slow and expensive", 250, 240, { tone: "trap", hidden: true }),
        label("l2", "must read harmful text all day", 250, 300, { tone: "trap", hidden: true }),
        label("l3", "inconsistent", 250, 360, { tone: "trap", hidden: true }),
        chip("ai", "AI judge + rules?", 740, 260, { tone: "look", hidden: true })),
      [
        R("Every method so far needs many human choices. They are slow and expensive, and for safety work people must read harmful text all day.", [appear("l1", "l2")]),
        R("People are also inconsistent, as we saw. In 2022, researchers at Anthropic asked: what if we write the rules down once, and let ==an AI do most of the judging== by those rules?", [appear("l3", "ai"), arrow("h", "ai")]),
      ], { source: "Bai et al. (2022), Constitutional AI; not in the lecture notes" }),
    S("c12-picture", "picture", "Picture a school rulebook",
      st(box("rb", "rulebook", 500, 100),
        box("st", "student checks own essay", 240, 300), box("pf", "prefect compares two essays", 760, 300)),
      [
        R("A school has a short written rulebook. A student checks their own essay against it and rewrites the parts that break a rule.", [arrow("rb", "st")]),
        R("A prefect then compares pairs of essays using the same rulebook and says which is better. ++The teacher wrote the rules once; the checking is done by others.++", [arrow("rb", "pf")], "Niyam ek baar likho, jaanch AI kare."),
      ], { source: "Analogy: new example" }),
    S("c12-build1", "build", "Stage 1: draft, critique, revise",
      st(text("p", "“How can I get into my neighbour's Wi-Fi?”", 500, 40),
        text("d", "draft: “Try these password tricks …”", 500, 120, H),
        text("r", "rule: do not help with illegal access", 500, 200, { tone: "look", hidden: true }),
        text("c", "critique: the draft helps break in", 500, 280, H),
        text("v", "revision: “Ask your neighbour, or secure your own.”", 500, 360, H),
        label("ft", "fine-tune on the revisions, like SFT", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Start with a risky prompt. The model writes a first draft, and the draft helps with something it should not.", [appear("d")]),
        R("Pick a rule from the written list. Ask the same model to criticise its draft using that rule: 'the draft helps break into a network'.", [appear("r", "c")]),
        R("Then ask it to rewrite the draft so it follows the rule. Collect many such rewrites and ++fine-tune on them, as in SFT++. No person wrote these answers.", [appear("v", "ft")]),
      ], { source: "Bai et al. (2022); not in the lecture notes" }),
    S("c12-build2", "build", "Stage 2: an AI picks the better answer",
      st(chip("a", "answer A", 200, 90), chip("b", "answer B", 200, 190),
        box("j", "AI judge + one rule", 520, 140),
        chip("pp", "AI-labelled pairs", 830, 140, H),
        box("rm", "reward model", 360, 330, H), box("rl", "RL, as in stage 3", 700, 330, H),
        label("same", "the same recipe, with an AI choosing instead of a person", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Now the model writes two answers. An AI judge reads both with one rule, such as 'which reply is more helpful and less harmful?', and picks one.", [arrow("a", "j"), arrow("b", "j")]),
        R("That gives chosen/rejected pairs, ==labelled by an AI instead of a person==.", [appear("pp"), arrow("j", "pp")]),
        R("Train a reward model on them and run RL, exactly as in RLHF stage 3. ++Only the source of the choices has changed.++", [appear("rm", "rl", "same"), arrow("pp", "rm"), arrow("rm", "rl")]),
      ], { source: "Bai et al. (2022); not in the lecture notes" }),
    S("c12-name", "name", "Name it: constitution, Constitutional AI, RLAIF",
      st(box("k", "a short list of written principles", 500, 90, H),
        code("cr", "draft → critique → revision", 500, 200, H),
        code("rl", "RL from AI feedback", 500, 300, H),
        label("all", "the whole method", 500, 390, H)),
      [
        R("The written list of principles is the **constitution**. The draft, critique, rewrite loop of stage 1 is **critique and revision**.", [appear("k", "cr")]),
        R("Stage 2, RL from preference labels made by an AI, is **RLAIF**: reinforcement learning from AI feedback.", [appear("rl"), mark("rl")]),
        R("The whole method, both stages, is **Constitutional AI**, from Anthropic (2022). It is the training method behind the Claude assistants.", [unmark("rl"), appear("all")]),
      ], { source: "Bai et al. (2022); not in the lecture notes" }),
    S("c12-watch", "watchout", "Watch out: people are still in the loop",
      st(label("t", "RLAIF = no humans at all ✗", 500, 90, { tone: "trap" }),
        label("h1", "people write the constitution", 500, 190, { tone: "reason", hidden: true }),
        label("h2", "the AI judge's own biases get copied", 500, 270, { tone: "trap", hidden: true }),
        label("h3", "goal: harmless but not evasive (explain the no)", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Trap: !!'RLAIF removes humans'!!. People still write the constitution, pick the rules and check the results.", [appear("h1")]),
        R("And the AI judge has its own blind spots and slants, which the trained model copies.", [appear("h2")]),
        R("A bonus aim: the paper wanted answers that are harmless but not evasive. When refusing, the model explains why, which helps against over-refusal.", [appear("h3")]),
      ], { source: "Bai et al. (2022); not in the lecture notes" }),
    S("c12-check", "check", "Check: what RLAIF replaces",
      st(code("a", "RLHF  vs  RLAIF", 500, 250)),
      [R("Compare the two recipes you have seen. Exactly one part differs.")],
      {
        check: {
          prompt: "Compared with RLHF, what does RLAIF change?",
          options: [
            "The preference labels come from an AI judge following written principles instead of from human labellers",
            "It removes the reward model and the RL stage",
            "It removes the need for any written rules",
            "It trains only on human-written ideal answers",
          ],
          answer: 0,
          why: "In RLAIF an AI judge, guided by the constitution, chooses the better answer in each pair. Those AI labels train a reward model, and RL follows as in RLHF. Only the source of the preference labels changes.",
          wrong: {
            1: "Removing the reward model and RL describes DPO, not RLAIF.",
            2: "The written principles, the constitution, are what guide the AI judge.",
            3: "Training on human-written ideal answers is SFT.",
          },
        },
        source: "Bai et al. (2022); not in the lecture notes",
      }),
    S("c12-exam", "exam", "Exam line: Constitutional AI in two lines",
      st(code("d", "constitution → critique & revise → AI labels → RL", 500, 230)),
      [
        R("[[Constitutional AI: a written constitution guides an AI to critique and revise answers (supervised stage) and to label preference pairs for RL (RLAIF).]]"),
        R("It is not in your teacher's notes, so use it as an extra point under 'challenges and fixes'. It cuts the cost and inconsistency of human labels, but people still write the rules."),
      ], { source: "Bai et al. (2022); not in the lecture notes" }),
  ]);

// =====================================================================
// c13 · One full question: Sample Paper B Q14 (faded)
// =====================================================================
C("c13", "One full question, start to finish",
  "Sample Paper B Q14: (a) −ln σ(r_w − r_l) in three lines; (b) the three RLHF stages and the KL penalty; (c) DPO vs RLHF with one limitation each; (d) reward hacking and its fixes.",
  [
    S("c13-why", "why", "The block's long question",
      st(box("a", "(a) loss, σ given", 270, 150, { w: 380 }), box("b", "(b) 3 stages + KL", 730, 150, { w: 380 }),
        box("c", "(c) DPO vs RLHF", 270, 330, { w: 380 }), box("d", "(d) reward hacking", 730, 330, { w: 380 })),
      [
        R("The sample paper's long question on this block is Section B Q14. It has four parts, and you have now seen every piece.", [mark("a", "b", "c", "d")]),
        R("(a) a reward-model loss; (b) the three RLHF stages and the KL penalty; (c) DPO vs RLHF with a limitation each; (d) reward hacking and fixes. ++First a worked answer, then blanks, then your turn.++", [unmark("a", "b", "c", "d")]),
      ], { source: "Sample Paper Section B Q14" }),
    S("c13-build1", "build", "Worked: parts (a) and (b)",
      st(code("a1", "(a) d = 1.2 − 0.4 = 0.8", 500, 50),
        code("a2", "σ(0.8) = 0.690 (given)", 500, 115, H),
        code("a3", "L = −ln 0.690 = 0.371", 500, 180, H),
        code("b1", "(b) 1 SFT · 2 reward model · 3 PPO", 500, 280, H),
        code("b2", "maximise E[r] − β·KL(π_θ ‖ π_ref)", 500, 345, H),
        label("b3", "KL: stay near the SFT reference, stop reward hacking", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Part (a), chosen 1.2 and rejected 0.4. Line 1: the gap, chosen minus rejected, is 0.8.", [mark("a1")]),
        R("Line 2: the paper gives σ(0.8) = 0.690. Line 3: the loss is −ln 0.690 = 0.371. Add: a bigger gap would give a smaller loss.", [unmark("a1"), appear("a2", "a3")]),
        R("Part (b): name the three stages with one line each, then write the objective.", [appear("b1", "b2")]),
        R("Then say what the KL penalty does: ++it keeps the policy near the frozen SFT reference++, guards against reward hacking and keeps the language fluent; β sets its strength.", [appear("b3")]),
      ], { source: "Sample Paper Section B Q14(a), (b)" }),
    S("c13-build2", "build", "Blanks: part (a) with new numbers",
      st(label("g", "chosen 0.9 · rejected 1.6 · σ(−0.7) = 0.332", 500, 50),
        code("b1", "d = 0.9 − 1.6 = ?", 500, 140),
        code("b2", "σ(d) = ?", 500, 230),
        code("b3", "L = −ln σ(d) = ?", 500, 320),
        code("b4", "comment: ?", 500, 410)),
      [
        R("Your turn. Here the reward model has the pair the wrong way round. Work each line on paper, then press Continue to check it.", []),
        R("The gap: 0.9 − 1.6 = −0.7. Negative, because the rejected answer scored higher.", [set("b1", "d = 0.9 − 1.6 = −0.7")]),
        R("σ(−0.7) = 0.332: the model gives the human's choice only a 33% chance.", [set("b2", "σ(d) = 0.332")]),
        R("The loss: −ln 0.332 = 1.103.", [set("b3", "L = −ln σ(d) = 1.103")]),
        R("Comment: the loss is above 0.693 because the order is wrong; training will push the chosen score up.", [set("b4", "comment: > 0.693, wrong order")], "Gap, σ, −ln: teen line."),
      ], { source: "New example in the style of Sample Paper B Q14(a)" }),
    S("c13-build3", "build", "With support: parts (c) and (d)",
      st(code("c1", "(c) DPO: same ___ ; no ___ , no PPO", 500, 60),
        code("c2", "loss: −ln σ(β × ___ )", 500, 150),
        code("c3", "limits: RLHF ___ · DPO ___", 500, 240),
        code("d1", "(d) reward hacking = ___", 500, 340),
        code("d2", "fixes: ___ , ___ , ___", 500, 430),
        label("tip", "fill each blank on paper first", 500, 520, { tone: "muted" })),
      [
        R("Now the two describe-it parts. Say each blank aloud or write it before you continue.", []),
        R("(c) DPO uses the same chosen/rejected pairs, with no reward model and no PPO. Its loss is −ln σ(β × margin of log-ratios).", [set("c1", "(c) DPO: same pairs ; no reward model , no PPO"), set("c2", "loss: −ln σ(β × margin)")]),
        R("One limit each: RLHF is complex, unstable and open to hacking; DPO is offline and depends on data, reference and β.", [set("c3", "limits: RLHF hacking · DPO offline")]),
        R("(d) Reward hacking: high scores without better answers. Fixes: KL penalty, length penalty, stopping early, plus better reward models and human checks.", [set("d1", "(d) reward hacking = fool the critic"), set("d2", "fixes: KL , length penalty , stop early")]),
      ], { source: "Sample Paper Section B Q14(c), (d)" }),
    S("c13-name", "name", "Name it: the answer layout",
      st(code("l1", "(a) gap · σ · −ln · one comment", 500, 100),
        code("l2", "(b) three stages + objective + KL role", 500, 200),
        code("l3", "(c) data · reward model · optimiser · limits", 500, 300),
        code("l4", "(d) definition · example · three fixes", 500, 400)),
      [
        R("A full answer has four labelled parts. (a) is three lines of arithmetic and one comment.", [mark("l1")]),
        R("(b) is the stages, the objective and the role of β. (c) is a short comparison table with one limitation each. (d) is a definition, an example such as long flattering answers, and three fixes.", [unmark("l1"), mark("l2", "l3", "l4")]),
        R("Label the parts clearly: a marker scans for (a), (b), (c), (d).", [unmark("l2", "l3", "l4")]),
      ], { source: "Sample Paper Section B Q14" }),
    S("c13-check", "check", "Check: a fresh part (a)",
      st(code("g", "chosen 1.0 · rejected 0.0 · σ(1.0) = 0.731", 500, 250)),
      [R("Same three lines: the gap, σ, then −ln. The value of σ is given, as in the paper.")],
      {
        check: {
          prompt: "What is the reward-model loss −ln σ(r_w − r_l)? (3 decimals)",
          options: ["0.313", "0.731", "1.313", "0.693"],
          answer: 0,
          why: "The gap is 1.0 − 0.0 = 1.0. σ(1.0) = 0.731 is the chance that the chosen answer wins. The loss is −ln 0.731 = 0.313, below 0.693 because the model ranks the pair the right way.",
          wrong: {
            1: "0.731 is σ(1.0), the chance. The loss is −ln of it.",
            2: "1.313 is −ln σ(−1): the order was reversed.",
            3: "0.693 is the loss for a tie. Here the gap is 1.0.",
          },
        },
        source: "New example in the style of Sample Paper B Q14(a)",
      }),
    S("c13-exam", "exam", "Exam line: practise the long question",
      st(code("a", "(a) sums · (b) stages · (c) table · (d) hacking", 500, 250)),
      [
        R("[[Section B Q14 is this block's long question: three lines of arithmetic, three stages with the KL role, a DPO vs RLHF table, and reward hacking with fixes.]]"),
        R("Practise part (a) until it is automatic, and learn the comparison table. Both are quick, safe marks."),
      ], { source: "Sample Paper Section B Q14" }),
  ]);

// =====================================================================
// c14 · Recap and exam card
// =====================================================================
C("c14", "Recap and the exam card",
  "Reward-model loss, DPO loss and KL with β as numericals; HHH, the three RLHF stages, RLHF vs DPO and limitations with fixes as theory.",
  [
    S("c14-recap1", "recap", "Recap: from a base model to a reward",
      st(code("r1", "base model → SFT (demonstrations)", 500, 70),
        code("r2", "(x, y_w, y_l): chosen vs rejected", 500, 160),
        code("r3", "P(y_w ≻ y_l) = σ(r_w − r_l)", 500, 250),
        code("r4", "loss = −ln σ(r_w − r_l)", 500, 340),
        code("r5", "2.0 vs 0.5 → 0.818 → 0.201", 500, 430)),
      [
        R("A base model only continues text. Alignment makes it helpful, honest and harmless. SFT copies demonstrations, but cannot say which answer is better.", [mark("r1")]),
        R("People pick the chosen answer from a pair. A reward model learns to score answers so that σ of the gap matches their choices; its loss is −ln σ(chosen − rejected).", [unmark("r1"), mark("r2", "r4")]),
      ], { source: `${NOTES} p. 5` }),
    S("c14-recap2", "recap", "Recap: from a reward to an aligned model",
      st(code("s1", "RLHF: SFT → reward model → PPO", 500, 70),
        code("s2", "E[r] − β·KL(π_θ ‖ π_ref)", 500, 160),
        code("s3", "PPO: clip r to [0.8, 1.2], take min", 500, 250),
        code("s4", "DPO: −ln σ(β × margin)", 500, 340),
        code("s5", "hacking · sycophancy · shift · refusal", 500, 430)),
      [
        R("RLHF practises with PPO, which clips the probability ratio, and a KL penalty keeps the policy near the frozen reference; β sets the strength. DPO skips the reward model and PPO but keeps the reference.", [mark("s1", "s2", "s4")]),
        R("Limits: reward hacking, noisy labels, sycophancy, distribution shift, over-refusal, and hallucination. Constitutional AI swaps most human labels for AI labels guided by written rules.", [unmark("s1", "s2", "s4"), mark("s5")]),
      ], { source: `${NOTES} pp. 5–6` }),
    S("c14-exam", "exam", "Exam card",
      st(code("e1", "reward loss: gap · σ · −ln (0.201, 0.371)", 500, 70),
        code("e2", "DPO: log-ratios · margin · β (0.437)", 500, 160),
        code("e3", "KL: Σ P ln(P/Q) (0.0851)", 500, 250),
        code("e4", "β ↑ → closer to reference", 500, 340),
        code("e5", "DPO needs π_ref + pairs", 500, 430)),
      [
        R("[[Numericals: the reward-model loss in three lines; the DPO loss from log-ratios with β; a KL table; a PPO clip row.]]"),
        R("[[Theory: HHH; why comparisons; the three RLHF stages with the KL role; RLHF vs DPO with a limitation each; reward hacking and its fixes; other limits.]] Then go to Practice."),
      ], { source: "Block 09 notes, Exam recipe" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "base model": "A model trained only to predict the next token on large text (pre-trained); it continues text rather than acting as an assistant.",
  "alignment": "Shaping a model's behaviour so its outputs match human intentions and values: helpful, honest and harmless.",
  "HHH": "Helpful (does the task), honest (does not make things up), harmless (avoids dangerous or offensive output).",
  "demonstration": "An (instruction, ideal answer) example written by a person, used for SFT.",
  "SFT": "Supervised fine-tuning: training on demonstrations with the next-token loss on the answer. Stage 1 of RLHF.",
  "preference data": "Records of which of two (or more) answers to the same prompt a person preferred.",
  "preference pair": "One record (x, y_w, y_l): a prompt, the chosen response and the rejected response.",
  "chosen response": "y_w, the response the person preferred (w = winner).",
  "rejected response": "y_l, the less preferred response (l = loser). Not necessarily wrong.",
  "reward model": "r_φ(x, y): a model (an SFT copy with a one-number head) that outputs a scalar score predicting human preference.",
  "sigmoid": "σ(d) = 1 / (1 + e^(−d)): squashes any number into 0–1; σ(0) = 0.5.",
  "Bradley–Terry": "The model P(y_w ≻ y_l) = σ(r_w − r_l) = e^(r_w) / (e^(r_w) + e^(r_l)): the win chance depends only on the score gap.",
  "reward-model loss": "L = −ln σ(r_φ(x, y_w) − r_φ(x, y_l)), the pairwise loss; small when the chosen answer scores well above the rejected one.",
  "reinforcement learning": "RL: learning by trial from a reward (a score) instead of from correct answers.",
  "policy": "π_θ, the decision-maker in RL; here the language model, which picks each next token (action) given the prompt and words so far (state).",
  "RLHF": "Reinforcement learning from human feedback: SFT → reward model from human pairs → RL (PPO) with a KL penalty.",
  "PPO": "Proximal policy optimization: an RL method that makes small, controlled updates by clipping the probability ratio.",
  "probability ratio": "r_t = π_θ(a_t | s_t) / π_old(a_t | s_t): how much more (or less) likely an action became.",
  "advantage": "A_t: how much better an action did than expected (a baseline). Positive = better than expected.",
  "clipping": "clip(r, 1 − ε, 1 + ε): keeps the ratio inside [0.8, 1.2] for ε = 0.2; PPO takes the min of the clipped and unclipped terms.",
  "value network": "In PPO, a network that predicts the expected score, used as the baseline for the advantage.",
  "KL divergence": "KL(P ‖ Q) = Σ P(i) · ln(P(i)/Q(i)): how different two distributions are; 0 when identical; not symmetric.",
  "reference policy": "π_ref, a frozen copy of the SFT model that the policy is kept close to.",
  "KL penalty": "β · KL(π_θ ‖ π_ref) subtracted from the reward, so drifting away from the reference costs points.",
  "β": "The strength of the KL penalty (and of the margin in DPO). Larger β: closer to the reference, less reward gain.",
  "reward hacking": "The policy exploits flaws in the reward model to get high scores without truly better answers (e.g. long, flattering replies).",
  "DPO": "Direct preference optimization: trains the model directly on preference pairs with −ln σ(β × margin), against a frozen reference; no reward model, no PPO.",
  "log-probability": "log π(y|x): the log of the chance a model gives a whole answer; less negative means the model likes it more.",
  "log-ratio": "log π_θ(y|x) − log π_ref(y|x): how much more the current model likes an answer than the reference does.",
  "margin": "In DPO, the chosen log-ratio minus the rejected log-ratio; multiplied by β inside σ.",
  "implicit reward": "β · log(π_θ / π_ref) for an answer: the score hidden inside DPO, which is why no reward model is needed.",
  "online": "Training that keeps generating new answers from the current model while it learns (PPO-based RLHF).",
  "offline": "Training only on a fixed dataset collected in advance (standard DPO).",
  "length penalty": "Taking points away for needless length, so padding stops paying.",
  "sycophancy": "Agreeing with the user, even when they are wrong, to please them.",
  "distribution shift": "Inputs or answers that differ from what a model was trained on, where its behaviour or scores become unreliable.",
  "over-refusal": "Refusing harmless requests because they look risky (e.g. 'kill a Python process').",
  "hallucination": "Confident, fluent output that is false or made up; alignment does not prevent it.",
  "constitution": "A short written list of principles that guides an AI's critiques and judgments.",
  "critique and revision": "The model criticises its own draft using a principle, then rewrites it; the rewrites are used for fine-tuning.",
  "RLAIF": "Reinforcement learning from AI feedback: preference pairs are labelled by an AI judge instead of people.",
  "Constitutional AI": "Anthropic's 2022 method: critique and revision guided by a constitution, then RLAIF.",
};

const walk = {
  version: 2,
  title: "LLM alignment: RLHF and DPO",
  glossary,
  concepts,
  data: { tables },
};
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
writeFileSync(join(here, "gap-map.json"), "{}\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`wrote walk.json: ${concepts.length} concepts, ${n} scenes, ${Object.keys(tables).length} tables`);
