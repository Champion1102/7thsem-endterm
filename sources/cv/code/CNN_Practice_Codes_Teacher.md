# Teacher's Colab: "CNN_Practice_Codes" (10 programs), with verified outputs

Source: https://colab.research.google.com/drive/16kiNwBZoC_upssWJAut9PZqNLBaGsRq3 (read on 2026-12-14).
Every output below comes from actually running the code (torch + torchvision, CPU). The original code is kept as-is. My notes are marked 💡.

**What this tells us about the coding section:** it's all PyTorch CNN-building. Every program has one function to write plus printed checks (shapes, parameter counts, trainable counts). Program 3 even contains a "Test Case 1 Passed" checker. **So expect "complete this function so the test case passes / predict the printed shape or count."**
The earlier link (`1cTny8…`) was a different notebook and is still locked. If it's the "19 codes" one, it still needs to be opened with your college account.

## Formulas you need for every program
- Conv2d output side = ⌊(n + 2p − k)/s⌋ + 1. With `padding = k//2` and stride 1, the size stays the same. `MaxPool2d(2)` halves it (floor).
- Conv2d params = C_out·C_in·k·k + C_out (bias). BatchNorm2d params = 2·C (γ, β; running mean/var are buffers, not params). ReLU and MaxPool have 0.
- Linear params = in·out + out. Flatten size = C·H·W.
- FP32 model size (MB) = params × 4 / 1024².
- Head location: **resnet → `.fc`** | **alexnet / vgg16 / vgg11_bn → `.classifier[6]`** | **efficientnet_b0 / mobilenet_v2 → `.classifier[1]`** | **densenet121 → `.classifier`** (a single Linear, no index).
- `in_features` of the head: resnet18/34 = 512, resnet50 = 2048, alexnet/vgg = 4096, efficientnet_b0 / mobilenet_v2 = 1280, densenet121 = 1024.

---

## 1. Custom CNN block: Conv → BatchNorm → ReLU → MaxPool
```python
import torch
import torch.nn as nn
from torchsummary import summary

def conv_block(in_channels, out_channels, kernel_size, stride=1, padding=1):
    return nn.Sequential(
        nn.Conv2d(in_channels, out_channels, kernel_size, stride, padding),
        nn.BatchNorm2d(out_channels),
        nn.ReLU(),
        nn.MaxPool2d(2),  # 2x2 window, stride 2
    )

block = conv_block(3, 64, 3)
print(block)
dummy_input = torch.randn(1, 3, 224, 224)
output = block(dummy_input)
print(str(output.shape))
a = summary(block, (3, 224, 224))
```
**Output:** `torch.Size([1, 64, 112, 112])`. Params: conv 64·3·3·3 + 64 = 1,792, plus BN 128, = **1,920**.
💡 Order is Conv → BN → ReLU → Pool. The conv keeps 224 (k=3, p=1); the pool halves it to 112.

## 2. Double conv block (VGG style)
```python
IN_CH, OUT_CH, KERNEL, IMG_SIZE = 1, 32, 3, 128

def double_conv_block(in_channels, out_channels, kernel_size=3):
    padding = kernel_size // 2  # keeps height and width for any odd kernel
    return nn.Sequential(
        nn.Conv2d(in_channels, out_channels, kernel_size, padding=padding),
        nn.BatchNorm2d(out_channels),
        nn.ReLU(),
        nn.Conv2d(out_channels, out_channels, kernel_size, padding=padding),
        nn.BatchNorm2d(out_channels),
        nn.ReLU(),
        nn.MaxPool2d(2),
    )

torch.manual_seed(42)
xray = torch.randn(1, IN_CH, IMG_SIZE, IMG_SIZE)
block2 = double_conv_block(IN_CH, OUT_CH, KERNEL)
out2 = block2(xray)
n_params = sum(p.numel() for p in block2.parameters())
print(block2)
print("output:", tuple(out2.shape), "| parameters:", n_params)
two_3x3 = 2 * (OUT_CH * OUT_CH * 3 * 3)
one_5x5 = OUT_CH * OUT_CH * 5 * 5
print("two 3x3:", two_3x3, "| one 5x5:", one_5x5)
```
**Output:** `output: (1, 32, 64, 64) | parameters: 9696` and `two 3x3: 18432 | one 5x5: 25600`.
💡 9696 = (1·32·9+32) + 64 + (32·32·9+32) + 64 = 320 + 64 + 9248 + 64. The second conv's in_channels = out_channels. Two 3×3 layers cover the same 5×5 field with fewer weights (also a Mid Sem Q20).

