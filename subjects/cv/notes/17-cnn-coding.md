# 17 · Coding · The instructor's CNN practice codes

> Sources: the instructor's Colab "CNN_Practice_Codes" (10 PyTorch programs, in `sources/cv/code/CNN_Practice_Codes_Teacher.md`, every output re-run on 2026-12-14 with torch + torchvision on CPU); worksheet L5 (the training loop), L6 (transfer learning, batch normalization, two 3×3 vs one 5×5); L3 (Sobel inside Canny); L19 (model size, INT8).
> Exam weight evidence: the instructor said "40% Coding Weightage … I have collected all the important codes at one place, prepare them well." That place is this Colab. Every program has the same shape: **write one function, then print shapes, parameter counts or trainable counts**. Program 3 even ships a "Test Case 1 Passed" checker. Related theory: Mid-sem Q13 (freeze early, fine-tune later, low learning rate), Q15 (degradation), Q20 (two 3×3 vs one 5×5).

## Big picture

A CNN (convolutional neural network) is a stack of small layers. Each layer takes a block of numbers shaped **(N, C, H, W)**: N images in the batch, C channels, H rows, W columns. The coding section tests three skills on the instructor's ten programs: (1) **write** the function (a conv block, a model class, a freeze-and-swap, a training loop); (2) **predict** what it prints (the output shape after each layer, the number of parameters, the number of trainable parameters, the model size); (3) **find the bug** (head swapped before freezing, missing `zero_grad`, wrong `fc` size, BatchNorm left in train mode). Two formulas and one rule answer almost every printed number:

- output side = ⌊(n + 2p − k) / s⌋ + 1
- Conv2d parameters = C_out · C_in · k · k + C_out; BatchNorm2d = 2 · C; Linear = in · out + out; ReLU and pooling = 0
- **freeze first, then swap the head** (a layer created after the freeze is trainable)

> **Analogy:** a CNN is a factory line of sieves. Each conv layer is a sieve with C_out filters; pooling halves the tray; the head is the final sorting desk. Transfer learning = buy a trained factory (the backbone), lock its machines (freeze), and only hire a new sorting desk (the head).

> **Yaad rakho:** shape ke liye formula, count ke liye C_out·C_in·k·k + C_out, aur freeze pehle, head baad mein.

## Concepts

### Conv–BatchNorm–ReLU–MaxPool blocks and parameter counts

- **Plain meaning:** the basic building block slides C_out small filters over the input (Conv2d), rescales each channel to a steady range (BatchNorm2d), turns negatives to zero (ReLU, rectified linear unit), then keeps the biggest value in each 2×2 window (MaxPool2d), halving height and width.
- **Program 1 (`conv_block`):** `nn.Sequential(nn.Conv2d(in, out, k, stride, padding), nn.BatchNorm2d(out), nn.ReLU(), nn.MaxPool2d(2))`. Positional order of Conv2d is `(in_channels, out_channels, kernel_size, stride, padding)`. With `conv_block(3, 64, 3)` on 1×3×224×224: conv keeps 224 (k = 3, p = 1, s = 1), the pool halves it → **torch.Size([1, 64, 112, 112])**.
- **Counting:** conv = 64·3·3·3 + 64 = **1,792**; BatchNorm2d(64) = 2·64 = **128** (γ scale and β shift per channel); ReLU 0; MaxPool 0; total **1,920**.
- **BatchNorm buffers:** BatchNorm2d also stores a running mean and running variance per channel. These are **buffers**, not parameters: `parameters()` does not list them, so they are not counted and not trained by the optimizer.
- **Program 2 (`double_conv_block`, VGG style):** two Conv–BN–ReLU pairs then one MaxPool. `padding = kernel_size // 2` keeps H and W for any odd kernel (k = 3 → p = 1, k = 5 → p = 2). **The second conv's in_channels equals out_channels.** `double_conv_block(1, 32, 3)` on 1×1×128×128 → **(1, 32, 64, 64)**, **9,696** parameters = 320 + 64 + 9,248 + 64.
- **Two 3×3 vs one 5×5 (Mid-sem Q20, worksheet L6):** two stacked 3×3 layers see the same 5×5 patch (the **receptive field**) with 2·9 = 18 weights per channel pair instead of 25, plus an extra ReLU. With 32→32 channels: 2·(32·32·9) = **18,432** vs 32·32·25 = **25,600**.
- **Exam tip:** in a "count the parameters" question, write one line per layer, then add. Pooling, ReLU, Flatten and Dropout have 0.

