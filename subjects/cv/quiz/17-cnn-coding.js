// Block 17 · Coding: the instructor's CNN practice codes (10 PyTorch programs).
// Every number below was produced by running the code (torch + torchvision, CPU), 2026-12-14.
window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-17-01', block: '17', topic: 'Conv–BatchNorm–ReLU–MaxPool blocks and parameter counts', skill: 'produce', type: 'mcq',
    prompt: 'Mid-sem Q20 (as recorded on the portal): a VGG-style network uses two stacked 3×3 conv layers instead of one 5×5 layer. Per input–output channel pair, compare the weights and the receptive field.',
    options: ['18 vs 25 weights; the same 5×5 receptive field', '18 vs 25 weights; the two 3×3 layers see only a 3×3 field', '9 vs 25 weights; the same 5×5 receptive field', '18 vs 25 weights; the 5×5 layer sees a 7×7 field'],
    answer: 0,
    why: 'Each 3×3 layer has 9 weights per channel pair, so two have 2·9 = 18, against 5·5 = 25 for one 5×5 layer. A pixel after the second 3×3 layer depends on a 3×3 patch of the first layer\'s output, each of which depends on a 3×3 patch of the input: 5×5 in total. Program 2 prints the same idea for 32→32 channels: 18,432 vs 25,600.',
    wrong: { 1: 'Stacking widens the view: the second layer looks at outputs that already each saw 3×3, so the field grows to 5×5.', 2: '9 is one 3×3 layer; there are two layers, so 18.', 3: 'One 5×5 layer sees exactly a 5×5 patch; 7×7 would need three stacked 3×3 layers.' },
    source: 'Mid-sem Q20'
  },
  {
    id: 'cv-17-02', block: '17', topic: 'Freezing a backbone and replacing the head', skill: 'recognize', type: 'mcq',
    prompt: 'Mid-sem Q13 / L6 worksheet MCQ 1: You have 600 labelled images of manufacturing defects. The defect textures look nothing like ImageNet photos. According to the worksheet\'s transfer-learning table, which strategy is correct?',
    options: ['Freeze the entire backbone and train only a new classifier head', 'Fine-tune all layers at the same learning rate used for training from scratch', 'Freeze early layers, fine-tune later layers plus the new head at a low learning rate', 'Discard the pretrained weights and train from scratch on the 600 images'],
    answer: 2,
    why: 'Small data + a domain unlike ImageNet: early layers (edges, textures) still transfer, but the later layers must adapt. That is exactly program 6: freeze everything, new head, unfreeze layer4, and give layer4 a low learning rate (LR/10).',
    wrong: { 0: 'Freezing everything (program 5) suits a small dataset that looks like ImageNet; here the late features do not fit the defects.', 1: 'A from-scratch learning rate on 600 images wrecks the pretrained features.', 3: '600 images are far too few to learn a CNN from zero; this is the failure the worksheet opens with.' },
    source: 'Mid-sem Q13; L6 worksheet MCQ 1'
  },
  {
    id: 'cv-17-03', block: '17', topic: 'The training loop and BatchNorm in eval mode', skill: 'explain', type: 'mcq',
    prompt: 'L6 worksheet MCQ 4: Batch normalisation is used during training but <code>model.eval()</code> is never called at inference. What goes wrong and why?',
    options: ['The model runs faster but produces slightly lower accuracy because normalisation adds useful noise during training', 'Gradients are computed during inference, wasting memory but not affecting predictions', 'Skip connections are disabled because BN gates the residual path at test time', 'BN keeps using the current mini-batch statistics instead of stored running averages, so predictions vary with batch composition'],
    answer: 3,
    why: 'In train mode BatchNorm normalises with the current batch\'s mean and variance (and keeps updating its running averages). eval() switches it to the stored running statistics, so the same image always gets the same prediction. Program 9 calls model.eval() for exactly this reason.',
    wrong: { 0: 'Forgetting eval() does not speed anything up; the effect is unstable predictions.', 1: 'That describes forgetting torch.no_grad(), which costs memory but does not change BatchNorm\'s mode.', 2: 'BatchNorm and skip connections are independent; BN never gates the residual path.' },
    source: 'L6 worksheet MCQ 4'
  },
  {
    id: 'cv-17-04', block: '17', topic: 'Conv–BatchNorm–ReLU–MaxPool blocks and parameter counts', skill: 'produce', type: 'input',
    prompt: 'Program 1: <pre>def conv_block(in_channels, out_channels, kernel_size, stride=1, padding=1):\n    return nn.Sequential(\n        nn.Conv2d(in_channels, out_channels, kernel_size, stride, padding),\n        nn.BatchNorm2d(out_channels), nn.ReLU(), nn.MaxPool2d(2))\nblock = conv_block(3, 64, 3)</pre>How many parameters does <code>block</code> have? Type a number.',
    accept: ['1920', '1,920'],
    why: 'Conv2d: 64·3·3·3 weights + 64 biases = 1,792. BatchNorm2d(64): a scale γ and a shift β per channel = 128 (its running mean and variance are buffers, not parameters). ReLU and MaxPool have none. 1,792 + 128 = 1,920.',
    source: 'Instructor\'s Colab, program 1'
  },
  {
    id: 'cv-17-05', block: '17', topic: 'Shape tracing and the output-size formula', skill: 'produce', type: 'input',
    prompt: 'Using program 1\'s <code>conv_block</code>, <code>conv_block(3, 32, 5, padding=2)</code> receives <code>torch.randn(1, 3, 64, 64)</code>. What is the output height (= width)? Type a number.',
    accept: ['32'],
    why: 'Conv: ⌊(64 + 2·2 − 5)/1⌋ + 1 = 64, so k = 5 with padding 2 keeps the size. MaxPool2d(2) halves it to 32. Output (1, 32, 32, 32), with 32·3·25 + 32 + 64 = 2,496 parameters.',
    source: 'Instructor\'s Colab, practice variation 1'
  },
  {
    id: 'cv-17-06', block: '17', topic: 'Conv–BatchNorm–ReLU–MaxPool blocks and parameter counts', skill: 'produce', type: 'input',
    prompt: 'Program 2: <pre>def double_conv_block(in_channels, out_channels, kernel_size=3):\n    padding = kernel_size // 2\n    return nn.Sequential(\n        nn.Conv2d(in_channels, out_channels, kernel_size, padding=padding),\n        nn.BatchNorm2d(out_channels), nn.ReLU(),\n        nn.Conv2d(out_channels, out_channels, kernel_size, padding=padding),\n        nn.BatchNorm2d(out_channels), nn.ReLU(),\n        nn.MaxPool2d(2))\nblock2 = double_conv_block(1, 32, 3)</pre>What does <code>sum(p.numel() for p in block2.parameters())</code> print? Type a number.',
    accept: ['9696', '9,696'],
    why: 'Conv(1→32): 32·1·9 + 32 = 320. BN(32): 64. Conv(32→32): 32·32·9 + 32 = 9,248. BN(32): 64. Total 320 + 64 + 9,248 + 64 = 9,696. Note the second conv\'s in_channels is out_channels (32), not 1.',
    source: 'Instructor\'s Colab, program 2'
  },
  {
    id: 'cv-17-07', block: '17', topic: 'Shape tracing and the output-size formula', skill: 'produce', type: 'mcq',
    prompt: 'Program 3: SimpleVGG has four pairs of <code>nn.Conv2d(c_in, c_out, kernel_size=3, padding=1)</code> + <code>nn.MaxPool2d(2, 2)</code>, with channels 3 → 64 → 128 → 256 → 512. What does the last line, <code>After pool4</code>, print for a 1×3×224×224 input?',
    options: ['torch.Size([1, 512, 14, 14])', 'torch.Size([1, 512, 28, 28])', 'torch.Size([1, 512, 7, 7])', 'torch.Size([1, 256, 14, 14])'],
    answer: 0,
    why: 'Each conv (k 3, p 1) keeps the side; each pool halves it: 224 → 112 → 56 → 28 → 14. Channels end at conv4\'s 512. So [1, 512, 14, 14].',
    wrong: { 1: '[1, 512, 28, 28] is after conv4, before pool4 halves it.', 2: '7×7 would need a fifth pool (that is real VGG16, not this 4-stage model).', 3: 'conv4 outputs 512 channels; 256 is conv3.' },
    source: 'Instructor\'s Colab, program 3'
  },
  {
    id: 'cv-17-08', block: '17', topic: 'Shape tracing and the output-size formula', skill: 'produce', type: 'input',
    prompt: 'Program 4: <pre>def out_size(n, k, s, p):\n    return (n + 2 * p - k) // s + 1\n# three convs, each kernel_size=3, stride=2, padding=1, last one has 64 channels\nself.fc = nn.Linear(64 * side * side, num_classes)</pre>With <code>IMG_SIZE = 100</code>, what is <code>64 * side * side</code> (the fc in_features)? Type a number.',
    accept: ['10816', '10,816'],
    why: 'out_size(100) = ⌊99/2⌋ + 1 = 50; out_size(50) = ⌊49/2⌋ + 1 = 25; out_size(25) = ⌊24/2⌋ + 1 = 13. A stride-2 conv with padding 1 rounds an odd side up (13, not 12). 64·13·13 = 10,816.',
    source: 'Instructor\'s Colab, practice variation 3'
  },
  {
    id: 'cv-17-09', block: '17', topic: 'Shape tracing and the output-size formula', skill: 'recognize', type: 'mcq',
    prompt: 'Find the bug. In StridedNet (input 2×3×96×96, three stride-2 convs, last one 64 channels) a student writes <pre>self.fc = nn.Linear(64 * 96 * 96, num_classes)\n...\nx = torch.flatten(x, 1)\nx = self.fc(x)</pre>What happens?',
    options: ['A shape-mismatch error: the flattened tensor is (2, 9216) but fc expects 589,824 inputs', 'It runs, but the output is (2, 589824)', 'It runs correctly, because flatten adapts to the Linear layer', 'An error because flatten(x, 1) also flattens the batch'],
    answer: 0,
    why: 'Three stride-2 convs shrink 96 → 48 → 24 → 12, so flatten gives 64·12·12 = 9,216 features per image. The Linear layer was built for 64·96·96 = 589,824 inputs, so the matrix multiply fails. Compute the side with out_size instead of typing it.',
    wrong: { 1: 'A Linear layer outputs out_features (num_classes) columns, and here it cannot even run.', 2: 'flatten never resizes data to fit a layer; it only reshapes.', 3: 'flatten(x, 1) keeps dimension 0 (the batch) and flattens the rest; that part is correct.' },
    source: 'Instructor\'s Colab, practice variation 8'
  },
  {
    id: 'cv-17-10', block: '17', topic: 'Freezing a backbone and replacing the head', skill: 'produce', type: 'input',
    prompt: 'Program 5 pattern: <pre>model = models.resnet18(weights=None)\nfor param in model.parameters():\n    param.requires_grad = False\nmodel.fc = nn.Linear(model.fc.in_features, 10)</pre>What does <code>sum(p.numel() for p in model.parameters() if p.requires_grad)</code> print? Type a number.',
    accept: ['5130', '5,130'],
    why: 'Everything is frozen first; the new head is created afterwards, so it is trainable. ResNet18\'s fc in_features is 512, so 512·10 weights + 10 biases = 5,130. (With 7 classes, as in program 5: 3,591.)',
    source: 'Instructor\'s Colab, practice variation 4'
  },
  {
    id: 'cv-17-11', block: '17', topic: 'Freezing a backbone and replacing the head', skill: 'recognize', type: 'mcq',
    prompt: 'Find the bug: <pre>model = models.resnet18(weights=None)\nmodel.fc = nn.Linear(model.fc.in_features, 7)\nfor param in model.parameters():\n    param.requires_grad = False\noptimizer = optim.Adam(model.fc.parameters(), lr=0.0005)</pre>What does <code>count_trainable(model)</code> print, and why?',
    options: ['0, because the loop runs after the new head exists and freezes it too', '3591, because a new layer is always trainable', '11689512, because nothing is frozen until the optimizer is built', '3591, because the optimizer re-enables gradients for model.fc'],
    answer: 0,
    why: 'The freeze loop walks every parameter that exists at that moment, including the new fc. So nothing is trainable and training does nothing. Fix: freeze first, then create the head (trainable 512·7 + 7 = 3,591).',
    wrong: { 1: 'A new layer starts trainable, but the loop that follows switches it off.', 2: 'The loop does freeze every parameter; the optimizer has no say in requires_grad.', 3: 'An optimizer never changes requires_grad; it only updates parameters that have gradients.' },
    source: 'Instructor\'s Colab, practice variation 6'
  },
  {
    id: 'cv-17-12', block: '17', topic: 'Partial fine-tuning with two learning rates', skill: 'produce', type: 'input',
    prompt: 'Program 6 pattern on ResNet18 (layer4 holds 8,393,728 parameters): freeze everything, set <code>net.fc = nn.Linear(512, 6)</code>, then set <code>requires_grad = True</code> for every parameter of <code>net.layer4</code>. How many trainable parameters? Type a number.',
    accept: ['8396806', '8,396,806'],
    why: 'Trainable = layer4 + new head = 8,393,728 + (512·6 + 6) = 8,393,728 + 3,078 = 8,396,806, which is 75.11% of the 11,179,590 total.',
    source: 'Instructor\'s Colab, program 6'
  },
  {
    id: 'cv-17-13', block: '17', topic: 'Partial fine-tuning with two learning rates', skill: 'recognize', type: 'mcq',
    prompt: 'Program 6 builds <pre>LR = 0.001\noptimizer = optim.Adam([\n    {"params": model.layer4.parameters(), "lr": LR / 10},\n    {"params": model.fc.parameters(), "lr": LR},\n])\nprint([group["lr"] for group in optimizer.param_groups])</pre>What is printed, and why is layer4 given the smaller value?',
    options: ['[0.0001, 0.001]; layer4 is pretrained and should change slowly, the new head starts random and must learn fast', '[0.001, 0.0001]; groups print in reverse order', '[0.0001, 0.001]; the head is pretrained so it needs the larger rate', '[0.001, 0.001]; Adam ignores per-group rates'],
    answer: 0,
    why: 'param_groups keep the order they were given: layer4 first with 0.001/10 = 0.0001, then fc with 0.001. A small rate protects what the pretrained stage learned; the new random head needs the full rate.',
    wrong: { 1: 'param_groups keep insertion order.', 2: 'The head is the new, randomly initialised layer; the pretrained part is layer4.', 3: 'Adam (like every torch optimizer) honours a per-group "lr".' },
    source: 'Instructor\'s Colab, program 6'
  },
  {
    id: 'cv-17-14', block: '17', topic: 'Finding the head in torchvision models and model size', skill: 'recognize', type: 'mcq',
    prompt: 'In <code>replace_head(model, arch, num_classes)</code>, which line correctly replaces the classifier of <b>densenet121</b>?',
    options: ['model.classifier = nn.Linear(model.classifier.in_features, num_classes)', 'model.classifier[1] = nn.Linear(model.classifier[1].in_features, num_classes)', 'model.fc = nn.Linear(model.fc.in_features, num_classes)', 'get_head(model, arch) = nn.Linear(1024, num_classes)'],
    answer: 0,
    why: 'DenseNet121\'s classifier is a single Linear(1024 → 1000) with no Sequential around it, so you replace the attribute itself.',
    wrong: { 1: 'Index 1 is the EfficientNet-B0 / MobileNetV2 pattern ([Dropout, Linear]); DenseNet\'s classifier cannot be indexed.', 2: 'Only ResNets name their head fc.', 3: 'Python cannot assign to a function call (SyntaxError); assign to the attribute or index.' },
    source: 'Instructor\'s Colab, program 8'
  },
  {
    id: 'cv-17-15', block: '17', topic: 'Finding the head in torchvision models and model size', skill: 'produce', type: 'input',
    prompt: 'Program 8: <code>model_size_mb(net) = sum(p.numel() for p in net.parameters()) * 4 / 1024 ** 2</code>. A model has 25,000,000 parameters. What does it print, rounded to one decimal? Type a number.',
    accept: ['95.4'],
    why: '25,000,000 × 4 bytes = 100,000,000 bytes; ÷ 1,048,576 = 95.37 → 95.4 MB in FP32 (32-bit floating point). INT8 quantization stores 1 byte each: 23.8 MB, 4× smaller.',
    source: 'Instructor\'s Colab, practice variation 10'
  },
  {
    id: 'cv-17-16', block: '17', topic: 'The training loop and BatchNorm in eval mode', skill: 'recognize', type: 'mcq',
    prompt: 'Find the bug: <pre>for _ in range(steps):\n    logits = model(images)\n    loss = criterion(logits, labels)\n    loss.backward()\n    optimizer.step()</pre>',
    options: ['optimizer.zero_grad() is missing, so gradients from every step add up', 'loss.backward() must come after optimizer.step()', 'criterion needs softmax(logits) instead of raw logits', 'Nothing; PyTorch clears gradients after each step'],
    answer: 0,
    why: 'PyTorch adds each new gradient to the .grad already stored. Without optimizer.zero_grad() at the top of the loop, step 5 uses the sum of five gradients. The full loop is zero_grad → forward → loss → backward → step.',
    wrong: { 1: 'step() uses the gradients, so backward() must run first.', 2: 'CrossEntropyLoss applies log-softmax itself and expects raw logits.', 3: 'PyTorch never clears gradients on its own; that is why zero_grad exists.' },
    source: 'Instructor\'s Colab, practice variation 7'
  },
  {
    id: 'cv-17-17', block: '17', topic: 'The training loop and BatchNorm in eval mode', skill: 'explain', type: 'mcq',
    prompt: 'Program 9 freezes a ResNet18 with <code>requires_grad = False</code>, trains only the head, then runs <pre>model.train()\nwith torch.no_grad():\n    model(images)</pre>Do BatchNorm\'s running statistics change?',
    options: ['Yes: in train mode BatchNorm updates its running mean and variance on every forward pass, even under no_grad', 'No: requires_grad = False freezes them', 'No: torch.no_grad() stops every change to the model', 'Only if optimizer.step() is called'],
    answer: 0,
    why: 'Running mean and variance are buffers, not parameters, so requires_grad and the optimizer never touch them. BatchNorm updates them itself in train mode. The program prints "running stats unchanged after a train-mode pass: False". Use model.eval() to keep them fixed.',
    wrong: { 1: 'requires_grad applies to parameters (γ, β); the running statistics are buffers.', 2: 'no_grad only stops gradient tracking; BatchNorm still updates its buffers in train mode.', 3: 'The update happens inside the forward pass, without any optimizer.' },
    source: 'Instructor\'s Colab, program 9'
  },
  {
    id: 'cv-17-18', block: '17', topic: 'Sobel as a frozen conv layer', skill: 'produce', type: 'input',
    prompt: 'Program 10: <pre>conv = nn.Conv2d(1, 2, kernel_size=3, padding=0, bias=False)\nimage = torch.zeros(1, 1, 32, 32); image[..., 16:] = 1.0</pre>The two output channels hold Sobel Gx and Gy. What is the output height (= width)? Type a number.',
    accept: ['30'],
    why: '⌊(32 + 0 − 3)/1⌋ + 1 = 30, so the output is (1, 2, 30, 30). The weight shape is (2, 1, 3, 3) = (out_ch, in_ch, k, k), with 18 weights and no bias. Max |Gx| = 1 + 2 + 1 = 4 at columns 14 and 15; Gy = 0 because the edge is vertical.',
    source: 'Instructor\'s Colab, program 10'
  }
);
