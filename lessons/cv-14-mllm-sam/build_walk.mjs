// Generates walk.json for Computer Vision block 14, L16–L17 · Multimodal LLMs and SAM (walkthrough v2).
// Edit this file, then run:  node lessons/cv-14-mllm-sam/build_walk.mjs
// and check with:            node lessons/cv-14-mllm-sam/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: sources/cv/worksheet-notes/L16.md and L17.md,
// sources/cv/portal/CV_portal_questions.md (Contest 2) and CV_worksheet_MCQ_bank.md (Lectures 16, 17).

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
  if (moves && moves.length) r.moves = moves.flat(Infinity);
  return r;
};
const appear = (...ids) => ({ do: "appear", ids });
const hide = (...ids) => ({ do: "hide", ids });
const mark = (...ids) => ({ do: "mark", ids });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const fly = (id, to) => ({ do: "fly", id, to });
const copy = (id, to, as) => ({ do: "copy", id, to, as });
const YR = (s) => "Yaad rakho: " + s;

// a vertical list of code lines at x = 500; ids l1…ln; all but the first `shown` hidden
const lines = (arr, { y0 = 90, dy = 100, shown = 1, x = 500, tones = {} } = {}) =>
  arr.map((t, i) => code(`l${i + 1}`, t, x, y0 + i * dy, { ...(i >= shown ? H : {}), ...(tones[i + 1] ? { tone: tones[i + 1] } : {}) }));
// a model written answer: text rows a1…an
const answer = (arr, { y0 = 70, dy = 92 } = {}) =>
  arr.map(([t, tn], i) => text(`a${i + 1}`, t, 500, y0 + i * dy, { w: 940, ...(i ? H : {}), ...(tn ? { tone: tn } : {}) }));

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const rowIds = (name, head) => [head, ...tables[name].cols.map((c) => `${head}:${c}`)];
const allRowIds = (name, from = 0) => tables[name].rows.slice(from).flatMap((r) => rowIds(name, r.head));