### Shape tracing and the output-size formula

- **Formula:** output side = ⌊(n + 2p − k) / s⌋ + 1, where n = input side, p = padding, k = kernel size, s = stride. The floor ⌊ ⌋ means "round down" (Python `//`).
- **Shortcuts:** k = 3, p = 1, s = 1 keeps the size. MaxPool2d(2) halves it (floor: 25 → 12). k = 3, p = 1, s = 2 halves it, rounding up for odd n (25 → 13). k = 3, p = 0 shrinks it by 2 (32 → 30).
- **Program 3 (`SimpleVGG`, an `nn.Module` class):** four conv (k = 3, p = 1) + pool pairs, channels 3 → 64 → 128 → 256 → 512. Trace on 1×3×224×224: conv1 [1, 64, 224, 224] → pool1 [1, 64, 112, 112] → conv2 [1, 128, 112, 112] → pool2 [1, 128, 56, 56] → conv3 [1, 256, 56, 56] → pool3 [1, 256, 28, 28] → conv4 [1, 512, 28, 28] → pool4 **[1, 512, 14, 14]**. Parameters 1,792 + 73,856 + 295,168 + 1,180,160 = **1,550,976**. The test prints "Test Case 1 Passed: Model forward pass successful!" unless the channel chain breaks (each conv's in_channels must equal the previous conv's out_channels).
- **Class skeleton:** `class Net(nn.Module):` → `def __init__(self): super().__init__()` (always first) → create layers as `self.` attributes → `def forward(self, x):` applies them in order and returns x. You call `model(x)`, never `model.forward(x)` by hand.
- **Program 4 (`StridedNet`):** three stride-2 convs (k = 3, p = 1) replace pooling. 96 → 48 → 24 → 12. The head size is **computed, not typed**: `side = out_size(side, 3, 2, 1)` three times, then `nn.Linear(64 * side * side, num_classes)` = Linear(9,216 → 2). `torch.flatten(x, 1)` keeps the batch dimension: (2, 64, 12, 12) → **(2, 9216)** → fc → (2, 2).
- **Exam tip:** `torch.flatten(x)` without the `1` would flatten the batch too: (2, 64, 12, 12) → (18,432), and the Linear layer fails.

### Freezing a backbone and replacing the head

- **Plain meaning:** a pretrained network (trained on ImageNet) already knows edges, textures and shapes. Keep that body (the **backbone**) fixed, and replace only the last layer (the **head**) with one sized for your classes.
- **Freeze:** `for param in net.parameters(): param.requires_grad = False`. Then no gradient is computed for those weights and the optimizer cannot change them.
- **Program 5 (`freeze_and_swap`):** freeze everything FIRST, then `net.fc = nn.Linear(net.fc.in_features, num_classes)`. A layer created after the freeze has `requires_grad = True` by default, so only the head trains.
- **Counts (ResNet18, 7 classes):** before 11,689,512 trainable; after **3,591** = 512·7 + 7 of 11,180,103 total (**0.032%**). The total drops because the old 1000-class head (513,000 parameters) was replaced. ResNet50 with 4 classes: head Linear(2048 → 4), trainable **8,196**.
- **`count_trainable`:** `sum(p.numel() for p in net.parameters() if p.requires_grad)`.
- **Optimizer:** `optim.Adam(model.fc.parameters(), lr=LR)`: pass only the head's parameters.
- **Inference:** `model.eval()` + `with torch.no_grad():` then `logits.argmax(dim=1)` gives one predicted class per image; logits shape (3, 7) for 3 images and 7 classes.
- **Exam tip (find the bug):** swap the head, then run the freeze loop → the new head is frozen too, trainable = 0.