## 3. VGG-like architecture and shape tracing
```python
class SimpleVGG(nn.Module):
    def __init__(self):
        super(SimpleVGG, self).__init__()
        self.conv1 = nn.Conv2d(3, 64, kernel_size=3, padding=1)
        self.pool1 = nn.MaxPool2d(2, 2)
        self.conv2 = nn.Conv2d(64, 128, kernel_size=3, padding=1)
        self.pool2 = nn.MaxPool2d(2, 2)
        self.conv3 = nn.Conv2d(128, 256, kernel_size=3, padding=1)
        self.pool3 = nn.MaxPool2d(2, 2)
        self.conv4 = nn.Conv2d(256, 512, kernel_size=3, padding=1)
        self.pool4 = nn.MaxPool2d(2, 2)

    def forward(self, x):
        x = self.conv1(x); print(f"After conv1: {x.shape}")
        x = self.pool1(x); print(f"After pool1: {x.shape}")
        x = self.conv2(x); print(f"After conv2: {x.shape}")
        x = self.pool2(x); print(f"After pool2: {x.shape}")
        x = self.conv3(x); print(f"After conv3: {x.shape}")
        x = self.pool3(x); print(f"After pool3: {x.shape}")
        x = self.conv4(x); print(f"After conv4: {x.shape}")
        x = self.pool4(x); print(f"After pool4: {x.shape}")
        return x

sample_image = torch.randn(1, 3, 224, 224)
model = SimpleVGG()
output = model(sample_image)

def test_model_instantiation():
    try:
        model = SimpleVGG()
        sample_image = torch.randn(1, 3, 224, 224)
        model(sample_image)
        result = "Test Case 1 Passed: Model forward pass successful!"
    except Exception as e:
        result = f"Test Case 1 Failed: {str(e)}"
    return str(result)

print(test_model_instantiation())
```
**Output:** conv1 [1,64,224,224] → pool1 [1,64,112,112] → conv2 [1,128,112,112] → pool2 [1,128,56,56] → conv3 [1,256,56,56] → pool3 [1,256,28,28] → conv4 [1,512,28,28] → pool4 **[1,512,14,14]**, then "Test Case 1 Passed…". Total params 1,550,976.
💡 The test only fails if the channel chain breaks (e.g. conv2 declared with in=32 instead of 64). Always `super().__init__()` first.

## 4. Strided convolutions and the output-size formula
```python
NUM_CLASSES, N_IMAGES, IMG_SIZE = 2, 2, 96

def out_size(n, k, s, p):
    return (n + 2 * p - k) // s + 1

class StridedNet(nn.Module):
    def __init__(self, img_size, num_classes):
        super().__init__()
        self.conv1 = nn.Conv2d(3, 16, kernel_size=3, stride=2, padding=1)
        self.conv2 = nn.Conv2d(16, 32, kernel_size=3, stride=2, padding=1)
        self.conv3 = nn.Conv2d(32, 64, kernel_size=3, stride=2, padding=1)
        side = img_size
        for _ in range(3):
            side = out_size(side, 3, 2, 1)
        self.fc = nn.Linear(64 * side * side, num_classes)  # head size computed, never typed

    def forward(self, x):
        self.shapes = []
        for conv in [self.conv1, self.conv2, self.conv3]:
            x = torch.relu(conv(x))
            self.shapes.append(tuple(x.shape))
        x = torch.flatten(x, 1)
        self.shapes.append(tuple(x.shape))
        x = self.fc(x)
        self.shapes.append(tuple(x.shape))
        return x

torch.manual_seed(42)
images = torch.randn(N_IMAGES, 3, IMG_SIZE, IMG_SIZE)
model = StridedNet(IMG_SIZE, NUM_CLASSES)
logits = model(images)
for s in model.shapes:
    print(s)
predicted_sides = []
side = IMG_SIZE
for _ in range(3):
    side = out_size(side, 3, 2, 1)
    predicted_sides.append(side)
print("predicted sides:", predicted_sides)
```
**Output:** (2,16,48,48), (2,32,24,24), (2,64,12,12), **(2,9216)**, (2,2); `predicted sides: [48, 24, 12]`.
💡 `torch.flatten(x, 1)` keeps the batch dimension. The fc input is 64·12·12 = 9216. A stride-2 conv replaces pooling.

