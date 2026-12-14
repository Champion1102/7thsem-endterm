// Generates walk.json for Computer Vision block 15, L18 · Making images from noise (walkthrough v2).
// Edit this file, then run:  node lessons/cv-15-diffusion/build_walk.mjs
// and check with:            node lessons/cv-15-diffusion/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: sources/cv/worksheet-notes/L18.md (the L18
// worksheet, internally "Worksheet 17"), sources/cv/portal/CV_portal_questions.md (Contest 2 Q8, Q13,
// Q24, Q25) and the L18 worksheet MCQs (sources/cv/portal/cv_lecture_18_mcqs.csv).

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
const copy = (id, to, as) => ({ do: "copy", id, to, as });
const YR = (s) => "Yaad rakho: " + s;

// ---------- the numbers (verify_walk.mjs recomputes all of them) ----------
const f2 = (v) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);
const X0 = [[0, 1, 0], [1, 1, 1], [0, 1, 0]];
const NOISE = [[0.5, -1.2, 0.3], [-0.7, 0.9, -0.4], [1.1, -0.2, -0.9]];
const ABAR = [1, 0.81, 0.36, 0.04, 0];
const xt = (ab, x0, n) => Math.sqrt(ab) * x0 + Math.sqrt(1 - ab) * n;
const grid = (k) => X0.map((row, r) => row.map((v, c) => f2(xt(ABAR[k], v, NOISE[r][c]))));

// ---------- tables ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
T("decide", ["Reach for"], [
  ["Text → image", "text-conditioned diffusion"],
  ["Rare class, few images", "augment, test on real"],
  ["Replace one region", "inpainting + SAM mask"],
  ["Keep layout, new style", "img2img or ControlNet"],
  ["Ignores the prompt", "raise guidance weight w"],
  ["Too slow", "DDIM / distilled model"],
  ["Pixels too costly", "latent diffusion"],
  ["Image as evidence", "do NOT use diffusion"],
  ["Did synthetic help?", "real held-out metric"],
], { corner: "Situation" });
const DROWS = tables.decide.rows.map((r) => r.head);
const rowIds = (...heads) => heads.flatMap((h) => [h, `${h}:Reach for`]);

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "L18 worksheet";