### Partial fine-tuning with two learning rates

- **Plain meaning:** when your images look unlike ImageNet (X-rays, defects), the last stage of the backbone must adapt too. Worksheet L6: "freeze early layers, fine-tune later layers + the new head at a low learning rate" (Mid-sem Q13).
- **Program 6 (`unfreeze_last_stage`):** (1) freeze everything, (2) new head, (3) `for param in net.layer4.parameters(): param.requires_grad = True`.
- **ResNet18 layout:** `conv1, bn1, relu, maxpool, layer1, layer2, layer3, layer4, avgpool, fc`. Parameters: conv1 9,408; bn1 128; layer1 147,968; layer2 525,568; layer3 2,099,712; layer4 **8,393,728**; fc 513,000 (1000 classes).
- **Counts (6 classes):** trainable = 8,393,728 + (512·6 + 6) = **8,396,806** of 11,179,590 (**75.11%**); trainable parts `['fc', 'layer4']`.
- **Two learning rates (parameter groups):** `optim.Adam([{"params": model.layer4.parameters(), "lr": LR / 10}, {"params": model.fc.parameters(), "lr": LR}])` → `[0.0001, 0.001]`. The pretrained stage moves slowly so it does not forget; the random new head moves fast.

### Finding the head in torchvision models and model size

| Model | Head is | Head in_features | 1000-class model size (FP32) |
|---|---|---|---|
| resnet18 / resnet34 | `model.fc` | 512 | 44.6 MB / 83.2 MB |
| resnet50 | `model.fc` | 2048 | 97.5 MB |
| alexnet | `model.classifier[6]` | 4096 | 233.1 MB |
| vgg16 / vgg11_bn | `model.classifier[6]` | 4096 | 527.8 MB / 506.9 MB |
| efficientnet_b0 | `model.classifier[1]` | 1280 | 20.2 MB |
| mobilenet_v2 | `model.classifier[1]` | 1280 | 13.4 MB |
| densenet121 | `model.classifier` (one Linear, no index) | 1024 | 30.4 MB |

- **Why index 6 / 1:** AlexNet's and VGG's `classifier` is an `nn.Sequential` of 7 layers (Linear, ReLU and Dropout); the last, index 6, is the Linear(4096 → 1000). EfficientNet's and MobileNetV2's is `[Dropout, Linear]`, so the Linear is index 1. (Small correction to the source note: in AlexNet `classifier[0]` is Dropout, in VGG it is Linear(25088 → 4096); index 6 is the last Linear in both.)
- **Program 7 (`get_head` / `replace_head`):** `get_head` returns the layer; `replace_head` freezes, builds `nn.Linear(get_head(model, arch).in_features, num_classes)`, and **assigns to the attribute or index** (`model.classifier[6] = new_head`). Python cannot assign to a function call: `get_head(model, arch) = new_head` is a `SyntaxError`.
- **Outputs (program 7, 3 images of 80×80):** alexnet (3, 8), vgg16 (3, 3), resnet18 (3, 10), efficientnet_b0 (3, 6). Small inputs still work because an `AdaptiveAvgPool2d` before the classifier always outputs a fixed size (6×6 in AlexNet, 7×7 in VGG, 1×1 in ResNet).
- **Program 8 (`model_size_mb`):** `sum(p.numel() for p in net.parameters()) * 4 / 1024 ** 2`. FP32 (32-bit floating point) stores 4 bytes per parameter; 1 MB (megabyte) here = 1024² bytes. After swapping heads (2 images of 64×64): mobilenet_v2 (4 classes) **8.5 MB**, densenet121 (5) 26.5 MB, resnet34 (3) 81.2 MB, vgg11_bn (2) 491.3 MB. Budget 20 MB → `fits: ['mobilenet_v2']`, `smallest: mobilenet_v2`.
- **Exam tip:** INT8 (8-bit integer) uses 1 byte per parameter, so the model is 4× smaller (L19). 25 M parameters: 95.4 MB in FP32, 23.8 MB in INT8.

