// Generates walk.json for Computer Vision block 13, L14–L15 · Foundation models and CLIP (walkthrough v2).
// Edit this file, then run:  node lessons/cv-13-foundation-clip/build_walk.mjs
// and check with:            node lessons/cv-13-foundation-clip/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content: sources/cv/worksheet-notes/L14.md (cited L14 Pn),
// L15.md (cited L15 Pn), the worksheet MCQ CSVs and sources/cv/portal/CV_portal_questions.md (Contest 2).
// Contest 2 options are not in the portal export: stems and answers are real, distractors are reconstructed.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers (same as sd-08) ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), slot = E("slot");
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
const mark = (...ids) => ({ do: "mark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const fly = (id, to) => ({ do: "fly", id, to });
const YR = (s) => "Yaad rakho: " + s;
// a column of lines (code by default) centred at x=500
const col = (pre, lines, y0, dy, o = {}) => lines.map((t, i) => (o.type === "text" ? text : code)(`${pre}${i + 1}`, t, o.x ?? 500, y0 + i * dy, { ...(o.w ? { w: o.w } : {}), ...(i >= (o.shown ?? 1) ? H : {}), ...(o.tones?.[i] ? { tone: o.tones[i] } : {}) }));
const ids = (pre, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${pre}${a + i}`);

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, c) => `${row}:${c}`;

T("pillars", ["means", "miss it →"], [
  ["scale", "big model + data", "narrow"],
  ["broad data", "mostly unlabelled", "can't see wide"],
  ["adaptability", "many tasks", "can't reuse"],
], { corner: "property" });
T("families", ["hides / matches", "gives"], [
  ["MAE", "hide 75% of patches", "dense features"],
  ["CLIP", "image ↔ caption", "zero-shot from text"],
  ["DINO", "two views agree", "dense features"],
], { corner: "family" });
T("adapt", ["train", "data", "cost"], [
  ["zero-shot", "nothing", "none", "lowest"],
  ["linear probe", "small head", "little", "low"],
  ["LoRA", "few added", "moderate", "medium"],
  ["full fine-tune", "everything", "most", "highest"],
], { corner: "method" });
T("decide14", ["reach for"], [
  ["many tasks, few labels", "adapt one FM"],
  ["pick a backbone", "ViT"],
  ["no labels to pretrain", "a pretext task"],
  ["dense features", "MAE or DINO"],
  ["zero-shot from text", "CLIP"],
  ["views agree, learns nothing", "negatives / EMA"],
], { corner: "situation" });
// 4 x 4 CLIP batch (new example)
T("nxn", ["T1 dog", "T2 car", "T3 tree", "T4 cup"], [
  ["I1 dog", "–", "–", "–", "–"],
  ["I2 car", "–", "–", "–", "–"],
  ["I3 tree", "–", "–", "–", "–"],
  ["I4 cup", "–", "–", "–", "–"],
], { corner: "cos" });
const NXN = [[0.9, 0.1, 0.2, 0.0], [0.1, 0.8, 0.0, 0.1], [0.2, 0.0, 0.7, 0.1], [0.0, 0.1, 0.1, 0.9]];
T("loss", ["cos", "scaled", "e^x", "p"], [
  ["text1 ✓", "0.9", "–", "–", "–"],
  ["text2", "0.2", "–", "–", "–"],
  ["text3", "0.1", "–", "–", "–"],
], { corner: "÷ 0.5" });
T("zs", ["cos", "÷ τ", "e^x", "p"], [
  ["cat", "0.10", "–", "–", "–"],
  ["dog", "0.25", "–", "–", "–"],
  ["bird", "0.05", "–", "–", "–"],
], { corner: "τ = 0.1" });
T("vs", ["CLIP zero-shot", "fine-tuned"], [
  ["labels", "none", "many per class"],
  ["new class", "type text", "relabel, retrain"],
  ["ceiling", "baseline", "higher"],
  ["count, near-identical", "weak", "trainable"],
  ["localise", "no", "with detector"],
], { corner: "" });
T("decide15", ["reach for"], [
  ["no labels, need it now", "CLIP zero-shot"],
  ["vocabulary keeps changing", "edit the prompts"],
  ["labels, peak accuracy", "fine-tune"],
  ["count or localise", "detector / segmenter"],
  ["species, SKUs, defects", "fine-tune"],
  ["zero-shot weak", "better prompts, ensemble"],
], { corner: "situation" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const C2 = (n) => `Contest 2 Q${n} (stem and answer from the portal; options reconstructed)`;

// ===== c01 · Foundation model =====
C("c01", "From specialists to one foundation model",
  "Contest 2 Q1 (1 mark): a vision foundation model = scale + broad self-supervised data + adaptability to many tasks.",
  [
    S("c01-why", "why", "Every new problem started from zero",
      st(box("m1", "tumour model", 180, 130, { w: 230 }), box("m2", "coral model", 500, 130, { w: 230 }), box("m3", "defect model", 820, 130, { w: 230 }),
        label("l1", "tumour labels", 180, 210), label("l2", "coral masks", 500, 210), label("l3", "defect labels", 820, 210),
        code("cost", "full cost × 3", 500, 360, { tone: "trap", hidden: true }), label("q", "pay once, reuse for anything?", 500, 460, { tone: "look", hidden: true })),
      [
        R("Until now every new problem started from zero. Tumour scans? Collect tumour labels, train a tumour model. Coral photos? Collect coral masks, train a coral model. ==One task, one dataset, one model==."),
        R("Each time you pay the full cost again: thousands of labels and a long training run. Most teams can afford neither.", [appear("cost")]),
        R("So the hook of this lecture: what if you paid the big cost ++once++, and reused that one model for almost anything?", [appear("q")]),
      ], { source: "L14 P1 (hook)" }),
    S("c01-pic", "picture", "Picture it: one well-read graduate",
      st(box("sp", "specialist per chore", 260, 200, { w: 280 }), box("gr", "one broad graduate", 740, 200, { w: 280 }),
        label("c1", "cook, driver, tutor …", 260, 280), label("c2", "short training per chore", 740, 280, { hidden: true }),
        code("found", "a foundation, not the house", 500, 440, { hidden: true })),
      [
        R("Old way: hire a separate specialist for every chore: a cook, a driver, a tutor. Each one is trained from scratch."),
        R("New way: hire one broadly educated graduate, who read widely. For each chore you give a short training, and they are ready.", [appear("c2"), arrow("gr", "c2")]),
        R("The worksheet adds a second picture: a foundation is not a finished house you live in, but ++every room built later rests on it++.", [appear("found")]),
      ], { source: "L14 P1 (analogy)" }),
    S("c01-build", "build", "Train once, adapt to many tasks",
      st(chip("data", "billions of images, few labels", 500, 70), box("big", "one large model", 500, 220, { w: 260 }),
        chip("t1", "classify", 140, 420, H), chip("t2", "segment", 380, 420, H), chip("t3", "retrieve", 620, 420, H), chip("t4", "detect", 860, 420, H),
        label("cheap", "small, cheap step each", 500, 520, { tone: "reason", hidden: true })),
      [
        R("Step 1: train ==one large model, once==, on a huge and varied image collection. Most of those images have no labels at all.", [arrow("data", "big")]),
        R("Step 2: reuse it. The same model is adapted to classify, segment, retrieve and detect.", [appear("t1", "t2", "t3", "t4"), arrow("big", "t1"), arrow("big", "t2"), arrow("big", "t3"), arrow("big", "t4")]),
        R("Each adaptation is a ++small, cheap step++ that needs far fewer labels of your own, because the model already learned how the visual world looks.", [appear("cheap")]),
      ], { source: "L14 P1" }),
    S("c01-build2", "build", "Three pillars: remove one and it falls",
      tb("pillars", { hidden: ["broad data", "broad data:means", "broad data:miss it →", "adaptability", "adaptability:means", "adaptability:miss it →"] }),
      [
        R("Three properties hold this up. ==Scale==: a large model, large data and a lot of compute. Without scale the model stays narrow."),
        R("Broad data: it learns from mostly unlabelled images, where the data supplies its own answers, so it can cover very wide content. Without it, the model cannot see broad data.", [appear("broad data", "broad data:means", "broad data:miss it →")]),
        R("Adaptability: one trained model serves many different jobs. Without it, it cannot be reused. ++Miss any one property and the idea breaks++.", [appear("adaptability", "adaptability:means", "adaptability:miss it →")]),
      ], { source: "L14 P1 (three properties)" }),
    S("c01-name", "name", "Name it: foundation model, self-supervised learning, label efficiency",
      st(code("d", "trained on broad data at scale,", 500, 120), code("d2", "adapted to many different tasks", 500, 200),
        code("k", "learns the world first, the task second", 500, 330, H), label("bm", "Bommasani et al., Stanford, 2021", 500, 450, { tone: "muted" })),
      [
        R("A **foundation model** is trained on broad data at large scale and can be adapted to a wide range of tasks (Bommasani and colleagues, Stanford, 2021)."),
        R("Learning from unlabelled data that supplies its own answers is **self-supervised learning** (SSL); concept 3 shows how. The payoff is **label efficiency**: strong accuracy with far fewer labels of your own.", [appear("k")]),
        R("++A conventional model learns a task; a foundation model learns general structure from the world first, and the task second++.", [], YR("Teen pillar: scale, broad data, adaptability. Ek gaya, sab gaya.")),
      ], { source: "L14 P1 (definition, KEY INSIGHT)" }),
    S("c01-watch", "watchout", "Watch out: big is not enough",
      st(code("w1", "1B parameters, trained on one task ✗", 500, 130, { tone: "trap" }), code("w2", "ImageNet labels, retrain per task ✗", 500, 240, { tone: "trap", hidden: true }),
        code("w3", "scale + broad SSL data + adaptability ✓", 500, 380, { tone: "reason", hidden: true })),
      [
        R("A near miss in options: \"a foundation model is any model with a billion parameters\". !!Size alone is not the definition!!. A giant model trained for one narrow task is still a specialist."),
        R("Another near miss: \"supervised training on ImageNet labels, then fine-tuning from scratch for each task\". That is the old pattern the idea replaces.", [appear("w2")]),
        R("The right answer always names all three properties together.", [appear("w3")]),
      ], { source: "Contest 2 Q1 distractors; L14 worksheet MCQ 8" }),
    S("c01-check", "check", "Check: what defines it",
      st(box("big", "one large model", 500, 200, { w: 260 }), label("q", "which three things?", 500, 300, { tone: "look" })),
      [R("A real Contest 2 question (1 mark). Pick the definition.")],
      { check: {
        prompt: "What defines a vision foundation model?",
        options: ["Supervised training on ImageNet's 1,000 classes, then fine-tuning from scratch for each new task", "Scale, plus broad self-supervised data, plus adaptability to many downstream tasks", "More than one billion parameters and a self-attention backbone", "A model that needs no adaptation for any task"],
        answer: 1,
        why: "The worksheet's three properties are scale (model, data, compute), broad data learned by self-supervision (mostly unlabelled images), and adaptability (one model reused across many tasks). Miss any one and it is not foundational.",
        wrong: { 0: "That is the old one-task, one-model pattern, with a fixed human-labelled class list.", 2: "Size and architecture are not the definition; a huge single-task model is still a specialist.", 3: "Foundation models are adapted to each job; adaptability is one of the three properties." },
      }, source: C2(1) }),
    S("c01-exam", "exam", "Exam: define a foundation model",
      st(text("a1", "Definition: trained once on broad data at scale, adapted to many tasks.", 500, 100, { w: 900 }),
        text("a2", "Three properties: scale; broad self-supervised data; adaptability.", 500, 200, { w: 900, hidden: true }),
        text("a3", "Miss one: narrow / can't see broad data / can't be reused.", 500, 300, { w: 900, hidden: true }),
        text("a4", "Payoff: label efficiency (few labels per task).", 500, 400, { w: 900, tone: "reason", hidden: true })),
      [
        R("Self-check S1 asks: \"Define a vision foundation model and give its three properties.\" [[Write the definition, the three properties, and what breaks when each is missing]]."),
        R("The properties: scale, broad self-supervised data, and adaptability.", [appear("a2")]),
        R("Then the failure for each, and finish with the payoff, label efficiency. The 1-mark MCQ version is Contest 2 Q1.", [appear("a3", "a4")]),
      ], { source: "L14 S1; Contest 2 Q1" }),
  ]);

// ===== c02 · Why the ViT =====
C("c02", "Why the ViT is the foundation backbone",
  "Three reasons: few priors (an asset at scale), scales smoothly, patches are tokens like words. Contest 2 Q19: a ViT from scratch on 3k images fails (weak inductive bias, data-hungry).",
  [
    S("c02-why", "why", "The ViT's weakness becomes its strength",
      st(box("cnn", "CNN", 260, 200, { w: 200 }), box("vit", "ViT", 740, 200, { w: 200 }),
        label("cl", "wins on little data", 260, 280), label("vl", "needs lots of data", 740, 280),
        code("q", "foundation scale = huge data", 500, 430, { tone: "look", hidden: true })),
      [
        R("In L13 you met the ViT (Vision Transformer): it needs a lot of data before it beats a CNN (convolutional neural network). On a small dataset the CNN wins."),
        R("Foundation models live in exactly the opposite world: ==billions of images==. The ViT's weakness on small data is the very reason it became the default backbone at that scale.", [appear("q")]),
      ], { source: "L14 P2 (hook)" }),
    S("c02-build", "build", "Two students: fixed method vs open mind",
      st(box("s1", "fixed study method", 260, 150, { w: 260 }), box("s2", "open-minded student", 740, 150, { w: 260 }),
        label("a1", "nearby pixels relate", 260, 230), label("a2", "same filter everywhere", 260, 280), label("b1", "few assumptions", 740, 230),
        code("small", "little data → CNN wins", 500, 400, H), code("large", "huge data → ViT wins", 500, 500, H)),
      [
        R("A CNN is like a student with a fixed study method. It assumes nearby pixels belong together and the same filter works everywhere. These shortcuts help a lot when data is scarce."),
        R("A ViT is an open-minded student with few assumptions. It must learn the structure from data. With little data, the CNN's shortcuts win.", [appear("small")]),
        R("With very large data the ViT wins: it ++learns assumptions better suited to the data than any we impose by hand++. That is the L13 crossover curve.", [appear("large"), tone("reason", "s2")]),
      ], { source: "L14 P2" }),
    S("c02-build2", "build", "Two more reasons: smooth scaling, patches as tokens",
      st(code("r1", "bigger model + data → keeps improving", 500, 110), code("r2", "CNN: plateaus earlier", 500, 200, { tone: "muted" }),
        chip("p1", "patch", 200, 350, H), chip("p2", "patch", 340, 350, H), chip("w1", "word", 660, 350, H), chip("w2", "word", 800, 350, H),
        code("same", "same token form → one architecture", 500, 470, H)),
      [
        R("Reason two: ==it scales smoothly==. As model and data grow, ViTs keep getting better, while CNNs tend to level off earlier."),
        R("Reason three: an image becomes a sequence of patch tokens, the same form a language model uses for words.", [appear("p1", "p2", "w1", "w2")]),
        R("So ++one architecture can serve vision, language, and models that mix both++, which is exactly what this block's image–text model and later the multimodal models need.", [appear("same")]),
      ], { source: "L14 P2" }),
    S("c02-name", "name", "Name it: inductive bias",
      st(code("d", "inductive bias = assumptions before data", 500, 130), code("c", "CNN: many · ViT: few", 500, 250, H),
        code("k", "liability on small data, asset at scale", 500, 370, { tone: "reason", hidden: true })),
      [
        R("The assumptions a model holds before it sees any data are its **inductive bias**. A CNN has a lot; a ViT has very little."),
        R("Weak inductive bias is a liability on small data and an asset at foundation scale. Add smooth scaling and patches-as-tokens, and you have the three reasons.", [appear("c", "k")], YR("ViT ke assumptions kam: chhote data pe haarta, bade data pe jeetta.")),
      ], { source: "L14 P2 (KEY INSIGHT)" }),
    S("c02-watch", "watchout", "Watch out: \"CNNs are more efficient, so use them\"",
      st(code("w", "CNNs are efficient → use them here ✗", 500, 150, { tone: "trap" }), code("r", "efficiency only wins in the small-data regime", 500, 270, { tone: "reason", hidden: true }),
        code("r2", "foundation scale = huge data → ViT", 500, 390, { hidden: true })),
      [
        R("Reflect R2 has a colleague saying: \"CNNs are more efficient, so foundation models should use them.\" !!That is the wrong instinct!!."),
        R("A CNN's efficiency comes from its built-in assumptions, which win only when data is small. A foundation model trains on billions of images and must serve many tasks, so the ViT fits.", [appear("r", "r2")]),
      ], { source: "L14 R2" }),
    S("c02-check", "check", "Check: a ViT from scratch on 3k images",
      st(box("vit", "ViT-L, from scratch", 500, 200, { w: 300 }), label("d", "3,000 labelled images", 500, 290)),
      [R("A real Contest 2 question (3 marks), from the L13 side of this idea.")],
      { check: {
        prompt: "A team trains ViT-L from scratch on only 3,000 images and it performs badly, worse than a small CNN. Why?",
        options: ["The ViT has weak inductive bias (no built-in locality prior), so it is data-hungry", "The ViT's patches are too small to see objects", "The ViT cannot process colour images", "The learning rate was too low; ViTs never need more data than CNNs"],
        answer: 0,
        why: "A ViT assumes almost nothing about images, so it must learn locality and structure from data. On 3,000 images the CNN's built-in assumptions win. The same property becomes an asset at foundation scale.",
        wrong: { 1: "Patch size does not cause the failure; the problem is too little data for a model with few priors.", 2: "ViTs handle colour images normally; each patch includes all three channels.", 3: "The worksheet's crossover curve says ViTs need much more data than CNNs to win." },
      }, source: C2(19) }),
    S("c02-exam", "exam", "Exam: why the ViT",
      st(text("a1", "1. Few priors: liability on small data, asset at scale.", 500, 130, { w: 900 }),
        text("a2", "2. Scales smoothly: keeps improving; CNNs plateau.", 500, 240, { w: 900, hidden: true }),
        text("a3", "3. Patches are tokens: one architecture for vision and language.", 500, 350, { w: 900, hidden: true })),
      [
        R("Self-check S2: \"Why is the ViT the default foundation backbone? Name three reasons.\" [[Write the three reasons as three numbered lines]]."),
        R("Few priors that become an asset at scale; smooth scaling while CNNs plateau; and patches-as-tokens, the shared currency with language. Contest 2 Q19 tests the flip side: on 3,000 images a ViT fails.", [appear("a2", "a3")]),
      ], { source: "L14 S2" }),
  ]);

// ===== c03 · Labelling bottleneck → SSL =====
C("c03", "The labelling bottleneck and self-supervision",
  "5 × 10⁹ images × 10 s ÷ 31,536,000 s ≈ 1,585 ≈ 1,600 years: hand labels are impossible, so a pretext task makes the targets from the data.",
  [
    S("c03-why", "why", "Who labels a billion images?",
      st(chip("img", "5,000,000,000 images", 500, 120), chip("sec", "10 s each", 500, 220),
        label("q", "how long for one person?", 500, 320, { tone: "look" })),
      [
        R("A foundation model is only as broad as its data: millions to billions of images. Good data also needs ==diversity== across many domains, plus care with quality, removing duplicates, and bias. Duplicates waste compute; web data carries its sources' biases."),
        R("Now suppose a person labels each image in ten seconds. How long for five billion? Let us compute it.", [mark("img", "sec")]),
      ], { source: "L14 P3" }),
    S("c03-build", "build", "Labelling time, by hand",
      st(col("b", ["5 × 10⁹ × 10 s = 5 × 10¹⁰ s", "1 year = 365 × 24 × 3600", "= 31,536,000 s", "5 × 10¹⁰ ÷ 3.1536 × 10⁷ ≈ 1,585", "≈ 1,600 years"], 80, 100, { tones: [0, 0, 0, 0, "trap"] })),
      [
        R("Multiply first: five billion images times ten seconds is ==5 × 10¹⁰ seconds==."),
        R("Seconds in a year: 365 days × 24 hours × 3600 seconds = 31,536,000.", [appear("b2", "b3")]),
        R("Divide: 5 × 10¹⁰ ÷ 31,536,000 ≈ 1,585 years, roughly 1,600. One person labelling non-stop would need sixteen centuries. ++Labels cannot be the source of supervision++.", [appear("b4", "b5")]),
      ], { source: "L14 P3 (worked)" }),
    S("c03-build2", "build", "Hide part, predict it: the data makes its own answers",
      st(chip("s1", "the", 200, 140), chip("s2", "cat", 340, 140), chip("s3", "▒▒▒", 480, 140, { tone: "look" }), chip("s4", "on", 620, 140), chip("s5", "the mat", 790, 140),
        label("ans", "answer: sat (from the data)", 480, 220, { hidden: true }),
        chip("p1", "patch", 260, 380), chip("p2", "▒▒▒", 420, 380, { tone: "look" }), chip("p3", "patch", 580, 380), chip("p4", "▒▒▒", 740, 380, { tone: "look" }),
        label("ans2", "answer: the real patches", 500, 460, { hidden: true })),
      [
        R("So the model must learn from raw images. The trick: ==hide part of the input and train the model to recover it==. Remove a word from a sentence; to restore it, the model must learn grammar and meaning."),
        R("The hidden word is the answer, and it came free from the data. No human wrote it.", [appear("ans")]),
        R("Do the same with images: hide patches and ask for them back. To succeed, the model must understand objects, texture and context. ++The hidden part is the target++.", [appear("ans2")]),
      ], { source: "L14 P3" }),
    S("c03-name", "name", "Name it: pretext task, downstream task, labelling bottleneck",
      st(code("p", "pretext task: made-up, answers from data", 500, 130), code("d", "downstream task: the real job", 500, 250, H),
        code("b", "labelling bottleneck → self-supervision", 500, 370, H)),
      [
        R("The made-up training task (hide part, predict it) is the **pretext task**. Its answers come from the data, so it needs no labels."),
        R("The task you actually care about later, such as classifying tumours, is the **downstream task**.", [appear("d")]),
        R("The fact that billions of images can never be hand-labelled is the **labelling bottleneck**. It forces self-supervised learning. So \"mostly unlabelled\" is a feature of foundation data, not a flaw: it is what makes that scale obtainable.", [appear("b")], YR("1,600 saal labelling? Namumkin. Isliye data khud apna answer deta hai: pretext task.")),
      ], { source: "L14 P3 (KEY INSIGHT); L14 R3" }),
    S("c03-check", "check", "Check: the bottleneck MCQ",
      st(code("q", "5 × 10⁹ images × 10 s", 500, 200)),
      [R("A worksheet MCQ. Do the arithmetic, then read the strategy in each option.")],
      { check: {
        prompt: "A foundation model trains on 5 billion images. Labelling each image takes 10 seconds. Roughly how many years would hand-labelling take, and what does this force the training strategy to be?",
        options: ["About 500 years; semi-supervised learning with a small labelled seed set", "About 160 years; crowdsource the labels to cut wall-clock time", "About 1,600 years; impossible, so supervision must come from the data through self-supervised learning with a pretext task", "About 1,600 years; active learning so humans label only the hard images"],
        answer: 2,
        why: "5 × 10¹⁰ s divided by 31,536,000 s per year is about 1,585, roughly 1,600 years. No team can label that, so the targets must come from the data itself: a pretext task hides part of the input and the model recovers it.",
        wrong: { 0: "Wrong order of magnitude (500, not 1,600), and semi-supervised learning still needs human labels.", 1: "Off by ten (160), and crowdsourcing still does not scale to billions.", 3: "The years are right, but active learning still needs human annotators for every hard image." },
      }, source: "L14 worksheet MCQ 1" }),
    S("c03-exam", "exam", "Exam: the bottleneck answer",
      st(text("a1", "5 × 10⁹ × 10 = 5 × 10¹⁰ s; year = 31,536,000 s", 500, 130, { w: 900 }),
        text("a2", "≈ 1,585 ≈ 1,600 years → infeasible", 500, 230, { w: 900, hidden: true }),
        text("a3", "Forces SSL: a pretext task makes the targets", 500, 330, { w: 900, hidden: true }),
        text("a4", "P1: 2 × 10⁹ × 8 s = 1.6 × 10¹⁰ s ÷ 3.15 × 10⁷ ≈ 508 years", 500, 450, { w: 900, tone: "muted", hidden: true })),
      [
        R("Self-check S3 asks exactly this. [[Show the multiplication, the seconds in a year, the division, and the conclusion]]: infeasible, so self-supervised learning."),
        R("The worksheet's practice version uses 2 billion images at 8 seconds and 1 year = 3.15 × 10⁷ seconds: about 508 years. Same conclusion.", [appear("a2", "a3", "a4")]),
      ], { source: "L14 S3, P1" }),
  ]);

// ===== c04 · Three pretext families =====
C("c04", "Three pretext-task families: MAE, CLIP, DINO",
  "Contest 2 Q3 (1 mark): zero-shot recognition from text → contrastive image–text (CLIP). MAE and DINO give dense features.",
  [
    S("c04-why", "why", "What you hide decides what it learns",
      st(code("g", "\"learn from raw images\"", 500, 150), label("q", "a goal, not a recipe", 500, 230, { tone: "look" }),
        code("h", "what you hide and predict → what it is good at", 500, 380, H)),
      [
        R("\"Learn from raw images\" is a goal, not a recipe. There are many ways to hide something and predict it."),
        R("The surprise of this part: ==what you hide and predict decides what the model becomes good at==. Same images, different pretext task, different skill. Three families dominate.", [appear("h")]),
      ], { source: "L14 P4 (hook)" }),
    S("c04-build", "build", "Family 1: hide most patches, rebuild them",
      st(...Array.from({ length: 8 }, (_, i) => chip(`m${i}`, [1, 5].includes(i) ? "◼" : "▒", 150 + i * 100, 120, { tone: [1, 5].includes(i) ? "ink" : "look" })),
        label("vis", "2 of 8 visible (75% hidden)", 500, 200), code("out", "predict the hidden patches", 500, 330, H),
        label("gives", "→ strong per-pixel features", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Family one: cut the image into patches and hide about ==three quarters== of them. Here 6 of 8 are hidden."),
        R("The model sees only the visible patches and must predict the missing ones.", [appear("out")]),
        R("To rebuild a hidden patch, it must understand objects, texture and context. This gives ++strong features for every pixel++, which is great for segmentation and for fine-tuning.", [appear("gives")]),
      ], { source: "L14 P4 (family 1)" }),
    S("c04-build2", "build", "Family 2: match each image with its caption",
      st(chip("i1", "🖼 dog photo", 220, 130), chip("i2", "🖼 car photo", 220, 260),
        chip("c1", "\"a dog on grass\"", 740, 130), chip("c2", "\"a red car\"", 740, 260),
        label("gives", "→ recognise from text, no training", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Family two: take images that come with captions from the web. Pull each image ==towards its own caption==.", [arrow("i1", "c1"), arrow("i2", "c2")]),
        R("Push it away from the other captions in the batch. Then a picture and its words land near each other.", [arrow("i1", "c2", "apart")]),
        R("Payoff: you can later recognise a class just by writing its name as text, ++with no task training at all++.", [appear("gives")]),
      ], { source: "L14 P4 (family 2)" }),
    S("c04-build3", "build", "Family 3: two views must agree",
      st(chip("img", "one photo", 500, 90), chip("v1", "crop + flip", 280, 230), chip("v2", "colour shift", 720, 230),
        box("st", "student", 280, 380, { w: 160 }), box("te", "teacher", 720, 380, { w: 160 }),
        label("agree", "outputs must agree", 500, 380), label("gives", "→ strong per-pixel features", 500, 500, { tone: "reason", hidden: true })),
      [
        R("Family three: make two altered views of one photo, say a crop with a flip, and a colour shift.", [arrow("img", "v1"), arrow("img", "v2")]),
        R("One network, the student, sees one view. A second copy, the teacher, sees the other. Training makes ==their outputs agree==.", [arrow("v1", "st"), arrow("v2", "te")]),
        R("This also gives ++strong per-pixel features++, good for segmentation and image retrieval.", [appear("gives")]),
      ], { source: "L14 P4 (family 3)" }),
    S("c04-name", "name", "Name it: MAE, CLIP, DINO and their capabilities",
      tb("families", { hidden: ["CLIP", "CLIP:hides / matches", "CLIP:gives", "DINO", "DINO:hides / matches", "DINO:gives"] }),
      [
        R("Family one is **masked image modelling**, best known as MAE (Masked Autoencoder). It gives **dense features**: useful features at every pixel."),
        R("Family two is **contrastive learning** between images and text, best known as CLIP (Contrastive Language–Image Pre-training). Recognising classes it never trained on, from their names, is **zero-shot** recognition.", [appear("CLIP", "CLIP:hides / matches", "CLIP:gives")]),
        R("Family three is **self-distillation**, best known as DINO (self-distillation with no labels): a student network learns to match a teacher network. Pick the family by the capability you want.", [appear("DINO", "DINO:hides / matches", "DINO:gives")], YR("MAE/DINO = dense features (segmentation). CLIP = text se zero-shot.")),
      ], { source: "L14 P4 (KEY INSIGHT, capability corollary)" }),
    S("c04-watch", "watchout", "Watch out: swapping MAE and CLIP",
      st(code("w1", "MAE → zero-shot from text ✗", 500, 120, { tone: "trap" }), code("w2", "CLIP → dense patch features ✗", 500, 220, { tone: "trap" }),
        code("r1", "MAE, DINO → dense · CLIP → zero-shot ✓", 500, 360, { tone: "reason", hidden: true }), code("r2", "all three same features ✗", 500, 470, { tone: "trap", hidden: true })),
      [
        R("Worksheet MCQ 2 builds its wrong options by !!swapping the capabilities!!. MAE never sees text, so it cannot do zero-shot from words."),
        R("The right pairing: masking and self-distillation give dense features; image–text contrast gives zero-shot. And \"all three give the same features, only the cost differs\" is false: the pretext task changes the capability.", [appear("r1", "r2")]),
      ], { source: "L14 worksheet MCQ 2" }),
    S("c04-check", "check", "Check: which family for zero-shot",
      st(chip("t", "\"a photo of a capybara\"", 500, 180), label("q", "recognise with no task training", 500, 270, { tone: "look" })),
      [R("A real Contest 2 question (1 mark).")],
      { check: {
        prompt: "Which pretext task should a foundation model be pretrained with if you want zero-shot recognition from text?",
        options: ["Masked image modelling (MAE)", "Self-distillation (DINO)", "Contrastive image–text (CLIP)", "Supervised classification on a fixed label set"],
        answer: 2,
        why: "Contrastive image–text training puts images and their captions close together, so a class name written as text can be matched to an image with no task training. MAE and DINO give strong dense features but have no link to language.",
        wrong: { 0: "MAE reconstructs hidden patches: dense features, but it never sees text.", 1: "DINO makes two views agree: dense features, no language.", 3: "A fixed label set is exactly what zero-shot escapes, and it needs human labels." },
      }, source: C2(3) }),
    S("c04-exam", "exam", "Exam: the three families",
      st(text("a1", "MAE: hide ~75% of patches, rebuild → dense features.", 500, 130, { w: 900 }),
        text("a2", "CLIP: image–caption contrast → zero-shot, grounding.", 500, 240, { w: 900, hidden: true }),
        text("a3", "DINO: two views agree (student matches teacher) → dense features.", 500, 350, { w: 900, hidden: true })),
      [
        R("Self-check S4: \"Name the three pretext families and the capability each tends to produce.\" [[One line each: name, what it hides or matches, what it gives]]."),
        R("Then add the rule: same data, different pretext task, different capability. Choose by the downstream need.", [appear("a2", "a3")]),
      ], { source: "L14 S4" }),
  ]);

// ===== c05 · Masking 75% =====
C("c05", "Masked patches by hand, and why the task must be hard",
  "224/16 → 196 patches; 75% → 147 hidden, 49 visible. Contest 2 Q23: with few patches hidden the model just interpolates neighbours.",
  [
    S("c05-why", "why", "How many patches does MAE really see?",
      st(code("img", "224 × 224 image, 16 × 16 patches", 500, 150), code("m", "hide 75%", 500, 260), label("q", "hidden? visible?", 500, 350, { tone: "look" })),
      [
        R("MAE cuts the image into patches, as the ViT does in L13, and hides 75% of them. Exam questions ask for the exact numbers: ==how many patches are hidden, and how many are left== for the encoder to see?"),
        R("It is the ViT token count from L13 plus one multiplication. And there is a deeper question: why hide so much?"),
      ], { source: "L14 P4 (masked-patch count)" }),
    S("c05-build", "build", "Count the patches",
      st(col("k", ["224 ÷ 16 = 14 per side", "14 × 14 = 196 patches", "hidden = 0.75 × 196 = 147", "visible = 196 − 147 = 49"], 110, 110, { tones: [0, 0, "trap", "reason"] })),
      [
        R("Patches per side: 224 ÷ 16 = 14. The whole grid: ==14 × 14 = 196 patches==.", [appear("k2")]),
        R("Hide 75%: 0.75 × 196 = 147 patches are hidden.", [appear("k3")]),
        R("Visible: 196 − 147 = 49. The model sees only 49 patches and must predict the other 147. No CLS token here: we count image patches only.", [appear("k4")]),
      ], { source: "L14 P4, S5" }),
    S("c05-build2", "build", "10% hidden vs 75% hidden",
      st(...Array.from({ length: 10 }, (_, i) => chip(`a${i}`, i === 4 ? "▒" : "◼", 100 + i * 88, 140, { tone: i === 4 ? "look" : "ink" })),
        label("ea", "1 gap: copy the neighbours", 500, 220, { tone: "trap" }),
        ...Array.from({ length: 8 }, (_, i) => chip(`b${i}`, [1, 5].includes(i) ? "◼" : "▒", 150 + i * 100, 360, { tone: [1, 5].includes(i) ? "ink" : "look", hidden: true })),
        label("eb", "big gaps: must understand", 500, 440, { tone: "reason", hidden: true })),
      [
        R("Hide only 10%. Each missing patch sits among visible neighbours, so the model can ==fill it by copying nearby texture==. It solves the task without understanding anything."),
        R("Hide 75%. Now there are large empty regions with no neighbours to copy. To fill them, the model must work out what objects are in the scene and how they continue.", [appear(...ids("b", 0, 7), "eb")]),
        R("So the harder task ++forces understanding++, and that is what makes the features rich and useful later.", [tone("reason", "eb")]),
      ], { source: "L14 R4" }),
    S("c05-name", "name", "Name it: three criteria of a good pretext task",
      st(code("c1", "1. solvable from data alone", 500, 140), code("c2", "2. hard enough to need understanding", 500, 250), code("c3", "3. transfers to many tasks", 500, 360)),
      [
        R("The worksheet lists three criteria. A good pretext task is solvable from the data alone, with no human labels. It is ==hard enough to require understanding==, with no cheap shortcut. And its features transfer well to many later tasks."),
        R("75% masking passes criterion two; 10% fails it, because interpolation is a shortcut. All three words are terms you already know, so here the new idea is the checklist itself.", [], YR("10% chhupao toh model padosi copy karta hai; 75% chhupao toh samajhna padta hai.")),
      ], { source: "L14 P4 (three criteria)" }),
    S("c05-watch", "watchout", "Watch out: 75% is not \"to save compute\"",
      st(code("w1", "it cuts encoder input by 75% ✗ (side benefit)", 500, 140, { tone: "trap" }), code("w2", "it is just the paper's default ✗", 500, 250, { tone: "trap", hidden: true }),
        code("r", "it removes the interpolation shortcut ✓", 500, 390, { tone: "reason", hidden: true })),
      [
        R("A tempting option: \"75% is better because the encoder processes 75% fewer patches\". That is a real side benefit, !!but it is not why the features are better!!."),
        R("Another: \"it just matches the paper's default\". A non-answer. The reason is the difficulty criterion: with few patches hidden the model can interpolate from neighbours.", [appear("w2", "r")]),
      ], { source: "L14 worksheet MCQ 4; Contest 2 Q23" }),
    S("c05-check", "check", "Check: count the visible patches",
      st(code("q", "224 × 224 · patch 16 · mask 75%", 500, 200)),
      [R("Type the number of patches the encoder actually sees.")],
      { check: {
        prompt: "An MAE model uses 224 × 224 images, 16 × 16 patches, and masks 75% of the patches. How many patches are visible to the encoder?",
        answer: "49",
        why: "224 ÷ 16 = 14 per side, so 14 × 14 = 196 patches. Hidden = 0.75 × 196 = 147. Visible = 196 − 147 = 49. The model sees 49 patches and predicts the other 147.",
        wrong: { "147": "That is the hidden count. The question asks for the visible patches: 196 − 147.", "196": "That is all the patches; only a quarter of them stay visible." },
      }, source: "L14 worksheet P2(a)" }),
    S("c05-exam", "exam", "Exam: why mask 75%",
      st(text("a1", "196 patches → 147 hidden, 49 visible.", 500, 140, { w: 900 }),
        text("a2", "10% hidden: fill by copying neighbours (shortcut).", 500, 250, { w: 900, hidden: true }),
        text("a3", "75% hidden: must infer objects and context → rich features.", 500, 360, { w: 900, hidden: true })),
      [
        R("Contest 2 Q23 (3 marks) asked \"why mask 75% in MAE?\". [[Answer: with few patches hidden, the model can just interpolate neighbours without understanding]]."),
        R("For a written answer (Reflect R4), add the counts, the shortcut, and the criterion it fails: hard enough to require understanding.", [appear("a2", "a3")]),
      ], { source: "Contest 2 Q23; L14 R4" }),
  ]);

// ===== c06 · Collapse =====
C("c06", "Representation collapse and how to stop it",
  "Contest 2 Q10 (2 marks): the trivial SSL solution is collapse, every image mapped to one vector. Fix: negatives (contrastive) or teacher–student with stop-gradient and EMA.",
  [
    S("c06-why", "why", "Perfect score, nothing learned",
      st(code("obj", "goal: two views of one image → similar", 500, 120), code("loss", "loss ≈ 0 after a few steps", 500, 240, { hidden: true }),
        code("probe", "later tasks: random-guess accuracy", 500, 360, { tone: "trap", hidden: true })),
      [
        R("Train a model so that two altered views of the same image give similar vectors. That sounds sensible."),
        R("The loss drops to almost zero within a few steps. ==Perfect==.", [appear("loss")]),
        R("Then you test its features on a real task, and they are as good as random guessing. How did it win the objective and learn nothing?", [appear("probe")]),
      ], { source: "L14 P5 (hook); L14 worksheet MCQ 3" }),
    S("c06-pic", "picture", "Picture it: the lazy exam checker",
      st(box("t", "checker", 500, 130, { w: 200 }), label("r", "\"do both answers match?\"", 500, 210),
        chip("a", "answer: (blank)", 300, 340), chip("b", "answer: (blank)", 700, 340), label("w", "full marks ✗", 500, 440, { tone: "trap", hidden: true })),
      [
        R("A teacher checks only one thing: do the two copies of each student's answer match? A lazy student writes nothing on both copies."),
        R("Blank equals blank, so the student gets ==full marks== without knowing anything. The fix is obvious: also demand that your answer differs from other students' answers to other questions.", [appear("w")]),
      ], { source: "new example" }),
    S("c06-build", "build", "Every image falls to one point",
      st(chip("i1", "cat", 150, 120), chip("i2", "car", 150, 260), chip("i3", "tree", 150, 400),
        code("e1", "[0.9, 0.1]", 680, 120), code("e2", "[0.1, 0.8]", 680, 260), code("e3", "[0.4, 0.5]", 680, 400),
        label("x", "all pairs \"similar\" → loss 0", 500, 520, { tone: "trap", hidden: true })),
      [
        R("Here three images get three different vectors. Useful: a later task can tell them apart.", [arrow("i1", "e1"), arrow("i2", "e2"), arrow("i3", "e3")]),
        R("But the objective only says \"two views of one image must match\". The cheapest way to satisfy it: ==output the same vector for every image==.", [set("e1", "[0.5, 0.5]"), set("e2", "[0.5, 0.5]"), set("e3", "[0.5, 0.5]"), tone("trap", "e1", "e2", "e3")]),
        R("Now every pair is perfectly similar and the loss is zero. But cat, car and tree are identical to the model. ++It won the objective and learned nothing++.", [appear("x")]),
      ], { source: "L14 P5" }),
    S("c06-build2", "build", "Two fixes",
      st(chip("a", "cat view 1", 200, 110), chip("b", "cat view 2", 200, 230), chip("n", "car", 200, 380),
        label("pull", "pull together", 560, 170, { tone: "reason" }), label("push", "push apart", 560, 380, { tone: "trap", hidden: true }),
        box("te", "teacher (slow copy)", 760, 500, { w: 260, hidden: true }), box("st", "student", 340, 500, { w: 180, hidden: true })),
      [
        R("Fix one: besides pulling two views of the cat together, ==push the cat away from other images== such as the car. Now one shared vector for everything breaks the objective.", [arrow("a", "b"), appear("push"), arrow("a", "n", "apart")]),
        R("Fix two, used without any push: a student network chases a teacher network. The teacher is a slowly updated average of the student, and no gradient flows into it, so its targets cannot slide to one point.", [appear("te", "st"), arrow("st", "te", "chase")]),
      ], { source: "L14 P5 (prevention)" }),
    S("c06-name", "name", "Name it: collapse, negatives, teacher–student, stop-gradient",
      st(code("c", "collapse: all images → one vector", 500, 90), code("n", "fix 1: negative pairs (CLIP, SimCLR)", 500, 190, H),
        code("t", "fix 2: teacher–student + stop-grad + EMA", 500, 290, H)),
      [
        R("Mapping every image to one vector to win the objective is **representation collapse**. Fix one adds **negative pairs**, as in CLIP and SimCLR (Simple framework for Contrastive Learning of visual Representations).", [appear("n")]),
        R("Fix two, in DINO and BYOL (Bootstrap Your Own Latent), is a **teacher–student** pair: the teacher sits behind a **stop-gradient** and is an EMA (exponential moving average) of the student.", [appear("t")], YR("Sirf 'same bolo' kahoge toh model sabko ek hi vector dega: collapse. Negatives ya EMA teacher se bachao.")),
      ], { source: "L14 P5 (KEY INSIGHT)" }),
    S("c06-name2", "name", "Name it: augmentations as the signal, invariance",
      st(chip("o", "one photo", 500, 90), chip("v1", "crop", 200, 230), chip("v2", "flip", 500, 230), chip("v3", "colour shift", 800, 230),
        code("v", "same thing → features ignore these changes", 500, 400, H)),
      [
        R("With no labels at all, where does the training signal come from? From ==augmentations==: crops, flips and colour shifts of one photo are all treated as the same thing.", [arrow("o", "v1"), arrow("o", "v2"), arrow("o", "v3")]),
        R("To succeed, the features must stop caring about those changes. That property is **invariance**, and it is what makes the features robust later.", [appear("v")]),
      ], { source: "L14 P5 (augmentations as supervision)" }),
    S("c06-watch", "watchout", "Watch out: collapse is not overfitting",
      st(code("w1", "overfitting ✗", 500, 110, { tone: "trap" }), code("w2", "distribution shift ✗", 500, 200, { tone: "trap" }), code("w3", "vanishing gradients ✗", 500, 290, { tone: "trap" }),
        code("r", "one constant vector for all ✓", 500, 410, { tone: "reason", hidden: true }), code("sw", "negatives ↔ EMA swapped ✗", 500, 510, { tone: "trap", hidden: true })),
      [
        R("Options borrow names from earlier lectures. Overfitting memorises training data; distribution shift is a train–test mismatch; vanishing gradients is a deep-network training problem. !!None of them gives near-zero loss with useless features!!.", [appear("r")]),
        R("Second trap: swapping the fixes. Negatives belong to contrastive methods; the EMA teacher with stop-gradient belongs to self-distillation.", [appear("sw")]),
      ], { source: "L14 worksheet MCQ 3, MCQ 5" }),
    S("c06-check", "check", "Check: the trivial solution",
      st(code("obj", "make two views similar → loss ≈ 0", 500, 200), label("q", "features useless", 500, 290, { tone: "trap" })),
      [R("A real Contest 2 question (2 marks).")],
      { check: {
        prompt: "In self-supervised learning, a model trained only to make two views of the same image similar reaches near-zero loss but learns nothing useful. What is this trivial solution, and how do contrastive methods prevent it?",
        options: ["Overfitting; prevented by dropout", "Collapse: every image maps to one vector; negatives push different images apart", "Vanishing gradients; prevented by skip connections", "Distribution shift; prevented by more augmentation"],
        answer: 1,
        why: "Mapping every image to the same constant vector makes every pair similar, so an agreement-only loss is satisfied trivially. Contrastive methods add negatives: each embedding must also differ from other images, so all-same no longer wins.",
        wrong: { 0: "Overfitting is memorising training data; collapse is a constant output, useless even on training data.", 2: "Vanishing gradients slow learning in deep plain networks; they do not create a constant-output solution.", 3: "Distribution shift is a train–test mismatch, not a degenerate solution of the objective." },
      }, source: C2(10) }),
    S("c06-exam", "exam", "Exam: collapse and its two fixes",
      st(text("a1", "Collapse: agreement-only loss won by one vector for all.", 500, 120, { w: 900 }),
        text("a2", "Contrastive (CLIP, SimCLR): negative pairs.", 500, 220, { w: 900, hidden: true }),
        text("a3", "Self-distillation (DINO, BYOL): teacher–student, stop-grad, EMA.", 500, 320, { w: 900, hidden: true }),
        text("a4", "Augmentations = the signal; features become invariant.", 500, 420, { w: 900, hidden: true })),
      [
        R("Self-check S6: \"What is representation collapse, and how do contrastive and self-distillation methods each prevent it?\" [[Define collapse, then one line per fix with the method names]]."),
        R("Add, from P3: with no labels the training signal comes from augmentations, and features must become invariant to them. Reflect R5 in one sentence: negatives make all-same violate the objective.", [appear("a2", "a3", "a4")]),
      ], { source: "L14 S6, P3, R5" }),
  ]);

// ===== c07 · Adaptation spectrum =====
C("c07", "Adaptation: zero-shot, linear probe, LoRA, full fine-tune",
  "Cheapest first: zero-shot (train nothing) → linear probe (head on frozen features) → LoRA (few added weights) → full fine-tune (everything). Move down only if accuracy is not enough.",
  [
    S("c07-why", "why", "None, a sliver, or all of it?",
      st(box("fm", "pretrained model", 500, 140, { w: 260 }), label("q", "how much do we train now?", 500, 230, { tone: "look" }),
        chip("o1", "none", 260, 380), chip("o2", "a sliver", 500, 380), chip("o3", "all", 740, 380)),
      [
        R("The expensive pretraining is done once. Now a team wants to use the model for its own job. How much should it train: ==nothing, a sliver, or the whole model==?"),
        R("Each answer costs a different amount of data and compute. The worksheet arranges them as a ladder, from cheapest to dearest."),
      ], { source: "L14 P6 (hook)" }),
    S("c07-build", "build", "Four rungs, cheapest first",
      st(box("r1", "train nothing", 500, 90, { w: 380 }), box("r2", "train a small head", 500, 210, { w: 380, hidden: true }),
        box("r3", "train a few added weights", 500, 330, { w: 380, hidden: true }), box("r4", "train everything", 500, 450, { w: 380, hidden: true }),
        label("c", "cost and data grow ↓", 860, 270, { tone: "trap", hidden: true })),
      [
        R("Rung 1: ==train nothing==. Use the model's image–text matching as it is: type class names, no data needed."),
        R("Rung 2: keep the big model frozen and train only a small classifier on top. Rung 3: insert a few small extra weights and train only those.", [appear("r2", "r3")]),
        R("Rung 4: train every weight. Most data, most compute, top accuracy. ++Start at the top; move down only if accuracy is not enough++. Most projects never reach rung 4.", [appear("r4", "c")]),
      ], { source: "L14 P6" }),
    S("c07-name", "name", "Name it: the adaptation spectrum",
      tb("adapt", { hidden: ["linear probe", "linear probe:train", "linear probe:data", "linear probe:cost", "LoRA", "LoRA:train", "LoRA:data", "LoRA:cost", "full fine-tune", "full fine-tune:train", "full fine-tune:data", "full fine-tune:cost"] }),
      [
        R("The ladder is the **adaptation spectrum**: cost against flexibility. Rung 1 is zero-shot."),
        R("Rung 2 is a **linear probe**: a small head on frozen features, a quick cheap baseline. Rung 3 is LoRA (Low-Rank Adaptation) or adapters: near full accuracy at medium cost.", [appear("linear probe", "linear probe:train", "linear probe:data", "linear probe:cost", "LoRA", "LoRA:train", "LoRA:data", "LoRA:cost")]),
        R("Rung 4 is a **full fine-tune** (L6): ample data and compute, top accuracy.", [appear("full fine-tune", "full fine-tune:train", "full fine-tune:data", "full fine-tune:cost")], YR("Sasta pehle: zero-shot → probe → LoRA → full fine-tune.")),
      ], { source: "L14 P6 (table)" }),
    S("c07-watch", "watchout", "Watch out: a probe with no labels",
      st(code("w1", "no labels → linear probe ✗", 500, 120, { tone: "trap" }), code("w2", "quick baseline → LoRA ✗", 500, 230, { tone: "trap" }),
        code("r1", "no labels → zero-shot ✓", 500, 360, { tone: "reason", hidden: true }), code("r2", "quick baseline → linear probe ✓", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Matching options mix the rungs up. !!A linear probe needs labels!!, so it can never be the answer when you have none. Only zero-shot works with no labels."),
        R("And LoRA is heavier than a probe: the quick cheap baseline is the probe; the near-best-at-moderate-cost answer is LoRA.", [appear("r1", "r2")]),
      ], { source: "L14 worksheet MCQ 6" }),
    S("c07-check", "check", "Check: four cases, four rungs",
      st(box("x", "match each case", 500, 200, { w: 260 })),
      [R("A worksheet MCQ, the same as Practice P4.")],
      { check: {
        prompt: "Match: (a) tag shelf photos against a changing text catalogue tonight, no labels; (b) quick baseline on 500 labelled X-rays with a frozen backbone; (c) near-best accuracy on a moderate defect set without full fine-tuning cost; (d) top accuracy, critical task, ample labels and compute.",
        options: ["(a) linear probe; (b) zero-shot; (c) full fine-tune; (d) LoRA", "(a) zero-shot; (b) LoRA; (c) linear probe; (d) full fine-tune", "(a) zero-shot; (b) linear probe; (c) LoRA; (d) full fine-tune", "(a) full fine-tune; (b) linear probe; (c) zero-shot; (d) LoRA"],
        answer: 2,
        why: "No labels and a changing catalogue: zero-shot. A cheap baseline on a frozen backbone: linear probe. Near-best at moderate cost: LoRA. Ample data and a critical task: full fine-tune. The ladder runs cheapest to dearest.",
        wrong: { 0: "A probe needs labels, which (a) lacks; and with ample data (d) the top rung is full fine-tuning.", 1: "Probe and LoRA are swapped: the quick baseline is the probe, near-best is LoRA.", 3: "Full fine-tuning with no labels in (a) is impossible." },
      }, source: "L14 worksheet MCQ 6" }),
    S("c07-exam", "exam", "Exam: list the spectrum",
      st(text("a1", "Zero-shot: train nothing (no data).", 500, 100, { w: 900 }),
        text("a2", "Linear probe: small head, frozen features (little data).", 500, 200, { w: 900, hidden: true }),
        text("a3", "LoRA / adapters: few added weights (moderate data).", 500, 300, { w: 900, hidden: true }),
        text("a4", "Full fine-tune: the whole model (most data, top accuracy).", 500, 400, { w: 900, hidden: true })),
      [
        R("Self-check S7: \"List the adaptation spectrum from cheapest to most expensive and what you train in each.\" [[Four lines in order, each with what trains and how much data]]."),
        R("Reflect R6 adds why: each step down costs more labels and compute, and most projects reach their accuracy bar early, so starting cheap saves money and gives a fast baseline.", [appear("a2", "a3", "a4")]),
      ], { source: "L14 S7, R6, P4" }),
  ]);

// ===== c08 · Linear probe by hand =====
C("c08", "A linear probe by hand: what fraction trains?",
  "Head = D × classes + classes. 768 × 10 + 10 = 7,690 ≈ 0.009% of 86M; 768 × 20 + 20 = 15,380 ≈ 0.018%.",
  [
    S("c08-why", "why", "How small is \"a small head\"?",
      st(box("bb", "ViT-Base: 86,000,000", 380, 200, { w: 340, tone: "muted" }), box("hd", "head: ?", 800, 200, { w: 160, tone: "look" }),
        label("fz", "frozen", 380, 280)),
      [
        R("The backbone, ViT-Base, has about 86,000,000 weights, all frozen. The probe adds one small layer that maps the backbone's 768 numbers per image to class scores."),
        R("Exams ask for the head's size and ==what fraction of the backbone== it is. Let us count it by hand.", [arrow("bb", "hd", "768 features")]),
      ], { source: "L14 P6 (worked)" }),
    S("c08-build", "build", "Count the head, then divide",
      st(col("k", ["weights = 768 × 10 = 7,680", "biases = 10 (one per class)", "head = 7,690", "7,690 ÷ 86,000,000 ≈ 0.0000894", "≈ 0.009%"], 80, 100, { tones: [0, 0, "reason", 0, "look"] })),
      [
        R("Each of the 10 classes needs one weight per feature: 768 × 10 = 7,680 weights. Each class also has one bias: 10 more.", [appear("k2")]),
        R("Head total: ==7,690 trainable parameters==.", [appear("k3")]),
        R("Fraction: 7,690 ÷ 86,000,000 ≈ 0.0000894, which is about 0.009%. The probe trains roughly ++one ten-thousandth++ of the model; full fine-tuning trains 100%.", [appear("k4", "k5")]),
      ], { source: "L14 P6 (worked)" }),
    S("c08-name", "name", "Name it: the formula and why it is cheap",
      st(code("f", "head = D × classes + classes", 500, 120), code("p5", "768 × 20 + 20 = 15,380 ≈ 0.018%", 500, 240, H),
        code("w", "frozen backbone: no gradients, no optimiser state", 500, 370, { tone: "reason", hidden: true })),
      [
        R("General rule: head parameters = D × classes + classes, where D is the feature size. Practice P5 uses 20 classes: 768 × 20 + 20 = 15,380, about 0.018%.", [appear("p5")]),
        R("Why so cheap? The backbone is frozen, so the backward pass, gradients and optimiser memory cover ==only the tiny head==, not 86 million weights.", [appear("w")], YR("Probe = sirf head train hota hai: 768 × classes + classes.")),
      ], { source: "L14 P5" }),
    S("c08-watch", "watchout", "Watch out: three slips",
      st(code("w1", "768 × 20 = 15,360 (no bias) ✗", 500, 120, { tone: "trap" }), code("w2", "15,380 ÷ 86M = 18% ✗", 500, 230, { tone: "trap" }),
        code("w3", "same cost as fine-tuning ✗", 500, 340, { tone: "trap" }), code("r", "15,380 → 0.018% ✓", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Slip one: forgetting the biases. Slip two: !!a misplaced decimal!!: the fraction is 0.00018, which is 0.018%, not 18%."),
        R("Slip three: \"the cost is the same as fine-tuning because data still flows through the backbone\". The forward pass does, but no backbone weights are updated, so training is far cheaper.", [appear("r")]),
      ], { source: "L14 worksheet MCQ 7" }),
    S("c08-check", "check", "Check: the probe for 20 classes",
      st(code("q", "768 features → 20 classes", 500, 200)),
      [R("Type the number of trainable parameters, weights plus biases.")],
      { check: {
        prompt: "A linear probe maps 768-dimensional frozen features to 20 classes. How many trainable parameters does it have (weights plus one bias per class)?",
        answer: "15380",
        why: "768 × 20 = 15,360 weights, plus 20 biases = 15,380. That is about 0.018% of an 86,000,000-parameter ViT-Base; only the head trains because the backbone is frozen.",
        wrong: { "15360": "You left out the 20 biases, one per class.", "15400": "Check the multiplication: 768 × 20 = 15,360, then add 20." },
      }, source: "L14 worksheet P5(a)" }),
    S("c08-exam", "exam", "Exam: the fraction question",
      st(text("a1", "(a) 768 × 20 + 20 = 15,380", 500, 140, { w: 900 }), text("a2", "(b) 15,380 ÷ 86,000,000 ≈ 0.018%", 500, 250, { w: 900, hidden: true }),
        text("a3", "(c) backbone frozen: only the head trains", 500, 360, { w: 900, hidden: true })),
      [
        R("Practice P5 has three parts. [[Write the head count with its formula, the fraction as a percentage, and the reason it is cheap]]."),
        R("The reason is one line: the backbone stays frozen, so you train a tiny fraction instead of all 86 million weights.", [appear("a2", "a3")]),
      ], { source: "L14 P5" }),
  ]);

// ===== c09 · Alignment, tour, limits, DECIDE =====
C("c09", "Alignment, the model tour, limits, and the L14 decision table",
  "Representational alignment (CLIP's shared space) makes zero-shot possible; limits are cost/access, bias, energy, evaluation; the DECIDE table maps situations to MAE/DINO/CLIP/adaptation.",
  [
    S("c09-why", "why", "One word, two meanings",
      st(code("a", "\"alignment\"", 500, 150), chip("s1", "spaces that agree", 280, 300, H), chip("s2", "outputs people want", 720, 300, H)),
      [
        R("The word \"alignment\" appears in two different senses in foundation-model papers, and an MCQ tests whether you can ==tell them apart==."),
        R("One sense is about where things sit in a vector space. The other is about behaviour: making outputs follow what people want.", [appear("s1", "s2")]),
      ], { source: "L14 P6 (alignment)" }),
    S("c09-build", "build", "Sense 1: a cat photo lands near its words",
      st(chip("img", "🖼 cat photo", 220, 150), chip("txt", "\"a photo of a cat\"", 740, 150),
        chip("img2", "🖼 car photo", 220, 380), chip("txt2", "\"a photo of a car\"", 740, 380),
        label("near", "near each other", 480, 230, { tone: "reason", hidden: true })),
      [
        R("Sense one: two kinds of vectors, from images and from text, are trained so that ==related things land close together==.", [arrow("img", "txt")]),
        R("A cat picture sits near the words \"a photo of a cat\"; a car picture sits near its words. Then you can find the best words for any picture by distance. That is what makes recognising classes from their names possible.", [appear("near"), arrow("img2", "txt2")]),
      ], { source: "L14 P6" }),
    S("c09-build2", "build", "The tour and the honest limits",
      st(chip("t1", "ViT: backbone", 180, 90), chip("t2", "CLIP: zero-shot", 500, 90), chip("t3", "MAE: features", 820, 90),
        chip("t4", "DINOv2: dense", 300, 200), chip("t5", "SAM: masks", 700, 200),
        code("l1", "cost and access", 280, 360, { tone: "trap", hidden: true }), code("l2", "bias", 720, 360, { tone: "trap", hidden: true }),
        code("l3", "energy", 280, 470, { tone: "trap", hidden: true }), code("l4", "hard evaluation", 720, 470, { tone: "trap", hidden: true })),
      [
        R("The tour: the ViT is the shared backbone. CLIP gives zero-shot and retrieval; MAE gives features to fine-tune; DINO and DINOv2 give dense features; SAM (Segment Anything Model, block 14) gives promptable masks. EVA and Florence push scale further."),
        R("The honest limits: ==cost and access==, since few groups can pretrain, so most adapt; bias from web data; energy use of huge runs; and evaluation, because a general skill is harder to score than one task.", [appear("l1", "l2", "l3", "l4")]),
      ], { source: "L14 P6 (tour, limitations)" }),
    S("c09-build3", "build", "The L14 decision table",
      tb("decide14", { hidden: ["pick a backbone", "pick a backbone:reach for", "no labels to pretrain", "no labels to pretrain:reach for", "dense features", "dense features:reach for", "zero-shot from text", "zero-shot from text:reach for", "views agree, learns nothing", "views agree, learns nothing:reach for"] }),
      [
        R("The worksheet's decision table. Many tasks with few labels each: ==adapt one foundation model (FM)==, not many from scratch. Choosing a backbone: the ViT.", [appear("pick a backbone", "pick a backbone:reach for")]),
        R("No labels to pretrain: a pretext task. Dense features: MAE or DINO. Zero-shot from text: CLIP.", [appear("no labels to pretrain", "no labels to pretrain:reach for", "dense features", "dense features:reach for", "zero-shot from text", "zero-shot from text:reach for")]),
        R("Views agree but nothing is learned: collapse, so add negatives or an EMA teacher. The other rows are the adaptation ladder and, for judging, the four limits.", [appear("views agree, learns nothing", "views agree, learns nothing:reach for")]),
      ], { source: "L14 DECIDE" }),
    S("c09-name", "name", "Name it: representational alignment, shared embedding space",
      st(code("r", "representational alignment: two spaces agree", 500, 120), code("s", "shared embedding space (CLIP)", 500, 230, H),
        code("h", "sense 2: alignment to human intent and values", 500, 360, { tone: "muted", hidden: true })),
      [
        R("Sense one is **representational alignment**: bringing two representation spaces together so related things land near each other. CLIP builds one **shared embedding space** for images and text.", [appear("s")]),
        R("Sense two, from language models, is alignment to human intent and values. It matters for generative and multimodal systems, less for a pure vision backbone. ++Zero-shot needs sense one++.", [appear("h")], YR("Zero-shot = representational alignment: photo aur uske shabd paas-paas.")),
      ], { source: "L14 P6" }),
    S("c09-check", "check", "Check: which alignment",
      st(chip("img", "🖼 cat", 300, 200), chip("txt", "\"a photo of a cat\"", 700, 200)),
      [R("A worksheet MCQ on the two senses.")],
      { check: {
        prompt: "The L14 worksheet defines alignment in two senses. Which sense makes CLIP zero-shot classification possible?",
        options: ["Alignment to human intent, because the user types the class names", "Representational alignment: images and text in one shared space, so related things land near each other", "Weight alignment with an EMA teacher", "Label alignment: matching predictions to human-provided labels"],
        answer: 1,
        why: "Zero-shot classification compares an image embedding with text embeddings of class names and picks the closest. That only works because representational alignment put related images and texts near each other in one shared space.",
        wrong: { 0: "Alignment to human intent is about outputs following what people want; it is not about a shared vector space.", 2: "The EMA teacher belongs to self-distillation, not to alignment.", 3: "CLIP uses no human class labels, and this is not one of the two senses." },
      }, source: "L14 worksheet MCQ 9" }),
    S("c09-exam", "exam", "Exam: alignment and limitations",
      st(text("a1", "Representational alignment: shared space (cat photo ↔ its words).", 500, 140, { w: 900 }),
        text("a2", "Enables zero-shot recognition.", 500, 240, { w: 900, hidden: true }),
        text("a3", "Limits: cost/access, bias, energy, evaluation.", 500, 340, { w: 900, hidden: true })),
      [
        R("Self-check S8: \"What does representational alignment mean, and name two limitations of the foundation-model paradigm.\" [[Define it with the cat example, say it enables zero-shot, then name two limits with a reason each]]."),
        R("Good pairs: cost and access (few can pretrain, so most adapt) and bias (web data carries it into the model).", [appear("a2", "a3")]),
      ], { source: "L14 S8; L14 worksheet MCQ 10" }),
  ]);

// ===== c10 · Fixed labels vs words =====
C("c10", "The problem with fixed labels",
  "Three limits of a fixed-label classifier: frozen label set, new class = new labels + retraining, labels carry no meaning. Matching images to words supplied at test time removes all three.",
  [
    S("c10-why", "why", "It cannot say a word it never learned",
      st(box("cls", "ImageNet classifier", 500, 120, { w: 300 }), label("k", "exactly 1,000 outputs", 500, 200),
        chip("x1", "capybara?", 200, 360), chip("x2", "defective weld?", 500, 360), chip("x3", "pneumothorax?", 800, 360),
        label("no", "no output neuron → can't say it", 500, 460, { tone: "trap", hidden: true })),
      [
        R("An ImageNet classifier knows exactly 1,000 classes: one output neuron each. Show it a capybara, a defective weld or a chest X-ray with pneumothorax, a collapsed lung."),
        R("It cannot say the word, because ==that word was never one of its outputs==. A new class means new labels and retraining.", [appear("no")]),
      ], { source: "L15 P1 (hook)" }),
    S("c10-build", "build", "Three limits of a fixed label list",
      st(col("l", ["1. the label list is frozen at training", "2. new class → new labels + retraining", "3. \"class 7\" is just an index: no meaning"], 120, 110, { tones: ["trap", "trap", "trap"] })),
      [
        R("Limit one: the label list is ==frozen== when training ends."),
        R("Limit two: every new class needs fresh labelled photos and another training run. A shop adding 40 products a week would retrain weekly.", [appear("l2")]),
        R("Limit three: labels carry no meaning. Class 7 is just a number, so the model knows nothing about how \"husky\" relates to \"wolf\".", [appear("l3")]),
      ], { source: "L15 P1; L15 R1" }),
    S("c10-build2", "build", "The reframe: pick the closest description",
      st(chip("img", "🖼 photo", 160, 300), chip("d1", "\"a capybara by a river\"", 640, 130), chip("d2", "\"a dog on a sofa\"", 640, 300), chip("d3", "\"a red bus\"", 640, 470),
        label("best", "closest wins", 900, 210, { tone: "reason", hidden: true })),
      [
        R("Change the question. Instead of predicting an index, ==match the image to a description in words==.", [arrow("img", "d1"), arrow("img", "d2"), arrow("img", "d3")]),
        R("If images and text live in one space, classifying becomes \"which description is closest to this image?\". The descriptions are free text you supply at test time. No fixed list, no retraining, and the labels mean something because they are language.", [appear("best"), mark("d1")]),
      ], { source: "L15 P1 (reframe)" }),
    S("c10-name", "name", "Name it: open vocabulary",
      st(code("o", "open vocabulary: classes = free text at test time", 500, 160), code("k", "the label becomes language", 500, 290, { tone: "reason" })),
      [
        R("When the class list is free text chosen at test time, the model has an **open vocabulary**. A fixed-label classifier can only ever say what it was trained to say; matching to text removes that ceiling."),
        R("The model can now recognise classes it was never explicitly trained on, because the label is language supplied when you need it.", [], YR("Fixed labels = band list. Text match = open vocabulary, naya class bas type karo.")),
      ], { source: "L15 P1 (KEY INSIGHT)" }),
    S("c10-check", "check", "Check: the three limits",
      st(chip("x", "pneumothorax?", 500, 200)),
      [R("A worksheet MCQ.")],
      { check: {
        prompt: "An ImageNet classifier cannot output 'pneumothorax'. Which three limits of fixed-label classification does this show, and what removes them?",
        options: ["Low accuracy, high latency, large size; removed by distillation", "Overfitting, too few labels, slow inference; removed by a bigger corpus", "Frozen label set and meaningless indices only; a shared space still needs retraining for new classes", "Frozen label set; new labels and retraining per class; meaningless indices. A shared image–text space removes all three"],
        answer: 3,
        why: "The worksheet's three limits are the frozen list, retraining for every new class, and labels with no meaning. Matching images to text in one shared space makes new classes just typed text, needs no retraining, and gives labels meaning.",
        wrong: { 0: "These are deployment properties, not the label-set limits.", 1: "Overfitting and speed are not the worksheet's three limits.", 2: "Two limits are right, but new classes need no retraining: you just type their text." },
      }, source: "L15 worksheet MCQ 1" }),
    S("c10-exam", "exam", "Exam: fixed labels vs matching",
      st(text("a1", "Final layer: one output per trained class → new class has no neuron.", 500, 140, { w: 900 }),
        text("a2", "Frozen set; retrain per class; indices carry no meaning.", 500, 240, { w: 900, hidden: true }),
        text("a3", "Fix: shared space, closest description, text at test time.", 500, 340, { w: 900, hidden: true })),
      [
        R("Self-check S1: \"Why can a fixed-label classifier not recognize a class it was not trained on, and how does matching-to-text fix it?\" [[State the missing output neuron, the three limits, then the fix]]."),
        R("The fix in one line: embed images and descriptions in one shared space and classify by the closest description.", [appear("a2", "a3")]),
      ], { source: "L15 S1, R1" }),
  ]);

// ===== c11 · Dual encoder + cosine =====
C("c11", "Two encoders, one space, and cosine similarity",
  "Contest 2 Q14 (2 marks): cos([2,1,2],[1,2,2]) = 8/9 = 0.889. cos = (i·t)/(|i||t|), range −1 to +1.",
  [
    S("c11-why", "why", "A dog photo and \"a dog\" must meet",
      st(chip("img", "🖼 dog photo", 220, 200), chip("txt", "\"a dog\"", 780, 200), label("q", "same spot in one space?", 500, 300, { tone: "look" })),
      [
        R("For \"closest description\" to work, a dog photo and the words \"a dog\" must land in ==nearly the same spot==. But pixels and words are completely different kinds of input."),
        R("So we need two different networks that output vectors of the same length into one space, and a way to measure how close two vectors are."),
      ], { source: "L15 P2 (hook)" }),
    S("c11-build", "build", "Two networks, one output length",
      st(chip("img", "image", 120, 150), box("ie", "ViT or CNN", 400, 150, { w: 220 }), code("iv", "[3, 4]", 760, 150),
        chip("txt", "\"a dog\"", 120, 380), box("te", "transformer", 400, 380, { w: 220 }), code("tv", "[4, 3]", 760, 380),
        label("d", "same length D, same space", 760, 270, { tone: "reason", hidden: true })),
      [
        R("Images go through a ViT or a CNN. A final linear layer squeezes the output to a vector of length D.", [arrow("img", "ie"), arrow("ie", "iv")]),
        R("Text goes through a transformer, also ending in a linear layer to the ==same length D==.", [arrow("txt", "te"), arrow("te", "tv")]),
        R("Both vectors now live in one D-dimensional space. Here D = 2, so we can compute by hand: the image gives [3, 4] and the text gives [4, 3].", [appear("d")]),
      ], { source: "L15 P2 (move 1)" }),
    S("c11-build2", "build", "Measure the angle, by hand",
      st(col("k", ["i · t = 3×4 + 4×3 = 24", "|i| = √(3² + 4²) = 5", "|t| = √(4² + 3²) = 5", "24 ÷ (5 × 5) = 0.96"], 110, 110, { tones: [0, 0, 0, "reason"] })),
      [
        R("Step 1: multiply matching entries and add: 3 × 4 + 4 × 3 = ==24==. This is the dot product."),
        R("Step 2: the length of each vector is the square root of the sum of squares. Both are √25 = 5.", [appear("k2", "k3")]),
        R("Step 3: divide the dot product by the two lengths: 24 ÷ 25 = 0.96. Close to 1, so a strong match. ++Dividing by the lengths removes size, leaving only the angle++.", [appear("k4")]),
      ], { source: "L15 P2 (move 2, worked)" }),
    S("c11-name", "name", "Name it: dual encoder, image and text encoder, cosine similarity",
      st(code("f", "cos = (i · t) / (|i| |t|)", 500, 110), code("r", "+1 match · 0 unrelated · −1 opposite", 500, 230, H),
        code("de", "image encoder + text encoder = dual encoder", 500, 360, H)),
      [
        R("The vision network is the **image encoder**; the language network is the **text encoder**. Together they form a **dual encoder**."),
        R("The angle measure is **cosine similarity**: the dot product of unit-length vectors. +1 means same direction, 0 means unrelated (90°), −1 means opposite.", [appear("r")]),
        R("Remember the formula as one line: dot product over the product of the lengths.", [appear("de")], YR("Cosine = dot ÷ (lambai × lambai). Lambai = √(squares ka sum).")),
      ], { source: "L15 P2 (key terms)" }),
    S("c11-watch", "watchout", "Watch out: norms are not sums",
      st(code("q", "i = [1, 2, 2], t = [2, 0, 1]", 500, 90), code("w", "|i| = 1+2+2 = 5 → 0.267 ✗", 500, 200, { tone: "trap" }),
        code("w2", "4 ÷ √5 = 1.79 > 1 ✗", 500, 300, { tone: "trap", hidden: true }), code("r", "4 ÷ (3 × 2.236) = 0.596 ✓", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Practice P1: i = [1, 2, 2], t = [2, 0, 1]. The dot product is 2 + 0 + 2 = 4. !!Adding the entries to get a length is wrong!!: |i| is √(1 + 4 + 4) = 3, not 5."),
        R("Second slip: dividing by only one length. Any cosine above 1 is impossible, a free warning. Correct: 4 ÷ (3 × √5) = 4 ÷ 6.708 = 0.596.", [appear("w2", "r")]),
      ], { source: "L15 worksheet MCQ 4; L15 P1(a)" }),
    S("c11-check", "check", "Check: the Contest 2 cosine",
      st(code("v", "[2, 1, 2] and [1, 2, 2]", 500, 200)),
      [R("A real Contest 2 question (2 marks). Type the cosine to three decimals.")],
      { check: {
        prompt: "Compute the cosine similarity of [2, 1, 2] and [1, 2, 2]. Give three decimal places.",
        answer: "0.889",
        why: "Dot product = 2×1 + 1×2 + 2×2 = 8. Each length = √(4 + 1 + 4) = 3. Cosine = 8 ÷ (3 × 3) = 8/9 = 0.889: a strong but not perfect match.",
        wrong: { "8": "That is the dot product; divide it by the product of the two lengths, 3 × 3.", "0.533": "You used sums (5 + 5 = …) or 15 as the denominator; each length is √9 = 3." },
      }, source: "Contest 2 Q14" }),
    S("c11-exam", "exam", "Exam: CLIP's two encoders and cosine",
      st(text("a1", "Image encoder (ViT/CNN) + text encoder (transformer) → length D.", 500, 120, { w: 900 }),
        text("a2", "Shared space: compare any image with any text.", 500, 220, { w: 900, hidden: true }),
        text("a3", "S3: [0,3,4]·[0,4,3] = 24; norms 5, 5 → 0.96", 500, 340, { w: 900, hidden: true })),
      [
        R("Self-check S2 asks for the two encoders and what the shared space is for. [[Name both encoders, say both project to length D, and say the space lets you compare any image with any text by cosine]]."),
        R("Self-check S3 is a cosine: [0, 3, 4] and [0, 4, 3] give 24 ÷ (5 × 5) = 0.96, a strong match.", [appear("a2", "a3")]),
      ], { source: "L15 S2, S3" }),
  ]);

// ===== c12 · N x N matrix =====
const diagIds = NXN.map((_, i) => cell(tables.nxn.rows[i].head, tables.nxn.cols[i]));
const offIds = [];
NXN.forEach((row, i) => row.forEach((_, j) => { if (i !== j) offIds.push(cell(tables.nxn.rows[i].head, tables.nxn.cols[j])); }));
const fillRow = (i) => NXN[i].map((v, j) => set(cell(tables.nxn.rows[i].head, tables.nxn.cols[j]), v.toFixed(1)));
C("c12", "Contrastive training: the N × N matrix",
  "Contest 2 Q5 (1 mark): CLIP's supervision is the pairing of each image with its caption: the N diagonal cells go up, the N² − N off-diagonal cells go down.",
  [
    S("c12-why", "why", "Teach two encoders to agree, with no labels",
      st(chip("w", "web: photo + its caption", 500, 140), label("x", "hundreds of millions of pairs", 500, 220), label("q", "nobody wrote a class label", 500, 300, { tone: "look" })),
      [
        R("The web is full of photos posted with captions: hundreds of millions of (image, caption) pairs. Nobody wrote a class label for any of them."),
        R("Can the two encoders learn from just ==\"this photo goes with this caption\"==? Build one training batch and see."),
      ], { source: "L15 P2 (move 3)" }),
    S("c12-build", "build", "Score every image against every caption",
      tb("nxn", { reason: "batch of N = 4 pairs (new example)" }),
      [
        R("Take a batch of N = 4 pairs. Embed the 4 images and the 4 captions. Rows are images, columns are captions. Fill in the cosine of image 1 with every caption.", [fillRow(0)]),
        R("Do the same for images 2, 3 and 4. Now every image is scored against every caption: 4 × 4 = 16 cells.", [fillRow(1), fillRow(2), fillRow(3)]),
        R("The correct pairs, image i with caption i, sit on the ==diagonal==. Everything else is a wrong pairing.", [mark(...diagIds), set("reason", "diagonal = the 4 true pairs")]),
      ], { source: "L15 P2 (move 3); new example" }),
    S("c12-build2", "build", "Diagonal up, everything else down",
      tb("nxn", { reason: "train: diagonal ↑, off-diagonal ↓" }),
      [
        R("Training pushes every diagonal cell ==up== and every off-diagonal cell down: pull matched pairs together, push mismatched pairs apart.", [...NXN.flatMap((row, i) => row.map((v, j) => set(cell(tables.nxn.rows[i].head, tables.nxn.cols[j]), v.toFixed(1)))), tone("reason", ...diagIds), tone("muted", ...offIds)]),
        R("Count them: 4 correct pairs and 4² − 4 = 12 wrong ones. The pairing itself told us which is which. ++No human labelled anything++.", [set("reason", "4 correct · 16 − 4 = 12 wrong")]),
        R("Across millions of batches, many cat photos come with captions that say \"cat\". To score them high against their own captions, the image encoder must map cat-like features to where \"cat\" text lands.", [set("reason", "the pairing is the label")]),
      ], { source: "L15 P2; L15 R2" }),
    S("c12-name", "name", "Name it: similarity matrix, positive and negative pairs",
      st(code("m", "N × N similarity matrix", 500, 110), code("p", "diagonal: N positive pairs ↑", 500, 220, H), code("n", "off-diagonal: N² − N negatives ↓", 500, 330, H),
        code("k", "contrastive: the pairing is the label", 500, 450, { tone: "reason", hidden: true })),
      [
        R("The grid is the **similarity matrix**. A correct (image, caption) pair on the diagonal is a **positive pair**; the wrong pairs off the diagonal are the negative pairs from concept 6.", [appear("p", "n")]),
        R("CLIP learns a shared space by contrast: matched pairs up, mismatched pairs down. Because the pairing is the label, it scales to hundreds of millions of web pairs with ==no manual annotation==.", [appear("k")], YR("Diagonal = sahi jodi, upar. Baaki sab = galat jodi, neeche.")),
      ], { source: "L15 P2 (KEY INSIGHT)" }),
    S("c12-watch", "watchout", "Watch out: reversed or invented rules",
      st(code("w1", "maximise off-diagonal ✗", 500, 120, { tone: "trap" }), code("w2", "top half up, bottom half down ✗", 500, 220, { tone: "trap" }),
        code("w3", "humans label the diagonal ✗", 500, 320, { tone: "trap" }), code("r", "diagonal up, all others down, no labels ✓", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Worksheet MCQ 2 offers !!a reversed objective!! (push matches apart), an invented top-half rule, and \"annotators provide the diagonal\". All three are wrong."),
        R("The rule is simple: N diagonal cells up, all N² − N other cells down, and the web pairing alone says which cells are diagonal.", [appear("r")]),
      ], { source: "L15 worksheet MCQ 2" }),
    S("c12-check", "check", "Check: where the supervision comes from",
      st(chip("d", "diagonal?", 500, 200)),
      [R("A real Contest 2 question (1 mark).")],
      { check: {
        prompt: "CLIP trains on hundreds of millions of web images with no manual annotation. Where does its supervision come from?",
        options: ["Human annotators give each image an ImageNet class", "The pairing of each image with its own caption, the diagonal of the N × N matrix", "Cluster ids found by grouping similar images", "Reconstructing hidden patches of each image"],
        answer: 1,
        why: "In each batch, image i belongs with caption i. The loss pulls those N diagonal cells up and pushes the N² − N other cells down. That pairing, scraped with the image, is the only label CLIP needs.",
        wrong: { 0: "No hand labels are used; that is the bottleneck CLIP avoids.", 2: "CLIP never clusters; its targets are the known image–caption pairs.", 3: "Hidden-patch reconstruction is MAE, a different family." },
      }, source: C2(5) }),
    S("c12-exam", "exam", "Exam: contrastive training in words",
      st(text("a1", "Batch of N web pairs → N × N cosine matrix.", 500, 120, { w: 900 }),
        text("a2", "Diagonal (N) up; off-diagonal (N² − N) down.", 500, 220, { w: 900, hidden: true }),
        text("a3", "Symmetric loss over rows and columns; pairing is the label.", 500, 320, { w: 900, hidden: true }),
        text("a4", "P1(b): N = 6 → 6 correct, 30 incorrect.", 500, 440, { w: 900, hidden: true })),
      [
        R("Self-check S4: \"Describe contrastive training in terms of the N × N similarity matrix.\" [[Batch, matrix, diagonal up and off-diagonal down, then 'the pairing is the label']]."),
        R("The loss is applied both ways: each image over all captions, and each caption over all images. The count question: N = 6 gives 6 correct and 36 − 6 = 30 incorrect pairs.", [appear("a2", "a3", "a4")]),
      ], { source: "L15 S4, P1(b)" }),
  ]);

// ===== c13 · Loss with temperature =====
const LS = { cos: [0.9, 0.2, 0.1], tau: 0.5 };
C("c13", "The contrastive loss, with temperature",
  "Divide each cosine by τ, softmax, loss = −ln(p of the true pair). [0.9, 0.2, 0.1], τ = 0.5 → [1.8, 0.4, 0.2] → p = 0.69 → loss 0.37.",
  [
    S("c13-why", "why", "Turning a row of scores into a loss",
      st(code("row", "image 1 vs captions: 0.9 · 0.2 · 0.1", 500, 160), label("t", "caption 1 is the true match", 500, 240),
        label("q", "one number to minimise?", 500, 330, { tone: "look" })),
      [
        R("Take one row of the matrix: image 1's cosines to three captions are 0.9, 0.2 and 0.1, and caption 1 is the true match."),
        R("Training needs ==one number to make smaller==: a loss that is low when the true caption clearly wins and high when it does not. The worksheet builds it in three steps."),
      ], { source: "L15 P2 (loss)" }),
    S("c13-build", "build", "Scale, exponentiate, normalise",
      tb("loss", { reason: "one row, true match = text1" }),
      [
        R("Step 1: divide every cosine by a small number, here 0.5. Dividing by 0.5 ==doubles== them: 1.8, 0.4, 0.2.", [set("text1 ✓:scaled", "1.8"), set("text2:scaled", "0.4"), set("text3:scaled", "0.2")]),
        R("Step 2: raise e to each: e^1.8 = 6.05, e^0.4 = 1.49, e^0.2 = 1.22. They add up to 8.76.", [set("text1 ✓:e^x", "6.05"), set("text2:e^x", "1.49"), set("text3:e^x", "1.22"), set("reason", "sum = 8.76")]),
        R("Step 3: divide each by the sum: 0.69, 0.17, 0.14. These are probabilities, adding to 1.", [set("text1 ✓:p", "0.69"), set("text2:p", "0.17"), set("text3:p", "0.14"), mark("text1 ✓:p")]),
        R("The loss is −ln of the true caption's probability: −ln 0.69 = 0.37. Small, because p is high. ++Training pushes p towards 1 and the loss towards 0++, for every row and every column.", [set("reason", "loss = −ln 0.69 = 0.37")]),
      ], { source: "L15 P2 (worked)" }),
    S("c13-name", "name", "Name it: temperature and InfoNCE",
      st(code("f", "loss = −ln p(true), p = softmax(cos ÷ τ)", 500, 120), code("t", "small τ → sharper, more decisive", 500, 240, H),
        code("s", "symmetric: rows and columns", 500, 360, H)),
      [
        R("The number we divided by is the **temperature**, written τ (tau). A small τ stretches the gaps between scores, so the softmax becomes ==sharper== and the model more decisive.", [appear("t")]),
        R("This loss is InfoNCE (Info Noise-Contrastive Estimation). It is symmetric: applied to each image over the captions and to each caption over the images.", [appear("s")], YR("τ chhota → softmax tez (sharp). Loss = −ln(sahi wale ka p).")),
      ], { source: "L15 P2; L15 worksheet MCQ 8" }),
    S("c13-watch", "watchout", "Watch out: three loss slips",
      st(code("w1", "÷ 0.5 → halve: [0.45, 0.10, 0.05] ✗", 500, 110, { tone: "trap" }), code("w2", "p = 0.9 ÷ 1.2 (no e^x) ✗", 500, 210, { tone: "trap" }),
        code("w3", "loss = −ln(1 − 0.69) = 1.17 ✗", 500, 310, { tone: "trap" }), code("r", "[1.8, 0.4, 0.2] → 0.69 → 0.37 ✓", 500, 440, { tone: "reason", hidden: true })),
      [
        R("Three slips from the worksheet MCQ. !!Dividing by 0.5 doubles!!; it does not halve. Softmax needs the exponentials, not a plain ratio of cosines."),
        R("And the loss uses the true pair's own probability, not its complement. A small τ sharpens; it does not flatten.", [appear("r")]),
      ], { source: "L15 worksheet MCQ 5, MCQ 8" }),
    S("c13-check", "check", "Check: the loss MCQ",
      st(code("q", "[0.9, 0.2, 0.1] · τ = 0.5", 500, 200)),
      [R("A worksheet MCQ. Follow the three steps.")],
      { check: {
        prompt: "One image's cosines to three captions are [0.9, 0.2, 0.1]; the first is the true match. With τ = 0.5 and e^1.8 = 6.05, e^0.4 = 1.49, e^0.2 = 1.22, what are the probability on the true pair and the loss?",
        options: ["Scaled [0.45, 0.10, 0.05]; p = 0.75; loss 0.29", "Scaled [1.8, 0.4, 0.2]; p = 0.69; loss = −ln(0.31) = 1.17", "Scaled [1.8, 0.4, 0.2]; p = 6.05 / 8.76 = 0.69; loss = −ln(0.69) = 0.37", "No scaling; p = 0.9 / 1.2 = 0.75; loss 0.29"],
        answer: 2,
        why: "Dividing by τ = 0.5 doubles the scores to [1.8, 0.4, 0.2]. The exponentials sum to 8.76, so p = 6.05 ÷ 8.76 = 0.69. The loss is −ln(0.69) = 0.37, small because the true pair already has high probability.",
        wrong: { 0: "Dividing by 0.5 doubles the scores; this halved them and also skipped the exponentials.", 1: "The loss uses the probability of the correct pair, 0.69, not 1 − 0.69.", 3: "This skips both the temperature and the exponentials." },
      }, source: "L15 worksheet MCQ 5" }),
    S("c13-exam", "exam", "Exam: the loss by hand",
      st(text("a1", "P1(c): scaled [2, 1, 0]", 500, 120, { w: 900 }), text("a2", "7.39 + 2.72 + 1 = 11.11", 500, 220, { w: 900, hidden: true }),
        text("a3", "p = 7.39 ÷ 11.11 = 0.665", 500, 320, { w: 900, hidden: true }), text("a4", "loss = −ln 0.665 = 0.408", 500, 420, { w: 900, tone: "reason", hidden: true })),
      [
        R("Practice P1(c) gives scores already divided by τ: [2.0, 1.0, 0.0], true match first. [[Write the exponentials, their sum, p, then −ln p]]."),
        R("e² = 7.39, e¹ = 2.72, e⁰ = 1; the sum is 11.11. p = 0.665 and the loss is 0.408.", [appear("a2", "a3", "a4")]),
      ], { source: "L15 P1(c)" }),
  ]);

// ===== c14 · Zero-shot classification =====
C("c14", "Zero-shot classification in five steps",
  "Prompt per class → text-encode → image-encode → cosine → softmax(÷τ) → top class. Cat 0.10, dog 0.25, bird 0.05 at τ = 0.1 → dog 0.74.",
  [
    S("c14-why", "why", "Classify with nothing but class names",
      st(chip("img", "🖼 new photo", 200, 200), chip("names", "cat · dog · bird", 760, 200), label("q", "no training at all?", 500, 320, { tone: "look" })),
      [
        R("The payoff. You have a photo and a list of class names: cat, dog, bird. You have ==no training data== for this task at all."),
        R("Can the trained dual encoder sort the photo into one of these classes? Yes, in five steps. The \"classifier\" will be nothing but the text vectors you choose today."),
      ], { source: "L15 P3 (hook)" }),
    S("c14-build", "build", "Steps 1–4: write, embed, compare",
      st(chip("p1", "\"a photo of a cat\"", 230, 90), chip("p2", "\"a photo of a dog\"", 230, 200), chip("p3", "\"a photo of a bird\"", 230, 310),
        chip("img", "🖼 photo", 800, 200), code("c1", "0.10", 560, 90, H), code("c2", "0.25", 560, 200, H), code("c3", "0.05", 560, 310, H),
        label("step", "1 write · 2 text-encode", 500, 450)),
      [
        R("Step 1: wrap each class name in a short sentence, \"a photo of a {class}\". Step 2: run each sentence through the text encoder."),
        R("Step 3: run the photo through the image encoder.", [set("step", "3 image-encode")]),
        R("Step 4: compute the cosine of the photo with each sentence: cat 0.10, dog 0.25, bird 0.05.", [appear("c1", "c2", "c3"), set("step", "4 cosine with each"), arrow("img", "c2")]),
      ], { source: "L15 P3 (five steps)" }),
    S("c14-build2", "build", "Step 5: softmax and pick",
      tb("zs", { reason: "step 5: ÷ τ, softmax, pick the top" }),
      [
        R("Step 5: divide each cosine by τ = 0.1, which multiplies it by ten: 1.0, 2.5, 0.5. Small τ, sharp choice.", [set("cat:÷ τ", "1.0"), set("dog:÷ τ", "2.5"), set("bird:÷ τ", "0.5")]),
        R("Exponentiate: 2.72, 12.18, 1.65. The sum is 16.55.", [set("cat:e^x", "2.72"), set("dog:e^x", "12.18"), set("bird:e^x", "1.65"), set("reason", "sum = 16.55")]),
        R("Divide by the sum: cat 0.16, dog 0.74, bird 0.10. The top one wins: ==dog, 0.74==.", [set("cat:p", "0.16"), set("dog:p", "0.74"), set("bird:p", "0.10"), mark("dog:p"), set("reason", "prediction: dog")]),
      ], { source: "L15 P3 (worked)" }),
    S("c14-name", "name", "Name it: prompt, zero-shot classification",
      st(code("p", "prompt = the text form of a class", 500, 120), code("z", "classifier = text embeddings chosen today", 500, 240, H),
        code("n", "nearest prompt wins", 500, 360, { tone: "reason", hidden: true })),
      [
        R("The sentence written for each class is its **prompt**. Zero-shot classification is just nearest-text-match: embed the prompts, embed the image, pick the closest.", [appear("z")]),
        R("Because the class list is chosen at test time, the same model recognises categories it was ==never explicitly trained on==. Changing the classes means writing new prompts, not retraining.", [appear("n")], YR("Zero-shot = prompt likho, embed karo, sabse paas wala jeeta.")),
      ], { source: "L15 P3 (KEY INSIGHT)" }),
    S("c14-watch", "watchout", "Watch out: swapped encoders, one-shot in disguise",
      st(code("w1", "image-encode the prompts ✗", 500, 120, { tone: "trap" }), code("w2", "one labelled photo per class ✗", 500, 220, { tone: "trap" }),
        code("w3", "fine-tune the image encoder first ✗", 500, 320, { tone: "trap" }), code("r", "text → text encoder, image → image encoder ✓", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Worksheet MCQ 3 hides three traps: !!prompts go through the text encoder!!, never the image encoder; using one labelled example per class is one-shot, not zero-shot; fine-tuning first is not zero-shot either."),
        R("Five steps, no labels, no training, and each input goes to its own encoder.", [appear("r")]),
      ], { source: "L15 worksheet MCQ 3" }),
    S("c14-check", "check", "Check: zero-shot by hand",
      st(code("q", "car 0.30 · truck 0.20 · bus 0.10 · bike 0.05", 500, 200), label("t", "τ = 0.1", 500, 290)),
      [R("Practice P2. Type the winning class's probability to two decimals.")],
      { check: {
        prompt: "Cosine similarities: \"a photo of a car\" 0.30, truck 0.20, bus 0.10, bike 0.05. With τ = 0.1 and e³ = 20.09, e² = 7.39, e¹ = 2.72, e^0.5 = 1.65, what probability does the winning class get? (Two decimals.)",
        answer: "0.63",
        why: "Divide by 0.1: [3, 2, 1, 0.5]. Exponentials 20.09 + 7.39 + 2.72 + 1.65 = 31.85. p(car) = 20.09 ÷ 31.85 = 0.63, so the prediction is car.",
        wrong: { "0.3": "That is the raw cosine; divide by τ, exponentiate and normalise first.", "0.29": "That is the softmax without dividing by τ = 0.1 first." },
      }, source: "L15 worksheet P2" }),
    S("c14-exam", "exam", "Exam: the five steps",
      st(text("a1", "1 prompt per class · 2 text-encode · 3 image-encode", 500, 120, { w: 900 }),
        text("a2", "4 cosine with each prompt · 5 softmax, take the top", 500, 220, { w: 900, hidden: true }),
        text("a3", "S6: [0.3, 0.1, 0.05] ÷ 0.1 → [3, 1, 0.5] → first class 0.82", 500, 340, { w: 900, hidden: true })),
      [
        R("Self-check S5: \"Write the five steps of zero-shot classification.\" [[Number the five steps exactly in this order]]."),
        R("S6 is the numeric version: [0.3, 0.1, 0.05] at τ = 0.1 gives [3, 1, 0.5], exponentials summing to 24.46, so the first class wins with about 0.82.", [appear("a2", "a3")]),
      ], { source: "L15 S5, S6" }),
  ]);

// ===== c15 · Prompt engineering =====
C("c15", "Why \"a photo of a {class}\": prompt engineering",
  "Contest 2 Q12 (2 marks): CLIP's text encoder was trained on captions, so a bare word is out of distribution; caption-style prompts, domain wording and ensembling help.",
  [
    S("c15-why", "why", "\"cat\" scores 0.20, \"a photo of a cat\" scores 0.72",
      st(code("a", "\"cat\" → 0.20", 500, 120, { tone: "trap" }), code("b", "\"a photo of a cat\" → 0.72", 500, 230, { tone: "reason" }),
        code("c", "\"a photo of a cat, a pet\" → 0.70", 500, 340)),
      [
        R("The worksheet's figure: the same cat photo scored against three wordings. The bare word \"cat\" gets only 0.20. \"a photo of a cat\" gets 0.72, and \"a photo of a cat, a pet\" gets 0.70."),
        R("Same class, same photo, a ==huge difference== from wording alone. Why would a few extra words matter so much?"),
      ], { source: "L15 P3 (figure)" }),
    S("c15-build", "build", "Match the style it learned from",
      st(chip("cap", "\"my cat asleep on the sofa\"", 500, 110), label("l", "text encoder learned captions", 500, 190),
        chip("bare", "\"cat\"", 260, 340, H), chip("good", "\"a photo of a cat\"", 700, 340, H),
        code("dom", "\"a chest X-ray showing {finding}\"", 500, 480, H)),
      [
        R("The text encoder learned from web captions: whole phrases like \"my cat asleep on the sofa\". It rarely saw a single bare noun."),
        R("So a bare word looks unlike anything it trained on, and its vector is less reliable. \"a photo of a cat\" looks like a caption, so it ==embeds where cat photos are==.", [appear("bare", "good"), tone("trap", "bare"), tone("reason", "good")]),
        R("Add domain words when the photos are special: \"a satellite photo of a {class}\", \"a chest X-ray showing {finding}\". And average several wordings per class.", [appear("dom")]),
      ], { source: "L15 P3" }),
    S("c15-name", "name", "Name it: out of distribution, prompt engineering, ensembling",
      st(code("o", "bare word = out of distribution", 500, 110), code("e", "prompt engineering: wording that matches", 500, 230, H),
        code("s", "prompt ensembling: average several templates", 500, 350, H)),
      [
        R("Input unlike the training data is **out of distribution**. Choosing wordings that match CLIP's caption style is **prompt engineering**.", [appear("e")]),
        R("Averaging several templates per class, such as \"a photo of a {class}\" and \"a close-up photo of a {class}\", is **prompt ensembling**, and it is standard practice.", [appear("s")], YR("CLIP ne captions padhe the, akela shabd nahi. Isliye 'a photo of a ...'.")),
      ], { source: "L15 P3 (key terms)" }),
    S("c15-watch", "watchout", "Watch out: fake reasons",
      st(code("w1", "CLIP can't tokenise one word ✗", 500, 120, { tone: "trap" }), code("w2", "short text → shorter vector ✗", 500, 220, { tone: "trap" }),
        code("w3", "prompts are optional polish ✗", 500, 320, { tone: "trap" }), code("r", "captions → bare word out of distribution ✓", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Distractors invent mechanisms. !!Single words tokenise fine!!, and both encoders always output vectors of the same length D. Prompt wording is not optional polish; it measurably changes accuracy."),
        R("The only reason the worksheet gives is the training distribution: the text encoder learned from captions, so a caption-style prompt embeds reliably.", [appear("r")]),
      ], { source: "L15 worksheet MCQ 6; Contest 2 Q12" }),
    S("c15-check", "check", "Check: why the template",
      st(chip("a", "\"cat\"", 300, 200), chip("b", "\"a photo of a cat\"", 680, 200)),
      [R("A real Contest 2 question (2 marks).")],
      { check: {
        prompt: "For CLIP zero-shot classification, why do we use \"a photo of a {class}\" instead of the bare class word?",
        options: ["CLIP cannot tokenise a single word", "The image and text vectors would have different lengths for short inputs", "CLIP's text encoder was trained on captions, so a bare word is out of distribution", "Longer prompts always give higher cosine similarity"],
        answer: 2,
        why: "The text encoder learned from natural captions. A bare noun does not look like a caption, so its embedding is less reliable; a caption-style prompt matches the training distribution and measurably improves accuracy.",
        wrong: { 0: "Single words tokenise fine; the problem is distribution mismatch.", 1: "Both encoders always project to the same dimension D.", 3: "Length is not the reason; an unnatural long prompt can still score badly." },
      }, source: C2(12) }),
    S("c15-exam", "exam", "Exam: write two prompts",
      st(text("a1", "\"a photo of a damaged, crushed cardboard parcel\"", 500, 140, { w: 900 }),
        text("a2", "\"a photo of an intact, undamaged cardboard parcel\"", 500, 240, { w: 900 }),
        text("a3", "Bare words are out of distribution; captions match training.", 500, 360, { w: 900, hidden: true })),
      [
        R("Reflect R3 asks for prompts to sort parcels into damaged and intact with no training data. [[Write two full caption-style prompts, mention ensembling, then give the reason]]."),
        R("The reason: CLIP's text encoder was trained on natural captions, so full descriptions embed reliably and domain words help.", [appear("a3")]),
      ], { source: "L15 R3" }),
  ]);

// ===== c16 · Limits and trade-offs =====
C("c16", "CLIP's limits: zero-shot vs fine-tuned",
  "Contest 2 Q20 (3 marks): CLIP zero-shot for 99%-recall safety certification? No: weak at fine-grained distinctions, and a fine-tuned model wins once labels exist.",
  [
    S("c16-why", "why", "Knowing when not to use it",
      st(code("s1", "strong baseline in minutes", 500, 100, { tone: "reason" }), code("s2", "any class you can name", 500, 190, { tone: "reason" }),
        code("s3", "more robust to shift than many", 500, 280, { tone: "reason" }), code("s4", "great when labels are scarce", 500, 370, { tone: "reason" }),
        label("q", "so where does it fail?", 500, 470, { tone: "look" })),
      [
        R("The strengths are real. No task training, so a strong baseline in minutes. An open vocabulary. More robust to distribution shift than many supervised models. A great start when labels are scarce, the L11 foundation-model fallback."),
        R("But ==a strong candidate knows exactly when not to reach for CLIP==. The worksheet lists the failure modes."),
      ], { source: "L15 P4 (strengths)" }),
    S("c16-build", "build", "Five failure modes",
      st(col("f", ["1. a fine-tuned model wins once labels exist", "2. weak at counting and left/right relations", "3. confuses near-identical classes", "4. wording changes results", "5. web bias; no boxes or masks"], 90, 100)),
      [
        R("One: it is the baseline, not the ceiling. With labels, ==a fine-tuned specialist usually wins==. Two: it sees \"there are dogs\", not \"exactly three dogs, the small one left of the big one\".", [appear("f2")]),
        R("Three: it struggles to separate near-identical categories such as bird species, product variants or defect types. Four: it is sensitive to wording.", [appear("f3", "f4")]),
        R("Five: it inherits web bias and misses concepts rare online, such as medical or industrial images. And it scores the whole image against the whole text, so it ++cannot localise++.", [appear("f5")]),
      ], { source: "L15 P4 (failure modes)" }),
    S("c16-build2", "build", "Side by side",
      tb("vs", { hidden: ["ceiling", "ceiling:CLIP zero-shot", "ceiling:fine-tuned", "count, near-identical", "count, near-identical:CLIP zero-shot", "count, near-identical:fine-tuned", "localise", "localise:CLIP zero-shot", "localise:fine-tuned"] }),
      [
        R("The worksheet's comparison. Labels: CLIP needs none; a fine-tuned model needs many per class. A new class: type the text, versus relabel and retrain."),
        R("Accuracy ceiling: CLIP is a good baseline; fine-tuned goes higher with enough data. Counting and near-identical classes: CLIP is weak; a fine-tuned model can be trained for them.", [appear("ceiling", "ceiling:CLIP zero-shot", "ceiling:fine-tuned", "count, near-identical", "count, near-identical:CLIP zero-shot", "count, near-identical:fine-tuned")]),
        R("Localisation: CLIP none; a detector or segmenter does it. ==Few labels, open vocabulary, speed: CLIP. Labels and peak accuracy: fine-tune==.", [appear("localise", "localise:CLIP zero-shot", "localise:fine-tuned")]),
      ], { source: "L15 P4 (table)" }),
    S("c16-name", "name", "Name it: fine-grained recognition",
      st(code("f", "fine-grained: species, SKUs, defect types", 500, 140), code("k", "zero-shot = baseline, not ceiling", 500, 270, { tone: "reason" })),
      [
        R("Telling near-identical categories apart is **fine-grained** recognition: bird species, SKUs (stock-keeping units, one product variant each), or defect types. It is a named CLIP weakness."),
        R("The interview signal is knowing the boundary: CLIP for few labels, open vocabulary and a fast start; a fine-tuned model for accuracy, localisation, counting or fine-grained calls.", [], YR("CLIP = jaldi ka baseline. Labels aa gaye, ya fine-grained kaam? Fine-tune karo.")),
      ], { source: "L15 P4 (KEY INSIGHT)" }),
    S("c16-watch", "watchout", "Watch out: lower τ does not fix a weakness",
      st(code("w1", "no labels → safest for certification ✗", 500, 120, { tone: "trap" }), code("w2", "lower τ → more conservative ✗", 500, 230, { tone: "trap" }),
        code("w3", "CLIP can count people per frame ✗", 500, 340, { tone: "trap" }), code("r", "count → detector · certify → fine-tune ✓", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Tempting answers: \"no labels makes it the safe choice\", or !!\"lower the temperature to make it more careful\"!!. Temperature only sharpens the softmax; it adds no knowledge the model lacks."),
        R("And counting people in a stadium feed needs a detector: CLIP cannot count or localise, so the answer to Practice P3(c) is \"neither alone\".", [appear("r")]),
      ], { source: "L15 worksheet MCQ 10; L15 P3(c)" }),
    S("c16-check", "check", "Check: 99% recall for a safety report",
      st(chip("d", "solder-joint defects", 500, 180), label("r", "99% recall required", 500, 270, { tone: "look" })),
      [R("A real Contest 2 question (3 marks).")],
      { check: {
        prompt: "A team wants to use CLIP zero-shot to certify solder-joint defects at 99% recall for a safety report. Labelled examples can be collected. What is the right judgement?",
        options: ["Use CLIP zero-shot: no labels makes it the safest choice", "Use CLIP with a lower temperature so it becomes more careful", "Do not rely on CLIP zero-shot: it is weak at fine-grained distinctions, and a fine-tuned model wins once labels exist", "Use CLIP with the bare word \"defect\" as the prompt"],
        answer: 2,
        why: "Defect types are fine-grained, a named CLIP weakness, and a safety certificate needs peak, auditable recall. Zero-shot is the baseline, not the ceiling: collect labels, fine-tune, and report recall on the critical class.",
        wrong: { 0: "Needing no labels makes it fast, not accurate; it is never a safety sign-off.", 1: "Temperature only sharpens the probabilities; it cannot add fine-grained knowledge.", 3: "Bare words are out of distribution, and wording cannot fix the fine-grained weakness." },
      }, source: C2(20) }),
    S("c16-exam", "exam", "Exam: three weaknesses, and the choice",
      st(text("a1", "Weak: counting/spatial · fine-grained · no localisation.", 500, 120, { w: 900 }),
        text("a2", "Also: prompt-sensitive; web bias (medical, industrial).", 500, 220, { w: 900, hidden: true }),
        text("a3", "Use: tag a changing catalogue, triage 50,000 photos tonight.", 500, 330, { w: 900, tone: "reason", hidden: true }),
        text("a4", "Not: certify defects at 99% recall; count people.", 500, 430, { w: 900, tone: "trap", hidden: true })),
      [
        R("Self-check S7 asks for three things CLIP is bad at; S8 for one task to use it on and one not to. [[Name three weaknesses, then one yes-task and one no-task with reasons]]."),
        R("Weaknesses: counting and spatial relations, near-identical classes, no localisation; also prompt-sensitive and web-biased.", [appear("a2")]),
        R("Yes: tagging a fast-changing catalogue or triaging unlabelled photos tonight. No: a safety-critical, near-identical defect call, or counting.", [appear("a3", "a4")]),
      ], { source: "L15 S7, S8, P3" }),
  ]);

// ===== c17 · CLIP in systems, L15 DECIDE =====
C("c17", "CLIP in real systems, and the L15 decision table",
  "Detect-then-match = open-vocabulary detection; CLIP as a triage baseline, never a diagnosis; the DECIDE table; CLIP's shared space feeds SAM naming, MLLMs and text-to-image diffusion.",
  [
    S("c17-why", "why", "CLIP rarely ships alone",
      st(box("clip", "CLIP", 500, 150, { w: 180 }), chip("a", "detector", 200, 330), chip("b", "fine-tuned model", 500, 330), chip("c", "human review", 800, 330)),
      [
        R("In real products, CLIP is rarely the whole system. It is the ==zero-label front end==, or the open-vocabulary brain, wired to other parts: a detector that finds objects, a fine-tuned model for the cases that matter most, and human review."),
        R("Two worksheet scenarios show the pattern: a retail shelf and a medical triage tool."),
      ], { source: "L15 P5 (hook)" }),
    S("c17-build", "build", "Scenario A: tag a shelf with no labels",
      st(chip("shelf", "shelf photo", 140, 120), box("det", "detector", 400, 120, { w: 180 }),
        chip("k1", "crop", 660, 80, H), chip("k2", "crop", 660, 170, H), box("clip", "CLIP + catalogue text", 500, 330, { w: 320, hidden: true }),
        label("m", "per-class precision, recall", 500, 430, { hidden: true }), label("w", "watch similar SKUs", 500, 490, { tone: "trap", hidden: true })),
      [
        R("Thousands of shelf photos, a text catalogue that changes weekly, no labels. CLIP cannot localise, so first a detector (L8) ==proposes a crop for each product==.", [arrow("shelf", "det"), appear("k1", "k2")]),
        R("Then CLIP names each crop by matching it against the catalogue descriptions as prompts.", [appear("clip"), arrow("k1", "clip"), arrow("k2", "clip")]),
        R("Measure per-class precision and recall (L7), and watch near-identical products. When one product needs high accuracy, collect labels and fine-tune (L11).", [appear("m", "w")]),
      ], { source: "L15 P5 (scenario A)" }),
    S("c17-build2", "build", "Scenario B: a triage baseline, not a diagnosis",
      st(chip("x", "chest X-ray", 160, 140), code("p", "\"a chest X-ray showing {finding}\"", 600, 140),
        code("t", "rough first-pass sort ✓", 500, 290, { tone: "reason", hidden: true }), code("d", "final decision-maker ✗", 500, 390, { tone: "trap", hidden: true }),
        code("f", "fine-tune on labelled scans; report recall", 500, 500, { hidden: true })),
      [
        R("A clinic has few labelled scans and wants a first-pass sort. CLIP zero-shot with domain prompts can give a ==triage baseline==.", [appear("t")]),
        R("Honest failure: CLIP's web training has few medical images, a distribution shift (L11), so accuracy is limited. It must not be the decision-maker.", [appear("d")]),
        R("Path forward: fine-tune on the labelled scans you have, and report recall on the critical class (L7).", [appear("f")]),
      ], { source: "L15 P5 (scenario B); L15 worksheet MCQ 10" }),
    S("c17-build3", "build", "The L15 decision table",
      tb("decide15", { hidden: ["labels, peak accuracy", "labels, peak accuracy:reach for", "count or localise", "count or localise:reach for", "species, SKUs, defects", "species, SKUs, defects:reach for", "zero-shot weak", "zero-shot weak:reach for"] }),
      [
        R("The L15 decision table. No labels and you need it now: CLIP zero-shot with class-name prompts. A vocabulary that keeps changing: ==just edit the prompts==."),
        R("Labels and peak accuracy: fine-tune. Counting or localising: a detector or segmenter, not CLIP alone. Species, SKUs, defects: fine-tune.", [appear("labels, peak accuracy", "labels, peak accuracy:reach for", "count or localise", "count or localise:reach for", "species, SKUs, defects", "species, SKUs, defects:reach for")]),
        R("Zero-shot weak: better prompts, an ensemble, domain words. The last two rows you know: to find then name, a detector proposes and CLIP names; bare words get wrapped as \"a photo of a {class}\".", [appear("zero-shot weak", "zero-shot weak:reach for")]),
      ], { source: "L15 DECIDE" }),
    S("c17-name", "name", "Name it: detect-then-match",
      st(code("d", "detect-then-match: detector crops, CLIP names", 500, 120), code("o", "= open-vocabulary detection", 500, 230, H),
        code("f", "→ SAM + CLIP · MLLM · text-to-image", 500, 360, { tone: "reason", hidden: true })),
      [
        R("A detector proposing crops and CLIP naming each one is **detect-then-match**. It is how open-vocabulary detection works.", [appear("o")]),
        R("Carry this forward: CLIP's shared space powers naming SAM's masks and the MLLM (multimodal large language model) in block 14, and the text conditioning of diffusion in block 15.", [appear("f")], YR("Pehle detector dhoondhe, phir CLIP naam de: detect-then-match.")),
      ], { source: "L15 P5 (carry forward)" }),
    S("c17-check", "check", "Check: the two stages",
      st(chip("s", "shelf photo", 300, 200), chip("c", "catalogue text", 700, 200)),
      [R("A worksheet MCQ on the shelf scenario.")],
      { check: {
        prompt: "For retail-shelf tagging with no labels, the L15 worksheet recommends detect-then-match. What are the two stages and the metric?",
        options: ["CLIP embeds the whole shelf; then a U-Net masks each product; Dice", "A detector proposes product crops; CLIP names each crop from the catalogue text; per-class precision and recall", "CLIP classifies the whole shelf; a tracker assigns IDs; tracking accuracy", "Contrast enhancement; then CLIP classifies the whole image; average precision"],
        answer: 1,
        why: "CLIP scores whole images and cannot localise, so a detector first finds each product, then CLIP names every crop by nearest catalogue prompt. Report per-class precision and recall, and watch near-identical SKUs.",
        wrong: { 0: "Whole-shelf CLIP cannot tell which product is where.", 2: "Tracking identities across video frames is not the naming task, and tracking accuracy is not a naming metric.", 3: "Contrast enhancement does not localise products; whole-image CLIP still cannot separate them." },
      }, source: "L15 worksheet MCQ 9" }),
    S("c17-exam", "exam", "Exam: design and defend (the wildlife NGO)",
      st(text("a1", "(a) CLIP zero-shot, \"a camera-trap photo of a {species}\".", 500, 110, { w: 900 }),
        text("a2", "Why: no labels, needed this month, list changes.", 500, 210, { w: 900, hidden: true }),
        text("a3", "(b) Label the 20 priority species, fine-tune; per-species recall.", 500, 310, { w: 900, hidden: true }),
        text("a4", "(c) Warn: similar species, night/blur shift; human review.", 500, 410, { w: 900, tone: "trap", hidden: true })),
      [
        R("Practice P4: 200,000 unlabelled camera-trap images, a changing list of 180 species. [[Answer in three parts: the first-pass system with why, the upgrade for priority species, and the failure mode]]."),
        R("First pass: zero-shot with camera-trap prompts, because there are no labels and the list changes. Upgrade: label and fine-tune the 20 species that matter.", [appear("a2", "a3")]),
        R("Warn up front about near-identical species and night or blurred shots. It is a first pass with human review.", [appear("a4")]),
      ], { source: "L15 P4 (official model answer); L15 worksheet MCQ 7" }),
  ]);

// ===== c18 · Recap and exam card =====
C("c18", "Recap and the exam card",
  "Contest 2 Q1, Q3, Q5, Q10, Q12, Q14, Q20, Q23; numericals: labelling years, 196/147/49, probe 7,690 or 15,380, cosine, τ-softmax loss, zero-shot softmax.",
  [
    S("c18-recap1", "recap", "Recap: foundation models (L14)",
      st(code("r1", "FM = scale + broad SSL data + adaptability", 500, 80), code("r2", "ViT: few priors, scales, patches = tokens", 500, 170),
        code("r3", "1,600 years to label → pretext task", 500, 260), code("r4", "MAE, DINO → dense · CLIP → zero-shot", 500, 350),
        code("r5", "collapse → negatives or EMA teacher", 500, 440), code("r6", "zero-shot → probe → LoRA → full", 500, 530)),
      [R("A foundation model is trained once at scale on broad, mostly unlabelled data and adapted cheaply. The ViT is its backbone. Labelling billions of images is impossible, so a pretext task makes the targets: MAE hides 75% of 196 patches, DINO makes views agree, CLIP matches captions. Agreement-only objectives collapse unless you add negatives or an EMA teacher. Adapt from the cheapest rung: a probe is 768 × classes + classes.")]),
    S("c18-recap2", "recap", "Recap: CLIP (L15) and your PDFs",
      st(code("r1", "dual encoder → shared space → cosine", 500, 80), code("r2", "N × N: diagonal up, N² − N down", 500, 170),
        code("r3", "÷ τ → softmax → loss −ln p", 500, 260), code("r4", "zero-shot: 5 steps, nearest prompt", 500, 350),
        code("r5", "\"a photo of a {class}\" (captions)", 500, 440), code("r6", "weak: count, near-identical, localise", 500, 530)),
      [R("CLIP's two encoders map images and text into one space; cosine scores a pair. Training pushes the diagonal of the N × N matrix up and the rest down; the pairing is the label. The loss divides by τ, softmaxes and takes −ln p. Zero-shot picks the nearest prompt. Prompts should look like captions. The finish screen links the Practice Bank, Coding Guide and Syllabus & Exam Guide PDFs.")]),
    S("c18-exam", "exam", "Exam card: what the paper asks from this block",
      st(code("x1", "1 mark: FM definition, family, CLIP label", 500, 90), code("x2", "2 marks: collapse, prompt wording, cosine", 500, 190, H),
        code("x3", "3 marks: CLIP vs fine-tune, why 75%", 500, 290, H), code("x4", "numericals: years, patches, probe, softmax", 500, 390, H),
        code("x5", "written: S1, S4, S6, S7; L15 S4, S5, S7", 500, 490, H)),
      [
        R("[[Contest 2 took 8 of its 25 questions from this block, and the instructor reuses questions]]. Learn Q1, Q3, Q5, Q10, Q12, Q14, Q20 and Q23 cold.", [appear("x2", "x3")]),
        R("Numericals: labelling years, hidden and visible patches, probe size and fraction, cosine, the τ-softmax loss and the zero-shot softmax. Show every step.", [appear("x4")]),
        R("Written answers come from the Self-checks: define a foundation model, the three families, collapse, the adaptation ladder, contrastive training, the five steps, CLIP's weaknesses.", [appear("x5")]),
      ], { source: "Contest 2; L14 and L15 Self-checks" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "foundation model": "A model trained once on broad data at large scale and adapted cheaply to many downstream tasks (Bommasani et al., 2021). Three properties: scale, broad self-supervised data, adaptability.",
  "self-supervised learning": "SSL: training on a task whose answers come from the data itself (hide part, predict it), so no human labels are needed.",
  "label efficiency": "An adapted foundation model reaches strong accuracy with far fewer labels of your own.",
  "inductive bias": "The assumptions a model holds before seeing data. CNNs: many (locality, same filter everywhere). ViTs: few.",
  "pretext task": "The made-up training task whose targets come from the data (e.g. predict hidden patches).",
  "downstream task": "The real task you care about later (classify tumours, segment coral).",
  "labelling bottleneck": "Hand-labelling billions of images is infeasible (about 1,600 person-years for 5 billion at 10 s each).",
  "masked image modelling": "Hide about 75% of an image's patches and predict them (MAE). Gives dense features.",
  "dense features": "Useful features at every pixel or patch, good for segmentation and retrieval.",
  "contrastive learning": "Pull matched pairs together and push mismatched pairs apart in the embedding space.",
  "zero-shot": "Recognising classes with no task-specific training, by matching the image to text descriptions.",
  "self-distillation": "Two augmented views of one image must agree, via a teacher–student pair (DINO).",
  "teacher–student": "Two copies of a network: the student learns to match the teacher's output on another view.",
  "representation collapse": "Winning an agreement-only objective by mapping every image to the same vector: low loss, useless features.",
  "negative pairs": "Mismatched pairs that must be pushed apart; they make collapse impossible in contrastive methods.",
  "stop-gradient": "No gradient flows into the teacher; its targets cannot be dragged towards collapse.",
  "invariance": "Features that do not change under crops, flips or colour shifts, which makes them robust.",
  "adaptation spectrum": "Zero-shot → linear probe → LoRA / adapters → full fine-tune: cost against flexibility. Start cheap.",
  "linear probe": "A small classifier head trained on frozen backbone features. Head = D × classes + classes.",
  "full fine-tune": "Train every weight of the model: most data and compute, top accuracy.",
  "representational alignment": "Bringing two representation spaces together so related things land near each other (CLIP: image ↔ its caption).",
  "shared embedding space": "The common D-dimensional space where matching images and texts land close together.",
  "open vocabulary": "The class list is free text chosen at test time, not fixed at training.",
  "image encoder": "CLIP's vision network (a ViT or CNN) mapping an image to a length-D vector.",
  "text encoder": "CLIP's language network (a transformer) mapping text to a length-D vector.",
  "dual encoder": "Separate image and text encoders that output vectors into one shared space.",
  "cosine similarity": "cos = (i · t) / (|i| |t|): the angle between two vectors, from −1 to +1.",
  "similarity matrix": "The N × N grid scoring every image in a batch against every caption.",
  "positive pair": "A correct (image, caption) pair on the diagonal of the similarity matrix.",
  "temperature": "τ: the scores are divided by τ before the softmax; a small τ sharpens it.",
  "prompt": "The text form of a class used for zero-shot matching, e.g. \"a photo of a {class}\".",
  "out of distribution": "Input unlike the training data; a bare class word is out of distribution for CLIP's text encoder.",
  "prompt engineering": "Wording prompts to match CLIP's caption style (plus domain words) for better accuracy.",
  "prompt ensembling": "Averaging several prompt templates per class.",
  "fine-grained": "Telling near-identical categories apart (species, SKUs, defect types); a CLIP weakness.",
  "detect-then-match": "A detector proposes crops and CLIP names each one: open-vocabulary detection.",
  "ViT": "Vision Transformer: splits an image into patches and processes them as tokens with attention (L13).",
  "CNN": "Convolutional neural network: built-in assumptions of locality and shared filters.",
  "SSL": "Self-supervised learning.",
  "MAE": "Masked Autoencoder: masked image modelling, hiding about 75% of patches.",
  "CLIP": "Contrastive Language–Image Pre-training: a dual encoder trained on web image–caption pairs.",
  "DINO": "Self-distillation with no labels: teacher–student training where two views must agree.",
  "SimCLR": "Simple framework for Contrastive Learning of visual Representations: contrastive with negatives.",
  "BYOL": "Bootstrap Your Own Latent: self-distillation with an EMA teacher, no negatives.",
  "EMA": "Exponential moving average: the teacher's weights are a slow running average of the student's.",
  "LoRA": "Low-Rank Adaptation: train a few small added weight matrices instead of the whole model.",
  "InfoNCE": "Info Noise-Contrastive Estimation: the temperature-scaled softmax contrastive loss, −ln p(true pair).",
  "SKU": "Stock-keeping unit: one specific product variant in a catalogue.",
  "SAM": "Segment Anything Model: promptable, class-agnostic segmentation (block 14).",
  "MLLM": "Multimodal large language model: a language model that also reads images (block 14).",
  "FM": "Foundation model.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

// drop null stage items (guards above)
for (const c of concepts) for (const s of c.scenes) if (s.stage.kind === "elements") s.stage.items = s.stage.items.filter(Boolean);

const walk = { version: 2, title: "L14–L15 · Foundation models and CLIP", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
export { NXN, LS };
