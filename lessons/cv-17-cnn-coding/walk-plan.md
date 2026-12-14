# CV block 17 (Coding · the instructor's CNN practice codes) walkthrough v2: plan

Source of truth: `sources/cv/code/CNN_Practice_Codes_Teacher.md` (the instructor's Colab, 10 programs).
Every printed number was re-run with torch + torchvision on 2026-12-14, and `verify_walk.mjs`
recomputes them (output-size formula, conv/BN/Linear counts, ResNet18 built up from its blocks,
trainable counts and percentages, model sizes, a real 2-D convolution of the Sobel test image).

## 1. What the exam asks

- Instructor: "40% Coding Weightage … I have collected all the important codes at one place." That place is
  this Colab. Each program = write one function, then print shapes / parameter counts / trainable counts;
  program 3 ships a "Test Case 1 Passed" checker.
- Expected forms: predict a printed shape, count parameters, count trainable parameters, find the bug,
  write the function. Related theory already asked: Mid-sem Q20 (two 3×3 = 18 vs 25, same 5×5 field),
  Mid-sem Q13 (= L6 worksheet MCQ 1, freeze early / fine-tune later at a low LR), L6 worksheet MCQ 4
  (no `model.eval()` → BatchNorm uses batch statistics).

## 2. Starting point

Knows Python and basic PyTorch syntax; has not traced shapes or counted parameters by hand; has not
met freezing, heads, parameter groups or BatchNorm buffers. Weak spots expected: channels-last order,
forgetting the + 1 or the floor, forgetting kernel depth = C_in, counting BN as 4C, swap-then-freeze,
typed fc sizes, `flatten(x)` without 1, thinking `requires_grad=False` or `no_grad` freezes BN statistics.

## 3. Concepts (teaching order)

| # | Concept | Programs | Prerequisite |
|---|---|---|---|
| c01 | Tensors (N, C, H, W); Conv2d and kernels | 1 | — |
| c02 | Output-size formula (padding, stride, shortcuts) | 1–4, 10 | c01 |
| c03 | Counting parameters (C_out·C_in·k·k + C_out, bias) | 1, 3, 4 | c01 |
| c04 | conv_block: Sequential, BatchNorm2d, ReLU, MaxPool2d; buffers, running statistics | 1 | c02, c03 |
| c05 | double_conv_block; receptive field; 2×3×3 vs 5×5 (Mid-sem Q20) | 2 | c04 |
| c06 | nn.Module class, forward, super().__init__(); SimpleVGG trace; the test case | 3 | c04 |
| c07 | Stride-2 convs, flatten(x, 1), nn.Linear, logits; computed fc size | 4 | c02, c06 |
| c08 | Pretrained backbone, head, gradient, freeze; trainable count; optimizer, learning rate | 5 | c03, c07 |
| c09 | Unfreeze layer4; parameter groups (LR/10, LR); L6 transfer table | 6 | c08 |
| c10 | Head locations (classifier[6], [1], classifier), AdaptiveAvgPool2d, model size | 7, 8 | c08 |
| c11 | Training loop, loss, CrossEntropyLoss; eval mode vs torch.no_grad() | 9 | c08 |
| c12 | Sobel as a frozen conv layer | 10 | c02, c03 |
| c13 | Recap ×2 and exam card | all | — |

## 4. Per concept (core idea · analogy · build · trap · check)

- c01: an image is a stack of trays; Conv2d's out_channels sets C. Analogy: egg trays. Build: the four
  numbers of `torch.randn(1, 3, 224, 224)`, then one 3×3×3 window → 64 windows. Trap: channels last.
- c02: the window stops where it fits. Build: 5×5 grid, window traced (tones) → 3×3 output; padding ring
  → 5; stride 2 → 3; shortcuts. Trap: 47.5 / missing + 1. Check: side 25, k3 s2 p1 → 13 (typed).
- c03: count one kernel (27 + 1) × 64 = 1,792. Trap: Conv2d(64, 128, 3) as 1,280. Check: Conv2d(16, 32, 3) → 4,640.
- c04: code built line by line; shape and count traced side by side → (1, 64, 112, 112), 1,920; buffers.
  Trap: BatchNorm2d(in_ch). Check: variation 1 → 2,496.
- c05: double block code; count table cell by cell → 9,696; 5×5 receptive field animated on grids;
  Mid-sem Q20 near misses. Check (find the bug): second conv with in_ch → channel mismatch.
- c06: class skeleton; trace table row by row → [1, 512, 14, 14], 1,550,976; how the test case fails.
  Check: 128 input → 8.
- c07: 96 → 48 → 24 → 12; flatten → (2, 9216); Linear 18,434; computed size loop. Traps: 64·96·96,
  flatten(x). Check: IMG 64 → 4,096.
- c08: analogy kitchen vs menu card; freeze loop then head; 3,591 of 11,180,103 (0.032%); ResNet50 8,196.
  Trap: swap-then-freeze → 0. Check: 10 classes → 5,130.
- c09: three steps; ResNet18 part table → 8,396,806 (75.11%); two param groups → [0.0001, 0.001].
  Check: L6 worksheet MCQ 1 (Mid-sem Q13 idea).
- c10: AlexNet classifier printout, index 6; head table; get_head / replace_head; AdaptiveAvgPool2d;
  size table (MobileNetV2 8.5 MB fits 20 MB). Trap: wrong family index. Check: DenseNet line.
- c11: five lines with labels; losses; before/after checks; eval vs no_grad. Traps: zero_grad, softmax,
  order, BN drift. Check: L6 worksheet MCQ 4.
- c12: Sobel code; Gx slid across columns 13–18 (cell tones) → 0, 4, 4, 0; printed numbers.
  Check: 64 input, padding 0 → 62.

## 5. Try-it widgets

None: the engine's widgets are for automata and grammars. Typed checks play that role.

## 6. How the block ends

Recap of all formulas, a one-line-per-program card, then the exam card listing the five question forms
and the common bugs.

## 7. Decisions and the cold read (Phase D)

- The term lint reads prose only: code elements and `backtick` spans are the code being taught and may
  show `nn.ReLU()` before the Name-it scene. Prose describes each layer in plain words first.
- Fixed after the cold read: box labels too long for their boxes; an over-long `get_head` line; the size
  table had two hand-typed parameter totals that were wrong (now recomputed: DenseNet121 6,958,981,
  VGG11-BN 128,780,034); "pooling" and "classifier" used before their Name-it scenes; running mean /
  variance named before "running statistics"; LR used in prose before its full form.
- Source note corrected: the Colab note says `classifier[0]` is Dropout in VGG and AlexNet; torchvision's
  VGG16/VGG11-BN `classifier[0]` is Linear(25088, 4096). Index 6 is the head in both, so no answer changes.