### The training loop and BatchNorm in eval mode

- **The five lines (program 9 `train_head`):** `optimizer.zero_grad()` → `logits = model(images)` → `loss = criterion(logits, labels)` → `loss.backward()` → `optimizer.step()`. Worksheet L5's four moves: forward, loss, backward, update; `zero_grad` clears last step's gradients first, because PyTorch **adds** new gradients to old ones.
- **`nn.CrossEntropyLoss()`** takes raw logits (no softmax) and integer class labels (shape (N,)).
- **Run (ResNet18 frozen, 4-class head, 8 images 64×64, Adam lr 0.001, 5 steps, seed 42):** losses `[1.5592, 1.2042, 0.9536, 0.7847, 0.6756]`; loss dropped True; backbone weights unchanged True; BatchNorm running stats unchanged True; head unchanged False. Trainable = 512·4 + 4 = 2,052.
- **Why `model.eval()` for a frozen backbone:** `requires_grad = False` stops weight updates, but in `train()` mode every forward pass still updates BatchNorm's running mean and variance, **even inside `torch.no_grad()`**. The program proves it: one train-mode pass → "running stats unchanged after a train-mode pass: False". `eval()` makes BatchNorm use its stored statistics and switches Dropout off (worksheet L6: forget `eval()` and predictions wobble with batch composition).
- **`torch.no_grad()`** stops gradient bookkeeping (saves memory at inference). It does not switch BatchNorm mode; `eval()` does. You usually need both at test time.

### Sobel as a frozen conv layer

- **Plain meaning:** a conv layer IS a filter. Put the hand-made Sobel kernel (worksheet L3, the gradient step of Canny) into a Conv2d's weights and freeze it.
- **Program 10 (`sobel_conv`):** `nn.Conv2d(1, 2, kernel_size=3, padding=0, bias=False)`; inside `with torch.no_grad():` set `conv.weight[0, 0] = gx` (horizontal change Gx) and `conv.weight[1, 0] = gx.t()` (vertical change Gy, the transpose); then `conv.weight.requires_grad = False`.
- **Gx** = [[−1, 0, 1], [−2, 0, 2], [−1, 0, 1]]; **Gy** = Gxᵀ = [[−1, −2, −1], [0, 0, 0], [1, 2, 1]].
- **Outputs (32×32 image, right half bright):** weight **(2, 1, 3, 3)** = (out_ch, in_ch, k, k), trainable False; output **(1, 2, 30, 30)** (padding 0: 32 − 3 + 1); max |Gx| = **4.0** (1 + 2 + 1 across the step); max |Gy| = **0.0** (a vertical edge has no top-to-bottom change); edge columns **[14, 15]** (the step sits between input columns 15 and 16; output column j covers input columns j … j+2).
- **Why `torch.no_grad()` around the assignment:** the weight is a leaf tensor that requires a gradient; writing into it in place would be recorded by autograd and raise an error.

## Worked examples

### Program 1: conv_block(3, 64, 3) on 1×3×224×224 [Colab program 1]

1. Conv2d(3, 64, k = 3, s = 1, p = 1): side = ⌊(224 + 2 − 3)/1⌋ + 1 = 224. Shape (1, 64, 224, 224).
2. BatchNorm2d(64), ReLU: shape unchanged.
3. MaxPool2d(2): 224 / 2 = 112. **Output (1, 64, 112, 112).**
4. Parameters: conv 64·3·3·3 = 1,728 weights + 64 biases = 1,792. BN 2·64 = 128. ReLU, pool 0. **Total 1,920.**
- Why: each of the 64 filters is 3 deep (one 3×3 slice per input channel) and has one bias.
- Common slip: counting BN as 4·C (adding running mean and variance). Those are buffers, not parameters.
- Variation: `conv_block(3, 32, 5, padding=2)` on 1×3×64×64 → (1, 32, 32, 32); 32·3·25 + 32 = 2,432, + 64 = **2,496**.