## 5. Transfer learning: freeze ResNet18 and replace the head
```python
from torch import nn, optim
from torchvision import models
NUM_CLASSES, LR, N_IMAGES, IMG_SIZE = 7, 0.0005, 3, 96
torch.manual_seed(42)
model = models.resnet18(weights=None)  # in a real project: weights="DEFAULT"
images = torch.randn(N_IMAGES, 3, IMG_SIZE, IMG_SIZE)

def count_trainable(net):
    return sum(p.numel() for p in net.parameters() if p.requires_grad)

print("trainable before freezing:", count_trainable(model))

def freeze_and_swap(net, num_classes):
    for param in net.parameters():          # 1. freeze everything first
        param.requires_grad = False
    net.fc = nn.Linear(net.fc.in_features, num_classes)  # 2. new head, trainable by default
    return net

model = freeze_and_swap(model, NUM_CLASSES)
print("new head:", model.fc)
trainable = count_trainable(model)
total = sum(p.numel() for p in model.parameters())
percent = 100 * trainable / total
print(f"trainable: {trainable:,} of {total:,} ({percent:.3f}%)")
optimizer = optim.Adam(model.fc.parameters(), lr=LR)
model.eval()
with torch.no_grad():
    logits = model(images)
predicted = logits.argmax(dim=1).tolist()
print(logits.shape, predicted)
wide_net = freeze_and_swap(models.resnet50(weights=None), 4)
print("ResNet50 head:", wide_net.fc, "| trainable:", count_trainable(wide_net))
```
**Output:** before 11,689,512 → head `Linear(512→7)` → `trainable: 3,591 of 11,180,103 (0.032%)` → `torch.Size([3, 7])` → ResNet50 head `Linear(2048→4)`, trainable **8196**.
💡 **Freeze FIRST, then swap.** The new layer is created after freezing, so it's trainable. Swap first and you'd freeze your new head too (trainable = 0: a classic "find the bug" question). 3591 = 512·7 + 7. Pass only `model.fc.parameters()` to the optimizer.

## 6. Partial fine-tuning: unfreeze the last stage
```python
NUM_CLASSES, LR = 6, 0.001
model = models.resnet18(weights=None)

def unfreeze_last_stage(net, num_classes):
    for param in net.parameters():           # 1. freeze everything
        param.requires_grad = False
    net.fc = nn.Linear(net.fc.in_features, num_classes)  # 2. new head
    for param in net.layer4.parameters():    # 3. unfreeze the last stage
        param.requires_grad = True
    return net

model = unfreeze_last_stage(model, NUM_CLASSES)
# ... count_trainable / percent as before
print("trainable parts:", sorted({name.split(".")[0] for name, p in model.named_parameters() if p.requires_grad}))
optimizer = optim.Adam([
    {"params": model.layer4.parameters(), "lr": LR / 10},  # pretrained stage learns slowly
    {"params": model.fc.parameters(), "lr": LR},           # new head learns fast
])
print("learning rates:", [group["lr"] for group in optimizer.param_groups])
```
**Output:** `trainable: 8,396,806 of 11,179,590 (75.11%)`, `trainable parts: ['fc', 'layer4']`, `learning rates: [0.0001, 0.001]`.
💡 ResNet stages are `conv1, bn1, layer1…layer4, fc`, and layer4 alone holds 8,393,728 params. Use **discriminative LRs**: the pretrained part gets LR/10 and the new head the full LR (worksheet L6: "freeze early, fine-tune later + head at a low LR").