T("tools", ["MLLM", "CLIP", "fine-tuned"], [
  ["output", "free text", "a score", "labels, boxes"],
  ["open questions", "yes", "no", "no"],
  ["exact count / where", "weak", "no", "strong"],
  ["needs labels", "no", "no", "yes"],
  ["cost", "high", "low", "low"],
  ["best for", "reasoning, docs", "fast tags", "peak accuracy"],
], { corner: "" });
T("decide16", ["reach for"], [
  ["open question about an image", "MLLM (VQA)"],
  ["read a form, receipt or chart", "MLLM + tiling"],
  ["small text read wrongly", "raise resolution, tile"],
  ["exact totals, IDs, safety values", "OCR / specialist"],
  ["precise count or location", "detector / segmenter"],
  ["fast open tags, no reasoning", "CLIP zero-shot"],
  ["confidently wrong", "more tokens, evidence"],
  ["too slow or too costly", "fewer tokens, smaller"],
], { corner: "situation" });
T("decide17", ["reach for"], [
  ["mask of a clicked thing", "SAM alone"],
  ["name masks from a text list", "SAM + CLIP"],
  ["only the objects that matter", "detector → SAM"],
  ["ground an answer in pixels", "MLLM → SAM"],
  ["fixed classes, labelled masks", "trained segmenter"],
  ["many objects in one image", "encode once, point grid"],
  ["one click is ambiguous", "multi-mask, more clicks"],
  ["edge device, tight compute", "MobileSAM"],
], { corner: "situation" });
T("segvs", ["SAM", "trained (L10)"], [
  ["labelled masks", "not needed", "needed"],
  ["class labels", "none", "fixed set"],
  ["new objects", "via prompt", "retrain"],
  ["interaction", "click, box", "one-shot"],
  ["names the object", "no (+ CLIP)", "yes"],
  ["cost", "heavy once, light", "small, fast"],
], { corner: "" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W16 = "L16 worksheet", W17 = "L17 worksheet";
const RECON = "(stem and answer from the portal; options reconstructed)";

// ===== c01 · From matching to reasoning =====
C("c01", "From matching to reasoning",
  "Asked as: why CLIP cannot answer an open question (it outputs a score against your fixed prompts and sees the image as a whole), and what an MLLM adds.",
  [
    S("c01-why", "why", "A score is not an answer",
      st(box("photo", "street photo", 170, 150), chip("pr", "a photo of a street", 620, 150), code("sim", "sim = 0.8", 620, 250, H),
        chip("q", "how many people wait?", 500, 400, H), code("no", "no number can say \"three\"", 500, 510, { tone: "trap", hidden: true })),
      [
        R("In block 13, CLIP (Contrastive Language–Image Pre-training) matched a street photo to the prompt \"a photo of a street\" and gave a ==similarity of 0.8==.", [arrow("photo", "pr"), appear("sim")]),
        R("Now ask: \"How many people are waiting at the red light?\" Or: \"What looks unsafe here?\" These need counting, reasoning and a sentence.", [appear("q")]),
        R("++A similarity number cannot say \"three people\"++. We need a model that answers in words.", [appear("no")]),
      ], { source: `${W16} Part 1` }),
    S("c01-pic", "picture", "Picture it: a blind writer and a describer",
      st(box("w", "brilliant writer", 250, 200), box("f", "friend who sees", 750, 200), label("blind", "cannot see", 250, 280, { tone: "trap" }),
        chip("desc", "describes the photo", 500, 420, H)),
      [
        R("Imagine a brilliant writer who can reason and answer anything, but ==cannot see==. Hand them a photo and they are stuck."),
        R("Now give them a friend who looks at the photo and describes it in words the writer understands. ++The writer can now answer questions about the photo++. That friend is what we must build next.", [appear("desc"), arrow("f", "w", "words")]),
      ], { source: `${W16} Part 1 (new analogy)` }),
    S("c01-build", "build", "Three ceilings, and a blind reasoner",
      st(lines(["1. outputs a number, not a sentence", "2. only the prompts you supply", "3. whole image at once: no parts, counts", "a large language model: writes, but blind"], { y0: 100, dy: 110, tones: { 4: "reason" } })),
      [
        R("CLIP has three ceilings. First, it outputs a ==number==, not a sentence.", []),
        R("Second, it only compares against the fixed prompts you supply, so it cannot compose a new answer. Third, it looks at the whole image at once, so it cannot reason about parts, counts or relations.", [appear("l2", "l3")]),
        R("On the other side sits a large language model (LLM). It reasons and writes fluent answers. ++But it is blind: it only reads tokens++, the number vectors that stand for words.", [appear("l4")]),
      ], { source: `${W16} Part 1` }),
    S("c01-name", "name", "Name it: multimodal LLM",
      st(code("idea", "image → tokens → LLM → answer", 500, 150), code("vqa", "VQA: open questions about an image", 500, 290, H),
        code("conv", "matching → conversation", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Let the LLM see: turn the image into tokens it reads beside the words. This is a **multimodal LLM**, MLLM for short (multimodal large language model)."),
        R("Answering open, free-form questions about an image is visual question answering (VQA). Description and step-by-step reasoning also work.", [appear("vqa")]),
        R("CLIP answers \"which of these labels matches?\" with a number. An MLLM answers whatever you ask in language. ++Matching becomes conversation++.", [appear("conv")], YR("CLIP number deta hai, MLLM jawab likhta hai.")),
      ], { source: `${W16} Part 1 key insight` }),
    S("c01-watch", "watchout", "Watch out: a closed question vs an open one",
      st(code("ok", "street, beach or kitchen? → CLIP ✓", 500, 140, { tone: "reason" }),
        code("bad", "how many wait at the light? → CLIP ✗", 500, 260, { tone: "trap", hidden: true }),
        code("fix", "better prompts do not fix it", 500, 400, { tone: "trap", hidden: true })),
      [
        R("CLIP can answer \"is this a street, a beach or a kitchen?\" That is a choice among a closed set of label prompts: it scores each and picks the best."),
        R("It cannot answer \"how many people are waiting?\" The answer is in no label list and must be composed, and counting needs reasoning about parts.", [appear("bad")]),
        R("!!Rewording the prompts does not help!!: the output is still one similarity number per prompt.", [appear("fix")]),
      ], { source: `${W16} Reflect (Part 1)` }),
    S("c01-check", "check", "Check: why CLIP cannot count",
      st(box("photo", "street photo", 500, 200), chip("q", "how many people wait?", 500, 360)),
      [R("A worksheet question. Pick the real reason CLIP cannot answer this.")],
      { check: {
        prompt: "A retail analyst asks a CLIP-style model, \"How many people are waiting at the red light in this street photo?\" Why can CLIP not answer this directly?",
        options: [
          "CLIP requires the projector layer to convert pixels into visual tokens before any inference is possible",
          "CLIP treats the image as a sequence of numbered regions and can only report counts within labeled bounding boxes",
          "CLIP was trained only on grayscale images and cannot process color photos of streets",
          "CLIP produces a similarity score against a fixed set of prompts rather than generating a sentence, so it cannot compose an answer to an open question",
        ],
        answer: 3,
        why: "CLIP scores how well the image matches each prompt you supply and sees the image as one whole. It cannot write a new sentence or reason about a count. Feeding the image as tokens to a language model is what fixes that.",
        wrong: { 0: "The projector belongs to the multimodal LLM pipeline; CLIP has no such part.", 1: "CLIP has no numbered regions or boxes; it scores the whole image against whole texts.", 2: "CLIP was trained on colour web photos; colour is not the problem." },
      }, source: `${W16} MCQ 1` }),
    S("c01-exam", "exam", "Exam line: matching vs answering",
      st(code("e1", "CLIP: score vs fixed prompts", 500, 160), code("e2", "MLLM: open answer in words", 500, 290, H)),
      [
        R("For \"why can't CLIP answer this?\", name the three ceilings: a number not a sentence, only your fixed prompts, and the whole image at once.", [appear("e2")]),
        R("[[Then say what an MLLM adds: the image becomes tokens that an LLM reads with the question, so it can reason and write an open answer]]."),
      ], { source: `${W16} S1` }),
  ]);

// ===== c02 · The three boxes =====
const pipe = () => [
  box("img", "image", 90, 120, { w: 120 }), box("enc", "ViT", 280, 120, { w: 120 }), box("prj", "translator", 520, 120, { w: 170 }),
  box("llm", "LLM", 840, 120, { w: 150 }),
];
C("c02", "Three boxes: vision encoder, projector, LLM",
  "Contest 2 Q7: the projector (a linear layer or small MLP) maps patch embeddings into the LLM's token space. 224 at patch 14 → 256 patch vectors.",
  [
    S("c02-why", "why", "Two models that speak different languages",
      st(box("enc", "image model", 250, 220, { w: 220 }), box("llm", "LLM", 750, 220, { w: 220 }),
        label("a", "its own vectors", 250, 300), label("b", "word-token vectors", 750, 300), code("gap", "wrong space, wrong length", 500, 450, { tone: "trap", hidden: true })),
      [
        R("We already own two strong models: an image model that turns pictures into vectors, and an LLM that reads word-token vectors."),
        R("But the image vectors live in ==a different space==, and usually have the wrong length for the LLM. ++Plugging one straight into the other gives the LLM nonsense++. We need something in between.", [appear("gap"), tone("trap", "enc", "llm")]),
      ], { source: `${W16} Part 2` }),
    S("c02-build1", "build", "Step 1: the image becomes patch vectors",
      st(pipe(), chip("p1", "p1", 220, 300), chip("p2", "p2", 300, 300), chip("p3", "p3", 380, 300), chip("pd", "… p256", 220, 400, { w: 140 }),
        code("cnt", "224 ÷ 14 = 16 → 16 × 16 = 256", 500, 520, H)),
      [
        R("The image goes into a Vision Transformer (ViT, block 12). It cuts the image into small squares called patches and turns each patch into one vector.", [arrow("img", "enc")]),
        R("The ViT is very often taken from CLIP, because ++CLIP's image features already line up with language++.", [mark("enc")]),
        R("A 224 × 224 image with 14 × 14 patches gives 16 patches per side, so ==16 × 16 = 256 vectors==, one per patch.", [appear("cnt")]),
      ], { source: `${W16} Part 2` }),
    S("c02-build2", "build", "Step 2: the translator makes word-like tokens",
      st(pipe(), chip("p1", "p1", 220, 300), chip("p2", "p2", 300, 300), chip("p3", "p3", 380, 300),
        slot("s1", "", 660, 300, H), slot("s2", "", 790, 300, H), slot("s3", "", 920, 300, H),
        label("same", "same size as word tokens", 790, 380, { tone: "reason", hidden: true })),
      [
        R("Each patch vector passes through a small learned layer, the translator. It ==maps the vector into the LLM's own space and size==.", [arrow("enc", "prj"), fly("p1", "s1")]),
        R("Every patch gets the same treatment, so 256 patch vectors become 256 new vectors.", [fly("p2", "s2"), fly("p3", "s3")]),
        R("Each new vector looks exactly like a word token to the LLM. ++Mechanically, the LLM cannot tell they came from an image++.", [appear("same"), set("p1", "v1"), set("p2", "v2"), set("p3", "v3"), tone("look", "p1", "p2", "p3")]),
      ], { source: `${W16} Part 2` }),
    S("c02-build3", "build", "Step 3: image tokens first, then the question",
      st(chip("v1", "v1", 80, 160), chip("v2", "v2", 150, 160), chip("vd", "… v256", 255, 160, { w: 130 }),
        chip("t1", "how", 400, 160, H), chip("t2", "many", 500, 160, H), chip("t3", "people?", 645, 160, H),
        box("llm", "LLM", 500, 320, { w: 160 }), chip("out", "\"Three people …\"", 500, 480, H)),
      [
        R("The LLM receives the ==image tokens first==, then the tokens of the question.", [appear("t1", "t2", "t3")]),
        R("Self-attention lets every text token look at every image token. That is how \"how many people\" gets tied to the actual pixels.", [arrow("t2", "v1"), arrow("t2", "v2"), arrow("t2", "llm")]),
        R("The answer comes out token by token, from the same next-word machinery as any LLM. ++From here it is ordinary language modelling++.", [appear("out"), arrow("llm", "out")]),
      ], { source: `${W16} Part 2 (the sequence)` }),
    S("c02-name1", "name", "Name it: vision encoder, patch embedding",
      st(code("n1", "vision encoder = ViT (often CLIP)", 500, 150), code("n2", "patch embedding = one vector per patch", 500, 290, H),
        code("n3", "224 / 14 → 256 patch embeddings", 500, 420, H)),
      [
        R("The first box is the **vision encoder**: a ViT, very often CLIP-pretrained."),
        R("Its output, one vector per patch, is a **patch embedding**. A 224 image at patch 14 gives 256 of them.", [appear("n2", "n3")], YR("Encoder patch vectors banata hai, khud LLM ki bhasha nahi bolta.")),
      ], { source: `${W16} Part 2; key terms` }),
    S("c02-name2", "name", "Name it: projector, visual tokens",
      st(code("n1", "projector = linear layer or 2-layer MLP", 500, 110), code("n2", "visual tokens = projected patches", 500, 230, H),
        code("n3", "[ v1 … vN ] [ question ] → LLM → answer", 500, 360, H), label("n4", "LLaVA style", 500, 450, { hidden: true })),
      [
        R("The translator is the **projector**, also called the connector. In the simplest LLaVA (Large Language and Vision Assistant) design it is one linear layer or a two-layer MLP (multilayer perceptron)."),
        R("Its outputs are **visual tokens**: vectors in the same space as the LLM's word embeddings.", [appear("n2", "n4")]),
        R("Write the sequence like this: visual tokens at the front, the question after, and the LLM generates the answer.", [appear("n3")]),
      ], { source: `${W16} Part 2` }),
    S("c02-watch", "watchout", "Watch out: who does the mapping?",
      st(code("t1", "the vision encoder maps into LLM space ✗", 500, 130, { tone: "trap" }), code("r1", "the projector maps into LLM space ✓", 500, 240, { tone: "reason", hidden: true }),
        code("t2", "the LLM knows these are image tokens ✗", 500, 380, { tone: "trap", hidden: true }), code("r2", "to the LLM they are just tokens ✓", 500, 490, { tone: "reason", hidden: true })),
      [
        R("Near miss 1: \"the vision encoder puts the image into the LLM's space\". !!No: the encoder stays in its own space!!. The projector does the mapping.", [appear("r1")]),
        R("Near miss 2: \"the LLM has a special image mode\". No: visual tokens sit in the stream like words, and the same attention reads them.", [appear("t2", "r2")]),
      ], { source: `${W16} Part 2; MCQ 2` }),
    S("c02-check", "check", "Check: the mapping box",
      st(box("enc", "vision encoder", 200, 300), box("q", "?", 500, 300, { w: 100 }), box("llm", "LLM", 800, 300, { w: 140 })),
      [R("A real Contest 2 question. Which part sits between the encoder and the LLM?")],
      { check: {
        prompt: "In an MLLM, what maps the patch embeddings into the LLM token space?",
        options: ["The vision encoder's last layer", "The projector (a linear layer or MLP)", "The LLM's text tokenizer", "The LLM's output softmax"],
        answer: 1,
        why: "Patch embeddings live in the vision encoder's space and usually have the wrong size. The projector, a linear layer or a small MLP, maps each one into the LLM's embedding space, giving visual tokens the LLM reads like words.",
        wrong: { 0: "The encoder's layers stay in the vision space; they never learn the LLM's embedding size.", 2: "The tokenizer splits text into tokens; it never sees image features.", 3: "The softmax picks the next output word, at the far end of the LLM." },
      }, source: `Contest 2 Q7 ${RECON}` }),
    S("c02-exam", "exam", "Exam: name the three components",
      st(answer([
        ["Definition: an MLLM = vision encoder + projector + LLM."],
        ["Encoder: a (CLIP) ViT turns the image into patch embeddings."],
        ["Projector: linear / MLP maps them into LLM space as visual tokens."],
        ["LLM: reads visual + text tokens, generates the answer."],
        ["Example: 224 at patch 14 → 16 × 16 = 256 visual tokens.", "reason"],
      ])),
      [
        R("Self-check S2: \"Name the three MLLM components and what each does.\" [[Give the definition, then one line per box, then the number example]].", []),
        R("The vision encoder makes patch embeddings; the projector maps them into the LLM's space as visual tokens.", [appear("a2", "a3")]),
        R("The LLM reads visual tokens followed by text tokens and writes the answer token by token. Close with 224 at patch 14 giving 256 tokens.", [appear("a4", "a5")]),
      ], { source: `${W16} S2` }),
  ]);

// ===== c03 · Two-stage training =====
const three = () => [
  box("enc", "vision encoder", 170, 160), box("prj", "projector", 500, 160), box("llm", "LLM", 830, 160, { w: 160 }),
];
C("c03", "Two-stage training",
  "Contest 2 Q15: Stage 1 trains only the projector on image–caption pairs with the encoder and LLM frozen; Stage 2 also trains the LLM on instruction data.",
  [
    S("c03-why", "why", "Two giants who have never met",
      st(three(), code("risk", "train all at once: huge data, may wreck both", 500, 380, { tone: "trap", hidden: true })),
      [
        R("We have a strong vision encoder and a strong LLM, each trained for a long time on its own job. The projector between them is brand new and random."),
        R("Training everything together from scratch would need enormous data. Worse, ++early garbage from the random projector could wreck what each giant already knows++. So training is split in two.", [appear("risk"), tone("trap", "prj")]),
      ], { source: `${W16} Part 3 hook` }),
    S("c03-build1", "build", "Stage 1: teach only the translator",
      st(three(), label("f1", "frozen", 170, 240, H), label("f2", "frozen", 830, 240, H), label("tr", "trained", 500, 240, { tone: "look", hidden: true }),
        chip("data", "image–caption pairs", 500, 380, H), code("res", "result: can describe, cannot follow", 500, 500, H)),
      [
        R("Freeze the vision encoder and the LLM: their weights do not change.", [tone("muted", "enc", "llm"), appear("f1", "f2")]),
        R("Train ==only the projector==, on lots of image–caption pairs. It learns to turn patch vectors into tokens the LLM already understands. Few parameters, so cheap; giants untouched, so safe.", [tone("look", "prj"), appear("tr", "data"), arrow("data", "prj")]),
        R("Afterwards the model can describe an image, ++but it is not yet good at following instructions about it++.", [appear("res")]),
      ], { source: `${W16} Part 3` }),
    S("c03-build2", "build", "Stage 2: teach behaviour",
      st(three(), label("f1", "frozen", 170, 240), label("t1", "trained", 500, 240, { tone: "look" }), label("t2", "trained", 830, 240, { tone: "look", hidden: true }),
        chip("data", "(image, question, answer)", 500, 380, H), code("gen", "made by a stronger text-only LLM", 500, 500, H)),
      [
        R("Now unfreeze the LLM. The projector and ==the LLM train together==; the vision encoder usually stays frozen.", [tone("muted", "enc"), tone("look", "prj", "llm"), appear("t2")]),
        R("The data are triples: an image, a question, an answer. They cover question answering, reasoning, description and multi-turn chat.", [appear("data"), arrow("data", "llm")]),
        R("Writing millions of triples by hand is slow. So ++a stronger text-only LLM, given each image's captions and object boxes, generates them++. LoRA (Low-Rank Adaptation) often tunes the LLM cheaply and limits forgetting.", [appear("gen")]),
      ], { source: `${W16} Part 3; Reflect (Part 3)` }),
    S("c03-name", "name", "Name it: feature alignment, visual instruction tuning",
      st(code("n1", "Stage 1 = feature alignment", 500, 150), code("n2", "Stage 2 = visual instruction tuning", 500, 290, H),
        code("n3", "1: understand the tokens · 2: follow the question", 500, 430, H)),
      [
        R("Stage 1 is **feature alignment**: projector only, encoder and LLM frozen, image–caption pairs."),
        R("Stage 2 is **visual instruction tuning**: projector plus LLM on (image, question, answer) triples, often with LoRA.", [appear("n2")]),
        R("The split separates two jobs: ++first understand the tokens, then follow the instruction++.", [appear("n3")], YR("Stage 1 sirf projector, Stage 2 projector + LLM.")),
      ], { source: `${W16} Part 3 key insight` }),
    S("c03-watch", "watchout", "Watch out: skipping a stage",
      st(code("t1", "only stage 2 → garbage tokens into LLM ✗", 500, 120, { tone: "trap" }), code("t2", "only stage 1 → a captioner, not an assistant", 500, 240, { tone: "trap", hidden: true }),
        code("r", "tiny projector is enough: only translation left", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Skip stage 1 and the random projector !!feeds garbage tokens into the LLM!!, which destabilises training."),
        R("Stop after stage 1 and you get a model that captions but does not answer your questions.", [appear("t2")]),
        R("Why is a tiny projector enough? The encoder already makes language-aligned features and the LLM already reasons. Only the translation between them is missing.", [appear("r")]),
      ], { source: `${W16} Part 3; Reflect (Part 2)` }),
    S("c03-check", "check", "Check: what Stage 1 trains",
      st(three(), label("q", "which parts train in Stage 1?", 500, 330, { tone: "look" })),
      [R("A real Contest 2 question about the first training stage.")],
      { check: {
        prompt: "What happens in MLLM Stage 1?",
        options: [
          "The encoder, projector and LLM all train end to end on instruction data",
          "Only the projector trains, on image–caption pairs, with the encoder and LLM frozen",
          "Only the vision encoder trains, to detect edges and corners",
          "Only the LLM trains, on (image, question, answer) triples",
        ],
        answer: 1,
        why: "Stage 1, feature alignment, trains only the small projector on image–caption pairs while the vision encoder and the LLM stay frozen. It is cheap and safe. Stage 2 then trains the projector and the LLM together on instruction data.",
        wrong: { 0: "Training everything at once from the start risks wrecking both pretrained giants with garbage tokens.", 2: "The vision encoder is already pretrained (often CLIP) and stays frozen.", 3: "Instruction triples belong to Stage 2, and the projector trains there too." },
      }, source: `Contest 2 Q15 ${RECON}` }),
    S("c03-exam", "exam", "Exam: describe the two stages",
      st(answer([
        ["Stage 1, feature alignment: projector only; encoder + LLM frozen."],
        ["Data: image–caption pairs. Cheap, safe; result = a captioner."],
        ["Stage 2, visual instruction tuning: projector + LLM (often LoRA)."],
        ["Data: (image, question, answer), often generated by a stronger LLM."],
        ["Why: skip 1 → garbage tokens; stop at 1 → no instruction following.", "trap"],
      ])),
      [
        R("Self-check S4: \"Describe the two training stages and why each exists.\" [[Write stage 1, then stage 2, each with what trains and on what data, then why both]].", []),
        R("Stage 1: projector only on image–caption pairs, cheap and safe.", [appear("a2")]),
        R("Stage 2: projector plus LLM on instruction triples, often with LoRA.", [appear("a3", "a4")]),
        R("Finish with the reason: skipping stage 1 destabilises training; stage 1 alone gives only a captioner.", [appear("a5")]),
      ], { source: `${W16} S4` }),
  ]);

// ===== c04 · Visual-token budget =====
C("c04", "The visual-token budget",
  "Visual tokens = patch count = (side ÷ patch)². 336/14 → 576; 448/14 → 1024. Doubling resolution ≈ 4× tokens and more than 4× attention cost.",
  [
    S("c04-why", "why", "An image is not free",
      st(chip("img", "image", 150, 200), chip("txt", "your question", 600, 200), code("lim", "the LLM reads a limited number of tokens", 500, 360, H),
        code("sq", "attention cost ∝ (sequence length)²", 500, 470, { tone: "trap", hidden: true })),
      [
        R("Every patch becomes one visual token. So before your question is even read, the image has ==already used up hundreds of tokens==.", [mark("img")]),
        R("An LLM can only attend over a limited number of tokens at a time.", [appear("lim")]),
        R("And attention compares every token with every other, so ++its cost grows with the square of the sequence length++ (block 12). Image size quickly becomes the main cost.", [appear("sq")]),
      ], { source: `${W16} Part 4` }),
    S("c04-build1", "build", "Count the tokens: 336 at patch 14",
      st(lines(["image 336 × 336, patch 14 × 14", "336 ÷ 14 = 24 patches per side", "24 × 24 = 576 visual tokens", "→ 576 tokens before any text"], { y0: 100, dy: 110, tones: { 4: "look" } })),
      [
        R("A common CLIP-ViT setup: the image is 336 × 336 and each patch is 14 × 14 pixels."),
        R("Patches per side: 336 ÷ 14 = 24.", [appear("l2")]),
        R("The grid is 24 by 24, so ==24 × 24 = 576 patches==, and every patch is one visual token.", [appear("l3")]),
        R("So one image costs 576 tokens of the LLM's budget ++before a single word of the question++.", [appear("l4")]),
      ], { source: `${W16} Part 4 worked example` }),
    S("c04-build2", "build", "Same method, two more sizes",
      st(lines(["224 ÷ 14 = 16 → 16 × 16 = 256", "448 ÷ 14 = 32 → 32 × 32 = 1024", "tokens = (side ÷ patch)²"], { y0: 130, dy: 140, tones: { 3: "reason" } })),
      [
        R("A 224 image at patch 14: 16 per side, so 256 tokens. That is the number from the three-box picture."),
        R("A 448 image at patch 14: 448 ÷ 14 = 32 per side, so 32 × 32 = ==1024 tokens== (worksheet P1(a)).", [appear("l2")]),
        R("One formula covers them all: ++tokens = (side ÷ patch) squared++. Divide first, then square.", [appear("l3")]),
      ], { source: `${W16} P1(a); Part 2` }),
    S("c04-build3", "build", "Double the side, quadruple the tokens",
      st(lines(["336 → 576 tokens", "672 → 48 × 48 = 2304 tokens (4×)", "attention ∝ tokens²: 4² = 16×"], { y0: 130, dy: 140, tones: { 3: "trap" } })),
      [
        R("Double the image side from 336 to 672, with the same 14-pixel patches."),
        R("Patches per side double to 48, so tokens become 48 × 48 = 2304: ==four times as many==. Tokens grow with area.", [appear("l2")]),
        R("Attention cost grows with tokens squared, so it grows about 4 × 4 = 16 times. ++Doubling resolution more than doubles the cost++.", [appear("l3")]),
      ], { source: `${W16} P1(c); MCQ 9` }),
    S("c04-name", "name", "Name it: context window, visual-token budget",
      st(code("n1", "context window = tokens the LLM attends over", 500, 160), code("n2", "visual-token budget: tokens per image", 500, 300, H),
        code("n3", "= patch count", 500, 420, { tone: "reason", hidden: true })),
      [
        R("The limited number of tokens an LLM attends over is its **context window**. Visual tokens use it up before any text."),
        R("Tokens per image is the visual-token budget, and it equals the patch count. The worksheet calls it ++the single most practical MLLM interview number++.", [appear("n2", "n3")], YR("Har patch ek token. Side double = tokens chaar guna.")),
      ], { source: `${W16} Part 4; key terms` }),
    S("c04-watch", "watchout", "Watch out: the memorised 576",
      st(code("t1", "448 at patch 14 → 576 ✗", 500, 140, { tone: "trap" }), code("r1", "448 ÷ 14 = 32 → 1024 ✓", 500, 250, { tone: "reason", hidden: true }),
        code("t2", "28² = 784 ✗ (wrong per-side count)", 500, 390, { tone: "trap", hidden: true })),
      [
        R("A trap from the worksheet MCQ: the answer !!576 belongs only to a 336 image!!. For a 448 image with the same patches you must recompute from the start.", [appear("r1")]),
        R("Another slip squares the wrong per-side number. Always write side ÷ patch first, check it divides cleanly, then square it.", [appear("t2")]),
      ], { source: `${W16} MCQ 4` }),
    S("c04-check", "check", "Check: why the cost jumps",
      st(code("a", "336 → 672", 500, 220), label("q", "cost: 2×? more?", 500, 320, { tone: "look" })),
      [R("A worksheet question on resolution and cost. Pick the correct reasoning.")],
      { check: {
        prompt: "The worksheet says doubling an image's resolution more than doubles the attention cost. What is the correct reasoning?",
        options: [
          "Patches per side double and attention cost is linear, so the cost exactly doubles",
          "Token count scales with image area, so it roughly quadruples, and attention cost grows with the square of the token count",
          "Attention cost is fixed per image; only the global thumbnail adds cost",
          "Higher resolution forces a larger patch size, which slows the LLM",
        ],
        answer: 1,
        why: "Doubling the side doubles patches per side, so the patch count (tokens) grows four times, for example 576 to 2304. Attention compares every token with every other, so its cost grows with the square of that count: roughly sixteen times.",
        wrong: { 0: "Tokens grow with area, not with the side, and attention is quadratic, not linear.", 2: "Attention cost depends on the number of tokens, which grows with resolution.", 3: "The patch size stays 14 × 14; that is exactly why the token count grows." },
      }, source: `${W16} MCQ 9` }),
    S("c04-exam", "exam", "Exam line: tokens by hand",
      st(code("e1", "tokens = (side ÷ patch)²", 500, 160), code("e2", "336/14 = 24 → 576", 500, 280, H), code("e3", "cost grows with tokens²", 500, 400, H)),
      [
        R("Self-check S5 asks: 336 × 336 at patch 14. Write 336 ÷ 14 = 24, then 24 × 24 = 576 visual tokens.", [appear("e2")]),
        R("[[Then say why it matters: the tokens fill the context window and attention cost grows with the square of the sequence length]].", [appear("e3")]),
      ], { source: `${W16} S5` }),
  ]);

// ===== c05 · Tiling and token reduction =====
const crops = () => [
  box("c1", "crop 1", 110, 150, { w: 140 }), box("c2", "crop 2", 270, 150, { w: 140 }),
  box("c3", "crop 3", 110, 260, { w: 140 }), box("c4", "crop 4", 270, 260, { w: 140 }),
  box("th", "thumbnail", 520, 205, { w: 170 }),
];
C("c05", "Tiling and token reduction",
  "Contest 2 Q17: 448 → 2×2 tiles of 224 + 1 thumbnail at patch 14 = 5 × 256 = 1280. Token reduction (pooling, resampler) is cheaper but can drop fine detail.",
  [
    S("c05-why", "why", "One small view cannot read fine print",
      st(box("doc", "scanned form", 250, 220, { w: 220 }), code("tiny", "total: ₹ ?", 700, 220), label("blur", "too small at 336", 700, 300, { tone: "trap", hidden: true })),
      [
        R("Ask an MLLM about a scanned form, a chart or a shelf label. At 336 × 336, the small print is ==a smudge of a few pixels==.", [arrow("doc", "tiny")]),
        R("No amount of reasoning can read text that the tokens never captured. ++We need more pixels, and so more tokens, on the fine detail++.", [appear("blur")]),
      ], { source: `${W16} Part 4` }),
    S("c05-build1", "build", "Cut the big image into crops",
      st(crops(), code("s1", "4 × 576 = 2304", 780, 150, H), code("s2", "+ 576 = 2880", 780, 260, H),
        code("big", "672 image → 2880 tokens, about 5×", 500, 450, { tone: "look", hidden: true })),
      [
        R("Take a 672 × 672 image. Split it into a 2 × 2 grid of 336 × 336 crops. Each crop is encoded like a normal image: ==576 tokens each==.", [mark("c1", "c2", "c3", "c4")]),
        R("Four crops give 4 × 576 = 2304 tokens.", [appear("s1")]),
        R("Add one downsized global view of the whole image, the thumbnail, so the model still sees the big picture: another 576, total 2880.", [appear("s2"), mark("th")]),
        R("Reading fine print costs ++about five times the tokens++ of one plain view.", [appear("big")]),
      ], { source: `${W16} Part 4 worked example` }),
    S("c05-build2", "build", "Worksheet P1(b): 896 in 448 crops",
      st(lines(["448 ÷ 14 = 32 → 1024 per crop", "4 crops: 4 × 1024 = 4096", "+ thumbnail 1024 = 5120", "= 5 × 1024"], { y0: 100, dy: 110, tones: { 4: "reason" } })),
      [
        R("Now an 896 × 896 image as a 2 × 2 grid of 448 crops, plus one 448 thumbnail. Each 448 crop: 32 × 32 = 1024 tokens."),
        R("Four crops: 4 × 1024 = 4096.", [appear("l2")]),
        R("Add the thumbnail: ==4096 + 1024 = 5120==. A quick way to see it: four crops plus one thumbnail is five equal pieces.", [appear("l3", "l4")]),
      ], { source: `${W16} P1(b); MCQ 8` }),
    S("c05-build3", "build", "Squeezing tokens back down",
      st(chip("p1", "p", 100, 150), chip("p2", "p", 170, 150), chip("p3", "p", 240, 150), chip("p4", "p", 310, 150), chip("p5", "… 576", 410, 150, { w: 110 }),
        box("sq", "squeezer: few learned queries", 500, 300, { w: 380 }), chip("o1", "q1", 430, 450, H), chip("o2", "… q64", 545, 450, { w: 110, hidden: true }),
        label("loss", "cheaper, may drop detail", 820, 450, { tone: "trap", hidden: true })),
      [
        R("Real systems cut the token count. The simplest way pools or merges neighbouring patches."),
        R("A smarter way: a small set of ==learned query tokens== attends over all the patches and outputs far fewer tokens, say 64.", [arrow("p3", "sq"), appear("o1", "o2")]),
        R("Fewer tokens is cheaper and faster, ++but fine detail such as small text can be lost++. That trade-off is today's deployment frontier.", [appear("loss")]),
      ], { source: `${W16} Part 4 (token reduction); MCQ 5` }),
    S("c05-name", "name", "Name it: tiling, resampler",
      st(code("n1", "tiling = crops + thumbnail", 500, 140), code("n2", "resampler = few queries → few tokens", 500, 270, H),
        code("n3", "Q-Former · Perceiver resampler", 500, 400, H)),
      [
        R("Splitting a high-resolution image into crops plus a thumbnail is **tiling**. Tokens scale with area, so it multiplies the count."),
        R("The learned squeezer is a **resampler**. Known versions: the Q-Former (Querying Transformer) and the Perceiver resampler. Pooling and keeping only informative patches are other reductions.", [appear("n2", "n3")], YR("Tiling = zyada detail, zyada tokens. Resampler = kam tokens, detail ka risk.")),
      ], { source: `${W16} Part 4; key terms` }),
    S("c05-watch", "watchout", "Watch out: two tiling traps",
      st(code("t1", "4 × 1024 = 4096 (forgot thumbnail) ✗", 500, 140, { tone: "trap" }), code("r1", "4096 + 1024 = 5120 ✓", 500, 250, { tone: "reason", hidden: true }),
        code("t2", "resampler loses nothing ✗", 500, 390, { tone: "trap", hidden: true }), code("r2", "cheaper, but can drop detail ✓", 500, 490, { tone: "reason", hidden: true })),
      [
        R("Trap 1: adding only the crops. !!The thumbnail is one more full view!!: always count crops + 1.", [appear("r1")]),
        R("Trap 2: \"a learned resampler keeps every detail, so accuracy is guaranteed\". No: it approximates the patches, so small text or subtle defects can vanish.", [appear("t2", "r2")]),
      ], { source: `${W16} MCQ 5, MCQ 8` }),
    S("c05-check", "check", "Check: count a tiled image",
      st(crops(), label("q", "patch 14 · each tile 224", 520, 300, { tone: "look" })),
      [R("A real Contest 2 numerical. Type the total number of visual tokens.")],
      { check: {
        prompt: "A 448 × 448 image is tiled into a 2 × 2 grid of 224 × 224 crops plus 1 thumbnail of 224 × 224, with 14 × 14 patches. How many visual tokens in total?",
        answer: "1280",
        why: "Each 224 view: 224 ÷ 14 = 16 per side, so 16 × 16 = 256 tokens. Four crops plus one thumbnail are five views: 5 × 256 = 1280 tokens. Leaving out the thumbnail gives 1024, a common slip.",
        wrong: { "1024": "That counts only the four crops (4 × 256). Add the thumbnail: one more 256.", "256": "That is one view. There are five: four crops and the thumbnail." },
      }, source: "Contest 2 Q17" }),
    S("c05-exam", "exam", "Exam line: tiled totals",
      st(code("e1", "per view: (side ÷ patch)²", 500, 160), code("e2", "total = per view × (crops + 1)", 500, 290, H)),
      [
        R("Tiling numericals follow one pattern: work out the tokens of one view, then multiply by the number of crops plus the thumbnail.", [appear("e2")]),
        R("[[Write each line: per side, per view, crops, thumbnail, total]]. For written parts, add that tokens grow with area and token reduction trades detail for cost."),
      ], { source: `${W16} Part 4; Contest 2 Q17` }),
  ]);

// ===== c06 · Tasks and hallucination =====
C("c06", "What MLLMs do, and hallucination",
  "Contest 2 Q18: an invented receipt total = the language prior hallucinating over too few visual tokens; fix by tiling at higher resolution and checking with OCR.",
  [
    S("c06-why", "why", "An empty desk",
      st(box("desk", "photo: an empty desk", 250, 200), chip("q", "what is on it?", 700, 200),
        chip("ans", "\"a laptop and a mug\"", 500, 380, { tone: "trap", hidden: true }), label("none", "there are none", 500, 460, { tone: "trap", hidden: true })),
      [
        R("Show an MLLM a photo of an empty desk and ask, \"What is on it?\"", [arrow("q", "desk")]),
        R("It answers, confidently, ==\"a laptop and a mug\"==. There are none.", [appear("ans")]),
        R("Desks usually have laptops and mugs, so ++the language side filled in the most likely words++, and the weak visual evidence lost.", [appear("none")]),
      ], { source: `${W16} Part 5 figure` }),
    S("c06-build1", "build", "What MLLMs are good at",
      st(lines(["answer open questions about an image", "caption and describe a scene", "read receipts, forms, charts directly", "point to the region an answer refers to", "reason over many steps, multi-turn"], { y0: 80, dy: 105 })),
      [
        R("First, the good news. An MLLM answers open questions: \"What is the person holding?\" → \"a tennis racket\". It captions and describes scenes.", [appear("l2")]),
        R("It reads text, tables and charts straight from the image, with no separate text-reading step: \"What is the total?\" read off a receipt.", [appear("l3")]),
        R("It can point to the region its answer refers to, and it reasons step by step over several turns: \"Is this safe? What is unusual?\"", [appear("l4", "l5")]),
      ], { source: `${W16} Part 5 (task family)` }),
    S("c06-build2", "build", "Why it invents things",
      st(box("pix", "weak visual evidence", 250, 160), box("pri", "strong text habits", 750, 160),
        chip("few", "too few tokens on the detail", 500, 300, H), chip("out", "fluent, confident, wrong", 500, 450, { tone: "trap", hidden: true })),
      [
        R("Two forces meet in the LLM: what the pixels show, and the LLM's strong text habits from training on huge amounts of language.", [arrow("pix", "pri")]),
        R("When the visual evidence is weak, often because ==too few tokens captured the detail==, the text habits win.", [appear("few")]),
        R("Out comes a fluent, confident, plausible answer that is not in the image. ++It sounds exactly like a correct answer++, which is why it is dangerous.", [appear("out")]),
      ], { source: `${W16} Part 5 (failure modes)` }),
    S("c06-name", "name", "Name it: hallucination, language prior, OCR-free reading, grounding",
      st(code("n1", "hallucination = confident, not in the image", 500, 110), code("n2", "language prior = the LLM's text habits", 500, 220, H),
        code("n3", "OCR-free reading: text straight from pixels", 500, 330, H), code("n4", "grounding: point to the answer's region", 500, 440, H)),
      [
        R("Confidently stating things that are not in the image is **hallucination**, the number-one MLLM interview topic."),
        R("Its main cause is the **language prior**: the LLM's text expectations overriding weak visual evidence. Lossy visual tokens are the second cause.", [appear("n2")]),
        R("Reading text straight from pixels, with no separate OCR (optical character recognition) step, is **OCR-free reading**. Pointing to the region an answer refers to is **grounding**.", [appear("n3", "n4")]),
      ], { source: `${W16} Part 5; key terms` }),
    S("c06-watch1", "watchout", "Watch out: the other failure modes",
      st(lines(["precise counting, left/right relations", "small text at low resolution", "sensitive to wording and resolution", "large, slow, expensive", "bias from web-scale training"], { y0: 80, dy: 105, shown: 5 })),
      [
        R("Hallucination is not the only weakness. Counting exactly and spatial relations are weak, inherited from the CLIP-style encoder: \"there are people\" is easy, \"exactly seven, tallest on the left\" is hard."),
        R("!!Small text fails at low resolution!!. Answers shift with prompt wording and resolution. The models are large, slow and costly, and they carry bias from web-scale data.", [mark("l2")]),
      ], { source: `${W16} Part 5 (failure modes)` }),
    S("c06-watch2", "watchout", "Watch out: fixing a hallucinated number",
      st(code("c1", "cause: language prior fills a value", 500, 100, { tone: "trap" }), code("c2", "cause: too few tokens on small text", 500, 200, { tone: "trap" }),
        code("m1", "fix: higher resolution or tiling", 500, 330, { tone: "reason", hidden: true }), code("m2", "fix: allow \"not legible\", ask evidence", 500, 430, { tone: "reason", hidden: true }),
        code("m3", "fix: OCR or human check on critical fields", 500, 530, { tone: "reason", hidden: true })),
      [
        R("Worksheet P3: an MLLM reads a sugar value from a blurry nutrition label where the number is not legible. Two causes: the language prior, and too few tokens on small text."),
        R("Mitigations: raise resolution or tile; prompt for an exact read with a \"not legible\" option or ask for evidence.", [appear("m1", "m2")]),
        R("In health or compliance a wrong value misleads a decision, so ++put a dedicated OCR model or a human check in the loop++.", [appear("m3")], YR("Padh nahi sakta toh \"not legible\" bolo, number mat banao.")),
      ], { source: `${W16} P3; S7` }),
    S("c06-check", "check", "Check: the invented receipt total",
      st(box("r", "blurry receipt", 300, 250, { w: 220 }), chip("t", "\"Total: ₹1,240\"", 700, 250), label("x", "not legible in the photo", 700, 340, { tone: "trap" })),
      [R("A real Contest 2 question. Diagnose the failure and choose the fix.")],
      { check: {
        prompt: "An MLLM reading a receipt invents a total that is not legible in the image. What happened, and what is the fix?",
        options: [
          "The vision encoder crashed; restart the service",
          "The language prior hallucinated a plausible total; tile at higher resolution and check with OCR",
          "The CLIP similarity was too low; lower the temperature",
          "The projector is broken; retrain stage 1 from scratch",
        ],
        answer: 1,
        why: "Too few visual tokens on the small print plus the LLM's language prior produce a fluent, plausible, invented number. Raising resolution or tiling makes the text legible, and a dedicated OCR check stops the model deciding critical numbers alone.",
        wrong: { 0: "A crash gives an error or nothing, not a confident specific number.", 2: "An MLLM generates text; it does not choose answers by a CLIP similarity threshold.", 3: "Nothing points to the projector; this is the classic hallucination pattern on illegible small text." },
      }, source: `Contest 2 Q18 ${RECON}` }),
    S("c06-exam", "exam", "Exam: hallucination, causes and fixes",
      st(answer([
        ["Definition: confidently stating things not in the image."],
        ["Causes: language prior overrides weak evidence; lossy tokens."],
        ["Example: empty desk → \"a laptop and a mug\"."],
        ["Fixes: more resolution / tiling; ask evidence; OCR or human.", "reason"],
      ], { y0: 100, dy: 110 })),
      [
        R("Self-check S7: \"What is hallucination? Two causes and two mitigations.\" [[Define it, give both causes, an example, then two fixes]].", []),
        R("Causes: the language prior overriding weak visual evidence, and lossy visual tokens from too few tokens or too low resolution.", [appear("a2")]),
        R("Example: the empty desk. Mitigations: raise resolution or tile, ask for evidence or allow \"not legible\", and add an OCR or human check.", [appear("a3", "a4")]),
      ], { source: `${W16} S7` }),
  ]);

// ===== c07 · Evaluating free text =====
C("c07", "Evaluating free-text answers",
  "Short closed answers: VQA accuracy (exact or normalised match). Open answers: benchmark suites, human evaluation, model-graded evaluation (with bias caveats). One benchmark number can hide hallucination.",
  [
    S("c07-why", "why", "Two right answers, different words",
      st(chip("ref", "reference: \"a tennis racket\"", 500, 130), chip("a1", "\"racket\"", 300, 280, H), chip("a2", "\"he holds a racquet\"", 680, 280, H),
        label("x", "exact match says wrong", 500, 380, { tone: "trap", hidden: true })),
      [
        R("Question: \"What is the person holding?\" The reference answer is \"a tennis racket\"."),
        R("One model says \"racket\". Another says \"he holds a racquet\". ==Both are right==.", [appear("a1", "a2")]),
        R("An exact-match score marks both wrong. ++Free text is genuinely hard to score++, and word-overlap counts are crude.", [appear("x")]),
      ], { source: `${W16} Part 5 (evaluation)` }),
    S("c07-build", "build", "Three ways to score",
      st(lines(["short answers: match the reference", "open answers: people judge them", "open answers: a strong model judges", "benchmark suites: VQA, documents, hallucination"], { y0: 100, dy: 110 })),
      [
        R("For short, closed answers, compare with reference answers by exact or normalised match. This works when answers are a word or two."),
        R("For open descriptions and reasoning, use people to judge the answers, the gold standard but slow.", [appear("l2")]),
        R("Increasingly, ==a strong model judges the answers==. It is fast, but it has its own biases.", [appear("l3")]),
        R("Teams also run benchmark suites: general question answering, document reading, and ++hallucination-specific tests++.", [appear("l4")]),
      ], { source: `${W16} Part 5 (evaluation)` }),
    S("c07-name", "name", "Name it: VQA accuracy, model-graded evaluation",
      st(code("n1", "VQA accuracy = match to reference answers", 500, 160), code("n2", "model-graded evaluation = a model judges", 500, 290, H),
        code("n3", "pick the metric of the real task", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Matching short answers to references is VQA accuracy. A strong model judging open answers is **model-graded evaluation**; remember its bias caveat.", [appear("n2")]),
        R("The block 7 rule still holds: ++pick the metric that reflects the real task++.", [appear("n3")], YR("Ek benchmark number hallucination chhupa sakta hai.")),
      ], { source: `${W16} Part 5; key terms` }),
    S("c07-watch", "watchout", "Watch out: one high score",
      st(code("s", "general benchmark: 82% ✓", 500, 150), code("h", "receipt totals: hallucinated ✗", 500, 280, { tone: "trap", hidden: true }),
        code("r", "test the cases you care about", 500, 420, { tone: "reason", hidden: true })),
      [
        R("A team reports a high general benchmark score to its leaders. !!That one number can hide hallucination on the cases that matter!!, such as totals on receipts.", [appear("h")]),
        R("Measure on the real task, add a hallucination check on critical fields, and do not treat model-graded or human scores as automatically perfect.", [appear("r")]),
      ], { source: `${W16} MCQ 10; Part 5 (WS7 callback)` }),
    S("c07-check", "check", "Check: the high VQA score",
      st(code("s", "general VQA benchmark: high", 500, 250), label("q", "what is the risk?", 500, 340, { tone: "look" })),
      [R("A worksheet question about reporting one benchmark number.")],
      { check: {
        prompt: "A team evaluates their MLLM only with a general VQA accuracy benchmark and reports a high score to leadership. What risk does the worksheet's metric-honesty callback warn about?",
        options: [
          "VQA accuracy cannot be computed for MLLMs because their output is free text",
          "Model-graded evaluation should replace VQA accuracy because it removes all bias",
          "A single aggregate score can hide hallucination on the cases that matter, so pick a metric that reflects the real task",
          "Human evaluation is always better, so the benchmark should be discarded",
        ],
        answer: 2,
        why: "A general benchmark number averages over many easy cases and can hide hallucination exactly where it matters. Choose the metric that reflects the real task and check critical fields for hallucination, as block 7 taught.",
        wrong: { 0: "VQA accuracy is computable for short answers against reference answers.", 1: "Model-graded evaluation has its own bias; it is not bias-free.", 3: "Human evaluation is one option, not an automatic replacement for every benchmark." },
      }, source: `${W16} MCQ 10` }),
    S("c07-exam", "exam", "Exam line: scoring an MLLM",
      st(code("e1", "short: VQA accuracy", 500, 150), code("e2", "open: human + model-graded", 500, 270, H), code("e3", "+ hallucination check", 500, 390, H)),
      [
        R("When asked how to evaluate an MLLM, split by answer type: short closed answers use VQA accuracy, open answers use human and model-graded evaluation.", [appear("e2")]),
        R("[[Add that one benchmark number can hide hallucination, so measure the real task and check critical fields]].", [appear("e3")]),
      ], { source: `${W16} Part 5` }),
  ]);

// ===== c08 · Choosing the tool =====
C("c08", "Choosing: MLLM, CLIP or a specialist",
  "Trust an MLLM for open questions, description and reading; use CLIP for fast open-vocabulary tags; use a fine-tuned detector, classifier or OCR for exact counts, locations and safety calls.",
  [
    S("c08-why", "why", "Four requests, three tools",
      st(lines(["\"Answer questions about this insurance form\"", "\"Tag 100k photos tonight, no labels\"", "\"Count cars per lane, audited\"", "\"What looks wrong with this weld?\""], { y0: 110, dy: 110, shown: 4 })),
      [
        R("Four requests arrive in one week. A form assistant. A tagging job tonight with no labels. An audited vehicle count. An inspector who wants to ask about welds in plain English."),
        R("Each one needs a different tool, or a pair of tools. ==The skill is choosing==, and saying why. Let us build the comparison first.", [mark("l3")]),
      ], { source: `${W16} P2` }),
    S("c08-build1", "build", "Compare the three tools",
      tb("tools", { hidden: allRowIds("tools", 1) }),
      [
        R("Output: an MLLM writes free text, CLIP gives a score, a fine-tuned model gives labels, boxes or masks."),
        R("Open questions: only the MLLM. Exact counts and locations: the fine-tuned model is strong; the MLLM is weak; CLIP cannot.", [appear(...rowIds("tools", "open questions"), ...rowIds("tools", "exact count / where"))]),
        R("Labels: only the fine-tuned model needs them. Cost: the MLLM is high because each image costs hundreds of tokens.", [appear(...rowIds("tools", "needs labels"), ...rowIds("tools", "cost"))]),
        R("So each wins somewhere: ==MLLM for reasoning and documents==, CLIP for fast tags, fine-tuned for peak accuracy.", [appear(...rowIds("tools", "best for"))]),
      ], { source: `${W16} Part 5 comparison table` }),
    S("c08-build2", "build", "The DECIDE table, row by row",
      tb("decide16", { hidden: allRowIds("decide16", 2) }),
      [
        R("The worksheet's decision table. Open questions or description: an MLLM. Forms, receipts, charts: an MLLM, with tiling for resolution."),
        R("Small text read wrongly: raise resolution or tile. Exact totals, IDs (identity numbers) and safety values: a specialist such as OCR, and verify the MLLM.", [appear(...rowIds("decide16", "small text read wrongly"), ...rowIds("decide16", "exact totals, IDs, safety values"))]),
        R("Precise count or location: a detector or segmenter. Fast open tags with no reasoning: CLIP zero-shot.", [appear(...rowIds("decide16", "precise count or location"), ...rowIds("decide16", "fast open tags, no reasoning"))]),
        R("Confidently wrong: more tokens, ask for evidence, add a check. ==Too slow or costly: fewer visual tokens or a smaller model==.", [appear(...rowIds("decide16", "confidently wrong"), ...rowIds("decide16", "too slow or too costly"))]),
      ], { source: `${W16} DECIDE table` }),
    S("c08-build3", "build", "Two systems with the MLLM on top",
      st(box("doc", "document assistant", 250, 100, { w: 260 }), chip("d1", "MLLM + tiling", 250, 200, H), chip("d2", "OCR checks totals", 250, 300, H),
        box("ins", "inspector assistant", 750, 100, { w: 260 }), chip("i1", "detector decides", 750, 200, H), chip("i2", "MLLM explains", 750, 300, H),
        code("rule", "the MLLM is never the pass/fail", 500, 460, { tone: "trap", hidden: true })),
      [
        R("Scenario A, a document assistant: the MLLM reads scanned forms, tiled for small print. For exact numbers like totals and IDs, ==a dedicated OCR or parser checks them==.", [appear("d1", "d2")]),
        R("Scenario B, an inspector or clinician asks plain-English questions. A fine-tuned detector or classifier makes the safety call; the MLLM explains and answers follow-ups using that output.", [appear("i1", "i2")]),
        R("++The MLLM must not be the diagnosis or the pass/fail++: it hallucinates and cannot certify accuracy.", [appear("rule")]),
      ], { source: `${W16} Part 6 scenarios` }),
    S("c08-build4", "build", "Design: the shelf-query tool",
      st(chip("ph", "shelf photo", 120, 120), box("det", "detector: find + crop", 420, 120, { w: 280 }), box("ml", "MLLM: reason vs plan", 790, 120),
        chip("pl", "planogram text", 780, 260, H), code("g1", "guard: ground stock calls in detections", 500, 400, { hidden: true }),
        code("g2", "eval: recall, precision, hallucination", 500, 500, { hidden: true })),
      [
        R("Worksheet P4: staff photograph a shelf and ask \"Which products are out of stock or misplaced?\" A detector finds and crops the products; the MLLM reasons over the tiled image.", [arrow("ph", "det"), arrow("det", "ml")]),
        R("It compares against the planogram, the correct layout as text. The detector does precise finding; the MLLM is the language layer.", [appear("pl"), arrow("pl", "ml")]),
        R("Guards: tie stock answers to the detector's outputs and verify counts; tile and add OCR for small labels. Evaluate on labelled shelves: ++per-item recall, precision and a hallucination rate++ before it triggers restocking alone.", [appear("g1", "g2")]),
      ], { source: `${W16} P4` }),
    S("c08-name", "name", "Name it: specialist-in-the-loop",
      st(code("n1", "specialist decides · MLLM explains", 500, 180), code("n2", "trust: open reasoning, reading", 500, 310, { tone: "reason", hidden: true }),
        code("n3", "verify: counts, locations, safety", 500, 420, { tone: "trap", hidden: true })),
      [
        R("When a fine-tuned model makes the precise call and the MLLM explains and converses, the design is **specialist-in-the-loop**."),
        R("Rule of thumb: trust MLLMs for open reasoning and reading. ++Verify them for counting, localisation and safety-critical accuracy++.", [appear("n2", "n3")], YR("MLLM baat karta hai, faisla specialist karta hai.")),
      ], { source: `${W16} key terms; Part 5 takeaway` }),
    S("c08-watch", "watchout", "Watch out: the fluent answer is not the audited one",
      st(code("t", "an MLLM for an audited count ✗", 500, 160, { tone: "trap" }), code("r", "a fine-tuned detector ✓", 500, 280, { tone: "reason", hidden: true }),
        code("t2", "CLIP for an open question ✗", 500, 420, { tone: "trap", hidden: true })),
      [
        R("A tempting answer: \"use the MLLM for the vehicle count, it gives the most detailed description\". !!Detail in words is not counting accuracy!!.", [appear("r")]),
        R("Equally wrong is CLIP for the weld question: CLIP cannot write an answer. Match the tool to what the task needs, not to how impressive it sounds.", [appear("t2")]),
      ], { source: `${W16} P2` }),
    S("c08-check", "check", "Check: the conveyor-belt count",
      st(box("belt", "conveyor belt", 500, 220, { w: 240 }), label("q", "audited count of defects", 500, 310, { tone: "look" })),
      [R("A worksheet question. Pick the best tool and the reason.")],
      { check: {
        prompt: "A factory needs an audited, high-accuracy system that counts defective units per hour on a conveyor belt, with a fixed list of defect types and no need for natural-language explanations. Which tool fits best?",
        options: [
          "An MLLM, because its free-form output gives the most detailed defect descriptions",
          "A fine-tuned specialist model, because precise counting and localisation are its strength and the defect list is fixed",
          "CLIP zero-shot, because it needs no labelled data",
          "A resampler, because fewer visual tokens improve counting",
        ],
        answer: 1,
        why: "An audited count needs precise localisation and counting with a fixed, known label set. A fine-tuned task model is strong and cheap at exactly that. MLLMs count poorly and can hallucinate; CLIP cannot count at all.",
        wrong: { 0: "MLLMs are weak at precise counting and cannot certify accuracy, however fluent.", 2: "CLIP scores whole images against text; it cannot count objects.", 3: "Token reduction lowers cost and can drop detail; it does not improve counting." },
      }, source: `${W16} MCQ 7` }),
    S("c08-exam", "exam", "Exam: trust and do not trust",
      st(answer([
        ["Trust: open questions on a scanned form; describing a scene."],
        ["Why: open reasoning and reading; no fixed-label model can do it."],
        ["Do not trust alone: audited vehicle counts; weld pass/fail."],
        ["Why: weak counting and localisation, hallucination.", "trap"],
        ["Design: a specialist decides; the MLLM explains.", "reason"],
      ])),
      [
        R("Self-check S8: \"Give a task you would trust an MLLM for and one you would not.\" [[Name a trusted task with its reason, then an untrusted one with its reason]].", []),
        R("Trusted: open questions on a form, or describing a scene, because that is open reasoning and reading.", [appear("a2")]),
        R("Not trusted alone: an audited count or a safety pass/fail, because MLLMs count and localise poorly and hallucinate. A specialist decides; the MLLM explains.", [appear("a3", "a4", "a5")]),
      ], { source: `${W16} S8` }),
  ]);

// ===== c09 · Promptable segmentation =====
C("c09", "Promptable, class-agnostic segmentation",
  "Contest 2 Q6: SAM returns a class-agnostic mask with no class name. It knows where boundaries are, not what things are; the prompt supplies the what.",
  [
    S("c09-why", "why", "Coral, barnacles, and last week's new species",
      st(box("seg", "trained segmenter: road, car, person", 500, 120, { w: 460 }), chip("cor", "coral?", 300, 280, H), chip("new", "new species?", 700, 280, H),
        code("re", "new class → new masks → retrain", 500, 430, { tone: "trap", hidden: true })),
      [
        R("Block 10's segmenters, such as a U-Net, learn a fixed set of classes from labelled masks. One trained on road, car and person ==stalls on coral==.", [appear("cor")]),
        R("A marine biologist wants coral, barnacles, and a species found last week. No labelled masks exist, and the list keeps changing.", [appear("new")]),
        R("Each new class means new masks and retraining. ++A closed list can never keep up++.", [appear("re")]),
      ], { source: `${W17} Part 1` }),
    S("c09-pic", "picture", "Picture it: a tracer who never names",
      st(box("tr", "expert tracer", 500, 160, { w: 240 }), chip("you", "you point: \"that one\"", 500, 300, H), chip("out", "perfect outline, no name", 500, 430, { tone: "look", hidden: true })),
      [
        R("Imagine an expert tracer with a sharp pencil. You point at something in a photo and say \"that one\".", [appear("you")]),
        R("They trace its outline perfectly, around fins, gaps and shadows. ++But they never tell you what it is++: you have to know that yourself.", [appear("out")]),
      ], { source: `${W17} Part 1 (new analogy)` }),
    S("c09-build", "build", "Point, and get a mask",
      st(box("img", "reef photo", 200, 200, { w: 200 }), chip("click", "click ●", 200, 320, H), box("mdl", "point-and-mask model", 560, 200, { w: 300 }),
        chip("mask", "mask of that colony", 560, 340, H), label("nolab", "no class label", 560, 420, { tone: "trap", hidden: true }), label("notr", "no training for coral", 560, 480, { hidden: true })),
      [
        R("A newer kind of model works differently. You click once on a coral colony.", [appear("click"), arrow("img", "mdl")]),
        R("It returns ==a mask for exactly that object==, the colony you clicked.", [appear("mask"), arrow("mdl", "mask")]),
        R("The mask has no class label, and the model was never trained on coral. ++It knows where boundaries are; your click said which thing++.", [appear("nolab", "notr")]),
      ], { source: `${W17} Part 1` }),
    S("c09-name", "name", "Name it: promptable segmentation, SAM, class-agnostic",
      st(code("n1", "promptable: segment whatever I point at", 500, 110), code("n2", "SAM = Segment Anything Model", 500, 220, H),
        code("n3", "class-agnostic: the where, not the what", 500, 330, H), code("n4", "spatial prompt: point, box or mask", 500, 440, H)),
      [
        R("Giving a prompt and getting a mask, with no per-task training, is **promptable segmentation**. The famous model is SAM, the Segment Anything Model.", [appear("n2")]),
        R("Its masks carry no label: they are **class-agnostic**. SAM supplies the \"where\"; your prompt supplies the \"what\".", [appear("n3")]),
        R("A click, box or rough mask is a **spatial prompt**, a place in the image, unlike CLIP's text prompts.", [appear("n4")], YR("SAM: kahan hai, yeh batata hai. Kya hai, yeh nahi.")),
      ], { source: `${W17} Part 1; key terms` }),
    S("c09-watch", "watchout", "Watch out: SAM or a trained segmenter?",
      st(code("a", "20 fixed driving classes, benchmark", 500, 110), code("aa", "→ trained segmenter ✓", 500, 210, { tone: "reason", hidden: true }),
        code("b", "click any organism, no labels", 500, 340, H), code("bb", "→ SAM ✓", 500, 440, { tone: "reason", hidden: true }),
        label("t", "SAM never names", 500, 530, { tone: "trap", hidden: true })),
      [
        R("Reflect (a): label every pixel of dashcam video into 20 fixed classes for a benchmark. Classes are known, every pixel needs a name, and labels exist: a trained segmenter.", [appear("aa")]),
        R("Reflect (b): a biologist clicks any organism, including unlabelled species. Open objects, click-driven: SAM.", [appear("b", "bb")]),
        R("!!SAM does not name anything!!, so (a) cannot be SAM alone.", [appear("t")]),
      ], { source: `${W17} Reflect (Part 1); MCQ 1` }),
    S("c09-check", "check", "Check: what SAM gives back",
      st(box("img", "image", 300, 250, { w: 160 }), chip("c", "click ●", 300, 360), box("sam", "SAM", 650, 250, { w: 140 }), label("q", "returns …?", 650, 340, { tone: "look" })),
      [R("A real Contest 2 question. Choose exactly what SAM returns.")],
      { check: {
        prompt: "What does SAM return?",
        options: ["A mask together with the object's class name", "A class-agnostic mask, with no class name", "A bounding box and a class probability", "A caption describing the object"],
        answer: 1,
        why: "SAM knows where object boundaries are, not what objects are. For a prompt it returns masks with confidence scores and no label. To name a mask you pair SAM with a naming model such as CLIP.",
        wrong: { 0: "SAM never outputs a class name; naming needs CLIP or another model.", 2: "Boxes with class probabilities are a detector's output.", 3: "Captions come from an MLLM, not from SAM." },
      }, source: `Contest 2 Q6 ${RECON}` }),
    S("c09-exam", "exam", "Exam: promptable vs trained",
      st(answer([
        ["Trained (L10): fixed classes, needs labelled masks, retrain for new."],
        ["Promptable: point, box or mask at test time → mask for that object."],
        ["No per-task training; works on unseen objects."],
        ["Class-agnostic: no label; SAM gives where, prompt gives what.", "reason"],
      ], { y0: 100, dy: 110 })),
      [
        R("Self-check S1: \"How does promptable segmentation differ from trained segmentation, and what does class-agnostic mean?\" [[Contrast the two, then define class-agnostic]].", []),
        R("Trained segmentation learns a closed class set from labelled masks. Promptable segmentation takes a spatial prompt at test time and returns that object's mask, with no training.", [appear("a2", "a3")]),
        R("Class-agnostic: the mask carries no label. SAM knows where, not what.", [appear("a4")]),
      ], { source: `${W17} S1` }),
  ]);

// ===== c10 · Encode once, decode many =====
C("c10", "SAM's three parts: encode once, decode many",
  "Contest 2 Q2: the image encoder (heavy ViT) runs once per image and is cached; the prompt encoder and mask decoder run for every prompt.",
  [
    S("c10-why", "why", "A click must feel instant",
      st(chip("c1", "click", 150, 160), chip("c2", "click", 150, 260), chip("c3", "click", 150, 360), box("big", "big ViT: 450 ms", 560, 260, { w: 260 }),
        code("slow", "every click waits 450 ms?", 560, 430, { tone: "trap", hidden: true })),
      [
        R("An annotator clicks, looks, clicks again, maybe twenty times on one image. Each response must feel instant."),
        R("But a big ViT that understands the whole image takes about 450 ms (milliseconds) per run. If every click re-ran it, ==the tool would feel sluggish==.", [arrow("c1", "big"), appear("slow")]),
        R("++Most of the work does not depend on where you click++. So SAM splits the job.", [tone("muted", "c2", "c3")]),
      ], { source: `${W17} Part 2` }),
    S("c10-build1", "build", "The three parts",
      st(box("enc", "heavy ViT", 160, 120, { w: 200 }), chip("emb", "cached feature grid", 200, 260, H),
        chip("pt", "click / box", 520, 120), box("pe", "light prompt step", 520, 260, { w: 240 }),
        box("dec", "tiny decoder: 2 layers", 830, 260), chip("out", "mask + score", 830, 400, H)),
      [
        R("Part one: a heavy ViT reads the whole image ==once== and produces a grid of feature vectors, which is stored. It has no idea where you will click.", [arrow("enc", "emb"), appear("emb")]),
        R("Part two: a light step turns your click or box into a few small tokens, a position plus a learned \"this is a foreground point\" tag.", [arrow("pt", "pe")]),
        R("Part three: a tiny two-layer transformer lets the prompt tokens and the stored grid attend to each other, both ways. It outputs a mask and a confidence score ++in milliseconds++.", [arrow("pe", "dec"), arrow("emb", "dec"), appear("out")]),
      ], { source: `${W17} Part 2` }),
    S("c10-build2", "build", "Run the clicks: a millisecond counter",
      st(code("enc", "heavy part once: 450 ms", 500, 90), code("cnt", "total: 450 ms", 500, 200, { tone: "look" }),
        code("one", "click 1: 450 + 5 = 455 ms", 500, 310, H), code("twenty", "20 clicks: 450 + 20 × 5 = 550 ms", 500, 410, H),
        code("naive", "re-encode each: 20 × 455 = 9100 ms", 500, 520, { tone: "trap", hidden: true })),
      [
        R("Encoder 450 ms, once. Decoder 5 ms, per click. The first click pays both: 450 + 5 = 455 ms.", [appear("one"), set("cnt", "total: 455 ms")]),
        R("Clicks 2 to 20 each add only the decoder: 5 ms. Twenty clicks: 450 + 100 = ==550 ms, only about 1.2× one click==.", [appear("twenty"), set("cnt", "total: 550 ms")]),
        R("If you re-encoded on every click: 20 × 455 = 9100 ms, about 16× slower. ++The split is the whole reason SAM is usable interactively++.", [appear("naive")]),
      ], { source: `${W17} Part 2 worked example` }),
    S("c10-name1", "name", "Name it: image encoder, image embedding",
      st(code("n1", "image encoder: heavy ViT, once per image", 500, 160), code("n2", "image embedding: its cached output", 500, 300, H)),
      [
        R("The heavy ViT is SAM's **image encoder**. It runs once per image, up front."),
        R("Its output grid is the **image embedding**. It is cached and reused for every prompt on that image. ++Refining is just more prompt tokens into the same cached embedding++.", [appear("n2")]),
      ], { source: `${W17} Part 2; key terms` }),
    S("c10-name2", "name", "Name it: prompt encoder, mask decoder, encode once",
      st(code("n1", "prompt encoder: prompt → few tokens", 500, 110), code("n2", "mask decoder: 2 layers, two-way attention", 500, 230, H),
        code("n3", "encode once, decode many", 500, 360, { tone: "reason", hidden: true }), label("n4", "mask prompts: tiny conv net, added", 500, 450, { hidden: true })),
      [
        R("The light step is the **prompt encoder**. A rough mask prompt is handled by a tiny convolutional network and added to the image embedding.", [appear("n4")]),
        R("The tiny transformer is the **mask decoder**: two layers, two-way attention, masks plus confidence scores.", [appear("n2")]),
        R("The design is **encode once, decode many**: heavy encode once, cheap decode per prompt.", [appear("n3")], YR("Encoder ek baar, decoder har click.")),
      ], { source: `${W17} Part 2 key insight` }),
    S("c10-watch", "watchout", "Watch out: swapped roles, free prompts",
      st(code("t1", "mask decoder cached, encoder per click ✗", 500, 130, { tone: "trap" }), code("r1", "encoder cached, decoder per click ✓", 500, 240, { tone: "reason", hidden: true }),
        code("t2", "extra prompts cost 0 ms ✗", 500, 380, { tone: "trap", hidden: true }), code("r2", "each prompt adds a small decode ✓", 500, 490, { tone: "reason", hidden: true })),
      [
        R("Trap 1 swaps heavy and light: \"the decoder is cached, the encoder runs per click\". !!The decoder needs the prompt, so it cannot run before one exists!!.", [appear("r1")]),
        R("Trap 2: \"500 masks come from one decoder pass at no extra cost\". No: each prompt still adds a small decoder pass, just far less than re-encoding.", [appear("t2", "r2")]),
      ], { source: `${W17} MCQ 2, MCQ 6` }),
    S("c10-check", "check", "Check: which part runs once",
      st(box("a", "image encoder", 180, 250), box("b", "prompt encoder", 500, 250), box("c", "mask decoder", 820, 250), label("q", "runs once per image?", 500, 360, { tone: "look" })),
      [R("A real Contest 2 question. Which part runs once and is cached?")],
      { check: {
        prompt: "Which SAM part runs once per image and is cached?",
        options: ["The mask decoder", "The prompt encoder", "The image encoder", "All three re-run for every prompt"],
        answer: 2,
        why: "The image encoder is the heavy ViT, so it runs once per image and its embedding is cached. The light prompt encoder and the two-layer mask decoder re-run for each prompt, which is why later clicks cost only milliseconds.",
        wrong: { 0: "The mask decoder needs the prompt as input, so it runs per prompt.", 1: "Each new click or box must be encoded, so the prompt encoder runs per prompt.", 3: "Re-running everything per click is the naive design: 9100 ms instead of 550 ms for twenty clicks." },
      }, source: `Contest 2 Q2 ${RECON}` }),
    S("c10-exam", "exam", "Exam: SAM's components",
      st(answer([
        ["Image encoder: large ViT, heavy; once per image; embedding cached."],
        ["Prompt encoder: light; points / boxes / masks → prompt tokens."],
        ["Mask decoder: light; 2 layers, two-way attention → masks + scores."],
        ["Example: 450 + 20 × 5 = 550 ms vs 9100 ms naive.", "reason"],
      ], { y0: 100, dy: 110 })),
      [
        R("Self-check S2: \"Name SAM's three components and which is heavy vs light.\" [[One line per part with heavy or light and when it runs, then the number example]].", []),
        R("Image encoder: heavy, once per image, cached. Prompt encoder: light, turns prompts into tokens.", [appear("a2")]),
        R("Mask decoder: light, two-way attention, masks and scores in milliseconds per prompt. Finish with 550 ms against 9100 ms.", [appear("a3", "a4")]),
      ], { source: `${W17} S2` }),
  ]);

// ===== c11 · SAM cost by hand =====
C("c11", "SAM cost by hand",
  "k clicks on one image = encoder + k × decoder; naive = k × (encoder + decoder). Worksheet P1 (300/8): 308, 380, 3080 ms.",
  [
    S("c11-why", "why", "The interview number for SAM",
      st(code("f1", "k clicks = E + k × D", 500, 180), code("f2", "naive = k × (E + D)", 500, 320, { tone: "trap", hidden: true })),
      [
        R("Exams and interviews ask SAM's cost with new numbers each time. Call the encoder time E and the decoder time D. On one image, k clicks cost ==E once plus D for every click==."),
        R("The naive design re-encodes on each click, so it pays E + D every time. ++Same symbols, very different totals++.", [appear("f2")]),
      ], { source: `${W17} Part 2` }),
    S("c11-build1", "build", "Worksheet P1: encoder 300 ms, decoder 8 ms",
      st(lines(["1st click: 300 + 8 = 308 ms", "10 clicks: 300 + 10 × 8 = 380 ms", "naive: 10 × 308 = 3080 ms", "cached embedding → only 8 ms per click"], { y0: 100, dy: 110, tones: { 3: "trap", 4: "reason" } })),
      [
        R("The first click on a fresh image pays both parts: 300 + 8 = 308 ms."),
        R("Ten clicks on the same image: 300 + 10 × 8 = 300 + 80 = 380 ms.", [appear("l2")]),
        R("Naively re-encoding on every click: 10 × (300 + 8) = ==3080 ms==, about eight times slower.", [appear("l3")]),
        R("Why does clicking feel instant after the first? ++The image embedding is cached, so only the 8 ms decoder re-runs++.", [appear("l4")]),
      ], { source: `${W17} P1` }),
    S("c11-build2", "build", "Self-check S3, and 500 objects",
      st(lines(["400 + 6 = 406 · 15 clicks: 400 + 90 = 490", "naive: 15 × 406 = 6090 ms", "500 objects: 450 + 500 × 5 = 2950 ms", "full re-run: 500 × 455 = 227500 ms (≈ 77×)"], { y0: 100, dy: 110, tones: { 4: "trap" } })),
      [
        R("Self-check S3: encoder 400 ms, decoder 6 ms. One click 406 ms; fifteen clicks 400 + 90 = 490 ms, still about 1.2× one click.", []),
        R("Naive re-encoding: 15 × 406 = 6090 ms.", [appear("l2")]),
        R("Reflect: 500 objects in one big image, with the 450/5 ms numbers. One encode plus 500 decodes is 2950 ms.", [appear("l3")]),
        R("Re-running the full model 500 times is 227,500 ms, ==roughly 77× more==. A point grid of prompts makes this automatic.", [appear("l4")]),
      ], { source: `${W17} S3; Reflect (Part 2)` }),
    S("c11-name", "name", "Name it: the two formulas",
      st(code("n1", "cached: E + k·D", 500, 150), code("n2", "naive: k·(E + D)", 500, 270), code("n3", "speed-up = naive ÷ cached", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Write the two formulas at the top of every SAM cost answer: the cached design costs E + kD, and the naive design costs k(E + D)."),
        R("If the question asks \"how many times faster\", divide naive by cached. With E = 500, D = 12 and 8 clicks: 4096 ÷ 596 ≈ 6.9, ++not 8++.", [appear("n3")], YR("Pehle E ek baar, phir har click pe sirf D.")),
      ], { source: `${W17} MCQ 8` }),
    S("c11-watch", "watchout", "Watch out: three wrong totals",
      st(code("q", "E = 400, D = 10, 15 clicks", 500, 90), code("w1", "150 ms (forgot E) ✗", 500, 200, { tone: "trap" }),
        code("w2", "400 ms (forgot the clicks) ✗", 500, 300, { tone: "trap" }), code("w3", "6150 ms (re-encoded) ✗", 500, 400, { tone: "trap" }),
        code("ok", "the right shape: E + 15 × D", 500, 510, { tone: "reason", hidden: true })),
      [
        R("Worksheet MCQ: encoder 400 ms, decoder 10 ms, fifteen clicks. The wrong options each drop a piece. !!150 ms forgets the one-time encoder!!. 400 ms forgets the clicks. 6150 ms re-encodes every time."),
        R("The right total keeps both pieces: one encoder plus fifteen decoder passes. Work it out yourself in the check.", [appear("ok")]),
      ], { source: `${W17} MCQ 4` }),
    S("c11-check", "check", "Check: fifteen clicks",
      st(code("q", "E = 400 ms · D = 10 ms · 15 clicks", 500, 250), label("h", "same image", 500, 340, { tone: "look" })),
      [R("A worksheet numerical. Type the total in milliseconds.")],
      { check: {
        prompt: "SAM's image encoder takes 400 ms and runs once per image. Its mask decoder takes 10 ms and runs once per prompt. What is the total cost, in ms, of 15 clicks on the same image?",
        answer: "550",
        why: "Pay the encoder once, 400 ms, then one 10 ms decoder pass per click: 15 × 10 = 150 ms. Total 400 + 150 = 550 ms. Re-encoding on every click would cost 15 × 410 = 6150 ms.",
        wrong: { "150": "That counts only the decoder passes. Add the one-time encoder: 400 ms.", "400": "That is only the encoder. Each of the 15 clicks still adds 10 ms.", "6150": "That re-encodes on every click, which SAM's cached embedding avoids." },
      }, source: `${W17} MCQ 4` }),
    S("c11-exam", "exam", "Exam line: SAM cost",
      st(code("e1", "1 click = E + D", 500, 150), code("e2", "k clicks = E + kD · naive k(E + D)", 500, 270, H), code("e3", "why instant: embedding cached", 500, 390, H)),
      [
        R("Lay out each SAM numerical the same way: the first click, k clicks, the naive total, then the speed-up if asked.", [appear("e2")]),
        R("[[Finish with the reason: the image embedding is cached after the first encode, so later clicks only re-run the light decoder]].", [appear("e3")]),
      ], { source: `${W17} P1(d); S3` }),
  ]);

// ===== c12 · Prompts and ambiguity =====
C("c12", "Prompts and ambiguity",
  "One click can mean part, object or group, so SAM returns several masks (typically three) with IoU confidence scores; a box is the least ambiguous prompt; more clicks refine.",
  [
    S("c12-why", "why", "One click on a shirt",
      st(box("img", "crowd photo", 250, 200, { w: 200 }), chip("c", "click on a shirt ●", 250, 320), chip("q1", "the shirt?", 700, 130, H), chip("q2", "the person?", 700, 230, H), chip("q3", "the whole group?", 700, 330, H)),
      [
        R("You click once on a person's shirt in a crowd photo. What did you mean?"),
        R("Maybe the shirt. Maybe the whole person. Maybe the group they stand in. ==Each is a correct answer for some intention==.", [appear("q1", "q2", "q3")]),
        R("++A single point cannot reveal what you meant++. Guessing one would often be wrong.", [mark("c")]),
      ], { source: `${W17} Part 3` }),
    S("c12-build1", "build", "Return three masks, each with a score",
      st(chip("c", "one click", 120, 300), chip("m1", "shirt (part) 0.72", 470, 150, H), chip("m2", "person (object) 0.94", 470, 300, H), chip("m3", "group 0.65", 470, 450, H),
        label("pick", "pick or let the user choose", 835, 300, { tone: "reason", hidden: true })),
      [
        R("So the model does not guess one. It returns ==several masks at once==, typically three: a part, a whole object and a larger group.", [appear("m1", "m2", "m3")]),
        R("Each comes with a confidence score, the model's own estimate of that mask's quality. Here: shirt 0.72, person 0.94, group 0.65.", [mark("m2")]),
        R("The interface picks the best, or ++lets the user choose++ the one they meant.", [appear("pick")]),
      ], { source: `${W17} Part 3 figure` }),
    S("c12-build2", "build", "The prompt menu, and refining",
      st(lines(["point: foreground (include) or background (exclude)", "box: a rough rectangle, strong localisation", "mask: a coarse mask, cleaned up", "text: research only; name with CLIP later", "+ another click → one cheap decoder pass"], { y0: 80, dy: 105, tones: { 5: "reason" } })),
      [
        R("The full prompt menu. A point says \"include this\" (foreground) or \"exclude this\" (background).", []),
        R("A box around the target gives strong, unambiguous localisation. A coarse mask, perhaps from another model, gets refined into a clean one.", [appear("l2", "l3")]),
        R("Text prompts are a research extension; the original model takes only places, not words.", [appear("l4")]),
        R("To refine, add clicks: a foreground click on the arm, a background click on the crowd. ++Each is one cheap decoder pass++ on the cached embedding.", [appear("l5")]),
      ], { source: `${W17} Part 3` }),
    S("c12-name", "name", "Name it: multi-mask output, IoU confidence",
      st(code("n1", "multi-mask output: part · object · group", 500, 160), code("n2", "IoU head: predicts each mask's quality", 500, 300, H),
        code("n3", "propose the valid few, then score", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Returning several scored masks for one prompt is the **multi-mask output**."),
        R("Each score estimates the mask's IoU (intersection over union) with the true object, from block 7. A small IoU head predicts it, so you can pick the best.", [appear("n2")]),
        R("SAM's answer to ambiguity: ++do not guess one; propose the valid few and score them++.", [appear("n3")], YR("Ek click, teen masks: part, object, group.")),
      ], { source: `${W17} Part 3 key insight` }),
    S("c12-watch", "watchout", "Watch out: why three masks?",
      st(code("t1", "three masks because SAM is unreliable ✗", 500, 130, { tone: "trap" }), code("r1", "because one click is ambiguous ✓", 500, 240, { tone: "reason", hidden: true }),
        code("t2", "one point is always enough ✗", 500, 380, { tone: "trap", hidden: true }), code("r2", "a box is the least ambiguous ✓", 500, 490, { tone: "reason", hidden: true })),
      [
        R("Near miss: \"SAM returns three masks to make up for low confidence on crowds\". !!The ambiguity is in the prompt, not in the model!!.", [appear("r1")]),
        R("Second near miss: \"one click always pins the object\". No; a rough box constrains the region tightly, so it rarely needs nested options. A background point is still a point.", [appear("t2", "r2")]),
      ], { source: `${W17} MCQ 3, MCQ 9` }),
    S("c12-check", "check", "Check: the least ambiguous prompt",
      st(chip("p", "point", 200, 250), chip("bg", "background point", 470, 250), chip("bx", "box", 730, 250), chip("m", "coarse mask", 500, 370)),
      [R("A worksheet question about prompt types. Pick the least ambiguous one.")],
      { check: {
        prompt: "Among SAM's prompt types, which gives the strongest, most unambiguous localisation on its own, without needing extra refinement clicks?",
        options: [
          "A single foreground point, since one click always isolates the object",
          "A background point, since excluding is more precise than including",
          "A rough box drawn around the target",
          "A coarse mask prompt, since it needs no input at all",
        ],
        answer: 2,
        why: "A box constrains the region far more tightly than a point, so SAM rarely faces the part, object or group ambiguity a single click causes. Points, foreground or background, carry the same nested ambiguity.",
        wrong: { 0: "One click is the worksheet's own example of ambiguity: shirt, person or group.", 1: "A background point is still a point with the same ambiguity; it only says what to leave out.", 3: "A coarse mask must come from somewhere, often another model, and it is refined by SAM; it is not input-free." },
      }, source: `${W17} MCQ 9` }),
    S("c12-exam", "exam", "Exam: the ambiguous click",
      st(answer([
        ["Why ambiguous: one point can mean part, object or group."],
        ["Response: multi-mask output, usually three masks."],
        ["Each with an IoU confidence score; pick or let the user choose."],
        ["Refine: more foreground / background clicks, cheap decodes.", "reason"],
      ], { y0: 100, dy: 110 })),
      [
        R("Self-check S4: \"Why is a single click ambiguous, and how does SAM respond?\" [[Explain the nested meanings, then the multi-mask output with scores, then refinement]].", []),
        R("A click on a shirt may mean the shirt, the person or the crowd. SAM returns about three masks, each with an IoU confidence score.", [appear("a2", "a3")]),
        R("Extra foreground or background clicks refine the mask with cheap decoder passes.", [appear("a4")]),
      ], { source: `${W17} S4; Reflect (Part 3)` }),
  ]);

// ===== c13 · Data engine and training =====
C("c13", "The data engine and training",
  "Contest 2 Q21: SAM backpropagates only its best-matching mask so it covers every valid reading (part/object/group) without being penalised for the others. Data engine → SA-1B (1B+ masks).",
  [
    S("c13-why", "why", "Chicken and egg",
      st(box("m", "great segmenter", 250, 220, { w: 240 }), box("d", "huge, diverse masks", 750, 220, { w: 260 }),
        label("a", "needs", 500, 170), label("b", "needs", 500, 290)),
      [
        R("To segment anything, a model needs a huge, diverse set of masks. But making a huge, diverse set of masks by hand is impossible, and doing it automatically ==needs a great segmenter first==.", [arrow("m", "d"), arrow("d", "m")]),
        R("Each side needs the other. ++Ordinary hand-labelled datasets are far too small and cover only a fixed class list++, so they would teach classes, not boundaries.", [mark("d")]),
      ], { source: `${W17} Part 4; Reflect (Part 4)` }),
    S("c13-build1", "build", "Three stages, model in the loop",
      st(box("s1", "1. humans click, model helps", 500, 100, { w: 440 }), box("s2", "2. model masks easy ones, humans the rest", 500, 230, { w: 560, hidden: true }),
        box("s3", "3. point grid, fully automatic", 500, 360, { w: 440, hidden: true }), code("res", "over 1 billion masks", 500, 490, { tone: "look", hidden: true }),
        label("k1", "thousands", 880, 100), label("k2", "millions", 880, 230, H)),
      [
        R("Stage 1: annotators click to segment objects with an early model helping. The model speeds up the humans; their masks retrain the model. Human-led.", []),
        R("Stage 2: the model auto-masks the objects it is confident about; humans label only the ones it missed. This pushes diversity.", [appear("s2", "k2"), arrow("s1", "s2")]),
        R("Stage 3: the model is prompted with a grid of points over every image and keeps masks that are confident and stable. Fully automatic.", [appear("s3"), arrow("s2", "s3")]),
        R("Stage 3 produced the bulk: ==over a billion masks on millions of images==.", [appear("res")]),
      ], { source: `${W17} Part 4` }),
    S("c13-build2", "build", "Train on the best mask only",
      st(chip("m1", "part 0.72", 200, 150), chip("m2", "object 0.94", 500, 150), chip("m3", "group 0.65", 800, 150), code("true", "true mask: the person", 500, 280),
        code("loss", "loss = focal + Dice, + IoU-score loss", 500, 400, H), label("bp", "only this one learns", 500, 220, { tone: "look", hidden: true })),
      [
        R("Each predicted mask is compared with the true mask using a focal loss plus a Dice loss, both from blocks 10 and 11. A third loss trains the confidence head to predict each mask's IoU.", [appear("loss")]),
        R("For an ambiguous click the model outputs three masks, but the training label is one of them. ==Only the best-matching mask is backpropagated==.", [appear("bp"), tone("muted", "m1", "m3"), tone("look", "m2")]),
        R("So the other outputs are free to cover the other valid readings. ++It learns all interpretations without being punished for them++.", [tone("reason", "m1", "m3")]),
      ], { source: `${W17} Part 4 (training objective)` }),
    S("c13-name", "name", "Name it: data engine, SA-1B",
      st(code("n1", "data engine: model and data co-evolve", 500, 140), code("n2", "SA-1B: 1B+ masks, millions of images", 500, 270, H),
        code("n3", "→ general boundaries, zero-shot", 500, 400, { tone: "reason", hidden: true })),
      [
        R("The model-in-the-loop labelling pipeline is the **data engine**. A better model labels more and harder data; more diverse data makes a better model."),
        R("The result is SA-1B (Segment Anything 1-Billion), over a billion masks.", [appear("n2")]),
        R("Such variety teaches ++object-boundary-ness in general, not a class list++, which is why SAM segments unseen objects zero-shot.", [appear("n3")], YR("Model data banata hai, data model sudharta hai.")),
      ], { source: `${W17} Part 4 key insight` }),
    S("c13-watch", "watchout", "Watch out: why not a normal dataset?",
      st(code("t", "label a big dataset by hand ✗", 500, 150, { tone: "trap" }), code("r1", "too small, fixed classes → learns classes", 500, 270, { hidden: true }),
        code("r2", "co-evolving engine → learns boundaries ✓", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Reflect: \"why not train SAM on a hand-labelled dataset like block 10's?\" !!Hand-labelled sets are too small and cover a fixed class list!!.", [appear("r1")]),
        R("A model trained on them learns those classes. A billion varied masks could only come from the three-stage engine, where model and data improved each other.", [appear("r2")]),
      ], { source: `${W17} Reflect (Part 4)` }),
    S("c13-check", "check", "Check: the best-mask rule",
      st(chip("m1", "part", 250, 250), chip("m2", "object", 500, 250), chip("m3", "group", 750, 250), label("q", "only the best one is trained: why?", 500, 350, { tone: "look" })),
      [R("A real Contest 2 question about SAM's training rule.")],
      { check: {
        prompt: "Why does SAM backpropagate only through the best of its multiple predicted masks?",
        options: [
          "To save memory during training",
          "So it covers every valid reading (part, object, group) without being penalised for the others",
          "Because the other masks are always wrong",
          "Because the IoU head can score only one mask",
        ],
        answer: 1,
        why: "One click can validly mean a part, an object or a group. Penalising every output against one label would push them all to the same answer. Training only the best match lets each output specialise in one valid interpretation.",
        wrong: { 0: "Memory is not the reason; the reason is ambiguity in the prompt.", 2: "The other masks are often correct for another intention; that is why they exist.", 3: "The IoU head scores every mask; that is how the best is chosen at inference." },
      }, source: `Contest 2 Q21 ${RECON}` }),
    S("c13-exam", "exam", "Exam: data engine and losses",
      st(answer([
        ["1 assisted-manual · 2 semi-automatic · 3 fully automatic grid."],
        ["Result: SA-1B, over a billion masks on millions of images."],
        ["Why it generalises: model and data co-evolve → boundaries."],
        ["Loss: focal + Dice; IoU-prediction head; best mask only.", "reason"],
      ], { y0: 100, dy: 110 })),
      [
        R("Self-checks S5 and S6: \"Name the three data-engine stages\" and \"which two losses train SAM's masks\". [[List the stages in order, the dataset, why it generalises, then the losses]].", []),
        R("Assisted-manual, semi-automatic, fully automatic with a point grid, giving SA-1B.", [appear("a2")]),
        R("Co-evolution teaches general boundaries. Masks train with focal plus Dice; an IoU head learns quality; only the best mask is backpropagated.", [appear("a3", "a4")]),
      ], { source: `${W17} S5, S6` }),
  ]);

// ===== c14 · Composing SAM =====
C("c14", "Composing SAM with CLIP, a detector or an MLLM",
  "Contest 2 Q16: named masks for an open vocabulary with no training = SAM + CLIP. Detector boxes → SAM masks; MLLM points → SAM grounds. Fixed classes with labelled masks → a trained segmenter.",
  [
    S("c14-why", "why", "Anything, but nothing named",
      st(chip("m1", "mask", 200, 200), chip("m2", "mask", 360, 200), chip("m3", "mask", 520, 200), label("q", "which is coral?", 360, 290, { tone: "trap" }),
        code("need", "something else must supply the \"what\"", 500, 430, H)),
      [
        R("SAM gives beautiful masks, but no names, no choice of which objects matter, and no language. ==That is by design==."),
        R("Every practical use therefore pairs SAM with a model that supplies the missing piece. ++SAM is a component, not a whole system++.", [appear("need")]),
      ], { source: `${W17} Part 5` }),
    S("c14-build1", "build", "SAM + CLIP: masks that get names",
      st(box("sam", "SAM: masks", 150, 150, { w: 180 }), chip("r1", "region 1", 400, 110), chip("r2", "region 2", 400, 200),
        box("clip", "CLIP", 640, 150, { w: 120 }), chip("n1", "\"coral\"", 860, 110, H), chip("n2", "\"barnacle\"", 860, 200, H),
        code("res", "named masks, no segmentation training", 500, 400, { tone: "reason", hidden: true })),
      [
        R("SAM proposes masks over the reef photo, for example from a grid of points.", [arrow("sam", "r1"), arrow("sam", "r2")]),
        R("CLIP embeds each masked region and ==matches it to your text labels==, like \"coral\" and \"barnacle\".", [arrow("r1", "clip"), arrow("r2", "clip"), appear("n1", "n2")]),
        R("Result: named masks for an open vocabulary, ++with no segmentation training at all++.", [appear("res")]),
      ], { source: `${W17} Part 5 composition 1` }),
    S("c14-build2", "build", "Detector + SAM, and MLLM + SAM",
      st(box("det", "detector", 150, 110, { w: 160 }), chip("bx", "box prompt", 420, 110), box("s1", "SAM", 650, 110, { w: 110 }), chip("pm", "precise mask", 860, 110, H),
        box("mll", "MLLM", 150, 330, { w: 130 }), chip("pt", "\"the weld is here\"", 430, 330), box("s2", "SAM", 680, 330, { w: 110 }), chip("gm", "exact region", 870, 330, H),
        label("vs", "cleaner than a Mask R-CNN head", 500, 210, { hidden: true })),
      [
        R("A detector finds the objects that matter and boxes them. Each box becomes a prompt, and SAM turns it into a precise mask.", [arrow("det", "bx"), arrow("bx", "s1"), appear("pm")]),
        R("The detector decides what and where; SAM decides the exact boundary. It is a cleaner, promptable alternative to the mask head of Mask R-CNN (region-based convolutional neural network, block 10).", [appear("vs")]),
        R("An MLLM reasons in language and points to a region. SAM turns that region into an exact mask, ==tying the words to precise pixels==.", [arrow("mll", "pt"), arrow("pt", "s2"), appear("gm")]),
      ], { source: `${W17} Part 5 compositions 2, 3` }),
    S("c14-build3", "build", "The DECIDE table, row by row",
      tb("decide17", { hidden: allRowIds("decide17", 2) }),
      [
        R("The L17 decision table. A mask of a clicked or boxed object with no labels: SAM alone. Names from a text list: SAM + CLIP."),
        R("Only the objects that matter: a detector proposes, SAM masks. Tie a language answer to pixels: MLLM points, SAM masks.", [appear(...rowIds("decide17", "only the objects that matter"), ...rowIds("decide17", "ground an answer in pixels"))]),
        R("Fixed classes with labelled masks and peak accuracy: a trained segmenter. Many objects in one image: encode once, prompt a point grid.", [appear(...rowIds("decide17", "fixed classes, labelled masks"), ...rowIds("decide17", "many objects in one image"))]),
        R("One ambiguous click: use the multi-mask output and add clicks. ==Edge device: a distilled, lighter SAM== such as MobileSAM or EfficientSAM.", [appear(...rowIds("decide17", "one click is ambiguous"), ...rowIds("decide17", "edge device, tight compute"))]),
      ], { source: `${W17} DECIDE table` }),
    S("c14-build4", "build", "SAM vs a trained segmenter",
      tb("segvs", { hidden: allRowIds("segvs", 2) }),
      [
        R("Labelled masks: SAM needs none; a trained segmenter needs them for every class. Class labels: SAM has none; the trained one has a fixed set."),
        R("New objects: SAM handles them through the prompt; the trained one must retrain. Interaction: click or box versus one-shot.", [appear(...rowIds("segvs", "new objects"), ...rowIds("segvs", "interaction"))]),
        R("Naming: only the trained one names. Cost: SAM's heavy encoder runs once per image; ==a trained segmenter can be small and fast==, best for tight deployment.", [appear(...rowIds("segvs", "names the object"), ...rowIds("segvs", "cost"))]),
      ], { source: `${W17} Part 5 comparison table` }),
    S("c14-build5", "build", "Two real systems",
      st(box("a", "shelf auditing", 250, 90, { w: 220 }), chip("a1", "grid → SAM → CLIP", 250, 190, H), chip("a2", "guard: look-alike products", 250, 290, H), chip("a3", "guard: merged masks", 250, 390, H),
        box("b", "medical annotation", 750, 90, { w: 240 }), chip("b1", "click-to-mask, fast", 750, 190, H), chip("b2", "clinician decides", 750, 290, H),
        code("not", "SAM is not a diagnosis", 750, 400, { tone: "trap", hidden: true })),
      [
        R("Scenario A: measure and name every product on a shelf with no mask labels. A detector or point grid finds candidates, SAM masks them, CLIP names them. Encode each shelf once.", [appear("a1")]),
        R("Guards: similar products confuse CLIP, so verify low-confidence names; touching products may merge, so allow correction clicks. Score masks by IoU and Dice.", [appear("a2", "a3")]),
        R("Scenario B: a radiologist masks structures fast with clicks; the clinician keeps control. ++SAM speeds annotation; it does not decide++.", [appear("b1", "b2", "not")]),
      ], { source: `${W17} Part 6 scenarios` }),
    S("c14-name", "name", "Name it: open-vocabulary segmentation",
      st(code("n1", "open-vocabulary segmentation = SAM + CLIP", 500, 140), code("n2", "detector + SAM = precise instance masks", 500, 260, H),
        code("n3", "MLLM + SAM = answers tied to pixels", 500, 380, H), code("n4", "where: SAM · what: CLIP / detector / MLLM", 500, 500, { tone: "reason", hidden: true })),
      [
        R("Masking then naming from free text is **open-vocabulary segmentation**: SAM + CLIP."),
        R("Detector + SAM gives precise instance masks. MLLM + SAM grounds a language answer in exact pixels.", [appear("n2", "n3")]),
        R("Modern computer vision is composed foundation models: ++SAM supplies the where; another model supplies the what++.", [appear("n4")], YR("SAM akela system nahi, ek part hai.")),
      ], { source: `${W17} Part 5 key insight; Carry forward` }),
    S("c14-watch", "watchout", "Watch out: the satellite design",
      st(code("t", "one trained segmenter ✗", 500, 110, { tone: "trap" }), code("w", "no building masks; \"commercial\" is text", 500, 210, H),
        code("p", "detector/grid → SAM → CLIP ✓", 500, 330, { tone: "reason", hidden: true }), code("g", "guards: merged roofs, unsure tags", 500, 450, { hidden: true })),
      [
        R("Worksheet P4: count every building in city images and tag each residential or commercial. !!A single trained segmenter fails!!: there are no building masks, and \"commercial\" is a text description.", [appear("w")]),
        R("Design: a detector or point grid proposes, SAM masks, CLIP tags. Encode each city tile once and decode many.", [appear("p")]),
        R("Guards: touching buildings may merge, so refine or count connected regions; verify low-confidence tags. Report mask IoU and tag precision and recall.", [appear("g")]),
      ], { source: `${W17} P4; MCQ 10` }),
    S("c14-check", "check", "Check: named masks, no training",
      st(chip("t", "labels: coral, barnacle, …", 500, 200), label("q", "masks + names, no training", 500, 300, { tone: "look" })),
      [R("A real Contest 2 question. Choose the combination.")],
      { check: {
        prompt: "You need named masks for an open vocabulary with no training. Which combination?",
        options: ["A U-Net trained on the vocabulary", "SAM + CLIP", "SAM alone", "CLIP alone"],
        answer: 1,
        why: "SAM supplies precise class-agnostic masks with no training, and CLIP names each masked region by matching it to the text labels. Together they give open-vocabulary segmentation without any segmentation training.",
        wrong: { 0: "Training a U-Net needs labelled masks, and the question rules out training.", 2: "SAM is class-agnostic: it never returns names.", 3: "CLIP scores whole images or regions against text; it cannot draw masks." },
      }, source: `Contest 2 Q16 ${RECON}` }),
    S("c14-exam", "exam", "Exam: choose and compose",
      st(answer([
        ["SAM alone: click organisms, no labels, no names needed."],
        ["SAM + CLIP: segment and name shelf products from text."],
        ["Detector + SAM: car boxes → pixel-accurate car masks."],
        ["Trained (L10): 20 fixed road classes with labels.", "reason"],
      ], { y0: 100, dy: 110 })),
      [
        R("Self-checks S7 and S8 ask you to choose. [[For each task, name the design and give the reason in one clause]].", []),
        R("SAM alone for interactive clicks with no labels. SAM + CLIP for named masks from a catalogue.", [appear("a2")]),
        R("Detector + SAM to turn boxes into masks. A trained segmenter when classes are fixed, labels exist and deployment is tight.", [appear("a3", "a4")]),
      ], { source: `${W17} S7, S8; P2` }),
  ]);

// ===== c15 · Recap =====
C("c15", "Recap and the exam card",
  "Contest 2 Q2, Q6, Q7, Q15, Q16, Q17, Q18, Q21: projector, stage 1, token counts, hallucination, SAM encoder once, class-agnostic masks, SAM + CLIP, best-mask backprop.",
  [
    S("c15-recap1", "recap", "Recap: multimodal LLMs",
      st(code("r1", "encoder → projector → LLM", 500, 80), code("r2", "stage 1 projector · stage 2 + LLM", 500, 170),
        code("r3", "tokens = (side ÷ patch)²: 576, 1024", 500, 260), code("r4", "tiling: × (crops + 1): 2880, 5120", 500, 350),
        code("r5", "hallucination: prior + few tokens", 500, 440), code("r6", "specialist decides, MLLM explains", 500, 530)),
      [R("An MLLM feeds image tokens to a language model: the vision encoder makes patch embeddings, the projector maps them to visual tokens, the LLM answers. Stage 1 trains only the projector; stage 2 adds the LLM. Tokens equal patches, tiling multiplies them, and cost grows with the square. Hallucination comes from the language prior and too few tokens: tile, verify with OCR, keep a specialist in the loop.")]),
    S("c15-recap2", "recap", "Recap: SAM, and your PDFs",
      st(code("r1", "SAM: class-agnostic, where not what", 500, 80), code("r2", "encoder once · decoder per prompt", 500, 170),
        code("r3", "E + kD: 450 + 20 × 5 = 550 ms", 500, 260), code("r4", "3 masks + IoU scores; best one trained", 500, 350),
        code("r5", "SAM + CLIP · detector + SAM · MLLM + SAM", 500, 440), code("r6", "finish screen: 3 PDFs", 500, 530, { tone: "exam" })),
      [R("SAM segments whatever you point at and names nothing. Its heavy image encoder runs once; the light decoder runs per prompt, so twenty clicks cost 550 ms, not 9100. One click gives three scored masks; training backpropagates only the best. A billion-mask data engine taught general boundaries. Compose it with CLIP, a detector or an MLLM. The finish screen links the Practice Bank, Coding Guide and Syllabus & Exam Guide PDFs.")]),
    S("c15-exam", "exam", "Exam card: what the paper asks from this block",
      st(code("x1", "1 mark: projector · encoder once · no name", 500, 100), code("x2", "2 marks: stage 1 · SAM + CLIP · 1280", 500, 220, H),
        code("x3", "3 marks: hallucination fix · best mask", 500, 340, H), code("x4", "written: S2, S4, S7 (L16) · S1, S2, S4 (L17)", 500, 460, H)),
      [
        R("[[Contest 2 took eight of its 25 questions from this block]]: three 1-mark definitions, three 2-mark questions and two 3-mark scenarios. The instructor reuses questions.", [appear("x2", "x3")]),
        R("Numericals: tokens with tiling, and SAM click cost. Lay out every line.", []),
        R("Written answers follow the self-checks: definition, how it works, example, trade-off. The Practice Bank PDF holds every pattern.", [appear("x4")]),
      ], { source: "Contest 2; L16 and L17 Self-checks" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "LLM": "Large language model: a transformer that reads tokens and generates text. On its own it is blind to images.",
  "MLLM": "Multimodal large language model: an LLM that also reads images, as visual tokens.",
  "CLIP": "Contrastive Language–Image Pre-training (block 13): image and text encoders in one shared space; scores matches.",
  "VQA": "Visual question answering: answering open, free-form questions about an image.",
  "ViT": "Vision Transformer (block 12): cuts the image into patches and turns each into a token vector.",
  "MLP": "Multilayer perceptron: a small stack of fully connected layers. A two-layer MLP is a common projector.",
  "LLaVA": "Large Language and Vision Assistant: the simple MLLM design with a linear or MLP projector.",
  "LoRA": "Low-Rank Adaptation: trains a few small added weights instead of the whole LLM; cheaper, less forgetting.",
  "OCR": "Optical character recognition: a dedicated model that reads text from images; used to verify exact numbers.",
  "Q-Former": "Querying Transformer: a resampler whose few learned queries attend over all patches and output few tokens.",
  "SAM": "Segment Anything Model: a promptable, class-agnostic segmentation foundation model.",
  "SA-1B": "Segment Anything 1-Billion: SAM's dataset, over a billion masks on millions of images.",
  "IoU": "Intersection over union: overlap ÷ union of two masks or boxes. SAM predicts it as each mask's confidence.",
  "ms": "Milliseconds: thousandths of a second. SAM example: encoder 450 ms, decoder 5 ms.",
  "R-CNN": "Region-based convolutional neural network: the detector family behind Mask R-CNN (block 10).",
  "multimodal LLM": "A language model that reads images as tokens beside the words, so it can answer and reason about them.",
  "vision encoder": "The MLLM's first box: a ViT (often CLIP-pretrained) that turns the image into patch embeddings.",
  "patch embedding": "One vector per image patch, made by the vision encoder. 224 at patch 14 → 256 of them.",
  "projector": "Also called the connector: a linear layer or small MLP that maps patch embeddings into the LLM's token space.",
  "visual tokens": "Projected patch vectors that sit in the LLM's input stream like word tokens.",
  "feature alignment": "MLLM stage 1: train only the projector on image–caption pairs; encoder and LLM frozen.",
  "visual instruction tuning": "MLLM stage 2: train projector + LLM on (image, question, answer) triples, often with LoRA.",
  "context window": "The number of tokens an LLM can attend over at once; visual tokens use it up.",
  "tiling": "Splitting a high-resolution image into crops plus a global thumbnail to read fine detail; multiplies tokens.",
  "resampler": "A token reducer: a few learned queries attend over the patches and output far fewer tokens (Q-Former, Perceiver).",
  "hallucination": "Confidently stating things that are not in the image; the main MLLM failure.",
  "language prior": "The LLM's text expectations, which can override weak visual evidence.",
  "OCR-free reading": "Reading text, tables and charts straight from the image with no separate OCR step.",
  "grounding": "Pointing to or boxing the region an answer refers to.",
  "model-graded evaluation": "Using a strong model to judge open answers; fast but with its own bias.",
  "specialist-in-the-loop": "A fine-tuned model makes the precise or safety call; the MLLM explains and converses.",
  "promptable segmentation": "Segment whatever a prompt points at, with no per-task training.",
  "class-agnostic": "A mask with no class label: SAM gives the where, not the what.",
  "spatial prompt": "A point, box or mask that says where the target is (unlike a text prompt).",
  "image encoder": "SAM's heavy ViT; runs once per image to make the cached image embedding.",
  "image embedding": "The image encoder's output grid, cached and reused for every prompt on that image.",
  "prompt encoder": "SAM's light module that turns points, boxes or masks into a few prompt tokens.",
  "mask decoder": "SAM's light two-layer transformer with two-way attention; outputs masks and confidence scores per prompt.",
  "encode once, decode many": "Pay the heavy image encode once; every prompt is a cheap decoder pass. 20 clicks: 550 ms, not 9100.",
  "multi-mask output": "Several masks (part, object, group) with confidence scores for one ambiguous prompt.",
  "data engine": "SAM's model-in-the-loop labelling pipeline: assisted-manual, semi-automatic, fully automatic.",
  "open-vocabulary segmentation": "SAM + CLIP: mask with SAM, then name each mask from free text with CLIP.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L16–L17 · Multimodal LLMs and SAM", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