### Program 2: double_conv_block(1, 32) on 1×1×128×128 [Colab program 2]

| Layer | Formula | Parameters |
|---|---|---|
| Conv2d(1, 32, 3, p = 1) | 32·1·9 + 32 | 320 |
| BatchNorm2d(32) | 2·32 | 64 |
| Conv2d(32, 32, 3, p = 1) | 32·32·9 + 32 | 9,248 |
| BatchNorm2d(32) | 2·32 | 64 |
| MaxPool2d(2) | 0 | 0 |
| **Total** | | **9,696** |

Shape: 128 → 128 → 128 → 64, so **(1, 32, 64, 64)**. Variation: `double_conv_block(3, 16)` on 1×3×128×128 → (1, 16, 64, 64), 448 + 32 + 2,320 + 32 = **2,832**.

### Program 3: SimpleVGG shape trace and count [Colab program 3]

| After | Shape | Layer parameters |
|---|---|---|
| conv1 (3→64) | [1, 64, 224, 224] | 64·3·9 + 64 = 1,792 |
| pool1 | [1, 64, 112, 112] | 0 |
| conv2 (64→128) | [1, 128, 112, 112] | 128·64·9 + 128 = 73,856 |
| pool2 | [1, 128, 56, 56] | 0 |
| conv3 (128→256) | [1, 256, 56, 56] | 256·128·9 + 256 = 295,168 |
| pool3 | [1, 256, 28, 28] | 0 |
| conv4 (256→512) | [1, 512, 28, 28] | 512·256·9 + 512 = 1,180,160 |
| pool4 | **[1, 512, 14, 14]** | 0 |

Total **1,550,976**. Bug variant: `conv2 = nn.Conv2d(32, 128, …)` → "Test Case 1 Failed: … expected input[1, 64, 224, 224] to have 32 channels, but got 64 channels instead" (the error text depends on where it breaks).

### Program 4: StridedNet sides and fc size [Colab program 4]

out_size(96, 3, 2, 1) = ⌊(96 + 2 − 3)/2⌋ + 1 = ⌊95/2⌋ + 1 = 47 + 1 = 48; then 24; then 12. Flatten: 64·12·12 = **9,216**. Shapes printed: (2, 16, 48, 48), (2, 32, 24, 24), (2, 64, 12, 12), (2, 9216), (2, 2). Parameters 448 + 4,640 + 18,496 + 18,434 = 42,018.

| IMG_SIZE | sides | fc in_features |
|---|---|---|
| 64 | [32, 16, 8] | 4,096 |
| 100 | [50, 25, 13] | 10,816 |
| 224 | [112, 56, 28] | 50,176 |

For 100: ⌊(25 + 2 − 3)/2⌋ + 1 = 12 + 1 = 13 (not 12: a stride-2 conv with p = 1 rounds odd sides up).

### Programs 5 and 6: trainable counts [Colab programs 5, 6]

- Freeze ResNet18, head 7 classes: 512·7 + 7 = **3,591**; total 11,180,103; 3,591 / 11,180,103 = **0.032%**.
- Head 10 classes: 512·10 + 10 = **5,130**. ResNet50, 4 classes: 2048·4 + 4 = **8,196**.
- Unfreeze layer4, 6 classes: 8,393,728 + 3,078 = **8,396,806** of 11,179,590 = **75.11%**. With 10 classes: 8,393,728 + 5,130 = **8,398,858**.

### Program 8: model size [Colab program 8]

size MB = params × 4 / 1024². MobileNetV2 with a 4-class head: 2,228,996 params (3,504,872 − 1,281,000 + 5,124) → ×4 / 1,048,576 = **8.5 MB**. 25,000,000 params → 100,000,000 bytes / 1,048,576 = **95.4 MB** FP32, **23.8 MB** INT8.

### Program 10: Sobel numbers [Colab program 10]

