# 16 · L19–L20 · Making models shippable and shipping them

> Sources: worksheet L19 "Making Models Shippable" (the sheet calls itself Worksheet 18) and L20 "Shipping It" (Worksheet 19): every concept, worked example, DECIDE table, practice item and Reflect / Self-check answer; L19 and L20 worksheet MCQs (`cv_lecture_19_mcqs.csv`, `cv_lecture_20_mcqs.csv`); deployment notebooks in `CV_Coding_Guide.md` §16–17. All numbers recomputed on 2026-12-14.
> Exam weight evidence: no portal question yet (Contest 2 stopped at diffusion), but the instructor said "completely prepare all the worksheets, L1 to L20", and both worksheets are full of numericals that suit MCQs: size from bit-width, latency vs throughput, depthwise-separable counts, roofline verdict, latency budget, cost per inference, edge vs cloud latency. Program 8 of the coding Colab (model size in MB) links here too.

## Big picture

For seventeen lectures we cared about one axis: **accuracy**. A product also needs **latency** (time for one answer), **memory and size** (does it fit the device) and **cost and power**. L19 is the toolbox that makes a model **shippable**: measure honestly, then shrink it (quantization, pruning, distillation, efficient architectures). L20 **ships** it: the hardware and its real bottleneck (memory vs compute), inference runtimes that fuse operations, serving with batching and a dollar cost, edge vs cloud, foundation-model inference tricks, and the monitoring loop that keeps a deployed model alive. The rule that closes the course: **after any optimization or update, re-validate accuracy on real, current data**.

> **Analogy:** a great chef (the accurate model) is useless to a food truck if the dish takes 40 minutes and needs a restaurant kitchen. Shipping means the same taste (accuracy) inside the truck's limits (latency, space, cost), and then checking every week that customers still like it (monitoring).

> **Yaad rakho:** accurate kaafi nahi, budget mein fit hona chahiye: latency, size, cost. Aur har optimization ke baad real data pe dobara check.

## Concepts

### Accuracy, latency and size trade-offs

- **Hook [L19 P1]:** a detector must run on a small box beside a conveyor in under 30 ms (milliseconds) with under 50 MB (megabytes) of memory and no internet. The model is 100 MB and takes 80 ms: a great model, a useless product.
- **Four axes:** accuracy, **latency**, **memory/size**, **cost and power**. A model ships only inside a budget on all of them. "Accuracy is necessary but not sufficient."
- **Why it bites now:** the most capable models are the most expensive: the MLLM (multimodal large language model) spends hundreds of visual tokens per image, SAM (Segment Anything Model) runs a heavy ViT (Vision Transformer) encoder, diffusion loops a U-Net dozens of times. Deployment = **buying back the cost without giving away the capability**.
- **Trade-off triangle:** you usually cannot maximize accuracy, latency and size at once. **Fix the constraints the product imposes and optimize the rest.** Hard constraint examples (Reflect, S1): drone obstacle detector → latency; phone photo-editing app → size; hospital tumour classifier reviewed offline → accuracy (pay in size or latency).

### Latency vs throughput and batching

- **Latency** = time for one answer, start to finish (real-time streams care). **Throughput** = answers per second in aggregate (batch servers care). Different numbers; optimizing one can hurt the other.
- **Batching** processes many inputs together. A GPU (graphics processing unit) is massively parallel, so a batch costs almost the same time as one input: throughput rises a lot, per-item latency rises too (wait for the batch to fill and finish).
- **Worked example [L19 P2]:** single image 10 ms → latency 10 ms, throughput 1/0.010 = 100 img/s. Batch of 16 in 40 ms → throughput 16/0.040 = 400 img/s (4× higher), per-image latency 40 ms (4× worse). A 30 fps (frames per second) camera needs < 33 ms → the batch fails even though its throughput looks great.
- **Report honestly:** memory and size (fits RAM / VRAM?), parameters and FLOPs (floating-point operations; rough proxies, not latency, because memory movement often dominates), power (battery, heat), and always **which hardware and which batch size**.
- **Profile the whole pipeline:** pre-processing + inference + post-processing (for example NMS, non-maximum suppression) must fit the budget; the bottleneck is often not the model.
- A server batches; a real-time camera runs at **batch 1**.