## 7. Find and replace the head: AlexNet, VGG16, ResNet18, EfficientNet-B0
```python
ARCHS = ["alexnet", "vgg16", "resnet18", "efficientnet_b0"]
NUM_CLASSES = {"alexnet": 8, "vgg16": 3, "resnet18": 10, "efficientnet_b0": 6}

def get_head(model, arch):
    if arch == "alexnet" or arch == "vgg16":
        return model.classifier[6]
    elif arch == "resnet18":
        return model.fc
    elif arch == "efficientnet_b0":
        return model.classifier[1]

def replace_head(model, arch, num_classes):
    for param in model.parameters():
        param.requires_grad = False
    new_head = nn.Linear(get_head(model, arch).in_features, num_classes)
    if arch == "alexnet" or arch == "vgg16":
        model.classifier[6] = new_head
    elif arch == "resnet18":
        model.fc = new_head
    elif arch == "efficientnet_b0":
        model.classifier[1] = new_head
    return model
# then: nets[arch].eval(); with torch.no_grad(): outputs[arch] = nets[arch](images)  # images 3x3x80x80
```
**Output:** old heads are Linear(4096→1000), Linear(4096→1000), Linear(512→1000), Linear(1280→1000). After the swap the outputs are **(3,8), (3,3), (3,10), (3,6)**.
💡 Why does AlexNet/VGG work on 80×80 input? Because of `AdaptiveAvgPool2d` before the classifier. `classifier[0]` in VGG/AlexNet is Dropout, so index 6 is the last Linear. In EfficientNet, `classifier[0]` is Dropout and `[1]` is the Linear. **You can't assign `get_head(...) = new_head`; you have to assign to the attribute or index.**

## 8. More heads + model size: MobileNetV2, DenseNet121, ResNet34, VGG11-BN
```python
ARCHS = ["mobilenet_v2", "densenet121", "resnet34", "vgg11_bn"]
NUM_CLASSES = {"mobilenet_v2": 4, "densenet121": 5, "resnet34": 3, "vgg11_bn": 2}
N_IMAGES, IMG_SIZE, BUDGET_MB = 2, 64, 20

def get_head(model, arch):
    if arch == "mobilenet_v2":   return model.classifier[1]
    elif arch == "densenet121":  return model.classifier  # a single Linear, no index
    elif arch == "resnet34":     return model.fc
    elif arch == "vgg11_bn":     return model.classifier[6]

# replace_head: same pattern as program 7 (densenet: model.classifier = new_head)

def model_size_mb(net):
    return sum(p.numel() for p in net.parameters()) * 4 / 1024 ** 2  # float32 = 4 bytes

fits = [a for a in ARCHS if model_size_mb(nets[a]) <= BUDGET_MB]
smallest = min(ARCHS, key=lambda a: model_size_mb(nets[a]))
```
**Output (after swap):** mobilenet_v2 **8.5 MB**, densenet121 26.5 MB, resnet34 81.2 MB, vgg11_bn 491.3 MB. Outputs (2,4), (2,5), (2,3), (2,2). `fits the budget: ['mobilenet_v2'] | smallest: mobilenet_v2`.
💡 Size = params × 4 bytes (FP32). INT8 quantization makes it ×1, i.e. 4× smaller (L19). MobileNet is small because of depthwise-separable convs.

## 9. Train only the head of a frozen ResNet18
```python
NUM_CLASSES, N_IMAGES, IMG_SIZE, STEPS, LR = 4, 8, 64, 5, 0.001
torch.manual_seed(42)
model = models.resnet18(weights=None)
for param in model.parameters():
    param.requires_grad = False
model.fc = nn.Linear(model.fc.in_features, NUM_CLASSES)
images = torch.randn(N_IMAGES, 3, IMG_SIZE, IMG_SIZE)
labels = torch.randint(0, NUM_CLASSES, (N_IMAGES,))
conv_before = model.conv1.weight.clone()
bn_mean_before = model.bn1.running_mean.clone()
head_before = model.fc.weight.clone()

def train_head(model, images, labels, steps, lr):
    optimizer = optim.Adam(model.fc.parameters(), lr=lr)
    criterion = nn.CrossEntropyLoss()
    model.eval()  # frozen backbone: keep BatchNorm running stats fixed
    losses = []
    for _ in range(steps):
        optimizer.zero_grad()
        logits = model(images)            # forward
        loss = criterion(logits, labels)  # loss
        loss.backward()                   # backward
        optimizer.step()                  # update (only the head has gradients)
        losses.append(loss.item())
    return losses

losses = train_head(model, images, labels, STEPS, LR)
# checks...
model.train()
with torch.no_grad():
    model(images)
model.eval()
```
**Output:** `losses: [1.5592, 1.2042, 0.9536, 0.7847, 0.6756]`, `loss dropped: True`, `backbone weights unchanged: True`, `BatchNorm running stats unchanged: True`, `head unchanged: False`, `…after a train-mode pass: False`.
💡 The **5-line training loop** is zero_grad → forward → loss → backward → step. Memorise it. `requires_grad=False` does NOT freeze BatchNorm running statistics: in `train()` mode they still update even under `no_grad`. That's why the code calls `model.eval()` for a frozen backbone. `CrossEntropyLoss` takes raw logits plus integer labels (no softmax).