At output column 14 the 3×3 window covers input columns 14, 15, 16 = 0, 0, 1 in every row. Gx = (−1·0 + 0·0 + 1·1) + (−2·0 + 0·0 + 2·1) + (−1·0 + 0·0 + 1·1) = 1 + 2 + 1 = **4**. Column 15 covers 15, 16, 17 = 0, 1, 1 → (−1·0 + 0·1 + 1·1) + (−2·0 + 0·1 + 2·1) + (−1·0 + 0·1 + 1·1) = 4. Column 13 covers 13–15 = 0, 0, 0 → 0; column 16 covers 16–18 = 1, 1, 1 → (−1 + 1) + (−2 + 2) + (−1 + 1) = 0. So edges at **[14, 15]**. Every row is the same, so the vertical change Gy = 0.

## How it is asked

No portal question is code, but the instructor named this Colab as "all the important codes", and every program has a **write-the-function + printed-check** format. Expect four forms, probably mixed into Section A (MCQ) and a coding section:

1. **Predict the shape.** "What does `print(output.shape)` show?" Trace with the formula layer by layer. Twists: change padding to 0, stride to 2, IMG_SIZE to 100, or the channels.
2. **Count parameters / trainable parameters.** Conv, BN and Linear formulas; ResNet18 head 512, ResNet50 2048; layer4 8,393,728.
3. **Find the bug.** Head swapped before the freeze (trainable 0); `zero_grad` missing (gradients pile up); `nn.Linear(64*96*96, …)` (size mismatch, must be 64·12·12); second conv with in_channels ≠ out_channels of the first; `torch.flatten(x)` without `1`; `get_head(...) = new_head` (cannot assign to a call); no `model.eval()` with a frozen backbone (BatchNorm statistics drift); `super().__init__()` missing (AttributeError when assigning a layer).
4. **Write the function.** `conv_block`, `double_conv_block`, a `nn.Module` with `forward`, `out_size`, `count_trainable`, `freeze_and_swap`, `unfreeze_last_stage` with two learning rates, `get_head` / `replace_head`, `model_size_mb`, `train_head`, `sobel_conv`.

Related theory MCQs that were asked: Mid-sem Q20 (two 3×3 = 18 weights vs 25, same 5×5 receptive field), Mid-sem Q13 (600 unlike-ImageNet images → freeze early layers, fine-tune later layers + new head at a low learning rate), worksheet L6 MCQ 4 (no `model.eval()` → BatchNorm uses batch statistics and predictions vary with the batch).

## Exam recipe

1. **Shape:** write (N, C, H, W). For each layer: C becomes out_channels; H, W = ⌊(n + 2p − k)/s⌋ + 1; pool(2) halves (floor); BN, ReLU keep the shape; flatten(x, 1) → (N, C·H·W); Linear → (N, out).
2. **Count:** Conv = C_out·C_in·k·k + C_out (drop + C_out if `bias=False`); BN = 2·C; Linear = in·out + out; others 0. One line per layer, then add.
3. **Freeze and swap:** loop `requires_grad = False` → new `nn.Linear(old.in_features, n)` → optimizer on the head only. Trainable = in·n + n.
4. **Partial fine-tune:** freeze all → new head → unfreeze layer4 → param groups `[{layer4, LR/10}, {fc, LR}]`.
5. **Head path:** ResNet `.fc`; AlexNet/VGG `.classifier[6]`; EfficientNet/MobileNetV2 `.classifier[1]`; DenseNet `.classifier`.
6. **Size:** params × 4 / 1024² MB (FP32); INT8 ÷ 4.
7. **Train:** zero_grad → forward → loss → backward → step; `model.eval()` for a frozen backbone; inference under `torch.no_grad()`; `argmax(dim=1)`.
8. **Sobel:** Conv2d(1, 2, 3, padding=0, bias=False); weight shape (2, 1, 3, 3); set weights in `no_grad`; `requires_grad = False`; output side n − 2.

## Traps