### Quantization

- **What:** store weights (and often activations) with fewer bits. Classic move fp32 → int8.
- **Precisions:** fp32 4 bytes (baseline) · fp16 / bf16 2 bytes (2× smaller, tiny accuracy cost, common on GPUs) · int8 1 byte (4× smaller, big speed-ups on supported hardware, small real accuracy cost) · int4 0.5 byte (aggressive, common for huge LLMs). Fewer bits = smaller and faster, more accuracy risk.
- **Size = parameters × bytes per parameter.** 25 M parameters: fp32 100 MB, fp16 50 MB, int8 25 MB, int4 12.5 MB; fp32→int8 compression 4×. (The worksheet uses 1 MB = 10⁶ bytes. The coding Colab's `model_size_mb` divides by 1024², giving 95.4 MB for the same model: state which you use.)
- **Why int8 is also faster (Reflect):** 4× less data to move between memory and compute (often the real bottleneck), and many chips have fast integer units.
- **PTQ (post-training quantization):** convert a trained fp32 model, using a small **calibration** set to choose the **scale factors** (the mapping from the float range to the integer range). Fast, no retraining, small accuracy drop.
- **QAT (quantization-aware training):** simulate quantization during training so the model learns to be robust. More work, best accuracy at low bit-widths. **Rule: PTQ first; QAT when the drop is too big** (a sensitive model at int8, or int4).
- **Weights only** (easy, helps size) vs **weights and activations** (helps speed more, needs activation calibration). **Static** quantization fixes activation scales ahead of time from calibration data; **dynamic** computes them per input (simpler, common for transformers and LLMs; the L19 notebook's `quantize_dynamic` touches only `nn.Linear` layers).

### Pruning and knowledge distillation

- **Pruning:** remove weights that barely contribute (near zero).
  - **Unstructured** zeros individual weights (high **sparsity**) but tensors stay dense-shaped, so it needs sparse kernels or special hardware to speed up. 80% sparsity can give **no GPU speed-up** (P3a).
  - **Structured** removes whole channels or filters → a smaller **dense** model that any hardware runs faster. The practical choice.
  - **Recipe:** train → prune low-magnitude weights → **fine-tune to recover** → optionally repeat.
  - **Lottery ticket hypothesis:** a dense network contains small subnetworks that can train to comparable accuracy, which is why pruning works at all.
- **Knowledge distillation:** train a big accurate **teacher**, then a small **student** to match the teacher's **outputs**, not just hard labels.
  - **Soft targets** (softened with a **temperature** T): "70% husky, 20% wolf, 10% malamute" carries similarity structure a one-hot label cannot. Example: softmax([2, 1, 0]) = [0.665, 0.245, 0.090] at T = 1 and [0.419, 0.326, 0.254] at T = 4.
  - **Feature distillation** matches intermediate features too.
  - In code (notebook): `F.kl_div(F.log_softmax(s/T), F.softmax(t/T), reduction="batchmean") * T*T` mixed with cross-entropy on the labels. The first argument must be **log**-probabilities.
- **Worked example [L19 P4]:** teacher 100 M params 91%; student from scratch 10 M 83%; distilled student 10 M 89% → 10× smaller than the teacher, closing 6 of the 8 lost points. That is why you train the giant at all.
- **Callbacks:** **MobileSAM / EfficientSAM** distill SAM's heavy encoder; **few-step / consistency diffusion** distills the many-step sampler.

### Efficient architectures: depthwise-separable convolution

- A standard conv mixes space and channels at once. A **depthwise-separable** conv splits it: **depthwise** k×k, one filter per channel (space only), then **pointwise** 1×1 (channels only).
- **Counts (no bias):** standard = k²·C_in·C_out; separable = k²·C_in + C_in·C_out. Reduction = 1 / (1/C_out + 1/k²) → approaches k² = 9× for large C_out.
- **Worked example [L19 P5]:** k 3, C_in 64, C_out 128: 9·64·128 = 73,728 vs 9·64 + 64·128 = 576 + 8,192 = 8,768 → ≈ 8.4×.
- **Practice:** (3, 32, 64): 18,432 vs 2,336 → 7.9×. (3, 16, 32): 4,608 vs 656 → 7.0× (below 9× because C_out is small).
- In PyTorch: `nn.Conv2d(cin, cin, k, padding=k//2, groups=cin, bias=False)` then `nn.Conv2d(cin, cout, 1, bias=False)`.
- **Family:** **MobileNet** (depthwise-separable, width multiplier), **EfficientNet** (compound scaling: grow depth, width and resolution together), SqueezeNet (squeeze then expand), ShuffleNet (group convs + channel shuffle), MobileViT (mobile-friendly attention), **NAS** (neural architecture search under a latency or size budget). Unifying idea: factor expensive operations into cheap pieces.

### Runtimes, serving and cost

- **Hardware [L20 P1]:** CPU (central processing unit; general, slow for big parallel math), GPU (massively parallel, datacentre workhorse), TPU (tensor processing unit; Google's matrix accelerator), NPU (neural processing unit) and edge accelerators (phone Neural Engine, Jetson, Coral, Hexagon: low power), FPGA (field-programmable gate array; reconfigurable). Same model: 5 ms on a datacentre GPU, 40 ms on a phone chip, 300 ms on a CPU.
- **Compute-bound vs memory-bound:** limited by arithmetic vs by moving weights and activations. **Batch-1 and transformer workloads are usually memory-bound**, which is why int8 speeds them up although the operation count is unchanged.
- **Memory hierarchy:** registers → on-chip SRAM (static RAM) → HBM (high-bandwidth memory) → DRAM (dynamic RAM): fast and small to slow and large.
- **Arithmetic intensity** = FLOPs per byte moved. **Ridge point** = peak compute / bandwidth. Below the ridge → memory-bound (cut bytes: quantize, fuse, smaller activations); above → compute-bound (cut operations). Worked: 2 GFLOP, 0.5 GB → 4 FLOP/byte; 100 TFLOP/s ÷ 2 TB/s = 50 → 4 < 50 → memory-bound.
- **Inference runtime [L20 P2]:** compiles the trained graph for a device without changing the math: **operator fusion**, constant folding, kernel selection, precision lowering (fp16/int8), memory planning. PyTorch 40 ms → runtime 12 ms.
- **Runtime menu:** **ONNX** (Open Neural Network Exchange: export once, run anywhere) + ONNX Runtime; **TensorRT** (NVIDIA GPUs); **TFLite** (mobile/edge); **Core ML** (Apple); OpenVINO (Intel); XLA (TensorFlow/JAX compiler); TVM (multi-backend compiler); llama.cpp / GGUF (on-device LLMs). Pipeline: train (PyTorch) → export (ONNX) → optimize → runtime engine → deploy.
- **conv + BN + ReLU fusion:** at inference BatchNorm uses fixed statistics, so it is a fixed per-channel scale and shift: W' = W·γ/√(var + ε), b' = (b − μ)·γ/√(var + ε) + β. Three ops → one kernel, one memory pass (do it in `eval()` mode).
- **Serving [L20 P3]:** a **model server** (Triton, TorchServe, TF Serving) wraps the model behind an API (application programming interface). Levers: **dynamic batching** (group requests that arrive close together, with a **max-wait** so latency stays bounded), concurrency and multiple instances, **autoscaling** replicas with load.
- **Latency budget is a sum:** pre 5 + inference 20 + post 6 = 31 ms fits 33 ms; inference 25 → 36 ms fails.
- **Cost per inference = instance price / throughput.** $3.00/h at 200 img/s = 720,000 img/h → $0.0000042 per image ≈ **$4.17 per million**. Double throughput → half the cost. So every speed optimization is a cost saving.

### Edge vs cloud and monitoring

| | Edge / on-device | Cloud |
|---|---|---|
| latency | low, on-device | network round-trip |
| privacy | data stays on device | data leaves the device |
| offline | works offline | needs connectivity |
| cost | one-time device | per-inference, ongoing |
| model size | must be small (L19 tools) | very large is fine |
| updates | harder, push to fleet | easy, central |

- **Hybrid:** a small edge model handles the common case and escalates hard cases to the cloud.
- **Worked [L20 P4]:** cloud 80 ms round-trip + 15 ms = 95 ms; edge 40 ms; budget 50 ms → edge fits, cloud fails (the edge model had to be quantized and distilled).
- **Medical and personal photos:** on-device mostly because of **privacy** (data never leaves), even when latency is not the issue.
- **Foundation-model tricks:** **KV cache** (store past keys and values so each new token is cheap, not a quadratic re-computation: 1,024 tokens → 524,800 vs 1,024 attention steps, 512.5× less); **flash attention** (memory-efficient attention kernel; the roofline lesson); **token reduction** (fewer visual tokens); **speculative decoding** (a small draft model proposes tokens, the big model verifies); int8/int4. SAM's encode-once-decode-many is itself an optimization, plus MobileSAM; diffusion uses few-step/consistency distillation and latent space.
- **Monitoring and the lifecycle (MLOps, machine-learning operations) [L20 P5]:** a deployed model is alive and rots.
  - **Data / covariate drift:** inputs move away from the training distribution (new camera, season, packaging). **Concept drift:** the input-to-label relationship changes.
  - **System metrics** (latency, throughput, memory, error rate, cost) + **model metrics** (prediction distribution, confidence, accuracy when labels arrive) + **drift detection** (compare live input statistics to training; no labels needed; the notebook uses PSI, population stability index: < 0.1 stable, 0.1–0.25 investigate, > 0.25 drift).
  - Labels arrive late or never → monitor **proxies**: input drift, confidence drops, human-flagged errors.
  - **Safe updates:** **A/B testing** (split traffic, compare real outcomes), **canary** (small slice of live traffic) / **shadow** (a mirrored copy) deployment, **rollback** (keep the old version ready), **versioning** (which model served which prediction).
  - **Loop:** collect → detect drift → retrain on fresh real data → validate on real data → canary / A/B → promote → monitor, with rollback ready.
  - **Reliability:** **fallbacks** (simpler model or safe default) and **confidence thresholds** that route low-confidence cases to a human or specialist. Never let one uncertain model make an unguarded safety-critical call.

## Worked examples

### Latency vs throughput [L19 P1]

Single-image inference 8 ms; a batch of 32 finishes in 64 ms; a 60 fps camera needs < ≈17 ms (1000/60 = 16.7).
1. Batch 1: latency 8 ms; throughput 1/0.008 = **125 img/s**.
2. Batch 32: throughput 32/0.064 = **500 img/s**; per-image latency **64 ms**.
3. Verdict: batch 1 works (8 < 17); batch 32 fails (64 > 17) despite 500 img/s.
- Common slip: dividing 64 by 32 and calling 2 ms the latency. Every image waits for the whole batch.
- Worksheet MCQ variant: 12 ms single, 24 in 48 ms → 500 img/s, 48 ms.

### Size from bit-width [L19 P2, S3]

size = parameters × bytes. 8 M: fp32 32 MB, fp16 16 MB, int8 8 MB (int4 4 MB); 32/8 = **4×**. 20 M: 80 / 40 / 20 MB, 4×. 12 M: 48 MB fp32, 12 MB int8, 4×.

### Distillation numbers [L19 P4 worked example]

teacher 100 M, 91%; scratch student 10 M, 83%; distilled student 10 M, 89%. Gap lost by the scratch student = 91 − 83 = 8 points; distillation recovers 89 − 83 = 6 of them; the student is 100/10 = 10× smaller.

### Depthwise-separable by hand [L19 P4 practice, S7]

| k, C_in, C_out | standard k²·C_in·C_out | separable k²·C_in + C_in·C_out | reduction |
|---|---|---|---|
| 3, 64, 128 | 73,728 | 576 + 8,192 = 8,768 | 8.4× |
| 3, 32, 64 | 18,432 | 288 + 2,048 = 2,336 | 7.9× |
| 3, 16, 32 | 4,608 | 144 + 512 = 656 | 7.0× |

Check with 1/(1/C_out + 1/9): 1/(1/32 + 1/9) = 7.02.

### Does it fit? [L19 Part 6, P5]

Budget 50 MB, 30 ms; detector 25 M params fp32 = 100 MB (fails), 80 ms (fails). Distill to 8 M + int8 → 8 MB (fits), 22 ms measured (fits) → shippable **after re-validating recall on real defects**.
P5: budget 20 MB, 15 ms; 12 M params fp32 → 48 MB (no); int8 → 12 MB (yes); latency still 40 ms → distil / efficient architecture, prune channels, faster runtime or fp16 on the accelerator; then re-validate.

### Roofline [L20 P1, S2]

| case | intensity = FLOP ÷ bytes | ridge = peak ÷ bandwidth | verdict |
|---|---|---|---|
| worked | 2 G ÷ 0.5 G = 4 | 100 T ÷ 2 T = 50 | memory-bound |
| P1 | 1 ÷ 0.25 = 4 | 80 ÷ 1.6 = 50 | memory-bound |
| S2 | 3 ÷ 0.5 = 6 | 60 ÷ 1.5 = 40 | memory-bound |

Fix: cut bytes moved (quantize, fuse ops, smaller activations, flash attention).

### Latency budget [L20 P3, worksheet MCQ 4]

33 ms: 5 + 20 + 6 = 31 fits; with inference 25 → 36 fails. 50 ms: 8 + 30 + 15 = 53 already fails (63 with 40 ms inference). 40 ms: 6 + 27 + 9 = 42, fails by 2 ms.

### Cost per inference [L20 P3, S4, MCQ 8]

| price/h | throughput | images/hour | per million |
|---|---|---|---|
| $3.00 | 200 img/s | 720,000 | $4.17 |
| $1.20 | 100 img/s | 360,000 | $3.33 |
| $2.00 | 250 img/s | 900,000 | $2.22 |
| $1.50 | 150 img/s | 540,000 | $2.78 |

Formula: per image = price ÷ (throughput × 3600); per million = that × 10⁶.

### Edge vs cloud [L20 P4]

Budget 60 ms: cloud 90 + 10 = 100 ms fails; edge 45 ms fits, and it also meets offline and privacy needs.

## How it is asked

No portal question exists for L19–L20 yet, so expect the instructor's worksheet style (as in Contest 2 for L13–L18): scenario MCQs that quote the worksheet's DECIDE tables and numericals with the worksheet's own numbers changed. The 20 worksheet MCQs show the forms:

- **Numerical MCQ:** throughput and per-image latency at batch N; size in fp32/int8 and the compression; depthwise-separable counts and reduction; arithmetic intensity, ridge point and verdict; pipeline total vs budget; cost per million; edge vs cloud total.
- **Diagnose and fix:** "200 img/s but the camera stutters" (latency vs throughput); "80% sparsity, no speed-up" (unstructured → structured); "PTQ drops accuracy too much" (QAT); "accuracy dropped, no alert" (input drift, monitor confidence / input statistics); "each token recomputes attention" (KV cache); "export gave 40 → 12 ms" (graph optimization, not fewer layers).
- **Design:** hospital X-ray triage (edge, compress but keep recall, drift monitoring, canary, human in the loop); factory sites; cloud document assistant.
- Written answers: the Self-check S1–S8 of both sheets are ready-made long answers.

## Exam recipe

1. **Latency/throughput:** latency = batch time; throughput = batch size ÷ batch time; compare latency with 1000 ÷ fps.
2. **Size:** params × bytes (4 / 2 / 1 / 0.5); compression = ratio of bytes.
3. **Depthwise-separable:** standard k²·Cin·Cout; separable k²·Cin + Cin·Cout; divide.
4. **Roofline:** AI = FLOPs ÷ bytes; ridge = peak ÷ bandwidth; AI < ridge → memory-bound → cut bytes.
5. **Budget:** pre + inference + post vs budget; say fits / fails by how much.
6. **Cost:** price ÷ (throughput × 3600) per image; × 10⁶ per million.
7. **Pick the tool:** too big → int8, structured pruning; too slow → distil, efficient architecture, runtime; real-time → batch 1; server → batch; giant model → distil; int8 hurts → QAT or fp16; pruned, no speed-up → structured; then re-validate.
8. **Ship:** edge or cloud (latency, privacy, offline, size, cost, updates) → export ONNX → runtime → serve → monitor drift → canary/A/B → rollback → human for low confidence.

## Traps

- Calling batch throughput "latency": per-image latency of a batch is the whole batch time.
- Batching a real-time stream. Real-time = batch 1.
- Quoting parameters or FLOPs as if they were latency; latency needs named hardware and batch size.
- Timing only the model; the budget includes pre- and post-processing.
- int8 = 4× smaller than fp32, not 8× (and fp16 = 2×).
- Expecting a speed-up from unstructured pruning on a GPU.
- Thinking PTQ needs retraining (it does not; QAT does).
- Distillation "copies labels": it matches soft probabilities (with temperature); `kl_div` needs log-probabilities first.
- Separable count: k²·C_in + C_in·C_out, not k²·C_out; the reduction is below 9× when C_out is small.
- Thinking a runtime speeds things up by dropping layers or changing the model; it optimizes the graph.
- "More FLOPs is always slower": below the ridge point, bytes moved are the limit.
- Cloud is not automatically more accurate or acceptable: privacy and offline needs can rule it out.
- Waiting for labels to notice drift; monitor input statistics and confidence.
- Declaring "done" after the budget fits, without re-validating accuracy on real data.

## Practice

1. Single-image inference is 10 ms; a batch of 16 takes 40 ms. A 30 fps camera needs each frame in < 33 ms. Which setting do you use?

<details><summary>Answer</summary>

Batch 1: 10 ms latency, 100 img/s. Batch 16: 400 img/s but 40 ms per image > 33 ms, so it fails. Use **batch 1** for the camera; batching suits a throughput-bound server.

</details>

2. A 20 M-parameter model: sizes in fp32, fp16 and int8, and the compression?

<details><summary>Answer</summary>

80 MB, 40 MB, 20 MB (1 MB = 10⁶ bytes); fp32 → int8 = **4×**.

</details>

3. k = 3, C_in = 16, C_out = 32. Standard vs depthwise-separable parameters and the reduction?

<details><summary>Answer</summary>

9·16·32 = **4,608**; 9·16 + 16·32 = 144 + 512 = **656**; 4,608 / 656 ≈ **7.0×** (below 9× because C_out is small).

</details>

4. A layer does 3 GFLOP and moves 0.5 GB on a 60 TFLOP/s, 1.5 TB/s device. Bound? What do you do?

<details><summary>Answer</summary>

Intensity 6 FLOP/byte; ridge 40; 6 < 40 → **memory-bound** → reduce bytes moved: quantize, fuse ops, smaller activations.

</details>

5. An instance costs $1.50/hour and sustains 150 img/s. Cost per million images?

<details><summary>Answer</summary>

150 × 3600 = 540,000 img/h; 1.50 / 540,000 × 10⁶ ≈ **$2.78 per million**.

</details>

6. A shelf-audit model in 500 stores loses accuracy after a packaging rebrand; no alert fired. Name the drift, what to monitor without labels, the fix, and the guard.

<details><summary>Answer</summary>

**Data (covariate) drift.** Monitor input-distribution drift, prediction-confidence drops and human-flagged errors. Collect and label new packaging images, retrain or fine-tune, validate on real data, roll out by canary / A/B with rollback ready. Guard: a confidence threshold routing uncertain cases to a human, plus a safe fallback.

</details>

## One-day revision

- **Shippable** = accurate + inside budgets on latency, memory/size, cost/power. Fix the product's hard constraint (drone → latency, phone → size, hospital offline → accuracy), optimize the rest.
- **Latency** one answer; **throughput** answers/s. Batching ↑ throughput, ↑ latency: 10 ms / 100 img/s vs batch 16 in 40 ms → 400 img/s, 40 ms. Real-time → batch 1. Report hardware + batch size; profile pre + inference + post.
- **Quantization:** size = params × bytes (4/2/1/0.5). 25 M → 100/50/25/12.5 MB; int8 = 4×, faster because less data moves. PTQ (calibration, scale factors, no retraining) first; QAT when the drop is too big. Static vs dynamic activation scales.
- **Pruning:** unstructured (sparsity, no dense speed-up) vs structured (channels, real speed-up); train → prune → fine-tune; lottery ticket.
- **Distillation:** teacher → student on soft targets with temperature; 91 / 83 / 89 → 6 of 8 points; MobileSAM, few-step diffusion; feature distillation.
- **Depthwise-separable:** k²Cin + CinCout vs k²CinCout; 73,728 → 8,768 (8.4×); → 9×. MobileNet, EfficientNet (compound scaling), SqueezeNet, ShuffleNet, MobileViT, NAS.
- **Roofline:** AI = FLOP/byte vs ridge = peak/bandwidth; 4 < 50 → memory-bound → cut bytes.
- **Runtimes:** fusion, constant folding, kernel selection, precision lowering, memory planning; ONNX → TensorRT / TFLite / Core ML; conv+BN+ReLU fold (BN fixed at inference).
- **Serving:** model server, dynamic batching with max-wait, autoscaling; budget = pre + inf + post (31 fits 33); cost = price / throughput ($4.17 per million at $3/h, 200 img/s).
- **Edge vs cloud:** edge = latency, privacy, offline, small model; cloud = scale, large models, easy updates; hybrid. 95 ms cloud vs 40 ms edge at a 50 ms budget. KV cache, flash attention, token reduction, speculative decoding.
- **MLOps:** data vs concept drift; system + model metrics + drift detection; proxies without labels; A/B, canary/shadow, rollback, versioning; retrain loop; fallback + confidence threshold → human.

## Two-hour revision

- Latency vs throughput; batching trades one for the other; real-time = batch 1.
- Size = params × bytes; int8 = ¼ of fp32; PTQ then QAT.
- Structured pruning for real speed; distillation with soft targets (MobileSAM, few-step diffusion).
- Separable conv: k²Cin + CinCout; ≈ 8–9× fewer.
- AI vs ridge: below → memory-bound → quantize, fuse.
- Runtime = graph optimization (fusion), same math; ONNX → TensorRT / TFLite / Core ML.
- Budget = pre + inference + post; cost per inference = price / throughput.
- Edge for latency, privacy, offline; cloud for scale; KV cache for MLLMs.
- Drift → monitor inputs and confidence → retrain → canary → rollback ready → human for low confidence. Always re-validate on real data.

## Thirty-minute revision

- Shippable = accuracy + latency + size + cost.
- Batch ↑ throughput ↑ latency; camera → batch 1.
- MB = params × 4 / 2 / 1 / 0.5; int8 = 4×.
- PTQ first, QAT if accuracy drops.
- Structured > unstructured pruning for speed.
- Student learns teacher's soft probabilities.
- Separable: k²Cin + CinCout (73,728 → 8,768).
- AI < ridge → memory-bound.
- Cost = price ÷ throughput; budget = pre + inf + post.
- Edge: privacy, offline, latency. Monitor drift, canary, rollback, human-in-the-loop.
