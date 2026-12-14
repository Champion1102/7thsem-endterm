// Block 16 · L19–L20 deployment. No portal question exists for these lectures; questions are the
// worksheet MCQs (cv_lecture_19/20_mcqs.csv, text verbatim) and the worksheets' numericals (recomputed).
window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-16-01', block: '16', topic: 'Accuracy, latency and size trade-offs', skill: 'recognize', type: 'mcq',
    prompt: 'For seventeen worksheets, one axis mattered: can the model do the task. Deployment adds three more axes. Which set correctly lists them?',
    options: ['Latency, memory and size, and cost and power', 'Accuracy, precision, and recall', 'Dataset size, learning rate, and batch size', 'Resolution, frame rate, and color depth'],
    answer: 0,
    why: 'Shippable means a budget on latency, memory/size and cost/power on top of accuracy. A model that is accurate but 100 MB and 80 ms fails a 50 MB, 30 ms box.',
    wrong: { 1: 'Accuracy, precision and recall measure correctness; they are not the new deployment axes.', 2: 'Dataset size, learning rate and batch size are training settings.', 3: 'Resolution, frame rate and colour depth describe the input, not the model\'s budget.' },
    source: 'L19 worksheet MCQ 1'
  },
  {
    id: 'cv-16-02', block: '16', topic: 'Latency vs throughput and batching', skill: 'explain', type: 'mcq',
    prompt: 'A team reports "our model runs at 200 images per second," but a real-time camera feed built on it still stutters. What explains this apparent contradiction?',
    options: ['The 200 images per second figure must be wrong, since a real model cannot process images that fast and still be accurate', 'Real-time cameras cannot be measured in frames per second, so throughput is simply the wrong unit for this use case', 'Throughput and latency are different axes, and a high throughput number, often achieved through batching, can come with a per-item latency too slow for a real-time stream that needs each frame answered immediately', 'Throughput and latency are always numerically identical for the same model, so the stutter must come from a hardware failure unrelated to the model'],
    answer: 2,
    why: 'Throughput (answers per second, often raised by batching) and latency (time for one answer) are different axes. A batch can give 200 img/s while each frame waits for the whole batch, which is too slow for a live camera.',
    wrong: { 0: 'High throughput is realistic with batching on a GPU; the number is not the problem.', 1: 'Frames per second is a fine unit; the issue is that throughput hides per-item latency.', 3: 'They are not identical: batching raises throughput and raises per-item latency.' },
    source: 'L19 worksheet MCQ 2'
  },
  {
    id: 'cv-16-03', block: '16', topic: 'Quantization', skill: 'produce', type: 'mcq',
    prompt: 'A model has 12 million parameters. Following the worksheet\'s method, what is its size in fp32, its size in int8, and the compression factor from fp32 to int8?',
    options: ['fp32 = 12 MB, int8 = 48 MB, compression = 4 times', 'fp32 = 48 MB, int8 = 24 MB, compression = 2 times', 'fp32 = 48 MB, int8 = 12 MB, compression = 8 times', 'fp32 = 48 MB, int8 = 12 MB, compression = 4 times'],
    answer: 3,
    why: 'Size = parameters × bytes per parameter. fp32: 12 M × 4 = 48 MB; int8: 12 M × 1 = 12 MB; compression 48/12 = 4×.',
    wrong: { 0: 'The sizes are swapped: fp32 uses more bytes than int8.', 1: '24 MB would be fp16 (2 bytes); int8 is 1 byte, so 12 MB and 4×.', 2: '48/12 = 4, not 8.' },
    source: 'L19 worksheet MCQ 4'
  },
  {
    id: 'cv-16-04', block: '16', topic: 'Quantization', skill: 'recognize', type: 'mcq',
    prompt: 'A team applies post-training quantization to shrink a medical imaging model to int8, but accuracy on their validation set drops more than they can accept. What is the recommended next step, and why?',
    options: ['Abandon quantization entirely and ship the full fp32 model, since no int8 model can ever be accurate enough for medical use', 'Switch to quantization-aware training, which simulates quantization during training so the model learns to be robust to it, at the cost of more training work, to recover accuracy at that bit-width', 'Increase the calibration set size for post-training quantization until the accuracy drop disappears, since calibration alone always fixes accuracy loss at any bit-width', 'Quantize to int4 instead of int8, since more aggressive quantization always produces a smaller accuracy drop than a milder one'],
    answer: 1,
    why: 'Worksheet rule: PTQ first; when the accuracy drop is too big, switch to quantization-aware training, which simulates quantization during training so the model adapts. It costs more training work.',
    wrong: { 0: 'Abandoning quantization overreacts; QAT usually recovers the accuracy.', 2: 'More calibration data does not always fix the drop; the worksheet\'s answer is QAT.', 3: 'int4 is more aggressive and usually loses more accuracy, not less.' },
    source: 'L19 worksheet MCQ 5'
  },
  {
    id: 'cv-16-05', block: '16', topic: 'Pruning and knowledge distillation', skill: 'explain', type: 'mcq',
    prompt: 'An engineer prunes individual weights in a CNN to 80% sparsity, expecting a large speedup, but measures no speedup at all on the GPU. What is the most likely explanation, and what should they prune instead?',
    options: ['The GPU driver is outdated, and updating it will unlock the expected speedup from the 80% sparse weights automatically', 'Unstructured pruning of individual weights creates a sparse pattern that standard dense hardware cannot exploit without specialized sparse kernels; pruning whole channels or filters instead gives a dense speedup that ordinary hardware can use', '80% sparsity is too low to see any speedup; only sparsity above 99% produces a measurable difference on GPUs', 'Pruning never produces a speedup on any hardware, only a reduction in stored model size, so no pruning strategy would have worked here'],
    answer: 1,
    why: 'Unstructured pruning leaves dense-shaped tensors full of zeros that ordinary hardware still multiplies; it needs sparse kernels. Structured (channel) pruning makes a smaller dense model that any hardware runs faster.',
    wrong: { 0: 'A driver update does not turn scattered zeros into speed.', 2: 'The problem is the pattern of zeros, not the amount.', 3: 'Structured pruning does give a real speed-up on any hardware.' },
    source: 'L19 worksheet MCQ 7'
  },
  {
    id: 'cv-16-06', block: '16', topic: 'Efficient architectures: depthwise-separable convolution', skill: 'produce', type: 'mcq',
    prompt: 'A standard convolution layer has kernel size K = 3, input channels Cin = 16, and output channels Cout = 32. Following the worksheet\'s method, what are the standard convolution\'s parameters, the depthwise-separable version\'s parameters, and the approximate reduction factor?',
    options: ['Standard = 656, depthwise-separable = 4608, reduction is about 7 times', 'Standard = 4608, depthwise-separable = 144, reduction is about 32 times', 'Standard = 4608, depthwise-separable = 512, reduction is about 9 times', 'Standard = 4608, depthwise-separable = 656, reduction is about 7 times'],
    answer: 3,
    why: 'Standard = k²·Cin·Cout = 9·16·32 = 4,608. Separable = 9·16 + 16·32 = 144 + 512 = 656. 4,608 / 656 ≈ 7.0×, below 9× because Cout is small.',
    wrong: { 0: 'The two counts are swapped.', 1: '144 is only the depthwise step; add the pointwise 16·32 = 512.', 2: '512 is only the pointwise step; add the depthwise 144.' },
    source: 'L19 worksheet MCQ 8'
  },
  {
    id: 'cv-16-07', block: '16', topic: 'Pruning and knowledge distillation', skill: 'explain', type: 'mcq',
    prompt: 'A teacher model has 100 million parameters and 91 percent accuracy. A student trained from scratch on hard labels reaches 10 million parameters and 83 percent accuracy. The same student, distilled from the teacher, reaches 10 million parameters and 89 percent accuracy. Why train the large teacher at all, rather than only ever training the small student directly?',
    options: ['The teacher is not actually needed; the 83 percent scratch-trained student could reach 89 percent simply by training for more epochs on the same hard labels', 'Training the teacher is required by regulation for any model that will later be distilled, regardless of the accuracy numbers involved', 'The teacher\'s soft probabilities carry richer information than hard labels alone, and distilling from it closes most of the gap the scratch-trained student left, recovering 6 of the 8 accuracy points, a result the small architecture could not reach with hard labels alone', 'The teacher and the distilled student always end up with identical accuracy, so training the teacher first is simply a faster path to the same final number'],
    answer: 2,
    why: 'The teacher\'s soft probabilities carry similarity structure between classes. The distilled student reaches 89% at the same 10 M size, recovering 6 of the 8 points the scratch student lost (83% vs 91%).',
    wrong: { 0: 'More epochs on hard labels do not give the similarity signal; the worksheet shows the scratch student stalls at 83%.', 1: 'No regulation is involved; the reason is the richer training signal.', 3: 'The student does not match the teacher exactly: 89% vs 91%.' },
    source: 'L19 worksheet MCQ 9'
  },
  {
    id: 'cv-16-08', block: '16', topic: 'Accuracy, latency and size trade-offs', skill: 'recognize', type: 'mcq',
    prompt: 'A model has 10 million parameters in fp32 and measures 35 ms latency. The device budget is 15 MB memory and 20 ms latency. After quantizing to int8, the model\'s size fits the memory budget, but latency is still 35 ms. What is the correct next step before declaring the model shippable?',
    options: ['Apply additional latency-reducing moves such as distillation to a smaller student or an efficient architecture, then re-measure latency on the target hardware, and only declare it shippable once both memory and latency budgets are met and accuracy has been re-validated on real data', 'Declare it shippable now, since fitting the memory budget after quantization is the only requirement that matters', 'Increase the batch size to improve throughput, since a higher throughput number will satisfy the 20 ms per-image latency budget as well', 'Quantize further to int4 without checking accuracy, since any additional bit-width reduction is guaranteed to bring latency under the 20 ms budget'],
    answer: 0,
    why: 'Quantization fixed memory (10 MB < 15 MB) but latency is still 35 ms > 20 ms. Add latency moves (distil, efficient architecture, faster runtime), re-measure on the target hardware, and re-validate accuracy on real data before calling it shippable.',
    wrong: { 1: 'Every budget must be met; 35 ms fails the 20 ms latency budget.', 2: 'Batching raises throughput but makes per-image latency worse, not better.', 3: 'int4 without checking accuracy breaks the re-validation rule and is not guaranteed to fix latency.' },
    source: 'L19 worksheet MCQ 10'
  },
  {
    id: 'cv-16-09', block: '16', topic: 'Runtimes, serving and cost', skill: 'explain', type: 'mcq',
    prompt: 'A model runs in PyTorch at 40 ms. It is exported to a runtime with no change to its weights or math, and it now runs at 12 ms. What is the source of this speedup?',
    options: ['The runtime silently reduces the number of layers in the model, trading some accuracy for speed without telling the engineer', 'The runtime always switches the model to a completely different, smaller architecture that approximates the original', 'The runtime optimizes the computation graph itself, through operator fusion, kernel selection, precision lowering, and memory planning, so the identical math runs with far fewer memory round-trips and better kernels', 'The runtime increases the batch size automatically, and the speedup is really a throughput gain being reported as if it were latency'],
    answer: 2,
    why: 'An inference runtime keeps the math but optimizes the graph: operator fusion, kernel selection, precision lowering and memory planning. Far fewer memory round-trips give 40 → 12 ms.',
    wrong: { 0: 'A runtime does not silently drop layers; the math is unchanged.', 1: 'It does not swap the architecture.', 3: 'It is a real per-input latency gain, not batching.' },
    source: 'L20 worksheet MCQ 2'
  },
  {
    id: 'cv-16-10', block: '16', topic: 'Runtimes, serving and cost', skill: 'produce', type: 'mcq',
    prompt: 'A layer performs 2 GFLOP and moves 0.5 GB of data. The hardware has a peak of 100 TFLOP/s and a peak bandwidth of 2 TB/s. Following the worksheet\'s roofline method, what is the arithmetic intensity, the ridge point, and is this layer compute-bound or memory-bound?',
    options: ['Arithmetic intensity 50, ridge point 4, compute-bound', 'Arithmetic intensity 4, ridge point 50, memory-bound', 'Arithmetic intensity 0.25, ridge point 50, memory-bound', 'Arithmetic intensity 4, ridge point 50, compute-bound'],
    answer: 1,
    why: 'Arithmetic intensity = 2 GFLOP / 0.5 GB = 4 FLOP per byte. Ridge = 100 TFLOP/s / 2 TB/s = 50. 4 < 50, so the layer is memory-bound: cut bytes moved (quantize, fuse).',
    wrong: { 0: 'The two numbers are swapped.', 2: '0.25 is bytes ÷ FLOPs, the inverse of intensity.', 3: 'Below the ridge point means memory-bound, not compute-bound.' },
    source: 'L20 worksheet MCQ 3'
  },
  {
    id: 'cv-16-11', block: '16', topic: 'Edge vs cloud and monitoring', skill: 'explain', type: 'mcq',
    prompt: 'A shelf-audit model is deployed to 500 stores. A chain rebrands its packaging, and accuracy quietly drops, but no monitoring alert fires because fresh labels are scarce. What should have been monitored to catch this without labels, and what kind of problem is this?',
    options: ['This is a model bug, not drift, so the fix is to retrain the exact same model architecture from scratch on the original training data', 'This is input drift, since the product packaging changed and shifted the input distribution away from what the model saw during training; monitoring the distribution of model confidence scores or predicted classes over time can flag this shift without needing fresh ground-truth labels', 'This cannot be caught without labels under any circumstances, so the only fix is to wait until enough new labelled data accumulates naturally', 'This is a hardware failure at the edge devices, since accuracy drops in production are always caused by device degradation rather than changes in the input data'],
    answer: 1,
    why: 'New packaging moved the inputs away from the training distribution: input (covariate) drift. Without labels, monitor proxies such as the input statistics, confidence scores and predicted-class distribution, which shift before anyone counts errors.',
    wrong: { 0: 'Nothing in the model changed; the data did.', 2: 'Drift can be caught without labels by watching inputs and confidence.', 3: 'Devices did not fail; the store packaging changed.' },
    source: 'L20 worksheet MCQ 6'
  },
  {
    id: 'cv-16-12', block: '16', topic: 'Edge vs cloud and monitoring', skill: 'recognize', type: 'mcq',
    prompt: 'An MLLM serving product is slow specifically because generating each new token from scratch means recomputing attention over the entire growing sequence every single step. Which optimization directly targets this bottleneck?',
    options: ['Token reduction, since fewer visual tokens per image shrinks the input the model has to read before generating anything', 'Speculative decoding, since a small draft model proposing tokens eliminates the need for the big model to compute attention at all', 'Dynamic batching, since grouping multiple users\' requests together removes the need to recompute attention for any individual request', 'The KV cache, since storing past keys and values means each new token only needs a cheap incremental computation instead of a full quadratic recomputation over the whole sequence so far'],
    answer: 3,
    why: 'The KV (key-value) cache stores past keys and values, so each new token needs only a cheap incremental step instead of recomputing attention over the whole sequence.',
    wrong: { 0: 'Token reduction shrinks the visual input; it does not stop per-token recomputation.', 1: 'Speculative decoding still needs the big model to verify tokens with attention.', 2: 'Dynamic batching groups users for throughput; each request still recomputes without a cache.' },
    source: 'L20 worksheet MCQ 7'
  },
  {
    id: 'cv-16-13', block: '16', topic: 'Edge vs cloud and monitoring', skill: 'explain', type: 'mcq',
    prompt: 'A hospital wants a chest X-ray triage assistant that must be fast at the point of care, keep patient data private, never miss a critical finding it is meant to flag, and stay accurate as scanners are replaced over the years. Which deployment design best satisfies all four requirements?',
    options: ['Deploy a distilled, quantized, edge model for low latency and on-device privacy, but do not trade away recall on the critical-finding class when compressing it; monitor for input drift as scanners change and retrain and re-validate on real data before rollout, and route low-confidence predictions to a human specialist rather than letting the model decide alone', 'Deploy a large cloud MLLM with no compression, since only the most capable model can be trusted to never miss a critical finding, and cloud scale handles any future scanner changes automatically', 'Deploy a heavily quantized edge model optimized purely for the smallest possible size, accepting whatever accuracy results, since edge deployment inherently guarantees patient privacy regardless of any other design choice', 'Deploy a cloud model behind a confidence threshold, and skip monitoring entirely, since a well-trained model does not need retraining once it reaches acceptable accuracy at launch'],
    answer: 0,
    why: 'Edge gives low latency and privacy; compress it (distil, quantize) but protect recall on the critical class; monitor drift as scanners change and re-validate before rollout; route low-confidence cases to a radiologist.',
    wrong: { 1: 'A cloud MLLM sends patient data off-site and has no drift or human guard.', 2: 'Accepting whatever accuracy results could lose recall on critical findings.', 3: 'Skipping monitoring ignores drift when scanners change.' },
    source: 'L20 worksheet MCQ 10'
  },
  {
    id: 'cv-16-14', block: '16', topic: 'Latency vs throughput and batching', skill: 'produce', type: 'input',
    prompt: 'Single-image inference takes 8 ms. A batch of 32 images finishes in 64 ms. What is the throughput at batch 32, in images per second? Type a number.',
    accept: ['500'],
    why: 'Throughput = batch size ÷ batch time = 32 ÷ 0.064 s = 500 img/s (vs 1 ÷ 0.008 = 125 at batch 1). But every image now waits 64 ms, which fails a 60 fps camera (needs under about 17 ms).',
    source: 'L19 worksheet practice P1'
  },
  {
    id: 'cv-16-15', block: '16', topic: 'Quantization', skill: 'produce', type: 'input',
    prompt: 'A model has 20 million parameters. What is its size in int8, in MB (1 MB = 10⁶ bytes, as in the worksheet)? Type a number.',
    accept: ['20'],
    why: 'int8 stores 1 byte per parameter: 20,000,000 × 1 = 20,000,000 bytes = 20 MB. fp32 would be 80 MB and fp16 40 MB, so fp32 → int8 is 4× smaller.',
    source: 'L19 worksheet Self-check S3'
  },
  {
    id: 'cv-16-16', block: '16', topic: 'Efficient architectures: depthwise-separable convolution', skill: 'produce', type: 'input',
    prompt: 'A 3×3 conv maps 32 input channels to 64 output channels (no bias). How many parameters does its depthwise-separable replacement have (depthwise 3×3 + pointwise 1×1)? Type a number.',
    accept: ['2336', '2,336'],
    why: 'Depthwise: 3·3·32 = 288 (one 3×3 filter per input channel). Pointwise: 32·64 = 2,048. Total 2,336, against 9·32·64 = 18,432 for the standard conv: about 7.9× fewer.',
    source: 'L19 worksheet practice P4'
  },
  {
    id: 'cv-16-17', block: '16', topic: 'Runtimes, serving and cost', skill: 'produce', type: 'input',
    prompt: 'A layer does 3 GFLOP and moves 0.5 GB on a device with 60 TFLOP/s peak compute and 1.5 TB/s bandwidth. What is its arithmetic intensity, in FLOP per byte? Type a number.',
    accept: ['6'],
    why: 'Arithmetic intensity = FLOPs ÷ bytes = 3 ÷ 0.5 = 6 FLOP/byte. The ridge point is 60 ÷ 1.5 = 40, and 6 < 40, so the layer is memory-bound: reduce bytes moved (quantize, fuse ops).',
    source: 'L20 worksheet Self-check S2'
  },
  {
    id: 'cv-16-18', block: '16', topic: 'Runtimes, serving and cost', skill: 'produce', type: 'input',
    prompt: 'A cloud GPU instance costs $3.00 per hour and sustains 200 images per second. What is the cost per million images, in dollars, to two decimals? Type a number.',
    accept: ['4.17'],
    why: '200 × 3600 = 720,000 images per hour. Cost per image = 3.00 ÷ 720,000 = $0.0000042, so about $4.17 per million. Doubling throughput (batching, a faster runtime) halves it.',
    source: 'L20 worksheet Part 3 worked example'
  }
);