// ===== c01 · From recognising images to making them =====
C("c01", "From recognising images to making them",
  "Written S1: generation models what real images look like so it can sample new ones; diffusion turns one impossible leap into many small denoising steps.",
  [
    S("c01-why", "why", "Reverse the arrow",
      st(chip("img", "photo", 130, 150), box("cls", "model", 450, 150, { w: 160 }), chip("lab", "label: cat", 790, 150),
        chip("txt", "\"X-ray, small nodule\"", 230, 400, H), box("q", "?", 560, 400, { w: 120, tone: "look", hidden: true }), chip("new", "new image", 820, 400, H)),
      [
        R("Since L1, every model did one job: an image goes in, meaning comes out. A label, a box, a mask. The photo already existed; the model only described it.", [arrow("img", "cls"), arrow("cls", "lab")]),
        R("Now turn the arrow around. Given only the words \"a chest X-ray with a small nodule in the upper left lobe\", ==produce a realistic image that did not exist a moment ago==. ++Nothing to describe: the model must invent every pixel.++", [appear("txt", "q", "new"), arrow("txt", "q"), arrow("q", "new")]),
      ], { source: `${W} Part 1 (hook)` }),
    S("c01-pic", "picture", "Picture it: a sculptor chipping stone",
      st(box("rock", "rough block", 200, 260, { w: 220 }), box("mid", "rough shape", 500, 260, { w: 220 }), box("done", "statue", 800, 260, { w: 220 }),
        label("l1", "one tiny chip at a time", 500, 370, { tone: "reason", hidden: true })),
      [
        R("A sculptor never makes a statue in one blow. One giant swing would only smash the stone. Instead they ==remove a tiny chip, look, and remove another==.", [arrow("rock", "mid")]),
        R("Thousands of small, easy chips turn a rough block into a face. ++Each chip is simple; only the long chain of them is impressive.++ Hold on to this picture: the new model will \"chip away\" noise the same way.", [arrow("mid", "done"), appear("l1")]),
      ], { source: `${W} Part 1 (new analogy)` }),
    S("c01-build", "build", "One impossible leap, or many easy steps",
      st(chip("n0", "static", 110, 160), chip("leap", "photo", 890, 160), label("hard", "one leap: impossibly hard", 500, 110, { tone: "trap", hidden: true }),
        chip("s0", "static", 110, 380), chip("s1", "less fuzzy", 320, 380, H), chip("s2", "blurry shape", 560, 380, H), chip("s3", "photo", 840, 380, H),
        label("easy", "each step: remove a little noise", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Start from pure TV static: random noise. Jumping from static to a sharp photo in one step would mean ==learning every detail of every real image at once==.", [arrow("n0", "leap"), appear("hard")]),
        R("Instead, learn something tiny: turn a slightly noisy picture into a slightly cleaner one. That is a much easier job.", [appear("s1"), arrow("s0", "s1")]),
        R("Repeat it. Each step removes a little more noise, and a shape slowly appears.", [appear("s2"), arrow("s1", "s2")]),
        R("After enough steps a clean, brand-new image is left. ++One impossible leap became many small, easy steps.++", [appear("s3", "easy"), arrow("s2", "s3")]),
      ], { source: `${W} Part 1 (breakthrough idea)` }),
    S("c01-name", "name", "Name it: generative, discriminative, diffusion",
      st(code("d", "image → label: discriminative", 500, 120), code("g", "noise → new image: generative", 500, 230, H),
        code("df", "diffusion = denoise a little, repeat", 500, 350, H), label("mirror", "the course run backwards", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Everything so far was a **discriminative model**: \"given an image, what is the label\". It only needs a ==decision boundary==."),
        R("A **generative model** learns what real images look like, well enough to sample brand-new ones.", [appear("g")]),
        R("A **diffusion model** is a generative model that removes a little noise, again and again, from pure noise to an image. ++The course in reverse.++", [appear("df", "mirror")], YR("discriminative = image se label; generative = naya image banao. Diffusion = thoda thoda noise hatao.")),
      ], { source: `${W} Part 1, Key terms` }),
    S("c01-watch", "watchout", "Watch out: generating is harder than classifying",
      st(code("t", "generator = classifier run backwards ✗", 500, 140, { tone: "trap" }),
        code("c", "classifier: a boundary is enough", 500, 270, H), code("g", "generator: the whole image structure", 500, 380, H)),
      [
        R("A tempting thought: \"a generative model is just a classifier run backwards\". !!No: they need very different knowledge.!!", [appear("c")]),
        R("A classifier can ignore most of the picture. To say \"cat\" it only needs the few features that separate cats from dogs. A generative model must get ++every pixel, texture and shape consistent++, or the result looks fake. That is why the problem is split into many small steps.", [appear("g")]),
      ], { source: `${W} Reflect (Part 1)` }),
    S("c01-check", "check", "Check: what is the real difference?",
      st(code("a", "discriminative: image → label", 500, 200), code("b", "generative: ? → new image", 500, 320)),
      [R("A worksheet question on the two kinds of model. Choose the core difference.")],
      { check: {
        prompt: "Until now, models took an image in and produced a label, a box or a mask. Diffusion reverses that direction. What is the core difference between the discriminative models built so far and a generative model like diffusion?",
        options: [
          "A discriminative model needs a decision boundary between classes, while a generative model must capture the full structure of what real images look like, well enough to sample brand-new ones",
          "A discriminative model needs more training data, while a generative model can be trained with a handful of labelled examples",
          "A generative model still needs a fixed set of classes, but it outputs a probability instead of a label",
          "The two must use completely different network architectures that can never be shared",
        ],
        answer: 0,
        why: "Discriminative models only separate labels, so a boundary is enough and most image detail can be ignored. A generative model must learn the whole structure of natural images to produce new, coherent ones, which is far harder; diffusion makes it tractable with many small denoising steps.",
        wrong: {
          1: "The worksheet makes no such data claim; generative models trained on images need large image collections.",
          2: "A diffusion model has no class list at all; it models what images look like.",
          3: "Architectures are shared: the denoiser you will meet is the same kind of network used for segmentation.",
        },
      }, source: `${W} MCQ 1` }),
    S("c01-exam", "exam", "Exam: write the S1 answer",
      st(text("a1", "Recognition (discriminative): image → label, box or mask.", 500, 90, { w: 900 }),
        text("a2", "Generation (generative): model real images, sample new ones.", 500, 190, { w: 900, hidden: true }),
        text("a3", "Diffusion: learn to remove a little noise; repeat from pure noise.", 500, 290, { w: 900, hidden: true }),
        text("a4", "Example: text \"X-ray with a nodule\" → a new realistic image.", 500, 390, { w: 900, hidden: true }),
        text("a5", "Trade-off: far harder to learn than a boundary; many slow steps.", 500, 490, { w: 900, tone: "trap", hidden: true })),
      [
        R("Self-check S1: \"How does generation differ from recognition, and what is the core diffusion idea?\" [[Answer in four parts: definition, how it works, example, trade-off]]. Start with recognition."),
        R("Then generation: it must model what real images look like.", [appear("a2")]),
        R("The core idea: never leap; remove a little noise, many times.", [appear("a3")]),
        R("Add an example and the cost: a generator learns the whole image structure, and one image needs many steps.", [appear("a4", "a5")]),
      ], { source: `${W} Self-check S1` }),
  ]);

// ===== c02 · The forward process =====
const gridEls = (k, prefix = "p") => X0.flatMap((row, r) => row.map((_, c) => chip(`${prefix}${r}${c}`, grid(k)[r][c], 130 + c * 130, 170 + r * 90)));
const gridSet = (k, prefix = "p") => X0.flatMap((row, r) => row.map((_, c) => set(`${prefix}${r}${c}`, grid(k)[r][c])));
const wts = (k) => [set("ws", `signal × ${Math.sqrt(ABAR[k]).toFixed(2)}`), set("wn", `noise × ${Math.sqrt(1 - ABAR[k]).toFixed(2)}`)];
C("c02", "The forward process: adding noise",
  "Contest 2 Q8: the forward process is a fixed schedule that adds Gaussian noise; nothing is learned. It exists to make free training pairs.",
  [
    S("c02-why", "why", "Where do the practice pairs come from?",
      st(chip("noisy", "noisy picture", 200, 250), box("net", "cleaner net", 500, 250, { w: 200 }), chip("clean", "cleaner picture", 820, 250),
        label("need", "needs (noisy, clean) pairs", 500, 380, { tone: "look", hidden: true })),
      [
        R("We want a network that turns a noisy picture into a slightly cleaner one. To train it, we need many examples of ==a noisy picture together with its cleaner version==.", [arrow("noisy", "net"), arrow("net", "clean"), appear("need")]),
        R("Nobody owns millions of naturally noisy photos with clean twins. The trick: ++take clean photos and add the noise ourselves++. Then we know exactly what was added, so every pair comes for free.", []),
      ], { source: `${W} Part 2` }),
    S("c02-build", "build", "A 3 × 3 picture slowly turns into static",
      st(gridEls(0), label("cap", "step 0", 260, 80),
        code("ws", "signal × 1.00", 720, 200, { tone: "reason" }), code("wn", "noise × 0.00", 720, 300, { tone: "trap" }),
        label("noiselab", "noise pattern: fixed for clarity", 720, 420, { tone: "muted" })),
      [
        R("A tiny 3 × 3 picture: a plus sign, 1 white and 0 black. Step 0 is the clean picture: no noise yet."),
        R("Step 1: shrink the picture (× 0.90) and mix in random noise (× 0.44). The plus is still clear.", [gridSet(1), wts(1), set("cap", "step 1")]),
        R("Step 2: signal × 0.60, noise × 0.80. Now ==noise outweighs signal==; the plus fades.", [gridSet(2), wts(2), set("cap", "step 2")]),
        R("Step 3: signal × 0.20, noise × 0.98. A ghost of the shape.", [gridSet(3), wts(3), set("cap", "step 3")]),
        R("Last step: signal × 0, noise × 1. ++Pure noise++; the picture is gone. Nothing was learned: we followed a fixed recipe.", [gridSet(4), wts(4), set("cap", "last step")]),
      ], { source: `${W} Part 2 (new 3 × 3 example)` }),
    S("c02-name", "name", "Name it: forward process, Gaussian noise, timestep",
      st(code("n1", "step t = 1, 2, …, T", 500, 100), code("n2", "fixed recipe, nothing learned", 500, 210, H),
        code("n3", "makes (noisy, noise) training pairs", 500, 320, H), code("n4", "at t = T: pure noise", 500, 430, H)),
      [
        R("The noise we mix in is **Gaussian noise**: random numbers from the bell-shaped (normal) curve. Each stage is a **timestep** t, from 1 up to T (often about 1,000)."),
        R("Running these steps from a clean image to pure noise is the **forward process**. It follows a fixed **noise schedule**; nothing in it is learned.", [appear("n2", "n4")]),
        R("Its purpose: it defines the training pairs. For any image and any t we know the noisy version and the exact noise added.", [appear("n3")], YR("forward process = noise daalna, fixed recipe, kuch seekhna nahi.")),
      ], { source: `${W} Part 2, Key terms` }),
    S("c02-watch", "watchout", "Watch out: the forward process is not learned",
      st(code("t1", "forward = learned encoder ✗", 500, 120, { tone: "trap" }), code("t2", "humans label the noise level ✗", 500, 230, { tone: "trap", hidden: true }),
        code("r", "forward = fixed Gaussian schedule ✓", 500, 380, { tone: "reason", hidden: true }), code("r2", "learned part = the noise remover", 500, 490, H)),
      [
        R("Students often mix up the two directions. Near miss: \"the forward process is a network that learns to compress the image\". !!Nothing about adding noise is learned.!!", [appear("t2")]),
        R("Another near miss: \"someone labels how noisy each image is\". No labels are needed: we chose the noise, so we know it.", [appear("r")]),
        R("The ++only learned part is the network that removes noise++, which you meet next.", [appear("r2")]),
      ], { source: "Contest 2 Q8 (distractors); L18 worksheet MCQ 2" }),
    S("c02-check", "check", "Check: Contest 2 Q8",
      st(code("a", "clean image → … → pure noise", 500, 250)),
      [R("A real Contest 2 question (1 mark). The portal gives the stem and the answer; the options are rebuilt.")],
      { check: {
        prompt: "In a diffusion model, what is the forward process?",
        options: [
          "A learned encoder that compresses the image step by step",
          "A fixed schedule that adds Gaussian noise; nothing is learned",
          "A discriminator that judges how noisy each image is",
          "The learned network that removes noise one step at a time",
        ],
        answer: 1,
        why: "The forward process destroys a real image with Gaussian noise over T timesteps on a fixed schedule. Nothing in it is learned; its job is to create free training pairs (the noisy image and the exact noise added) for the network that learns the other direction.",
        wrong: {
          0: "Adding noise needs no learned parameters; a compressing encoder belongs to latent diffusion, which is a separate idea.",
          2: "There is no discriminator in diffusion; judging real versus fake is the adversarial setup diffusion avoids.",
          3: "Removing noise is the opposite direction, and that is the part that is learned.",
        },
      }, source: "Contest 2 Q8 (stem and answer from the portal; options reconstructed)" }),
    S("c02-exam", "exam", "Exam line: the forward process",
      st(code("e1", "forward: fixed, adds Gaussian noise", 500, 180), code("e2", "t = 1 … T, pure noise at T", 500, 300, H), code("e3", "purpose: free training pairs", 500, 420, H)),
      [
        R("For a 1-mark MCQ, look for the words fixed, Gaussian noise and nothing learned. Reject any option with a discriminator or a learned encoder.", [appear("e2")]),
        R("[[In a written answer say: the forward process is a fixed, unlearned schedule that adds Gaussian noise over T steps, and it supplies the training pairs]].", [appear("e3")]),
      ], { source: "Contest 2 Q8; L18 Self-check S2" }),
  ]);

// ===== c03 · The closed form for x_t =====
C("c03", "Jumping to any step: the closed form for x_t",
  "Written S2 and numericals: x_t = √ᾱ_t·x_0 + √(1 − ᾱ_t)·noise. Take both square roots first, multiply, add (0.8, 0.36, 0.5 → 0.88).",
  [
    S("c03-why", "why", "Adding noise 700 times is slow",
      st(chip("img", "clean image", 140, 200), chip("t", "random t = 700", 450, 200), chip("slow", "700 noise steps?", 800, 200, { tone: "trap" }),
        chip("fast", "one formula", 800, 400, { tone: "reason", hidden: true })),
      [
        R("Training picks a ==random step for every image==: step 3 for one photo, step 700 for the next. To build the noisy input at step 700, must we add noise 700 times, one step after another?", [arrow("img", "t"), arrow("t", "slow")]),
        R("That would make each training example up to a thousand times slower. Luckily the steps can be ++collapsed into one formula++ that jumps straight to any step.", [appear("fast"), arrow("t", "fast")]),
      ], { source: `${W} Reflect (Part 2)` }),
    S("c03-build1", "build", "Build the formula piece by piece",
      st(code("f0", "x_t =", 110, 120), code("f1", "√keep · x_0", 310, 120, H), code("f2", "+", 460, 120, H), code("f3", "√(1 − keep) · noise", 680, 120, H),
        label("l1", "clean picture, shrunk", 310, 190, H), label("l2", "random noise, grown", 680, 190, H),
        code("k1", "early: keep ≈ 1 → mostly picture", 500, 330, H), code("k2", "late: keep ≈ 0 → mostly noise", 500, 440, H)),
      [
        R("Start with what we want: x_t, the noisy picture at step t. Here x_0 means the clean picture at step 0."),
        R("Call ++keep++ the share of the picture that survives to step t. The first piece is the clean picture scaled by √keep.", [appear("f1", "l1")]),
        R("Add the second piece: random noise scaled by √(1 − keep). The two weights always balance.", [appear("f2", "f3", "l2")]),
        R("Early on keep is near 1, so x_t is ==mostly picture==. Late, keep is near 0, so it is mostly noise.", [appear("k1", "k2")]),
      ], { source: `${W} Part 2 (closed form)` }),
    S("c03-build2", "build", "Fill in one pixel: 0.8, keep 0.36, noise 0.5",
      st(code("g", "x_0 = 0.8 · keep = 0.36 · noise = 0.5", 500, 80),
        code("r1", "√0.36 = 0.6", 270, 190, H), code("r2", "√(1 − 0.36) = √0.64 = 0.8", 690, 190, H),
        code("m", "x_t = 0.6 × 0.8 + 0.8 × 0.5", 500, 310, H), code("s", "= 0.48 + 0.40 = 0.88", 500, 410, { tone: "look", hidden: true }),
        code("why", "noise weight 0.8 > signal 0.6", 500, 510, { tone: "reason", hidden: true })),
      [
        R("The worksheet's pixel: a clean value of 0.8, keep = 0.36 at this step, and a noise sample of 0.5."),
        R("First the two square roots. √0.36 = 0.6. And √(1 − 0.36) = √0.64 = 0.8.", [appear("r1", "r2")]),
        R("Multiply each weight by its partner: 0.6 × 0.8 for the picture, 0.8 × 0.5 for the noise.", [appear("m")]),
        R("Add: 0.48 + 0.40 = ==0.88==. The noise weight (0.8) beats the signal weight (0.6), so ++this pixel is already mostly noise++.", [appear("s", "why")]),
      ], { source: `${W} Part 2 worked example` }),
    S("c03-name", "name", "Name it: ᾱ_t and the closed form",
      st(code("f", "x_t = √ᾱ_t · x_0 + √(1 − ᾱ_t) · noise", 500, 100, H),
        code("a", "ᾱ_t near 1 early, near 0 late", 500, 220, H), code("b", "t → T: √ᾱ_t → 0, pure noise", 500, 320, H),
        code("c", "t → 0: √ᾱ_t → 1, the clean image", 500, 420, H)),
      [
        R("The keep share has an exam name: **ᾱ_t**, read \"alpha-bar t\", the how-much-signal-survives factor of the schedule.", [appear("f")]),
        R("The one-shot formula is the **closed form** of the forward process. It ==jumps straight to any t== in a single calculation.", [appear("a")]),
        R("As t grows toward T, √ᾱ_t heads to 0 and x_t becomes pure noise. As t goes to 0 it heads to 1, giving the clean image. ++This is why training can pick any random t cheaply.++", [appear("b", "c")], YR("pehle dono square root, phir multiply, phir add.")),
      ], { source: `${W} Part 2, Key terms` }),
    S("c03-watch", "watchout", "Watch out: three arithmetic slips",
      st(code("ok", "0.6 × 0.8 + 0.8 × 0.5 = 0.88 ✓", 500, 90, { tone: "reason" }),
        code("s1", "0.36 × 0.8 + 0.64 × 0.5 = 0.608 ✗", 500, 200, { tone: "trap", hidden: true }),
        code("s2", "0.6 × 0.8 = 0.48, stop ✗", 500, 310, { tone: "trap", hidden: true }),
        code("s3", "0.6 + 0.8 = 1.4 ✗", 500, 420, { tone: "trap", hidden: true })),
      [
        R("Slip one: !!forgetting the square roots!!. Using 0.36 and 0.64 directly gives 0.608, a wrong answer that looks believable.", [appear("s1")]),
        R("Slip two: computing only the signal term and stopping at 0.48. The noise term is half the formula.", [appear("s2")]),
        R("Slip three: adding the two roots, 0.6 + 0.8 = 1.4. The roots are weights; ++each must multiply its own partner++ before you add.", [appear("s3")]),
      ], { source: `${W} MCQ 3 (distractors)` }),
    S("c03-check", "check", "Check: compute x_t",
      st(code("f", "x_t = √ᾱ_t · x_0 + √(1 − ᾱ_t) · noise", 500, 200), code("g", "x_0 = 0.5 · ᾱ_t = 0.36 · noise = 1.0", 500, 320)),
      [R("A worksheet MCQ, typed. Take the roots, multiply, add.")],
      { check: {
        prompt: "Using x_t = √ᾱ_t · x_0 + √(1 − ᾱ_t) · noise, compute x_t for x_0 = 0.5, ᾱ_t = 0.36 and noise = 1.0.",
        answer: "1.1",
        why: "√0.36 = 0.6 and √(1 − 0.36) = √0.64 = 0.8. So x_t = 0.6 × 0.5 + 0.8 × 1.0 = 0.3 + 0.8 = 1.1. The options on the worksheet were 0.3 (signal only), 0.8 (the noise weight alone), 1.1 and 1.4 (the two roots added).",
        wrong: { "0.3": "That is only the signal term 0.6 × 0.5; add the noise term 0.8 × 1.0.", "1.4": "That adds the two roots; use them as weights instead.", "0.8": "That is just √(1 − ᾱ_t), one weight, not the result." },
      }, source: `${W} MCQ 3` }),
    S("c03-exam", "exam", "Exam: S2, then one for you",
      st(text("a1", "x_t = √ᾱ_t · x_0 + √(1 − ᾱ_t) · noise", 500, 70, { w: 900 }),
        text("a2", "x_0 clean image; ᾱ_t signal kept (≈1 early, ≈0 late); noise Gaussian", 500, 150, { w: 900, hidden: true }),
        text("a3", "Fixed, not learned; jumps to any t in one shot", 500, 230, { w: 900, hidden: true }),
        code("p", "P1: 0.8 × 0.5 + 0.6 × 1.0 = ?", 500, 340, H), code("pa", "= 0.4 + 0.6 = 1.0", 500, 430, { tone: "look", hidden: true }),
        code("s3", "S3: 0.5 × 0.6 + 0.866 × 0.4 = 0.646", 500, 520, H)),
      [
        R("Self-check S2: \"Write the forward-process equation and say what each term does.\" [[Write the equation, then one line per symbol, then the fact that it is fixed and jumps to any t]]."),
        R("Each symbol, in words. Then: fixed, not learned, one shot.", [appear("a2", "a3")]),
        R("Practice P1: x_0 = 0.5, ᾱ_t = 0.64, noise = 1.0. The roots are 0.8 and 0.6. Try it before the next line.", [appear("p")]),
        R("0.4 + 0.6 = 1.0. Self-check S3 (ᾱ_t = 0.25) gives 0.646: already noise-dominated.", [appear("pa", "s3")]),
      ], { source: `${W} Self-check S2, S3; Practice P1` }),
  ]);

// ===== c04 · Reverse process and noise-prediction training =====
C("c04", "Learning to remove noise: the training objective",
  "Contest 2 Q13: predict the added noise; the loss is MSE against the true noise. The denoiser is the U-Net, and training is stable because there is no adversarial game.",
  [
    S("c04-why", "why", "Now learn the other direction",
      st(chip("a", "noisy x_t", 180, 250), box("net", "?", 500, 250, { w: 140, tone: "look" }), chip("b", "slightly cleaner", 820, 250)),
      [
        R("We can now make a noisy x_t at any step in one shot. What we really want is the opposite: ==a network that takes x_t and makes it a little cleaner==.", [arrow("a", "net"), arrow("net", "b")]),
        R("If it can undo one step reliably, we can chain it from pure noise down to a clean image. But what exactly should it output, and how do we score it? ++The answer turns out to be surprisingly simple.++", []),
      ], { source: `${W} Part 2–3` }),
    S("c04-build1", "build", "One training step, built in front of you",
      st(chip("i", "real image", 130, 90), chip("t", "random t", 130, 190), chip("e", "random noise", 130, 290),
        box("mk", "make x_t", 420, 190, { w: 160 }), box("un", "U-Net", 660, 190, { w: 140 }),
        chip("pred", "predicted noise", 660, 360, H), chip("true", "true noise", 280, 450, H),
        code("loss", "loss = average of (pred − true)²", 560, 540, H)),
      [
        R("Pick three random things: a real image, a step t, and a noise sample. Use the one-shot formula to make the noisy x_t.", [arrow("i", "mk"), arrow("t", "mk"), arrow("e", "mk")]),
        R("Give x_t and t to the network, a U-Net (the U-shaped encoder–decoder you meet properly next). Its job: ==guess the noise that was added==.", [arrow("mk", "un"), appear("pred"), arrow("un", "pred")]),
        R("We know the true noise, because we added it ourselves.", [appear("true"), arrow("e", "true")]),
        R("Score the guess: square each difference between predicted and true noise and take the average. ++Training lowers this number++, over millions of random images, steps and noise samples.", [appear("loss")]),
      ], { source: `${W} Part 3` }),
    S("c04-build2", "build", "The network is the U-Net from L10",
      st(box("enc", "encoder ↓", 250, 200, { w: 180 }), box("dec", "decoder ↑", 750, 200, { w: 180 }), label("skip", "skip connections", 500, 150),
        chip("old", "L10 output: a mask", 500, 380), chip("newo", "now: a noise image", 500, 470, { tone: "look", hidden: true }),
        chip("tin", "+ timestep t", 250, 320, H)),
      [
        R("Which network? The U-Net (the U-shaped encoder–decoder with skip connections) from L10. There it labelled every pixel and output a mask.", [arrow("enc", "dec")]),
        R("Here the same U-Net outputs ==a noise image==, one predicted noise value per pixel, the same size as the input.", [appear("newo"), tone("muted", "old")]),
        R("It also receives t, so it knows ++how much noise to expect++: a little at step 5, a lot at step 900. The network built to label pixels now cleans them.", [appear("tin")]),
      ], { source: `${W} Part 3 (U-Net callback)` }),
    S("c04-name", "name", "Name it: reverse process, noise prediction, MSE",
      st(code("r", "reverse: t = T → 0, learned", 500, 110), code("o", "target = the added noise", 500, 230, H),
        code("m", "MSE(pred, true noise)", 500, 350, H), code("u", "denoiser = U-Net with t as input", 500, 470, H)),
      [
        R("Undoing the noise step by step, from t = T down to 0, is the **reverse process**. Unlike the forward process, ==it is learned==."),
        R("Training the network to output the added noise is the **noise-prediction objective**. The score is the MSE (mean squared error): the average of the squared differences.", [appear("o", "m")]),
        R("That is the whole training recipe: random image, random t, random noise, predict the noise, MSE. ++The denoiser is the L10 U-Net++ with t fed in.", [appear("u")], YR("U-Net noise guess karta hai; loss = MSE (predicted vs true noise).")),
      ], { source: `${W} Part 3, Key terms` }),
    S("c04-watch", "watchout", "Watch out: why this trains so calmly",
      st(code("gan", "GAN: two networks fight", 500, 110, { tone: "trap" }), code("gan2", "target moves as the rival learns", 500, 210, { tone: "trap", hidden: true }),
        code("dif", "noise prediction: fixed known target", 500, 350, { tone: "reason", hidden: true }), code("dif2", "plain regression → stable", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Before diffusion, the famous image makers were GANs (generative adversarial networks): a generator tries to fool a discriminator that tries to catch fakes.", [appear("gan2")]),
        R("!!Their target keeps moving!!: as one network improves, the other's job changes, and training often collapses.", []),
        R("Noise prediction is ordinary regression. For each example the target, the noise we added, is ++known and fixed++. No rival, no balance to hold, so it trains like normal supervised learning. A wrong answer says diffusion is \"adversarial\".", [appear("dif", "dif2")]),
      ], { source: `${W} Reflect (Part 3)` }),
    S("c04-check", "check", "Check: Contest 2 Q13",
      st(chip("x", "x_t, t", 250, 250), box("u", "U-Net", 520, 250, { w: 140 }), chip("o", "output = ?", 790, 250)),
      [R("A real Contest 2 question (2 marks). Stem and answer from the portal; options rebuilt.")],
      { check: {
        prompt: "What is the training objective of a diffusion model?",
        options: [
          "Fool a discriminator into accepting generated images as real",
          "Predict the added noise, with an MSE loss against the true noise",
          "Classify each noisy image into its original class",
          "Maximise the similarity between each image and its caption",
        ],
        answer: 1,
        why: "Pick a random image, timestep and noise, build x_t, and train the U-Net to output the noise that was added. The loss is the mean squared error between predicted and true noise: plain regression with a fixed target, which is why diffusion trains stably.",
        wrong: {
          0: "That is the adversarial GAN objective, which diffusion avoids.",
          2: "Diffusion is generative; it never classifies the image.",
          3: "Image–caption similarity is a contrastive matching objective, not the denoiser's training loss.",
        },
      }, source: "Contest 2 Q13 (stem and answer from the portal; options reconstructed)" }),
    S("c04-exam", "exam", "Exam: write the S4 answer",
      st(text("a1", "Objective: predict the added noise.", 500, 90, { w: 900 }),
        text("a2", "Random image, t, noise → x_t → U-Net → predicted noise.", 500, 190, { w: 900, hidden: true }),
        text("a3", "Loss = MSE(predicted, true noise); no adversarial game.", 500, 290, { w: 900, hidden: true }),
        text("a4", "Network: L10 U-Net, outputs a noise image, t as input.", 500, 390, { w: 900, hidden: true }),
        text("a5", "Stable like regression; target known and fixed.", 500, 490, { w: 900, tone: "reason", hidden: true })),
      [
        R("Self-check S4: \"What is the training objective, and which network denoises?\" [[Give the objective, the four-step recipe, the loss, then name the U-Net callback]]."),
        R("The recipe and the loss.", [appear("a2", "a3")]),
        R("The network: the encoder–decoder with skip connections from L10, now predicting noise and told the timestep.", [appear("a4")]),
        R("Finish with why it matters: stable training, because the target never moves.", [appear("a5")]),
      ], { source: `${W} Self-check S4; Reflect (Part 3)` }),
  ]);

// ===== c05 · Sampling: DDPM vs DDIM =====
C("c05", "Sampling: the loop, and DDPM vs DDIM",
  "Each step is one U-Net pass, so steps = cost: DDPM ≈ 1,000 steps, DDIM 20–50. At 25 ms a step: 25 s vs 1.25 s, 20× faster.",
  [
    S("c05-why", "why", "Trained. Now make a picture",
      st(chip("z", "pure noise", 200, 250), box("u", "trained U-Net", 520, 250, { w: 220 }), chip("img", "new image?", 840, 250, { tone: "look" })),
      [
        R("The network can guess the noise in any noisy picture. How do we turn that skill into ==a brand-new image==?", [arrow("z", "u"), arrow("u", "img")]),
        R("Start from pure random noise, exactly like the last step of the forward process. Then ask the network, again and again, to clean it a little. ++The order runs backwards++: from the last step down to step 0.", []),
      ], { source: `${W} Part 3` }),
    S("c05-build1", "build", "The loop, one pass at a time",
      st(chip("a", "x_T", 110, 150), chip("b", "x_T−1", 290, 150), chip("c", "x_T−2", 490, 150), chip("d", "…", 650, 150), chip("e", "x_0", 830, 150),
        code("step", "predict noise → subtract a bit", 500, 300), code("cnt", "U-Net passes: 0", 500, 420, { tone: "look" })),
      [
        R("Start at x_T, pure noise. The U-Net predicts its noise; we subtract a step's worth and get x_T−1, slightly cleaner.", [trace("a", "b"), set("cnt", "U-Net passes: 1")]),
        R("Repeat on x_T−1 to get x_T−2. Each arrow is one full U-Net pass.", [trace("b", "c"), set("cnt", "U-Net passes: 2")]),
        R("Keep going all the way down to step 0. With T = 1,000 that means ==1,000 passes== for one picture.", [trace("c", "d", "e"), set("cnt", "U-Net passes: 1,000")]),
        R("Out comes a fresh image that never existed. ++The number of steps is the number of U-Net passes, so it directly sets the cost.++", [mark("e")]),
      ], { source: `${W} Part 3 (sampling)` }),
    S("c05-build2", "build", "Count the cost: 1,000 steps vs 50",
      st(code("u", "one U-Net step = 25 ms", 500, 80),
        box("b1", "1,000 × 25 = 25,000 ms = 25 s", 500, 200, { w: 820, hidden: true }),
        box("b2", "", 160, 330, { w: 41, tone: "reason", hidden: true }), label("b2l", "50 × 25 = 1,250 ms = 1.25 s", 400, 330, H),
        code("r", "1,000 ÷ 50 = 20× faster", 500, 460, { tone: "look", hidden: true })),
      [
        R("The worksheet's numbers: one U-Net pass takes 25 ms (milliseconds, thousandths of a second)."),
        R("The original method uses 1,000 steps: 1,000 × 25 ms = 25,000 ms, which is 25 seconds for one image.", [appear("b1")]),
        R("A faster method reaches similar quality in 50 steps: 50 × 25 = 1,250 ms, just 1.25 seconds. ==Look how short its bar is.==", [appear("b2", "b2l")]),
        R("20 times fewer steps, so about 20 times faster. ++Step count is the main speed lever.++", [appear("r")]),
      ], { source: `${W} Part 3 worked cost example` }),
    S("c05-name", "name", "Name it: sampling loop, DDPM, DDIM",
      st(code("s", "noise → loop T…0 → image", 500, 110), code("p", "DDPM ≈ 1,000 steps", 500, 230, H),
        code("i", "DDIM ≈ 20–50 steps", 500, 340, H), code("c", "steps × ms per step = time", 500, 460, H)),
      [
        R("Generating an image this way is the **sampling loop**: start from noise, predict and subtract, repeat from T down to 0."),
        R("The original method is DDPM (Denoising Diffusion Probabilistic Models), about 1,000 steps. A faster rule for taking the reverse steps, DDIM (Denoising Diffusion Implicit Models), reaches ==comparable quality in 20–50 steps==.", [appear("p", "i")]),
        R("The rule that picks the steps is called a sampler. ++Each step is one U-Net pass, so fewer steps is proportionally faster.++", [appear("c")], YR("steps zyada = time zyada. DDIM 50 steps, DDPM 1,000.")),
      ], { source: `${W} Part 3, Key terms` }),
    S("c05-watch", "watchout", "Watch out: two cost slips",
      st(code("ok", "30 ms: 30 s vs 1.5 s → 20× ✓", 500, 110, { tone: "reason" }),
        code("t1", "speed-up = 50× ✗", 500, 240, { tone: "trap", hidden: true }), code("t2", "1,000 s vs 50 s ✗", 500, 350, { tone: "trap", hidden: true }),
        code("t3", "fewer steps, same time ✗", 500, 460, { tone: "trap", hidden: true })),
      [
        R("With 30 ms per step: 1,000 × 30 = 30,000 ms = 30 s, and 50 × 30 = 1,500 ms = 1.5 s. The speed-up is 30 ÷ 1.5 = 20.", []),
        R("!!A favourite wrong option says 50× faster!!. The speed-up is the step ratio, 1,000 ÷ 50 = 20, not the 50 itself.", [appear("t1")]),
        R("Another treats each step as a second (1,000 s vs 50 s), dropping the ms. A third claims fewer steps take the same time. ++Each step costs one U-Net pass, every time.++", [appear("t2", "t3")]),
      ], { source: `${W} MCQ 4 (distractors)` }),
    S("c05-check", "check", "Check: the DDIM time",
      st(code("a", "one U-Net step = 30 ms", 500, 200), code("b", "DDIM: 50 steps", 500, 320)),
      [R("A worksheet MCQ, typed. Give the DDIM time in seconds.")],
      { check: {
        prompt: "One U-Net denoising step takes 30 ms. DDPM samples in 1,000 steps and DDIM in 50 steps. How many seconds does DDIM take for one image?",
        answer: "1.5",
        why: "50 steps × 30 ms = 1,500 ms = 1.5 s. DDPM takes 1,000 × 30 ms = 30,000 ms = 30 s, so DDIM is 30 ÷ 1.5 = 20 times faster, matching 1,000 ÷ 50 = 20 fewer steps.",
        wrong: { "50": "That is 50 steps counted as seconds; each step costs 30 ms.", "1500": "That is the time in milliseconds; divide by 1,000 for seconds.", "30": "That is the DDPM time, 1,000 × 30 ms." },
      }, source: `${W} MCQ 4` }),
    S("c05-exam", "exam", "Exam line: sampling cost",
      st(code("e1", "time = steps × ms per step", 500, 150), code("e2", "P2: 20 ms → 20 s vs 1 s", 500, 270, H), code("e3", "speed-up = step ratio = 20×", 500, 390, H)),
      [
        R("Practice P2 uses 20 ms a step: DDPM 1,000 × 20 = 20,000 ms = 20 s; DDIM 50 × 20 = 1,000 ms = 1 s.", [appear("e2")]),
        R("[[Write: each step is one full U-Net pass, so step count sets the cost; DDIM's 50 steps are 20× faster than DDPM's 1,000]]. Even fewer steps come from distilled models (L19).", [appear("e3")]),
      ], { source: `${W} Practice P2(a), P2(b)` }),
  ]);

// ===== c06 · Latent diffusion =====
C("c06", "Latent diffusion: do the loop in a small space",
  "Written S5: an autoencoder compresses once (512×512 → 64×64), the whole loop runs on the latent, the decoder runs once: 262,144 vs 4,096 = 64× fewer elements per step.",
  [
    S("c06-why", "why", "A thousand passes over every pixel",
      st(box("img", "512 × 512 pixels", 300, 250, { w: 300 }), code("n", "× 50 to 1,000 U-Net passes", 720, 250, { tone: "trap" })),
      [
        R("Each sampling step runs the U-Net over ==every pixel== of the picture. A 512 × 512 image has 262,144 values per channel, and we touch them dozens or hundreds of times.", []),
        R("That is why early diffusion was slow and costly. Could we do the heavy repeated work on something ++much smaller++, and only deal with full pixels once at each end?", []),
      ], { source: `${W} Part 3 (latent diffusion)` }),
    S("c06-build", "build", "Squeeze, loop, expand",
      st(chip("p", "512×512", 90, 150), box("enc", "squeezer", 280, 150, { w: 150 }), chip("z", "64×64", 470, 150, H),
        box("loop", "denoise loop", 690, 150, { w: 190, hidden: true }), box("dec", "expander", 690, 280, { w: 150, hidden: true }), chip("out", "512×512", 900, 280, H),
        box("big", "262,144", 500, 420, { w: 800, tone: "trap", hidden: true }), box("small", "", 107, 510, { w: 13, tone: "reason", hidden: true }),
        label("sl", "4,096 values: 64× fewer", 300, 510, H)),
      [
        R("Step 1: a trained squeezer network compresses the 512 × 512 image into a small 64 × 64 grid of numbers that still holds its content. It runs ==once==.", [arrow("p", "enc"), appear("z"), arrow("enc", "z")]),
        R("Step 2: the entire denoising loop, all 50 or 1,000 steps, runs on that small grid.", [appear("loop"), arrow("z", "loop")]),
        R("Step 3: an expander turns the final small grid back into a 512 × 512 image, also once.", [appear("dec", "out"), arrow("loop", "dec"), arrow("dec", "out")]),
        R("Compare sizes: 512 × 512 = 262,144 values against 64 × 64 = 4,096. ++Every U-Net step now handles 64 times fewer elements.++", [appear("big", "small", "sl")]),
      ], { source: `${W} Part 3 worked cost example` }),
    S("c06-name", "name", "Name it: autoencoder, latent, latent diffusion",
      st(code("a", "encoder → latent → decoder", 500, 110, H), code("l", "loop runs on the latent", 500, 230, H),
        code("sd", "e.g. Stable Diffusion", 500, 340, H), code("same", "same idea: SAM encodes once", 500, 450, { tone: "reason", hidden: true })),
      [
        R("The squeezer and expander together form an **autoencoder**: its encoder compresses, its decoder rebuilds. The small grid is the **latent**.", [appear("a")]),
        R("Running the whole loop in that compact space is **latent diffusion**. The well-known Stable Diffusion text-to-image model works this way.", [appear("l", "sd")]),
        R("It is the instinct you met with SAM (Segment Anything Model) encoding each image once, and with the visual-token budget of multimodal language models: ++do the expensive work in a compressed space++.", [appear("same")], YR("latent = chhota compressed grid; loop wahin chalao, pixels sirf start aur end pe.")),
      ], { source: `${W} Part 3, Key terms` }),
    S("c06-watch", "watchout", "Watch out: 8 is not 64",
      st(code("a", "512 ÷ 64 = 8 per side", 500, 130), code("t", "answer 8× ✗", 500, 240, { tone: "trap", hidden: true }),
        code("r", "8 × 8 = 64× fewer ✓", 500, 350, { tone: "reason", hidden: true }), code("b", "256 → 32: (256 ÷ 32)² = 64", 500, 460, H)),
      [
        R("The side shrinks from 512 to 64, a factor of 8. !!Many students stop at 8×!!.", [appear("t")]),
        R("But elements fill an area. Shrinking both width and height by 8 gives 8 × 8 = 64 times fewer elements.", [appear("r")]),
        R("Practice P2(c): a 256 × 256 image to a 32 × 32 latent is 8 per side, so ++again 64× fewer++. Square the side ratio every time.", [appear("b")]),
      ], { source: `${W} Practice P2(c); MCQ 8 (distractors)` }),
    S("c06-check", "check", "Check: a 384 image to a 48 latent",
      st(code("a", "384 × 384 → 48 × 48 latent", 500, 250)),
      [R("A worksheet MCQ, typed. How many times fewer spatial elements?")],
      { check: {
        prompt: "A 384 × 384 image is compressed to a 48 × 48 latent before the diffusion loop runs. How many times fewer spatial elements does each denoising step work on?",
        answer: "64",
        why: "384 × 384 = 147,456 and 48 × 48 = 2,304; 147,456 ÷ 2,304 = 64. The side shrinks by 384 ÷ 48 = 8, and the area by 8 × 8 = 64, so every U-Net step does 64 times less work.",
        wrong: { "8": "8 is the factor per side; elements scale with area, so square it.", "36": "36 = 6², from a wrong side ratio; 384 ÷ 48 = 8." },
      }, source: `${W} MCQ 8` }),
    S("c06-exam", "exam", "Exam: write the S5 answer",
      st(text("a1", "Autoencoder compresses once: 512×512 → 64×64 latent.", 500, 110, { w: 900 }),
        text("a2", "Whole multi-step loop runs on the latent.", 500, 210, { w: 900, hidden: true }),
        text("a3", "Decoder returns pixels once at the end.", 500, 310, { w: 900, hidden: true }),
        text("a4", "262,144 vs 4,096 values: 64× fewer per U-Net step.", 500, 410, { w: 900, tone: "reason", hidden: true })),
      [
        R("Self-check S5: \"Why is latent diffusion so much cheaper than pixel diffusion?\" [[Say where each piece runs and how often, then give the 64× number]].", [appear("a2")]),
        R("Encoder once, loop on the latent, decoder once.", [appear("a3")]),
        R("Then the arithmetic: 262,144 against 4,096 is 64 times fewer values for every one of the many U-Net steps. Expensive pixel work happens only at the two ends.", [appear("a4")]),
      ], { source: `${W} Self-check S5` }),
  ]);

// ===== c07 · Text conditioning =====
C("c07", "Steering with text: CLIP and cross-attention",
  "Text conditioning: a CLIP-style text encoder makes prompt embeddings; in cross-attention the U-Net's image features are the queries and the text embeddings are the keys and values.",
  [
    S("c07-why", "why", "Random images are not enough",
      st(chip("z", "noise", 150, 250), box("u", "U-Net loop", 450, 250, { w: 200 }), chip("any", "any image", 790, 200), chip("want", "\"red apple on a desk\"", 760, 350, { tone: "look", hidden: true })),
      [
        R("The loop so far makes some realistic image, but you cannot choose which. A designer, or a team needing rare training images, wants ==a specific picture==.", [arrow("z", "u"), arrow("u", "any")]),
        R("So the words of a request must steer every denoising step. Two questions: how do words become numbers the U-Net can use, and ++where inside the U-Net do they enter++?", [appear("want")]),
      ], { source: `${W} Part 4` }),
    S("c07-build", "build", "Words in, attention pulls the picture",
      st(chip("p", "prompt text", 130, 110), box("te", "CLIP text encoder", 430, 110, { w: 260 }), chip("emb", "text vectors", 780, 110, H),
        box("feat", "U-Net image features", 300, 330, { w: 280, hidden: true }), label("q", "ask: what should I look like?", 300, 410, H),
        label("kv", "answer: the prompt's content", 760, 200, H)),
      [
        R("Step 1: the prompt goes through a CLIP (Contrastive Language–Image Pre-training) text encoder from L15. It turns the words into a few vectors.", [arrow("p", "te"), appear("emb"), arrow("te", "emb")]),
        R("Step 2: inside the U-Net, the image's own features ==ask a question== at every location: \"which parts of the prompt matter for me?\"", [appear("feat", "q")]),
        R("Step 3: the text vectors answer with their content. At every denoising step ++the image is pulled toward the prompt++. This is the L13 attention you know, but across two sources.", [appear("kv"), arrow("feat", "emb", "attends")]),
      ], { source: `${W} Part 4 (text conditioning)` }),
    S("c07-name", "name", "Name it: conditioning and cross-attention",
      st(code("q", "Q = U-Net image features", 500, 140, H), code("k", "K, V = text embeddings", 500, 260, H), code("c", "image attends to the prompt", 500, 380, H)),
      [
        R("Steering the output with extra input such as a prompt is **conditioning**. Text is the most common kind; masks and structure maps come later."),
        R("Attention where queries come from one source and keys and values from another is **cross-attention**. Here ==the image features are the queries (Q)== and the text embeddings are the keys (K) and values (V).", [appear("q", "k")]),
        R("So the image asks and the text answers, at every step. ++The prompt never becomes the query++.", [appear("c")], YR("image puchta hai (Q), text jawab deta hai (K, V).")),
      ], { source: `${W} Part 4, Key terms` }),
    S("c07-check", "check", "Check: who asks, who answers",
      st(box("img", "image features", 260, 250, { w: 240 }), box("txt", "text embeddings", 740, 250, { w: 240 })),
      [R("A worksheet MCQ. Pick the roles inside cross-attention.")],
      { check: {
        prompt: "When a diffusion U-Net is conditioned on a text prompt through cross-attention, what plays the role of the queries, and what plays the role of the keys and values?",
        options: [
          "The text embeddings are the queries; the U-Net's image features are the keys and values",
          "The U-Net's image features are the queries; the text embeddings are the keys and values",
          "Both act as queries, keys and values together in one self-attention block",
          "The prompt's length is the query; the image features are the keys and values",
        ],
        answer: 1,
        why: "The image is what is being built, so its features ask (queries) what the prompt says; the CLIP-style text embeddings supply keys and values. At each denoising step the image attends to the prompt and is pulled toward it.",
        wrong: {
          0: "Roles reversed: that would make the text attend to the image.",
          2: "Cross-attention takes queries from one source and keys and values from another; one shared block is self-attention.",
          3: "A length is a single number, not a set of query vectors.",
        },
      }, source: `${W} MCQ 9` }),
    S("c07-exam", "exam", "Exam line: text conditioning",
      st(code("e1", "prompt → CLIP text encoder", 500, 170), code("e2", "cross-attention: Q image, K/V text", 500, 300, H)),
      [
        R("Text-to-image questions want two names: the CLIP-style text encoder (L15) and cross-attention (L13).", [appear("e2")]),
        R("[[Write: the prompt is encoded by a CLIP text encoder; in cross-attention the U-Net's image features are queries and the text embeddings are keys and values, so every step is pulled toward the prompt]].", []),
      ], { source: `${W} Part 4` }),
  ]);

// ===== c08 · Classifier-free guidance =====
const NL = (v) => Math.round(110 + v * 600); // number line: 0 → 110, 1.3 → 890
C("c08", "Classifier-free guidance: the prompt-strength knob",
  "Contest 2 Q24: guided = uncond + w × (cond − uncond) = 0.3 + 5 × 0.2 = 1.3. w = 1 is plain conditional; larger w = more prompt-adherent, less diverse.",
  [
    S("c08-why", "why", "The prompt is followed only loosely",
      st(chip("ask", "\"a red apple\"", 220, 250), chip("got", "a pinkish blob", 700, 250, { tone: "trap" }), label("knob", "want: a strength knob", 500, 400, { tone: "look", hidden: true })),
      [
        R("Even with cross-attention, the prompt is sometimes followed ==only loosely==: ask for a red apple and get a pinkish blob that could be anything.", [arrow("ask", "got")]),
        R("We want a knob: turn it up and the picture sticks tightly to the words; turn it down and the model is freer and more varied. ++The trick behind the knob is to compare two predictions.++", [appear("knob")]),
      ], { source: `${W} Part 4` }),
    S("c08-build1", "build", "Two predictions on a number line",
      st(label("z", "0", NL(0), 380), label("one", "1.0", NL(1), 380), code("line", "──────────────────────────────────────", 500, 330, { tone: "muted" }),
        chip("u", "no prompt 0.2", NL(0.2), 230, H), chip("c", "prompt 0.5", NL(0.5) + 60, 130, H),
        code("d", "difference = 0.5 − 0.2 = 0.3", 500, 500, H)),
      [
        R("At one denoising step, run the U-Net twice on the same x_t. First ==without the prompt==: it predicts noise 0.2 for our pixel.", [appear("u")]),
        R("Then with the prompt: it predicts 0.5.", [appear("c")]),
        R("The gap between them, 0.5 − 0.2 = 0.3, is ++exactly what the prompt adds++. It points in the direction of the words.", [appear("d"), arrow("u", "c")]),
      ], { source: `${W} Part 4 worked example` }),
    S("c08-build2", "build", "Stretch the arrow by w",
      st(label("z", "0", NL(0), 380), label("one", "1.0", NL(1), 380), code("line", "──────────────────────────────────────", 500, 330, { tone: "muted" }),
        chip("u", "no prompt 0.2", NL(0.2), 230), chip("c", "prompt 0.5", NL(0.5) + 60, 130), chip("g", "1.1", NL(1.1), 230, H),
        code("f", "0.2 + 3 × 0.3 = 0.2 + 0.9 = 1.1", 500, 480, H), code("w1", "w = 1: 0.2 + 0.3 = 0.5", 500, 560, H)),
      [
        R("Start from the no-prompt guess and walk along the prompt's direction, but ==w times as far==. Take w = 3.", [arrow("u", "c")]),
        R("0.2 + 3 × 0.3 = 0.2 + 0.9 = 1.1. The result lands well past 0.5, pushed hard toward the prompt.", [appear("g", "f"), arrow("c", "g", "× 3")]),
        R("Check the knob's middle: with w = 1 you land exactly on 0.5, the plain with-prompt guess. ++Bigger w, bigger push.++", [appear("w1")]),
      ], { source: `${W} Part 4 worked example` }),
    S("c08-name", "name", "Name it: CFG and the guidance weight",
      st(code("f", "uncond + w × (cond − uncond)", 500, 110, H), code("w", "w = 1: plain conditional", 500, 220, H),
        code("hi", "big w: sharp, on-prompt, less diverse", 500, 330, H), code("cost", "2 U-Net passes per step ≈ 2× cost", 500, 440, H)),
      [
        R("This is **CFG** (classifier-free guidance). Write the two guesses as the unconditional and conditional noise; then guided = uncond + w × (cond − uncond).", [appear("f")]),
        R("The knob w is the **guidance weight**. w = 1 is plain conditional. Larger w is sharper and more prompt-adherent, but ==less diverse==, and it can over-saturate colours.", [appear("w", "hi")]),
        R("It costs about 2× per step, two passes. ++It is worth it++: the difference gives a direction you can amplify, so prompt strength becomes tunable.", [appear("cost")], YR("w bada = prompt pe zyada chipko, variety kam.")),
      ], { source: `${W} Part 4; Reflect (Part 4)` }),
    S("c08-watch", "watchout", "Watch out: w = 8, and two formula slips",
      st(code("a", "0.3 + 8 × 0.2 = 1.9", 500, 100), code("t1", "w = 8 → more diverse ✗", 500, 210, { tone: "trap", hidden: true }),
        code("t2", "w × cond = 8 × 0.5 = 4.0 ✗", 500, 320, { tone: "trap", hidden: true }), code("t3", "cond + w × diff ✗", 500, 430, { tone: "trap", hidden: true }),
        code("r", "start at uncond, push by the gap ✓", 500, 530, { tone: "reason", hidden: true })),
      [
        R("A designer sets w = 8 with uncond 0.3 and cond 0.5: 0.3 + 8 × 0.2 = 1.9. !!A common wrong option says the image becomes more diverse!!. Larger w means less diversity and a risk of over-saturation.", [appear("t1")]),
        R("Formula slips: multiplying w by the conditional guess alone, or starting the push from the conditional guess.", [appear("t2", "t3")]),
        R("++Always start at uncond and add w times the gap.++", [appear("r")]),
      ], { source: `${W} MCQ 5; Practice P3(b)` }),
    S("c08-check", "check", "Check: Contest 2 Q24",
      st(code("f", "uncond + w × (cond − uncond)", 500, 200), code("g", "uncond 0.3 · cond 0.5 · w = 5", 500, 320)),
      [R("A real Contest 2 question (3 marks), typed. Use the formula.")],
      { check: {
        prompt: "Classifier-free guidance: the unconditional noise prediction is 0.3, the conditional prediction is 0.5, and the guidance weight w = 5. What is the guided noise prediction?",
        answer: "1.3",
        why: "Gap = 0.5 − 0.3 = 0.2. Times w: 5 × 0.2 = 1.0. Add to the unconditional guess: 0.3 + 1.0 = 1.3, pushed well past the plain conditional 0.5, so the image follows the prompt tightly.",
        wrong: { "2.5": "That is w × cond = 5 × 0.5; multiply w by the gap, not by cond.", "1.5": "That starts from cond (0.5 + 1.0); start from uncond.", "0.5": "That is the plain conditional value, which only w = 1 gives." },
      }, source: "Contest 2 Q24 (stem and answer from the portal)" }),
    S("c08-exam", "exam", "Exam: write the S6 answer",
      st(text("a1", "guided = uncond + w × (cond − uncond)", 500, 80, { w: 900 }),
        text("a2", "Run the denoiser with and without the prompt each step.", 500, 170, { w: 900, hidden: true }),
        text("a3", "w = 1 plain; bigger w: sharper, on-prompt, less diverse.", 500, 260, { w: 900, hidden: true }),
        code("p", "P3: 0.1 + 4 × (0.4 − 0.1) = ?", 500, 370, H), code("pa", "= 0.1 + 1.2 = 1.3", 500, 460, { tone: "look", hidden: true }),
        text("a4", "Cost ≈ 2× per step; worth it for a tunable knob.", 500, 545, { w: 900, hidden: true })),
      [
        R("Self-check S6: \"Write classifier-free guidance and say what raising w does.\" [[Formula, how it is computed, what w does, one worked number]].", [appear("a2")]),
        R("Then the effect of w, with its cost.", [appear("a3", "a4")]),
        R("Practice P3: uncond 0.1, cond 0.4, w = 4. Work it out.", [appear("p")]),
        R("The gap is 0.3; 4 × 0.3 = 1.2; 0.1 + 1.2 = 1.3.", [appear("pa")]),
      ], { source: `${W} Self-check S6; Practice P3(a)` }),
  ]);

// ===== c09 · Editing: inpainting, img2img, ControlNet =====
C("c09", "Editing real images: masks, partial noise, structure maps",
  "Remove or replace one region: inpainting with a SAM mask. Keep structure, change style: img2img. Follow an exact layout: ControlNet on edges, depth, pose or a segmentation map.",
  [
    S("c09-why", "why", "Change one part, keep the rest",
      st(box("photo", "street photo", 500, 200, { w: 360 }), chip("car", "parked car", 500, 290, { tone: "trap" }),
        label("goal", "remove car, keep all else", 500, 380, { tone: "look", hidden: true })),
      [
        R("Making images from scratch is only half the story. Very often you want to ==edit a real photo==: remove a parked car, add a crack to a product image, restyle a scene.", [appear("goal")]),
        R("A text prompt alone cannot say \"only there\" or \"keep this layout\". We need ++spatial control++: ways to tell the loop where to change and what structure to follow.", []),
      ], { source: `${W} Part 4 (image and structural conditioning)` }),
    S("c09-build", "build", "Three ways to control the loop",
      st(box("m1", "outside the mask: frozen", 250, 110, { w: 330 }), box("m2", "inside: generate", 720, 110, { w: 260, tone: "look" }),
        code("b", "start: real photo + some noise", 500, 270, H), label("bl", "structure stays, style changes", 500, 330, H),
        code("c", "follow a map: edges, depth, pose", 500, 450, H), label("cl", "layout copied exactly", 500, 510, H)),
      [
        R("Way 1: draw a mask over the car. At every step, pixels outside the mask are copied back from the original; ==only the inside is generated==. A SAM mask (L17) marks the region well.", []),
        R("Way 2: do not start from pure noise. Start from the real photo with some noise added. The output keeps its structure but changes style or detail.", [appear("b", "bl")]),
        R("Way 3: give the U-Net a structure map, such as edges, depth, body pose or an L10 segmentation map. ++The output follows that layout precisely++.", [appear("c", "cl")]),
      ], { source: `${W} Part 4` }),
    S("c09-name", "name", "Name it: inpainting, img2img, ControlNet",
      st(code("i", "inpainting: generate inside a mask", 500, 130, H), code("g", "img2img: real photo + some noise", 500, 250, H), code("n", "ControlNet: follow a structure map", 500, 370, H)),
      [
        R("Way 1 is **inpainting**: keep everything outside a mask fixed and let the loop generate only inside it. A SAM mask defines exactly the region.", [appear("i")]),
        R("Way 2 is **img2img** (image-to-image): start from a real image with ==some noise, not pure noise==, so structure is kept.", [appear("g")]),
        R("Way 3 is **ControlNet**: an extra network that feeds a structural map into the U-Net so the output follows a given layout. ++All three are conditioning, just spatial instead of text.++", [appear("n")], YR("mask ke andar naya, bahar same: inpainting.")),
      ], { source: `${W} Part 4, Key terms` }),
    S("c09-watch", "watchout", "Watch out: only one keeps pixels identical",
      st(code("a", "inpainting: outside pixels unchanged ✓", 500, 120, { tone: "reason" }),
        code("b", "img2img: whole image regenerated ✗", 500, 240, { tone: "trap", hidden: true }),
        code("c", "ControlNet: follows layout, no mask ✗", 500, 350, { tone: "trap", hidden: true }),
        code("d", "raise w with \"no car\": global ✗", 500, 460, { tone: "trap", hidden: true })),
      [
        R("If a question says \"keep the rest pixel-for-pixel identical\", only inpainting fits.", []),
        R("!!img2img regenerates the whole image loosely!!, and ControlNet copies a layout but protects no pixels.", [appear("b", "c")]),
        R("Raising the guidance weight with a prompt like \"no car\" is a global push; it has ++no way to confine changes to one region++.", [appear("d")]),
      ], { source: `${W} MCQ 6 (distractors); Practice P3(c)` }),
    S("c09-check", "check", "Check: remove the parked car",
      st(box("photo", "street photo", 500, 250, { w: 360 }), chip("car", "car", 500, 350, { tone: "trap" })),
      [R("A worksheet MCQ, the same scene as Practice P3(c). Pick the mode.")],
      { check: {
        prompt: "A photo editing tool must remove a parked car from a street photo while keeping the rest of the scene pixel-for-pixel identical. Which conditioning approach fits, and what supplies the region to change?",
        options: [
          "img2img, starting from the photo with heavy noise, so the scene is regenerated in a similar style",
          "ControlNet conditioned on a depth map of the street",
          "Inpainting, with a SAM mask marking the car, so the region outside the mask stays fixed",
          "Classifier-free guidance with a high w and the prompt \"no car\"",
        ],
        answer: 2,
        why: "Inpainting keeps the image outside a mask fixed and generates only inside it. A SAM mask marks exactly the car, so the street around it stays pixel-for-pixel identical while the masked region is filled with plausible road.",
        wrong: {
          0: "img2img regenerates the whole image from added noise, so nothing stays pixel-identical.",
          1: "ControlNet follows a structural map for layout but does not protect pixels outside a region.",
          3: "Guidance strength acts on the whole image; it cannot confine changes to one area.",
        },
      }, source: `${W} MCQ 6` }),
    S("c09-exam", "exam", "Exam line: pick the editing mode",
      st(code("e1", "one region → inpainting + SAM mask", 500, 150), code("e2", "keep structure → img2img", 500, 270, H), code("e3", "exact layout → ControlNet", 500, 390, H)),
      [
        R("Editing questions describe a goal; match it to a mode. Remove or replace a region: inpainting, and name SAM as the mask source.", [appear("e2", "e3")]),
        R("[[Write one line per mode: inpainting regenerates only inside a mask; img2img starts from the real image plus some noise; ControlNet follows edges, depth, pose or a segmentation map]].", []),
      ], { source: `${W} DECIDE table` }),
  ]);

// ===== c10 · Uses and failure modes =====
C("c10", "What diffusion is for, and where it fails",
  "Written S7: uses = augmentation/synthetic data, editing/inpainting, super-resolution/restoration, simulation; failures = hallucination, synthetic-data trap, slow, bias and memorisation, hard evaluation (FID).",
  [
    S("c10-why", "why", "A tool for a vision engineer",
      st(box("gen", "diffusion model", 500, 120, { w: 260 }), chip("u", "what is it for?", 260, 300, { tone: "reason" }), chip("f", "where does it fail?", 740, 300, { tone: "trap" })),
      [
        R("In a computer-vision job, diffusion is rarely the product. It ==feeds and edits the recognition systems== you already know: detectors, classifiers, segmenters.", [arrow("gen", "u")]),
        R("So two questions matter for the exam: what is it genuinely useful for, and where does it fail? ++A strong engineer can state both, and knows exactly where to stop trusting it.++", [arrow("gen", "f")]),
      ], { source: `${W} Part 5` }),
    S("c10-build", "build", "Uses on the left, failures on the right",
      st(label("hu", "USES", 250, 60, { tone: "reason" }), label("hf", "FAILURES", 750, 60, { tone: "trap" }),
        code("u1", "rare-class images", 250, 130, H), code("u2", "edit and inpaint", 250, 220, H), code("u3", "sharpen, restore", 250, 310, H), code("u4", "simulate scenes", 250, 400, H),
        code("f1", "invents fake detail", 750, 130, H), code("f2", "learns fake artifacts", 750, 220, H), code("f3", "slow: many passes", 750, 310, H),
        code("f4", "bias, copied content", 750, 400, H), code("f5", "hard to score", 750, 490, H)),
      [
        R("Uses: generate extra images of a ==rare class== (a rare defect or disease) to help a starved classifier, or make data when real data is private.", [appear("u1")]),
        R("Also editing and inpainting (product photos, backgrounds), super-resolution and restoration, and simulating varied scenes for training.", [appear("u2", "u3", "u4")]),
        R("Failures: it invents plausible detail that is not real, and synthetic training images can teach a model artifacts of the generator.", [appear("f1", "f2")]),
        R("It is slow, it carries bias and can copy training images, and ++no single number scores it well++.", [appear("f3", "f4", "f5")]),
      ], { source: `${W} Part 5` }),
    S("c10-name", "name", "Name it: hallucination, synthetic-data trap, FID",
      st(code("h", "made-up detail looks real", 500, 120, H), code("s", "synthetic helps, then fails on real", 500, 240, H), code("fd", "compares feature distributions", 500, 360, H),
        code("rule", "make and edit, never measure", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Inventing plausible detail that is not real is **hallucination**: wonderful for art, dangerous when the image is treated as evidence. A generated nodule or defect is fiction.", [appear("h")]),
        R("The **synthetic-data trap**: generated training images can teach artifacts or an unreal distribution, so a model ==looks better on synthetic-inflated validation and fails in deployment==.", [appear("s")]),
        R("The standard quality metric is **FID** (Fréchet Inception Distance), comparing feature distributions of real and generated images. ++It is imperfect++: fidelity, diversity and prompt-adherence don't fit in one number. Bias and memorisation or copyright are further limits.", [appear("fd", "rule")]),
      ], { source: `${W} Part 5, Key terms` }),
    S("c10-watch", "watchout", "Watch out: restoration is not evidence",
      st(chip("blur", "blurry X-ray", 160, 180), box("sr", "diffusion upscaler", 500, 180, { w: 280 }), chip("nod", "sharp + \"nodule\"", 840, 180, { tone: "trap" }),
        code("bad", "report: confirmed finding ✗", 500, 360, { tone: "trap", hidden: true }), code("good", "confirm from the original ✓", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Super-resolution is a listed use, so a hospital upscales a blurry chest X-ray. The sharp output shows a small nodule.", [arrow("blur", "sr"), arrow("sr", "nod")]),
        R("A radiologist writes it in the official report as a confirmed finding. !!That breaks the rule!!: the nodule may be hallucinated detail.", [appear("bad")]),
        R("Restoration helps viewing; ++any finding must be confirmed from the original or a verified source++. Neither a different w nor more steps makes generated detail trustworthy.", [appear("good")], YR("generated image = kahani, saboot nahi.")),
      ], { source: `${W} MCQ 10; Part 5` }),
    S("c10-check", "check", "Check: the sharpened X-ray",
      st(chip("nod", "sharpened X-ray: \"nodule\"", 500, 250, { tone: "trap" })),
      [R("A worksheet MCQ on trusting generated images. Find what is wrong.")],
      { check: {
        prompt: "A hospital's imaging team uses a diffusion model to upscale a blurry chest X-ray, and the sharpened output shows a small nodule that a radiologist then documents in the patient's official diagnostic report as a confirmed finding. What is wrong with this workflow?",
        options: [
          "Nothing is wrong, since super-resolution and restoration are named uses of diffusion",
          "Only that the guidance weight was set too low",
          "Only that DDIM was used instead of DDPM",
          "Diffusion invents plausible detail, so a generated image must never be used as diagnostic evidence; confirm from the original or a verified source",
        ],
        answer: 3,
        why: "Hallucination is diffusion's defining risk: a generated nodule is fiction, however clean it looks. Restoration may help a human view an image, but a diagnosis or measurement must rest on the real image or a verified test, never on generated detail.",
        wrong: {
          0: "Super-resolution is a use for viewing, not for certifying findings as evidence.",
          1: "The guidance weight controls prompt adherence; it cannot make invented detail real.",
          2: "More sampling steps improve quality, not truthfulness; any output can still invent detail.",
        },
      }, source: `${W} MCQ 10` }),
    S("c10-exam", "exam", "Exam: write the S7 answer",
      st(text("a1", "Uses: augmentation / synthetic data; editing, inpainting.", 500, 100, { w: 900 }),
        text("a2", "Also super-resolution / restoration and simulation.", 500, 200, { w: 900, hidden: true }),
        text("a3", "Failures: hallucination; synthetic-data trap; slow sampling.", 500, 300, { w: 900, tone: "trap", hidden: true }),
        text("a4", "Also bias, memorisation / copyright, hard evaluation (FID).", 500, 400, { w: 900, hidden: true }),
        text("a5", "Rule: never evidence; validate on real data.", 500, 500, { w: 900, tone: "reason", hidden: true })),
      [
        R("Self-check S7: \"Name two CV (computer vision) uses and three failure modes of diffusion.\" [[Give two uses, three failures with one phrase each, and the trust rule]].", [appear("a2")]),
        R("Failures: hallucination of unreal detail, the synthetic-data trap, slow sampling.", [appear("a3")]),
        R("Add bias, memorisation and hard evaluation for extra marks, and finish with the rule.", [appear("a4", "a5")]),
      ], { source: `${W} Self-check S7` }),
  ]);

// ===== c11 · Trust boundary: synthetic data done right =====
C("c11", "Synthetic data done right: the trust boundary",
  "Contest 2 Q25: with 40 real cracks + 5,000 synthetic, evaluate only on held-out REAL images; drop the synthetic data if the real metric does not improve. Never use generated images as evidence.",
  [
    S("c11-why", "why", "40 real cracks, 5,000 fake ones",
      st(chip("real", "40 real cracks", 200, 200), chip("syn", "5,000 generated cracks", 700, 200), code("score", "validation score: way up!", 500, 380, { tone: "trap", hidden: true })),
      [
        R("A factory has only 40 real images of a rare crack. An engineer generates 5,000 crack images with diffusion and trains a detector on all of them.", [appear("score")]),
        R("The score on a validation split full of generated images ==jumps sharply==. Has the detector really learned to find cracks, or just ++to recognise the generator's style++?", []),
      ], { source: `${W} Practice P4; Contest 2 Q25` }),
    S("c11-build1", "build", "Scenario A: augment a rare defect properly",
      st(chip("part", "real defect-free part", 215, 90), chip("mask", "SAM mask: crack spot", 215, 190), box("inp", "inpaint a crack", 600, 140, { w: 240 }),
        chip("mix", "modest synthetic + real", 560, 280, H), box("det", "train detector", 560, 380, { w: 220, hidden: true }),
        chip("test", "REAL held-out cracks", 560, 500, { tone: "look", hidden: true }), label("cmp", "recall with vs without", 880, 500, H)),
      [
        R("Take real defect-free parts. A SAM mask marks where a crack should go, and inpainting draws a varied, realistic crack there. ControlNet on a structure map keeps the geometry right.", [arrow("part", "inp"), arrow("mask", "inp")]),
        R("Mix a modest amount of these with the 40 real images and train the detector.", [appear("mix", "det"), arrow("inp", "mix"), arrow("mix", "det")]),
        R("Test only on ==real cracks the model never saw==. Compare real recall with and without the synthetic data. ++If the real number does not improve, drop the synthetic images.++", [appear("test", "cmp"), arrow("det", "test")]),
      ], { source: `${W} Part 6 Scenario A; Reflect (Part 6)` }),
    S("c11-build2", "build", "Scenario B: scarce medical scans, hard limits",
      st(code("ok1", "extra training examples of a rare case", 500, 100, { tone: "reason" }),
        code("no1", "never diagnostic evidence", 500, 230, { tone: "trap", hidden: true }), code("no2", "never shown as a real patient", 500, 330, { tone: "trap", hidden: true }),
        code("ok2", "final model validated on real scans", 500, 450, { tone: "reason", hidden: true })),
      [
        R("A hospital has few, sensitive scans of a rare presentation. Diffusion, steered by text or a segmentation map, can make extra training examples, helping a classifier while keeping real patients private.", []),
        R("The hard boundary, stated plainly: generated scans are training aids only. ==Never diagnostic evidence, never shown as a real patient's image.==", [appear("no1", "no2")]),
        R("And the final model is validated and used on ++real data only++.", [appear("ok2")]),
      ], { source: `${W} Part 6 Scenario B` }),
    S("c11-build3", "build", "The DECIDE table, row by row",
      tb("decide", { hidden: rowIds(...DROWS) }),
      [
        R("The worksheet's decision table. Text to image: text-conditioned diffusion. Too few real examples: augment, but test on real data.", [appear(...rowIds(DROWS[0], DROWS[1]))]),
        R("Replace one region: inpainting with a SAM mask. Keep structure, change style: img2img, or ControlNet for a precise layout.", [appear(...rowIds(DROWS[2], DROWS[3]))]),
        R("Output ignores the prompt: raise w (watch diversity). Too slow: DDIM or a distilled model. Pixels too costly: latent diffusion.", [appear(...rowIds(DROWS[4], DROWS[5], DROWS[6]))]),
        R("Image needed as evidence: ==do not use diffusion==. Did synthetic data help? ++Only a real held-out metric can say.++", [appear(...rowIds(DROWS[7], DROWS[8])), tone("trap", `${DROWS[7]}:Reach for`)]),
      ], { source: `${W} DECIDE table` }),
    S("c11-name", "name", "Name it: the trust boundary",
      st(code("y", "make, edit, augment, simulate ✓", 500, 130, H), code("n", "evidence, ground truth, sign-off ✗", 500, 250, H),
        code("v", "validate downstream on REAL data", 500, 370, H)),
      [
        R("The line between safe and unsafe uses is the **trust boundary**: diffusion may make and edit images, but ==never measure the world==.", [appear("y", "n")]),
        R("Inside the boundary: augment scarce data, edit, restore, simulate. Outside it: anything treated as evidence, ground truth or a measurement, such as a medical diagnosis, a legal record or an inspection sign-off.", []),
        R("And one habit always: ++validate downstream on real held-out data++ before believing synthetic data helped.", [appear("v")], YR("synthetic se train kar sakte ho, test hamesha REAL pe.")),
      ], { source: `${W} Part 5 (decision framing), Part 6` }),
    S("c11-check", "check", "Check: Contest 2 Q25",
      st(chip("real", "40 real cracks", 260, 250), chip("syn", "5,000 synthetic cracks", 720, 250)),
      [R("A real Contest 2 question (3 marks). Stem and answer from the portal; options rebuilt from the worksheet's version.")],
      { check: {
        prompt: "A factory has 40 real crack images and adds 5,000 synthetic crack images made with diffusion to train a detector. How should the detector be evaluated?",
        options: [
          "On a validation split drawn mostly from the 5,000 synthetic images",
          "Only on held-out REAL crack images, comparing with and without the synthetic data",
          "On the training images, since the synthetic ones cover every crack type",
          "By generating 5,000 more synthetic images and checking the detector finds them",
        ],
        answer: 1,
        why: "Synthetic images can teach diffusion artifacts or an unreal distribution, so a synthetic-heavy score can hide failure on real parts. Only real held-out cracks are an honest judge; if real recall does not improve, the synthetic data did not help and should be dropped.",
        wrong: {
          0: "That is the synthetic-data trap: the score may reward the generator's style, not real cracks.",
          2: "Training images say nothing about generalisation; held-out data is needed.",
          3: "Testing on more generated images repeats the same bias; it never touches the real world.",
        },
      }, source: "Contest 2 Q25 (stem and answer from the portal; options reconstructed)" }),
    S("c11-exam", "exam", "Exam: write the S8 / P4 answer",
      st(text("a1", "Use: inpaint cracks onto real parts (SAM mask) for a rare class.", 500, 100, { w: 900 }),
        text("a2", "Mix a modest amount with the real images.", 500, 200, { w: 900, hidden: true }),
        text("a3", "Judge only on REAL held-out data; drop it if no gain.", 500, 300, { w: 900, tone: "reason", hidden: true }),
        text("a4", "Never: evidence, diagnosis, certifying a real part.", 500, 400, { w: 900, tone: "trap", hidden: true }),
        text("a5", "Reason: diffusion hallucinates; generated = fiction.", 500, 500, { w: 900, hidden: true })),
      [
        R("Self-check S8 and Practice P4 ask one thing you would use diffusion for and one you must not. [[Answer: one use with how it is validated, one forbidden use, and the reason]].", [appear("a2")]),
        R("The validation rule is where the marks are.", [appear("a3")]),
        R("The forbidden use and its reason: generated images are fiction, not measurements, so they can never certify that a specific real part is defective.", [appear("a4", "a5")]),
      ], { source: `${W} Self-check S8; Practice P4` }),
  ]);

// ===== c12 · Recap =====
C("c12", "Recap and the exam card",
  "Contest 2 Q8, Q13, Q24, Q25 and the worksheet numericals (x_t, DDPM vs DDIM time, latent factor, CFG).",
  [
    S("c12-recap1", "recap", "Recap: how diffusion works",
      st(code("r1", "forward: fixed Gaussian noise, nothing learned", 500, 80), code("r2", "x_t = √ᾱ·x_0 + √(1−ᾱ)·noise", 500, 170),
        code("r3", "train: U-Net predicts noise, MSE", 500, 260), code("r4", "sample: T → 0, steps = cost", 500, 350),
        code("r5", "DDPM 1,000 · DDIM 50 · latent 64×", 500, 440), code("r6", "CFG: uncond + w(cond − uncond)", 500, 530)),
      [R("A diffusion model is generative: it turns pure noise into an image in many small steps. The forward process adds Gaussian noise on a fixed schedule and gives free training pairs; the closed form jumps to any t. The U-Net learns to predict the added noise with an MSE loss. Sampling loops from T to 0, one U-Net pass per step, so DDIM's 50 steps beat DDPM's 1,000. Latent diffusion runs the loop on a 64× smaller grid, and CFG with weight w sets prompt strength.")]),
    S("c12-recap2", "recap", "Recap: control, limits, and your PDFs",
      st(code("r1", "text: CLIP encoder + cross-attention", 500, 90), code("r2", "inpainting · img2img · ControlNet", 500, 190),
        code("r3", "hallucination · synthetic-data trap", 500, 290), code("r4", "never evidence; test on REAL data", 500, 390),
        code("r5", "finish screen: 3 PDFs", 500, 490, { tone: "exam" })),
      [R("Text steers the U-Net through a CLIP text encoder and cross-attention, with image features as queries. Inpainting edits inside a SAM mask, img2img keeps structure, ControlNet follows a layout. Diffusion helps with augmentation, editing, restoration and simulation, but it hallucinates and can bake artifacts into synthetic data. Validate on real data; never treat a generated image as evidence. The finish screen links the Practice Bank, Coding Guide and Syllabus & Exam Guide PDFs.")]),
    S("c12-exam", "exam", "Exam card: what the paper asks from diffusion",
      st(code("x1", "MCQ: forward = fixed, nothing learned", 500, 90), code("x2", "MCQ: objective = predict noise, MSE", 500, 190, H),
        code("x3", "numeric: CFG (1.1, 1.3, 1.9), x_t (0.88)", 500, 290, H), code("x4", "numeric: DDPM vs DDIM, latent 64×", 500, 390, H),
        code("x5", "scenario: test synthetic on REAL data", 500, 490, H)),
      [
        R("[[Contest 2 asked four questions here: the forward process (fixed, nothing learned), the objective (predict the noise, MSE), a CFG number (1.3) and evaluating on real data]]. Expect them again.", [appear("x2")]),
        R("Numericals: x_t with square roots first, CFG from uncond, time = steps × ms, latent factor = side ratio squared.", [appear("x3", "x4")]),
        R("Written: S1, S2, S4, S6, S7 and S8 in four parts each. In any scenario, say \"validate on real held-out data\" and \"never as evidence\".", [appear("x5")]),
      ], { source: "Contest 2 Q8, Q13, Q24, Q25; L18 Self-check S1–S8" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "discriminative model": "A model of \"given an image, what is the label\". It needs only a decision boundary (classifiers, detectors, segmenters).",
  "generative model": "A model of what real images look like, well enough to sample brand-new ones.",
  "diffusion model": "A generative model that learns to remove a little noise and repeats, walking pure noise to a clean image in many small steps.",
  "Gaussian noise": "Random numbers from the standard normal (bell-shaped) curve; the noise added and later predicted.",
  "timestep": "Which noise level a sample is at: t = 1 … T (T often about 1,000). Fed to the U-Net so it knows how much noise to expect.",
  "forward process": "The fixed, unlearned schedule that adds Gaussian noise over T steps until the image is pure noise. It makes free training pairs.",
  "noise schedule": "The fixed plan of how much noise is mixed in at each timestep.",
  "ᾱ_t": "Alpha-bar t: the share of signal that survives to step t. Near 1 early, near 0 late.",
  "closed form": "x_t = √ᾱ_t · x_0 + √(1 − ᾱ_t) · noise: jump to any timestep in one shot. Example: 0.6 × 0.8 + 0.8 × 0.5 = 0.88.",
  "reverse process": "The learned denoising direction: from t = T down to 0, predict the noise and subtract a step's worth.",
  "noise-prediction objective": "Train the network to output the noise that was added to x_t; the loss is MSE to the true noise. No adversarial game, so it is stable.",
  "sampling loop": "Generation: start from pure noise x_T, predict and subtract noise, repeat down to x_0. Each step is one U-Net pass.",
  "autoencoder": "An encoder that compresses an image to a small latent, and a decoder that rebuilds pixels from it.",
  "latent": "The small compressed grid (e.g. 64 × 64 for a 512 × 512 image) produced by the autoencoder's encoder.",
  "latent diffusion": "Running the whole diffusion loop in the latent space, decoding once at the end (Stable Diffusion). 512 → 64 is 64× fewer elements.",
  "conditioning": "Steering generation with extra input: a text prompt, a mask, or a structure map.",
  "cross-attention": "Attention with queries from one source and keys/values from another. In diffusion: U-Net image features are queries, text embeddings are keys and values.",
  "CFG": "Classifier-free guidance: guided = uncond + w × (cond − uncond), from two U-Net passes per step.",
  "guidance weight": "w in CFG. w = 1 is plain conditional; larger w is sharper and more prompt-adherent but less diverse, with over-saturation risk.",
  "inpainting": "Keep the image outside a mask fixed and generate only inside it. A SAM mask defines the region.",
  "img2img": "Image-to-image: start from a real image with some noise added (not pure noise), so structure stays and style changes.",
  "ControlNet": "An extra network that conditions diffusion on a structure map (edges, depth, pose, segmentation) so the output follows a precise layout.",
  "hallucination": "Invented, plausible-looking detail that is not real. The defining trust risk: generated images are never evidence.",
  "synthetic-data trap": "Generated training images can teach artifacts or an unreal distribution, so a model looks good on synthetic data and fails on real data.",
  "FID": "Fréchet Inception Distance: compares feature distributions of real and generated images. Standard but imperfect.",
  "trust boundary": "Diffusion may make, edit, augment and simulate images, but never serve as evidence or measurement; always validate on real data.",
  "DDPM": "Denoising Diffusion Probabilistic Models: the original sampler, about 1,000 steps.",
  "DDIM": "Denoising Diffusion Implicit Models: a faster sampler reaching similar quality in 20–50 steps.",
  "MSE": "Mean squared error: the average of the squared differences between prediction and target.",
  "GAN": "Generative adversarial network: a generator and a discriminator trained against each other; famously unstable.",
  "U-Net": "The U-shaped encoder–decoder with skip connections from L10; in diffusion it predicts a noise image, with t as input.",
  "CLIP": "Contrastive Language–Image Pre-training (L15). Its text encoder turns prompts into embeddings for conditioning.",
  "SAM": "Segment Anything Model (L17): returns a precise mask for a clicked or boxed object; used to mark inpainting regions.",
  "ms": "Milliseconds: thousandths of a second. 1,000 ms = 1 s.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L18 · Making images from noise", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
