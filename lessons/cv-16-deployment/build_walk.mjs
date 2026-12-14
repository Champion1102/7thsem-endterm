// Generates walk.json for CV block 16, L19–L20 · making models shippable and shipping them (walkthrough v2).
// Edit this file, then run:  node lessons/cv-16-deployment/build_walk.mjs
// and check with:            node lessons/cv-16-deployment/verify_walk.mjs
//
// Stage: a 1000 x 600 box, (x, y) is the CENTRE of each element. No lesson.js and no film: no legacyStep.
// Content source: sources/cv/worksheet-notes/L19.md and L20.md (every part, worked example, DECIDE row,
// practice item, Reflect and Self-check), worksheet MCQs cv_lecture_19/20_mcqs.csv, CV_Coding_Guide §16–17.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text");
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
const YR = (s) => "Yaad rakho: " + s;
// a size bar: a box whose width is proportional to the value (px per unit), left edge at `left`
const bar = (id, txt, left, y, w, o = {}) => box(id, txt, left + w / 2, y, { w, ...o });

// ---------- tables ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
T("prec", ["bytes", "25 M params", "risk"], [
  ["fp32", "4", "100 MB", "baseline"],
  ["fp16 / bf16", "2", "50 MB", "tiny"],
  ["int8", "1", "25 MB", "small"],
  ["int4", "0.5", "12.5 MB", "larger"],
], { corner: "precision" });
T("ptq", ["how", "cost", "use when"], [
  ["PTQ", "convert + calibrate", "fast, small drop", "first try"],
  ["QAT", "simulate in training", "more work", "drop too big"],
], { corner: "method" });
T("l19decide", ["reach for"], [
  ["too big for memory", "int8, then structured pruning"],
  ["too slow per inference", "distil, efficient net, faster engine"],
  ["real-time stream", "batch 1, do not batch"],
  ["throughput-bound server", "batch up"],
  ["giant foundation model", "distil (MobileSAM, few-step)"],
  ["int8 hurt accuracy", "QAT, or fall back to fp16"],
  ["pruned, no speed-up", "structured, not unstructured"],
  ["need it born small", "MobileNet / EfficientNet / NAS"],
  ["after any optimization", "check accuracy again, real data"],
], { corner: "bottleneck" });
T("hw", ["good at", "trade"], [
  ["CPU", "general, always there", "slow on big math"],
  ["GPU", "massively parallel", "datacentre workhorse"],
  ["TPU", "matrix math", "Google accelerator"],
  ["NPU", "on-device, low power", "phones, Jetson"],
  ["FPGA", "reconfigurable", "specialized"],
], { corner: "chip" });
T("runtimes", ["target"], [
  ["ONNX + ONNX Runtime", "open format, many devices"],
  ["TensorRT", "NVIDIA GPUs"],
  ["TFLite", "mobile and small devices"],
  ["Core ML", "Apple devices"],
  ["OpenVINO", "Intel"],
  ["XLA / TVM", "compilers, many backends"],
  ["llama.cpp / GGUF", "on-device LLMs"],
], { corner: "runtime" });
T("place", ["on the device", "on rented servers"], [
  ["latency", "low, no network", "network round-trip"],
  ["privacy", "data stays", "data leaves"],
  ["offline", "works", "needs connectivity"],
  ["cost", "one-time device", "per inference"],
  ["model size", "must be small", "very large is fine"],
  ["updates", "harder, push to fleet", "easy, central"],
], { corner: "" });
T("l20a", ["reach for"], [
  ["memory-bound (batch 1)", "quantize, fuse, flash attention"],
  ["faster, same math", "export to a runtime"],
  ["many requests, cost", "dynamic batching + autoscaling"],
  ["real-time stream", "batch 1; budget the pipeline"],
  ["latency, privacy, offline", "edge (compressed model)"],
  ["huge model, scale", "cloud or hybrid"],
], { corner: "situation" });
T("l20b", ["reach for"], [
  ["slow MLLM generation", "KV cache, speculative, fewer tokens"],
  ["50-step diffusion slow", "few-step distillation"],
  ["accuracy silently dropping", "drift detection, retrain"],
  ["new model version", "canary / A/B, rollback"],
  ["uncertain, safety-critical", "threshold → human; fallback"],
], { corner: "situation" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W19 = "L19 worksheet", W20 = "L20 worksheet";

// ===================================================================
// c01 · Accurate is not shippable
// ===================================================================
C("c01", "Accurate is not shippable: the four axes",
  "Shippable = accurate AND inside a budget on latency, memory/size and cost/power; fix the product's hard constraint and optimize the rest.",
  [
    S("c01-why", "why", "A great model, a useless product",
      st(box("need", "need: < 30 ms, < 50 MB, no internet", 500, 120, { w: 470 }), box("have", "have: 80 ms, 100 MB", 500, 260, { w: 300, hidden: true }),
        label("verdict", "accurate, but it cannot run there", 500, 350, { tone: "trap", hidden: true })),
      [
        R("A factory wants a defect detector on a small box beside the conveyor. Each part must be judged in under 30 ms (milliseconds), using under 50 MB (megabytes) of memory, with no internet."),
        R("Our best detector is very accurate. But it is 100 MB and takes 80 ms per image. ==It fails both limits==.", [appear("have")]),
        R("So it is a great model and a useless product. For seventeen lectures we only asked \"is it accurate?\" ++Shipping adds new questions++.", [appear("verdict")]),
      ], { source: `${W19} Part 1 (hook)` }),
    S("c01-pic", "picture", "Picture it: a chef and a food truck",
      st(box("chef", "great chef: 40-minute dish", 210, 180, { w: 360 }), box("truck", "food truck: 5 minutes, tiny kitchen", 740, 180, { w: 460 }),
        label("fit", "same taste, made to fit", 500, 330, { tone: "reason", hidden: true })),
      [
        R("A famous chef makes a perfect dish, but it takes 40 minutes and a full restaurant kitchen. A food truck has five minutes per customer and one small stove.", [arrow("chef", "truck")]),
        R("Hiring the chef as-is fails. You need ==the same taste inside the truck's limits==: a faster recipe, smaller pans, maybe a simpler sauce. Deployment is exactly this job for a model.", [appear("fit")]),
      ], { source: "new analogy" }),
    S("c01-build", "build", "Four axes, not one",
      st(chip("acc", "accuracy", 500, 90), chip("lat", "time per answer", 200, 260, H), chip("size", "memory and size", 500, 260, H), chip("cost", "cost and power", 800, 260, H),
        label("q2", "how long one answer takes", 200, 330, H), label("q3", "does it fit the device?", 500, 330, H), label("q4", "affordable? battery?", 800, 330, H),
        label("big", "MLLM tokens · SAM encoder · diffusion loops", 500, 470, { tone: "trap", hidden: true })),
      [
        R("Accuracy was our only axis. Deployment adds three. First: time per answer.", [appear("lat", "q2")]),
        R("Second: memory and size, meaning does the model fit the device. Third: cost and power, meaning can you afford it and does the battery last. ==A model ships only inside a budget on all four==.", [appear("size", "q3", "cost", "q4")]),
        R("The most capable models are the most expensive: the MLLM (multimodal large language model) spends hundreds of image tokens, SAM (Segment Anything Model) runs a heavy encoder, diffusion loops dozens of times. ++Deployment buys back the cost without giving away the capability++.", [appear("big")]),
      ], { source: `${W19} Part 1` }),
    S("c01-name", "name", "Name it: latency, shippable, the trade-off",
      st(chip("a", "accuracy", 500, 90), chip("l", "latency", 230, 380), chip("s", "size", 770, 380),
        label("rule", "fix the hard constraint, optimize the rest", 500, 500, { tone: "reason", hidden: true })),
      [
        R("Time for one answer is **latency**. A model that is accurate and also fits the latency, memory and cost budgets is **shippable**.", [arrow("a", "l"), arrow("l", "s"), arrow("s", "a")]),
        R("You usually cannot maximize accuracy, latency and size together: the **trade-off** triangle. So ==fix the constraint the product imposes== and optimize the rest. Naming that choice aloud is the senior-interview move.", [appear("rule")], YR("accurate zaroori hai, kaafi nahi: budget mein fit karo.")),
      ], { source: `${W19} Part 1 (trade-off triangle)` }),
    S("c01-watch", "watchout", "Watch out: which axis is the hard one?",
      st(box("d", "drone obstacle detector", 500, 110, { w: 330 }), label("dl", "latency: decide each frame", 500, 180, H),
        box("p", "phone photo-editing app", 500, 270, { w: 330, hidden: true }), label("pl", "size: must fit the phone", 500, 340, H),
        box("h", "hospital tumour classifier, offline", 500, 430, { w: 470, hidden: true }), label("hl", "accuracy: pay in size or time", 500, 500, H)),
      [
        R("The worksheet's Reflect asks you to name the hard axis per task. A drone must judge every frame in time or crash: ==latency==.", [appear("dl")]),
        R("A phone app must fit the phone and the download: size. A hospital classifier read later by doctors must not miss tumours; nobody is waiting, so !!do not trade accuracy for speed!! there.", [appear("p", "pl", "h", "hl")]),
      ], { source: `${W19} Reflect Part 1; Self-check S1` }),
    S("c01-check", "check", "Check: the deployment axes",
      st(chip("a", "accuracy", 500, 220), label("plus", "+ three more axes?", 500, 320)),
      [R("A real worksheet MCQ on the axes deployment adds.")],
      { check: {
        prompt: "For seventeen worksheets, one axis mattered: can the model do the task. Deployment adds three more axes. Which set correctly lists them?",
        options: ["Latency, memory and size, and cost and power", "Accuracy, precision, and recall", "Dataset size, learning rate, and batch size", "Resolution, frame rate, and color depth"],
        answer: 0,
        why: "Deployment keeps accuracy and adds latency (how long one answer takes), memory and size (does it fit the device), and cost and power (can you afford it, does the battery survive). A model ships only inside a budget on all of them.",
        wrong: { 1: "Accuracy, precision and recall measure correctness; they are evaluation metrics, not deployment axes.", 2: "These are training settings, not limits on the running product.", 3: "These describe the input images, not the model's budget." },
      }, source: "L19 worksheet MCQ 1" }),
    S("c01-exam", "exam", "Exam line: shippable",
      st(code("e1", "accuracy + latency + size + cost", 500, 170), code("e2", "fix the hard axis, optimize the rest", 500, 290, H)),
      [
        R("Written answers on this block start from the four axes and the trade-off triangle.", [appear("e2")]),
        R("[[Define shippable as accurate and inside budgets on latency, memory and cost; then name the hard constraint with an example: drone latency, phone size, hospital accuracy]]. The rest of this block is the toolbox for meeting those budgets."),
      ], { source: `${W19} Self-check S1` }),
  ]);

// ===================================================================
// c02 · Latency vs throughput and batching
// ===================================================================
C("c02", "Latency vs throughput, and batching",
  "Latency = one answer's time; throughput = answers per second. Batch 16 in 40 ms → 400 img/s but 40 ms each; a 30 fps camera (< 33 ms) must run batch 1.",
  [
    S("c02-why", "why", "\"200 images per second\", yet the camera stutters",
      st(code("claim", "\"200 images per second!\"", 500, 140), box("cam", "live camera: stutters", 500, 280, { w: 300, tone: "trap", hidden: true })),
      [
        R("A team proudly reports that their model handles 200 images per second. They build a live camera feature on it, and ==the video stutters==.", [appear("cam")]),
        R("How can both be true? Because \"how many per second in total\" and \"how long each one waits\" are ++two different numbers++. Let us measure both on one model."),
      ], { source: `${W19} MCQ 2 scenario` }),
    S("c02-build1", "build", "One image at a time",
      st(chip("i1", "img", 150, 160), box("m", "model", 450, 160, { w: 160 }), code("t1", "10 ms per image", 780, 160, H),
        code("r1", "1 ÷ 0.010 s = 100 images per second", 500, 330, H)),
      [
        R("Feed the model one image at a time, the way a live camera would. The model answers in 10 ms. So each answer waits ==10 ms==.", [arrow("i1", "m"), appear("t1")]),
        R("Run back to back, one after another, that is 1 ÷ 0.010 seconds = 100 images every second. Keep both numbers in mind.", [appear("r1")]),
      ], { source: `${W19} Part 2 worked example` }),
    S("c02-build2", "build", "Sixteen images together",
      st(chip("b", "16 images", 150, 160), box("m", "model", 450, 160, { w: 160 }), code("t2", "40 ms for all 16", 780, 160, H),
        code("r2", "16 ÷ 0.040 s = 400 per second (4× more)", 500, 320, { hidden: true, tone: "reason" }), code("r3", "each image waits 40 ms (4× worse)", 500, 430, { hidden: true, tone: "trap" })),
      [
        R("A GPU (graphics processing unit) does thousands of sums at once. So 16 images together finish in 40 ms, not 160.", [arrow("b", "m"), appear("t2")]),
        R("Total speed: 16 ÷ 0.040 = 400 images per second, ==four times more==.", [appear("r2")]),
        R("But each image now waits for the whole group: 40 ms, four times worse. A 30 fps (frames per second) camera allows 1000 ÷ 30 ≈ 33 ms per frame. ++40 > 33, so the group fails++ the camera.", [appear("r3")]),
      ], { source: `${W19} Part 2 worked example` }),
    S("c02-name", "name", "Name it: throughput, batching",
      st(code("l", "latency = time for one answer", 500, 110), code("t", "throughput = answers per second", 500, 220, H),
        code("b", "batching: ↑ throughput, ↑ latency", 500, 330, H), label("who", "server: batch · live camera: batch 1", 500, 420, H)),
      [
        R("Answers per second in total is **throughput**; a busy server cares about it. Running many inputs together is **batching**.", [appear("t", "b")]),
        R("Batching ==trades latency for throughput==. A server that answers many users batches; a live camera must run at batch 1, because each frame is needed now.", [appear("who")], YR("batch se throughput badhta hai, par har image ka latency bhi badhta hai.")),
      ], { source: `${W19} Part 2` }),
    S("c02-build3", "build", "Report honestly, and time the whole pipeline",
      st(chip("pre", "pre-process", 180, 130), chip("inf", "model", 480, 130), chip("post", "post-process", 790, 130),
        code("sum", "budget = pre + model + post", 500, 260, H),
        label("rep", "also report: memory · parameters · FLOPs · power", 500, 360, H), label("hw", "always say which hardware and batch size", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Timing only the model is a trap. Resizing the image before, and cleaning up boxes after (NMS, non-maximum suppression, from L8), also take time. ==All three count==.", [arrow("pre", "inf"), arrow("inf", "post"), appear("sum")]),
        R("Also report memory, parameters and FLOPs (floating-point operations), and power for battery devices. Parameters and FLOPs are rough guides, not latency: moving data often costs more. ++A latency without the hardware and batch size means nothing++.", [appear("rep", "hw")]),
      ], { source: `${W19} Part 2 (other numbers, profile the whole pipeline)` }),
    S("c02-name2", "name", "Name it: profiling",
      st(code("p", "profile = measure every stage on real hardware", 500, 150), code("ex", "5 ms + 20 ms + 6 ms", 500, 280, H),
        label("nb", "the slow part is often not the model", 500, 370, { tone: "trap", hidden: true })),
      [
        R("Measuring each stage of the real pipeline, instead of guessing, is **profiling**. In the notebook it means a few warm-up runs first, then timing many runs and averaging.", [appear("ex")]),
        R("Profiling often shows ==the bottleneck is not the model== at all, but the resizing or the box clean-up. Fix what is actually slow.", [appear("nb")]),
      ], { source: `${W19} Part 2; CV_Coding_Guide §16 (warm-up, synchronize)` }),
    S("c02-watch", "watchout", "Watch out: the batch latency trap",
      st(code("q", "batch 32 in 64 ms", 500, 110), code("w", "latency = 64 ÷ 32 = 2 ms ✗", 500, 230, { tone: "trap", hidden: true }),
        code("ok1", "throughput = 32 ÷ 0.064 = 500 per second", 500, 350, { tone: "reason", hidden: true }), code("ok2", "latency = 64 ms per image", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Worksheet practice: one image takes 8 ms, a batch of 32 takes 64 ms. A tempting slip: !!dividing 64 by 32!! and calling 2 ms the latency.", [appear("w")]),
        R("No image is ready before the batch ends. So latency is 64 ms per image, and throughput is 32 ÷ 0.064 = 500 per second. A 60 fps camera needs under about 17 ms: batch 1 at 8 ms works, ++batch 32 fails++.", [appear("ok1", "ok2")]),
      ], { source: `${W19} practice P1` }),
    S("c02-check", "check", "Check: throughput at batch 24",
      st(code("q", "1 image: 12 ms · 24 images: 48 ms", 500, 220)),
      [R("A real worksheet MCQ. Use the worksheet's method.")],
      { check: {
        prompt: "A model runs single-image inference in 12 ms, and a batch of 24 finishes in 48 ms. Following the worksheet's method, what are the throughput and per-image latency at batch 24?",
        options: ["Throughput 24 img/s, per-image latency 12 ms", "Throughput 500 img/s, per-image latency 48 ms", "Throughput 83 img/s, per-image latency 48 ms", "Throughput 500 img/s, per-image latency 12 ms"],
        answer: 1,
        why: "Throughput = batch size ÷ batch time = 24 ÷ 0.048 s = 500 images per second. Every image is ready only when the whole batch finishes, so per-image latency is the full 48 ms, worse than the 12 ms at batch 1.",
        wrong: { 0: "24 is the batch size, not images per second, and 12 ms is the batch-1 latency.", 2: "83 img/s is 1 ÷ 0.012, the batch-1 throughput.", 3: "The throughput is right, but each image waits the whole 48 ms, not 12." },
      }, source: "L19 worksheet MCQ 3" }),
    S("c02-exam", "exam", "Exam line: latency vs throughput",
      st(code("e1", "throughput = batch ÷ batch time", 500, 160), code("e2", "latency = batch time; compare 1000 ÷ fps", 500, 280, H)),
      [
        R("Numericals give a single-image time and a batch time. Compute both numbers, then compare the latency with the camera's limit, 1000 ÷ fps.", [appear("e2")]),
        R("[[Write: batching raises throughput but raises per-item latency, so a server batches and a real-time stream runs batch 1]]. Mention that the budget covers pre- and post-processing too."),
      ], { source: `${W19} Self-check S2` }),
  ]);

// ===================================================================
// c03 · Quantization
// ===================================================================
C("c03", "Quantization: fewer bits per number",
  "Size = parameters × bytes (fp32 4, fp16 2, int8 1, int4 0.5): 25 M → 100 / 50 / 25 / 12.5 MB, int8 = 4×; PTQ first, QAT when accuracy drops too much.",
  [
    S("c03-why", "why", "Every weight is stored with 32 bits",
      st(code("w", "0.73519284  (4 bytes)", 500, 130), code("n", "25,000,000 weights × 4 bytes", 500, 250, H), code("mb", "= 100 MB", 500, 360, { tone: "trap", hidden: true })),
      [
        R("Each learned weight is normally stored as a 32-bit decimal number: 4 bytes, with ==far more precision than the model needs==.", []),
        R("A detector with 25 million weights therefore needs 25,000,000 × 4 bytes = 100 MB. Our factory box allows 50 MB. What if each weight used fewer bytes?", [appear("n", "mb")]),
      ], { source: `${W19} Part 3` }),
    S("c03-build1", "build", "Shrink the bytes, watch the size bar",
      st(bar("b32", "4 bytes: 100 MB", 100, 120, 800), bar("b16", "2 bytes: 50 MB", 100, 220, 400, H), bar("b8", "1 byte: 25 MB", 100, 320, 200, H), bar("b4", "12.5", 100, 420, 100, H),
        code("f", "size = parameters × bytes per parameter", 500, 530, H)),
      [
        R("Start with 4 bytes per weight: 25 million × 4 = 100 MB. The bar is the whole width.", [appear("f")]),
        R("With 2 bytes: 50 MB, half the bar. With 1 byte: 25 MB, ==a quarter==.", [appear("b16", "b8")]),
        R("Half a byte, 4 bits: 12.5 MB. Each step saves space, but ++each weight is rounded more coarsely++, so accuracy risk grows.", [appear("b4")]),
      ], { source: `${W19} Part 3 worked example (25 M params)` }),
    S("c03-name", "name", "Name it: quantization and the precision menu",
      tb("prec", { hidden: ["fp16 / bf16:risk", "int8:risk", "int4:risk"] }),
      [
        R("Storing weights (and often activations) with fewer bits is **quantization**. The classic move is fp32 (32-bit floating point) to int8 (8-bit integer)."),
        R("fp16 and bf16 are 16-bit floating point formats: 2× smaller, tiny accuracy cost, common on GPUs. int8: ==4× smaller==, small but real cost. int4 (4-bit integer): aggressive, used for huge LLMs (large language models).", [appear("fp16 / bf16:risk", "int8:risk", "int4:risk")], YR("bits kam, size kam, speed zyada, par accuracy ka risk badhta hai.")),
      ], { source: `${W19} Part 3 (precisions)` }),
    S("c03-build2", "build", "Why int8 is faster, not just smaller",
      st(box("mem", "memory", 200, 200, { w: 160 }), box("alu", "compute units", 760, 200, { w: 220 }),
        chip("d32", "4 bytes", 480, 140), chip("d8", "1 byte", 480, 260, { tone: "reason", hidden: true }), label("int", "fast integer units on many chips", 760, 290, H)),
      [
        R("To compute, every weight must travel from memory to the compute units. With fp32 each weight is 4 bytes, and ==this travel often takes longer than the maths==.", [arrow("mem", "alu")]),
        R("With int8 only 1 byte travels: 4× less data to move. Many chips also have fast integer units. So ++int8 often speeds inference up as well as shrinking the model++, on supported hardware.", [appear("d8", "int")]),
      ], { source: `${W19} Reflect Part 3` }),
    S("c03-build3", "build", "Two ways to get an int8 model",
      st(box("a", "trained fp32 model", 200, 130, { w: 260 }), label("cal", "a few sample images", 535, 130, H), box("q", "int8 model", 830, 130, { w: 180, hidden: true }),
        box("b", "training with rounding simulated", 330, 330, { w: 420, hidden: true }), box("q2", "robust int8 model", 790, 330, { w: 260, hidden: true })),
      [
        R("Way 1: take the finished fp32 model. Run a small set of sample images through it to see the range of each layer's values. That fixes ==how the float range maps onto the 256 integer levels==. Convert. No retraining.", [appear("cal", "q"), arrow("a", "q")]),
        R("Way 2: during training, round the numbers as int8 would, so the model learns to cope. More work, but ++the best accuracy at low bit-widths++.", [appear("b", "q2"), arrow("b", "q2")]),
      ], { source: `${W19} Part 3 (two methods)` }),
    S("c03-name2", "name", "Name it: PTQ, QAT, calibration, scale factor",
      tb("ptq", { reason: "weights only (size) · weights + activations (speed) · static vs dynamic scales" }),
      [
        R("Way 1 is **PTQ**, post-training quantization; the sample set is the **calibration** set and it picks each **scale factor**, the float-to-integer mapping. Way 2 is **QAT**, quantization-aware training. Rule: PTQ first, QAT when the drop is too big."),
        R("You can quantize weights only (helps size) or weights and activations (helps speed, needs activation ranges). Static: activation scales fixed from calibration. Dynamic: computed per input, common for transformers."),
      ], { source: `${W19} Part 3 (fuller detail)` }),
    S("c03-watch", "watchout", "Watch out: 4×, not 8×; PTQ needs no retraining",
      st(code("q", "12 M params: fp32 → int8", 500, 110), code("w", "48 → 12 MB = 8× ✗", 500, 230, { tone: "trap", hidden: true }),
        code("ok", "48 → 12 MB = 4× ✓", 500, 340, { tone: "reason", hidden: true }), label("mb", "worksheet: 1 MB = 10⁶ bytes; Colab program 8: 1024²", 500, 440, H)),
      [
        R("Many learners see \"32 bits to 8 bits\" and write !!8× smaller!!. It is 32 ÷ 8 = 4×: 48 MB to 12 MB for 12 M parameters. fp16 is 2×.", [appear("w", "ok")]),
        R("Two more slips: PTQ does not retrain (QAT does), and the worksheet's MB is 10⁶ bytes, while the coding program divides by 1024², so 25 M parameters print 95.4 there. ++Say which you use++.", [appear("mb")]),
      ], { source: `${W19} MCQ 4; CNN_Practice_Codes program 8` }),
    S("c03-check", "check", "Check: when PTQ is not enough",
      st(box("m", "medical model, int8 by PTQ", 500, 200, { w: 380 }), label("d", "accuracy drop too big", 500, 290, { tone: "trap" })),
      [R("A real worksheet MCQ about the next step.")],
      { check: {
        prompt: "A team applies post-training quantization to shrink a medical imaging model to int8, but accuracy on their validation set drops more than they can accept. What is the recommended next step, and why?",
        options: ["Abandon quantization entirely and ship the full fp32 model, since no int8 model can ever be accurate enough for medical use", "Switch to quantization-aware training, which simulates quantization during training so the model learns to be robust to it, at the cost of more training work, to recover accuracy at that bit-width", "Increase the calibration set size for post-training quantization until the accuracy drop disappears, since calibration alone always fixes accuracy loss at any bit-width", "Quantize to int4 instead of int8, since more aggressive quantization always produces a smaller accuracy drop than a milder one"],
        answer: 1,
        why: "The worksheet's rule: try PTQ first and switch to QAT when the drop is too big. QAT rounds the numbers during training, so the model adapts and keeps its accuracy at int8. It costs more training effort and pipeline work.",
        wrong: { 0: "Giving up overreacts; QAT (or fp16 for sensitive layers) usually recovers the accuracy.", 2: "Calibration helps PTQ but does not always remove the drop; that is why QAT exists.", 3: "int4 rounds more coarsely, so the drop usually grows." },
      }, source: "L19 worksheet MCQ 5" }),
    S("c03-exam", "exam", "Exam line: quantization",
      st(code("e1", "size = params × bytes", 500, 160), code("e2", "PTQ (calibrate) → QAT if needed", 500, 280, H)),
      [
        R("Numericals: 8 M parameters are 32 / 16 / 8 MB in fp32 / fp16 / int8, and 20 M are 80 / 40 / 20 MB. The compression fp32 to int8 is always 4×.", [appear("e2")]),
        R("[[For a written answer, define PTQ (calibration set picks scale factors, no retraining) and QAT (simulated quantization in training), and say PTQ first, QAT when the drop is too big]]."),
      ], { source: `${W19} practice P2; Self-check S3, S4` }),
  ]);

// ===================================================================
// c04 · Pruning
// ===================================================================
C("c04", "Pruning: remove what barely helps",
  "Unstructured pruning zeros single weights (sparsity) and needs sparse kernels; structured pruning removes channels for a dense speed-up; train → prune → fine-tune.",
  [
    S("c04-why", "why", "Many weights are almost zero",
      st(code("w", "0.91  0.002  −0.47  0.0001  0.003  0.66", 500, 160), label("s", "tiny ones barely change the answer", 500, 260, { tone: "look", hidden: true })),
      [
        R("Look inside a trained layer and many weights are tiny, close to zero. They ==barely change the answer==.", [appear("s")]),
        R("If we removed them, the model might stay almost as accurate while doing less work. The question is how to remove them so that the hardware actually ++runs faster++."),
      ], { source: `${W19} Part 4` }),
    S("c04-build", "build", "Zero single weights, or drop whole channels",
      st(code("g1", "0.9  0  0  0.7", 250, 140), code("g2", "0  0  0.5  0", 250, 210), code("g3", "0.6  0  0  0", 250, 280), label("u", "same shape, 80% zeros", 250, 360, H),
        code("c1", "ch 1: 0.9 0.4 0.7", 760, 140, H), code("c2", "ch 3: 0.6 0.8 0.5", 760, 210, H), label("s", "fewer rows, still dense", 760, 290, H)),
      [
        R("Way 1: set each tiny weight to zero, one by one. The matrix keeps ==the same shape==, just full of zeros. A normal GPU still multiplies every zero, so nothing speeds up.", [appear("u")]),
        R("Way 2: remove whole channels, entire filters, that matter least. The layer becomes genuinely smaller and still dense, so ++any hardware runs it faster++.", [appear("c1", "c2", "s")]),
        R("Either way, accuracy dips. So the recipe is: train, remove the low-magnitude weights, fine-tune to recover, and repeat if needed."),
      ], { source: `${W19} Part 4; CV_Coding_Guide §16 (l1_unstructured, amount 0.8)` }),
    S("c04-name", "name", "Name it: pruning, structured and unstructured, sparsity",
      st(code("u", "unstructured: zero single weights", 500, 110), code("s", "structured: remove channels", 500, 220), code("r", "train → prune → fine-tune → repeat", 500, 330, H),
        label("lt", "small winning subnetworks hide inside", 500, 420, H)),
      [
        R("Removing low-value weights is **pruning**. Zeroing single weights is **unstructured pruning**; the share of zeros is the **sparsity**. Removing whole channels is **structured pruning**, usually the practical choice.", [appear("r")]),
        R("Why does it work at all? The **lottery ticket** idea: a big network contains small subnetworks that can train to similar accuracy.", [appear("lt")], YR("structured pruning = poora channel hatao, tabhi asli speed.")),
      ], { source: `${W19} Part 4; key terms` }),
    S("c04-check", "check", "Check: 80% sparsity, no speed-up",
      st(code("q", "80% of weights zeroed → GPU time unchanged", 500, 220)),
      [R("A real worksheet MCQ, the worksheet's practice P3(a).")],
      { check: {
        prompt: "An engineer prunes individual weights in a CNN to 80% sparsity, expecting a large speedup, but measures no speedup at all on the GPU. What is the most likely explanation, and what should they prune instead?",
        options: ["The GPU driver is outdated, and updating it will unlock the expected speedup from the 80% sparse weights automatically", "Unstructured pruning of individual weights creates a sparse pattern that standard dense hardware cannot exploit without specialized sparse kernels; pruning whole channels or filters instead gives a dense speedup that ordinary hardware can use", "80% sparsity is too low to see any speedup; only sparsity above 99% produces a measurable difference on GPUs", "Pruning never produces a speedup on any hardware, only a reduction in stored model size, so no pruning strategy would have worked here"],
        answer: 1,
        why: "Zeroing single weights leaves the tensors the same dense shape, and a normal GPU multiplies the zeros anyway; only sparse kernels or special hardware can skip them. Removing whole channels (structured pruning) gives a smaller dense layer that any hardware runs faster.",
        wrong: { 0: "Drivers do not turn scattered zeros into speed.", 2: "The problem is the pattern of zeros, not the amount.", 3: "Structured pruning does give real speed-ups." },
      }, source: "L19 worksheet MCQ 7" }),
    S("c04-exam", "exam", "Exam line: pruning",
      st(code("e1", "structured = dense speed-up", 500, 160), code("e2", "train → prune → fine-tune", 500, 280, H)),
      [
        R("If a question says \"pruned but no speed-up\", the fix is structured (channel) pruning.", [appear("e2")]),
        R("[[In a written answer: unstructured zeros individual weights and needs sparse kernels; structured removes channels for a dense speed-up on any hardware; then fine-tune to recover accuracy]]. Add the lottery-ticket idea for a full mark."),
      ], { source: `${W19} Self-check S5` }),
  ]);

// ===================================================================
// c05 · Knowledge distillation
// ===================================================================
C("c05", "Knowledge distillation: a small student copies a big teacher",
  "Train a big teacher, then a small student on the teacher's soft probabilities (temperature); 10 M student: 83% from scratch vs 89% distilled (teacher 91%), closing 6 of 8 points. MobileSAM, few-step diffusion.",
  [
    S("c05-why", "why", "Small models trained alone fall short",
      st(box("big", "100 M weights: 91%", 280, 160, { w: 260 }), box("small", "10 M from scratch: 83%", 720, 160, { w: 300 }),
        label("gap", "8 points lost", 720, 240, { tone: "trap", hidden: true })),
      [
        R("A big model with 100 million weights reaches 91% accuracy but is too large to ship. A small one with 10 million weights, trained the normal way on labels, reaches only 83%.", [appear("gap")]),
        R("Can the big model ==teach the small one== something the labels alone cannot? Yes, and it is how today's heavy foundation models become shippable."),
      ], { source: `${W19} Part 4 worked example` }),
    S("c05-build1", "build", "A label says less than a guess",
      st(code("hard", "label:  husky 1 · wolf 0 · malamute 0", 500, 110), code("soft", "big model:  husky 0.70 · wolf 0.20 · malamute 0.10", 500, 230, H),
        label("info", "says wolf looks a bit like husky", 500, 310, { tone: "reason", hidden: true }),
        code("t1", "softmax([2, 1, 0]): 0.665 · 0.245 · 0.090", 500, 410, H), code("t4", "divide by 4 first: 0.419 · 0.326 · 0.254", 500, 500, H)),
      [
        R("For a husky photo the label just says husky, nothing else. The big model's guess says ==70% husky, 20% wolf, 10% malamute==.", [appear("soft")]),
        R("That guess carries extra knowledge: which classes look alike. The small model can learn it by copying the big model's probabilities, not only the label.", [appear("info")]),
        R("Dividing the scores by a number above 1 before softmax spreads the probabilities out, so ++the similarities show more clearly++: [2, 1, 0] gives 0.665, 0.245, 0.090; divided by 4, 0.419, 0.326, 0.254.", [appear("t1", "t4")]),
      ], { source: `${W19} Part 4; CV_Coding_Guide §16 Q4 (checked values)` }),
    S("c05-name", "name", "Name it: distillation, teacher, student, soft targets, temperature",
      st(box("t", "teacher (big)", 250, 130, { w: 220 }), box("s", "student (small)", 750, 130, { w: 230 }), label("arr", "matches probabilities", 500, 80),
        code("loss", "loss = α·soft (KL) + (1 − α)·label loss", 500, 300, H), label("kl", "kl_div(log_softmax(s/T), softmax(t/T)) · T²", 500, 390, H)),
      [
        R("This is **knowledge distillation**: the big model is the **teacher**, the small one the **student**. The teacher's probabilities are **soft targets**; the divisor that softens them is the **temperature** T.", [arrow("t", "s")]),
        R("The notebook's loss mixes matching the teacher (a KL-divergence term) with the usual label loss. Note that kl_div needs log-probabilities first, so the student's scores go through log_softmax.", [appear("loss", "kl")], YR("teacher ki soft probability mein extra gyaan hai: kaun class kis jaisi.")),
      ], { source: `${W19} Part 4; CV_Coding_Guide §16` }),
    S("c05-build2", "build", "The numbers, and the famous students",
      st(code("a", "teacher 100 M: 91%", 500, 80), code("b", "student alone 10 M: 83%", 500, 160), code("c", "student distilled 10 M: 89%", 500, 240, { hidden: true, tone: "reason" }),
        code("d", "recovered 6 of 8 points · 10× smaller", 500, 330, H),
        box("ms", "MobileSAM: light SAM encoder", 280, 460, { w: 360, hidden: true }), box("fd", "few-step diffusion", 760, 460, { w: 280, hidden: true })),
      [
        R("Distill the 91% teacher into the same 10 M student and it reaches ==89%==. Scratch lost 91 − 83 = 8 points; distillation won back 89 − 83 = 6, at a tenth of the teacher's size.", [appear("c", "d")]),
        R("That is why you train the giant at all. Two course models are distilled students: MobileSAM and EfficientSAM shrink SAM's heavy encoder, and few-step or consistency diffusion squeezes dozens of sampling steps into a handful.", [appear("ms", "fd")]),
      ], { source: `${W19} Part 4 worked example; Reflect Part 4` }),
    S("c05-name2", "name", "Name it: feature distillation",
      st(box("t", "teacher layer 3", 250, 150, { w: 240 }), box("s", "student layer 3", 750, 150, { w: 240 }), label("m", "match these too", 500, 90),
        label("why", "a richer signal than the final answer", 500, 280, { tone: "reason", hidden: true })),
      [
        R("A student can copy more than the final probabilities. It can also try to match the teacher's inner layers, the features in the middle of the network. That is **feature distillation**.", [arrow("t", "s")]),
        R("Matching inner features hands the student ==a richer signal== about how the teacher sees the image, not just what it finally answers. MobileSAM uses this idea to shrink SAM's encoder.", [appear("why")]),
      ], { source: `${W19} Part 4 (feature distillation)` }),
    S("c05-check", "check", "Check: why train the giant?",
      st(code("q", "91% teacher · 83% scratch · 89% distilled", 500, 220)),
      [R("A real worksheet MCQ on the distillation numbers.")],
      { check: {
        prompt: "A teacher model has 100 million parameters and 91 percent accuracy. A student trained from scratch on hard labels reaches 10 million parameters and 83 percent accuracy. The same student, distilled from the teacher, reaches 10 million parameters and 89 percent accuracy. Why train the large teacher at all, rather than only ever training the small student directly?",
        options: ["The teacher is not actually needed; the 83 percent scratch-trained student could reach 89 percent simply by training for more epochs on the same hard labels", "Training the teacher is required by regulation for any model that will later be distilled, regardless of the accuracy numbers involved", "The teacher's soft probabilities carry richer information than hard labels alone, and distilling from it closes most of the gap the scratch-trained student left, recovering 6 of the 8 accuracy points, a result the small architecture could not reach with hard labels alone", "The teacher and the distilled student always end up with identical accuracy, so training the teacher first is simply a faster path to the same final number"],
        answer: 2,
        why: "Soft probabilities tell the student which classes resemble each other, a richer signal than one-hot labels. With it the same 10 M student climbs from 83% to 89%, recovering 6 of the 8 points lost against the 91% teacher.",
        wrong: { 0: "More epochs on hard labels do not add the similarity signal; the scratch student stalls at 83%.", 1: "No regulation is involved; the reason is the training signal.", 3: "The student stays below the teacher: 89% versus 91%." },
      }, source: "L19 worksheet MCQ 9" }),
    S("c05-exam", "exam", "Exam line: distillation",
      st(code("e1", "student ← teacher's soft targets", 500, 160), code("e2", "83% → 89% (teacher 91%)", 500, 280, H)),
      [
        R("Expect \"why soft targets?\" and \"name two distilled models\".", [appear("e2")]),
        R("[[Answer: soft probabilities, softened by temperature, carry similarity structure (husky vs wolf) that one-hot labels lack; MobileSAM distils SAM's encoder and few-step diffusion distils the sampler]]. Quote 6 of 8 points recovered as the evidence."),
      ], { source: `${W19} Self-check S6` }),
  ]);

// ===================================================================
// c06 · Depthwise-separable convolution and efficient families
// ===================================================================
C("c06", "Efficient architectures: depthwise-separable convolution",
  "Standard k²·Cin·Cout vs separable k²·Cin + Cin·Cout: (3, 64, 128) 73,728 → 8,768 (8.4×); reduction 1/(1/Cout + 1/k²) → 9×. MobileNet, EfficientNet, NAS.",
  [
    S("c06-why", "why", "A standard conv does two jobs at once",
      st(box("std", "one 3×3 filter per (in, out) pair", 500, 140, { w: 440 }), code("c", "9 × 64 × 128 = 73,728 weights", 500, 270, H),
        label("two", "mixes space AND channels together", 500, 360, { tone: "look", hidden: true })),
      [
        R("A normal conv layer with 64 input and 128 output channels keeps a separate 3×3 filter for every input–output pair: ==9 × 64 × 128 = 73,728 weights==.", [appear("c")]),
        R("Each filter does two jobs at once: it looks at neighbouring pixels (space) and combines channels. Phones cannot afford that. What if we ++split the two jobs++?", [appear("two")]),
      ], { source: `${W19} Part 5` }),
    S("c06-build", "build", "Split it: one step for space, one for channels",
      st(box("s1", "step 1: one 3×3 filter per channel", 500, 90, { w: 440 }), code("n1", "9 × 64 = 576", 500, 170, H),
        box("s2", "step 2: 1×1 mixing of channels", 500, 270, { w: 400, hidden: true }), code("n2", "64 × 128 = 8,192", 500, 350, H),
        code("tot", "576 + 8,192 = 8,768  →  73,728 ÷ 8,768 ≈ 8.4×", 500, 470, { hidden: true, tone: "reason" })),
      [
        R("Step 1 handles space only: each of the 64 channels gets its own single 3×3 filter. That is 9 × 64 = 576 weights.", [appear("n1")]),
        R("Step 2 handles channels only: a 1×1 filter at each pixel mixes 64 channels into 128. That is 64 × 128 = 8,192 weights.", [appear("s2", "n2")]),
        R("Together 576 + 8,192 = 8,768, against 73,728: ==about 8.4× fewer==, for nearly the same job.", [appear("tot")]),
      ], { source: `${W19} Part 5 worked example` }),
    S("c06-name", "name", "Name it: depthwise, pointwise, the formula",
      st(code("std", "standard = k² · Cin · Cout", 500, 90), code("sep", "separable = k² · Cin + Cin · Cout", 500, 180), code("red", "reduction = 1 / (1/Cout + 1/k²) → 9×", 500, 270, H),
        code("py", "Conv2d(cin, cin, k, groups=cin) → Conv2d(cin, cout, 1)", 500, 380, H)),
      [
        R("Step 1 is a **depthwise** conv, step 2 a **pointwise** conv, together a **depthwise-separable convolution**. The reduction is 1 / (1/Cout + 1/k²), which ==approaches k² = 9== as Cout grows.", [appear("red")]),
        R("In PyTorch the depthwise step is a Conv2d with groups = cin (one filter per channel), followed by a 1×1 Conv2d.", [appear("py")], YR("depthwise = jagah, pointwise = channel; dono alag, isliye sasta.")),
      ], { source: `${W19} Part 5; CV_Coding_Guide §16` }),
    S("c06-build2", "build", "Why the saving is smaller for few channels",
      st(code("a", "(3, 64, 128): 73,728 vs 8,768 → 8.4×", 500, 110), code("b", "(3, 32, 64): 18,432 vs 2,336 → 7.9×", 500, 220, H), code("c", "(3, 16, 32): 4,608 vs 656 → 7.0×", 500, 330, H),
        label("why", "small Cout: the 1/Cout term is not tiny", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Try the worksheet's other cases. With 32 to 64 channels: 9·32·64 = 18,432 versus 288 + 2,048 = 2,336, about 7.9×.", [appear("b")]),
        R("With 16 to 32: 4,608 versus 144 + 512 = 656, about 7.0×. In the formula, 1/Cout is no longer close to zero when Cout is small, so ==the reduction stays below 9×==.", [appear("c", "why")]),
      ], { source: `${W19} practice P4; Self-check S7; Reflect Part 5` }),
    S("c06-name2", "name", "Name it: the efficient family",
      st(chip("mn", "MobileNet", 200, 110), chip("en", "EfficientNet", 520, 110), chip("nas", "NAS", 830, 110),
        label("l1", "depthwise-separable, width multiplier", 200, 180), label("l2", "grow depth, width, resolution together", 520, 235, H), label("l3", "search under a budget", 830, 180, H),
        label("oth", "SqueezeNet · ShuffleNet · MobileViT", 500, 310, H), label("uni", "factor expensive work into cheap pieces", 500, 400, { tone: "reason", hidden: true })),
      [
        R("**MobileNet** is built from depthwise-separable convs, with a width setting to shrink it further. **EfficientNet** uses compound scaling: grow depth, width and image resolution together in balance.", [appear("l2")]),
        R("**NAS**, neural architecture search, lets a computer search for the best design under a latency or size budget. Others: SqueezeNet (squeeze then expand), ShuffleNet (grouped convs plus channel shuffle), MobileViT (mobile-friendly attention). ==They are born small==.", [appear("l3", "oth", "uni")]),
      ], { source: `${W19} Part 5 (the family)` }),
    S("c06-check", "check", "Check: count a separable conv",
      st(code("q", "k = 3 · Cin = 16 · Cout = 32", 500, 220)),
      [R("A real worksheet MCQ, the Self-check S7 numbers.")],
      { check: {
        prompt: "A standard convolution layer has kernel size K = 3, input channels Cin = 16, and output channels Cout = 32. Following the worksheet's method, what are the standard convolution's parameters, the depthwise-separable version's parameters, and the approximate reduction factor?",
        options: ["Standard = 656, depthwise-separable = 4608, reduction is about 7 times", "Standard = 4608, depthwise-separable = 144, reduction is about 32 times", "Standard = 4608, depthwise-separable = 512, reduction is about 9 times", "Standard = 4608, depthwise-separable = 656, reduction is about 7 times"],
        answer: 3,
        why: "Use the worksheet's two formulas. Standard = 3·3·16·32 = 4,608. Separable = depthwise 3·3·16 = 144 plus pointwise 16·32 = 512, total 656. 4,608 ÷ 656 ≈ 7.0, below 9 because Cout = 32 is small.",
        wrong: { 0: "The two counts are swapped.", 1: "144 is only the depthwise step; the pointwise 512 is missing.", 2: "512 is only the pointwise step; the depthwise 144 is missing." },
      }, source: "L19 worksheet MCQ 8" }),
    S("c06-exam", "exam", "Exam line: depthwise-separable",
      st(code("e1", "k²·Cin + Cin·Cout", 500, 160), code("e2", "73,728 → 8,768 ≈ 8.4×", 500, 280, H)),
      [
        R("This is the block's most likely numerical. Show both formulas, both counts and the division.", [appear("e2")]),
        R("[[Write standard = k²·Cin·Cout, separable = k²·Cin + Cin·Cout, divide, and say it nears 9× for large Cout, which is why phones can run CNNs]]. Name MobileNet as the family built on it."),
      ], { source: `${W19} practice P4(d)` }),
  ]);

// ===================================================================
// c07 · Match the tool, does it fit
// ===================================================================
C("c07", "Hit a device budget: match the tool, then re-validate",
  "Too big → int8, structured pruning; too slow → distil, efficient net, runtime; real-time → batch 1; giant → distil; int8 hurts → QAT/fp16; then re-validate on real data.",
  [
    S("c07-why", "why", "No single tool is enough",
      st(chip("q", "int8", 160, 160), chip("p", "prune", 390, 160), chip("d", "distil", 620, 160), chip("e", "efficient net", 850, 160),
        label("pick", "which one, in what order?", 500, 280, { tone: "look" })),
      [
        R("We now own four tools: fewer bits, pruning, a student model and efficient designs. Each fixes a different problem.", []),
        R("A real budget usually needs ==several stacked together==, chosen by what is actually failing: the memory, the time, or both. The worksheet gives a table for that choice."),
      ], { source: `${W19} Part 6` }),
    S("c07-build", "build", "The decide table, row by row",
      tb("l19decide", { hidden: ["throughput-bound server", "throughput-bound server:reach for", "giant foundation model", "giant foundation model:reach for", "int8 hurt accuracy", "int8 hurt accuracy:reach for", "pruned, no speed-up", "pruned, no speed-up:reach for", "need it born small", "need it born small:reach for", "after any optimization", "after any optimization:reach for"] }),
      [
        R("Too big for memory: quantize to int8, then structured pruning. Too slow per answer: distil, an efficient design, or a faster inference engine. A live stream: run batch 1."),
        R("A server chasing throughput: batch up. A giant foundation model: distil it. int8 hurt accuracy: QAT, or fall back to fp16.", [appear("throughput-bound server", "throughput-bound server:reach for", "giant foundation model", "giant foundation model:reach for", "int8 hurt accuracy", "int8 hurt accuracy:reach for")]),
        R("Pruned with no speed-up: switch to structured. Need it born small: MobileNet, EfficientNet or NAS. And after any change, ==check accuracy again on real data==.", [appear("pruned, no speed-up", "pruned, no speed-up:reach for", "need it born small", "need it born small:reach for", "after any optimization", "after any optimization:reach for"), tone("look", "after any optimization:reach for")]),
      ], { source: `${W19} DECIDE table` }),
    S("c07-build2", "build", "Does it fit? The factory box",
      st(code("b", "budget: 50 MB · 30 ms", 500, 70),
        code("o1", "25 M fp32 = 100 MB ✗", 280, 170), code("o2", "80 ms ✗", 780, 170),
        code("n1", "distil to 8 M + int8 = 8 MB ✓", 330, 290, H), code("n2", "22 ms measured ✓", 800, 290, H),
        code("v", "fits → now re-check recall on real defects", 500, 420, { hidden: true, tone: "reason" })),
      [
        R("Budget: 50 MB and 30 ms. The original detector has 25 M parameters: 100 MB in fp32, 80 ms. ==Both fail==.", [tone("trap", "o1", "o2")]),
        R("Distil it into an 8 M student and quantize to int8: 8 million × 1 byte = 8 MB. Measured on the box at batch 1: 22 ms. Both fit.", [appear("n1", "n2")]),
        R("Is it done? Not yet. Rounding, smaller students and pruning can all cost accuracy. ++Re-check recall on real defects++; if int8 hurt it, move sensitive layers to QAT or fp16.", [appear("v")]),
      ], { source: `${W19} Part 6 worked decision; Scenario A` }),
    S("c07-name", "name", "Name it: re-validation, the honesty rule",
      st(code("r", "optimize → re-validate on real held-out data", 500, 150), label("w", "fast but wrong is worse than slow", 500, 250, { tone: "trap", hidden: true }),
        label("b", "phone: distil, fewer tokens, quantize, mobile design", 500, 360, H)),
      [
        R("Measuring accuracy again on real held-out data after every optimization is **re-validation**, the course's honesty rule. ==Optimization without it is how a fast model quietly becomes a wrong one==.", [appear("w")]),
        R("Scenario B puts a SAM-like model or a small vision-language model on a phone: distil it, reduce image tokens, quantize, use a mobile design, accept a modest accuracy cost, then re-validate on real inputs.", [appear("b")], YR("har optimization ke baad real data pe dobara accuracy check.")),
      ], { source: `${W19} Part 6 (Scenario B; carry forward)` }),
    S("c07-watch", "watchout", "Watch out: memory fixed, latency not",
      st(code("q", "budget 20 MB · 15 ms; 12 M params, 40 ms", 500, 100), code("s1", "int8: 12 MB ✓ memory", 500, 210, H),
        code("s2", "still 40 ms ✗ → distil / prune / runtime", 500, 320, { tone: "trap", hidden: true }), code("s3", "then check accuracy again", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Practice P5: budget 20 MB and 15 ms. The model has 12 M parameters, 48 MB in fp32, 40 ms. After int8 it is 12 MB, so memory fits.", [appear("s1")]),
        R("But !!latency is still 40 ms!!. Quantizing alone does not settle every axis. Add two moves: distil to a smaller design, prune channels, or a faster inference engine or fp16 on the accelerator. Then check accuracy again before declaring it done.", [appear("s2", "s3")]),
      ], { source: `${W19} practice P5; MCQ 10` }),
    S("c07-check", "check", "Check: what comes next",
      st(code("q", "int8: 10 MB fits 15 MB · latency 35 ms > 20 ms", 500, 220)),
      [R("A real worksheet MCQ on hitting a device budget.")],
      { check: {
        prompt: "A model has 10 million parameters in fp32 and measures 35 ms latency. The device budget is 15 MB memory and 20 ms latency. After quantizing to int8, the model's size fits the memory budget, but latency is still 35 ms. What is the correct next step before declaring the model shippable?",
        options: ["Apply additional latency-reducing moves such as distillation to a smaller student or an efficient architecture, then re-measure latency on the target hardware, and only declare it shippable once both memory and latency budgets are met and accuracy has been re-validated on real data", "Declare it shippable now, since fitting the memory budget after quantization is the only requirement that matters", "Increase the batch size to improve throughput, since a higher throughput number will satisfy the 20 ms per-image latency budget as well", "Quantize further to int4 without checking accuracy, since any additional bit-width reduction is guaranteed to bring latency under the 20 ms budget"],
        answer: 0,
        why: "int8 made the size 10 MB, inside 15 MB, but 35 ms still breaks the 20 ms budget. Add latency moves (distil, an efficient design, a faster inference engine), re-measure on the device, and re-validate accuracy on real data before shipping.",
        wrong: { 1: "Every budget must be met; 35 ms fails the latency budget.", 2: "Batching raises throughput but makes each image wait longer.", 3: "Skipping the accuracy check breaks the honesty rule, and int4 is not guaranteed to fix latency." },
      }, source: "L19 worksheet MCQ 10" }),
    S("c07-exam", "exam", "Exam line: hit the budget",
      st(code("e1", "size? latency? → tool → re-validate", 500, 170), code("e2", "8 M × 1 B = 8 MB; 22 ms", 500, 290, H)),
      [
        R("Design questions give a budget and a model. Check each axis with numbers, pick a tool per failing axis from the table, and recheck.", [appear("e2")]),
        R("[[End every design answer with: re-validate accuracy or recall on a real held-out set before declaring it shippable]]. Self-check S8 is this exact question."),
      ], { source: `${W19} Self-check S8` }),
  ]);

// ===================================================================
// c08 · Hardware and the roofline
// ===================================================================
C("c08", "Hardware, and what really limits speed",
  "Arithmetic intensity = FLOPs ÷ bytes; ridge point = peak compute ÷ bandwidth; below the ridge → memory-bound (cut bytes: quantize, fuse). 2 GFLOP / 0.5 GB = 4 < 50.",
  [
    S("c08-why", "why", "Same model: 5 ms, 40 ms, 300 ms",
      st(code("g", "datacentre GPU: 5 ms", 500, 110), code("p", "phone chip: 40 ms", 500, 210, H), code("c", "laptop CPU: 300 ms", 500, 310, H),
        label("q", "same model, same maths", 500, 410, { tone: "look", hidden: true })),
      [
        R("L20 starts with a surprise. One optimized model takes 5 ms on a datacentre GPU, 40 ms on a phone chip and 300 ms on a CPU (central processing unit).", [appear("p", "c")]),
        R("Same weights, same maths. The difference is entirely ==the hardware==. So we need to know what each chip is good at, and what actually limits speed on it.", [appear("q")]),
      ], { source: `${W20} Part 1 (hook)` }),
    S("c08-name", "name", "Name it: the hardware menu",
      tb("hw", { hidden: ["TPU", "TPU:good at", "TPU:trade", "NPU", "NPU:good at", "NPU:trade", "FPGA", "FPGA:good at", "FPGA:trade"] }),
      [
        R("A CPU is general and always present but slow at big parallel maths. A GPU is massively parallel, the datacentre workhorse."),
        R("A **TPU** (tensor processing unit) is Google's matrix-maths chip. An **NPU** (neural processing unit), like a phone's Neural Engine, Jetson, Coral or Hexagon, runs on-device at low power. An **FPGA** (field-programmable gate array) can be rewired for a task.", [appear("TPU", "TPU:good at", "TPU:trade", "NPU", "NPU:good at", "NPU:trade", "FPGA", "FPGA:good at", "FPGA:trade")]),
      ], { source: `${W20} Part 1 (hardware menu)` }),
    S("c08-build1", "build", "Doing maths vs moving data",
      st(box("dram", "big slow memory", 160, 160, { w: 220 }), box("hbm", "HBM", 420, 160, { w: 120 }), box("sram", "on-chip SRAM", 640, 160, { w: 200 }), box("alu", "compute", 870, 160, { w: 160 }),
        label("h", "slow and large → fast and small", 500, 260), chip("d", "weights, activations", 300, 380, H)),
      [
        R("Data lives in a hierarchy: big slow DRAM (dynamic RAM, random-access memory), then HBM (high-bandwidth memory), then small fast on-chip SRAM (static RAM), then registers next to the compute units.", [arrow("dram", "hbm"), arrow("hbm", "sram"), arrow("sram", "alu")]),
        R("Every weight and activation must travel this road before any maths happens. Often ==the travel, not the maths, is the slow part==, especially at batch 1 and for transformers.", [appear("d")]),
      ], { source: `${W20} Part 1 (memory hierarchy)` }),
    S("c08-build2", "build", "Work per byte vs the chip's ratio",
      st(code("l", "layer: 2 GFLOP of maths, moves 0.5 GB", 500, 80), code("ai", "2 ÷ 0.5 = 4 FLOP per byte", 500, 170, H),
        code("hw", "GPU: 100 TFLOP/s, 2 TB/s", 500, 280, H), code("rp", "100 ÷ 2 = 50 FLOP per byte", 500, 370, H),
        code("v", "4 < 50 → waiting on data", 500, 480, { hidden: true, tone: "trap" })),
      [
        R("A layer does 2 GFLOP (billion floating-point operations) and moves 0.5 GB (gigabytes). Its work per byte is 2 ÷ 0.5 = ==4 FLOP per byte==.", [appear("ai")]),
        R("The GPU can do 100 TFLOP/s (trillion operations per second) but move only 2 TB/s (terabytes per second): 100 ÷ 2 = 50 FLOP per byte to stay busy.", [appear("hw", "rp")]),
        R("Our layer offers 4, far below 50. So the chip ++waits for data most of the time++. Extra maths would be almost free; fewer bytes would help.", [appear("v")]),
      ], { source: `${W20} Part 1 worked example` }),
    S("c08-name2", "name", "Name it: arithmetic intensity, ridge point, memory-bound",
      st(code("ai", "arithmetic intensity = FLOPs ÷ bytes moved", 500, 90), code("rp", "ridge point = peak compute ÷ bandwidth", 500, 190),
        code("mb", "below ridge → memory-bound → cut bytes", 500, 300, H), code("cb", "above ridge → compute-bound → cut operations", 500, 400, H)),
      [
        R("Work per byte is **arithmetic intensity**; the chip's ratio is the **ridge point**. The plot of speed against intensity is the **roofline**.", [appear("mb", "cb")]),
        R("Below the ridge the layer is **memory-bound**: cut bytes moved (quantize, merge steps, smaller activations). Above it, **compute-bound**: cut operations. That is why int8 speeds up a memory-bound model with the same number of operations.", [], YR("intensity ridge se kam = memory-bound = bytes kam karo.")),
      ], { source: `${W20} Part 1; Reflect Part 1` }),
    S("c08-check", "check", "Check: roofline by hand",
      st(code("q", "3 GFLOP, 0.5 GB · 60 TFLOP/s, 1.5 TB/s", 500, 220)),
      [R("Self-check S2's numbers. Work out the layer's work per byte and type the arithmetic intensity.")],
      { check: {
        prompt: "A layer does 3 GFLOP while moving 0.5 GB on a device with 60 TFLOP/s peak compute and 1.5 TB/s bandwidth. What is its arithmetic intensity in FLOP per byte? Type a number.",
        answer: "6",
        why: "Arithmetic intensity = FLOPs ÷ bytes = 3 ÷ 0.5 = 6 FLOP per byte. The ridge point is 60 ÷ 1.5 = 40. Since 6 < 40 the layer is memory-bound, so cut bytes moved: quantize, merge steps, smaller activations.",
        wrong: { "40": "40 is the ridge point (peak ÷ bandwidth), not the layer's intensity.", "0.17": "That is bytes ÷ FLOPs, the inverse." },
      }, source: "L20 worksheet Self-check S2" }),
    S("c08-exam", "exam", "Exam line: roofline",
      st(code("e1", "AI = FLOP ÷ byte vs ridge = peak ÷ BW", 500, 160), code("e2", "1 ÷ 0.25 = 4 < 80 ÷ 1.6 = 50", 500, 280, H)),
      [
        R("Practice P1 and worksheet MCQ 3 both land on 4 versus 50. Compute the two numbers, compare, and name the verdict.", [appear("e2")]),
        R("[[Then name the fix that matches: memory-bound → reduce bytes moved (quantize, merge steps, memory-light attention); compute-bound → reduce operations]]. Batch-1 transformers usually sit on the memory side."),
      ], { source: `${W20} practice P1; MCQ 1, 3` }),
  ]);

// ===================================================================
// c09 · Runtimes and compilation
// ===================================================================
C("c09", "Runtimes: same maths, far fewer memory trips",
  "An inference runtime optimizes the graph (fusion, constant folding, kernel selection, precision lowering, memory planning): PyTorch 40 ms → 12 ms. Train → ONNX → TensorRT / TFLite / Core ML. conv + BN + ReLU fold into one kernel.",
  [
    S("c09-why", "why", "40 ms in PyTorch, 12 ms after export",
      st(code("a", "PyTorch: 40 ms", 300, 160), code("b", "exported: 12 ms", 720, 160, { hidden: true, tone: "reason" }), label("s", "no weight changed", 500, 260, { tone: "look", hidden: true })),
      [
        R("A model runs at 40 ms in PyTorch. Exported to another program, with ==not a single weight changed==, it runs at 12 ms.", [appear("b", "s")]),
        R("PyTorch is built for research: flexible, step by step, easy to change. That flexibility costs speed when all you want is the same answer, again and again, on one device. ++A program built only for answering can plan ahead++."),
      ], { source: `${W20} Part 2 (hook)` }),
    S("c09-build", "build", "Three layers, three trips to memory",
      st(box("conv", "conv", 200, 130, { w: 140 }), box("bn", "BatchNorm", 500, 130, { w: 180 }), box("relu", "ReLU", 800, 130, { w: 140 }),
        label("m1", "write, read", 350, 210), label("m2", "write, read", 650, 210),
        box("one", "one combined kernel: one pass", 500, 350, { w: 400, hidden: true, tone: "reason" }), code("fold", "W′ = W·γ/√(var+ε) · b′ = (b−μ)·γ/√(var+ε) + β", 500, 470, H)),
      [
        R("Run conv, BatchNorm and ReLU (the rectified linear unit) as separate steps. Each writes its output to memory and the next reads it back: ==two extra round trips==.", [arrow("conv", "bn"), arrow("bn", "relu")]),
        R("At test time BatchNorm's numbers are fixed, so it is just a fixed scale and shift per channel. That can be folded into the conv's weights and bias ahead of time.", [appear("fold")]),
        R("Add ReLU on the end and three steps become one kernel and one memory pass. Same maths, ++far less data moved++, which is exactly what a memory-bound model needs.", [appear("one")]),
      ], { source: `${W20} Part 2 (conv + BN + ReLU fusion); Reflect Part 2; CV_Coding_Guide §17` }),
    S("c09-name", "name", "Name it: inference runtime and operator fusion",
      st(code("f", "operator fusion", 260, 100), code("c", "constant folding", 740, 100), code("k", "kernel selection", 260, 200), code("p", "precision lowering", 740, 200), code("m", "memory planning", 500, 300),
        label("same", "same maths, fewer trips, better kernels", 500, 400, { tone: "reason", hidden: true })),
      [
        R("A program that compiles a trained model's graph for one device is an **inference runtime**. Merging steps into one kernel is **operator fusion**.", []),
        R("It also pre-computes fixed parts (constant folding), picks the fastest implementation per step for this chip (kernel selection), runs in fp16 or int8 (precision lowering) and plans memory. ==It never drops layers or changes the maths==.", [appear("same")], YR("runtime maths nahi badalta, sirf memory ke chakkar kam karta hai.")),
      ], { source: `${W20} Part 2` }),
    S("c09-name2", "name", "Name it: ONNX and TensorRT",
      st(code("p", "PyTorch → ONNX → optimize → engine → deploy", 500, 150), code("o", "torch.onnx.export(model.eval(), x, …)", 500, 280, H),
        label("t", "TensorRT: NVIDIA · TFLite / Core ML: phones", 500, 380, H)),
      [
        R("**ONNX** (Open Neural Network Exchange) is the open interchange format: export once, run in many runtimes, including ONNX Runtime. **TensorRT** is NVIDIA's runtime, with aggressive fusion and int8.", [appear("o")]),
        R("Export in eval mode, so BatchNorm uses its fixed statistics and can be folded. Then compile per target: TensorRT for NVIDIA servers, Core ML or TFLite for iPhones.", [appear("t")]),
      ], { source: `${W20} Part 2; CV_Coding_Guide §17 (torch.onnx.export)` }),
    S("c09-build2", "build", "Export once, run on many devices",
      tb("runtimes", { hidden: ["TFLite", "TFLite:target", "Core ML", "Core ML:target", "OpenVINO", "OpenVINO:target", "XLA / TVM", "XLA / TVM:target", "llama.cpp / GGUF", "llama.cpp / GGUF:target"] }),
      [
        R("The pattern: train in a framework, export to a common format, compile for the target, deploy that file. The common format is ONNX; TensorRT compiles for NVIDIA GPUs."),
        R("TFLite targets phones and small devices, Core ML Apple devices, OpenVINO Intel chips; XLA and TVM are compilers for many backends; llama.cpp runs LLMs on-device. Same model to servers and iPhones: ==export once, compile twice==.", [appear("TFLite", "TFLite:target", "Core ML", "Core ML:target", "OpenVINO", "OpenVINO:target", "XLA / TVM", "XLA / TVM:target", "llama.cpp / GGUF", "llama.cpp / GGUF:target")]),
      ], { source: `${W20} Part 2 (runtime menu); practice P2(c)` }),
    S("c09-check", "check", "Check: where did the speed come from?",
      st(code("q", "40 ms → 12 ms, weights unchanged", 500, 220)),
      [R("A real worksheet MCQ on runtimes. Think about what changed and what did not.")],
      { check: {
        prompt: "A model runs in PyTorch at 40 ms. It is exported to a runtime with no change to its weights or math, and it now runs at 12 ms. What is the source of this speedup?",
        options: ["The runtime silently reduces the number of layers in the model, trading some accuracy for speed without telling the engineer", "The runtime always switches the model to a completely different, smaller architecture that approximates the original", "The runtime optimizes the computation graph itself, through operator fusion, kernel selection, precision lowering, and memory planning, so the identical math runs with far fewer memory round-trips and better kernels", "The runtime increases the batch size automatically, and the speedup is really a throughput gain being reported as if it were latency"],
        answer: 2,
        why: "A runtime keeps the maths and the weights. It optimizes the graph: fusing steps, choosing the fastest kernels, lowering precision and planning memory. Most of the gain comes from fewer memory round trips.",
        wrong: { 0: "Runtimes do not drop layers; the maths is unchanged.", 1: "The architecture stays the same; only how it is executed changes.", 3: "It is a real per-input latency gain, not batching." },
      }, source: "L20 worksheet MCQ 2" }),
    S("c09-exam", "exam", "Exam line: runtimes",
      st(code("e1", "train → ONNX → runtime → deploy", 500, 160), code("e2", "fusion cuts memory round trips", 500, 280, H)),
      [
        R("Self-check S3 asks why exporting speeds a model up without changing the maths, and for two graph optimizations.", [appear("e2")]),
        R("[[Answer: the runtime compiles the graph for the device, so the same maths runs with fewer memory round trips and better kernels; name operator fusion (conv + BN + ReLU) and precision lowering]]."),
      ], { source: `${W20} Self-check S3; practice P2` }),
  ]);

// ===================================================================
// c10 · Serving, latency budget, cost
// ===================================================================
C("c10", "Serving: the latency budget and the cost per image",
  "Budget = pre + inference + post (5 + 20 + 6 = 31 fits 33; 36 fails). Cost per inference = price ÷ throughput: $3/h at 200 img/s → $4.17 per million. Dynamic batching with a max-wait, autoscaling.",
  [
    S("c10-why", "why", "Many users, one model, real money",
      st(chip("u1", "user", 120, 100), chip("u2", "user", 120, 200), chip("u3", "user", 120, 300), box("srv", "the model behind an address", 600, 200, { w: 360 }),
        label("q", "fast enough for each? cheap enough overall?", 600, 330, { tone: "look", hidden: true })),
      [
        R("Once the model is fast, it must answer real users. Requests arrive from many people at once, through a web address, and ==every hour of the machine costs money==.", [arrow("u1", "srv"), arrow("u2", "srv"), arrow("u3", "srv")]),
        R("Two questions follow. Is each answer fast enough, counting everything around the model? And what does one answer cost? ++Both have short formulas++.", [appear("q")]),
      ], { source: `${W20} Part 3` }),
    S("c10-build1", "build", "Group requests, but not for too long",
      st(chip("r1", "req", 100, 120), chip("r2", "req", 200, 120), chip("r3", "req", 300, 120), box("wait", "wait at most a few ms", 600, 120, { w: 300 }), box("gpu", "one batch on the GPU", 600, 280, { w: 300, hidden: true }),
        label("more", "more replicas when traffic rises", 600, 400, H)),
      [
        R("Requests that arrive close together can be grouped into one batch, which raises throughput. But a request must not wait for ever, so the server sets ==a maximum wait==.", [arrow("r3", "wait"), appear("gpu"), arrow("wait", "gpu")]),
        R("It can also run several copies of the model at once, and add or remove copies as traffic rises and falls.", [appear("more")]),
      ], { source: `${W20} Part 3 (serving levers)` }),
    S("c10-name", "name", "Name it: model server, dynamic batching, autoscaling",
      st(code("ms", "model server: Triton · TorchServe · TF Serving", 500, 120), code("db", "dynamic batching + max-wait", 500, 230, H), code("as", "autoscaling: replicas follow load", 500, 330, H)),
      [
        R("A program that wraps the model behind an API (application programming interface) and handles many requests is a **model server**. Grouping nearby requests with a max-wait is **dynamic batching**. Adding or removing copies with load is **autoscaling**.", [appear("db", "as")]),
        R("A real-time stream and a bulk overnight job can share a model: ==only the bulk job batches==.", [], YR("server pe dynamic batching, live stream pe batch 1.")),
      ], { source: `${W20} Part 3; practice P3(c)` }),
    S("c10-build2", "build", "Add up the whole pipeline",
      st(code("b", "budget at 30 fps: 33 ms", 500, 70), chip("p", "pre 5", 200, 170), chip("i", "model 20", 480, 170), chip("o", "post 6", 760, 170),
        code("s1", "5 + 20 + 6 = 31 ≤ 33 ✓", 500, 290, H), code("s2", "model 25 → 5 + 25 + 6 = 36 ✗", 500, 400, { hidden: true, tone: "trap" })),
      [
        R("A 30 fps stream allows 33 ms. Resizing takes 5 ms, the model 20 ms, decoding and NMS 6 ms.", [arrow("p", "i"), arrow("i", "o")]),
        R("Add them: 5 + 20 + 6 = 31 ms. ==It fits==, with 2 ms to spare.", [appear("s1")]),
        R("If the model slows to 25 ms, the total is 36 ms and it fails, even though the model alone is under 33. Shave the model (L19 tools) or the pre- and post-steps.", [set("i", "model 25"), appear("s2")]),
      ], { source: `${W20} Part 3 worked example` }),
    S("c10-build3", "build", "Throughput is cost",
      st(code("p", "machine: $3.00 per hour", 500, 80), code("t", "200 img/s × 3600 = 720,000 per hour", 500, 180, H),
        code("c", "3.00 ÷ 720,000 = $0.0000042 per image", 500, 280, H), code("m", "≈ $4.17 per million images", 500, 380, { hidden: true, tone: "look" }),
        label("x2", "double throughput → half the cost", 500, 470, { tone: "reason", hidden: true })),
      [
        R("A rented GPU costs $3.00 per hour and handles 200 images per second, which is 200 × 3600 = 720,000 images per hour.", [appear("t")]),
        R("Each image costs 3.00 ÷ 720,000 = $0.0000042, about ==$4.17 per million==.", [appear("c", "m")]),
        R("You pay per hour whatever the speed. So doubling throughput halves the cost per image. ++Every L19 speed-up is also a saving++.", [appear("x2")]),
      ], { source: `${W20} Part 3 worked example; Reflect Part 3` }),
    S("c10-name2", "name", "Name it: latency budget, cost per inference",
      st(code("lb", "latency budget = pre + inference + post", 500, 150), code("cpi", "cost per inference = price ÷ throughput", 500, 270),
        code("ex", "$1.20/h, 100 img/s → 360,000/h → $3.33 per million", 500, 390, H)),
      [
        R("The total allowed time, shared by every stage, is the **latency budget**. Price per hour divided by answers per hour is the **cost per inference**.", [appear("ex")]),
        R("Practice P3: $1.20 per hour at 100 img/s gives 360,000 images per hour and ==about $3.33 per million==."),
      ], { source: `${W20} Part 3 formula; practice P3(a)` }),
    S("c10-watch", "watchout", "Watch out: counting only the model",
      st(code("q", "budget 50 ms: pre 8 · model 30 · post 15", 500, 110), code("w", "\"30 < 50, fits\" ✗", 500, 230, { tone: "trap", hidden: true }),
        code("ok", "8 + 30 + 15 = 53 > 50 ✗ already", 500, 340, { tone: "reason", hidden: true }), code("ok2", "model 40 → 63 ms", 500, 440, H)),
      [
        R("Practice P3(b): budget 50 ms, pre-processing 8, model 30, post-processing 15. The tempting answer: !!\"the model takes 30, so it fits\"!!.", [appear("w")]),
        R("The sum is 8 + 30 + 15 = 53 ms, which already fails by 3 ms; with a 40 ms model it is 63. ++Pre and post must be budgeted too++, and sometimes they are the easiest to shave.", [appear("ok", "ok2")]),
      ], { source: `${W20} practice P3(b); MCQ 4` }),
    S("c10-check", "check", "Check: cost per million",
      st(code("q", "$2 per hour · 250 images per second", 500, 220)),
      [R("Self-check S4's numbers. Type the cost per million images, in dollars.")],
      { check: {
        prompt: "An instance costs $2 per hour and sustains 250 images per second. What is the cost per million images, in dollars, to two decimals? Type a number.",
        answer: "2.22",
        why: "250 × 3600 = 900,000 images per hour. Cost per image = 2 ÷ 900,000 ≈ $0.0000022, so a million images cost about $2.22. The same formula is cost per inference = price ÷ throughput.",
        wrong: { "8": "That is 2 ÷ 250 × 1000: you forgot to convert per second into per hour.", "0.0022": "That is per thousand images, not per million." },
      }, source: "L20 worksheet Self-check S4" }),
    S("c10-exam", "exam", "Exam line: budget and cost",
      st(code("e1", "pre + inference + post ≤ budget", 500, 160), code("e2", "price ÷ (throughput × 3600)", 500, 280, H)),
      [
        R("Worksheet MCQs use these with new numbers: 6 + 27 + 9 = 42 fails a 40 ms budget by 2; $1.50 per hour at 150 img/s is about $2.78 per million.", [appear("e2")]),
        R("[[Show the sum or the division step by step, give the verdict with the margin, and say that raising throughput (batching, runtimes, L19 tools) lowers cost]]."),
      ], { source: `${W20} MCQ 4, 8; Self-check S4` }),
  ]);

// ===================================================================
// c11 · Edge vs cloud, foundation-model tricks
// ===================================================================
C("c11", "Edge vs cloud, and speeding up foundation models",
  "Edge: low latency, privacy, offline, small model; cloud: scale, big models, easy updates; hybrid. Cloud 80 + 15 = 95 ms vs edge 40 ms at a 50 ms budget. KV cache, flash attention, token reduction, speculative decoding, few-step diffusion.",
  [
    S("c11-why", "why", "Run it on the device, or on a server far away?",
      st(box("dev", "on the device", 250, 160, { w: 240 }), box("far", "rented servers", 750, 160, { w: 240 }),
        label("net", "network trip each time", 500, 100), label("q", "which one wins depends on the task", 500, 300, { tone: "look", hidden: true })),
      [
        R("We can run the model on the device itself (a phone, a camera, a factory box) or send each image over the network to powerful rented servers.", [arrow("dev", "far")]),
        R("Each choice changes latency, privacy, cost, model size and how easy updates are. ==Neither always wins==. A short table settles most questions.", [appear("q")]),
      ], { source: `${W20} Part 4` }),
    S("c11-build", "build", "Compare them row by row",
      tb("place", { hidden: ["cost", "cost:on the device", "cost:on rented servers", "model size", "model size:on the device", "model size:on rented servers", "updates", "updates:on the device", "updates:on rented servers"] }),
      [
        R("On the device there is no network trip, data never leaves, and it works offline. On servers, every answer crosses the network, data leaves the device, and you need a connection."),
        R("Cost: a one-time device versus paying per answer. Size: the device needs a small model (all of L19), servers can run huge ones. Updates: hard to push to a fleet, easy centrally.", [appear("cost", "cost:on the device", "cost:on rented servers", "model size", "model size:on the device", "model size:on rented servers", "updates", "updates:on the device", "updates:on rented servers")]),
      ], { source: `${W20} Part 4 table` }),
    S("c11-name", "name", "Name it: edge, cloud, hybrid",
      st(code("e", "edge: latency, privacy, offline", 500, 110), code("c", "cloud: scale, huge models, easy updates", 500, 220), code("h", "hybrid: edge first, cloud for hard cases", 500, 330, H),
        label("med", "medical and personal photos: privacy decides", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Running on the device is **edge** (on-device) inference; running on rented servers is **cloud** inference. A **hybrid** lets a small edge model handle common cases and escalate hard ones.", [appear("h")]),
        R("For medical scans and personal photos, ==privacy alone often decides== for the edge, even when latency is fine. The price: the model must be compressed to fit.", [appear("med")], YR("privacy, offline, low latency = edge; bada model, scale = cloud.")),
      ], { source: `${W20} Part 4; Reflect Part 4` }),
    S("c11-build2", "build", "Latency decides it too",
      st(code("b", "budget: 50 ms", 500, 80), code("c", "cloud: 80 ms network + 15 ms = 95 ms ✗", 500, 190, { tone: "trap" }), code("e", "edge: 0 + 40 ms = 40 ms ✓", 500, 300, { tone: "reason", hidden: true }),
        label("n", "the edge model had to be quantized and distilled", 500, 400, H)),
      [
        R("Budget 50 ms. The cloud model computes fast, 15 ms, but the network round trip adds 80 ms: ==95 ms, which fails==.", []),
        R("The edge model is slower to compute, 40 ms, but has no network trip: 40 ms, which fits. It only got there because it was quantized and distilled. Practice P4: cloud 90 + 10 = 100 fails a 60 ms budget, edge 45 fits.", [appear("e", "n")]),
      ], { source: `${W20} Part 4 worked example; practice P4(b)` }),
    S("c11-build3", "build", "Generating word by word without repeating work",
      st(code("n1", "token 1: attend to 1", 280, 90), code("n2", "token 2: attend to 1, 2", 280, 170), code("n3", "token n: attend to all n", 280, 250),
        code("no", "no cache, 1,024 tokens: 524,800 steps", 500, 370, { hidden: true, tone: "trap" }), code("yes", "keep old keys and values: 1,024 steps", 500, 470, { hidden: true, tone: "reason" })),
      [
        R("An MLLM writes its answer one token at a time. Each new token attends to every earlier one. Recomputing everything each time costs 1 + 2 + … + 1,024 = 524,800 steps for 1,024 tokens.", [appear("no")]),
        R("Instead, store the keys and values already computed. Each new token then needs only its own small step: 1,024 in total, ==512.5× less work==.", [appear("yes")]),
      ], { source: `${W20} Part 4; CV_Coding_Guide §17 Q3 (checked)` }),
    S("c11-name2", "name", "Name it: KV cache and the other tricks",
      st(code("kv", "KV cache: reuse past keys and values", 500, 80), code("fa", "flash attention: memory-light kernel", 500, 170, H), code("tr", "token reduction: fewer image tokens", 500, 260, H),
        code("sd", "speculative decoding: small drafts, big checks", 500, 350, H), code("ot", "SAM: encode once · diffusion: few steps", 500, 440, H)),
      [
        R("Storing past keys and values is the **KV cache** (key-value cache). **Flash attention** is an attention kernel that moves far less memory: the roofline lesson applied.", [appear("fa")]),
        R("**Token reduction** feeds fewer image tokens to the LLM. **Speculative decoding** lets a small draft model propose tokens that the big model checks. SAM's encode-once design, MobileSAM and few-step diffusion complete the list. ==Frontier models ship only with these tricks==.", [appear("tr", "sd", "ot")]),
      ], { source: `${W20} Part 4 (foundation models)` }),
    S("c11-check", "check", "Check: offline and private",
      st(code("q", "wearable monitor: offline, private, 60 ms", 500, 200), code("n", "cloud 90 + 10 · edge 45", 500, 300)),
      [R("A real worksheet MCQ, practice P4 in full.")],
      { check: {
        prompt: "A wearable medical monitor must work with no internet connection and must never send patient data off the device. Cloud inference would add a 90 ms network round-trip plus 10 ms of inference time, while an equivalent edge model runs in 45 ms. The system's latency budget is 60 ms. Which deployment fits, and why?",
        options: ["Cloud, because 90 plus 10 is only 100 ms, which is close enough to the 60 ms budget once network conditions are optimized", "Cloud, because a larger cloud model will always be more accurate than any model small enough to run on the wearable", "Edge, because at 45 ms it fits the 60 ms budget, and it also satisfies the offline and privacy requirements that cloud inference cannot meet regardless of its latency", "Either option works equally well, since the offline and privacy requirements only affect cost, not which deployment is technically valid"],
        answer: 2,
        why: "The edge model's 45 ms is inside 60 ms, while the cloud needs 90 + 10 = 100 ms. Edge is also the only option that works offline and keeps patient data on the device. The model must be compressed to fit the wearable.",
        wrong: { 0: "100 ms is far over 60 ms, and the cloud also fails the offline and privacy needs.", 1: "Accuracy does not rescue a design that breaks latency, offline and privacy requirements.", 3: "Offline and privacy are hard requirements that rule the cloud out." },
      }, source: "L20 worksheet MCQ 5" }),
    S("c11-exam", "exam", "Exam line: where to run it",
      st(code("e1", "edge: latency · privacy · offline", 500, 160), code("e2", "KV cache · flash attn · fewer tokens · drafts", 500, 280, H)),
      [
        R("Self-check S5 asks for two drivers each; S6 for two foundation-model optimizations.", [appear("e2")]),
        R("[[Edge for low latency, privacy and offline use (with a compressed model); cloud for very large models, elastic scale and easy updates; hybrid to combine. KV cache speeds MLLM generation; few-step distillation speeds diffusion]]."),
      ], { source: `${W20} Self-check S5, S6` }),
  ]);

// ===================================================================
// c12 · Monitoring and the lifecycle
// ===================================================================
C("c12", "Monitoring: a deployed model is alive",
  "Data drift (inputs change) vs concept drift (input→label changes); monitor system + model metrics and input drift (no labels needed); canary / A/B, versioning, rollback; retrain loop; confidence threshold → human, fallback.",
  [
    S("c12-why", "why", "Six months later, accuracy has quietly fallen",
      st(code("a", "launch: 95% accurate", 300, 140), code("b", "6 months: 81%", 720, 140, { hidden: true, tone: "trap" }), label("n", "no alarm; customers complained first", 500, 260, H),
        label("w", "new camera · new season · new packaging", 500, 360, { tone: "look", hidden: true })),
      [
        R("A model ships with great accuracy. Six months later customers complain: accuracy has fallen, and ==nobody noticed==.", [appear("b", "n")]),
        R("The model did not change. The world did: a new camera, a new season, rebranded packaging. A deployed model is not finished; ++it is alive, and it rots if nobody watches it++. This is L11's distribution shift, now in production.", [appear("w")]),
      ], { source: `${W20} Part 5 (hook)` }),
    S("c12-name", "name", "Name it: data drift, concept drift, MLOps",
      st(code("dd", "data drift: the inputs change", 500, 120), code("cd", "concept drift: input → label rule changes", 500, 230), code("ml", "MLOps: deploy, monitor, maintain", 500, 340, H)),
      [
        R("When production inputs move away from the training images, that is **data drift** (also called covariate drift). When the link between input and correct label changes, that is **concept drift**. Either way, accuracy silently drops.", []),
        R("Keeping models healthy after launch is **MLOps** (machine-learning operations): ==deploying, monitoring and maintaining== them.", [appear("ml")], YR("data badla to data drift; rule badla to concept drift.")),
      ], { source: `${W20} Part 5; key terms` }),
    S("c12-build1", "build", "Watching without labels",
      st(box("sys", "system: latency, throughput, errors, cost", 500, 90, { w: 520 }), box("mod", "model: predictions, confidence, accuracy", 500, 200, { w: 520, hidden: true }),
        box("in", "inputs: live statistics vs training", 500, 310, { w: 480, hidden: true }), label("psi", "notebook: PSI > 0.25 = significant drift", 500, 410, H)),
      [
        R("Layer one watches the service: latency, throughput, memory, errors and cost.", []),
        R("Layer two watches the predictions: their mix, their confidence, and accuracy when labels arrive. But ==labels arrive late or never== in production.", [appear("mod")]),
        R("So we also compare live input statistics with the training data, which needs no labels, plus confidence drops and human-flagged errors. The notebook scores this with PSI, the population stability index.", [appear("in", "psi")]),
      ], { source: `${W20} Part 5 (monitoring); Reflect Part 5; CV_Coding_Guide §17 (PSI)` }),
    S("c12-build2", "build", "Rolling out a new version safely",
      st(box("old", "current model: 95% of traffic", 250, 130, { w: 400 }), box("new", "new model: 5%", 760, 130, { w: 220, hidden: true }),
        label("cmp", "compare real outcomes", 760, 220, H), label("back", "old version kept ready", 250, 220, { tone: "reason", hidden: true }),
        label("ver", "log which version answered each request", 500, 330, H)),
      [
        R("A retrained model should not replace the old one overnight. First send it a small slice of real traffic, or a mirrored copy it answers silently, and ==compare real outcomes==.", [appear("new", "cmp")]),
        R("Keep the old version ready to switch back if anything gets worse, and record which version served each prediction, for audits and debugging.", [appear("back", "ver")]),
      ], { source: `${W20} Part 5 (safe deployment)` }),
    S("c12-name2", "name", "Name it: A/B testing, canary, rollback",
      st(code("ab", "A/B test: split traffic, compare outcomes", 500, 100), code("ca", "canary (small slice) · shadow (copy)", 500, 200), code("rb", "rollback + versioning", 500, 300),
        code("loop", "drift → retrain → validate → canary → promote", 500, 420, H)),
      [
        R("Splitting traffic between old and new and comparing is **A/B testing**. A small live slice is a **canary** deployment; a silent mirrored copy is a shadow deployment. Switching back is a **rollback**; recording versions is versioning.", [appear("loop")]),
        R("Together they form the lifecycle loop: collect data, detect drift, retrain on fresh real data, validate on real data, canary, promote, monitor, repeat."),
      ], { source: `${W20} Part 5 (lifecycle loop)` }),
    S("c12-build3", "build", "When the model is unsure",
      st(code("c1", "confidence 0.97 → act automatically", 500, 110), code("c2", "confidence 0.52 → send to a person", 500, 220, { hidden: true, tone: "look" }),
        code("fb", "model fails → simple safe default", 500, 330, H), label("rule", "no unguarded safety-critical call", 500, 430, { tone: "trap", hidden: true })),
      [
        R("A restock robot gets \"97% sure this shelf is empty\": act. Another case says 52%. Acting on a coin-flip could order the wrong stock.", [appear("c2")]),
        R("So production systems set a confidence cut-off: below it, a human or a specialist model decides. If the main model fails entirely, a simpler model or a safe default answers. ==One uncertain model never makes an unguarded safety-critical call==.", [appear("fb", "rule")]),
      ], { source: `${W20} Part 5 (reliability); practice P5(d)` }),
    S("c12-name3", "name", "Name it: confidence threshold and fallback",
      st(code("ct", "confidence threshold → human / specialist", 500, 150), code("fb", "fallback → safe default", 500, 260), label("nb", "notebook: confidence ≥ 0.85 automatic", 500, 360, H)),
      [
        R("The cut-off that routes uncertain cases to a person or specialist is a **confidence threshold**; the safe backup is a **fallback**. In the notebook, predictions with confidence at least 0.85 go through automatically.", [appear("nb")]),
        R("This is the specialist-in-the-loop idea from L16–L17, now as a production rule: ==the model assists, it does not decide== alone on risky cases.", []),
      ], { source: `${W20} Part 5; CV_Coding_Guide §17` }),
    S("c12-check", "check", "Check: the rebrand nobody noticed",
      st(code("q", "500 stores · new packaging · accuracy drops · no alert", 500, 220)),
      [R("A real worksheet MCQ, the worksheet's practice P5 about the store rebrand.")],
      { check: {
        prompt: "A shelf-audit model is deployed to 500 stores. A chain rebrands its packaging, and accuracy quietly drops, but no monitoring alert fires because fresh labels are scarce. What should have been monitored to catch this without labels, and what kind of problem is this?",
        options: ["This is a model bug, not drift, so the fix is to retrain the exact same model architecture from scratch on the original training data", "This is input drift, since the product packaging changed and shifted the input distribution away from what the model saw during training; monitoring the distribution of model confidence scores or predicted classes over time can flag this shift without needing fresh ground-truth labels", "This cannot be caught without labels under any circumstances, so the only fix is to wait until enough new labelled data accumulates naturally", "This is a hardware failure at the edge devices, since accuracy drops in production are always caused by device degradation rather than changes in the input data"],
        answer: 1,
        why: "New packaging moved the inputs away from the training images: data (input) drift. Without labels, watch proxies such as input statistics, confidence scores and the predicted-class mix. Then retrain on fresh images, validate, canary, and keep rollback ready.",
        wrong: { 0: "Nothing in the model broke, and retraining on the old data would not include the new packaging.", 2: "Input statistics and confidence can be monitored without any labels.", 3: "The devices are fine; the store packaging changed." },
      }, source: "L20 worksheet MCQ 6" }),
    S("c12-exam", "exam", "Exam line: keep it alive",
      st(code("e1", "drift → monitor inputs + confidence", 500, 160), code("e2", "canary / A/B · rollback · human gate", 500, 280, H)),
      [
        R("Self-check S7 and S8 ask for drift with label-free monitoring, and a safe rollout with the uncertainty guard.", [appear("e2")]),
        R("[[Name the drift type, the proxies you monitor without labels, the loop (retrain, validate on real data, canary or A/B, promote with rollback ready), and the confidence threshold to a human with a fallback]]."),
      ], { source: `${W20} Self-check S7, S8` }),
  ]);

// ===================================================================
// c13 · Design an end-to-end deployment, recap, exam card
// ===================================================================
C("c13", "Design an end-to-end deployment, and the exam card",
  "Model (compressed) → where (edge/cloud) → runtime (ONNX → engine) → serving (batch 1 or dynamic batching, budget) → cost → monitoring loop → human guard → re-validate.",
  [
    S("c13-why", "why", "Putting every piece together",
      st(chip("m", "model", 110, 140), chip("w", "where", 290, 140), chip("r", "runtime", 470, 140), chip("s", "serving", 660, 140), chip("l", "loop", 850, 140),
        label("q", "a design answer walks through all five", 500, 260, { tone: "look", hidden: true })),
      [
        R("Design questions give a product and ask you to ship it. A complete answer walks through ==five decisions in order==: which model, where it runs, which runtime, how it is served, and how it is kept alive.", [trace("m", "w", "r", "s", "l"), appear("q")]),
        R("Let us do the worksheet's two scenarios, then its capstone: a hospital X-ray assistant."),
      ], { source: `${W20} Part 6` }),
    S("c13-build1", "build", "Scenario A: defect detection at 500 factories",
      st(code("a1", "model: distilled int8 detector", 500, 60), code("a2", "where: edge boxes (real-time, offline)", 500, 140, H), code("a3", "runtime: ONNX → TensorRT / TFLite", 500, 220, H),
        code("a4", "serving: batch 1, pre + model + post < 30 ms", 500, 300, H), code("a5", "cost: one-time devices beat per-image fees", 500, 380, H),
        code("a6", "loop: drift per site, humans for unsure, canary", 500, 460, H), code("a7", "re-validate recall after every update", 500, 540, { hidden: true, tone: "reason" })),
      [
        R("The model: a distilled, int8 detector. Where: edge boxes, because the line is real-time and offline.", [appear("a2")]),
        R("Runtime: export to ONNX, compile for the box's accelerator, fuse operations. Serving: batch 1, the whole pipeline under 30 ms. Cost: a one-time device beats paying per image at this scale.", [appear("a3", "a4", "a5")]),
        R("Lifecycle: watch input drift per site, send unsure parts to a person, retrain on real defects quarterly, canary to a few sites, keep rollback ready, and ==re-validate recall== each time.", [appear("a6", "a7")]),
      ], { source: `${W20} Part 6 Scenario A` }),
    S("c13-build2", "build", "Scenario B: a cloud document assistant",
      st(code("b1", "model: quantized MLLM, fewer image tokens", 500, 80), code("b2", "where: cloud (big model, elastic scale)", 500, 170, H),
        code("b3", "tricks: KV cache, flash attention, batching", 500, 260, H), code("b4", "cost: price ÷ throughput", 500, 350, H),
        code("b5", "watch: latency, cost, hallucinated fields", 500, 440, H), code("b6", "exact values checked by an OCR specialist", 500, 530, H)),
      [
        R("A document assistant reads forms with a quantized MLLM that uses fewer image tokens. It runs in the cloud: the model is large and traffic varies, unless privacy forces on-premise servers.", [appear("b2")]),
        R("Inference tricks: KV cache, flash attention, dynamic batching and autoscaling. Cost per request = price ÷ throughput, pushed down by batching and quantization.", [appear("b3", "b4")]),
        R("Monitoring tracks latency, cost and invented values on key fields. Exact numbers are checked by a specialist OCR (optical character recognition) model. New versions go through A/B with rollback.", [appear("b5", "b6")]),
      ], { source: `${W20} Part 6 Scenario B` }),
    S("c13-build3", "build", "The decide table for shipping, part 1",
      tb("l20a", { hidden: ["latency, privacy, offline", "latency, privacy, offline:reach for", "huge model, scale", "huge model, scale:reach for"] }),
      [
        R("L20's decide table collects the block. Memory-bound at batch 1: quantize, fuse, flash attention. Faster with the same maths: export to a runtime. Many requests and a cost worry: dynamic batching plus autoscaling. A real-time stream: batch 1, and budget the whole pipeline."),
        R("Latency, privacy or offline needs: run at the edge with a compressed model. A huge model or big traffic swings: cloud, or a hybrid of both.", [appear("latency, privacy, offline", "latency, privacy, offline:reach for", "huge model, scale", "huge model, scale:reach for")]),
      ], { source: `${W20} DECIDE table` }),
    S("c13-build4", "build", "The decide table for shipping, part 2",
      tb("l20b", { hidden: ["new model version", "new model version:reach for", "uncertain, safety-critical", "uncertain, safety-critical:reach for"] }),
      [
        R("Slow MLLM generation: KV cache, speculative decoding, fewer image tokens. A 50-step diffusion model too slow: few-step distillation. Accuracy silently dropping: detect the drift and retrain on fresh real data."),
        R("A new model version: canary or A/B test, with rollback ready. An uncertain, safety-critical call: a confidence threshold that hands it to a human, plus a fallback. ==Every row ends in re-validation==.", [appear("new model version", "new model version:reach for", "uncertain, safety-critical", "uncertain, safety-critical:reach for")]),
      ], { source: `${W20} DECIDE table` }),
    S("c13-name", "name", "Name it: a deployment design",
      st(code("d", "model → where → runtime → serving → loop", 500, 150), code("g", "+ human gate + re-validation", 500, 270),
        label("ex", "factory: edge, batch 1 · documents: cloud, batching", 500, 380, H)),
      [
        R("An answer that fixes all five decisions, plus the uncertainty guard and the re-validation step, is a **deployment design**. The same skeleton fits any product.", [appear("ex")]),
        R("Only the choices change with the task: the factory went to the edge with batch 1; the document assistant went to the cloud with dynamic batching. ==The order of decisions never changes==.", [], YR("design = model, kahan, runtime, serving, loop, aur aakhir mein re-validate.")),
      ], { source: `${W20} Part 6` }),
    S("c13-check", "check", "Check: the hospital capstone",
      st(code("q", "fast · private · never miss critical · scanners change", 500, 220)),
      [R("A real worksheet MCQ, the L20 capstone (practice P6).")],
      { check: {
        prompt: "A hospital wants a chest X-ray triage assistant that must be fast at the point of care, keep patient data private, never miss a critical finding it is meant to flag, and stay accurate as scanners are replaced over the years. Which deployment design best satisfies all four requirements?",
        options: ["Deploy a distilled, quantized, edge model for low latency and on-device privacy, but do not trade away recall on the critical-finding class when compressing it; monitor for input drift as scanners change and retrain and re-validate on real data before rollout, and route low-confidence predictions to a human specialist rather than letting the model decide alone", "Deploy a large cloud MLLM with no compression, since only the most capable model can be trusted to never miss a critical finding, and cloud scale handles any future scanner changes automatically", "Deploy a heavily quantized edge model optimized purely for the smallest possible size, accepting whatever accuracy results, since edge deployment inherently guarantees patient privacy regardless of any other design choice", "Deploy a cloud model behind a confidence threshold, and skip monitoring entirely, since a well-trained model does not need retraining once it reaches acceptable accuracy at launch"],
        answer: 0,
        why: "Edge gives point-of-care speed and keeps data private; compress with distillation and quantization but protect recall on critical findings (QAT or higher precision for sensitive layers); monitor drift as scanners change, retrain and re-validate before a canary rollout; and route uncertain scans to a radiologist.",
        wrong: { 1: "Sending scans to a cloud MLLM breaks privacy, and nothing watches for drift or guards uncertain calls.", 2: "Accepting any accuracy could cost recall on critical findings, the one thing that must not drop.", 3: "Skipping monitoring ignores drift as scanners are replaced." },
      }, source: "L20 worksheet MCQ 10" }),
    S("c13-exam0", "exam", "Exam line: design questions",
      st(code("e1", "model · where · runtime · serving · loop", 500, 160), code("e2", "never trade away the critical metric", 500, 280, H)),
      [
        R("Capstones like the hospital assistant reward a complete walk through the five decisions, each justified by the product's needs.", [appear("e2")]),
        R("[[Name the hard constraint first (here recall on critical findings and privacy), then choose edge or cloud, compression, runtime, serving, the drift loop and the human gate, and end with re-validation on real data]]."),
      ], { source: `${W20} practice P6` }),
  ]);

// ===================================================================
// c14 · Recap and exam card
// ===================================================================
C("c14", "Recap and exam card",
  "Seven formulas, two decide tables, and the honesty rule: re-validate on real data.",
  [
    S("c14-recap1", "recap", "Recap: the numbers",
      st(code("r1", "throughput = batch ÷ time · latency = batch time", 500, 60), code("r2", "size = params × 4 / 2 / 1 / 0.5 bytes", 500, 140), code("r3", "separable = k²·Cin + Cin·Cout", 500, 220),
        code("r4", "intensity = FLOP ÷ byte vs ridge = peak ÷ BW", 500, 300), code("r5", "budget = pre + model + post", 500, 380), code("r6", "cost = price ÷ (throughput × 3600)", 500, 460), code("r7", "edge 40 vs cloud 80 + 15", 500, 540)),
      [
        R("Seven formulas cover every numerical in L19 and L20. Batch maths gives throughput and per-image latency. Bytes per parameter give size, and int8 is always 4× smaller than fp32."),
        R("Depthwise-separable counts approach 9× savings. The roofline compares work per byte with the ridge. Latency budgets add every stage; cost divides price by throughput; edge versus cloud adds the network trip.", [mark("r3", "r4")]),
      ], { source: `${W19}; ${W20}` }),
    S("c14-recap2", "recap", "Recap: the ideas",
      st(code("i1", "shippable = accurate + latency + size + cost", 500, 70), code("i2", "PTQ → QAT · structured pruning · distil", 500, 160), code("i3", "runtime fuses ops; same maths", 500, 250),
        code("i4", "edge: privacy, offline · cloud: scale", 500, 340), code("i5", "drift → monitor → retrain → canary", 500, 430), code("i6", "re-validate on real data, always", 500, 520, { tone: "reason" })),
      [
        R("L19 made the model shippable: name the hard constraint, then quantize, prune, distil or start born small. L20 shipped it: know the hardware limit, compile with a runtime, serve within budget, choose edge or cloud, and keep it alive with monitoring and a human gate."),
        R("Final rule: never trust a model not re-validated on real, current data. On the finish screen, the Syllabus & Exam Guide PDF has both worksheets with every practice item worked.", [], YR("pehle chhota aur tez banao, phir ship karo, phir nazar rakho.")),
      ], { source: `${W19} carry forward; ${W20} course close` }),
    S("c14-exam", "exam", "Exam card: what the paper asks",
      st(box("n", "numericals", 200, 110, { w: 200 }), box("d", "diagnose and fix", 500, 110, { w: 240 }), box("w", "design a deployment", 810, 110, { w: 270 }),
        label("nl", "batch · size · separable · roofline · budget · cost", 500, 220), label("dl", "camera stutters · no speed-up · PTQ drop · silent drift", 500, 290),
        label("wl", "model → where → runtime → serving → loop → re-validate", 500, 360)),
      [
        R("Expect three kinds of question. Numericals with the worksheet's numbers changed. Diagnose-and-fix scenarios taken from the decide tables. And design answers like the hospital and factory cases.", [mark("n", "d", "w")]),
        R("[[For numericals show the formula, then each value; for a diagnosis name the cause, then the tool; for a design walk model, where, runtime, serving, loop, and end with re-validation on real data]]. Self-checks S1–S8 of both sheets are ready-made long answers."),
      ], { source: `${W19}; ${W20}` }),
  ]);

// ---------- glossary ----------
const glossary = {
  "latency": "Time for one answer, start to finish; what a real-time stream cares about.",
  "shippable": "Accurate AND inside budgets on latency, memory/size and cost/power.",
  "trade-off": "You usually cannot maximize accuracy, latency and size together: fix the product's hard constraint, optimize the rest.",
  "throughput": "Answers per second in aggregate; what a batch server cares about.",
  "batching": "Processing many inputs together: raises throughput, raises per-item latency.",
  "profiling": "Measuring every stage of the real pipeline (pre + inference + post) on named hardware instead of guessing.",
  "quantization": "Storing weights (and activations) with fewer bits, e.g. fp32 → int8 (4× smaller).",
  "PTQ": "Post-training quantization: convert a trained model, using a calibration set to pick scale factors; no retraining.",
  "QAT": "Quantization-aware training: simulate quantization during training; best accuracy at low bit-widths, more work.",
  "calibration": "A small sample set run through the model to measure value ranges for quantization.",
  "scale factor": "The mapping from a float range onto the integer levels.",
  "pruning": "Removing weights that barely contribute, then fine-tuning to recover accuracy.",
  "unstructured pruning": "Zeroing individual weights; tensors keep their shape, so it needs sparse kernels to speed up.",
  "structured pruning": "Removing whole channels or filters; a smaller dense model that any hardware runs faster.",
  "sparsity": "The fraction of weights set to zero.",
  "lottery ticket": "A dense network contains small subnetworks that can train to comparable accuracy.",
  "knowledge distillation": "Training a small student to match a big teacher's soft outputs, not just the labels.",
  "teacher": "The large accurate model in distillation.",
  "student": "The small model trained to imitate the teacher.",
  "soft targets": "The teacher's probabilities, which carry similarity between classes.",
  "temperature": "The divisor T applied to scores before softmax; T > 1 softens the probabilities.",
  "feature distillation": "Matching the teacher's intermediate features, not only its outputs.",
  "depthwise-separable convolution": "A depthwise k×k step plus a pointwise 1×1 step: k²·Cin + Cin·Cout parameters, about 8–9× fewer.",
  "depthwise": "One k×k filter per channel: mixes space only (groups = Cin).",
  "pointwise": "A 1×1 conv that mixes channels at each pixel.",
  "MobileNet": "The mobile CNN built on depthwise-separable convolutions, with a width multiplier.",
  "EfficientNet": "Compound scaling: grow depth, width and resolution together in balance.",
  "NAS": "Neural architecture search: search for the best design under a latency or size budget.",
  "re-validation": "Measuring accuracy again on real held-out data after every optimization or update.",
  "TPU": "Tensor processing unit: Google's matrix-maths accelerator.",
  "NPU": "Neural processing unit: low-power on-device accelerator (phone Neural Engine, Jetson, Coral).",
  "FPGA": "Field-programmable gate array: reconfigurable, specialized hardware.",
  "arithmetic intensity": "FLOPs performed per byte moved.",
  "ridge point": "Peak compute ÷ memory bandwidth; below it a layer is memory-bound.",
  "roofline": "The plot of achievable speed against arithmetic intensity, with the ridge point at the bend.",
  "memory-bound": "Limited by moving data, not arithmetic; fix by cutting bytes (quantize, fuse).",
  "compute-bound": "Limited by arithmetic; fix by cutting operations.",
  "inference runtime": "Compiles a trained model's graph for a device; faster without changing the maths.",
  "operator fusion": "Merging steps (conv + BN + ReLU) into one kernel to avoid memory round trips.",
  "ONNX": "Open Neural Network Exchange: an open format; export once, run in many runtimes.",
  "TensorRT": "NVIDIA's inference runtime, with aggressive fusion and int8.",
  "model server": "Triton, TorchServe, TF Serving: wraps the model behind an API and handles many requests.",
  "dynamic batching": "Grouping requests that arrive close together, with a max-wait so latency stays bounded.",
  "autoscaling": "Adding or removing model replicas as load changes.",
  "latency budget": "The total allowed time: pre-processing + inference + post-processing must fit.",
  "cost per inference": "Instance price ÷ throughput: $3/h at 200 img/s ≈ $4.17 per million.",
  "edge": "Running on the device: low latency, private, offline, but the model must be small.",
  "cloud": "Running on rented servers: huge models, elastic scale, easy updates; network latency and privacy exposure.",
  "hybrid": "A small edge model handles common cases and escalates hard cases to the cloud.",
  "KV cache": "Key-value cache: store past keys and values so each new token is cheap.",
  "flash attention": "A memory-efficient attention kernel (the roofline lesson applied).",
  "token reduction": "Feeding fewer visual tokens to the language model to cut cost.",
  "speculative decoding": "A small draft model proposes tokens that the big model verifies.",
  "data drift": "Covariate drift: production inputs move away from the training distribution.",
  "concept drift": "The input-to-label relationship changes.",
  "MLOps": "Machine-learning operations: deploying, monitoring and maintaining models in production.",
  "A/B testing": "Splitting traffic between models and comparing real outcomes.",
  "canary": "Giving a new model a small slice of live traffic before full rollout (shadow = a mirrored copy).",
  "rollback": "Switching back to the kept old version when the new one regresses.",
  "confidence threshold": "A cut-off that routes low-confidence predictions to a human or specialist.",
  "fallback": "A simpler model or safe default used when the main model fails or is uncertain.",
  "deployment design": "A full plan: model, where it runs, runtime, serving, monitoring loop, human gate, re-validation.",
  "ms": "Milliseconds.",
  "MB": "Megabytes (the worksheet uses 10⁶ bytes).",
  "GPU": "Graphics processing unit: massively parallel hardware.",
  "CPU": "Central processing unit: general-purpose processor.",
  "fps": "Frames per second; the per-frame budget is 1000 ÷ fps ms.",
  "FLOPs": "Floating-point operations: a rough cost proxy, not latency.",
  "NMS": "Non-maximum suppression: removes duplicate boxes after detection (L8).",
  "fp32": "32-bit floating point: 4 bytes per number.",
  "int8": "8-bit integer: 1 byte per number.",
  "int4": "4-bit integer: half a byte per number.",
  "LLM": "Large language model.",
  "MLLM": "Multimodal large language model.",
  "SAM": "Segment Anything Model (L17).",
  "API": "Application programming interface: how programs send requests to the model server.",
  "OCR": "Optical character recognition.",
  "SRAM": "Static random-access memory: small, fast, on-chip.",
  "DRAM": "Dynamic random-access memory: large, slower main memory.",
  "HBM": "High-bandwidth memory beside the accelerator.",
  "ReLU": "Rectified linear unit: max(0, x).",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L19–L20 · Making models shippable and shipping them", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