- **Swapping the head before freezing** freezes the new head too → trainable 0. Fix: freeze first.
- **Counting BatchNorm as 4·C.** Running mean and variance are buffers; BN has 2·C parameters.
- **Forgetting the bias** (+ C_out) in Conv2d, or adding it when `bias=False` (the Sobel conv has 2·1·3·3 = 18 weights and no bias).
- **Second conv of a double block with in_channels = the block's input** instead of out_channels → channel mismatch error.
- **Typing the fc size by hand** (`64*96*96`) instead of computing the shrunken side (12) → shape mismatch.
- **`torch.flatten(x)`** flattens the batch too; use `torch.flatten(x, 1)` (or `x.view(x.size(0), -1)`).
- **Odd sides:** MaxPool2d(2) floors (25 → 12); a stride-2 conv with k = 3, p = 1 gives ⌊(25 − 1)/2⌋ + 1 = 13.
- **No `zero_grad()`** → gradients add up across steps and the steps grow wrong.
- **Softmax before CrossEntropyLoss** (it already applies log-softmax) or one-hot labels where class indices are expected.
- **`requires_grad = False` does not freeze BatchNorm statistics**; `model.eval()` does. `torch.no_grad()` does not switch modes either.
- **`get_head(model, arch) = new_head`** is invalid Python; assign to `model.fc` or `model.classifier[6]`.
- **DenseNet's classifier has no index**; `model.classifier[1]` on DenseNet fails.
- **Optimizer given `model.parameters()`** after freezing still works (frozen ones have no gradient) but the intended answer is `model.fc.parameters()`.

## Practice

1. `conv_block(3, 32, 5, padding=2)` on a 1×3×64×64 input. Output shape and parameter count?

<details><summary>Answer</summary>

Conv: ⌊(64 + 4 − 5)/1⌋ + 1 = 64; pool → 32. Shape **(1, 32, 32, 32)**. Parameters: 32·3·5·5 + 32 = 2,432; BN 64; total **2,496**.

</details>

2. StridedNet with IMG_SIZE = 100. What are the three sides and the fc in_features?

<details><summary>Answer</summary>

⌊(100 + 2 − 3)/2⌋ + 1 = 50; ⌊(50 − 1)/2⌋ + 1 = 25; ⌊(25 − 1)/2⌋ + 1 = 13. Sides **[50, 25, 13]**; fc in_features 64·13·13 = **10,816**.

</details>

3. Find the bug, and say what `count_trainable(model)` prints:

        model = models.resnet18(weights=None)
        model.fc = nn.Linear(model.fc.in_features, 7)
        for param in model.parameters():
            param.requires_grad = False

<details><summary>Answer</summary>

The head is swapped before the freeze loop, so the loop freezes the new head too. It prints **0**, and the optimizer has nothing to train. Fix: freeze first, then create the head (trainable 3,591).

</details>

4. ResNet18, freeze all, unfreeze `layer4`, new head for 10 classes. Trainable count? Write the optimizer with LR/10 for layer4 and LR for the head.

<details><summary>Answer</summary>

8,393,728 + 512·10 + 10 = **8,398,858**.

    optimizer = optim.Adam([
        {"params": model.layer4.parameters(), "lr": LR / 10},
        {"params": model.fc.parameters(), "lr": LR},
    ])

</details>

5. Write `get_head(model, arch)` for resnet50, vgg16, mobilenet_v2 and densenet121, and give each head's in_features.

<details><summary>Answer</summary>

    def get_head(model, arch):
        if arch == "resnet50":
            return model.fc              # 2048
        elif arch == "vgg16":
            return model.classifier[6]   # 4096
        elif arch == "mobilenet_v2":
            return model.classifier[1]   # 1280
        elif arch == "densenet121":
            return model.classifier      # 1024, no index

</details>

6. The Sobel conv of program 10 is applied to a 1×1×64×64 image with `padding=1` instead of 0. Output shape? How many parameters does the conv have, and how many are trainable?

<details><summary>Answer</summary>