## 10. Sobel edge detection as a frozen conv layer
```python
IMG_SIZE = 32
image = torch.zeros(1, 1, IMG_SIZE, IMG_SIZE)
image[..., IMG_SIZE // 2:] = 1.0  # bright right half: one vertical edge in the middle

def sobel_conv():
    gx = torch.tensor([[-1., 0., 1.],
                       [-2., 0., 2.],
                       [-1., 0., 1.]])
    conv = nn.Conv2d(1, 2, kernel_size=3, padding=0, bias=False)
    with torch.no_grad():
        conv.weight[0, 0] = gx      # channel 0: horizontal gradient Gx
        conv.weight[1, 0] = gx.t()  # channel 1: vertical gradient Gy
    conv.weight.requires_grad = False
    return conv

sobel = sobel_conv()
with torch.no_grad():
    grads = sobel(image)
gx, gy = grads[0, 0], grads[0, 1]
magnitude = torch.sqrt(gx ** 2 + gy ** 2)
edge_cols = torch.nonzero(magnitude[0] > 0).flatten().tolist()
```
**Output:** `weight: (2, 1, 3, 3) | trainable: False`, `output: (1, 2, 30, 30)`, `max |Gx|: 4.0 | max |Gy|: 0.0`, `edge columns: [14, 15]`.
💡 Weight shape is (out_ch, in_ch, k, k). With padding 0, 32 → 30. Max Gx = 1+2+1 = 4, and Gy = 0 because the edge is vertical. The edge sits at input cols 15|16, so output cols 14 and 15 see it. Gy = Gxᵀ. This links Canny (L3) to CNNs: a conv layer IS a filter.

---

## Practice variations (all answers verified by running them)
1. `conv_block(3, 32, 5, padding=2)` on a 1×3×64×64 input. Output shape? Params? → **(1,32,32,32); 2496** (conv 2432 + BN 64)
2. `double_conv_block(3, 16)` on 1×3×128×128 → **(1,16,64,64); 2832**
3. StridedNet with IMG_SIZE 64 / 100 / 224. Sides and fc in_features? → **[32,16,8], 4096** · **[50,25,13], 10816** · **[112,56,28], 50176**
4. ResNet18 frozen, new head with 10 classes. Trainable params? → **5130** (512·10+10)
5. Same, with layer4 also unfrozen → **8,398,858** (layer4 has 8,393,728)
6. **Find the bug:** `net.fc = nn.Linear(...)` placed *before* the freeze loop → the head is frozen too, trainable = 0, and the optimizer has nothing to train.
7. **Find the bug:** a training loop without `optimizer.zero_grad()` → gradients accumulate across steps.
8. **Find the bug:** `self.fc = nn.Linear(64*96*96, …)` in StridedNet → shape mismatch; it must be 64·12·12.
9. Write `get_head` / `replace_head` for any architecture in the table at the top. This is the most likely "write the function" question.
10. FP32 model with 25M params → 95.4 MB; INT8 → 23.8 MB.

## Memorise-from-scratch checklist
- [ ] conv_block / double_conv_block (`nn.Sequential`, `padding=k//2`)
- [ ] An nn.Module class: `__init__` with `super().__init__()`, plus `forward`
- [ ] `out_size` formula + `torch.flatten(x, 1)` + computing the fc size
- [ ] `count_trainable` one-liner
- [ ] freeze → swap head (all 8 architectures' head paths)
- [ ] unfreeze layer4 + optimizer param groups with two LRs
- [ ] The 5-step training loop + `model.eval()` / `torch.no_grad()` at inference + `argmax(dim=1)`
- [ ] `model_size_mb`
- [ ] Sobel kernel in a conv layer (weight shape, `with torch.no_grad()` assignment, `requires_grad=False`)