⌊(64 + 2 − 3)/1⌋ + 1 = 64, so **(1, 2, 64, 64)**. Parameters 2·1·3·3 = **18** (no bias); trainable **0**.

</details>

## One-day revision

- **Shapes:** (N, C, H, W). side = ⌊(n + 2p − k)/s⌋ + 1. k3 p1 s1 keeps; pool(2) halves (floor); k3 p1 s2 halves (rounds odd up); k3 p0 → n − 2.
- **Counts:** Conv C_out·C_in·k·k + C_out; BN 2C (running mean/var are buffers); Linear in·out + out; ReLU, pool, flatten, dropout 0.
- **P1** conv_block(3, 64, 3) on 224 → (1, 64, 112, 112), 1,792 + 128 = 1,920. **P2** double_conv_block(1, 32) on 128 → (1, 32, 64, 64), 9,696; two 3×3 18,432 vs one 5×5 25,600 (18 vs 25 per channel pair, Mid-sem Q20).
- **P3** SimpleVGG 224 → [1, 512, 14, 14], 1,550,976 params; `super().__init__()` first; channel chain must match. **P4** StridedNet 96 → 48 → 24 → 12; flatten(x, 1) → (2, 9216); fc size computed.
- **P5** freeze → swap: ResNet18 7 classes 3,591 of 11,180,103 (0.032%); ResNet50 4 classes 8,196. Optimizer on `model.fc.parameters()`. **P6** + layer4 (8,393,728): 8,396,806 (75.11%); LRs [0.0001, 0.001].
- **P7/P8** heads: ResNet `.fc` (512 / 2048), AlexNet/VGG `.classifier[6]` (4096), EfficientNet/MobileNetV2 `.classifier[1]` (1280), DenseNet `.classifier` (1024). AdaptiveAvgPool lets small inputs pass. Size = params·4/1024² MB: MobileNetV2 8.5 MB is the only one ≤ 20 MB.
- **P9** zero_grad → forward → loss → backward → step; CrossEntropyLoss on logits + integer labels; losses fall 1.5592 → 0.6756; `eval()` keeps BN statistics fixed; `no_grad` does not.
- **P10** Sobel conv weight (2, 1, 3, 3), output (1, 2, 30, 30), max Gx 4, Gy 0, edges [14, 15].

## Two-hour revision

- side = ⌊(n + 2p − k)/s⌋ + 1; Conv C_out·C_in·k·k + C_out; BN 2C; Linear in·out + out.
- 224 → 112 (P1, 1,920 params); 128 → 64 (P2, 9,696); 224 → 14 with 512 channels (P3); 96 → 48 → 24 → 12, fc 9,216 (P4).
- Freeze first, then swap: 3,591 (ResNet18, 7), 5,130 (10), 8,196 (ResNet50, 4); + layer4 8,396,806 (6 classes).
- Heads: fc / classifier[6] / classifier[1] / classifier. Size = params × 4 / 1024².
- Loop: zero_grad, forward, loss, backward, step. `eval()` for BN, `no_grad()` for memory.
- Sobel: (2, 1, 3, 3) weight, 32 → 30, Gx max 4.

## Thirty-minute revision

- ⌊(n + 2p − k)/s⌋ + 1. Pool halves. Flatten(x, 1).
- Conv = C_out·C_in·k² + C_out; BN = 2C; Linear = in·out + out.
- P1 1,920 · P2 9,696 · P3 [1, 512, 14, 14] · P4 9,216.
- Freeze FIRST, then new head: ResNet18 → 512·n + n.
- layer4 = 8,393,728; LRs LR/10 and LR.
- ResNet .fc · AlexNet/VGG .classifier[6] · EfficientNet/MobileNet .classifier[1] · DenseNet .classifier.
- MB = params × 4 / 1024²; INT8 ÷ 4.
- zero_grad → forward → loss → backward → step; eval() freezes BN stats.
- Sobel conv: weight (2, 1, 3, 3), output 30×30, Gx max 4.
