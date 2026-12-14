# CV end-sem: watch paths, blocks 01–09

Exam: 2026-12-15. Data: [`blocks-01-09.json`](blocks-01-09.json), in the shape of `subjects/nlp/videos.json` (`subject`, `blocks[]` with `paths`, `videos`, `gaps`), for the lead to merge into `subjects/cv/videos.json`. `walkConcept` is left out; see `lessons/cv-07-metrics/gap-map.json` and `lessons/cv-09-tracking/gap-map.json`. Crash course: [`crash-course.md`](crash-course.md).

## Method (2026-12-14)

- Same method as `research/nlp/videos.md`: shortest ordered set of clips teaching each block topic once, no intros or outros; topic strings copied exactly from `subjects/cv/subject.js`.
- Every candidate's captions were read (youtube-transcript-api; yt-dlp hit HTTP 429 on captions), and the clip starts and ends were set at sentence boundaries from them. `covers` lists only topics the caption text inside the range teaches.
- Every id was checked with oEmbed (all 200). One pick was dropped for oEmbed 401 (d1we_yqUASg, The Vertex, morphology).
- Hindi paths only where a Hindi channel teaches the block (01 Gate Smashers / 5 Minutes Engineering; 05 and 06 CampusX / Krish Naik Hindi; 07 Gate Smashers). Hindi boundaries were read from the Hindi auto-captions (or CampusX's en-US auto-translation), checked by keyword; they are less tightly checked than the English ones.
- A clip with an empty `covers` list adds detail to a topic (block 07: the Dice definition, while the Dice-vs-IoU relation stays a gap).

## Summary

| Block | Path | Clips | Minutes | Topics covered |
|---|---|---|---|---|
| 01 | en | 3 | 26.6 | 6/6 |
| 01 | hi | 3 | 13.8 | 6/6 |
| 02 | en | 3 | 23.1 | 5/5 |
| 03 | en | 6 | 33.9 | 4/4 |
| 04 | en | 5 | 35.9 | 5/5 |
| 05 | en | 4 | 24.6 | 4/4 |
| 05 | hi | 4 | 43.3 | 3/4 |
| 06 | en | 8 | 53.2 | 6/6 |
| 06 | hi | 6 | 119.2 | 4/6 |
| 07 | en | 6 | 21.7 | 5/6 |
| 07 | hi | 1 | 8.2 | 1/6 |
| 08 | en | 5 | 38.0 | 4/4 |
| 09 | en | 3 | 22.3 | 4/5 |

## Block 01

### English path — 3 clips, 26.6 min, 6/6 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Digital Images - Computerphile | Computerphile | [0:00–4:50](https://www.youtube.com/watch?v=06OHflWNCOE&t=0s) | 4.8 | A digital image is a grid of pixels stored row by row: 0–255 per channel, three channels (R, G, B) for colour, one for grayscale, and why colour images take three times the memory | Images as arrays: grayscale H×W, colour H×W×3 |
| 2 | How Blurs & Filters Work - Computerphile | Computerphile | [0:40–7:05](https://www.youtube.com/watch?v=C_zFhWdM4ic&t=40s) | 6.4 | Kernel convolution by hand on a 5×5 image: slide a 3×3 grid, multiply, sum, divide by the kernel total; mean blur (÷9) vs a Gaussian kernel (÷16) on an edge, worked to 66.6 and 62.5 | Convolution and kernels; Gaussian blur |
| 3 | Non-Linear Image Filters \| Image Processing I | First Principles of Computer Vision | [0:00–15:21](https://www.youtube.com/watch?v=7FP7ndMEfsc&t=0s) | 15.3 | Why a Gaussian only smears salt-and-pepper noise while a 3×3 median removes it; median fails on low-light noise; the bilateral filter adds a brightness Gaussian so pixels across an edge get no weight, keeping edges sharp | Median filter and salt-and-pepper noise; Bilateral filter and edge preservation; Choosing a filter for the noise |

### Hindi path — 3 clips, 13.8 min, 6/6 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | NumPy, Images and RBG Channels Explained in Hindi \| Computer Vision Course | 5 Minutes Engineering | [1:30–6:15](https://www.youtube.com/watch?v=tDZg2BVG8_g&t=90s) | 4.8 | An image as a NumPy array: shape is rows × columns × 3 channels (R, G, B), each 0–255; grayscale has one layer | Images as arrays: grayscale H×W, colour H×W×3 |
| 2 | Introduction to Convolution \| Computer Vision | Gate Smashers | [0:00–3:55](https://www.youtube.com/watch?v=T0jHO-udCi0&t=0s) | 3.9 | Convolution: a small filter slides over the image to pick out patterns; blur, sharpen and edge filters | Convolution and kernels |
| 3 | Image Filtering \| Averaging vs Median vs Bilateral vs Gaussian | Gate Smashers | [0:00–5:05](https://www.youtube.com/watch?v=wmw00dJSnnw&t=0s) | 5.1 | Averaging vs Gaussian (÷16) vs median vs bilateral, worked on a pixel grid with a 255 spike: median removes it, bilateral weighs by distance and intensity | Gaussian blur; Median filter and salt-and-pepper noise; Bilateral filter and edge preservation; Choosing a filter for the noise |

### More videos

- [Linear Image Filters | Image Processing I](https://www.youtube.com/watch?v=-LD9MxBUFQo) — First Principles of Computer Vision, en, deeper: Convolution and kernels; Gaussian blur

Evidence: EN boundaries from English captions. Computerphile (06OHflWNCOE) explains pixels, channels and bit depth but never writes the NumPy shape H×W×3; the worksheet’s `img.shape` convention (rows, columns, channels) comes from the walkthrough. Its 3×3 Gaussian example normalises by 16, the same kernel as the worksheet’s 640/16 = 40 numerical. FPCV (Shree Nayar) is the deeper source for the convolution formula and Gaussian separability. HI boundaries from the Hindi auto-captions (Gate Smashers, 5 Minutes Engineering), checked by keyword (median, bilateral, ÷16, channels).

## Block 02

### English path — 3 clips, 23.1 min, 5/5 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Color Spaces in Computer Vision - RGB, HSV and LAB (theory + code) | Hummingbird | [0:00–8:40](https://www.youtube.com/watch?v=MmBBVTniWFg&t=0s) | 8.7 | RGB vs OpenCV’s BGR order, HSV (hue as an angle, saturation, value ≈ grayscale) and LAB (L = lightness, a = green–red, b = blue–yellow), then segmenting a yellow car by an HSV hue range and by LAB’s b channel | RGB/BGR and why it breaks under lighting changes; HSV and thresholding hue; LAB and enhancing L |
| 2 | 113 - Histogram equalization and CLAHE | DigitalSreeni | [0:22–5:40](https://www.youtube.com/watch?v=jWShMEhMZI4&t=22s) | 5.3 | The histogram, global histogram equalization (stretches the histogram, washes out bright and dark regions), then CLAHE: 8×8 tiles equalized separately, a clip limit that caps noise amplification, bilinear blending at tile borders | Histograms and global histogram equalization; CLAHE: clipLimit and tileGridSize |
| 3 | 113 - Histogram equalization and CLAHE | DigitalSreeni | [6:54–16:00](https://www.youtube.com/watch?v=jWShMEhMZI4&t=414s) | 9.1 | Code: convert BGR → LAB, equalize only the L channel so colours are untouched, merge back; then cv2.createCLAHE(clipLimit=3, tileGridSize=(8, 8)) on L and compare | LAB and enhancing L; CLAHE: clipLimit and tileGridSize |

### More videos

- [OpenCV Python Histogram Equalization and CLAHE](https://www.youtube.com/watch?v=tn2kmbUVK50) — Kevin Wood | Robotics & AI, en, alternative: Histograms and global histogram equalization; CLAHE: clipLimit and tileGridSize
- [OpenCV Python HSV Color Space](https://www.youtube.com/watch?v=G3PW5ysKDxc) — Kevin Wood | Robotics & AI, en, alternative: HSV and thresholding hue
- [HSL and HSV Colorspaces Explained in Hindi l Computer Vision Course](https://www.youtube.com/watch?v=4VYg3uCqpfQ) — 5 Minutes Engineering, hi, alternative: HSV and thresholding hue

Evidence: EN boundaries from English captions. Partial claim: the Hummingbird clip shows RGB/BGR and why hue isolates a colour range better than RGB, but does not argue explicitly that RGB values all shift when the lighting changes (the worksheet’s point); the walkthrough carries that argument. DigitalSreeni applies CLAHE with clipLimit 3 and tileGridSize 8×8 on the L channel of LAB, which matches the worksheet (mid-sem Q11, Q17). OpenCV stores hue as 0–179 (Kevin Wood, G3PW5ysKDxc, says so); Hummingbird quotes 0–360 degrees. No Hindi path: only HSV is taught in Hindi (5 Minutes Engineering, under More videos).

## Block 03

### English path — 6 clips, 33.9 min, 4/4 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Otsu's Method | Jian Wei Tay | [0:00–6:05](https://www.youtube.com/watch?v=jUUkMaNuHP8&t=0s) | 6.1 | Otsu’s method on a worked histogram: try every threshold, compute weights and class means, keep the one with the largest between-class variance; it needs a two-peaked histogram and is global, so uneven light breaks it | Thresholding: global, Otsu and adaptive |
| 2 | OpenCV Python Adaptive Thresholding | Kevin Wood | Robotics & AI | [0:00–1:35](https://www.youtube.com/watch?v=UFWLkN5dIpQ&t=0s) | 1.6 | Adaptive thresholding: a threshold per local block (mean or Gaussian of the neighbourhood minus an offset C) for uneven lighting | Thresholding: global, Otsu and adaptive |
| 3 | Dilation and Erosion | Udacity | [0:00–2:05](https://www.youtube.com/watch?v=uUweXBmm978&t=0s) | 2.1 | Dilation grows the white region and fills holes; erosion shrinks it and removes thin bits | Morphology: erosion, dilation, opening, closing |
| 4 | Opening and Closing \| Morphological Image Processing | sinc | [0:00–6:52](https://www.youtube.com/watch?v=H1uQMfJtbKA&t=0s) | 6.9 | Opening = erode then dilate (removes small specks and thin bridges); closing = dilate then erode (fills gaps); worked on a noisy fingerprint | Morphology: erosion, dilation, opening, closing |
| 5 | OpenCV Course - Full Tutorial with Python | freeCodeCamp.org | [57:06–1:06:45](https://www.youtube.com/watch?v=oXlwWbU8l2o&t=3426s) | 9.7 | Contours with cv.findContours on Canny edges or a thresholded image; len(contours) counts them, and blurring first cuts 2,794 contours to 380 | Contours and counting objects |
| 6 | Canny Edge Detector - Computerphile | Computerphile | [0:00–7:35](https://www.youtube.com/watch?v=sRFM5IEqR2w&t=0s) | 7.6 | Canny: Gaussian blur, Sobel gradient magnitude and direction, non-maximum suppression along the gradient to thin edges to one pixel, then hysteresis with a high and a low threshold (weak edges kept only if connected to strong ones) | Canny edge detection: smoothing, gradient, non-maximum suppression, hysteresis |

### More videos

- [Canny Edge Detector | Edge Detection](https://www.youtube.com/watch?v=hUC1uoigH6s) — First Principles of Computer Vision, en, alternative: Canny edge detection: smoothing, gradient, non-maximum suppression, hysteresis
- [Image Thresholding Part-1 Explained in Hindi l Computer Vision](https://www.youtube.com/watch?v=SKmz_sh6aOE) — 5 Minutes Engineering, hi, alternative: Thresholding: global, Otsu and adaptive

Evidence: EN boundaries from English captions. The first morphology pick (The Vertex, d1we_yqUASg) has embedding disabled (oEmbed 401) and was replaced by Udacity + sinc. The contour clip is from the long freeCodeCamp OpenCV course (chapter "Contour Detection", 57:06); it counts contours with len() but the counted shapes are edge fragments, not cleaned objects; the worksheet’s pipeline (threshold → opening → findContours → count) is in the walkthrough. FPCV’s Canny video (hUC1uoigH6s) describes Canny via a 1-D Laplacian zero crossing rather than the NMS + hysteresis steps the worksheet uses, so it is only an alternative. Hindi: only thresholding found (5 Minutes Engineering).

## Block 04

### English path — 5 clips, 35.9 min, 5/5 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | 3x3 Image Transformations \| Image Stitching | First Principles of Computer Vision | [0:00–9:55](https://www.youtube.com/watch?v=B8kMB6Hv2eI&t=0s) | 9.9 | Homogeneous coordinates; a 3×3 matrix with last row 0 0 1 is affine (6 parameters, parallel lines stay parallel); a full 3×3 projective matrix is a homography (8 degrees of freedom, parallel lines can meet) | Geometric transforms: affine and homography |
| 2 | SIFT - 5 Minutes with Cyrill | Cyrill Stachniss | [0:00–5:05](https://www.youtube.com/watch?v=4AvTMVD9ig0&t=0s) | 5.1 | SIFT: keypoints from difference-of-Gaussians over an image pyramid, descriptor = 4×4 cells × 8-bin gradient histograms = 128 numbers | Keypoints and descriptors: SIFT vs ORB |
| 3 | OpenCV Python ORB Feature Detection (ORB Algorithm Explained) | Kevin Wood | Robotics & AI | [0:00–3:15](https://www.youtube.com/watch?v=0sPlnrEMyYk&t=0s) | 3.2 | ORB: FAST corners, a scale pyramid, orientation from the intensity centroid, rotated BRIEF binary descriptor, matched with Hamming distance; much faster than SIFT | Keypoints and descriptors: SIFT vs ORB |
| 4 | Feature Matching Explained: SIFT, Lowe’s Ratio Test & RANSAC \| CV Ep. 17 | Heshan Ranasinghe | [4:15–13:55](https://www.youtube.com/watch?v=AaI-jvUhTHo&t=255s) | 9.7 | Matching by numbers: Hamming distance by XOR on binary (ORB) descriptors vs Euclidean (L2) on SIFT, the M×N distance matrix, brute-force nearest neighbour, Lowe’s ratio test (nearest ÷ second nearest < 0.75, worked: 0.2/0.8 kept, 0.2/0.22 rejected), mutual matching and FLANN’s approximate k-d-tree search | Matching: cost matrix, brute force and FLANN, Hamming vs L2; Lowe ratio test |
| 5 | Dealing with Outliers: RANSAC \| Image Stitching | First Principles of Computer Vision | [0:00–7:57](https://www.youtube.com/watch?v=EkYXjmiolBg&t=0s) | 8.0 | RANSAC: pick 4 random matches, fit a homography, count matches that agree within ε (inliers), repeat, keep the model with most inliers, refit on all inliers | RANSAC and the verified homography |

### More videos

- [Computing Homography | Image Stitching](https://www.youtube.com/watch?v=l_qjO4cM74o) — First Principles of Computer Vision, en, deeper: Geometric transforms: affine and homography
- [Overview | SIFT Detector](https://www.youtube.com/watch?v=KgsHoJYJ4S8) — First Principles of Computer Vision, en, deeper: Keypoints and descriptors: SIFT vs ORB

Evidence: EN boundaries from English captions. The matching clip (Heshan Ranasinghe, AaI-jvUhTHo) is a new, low-view channel but its captions teach exactly the worksheet’s pieces (distance matrix, Hamming vs L2, brute force vs FLANN, ratio 0.75); it is a dense synthetic-voice lecture, so the walkthrough’s ratio-test numerical (mid-sem Q16: 30/36 = 0.83 → reject at 0.75) is the exam reference. No Hindi video for this block was found.

## Block 05

### English path — 4 clips, 24.6 min, 4/4 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | PyTorch Tutorial 06 - Training Pipeline: Model, Loss, and Optimizer | Patrick Loeber | [0:51–4:50](https://www.youtube.com/watch?v=VVDHU_TWwUg&t=51s) | 4.0 | The PyTorch training pipeline: design the model, pick a loss and an optimizer, then loop: forward pass, loss, loss.backward(), optimizer.step(), optimizer.zero_grad() | The training loop: forward, loss, backward, update |
| 2 | Learning Rate in a Neural Network explained | deeplizard | [0:30–2:30](https://www.youtube.com/watch?v=jWT-AX9677k&t=30s) | 2.0 | The update step: new weight = old weight − learning rate × gradient; a learning rate too high overshoots the minimum (divergence), too low crawls | The training loop: forward, loss, backward, update; Overfitting, underfitting and divergence |
| 3 | A Critical Skill People Learn Too LATE: Learning Curves In Machine Learning. | Underfitted | [0:00–6:20](https://www.youtube.com/watch?v=nt5DwCuYY5c&t=0s) | 6.3 | Learning curves (loss vs epochs): high training loss = underfitting; low training loss but rising validation loss = overfitting; both low = good | Reading training and validation curves; Overfitting, underfitting and divergence |
| 4 | Regularization \| L1 & L2 \| Dropout \| Data Augmentation \| Early Stopping \|  Deep Learning Part 4 | ByteQuest | [1:35–13:53](https://www.youtube.com/watch?v=hpFzuMSYg9k&t=95s) | 12.3 | Regularization: L2 penalty (weight decay) and L1, dropout (inverted dropout scaling), data augmentation, and early stopping at the lowest validation loss | Regularization: augmentation, dropout, weight decay, early stopping |

### Hindi path — 4 clips, 43.3 min, 3/4 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Hindi- Overfitting, Underfitting,Bias And Variance Explained In Hindi\| Machine Learning | Krish Naik Hindi | [0:20–12:15](https://www.youtube.com/watch?v=m5E6QxKFYlM&t=20s) | 11.9 | Overfitting vs underfitting through training error and test error (bias and variance), with a worked three-model example | Overfitting, underfitting and divergence |
| 2 | Early Stopping In Neural Networks \| End to End Deep Learning Course | CampusX | [0:25–8:00](https://www.youtube.com/watch?v=Ygvskt5HadI&t=25s) | 7.6 | Reading the train and validation loss curves: validation loss turns up around epoch 300; early stopping on val_loss stops there | Reading training and validation curves; Regularization: augmentation, dropout, weight decay, early stopping |
| 3 | Dropout Layer in Deep Learning \| Dropouts in ANN \| End to End Deep Learning | CampusX | [6:00–25:00](https://www.youtube.com/watch?v=gyTlcHVeBjM&t=360s) | 19.0 | Dropout: randomly drop neurons each epoch so the network cannot rely on a few; why it reduces overfitting (an ensemble of thinned networks) | Regularization: augmentation, dropout, weight decay, early stopping |
| 4 | Data Augmentation in Deep Learning \| CNN | CampusX | [1:12–6:00](https://www.youtube.com/watch?v=sM2C-SsREgM&t=72s) | 4.8 | Data augmentation: create new training images by rotating, shifting, flipping, zooming when data is scarce | Regularization: augmentation, dropout, weight decay, early stopping |

### More videos

- [154 - Understanding the training and validation loss curves](https://www.youtube.com/watch?v=p3CcfIjycBA) — DigitalSreeni, en, deeper: Reading training and validation curves; Overfitting, underfitting and divergence

Evidence: EN boundaries from English captions. Partial claim: divergence is taught only as "a learning rate too high overshoots" (deeplizard); the worksheet’s divergence picture (loss shooting up or NaN) is in the walkthrough. The one-gradient-step numerical (mid-sem Q14) uses the deeplizard update rule. HI boundaries from the CampusX and Krish Naik Hindi captions (en-US auto-translation used to read them). No Hindi clip shows the PyTorch training loop.

## Block 06

### English path — 8 clips, 53.2 min, 6/6 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | [DL] How to calculate the number of parameters in a convolutional neural network? Some examples | Badri Adhikari | [0:00–9:05](https://www.youtube.com/watch?v=bikmA-VmSbY&t=0s) | 9.1 | Parameter counts by hand: a 3×3 filter on 1 channel = 9 + 1 bias = 10; on 5 channels = 45 + 1 = 46 per filter; 8 filters of 3×3×3 = 8 × 28 = 224; valid convolution shrinks 10×10 to 8×8 | CNN building blocks: conv, pooling, receptive field and parameter counts |
| 2 | CNN Receptive Field \| Deep Learning Animated | Deepia | [1:00–7:35](https://www.youtube.com/watch?v=ip2HYPC_T9Q&t=60s) | 6.6 | Receptive field: two stacked 3×3 layers see 5×5, each 3×3 layer adds 2, and a 2×2 stride-2 pooling layer doubles the growth | CNN building blocks: conv, pooling, receptive field and parameter counts |
| 3 | C4W2L02 Classic Network | DeepLearningAI | [0:00–18:00](https://www.youtube.com/watch?v=dZVkygnKh1M&t=0s) | 18.0 | Classic networks: LeNet-5 (32→28→14→10→5, about 60 thousand parameters), AlexNet (11×11 stride 4, ReLU, about 60 million parameters) and VGG-16 (only 3×3 convs and 2×2 pools, about 138 million parameters) | LeNet, AlexNet, VGG and ResNet |
| 4 | C4W2L03 Resnets | DeepLearningAI | [0:00–7:05](https://www.youtube.com/watch?v=ZILIbUvp5lk&t=0s) | 7.1 | ResNet: a residual block adds a[l] to the output two layers later (the shortcut); a plain network’s training error rises as it gets deeper, a ResNet’s keeps falling | LeNet, AlexNet, VGG and ResNet; Skip connections and the degradation problem |
| 5 | Batch Normalization (“batch norm”) explained | deeplizard | [0:00–5:00](https://www.youtube.com/watch?v=dXB-KQYkzNU&t=0s) | 5.0 | Batch normalization: normalise a layer’s outputs over the batch, then scale and shift with two learned parameters (γ, β); faster, more stable training | Batch normalization |
| 6 | Fine-tuning a Neural Network explained | deeplizard | [0:10–4:39](https://www.youtube.com/watch?v=5T-iXNNiwIs&t=10s) | 4.5 | Fine-tuning a pretrained model: drop the last layer, freeze the kept layers so their weights do not update, train the new head; how many layers to replace depends on how similar the tasks are | Transfer learning: freeze vs fine-tune |
| 7 | L41: Learning rate schemes explained with warmup & cosine annealing | IIT Madras - B.S. Degree Programme | [0:00–0:55](https://www.youtube.com/watch?v=Lqauh9dJzNc&t=0s) | 0.9 | Learning-rate schedules: step decay after epochs | Learning-rate schedules and warmup |
| 8 | L41: Learning rate schemes explained with warmup & cosine annealing | IIT Madras - B.S. Degree Programme | [11:45–13:50](https://www.youtube.com/watch?v=Lqauh9dJzNc&t=705s) | 2.1 | Cosine schedule with warm restarts, then warmup: raise the learning rate gradually to its peak (for example over 4,000 steps) before decaying | Learning-rate schedules and warmup |

### Hindi path — 6 clips, 119.2 min, 4/6 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | CNN Part 3 \| Convolution Operation | CampusX | [4:49–29:14](https://www.youtube.com/watch?v=cgJx3GvQ5y8&t=289s) | 24.4 | Images as 0–255 grids, the convolution operation worked with an edge filter, feature maps, and the output size n − f + 1 for an n×n input and f×f filter | CNN building blocks: conv, pooling, receptive field and parameter counts |
| 2 | Pooling Layer in CNN \| MaxPooling in Convolutional Neural Network | CampusX | [1:30–21:40](https://www.youtube.com/watch?v=DwmGefkowCU&t=90s) | 20.2 | Pooling: why it cuts memory and adds translation invariance, max vs average pooling, worked on a feature map | CNN building blocks: conv, pooling, receptive field and parameter counts |
| 3 | CNN Architecture \| LeNet -5 Architecture | CampusX | [0:00–19:55](https://www.youtube.com/watch?v=ewsvsJQOuTI&t=0s) | 19.9 | LeNet-5 layer by layer, and the conv → pool → fully connected pattern | LeNet, AlexNet, VGG and ResNet |
| 4 | Pretrained models in CNN \| ImageNET Dataset \| ILSVRC \| Keras Code | CampusX | [5:00–17:20](https://www.youtube.com/watch?v=0MVXteg7TB4&t=300s) | 12.3 | ImageNet and the ILSVRC competition: AlexNet (2012) starts the deep-learning wave, then ZFNet, VGG, GoogLeNet and ResNet | LeNet, AlexNet, VGG and ResNet |
| 5 | Batch Normalization in Deep Learning \| Batch Learning in Keras | CampusX | [7:17–29:40](https://www.youtube.com/watch?v=2AscwXePInA&t=437s) | 22.4 | Batch normalization: internal covariate shift, normalise each layer’s activations to mean 0 and standard deviation 1, then learned γ and β | Batch normalization |
| 6 | What is Transfer Learning? Transfer Learning in Keras \| Fine Tuning Vs Feature Extraction | CampusX | [1:00–21:00](https://www.youtube.com/watch?v=WWcgHjuKVqA&t=60s) | 20.0 | Transfer learning: reuse an ImageNet-trained convolutional base, freeze it, add your own dense layers; feature extraction vs fine-tuning | Transfer learning: freeze vs fine-tune |

### More videos

- [ResNet (actually) explained in under 10 minutes](https://www.youtube.com/watch?v=o_3mboe1jYI) — rupert ai, en, alternative: LeNet, AlexNet, VGG and ResNet; Skip connections and the degradation problem
- [C4W2L09 Transfer Learning](https://www.youtube.com/watch?v=FQM13HkEfBk) — DeepLearningAI, en, alternative: Transfer learning: freeze vs fine-tune

Evidence: EN boundaries from English captions. Course conflict to watch: Andrew Ng attributes the deep-network problem mainly to vanishing and exploding gradients; the worksheet and mid-sem Q15 call the symptom the degradation problem (a deeper plain network has higher training error, so it is not overfitting) and the fix skip connections. Ng’s plain-vs-ResNet training-error plot shows exactly that symptom. Learning-rate warmup comes from an IIT Madras lecture (transformer-style warmup); the worksheet’s warmup for fine-tuning is the same idea. HI boundaries from the CampusX captions (Hindi and en-US auto-translation); CampusX uses Keras, not PyTorch. No Hindi clip covers ResNet skip connections or warmup.

## Block 07

### English path — 6 clips, 21.7 min, 5/6 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | F1 Score: Better than Accuracy for Imbalanced Data | BlackBoard AI | [0:00–4:30](https://www.youtube.com/watch?v=rNLByGjvJ8c&t=0s) | 4.5 | 99% accuracy can be useless on imbalanced data; TP, TN, FP, FN; precision = TP/(TP+FP), recall = TP/(TP+FN), F1 = harmonic mean, worked on a spam filter (0.90 / 0.90 / 0.90) | Accuracy and class imbalance; Confusion matrix: precision, recall, F1, specificity |
| 2 | Machine Learning Fundamentals: Sensitivity and Specificity | StatQuest with Josh Starmer | [1:00–5:40](https://www.youtube.com/watch?v=vP06aMoz4v8&t=60s) | 4.7 | Sensitivity (= recall) and specificity = TN/(TN+FP) from a confusion matrix, and picking the model whose strength matches what matters more | Confusion matrix: precision, recall, F1, specificity; Choosing the metric for the task |
| 3 | Never Forget Again! // Precision vs Recall with a Clear Example of Precision and Recall | Kimberly Fessel | [3:10–5:10](https://www.youtube.com/watch?v=qWfzIYCvBqo&t=190s) | 2.0 | Moving the decision threshold trades precision against recall; precision when a false alarm is costly, recall when a miss is costly | Choosing the metric for the task |
| 4 | Intersection Over Union (IoU) in Object Detection &  Segmentation | LearnOpenCV | [1:00–3:35](https://www.youtube.com/watch?v=RgQbweTwrkU&t=60s) | 2.6 | IoU = overlap area ÷ union area, from 0 to 1; with an IoU threshold a prediction becomes a true or false positive; for masks it is computed pixel by pixel | IoU |
| 5 | What is Mean Average Precision (mAP)? | Roboflow | [3:20–10:00](https://www.youtube.com/watch?v=oqXDdxF_Wuw&t=200s) | 6.7 | The precision-recall curve from sweeping confidence, AP = area under it, IoU decides which boxes count as correct, and mAP averages AP over classes and over IoU thresholds (stricter IoU → lower AP) | Precision-recall curve, AP and mAP |
| 6 | What is Dice Score? | Archon | [0:00–1:15](https://www.youtube.com/watch?v=aVPzxG6rTBo&t=0s) | 1.2 | Dice = 2 × overlap ÷ (size of A + size of B): 1 for perfect overlap, 0 for none; the standard score for medical segmentation | (detail for a topic credited elsewhere) |

### Hindi path — 1 clips, 8.2 min, 1/6 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Confusion Matrix: TP, TN, FP & FN Explained \| Machine Learning | Gate Smashers | [0:00–8:10](https://www.youtube.com/watch?v=PANwXKeyoP0&t=0s) | 8.2 | Is 95% accuracy really 95%? The confusion matrix (TP, FP, FN, TN) worked on a COVID-test example: precision, recall, specificity and F1 | Confusion matrix: precision, recall, F1, specificity |

### More videos

- [Machine Learning Fundamentals: The Confusion Matrix](https://www.youtube.com/watch?v=Kdsp6soqA7o) — StatQuest with Josh Starmer, en, alternative: Confusion matrix: precision, recall, F1, specificity
- [Mean Average Precision (mAP) Explained and PyTorch Implementation](https://www.youtube.com/watch?v=FppOzcDvaDI) — Aladdin Persson, en, deeper: Precision-recall curve, AP and mAP
- [Specificity and Sensitivity Explained with Example in Hindi l Machine Learning Course](https://www.youtube.com/watch?v=TRIEE7oB3ws) — 5 Minutes Engineering, hi, alternative: Confusion matrix: precision, recall, F1, specificity

### Not covered by the English path

- **Dice vs IoU**: Dice = 2·|A∩B| / (|A| + |B|); IoU = |A∩B| / |A∪B|. They always rank masks the same way and are linked by Dice = 2·IoU / (1 + IoU) (so IoU 0.5 gives Dice 0.67, and Dice is always at least IoU). Worksheet example: overlap 80, masks 100 and 120 → Dice 160/220 ≈ 0.73, IoU 80/140 ≈ 0.57. Dice is the usual choice for medical masks because it is gentler on small structures. The Dice clip in the path defines Dice but never relates it to IoU.

Evidence: EN boundaries from English captions. The mAP clip (Roboflow) explains mAP averaged over IoU thresholds without naming "@0.5:0.95"; the worksheet’s mAP@0.5 vs mAP@0.5:0.95 comparison (mid-sem Q10: the stricter one reads lower) is in the walkthrough. HI boundaries from the Gate Smashers Hindi captions; it opens with "is 95% accuracy really accurate?" but does not work an imbalance example, so it is credited only for the confusion matrix.

## Block 08

### English path — 5 clips, 38.0 min, 4/4 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | C4W3L01 Object Localization | DeepLearningAI | [0:20–8:50](https://www.youtube.com/watch?v=GSwYGkTfOKk&t=20s) | 8.5 | What a detector outputs: the target vector y = [pc, bx, by, bh, bw, c1, c2, c3], where pc is the object (confidence) score, bx, by the box centre, bh, bw its size, and c the class | Detection output: box, class, confidence |
| 2 | C4W3L08 Anchor Boxes | DeepLearningAI | [0:00–9:20](https://www.youtube.com/watch?v=RTlwl2bv0Tg&t=0s) | 9.3 | Anchor boxes: each grid cell gets several predefined shapes (tall for pedestrians, wide for cars); an object goes to the cell holding its midpoint and the anchor with the highest IoU; output 3×3×2×8 | Grid cells and anchor boxes |
| 3 | C4W3L09 YOLO Algorithm | DeepLearningAI | [0:00–6:45](https://www.youtube.com/watch?v=9s_FpMpdYW8&t=0s) | 6.8 | YOLO end to end: one forward pass outputs grid × anchors × (5 + classes), e.g. 19×19×5×8; drop low-probability boxes, then run NMS per class | Grid cells and anchor boxes; One-stage (YOLO) vs two-stage (Faster R-CNN) |
| 4 | C4W3L07 Nonmax Suppression | DeepLearningAI | [0:00–7:55](https://www.youtube.com/watch?v=VAo84c1hQX8&t=0s) | 7.9 | Non-maximum suppression: discard boxes with pc below a threshold, take the most confident box, suppress others with high IoU to it, repeat; run it per class | Confidence threshold and non-maximum suppression |
| 5 | C4W3L10 Region Proposals | DeepLearningAI | [0:00–5:30](https://www.youtube.com/watch?v=6ykvU9WuIws&t=0s) | 5.5 | Two-stage detectors: R-CNN proposes about 2,000 regions then classifies each (slow), Fast R-CNN shares the convolution, Faster R-CNN learns the proposals with a network; still slower than YOLO | One-stage (YOLO) vs two-stage (Faster R-CNN) |

### More videos

- [Object Detection Part 3: Faster R-CNN, Region Proposal Network and Intersection over Union](https://www.youtube.com/watch?v=68VE1gebfVc) — DataMListic, en, alternative: One-stage (YOLO) vs two-stage (Faster R-CNN)

Evidence: EN boundaries from English captions (Andrew Ng, DeepLearning.AI course 4 week 3). Ng closes the region-proposal video with his personal opinion that one-stage methods are more promising; the course answer for small, crowded objects is still a two-stage detector (contest 1 Q15). Ng’s anchor example (3×3 grid × 2 anchors) is the same arithmetic as contest 1 Q2 (13×13×3 = 507 boxes). The NMS IoU threshold trade-off (lower it to suppress more duplicates, contest 1 Q13) is shown in the walkthrough. No Hindi video for this block was checked.

## Block 09

### English path — 3 clips, 22.3 min, 4/5 topics

| # | Video | Channel | Clip | Min | What you learn | Covers |
|---|---|---|---|---|---|---|
| 1 | Deep SORT \| Object Tracking \| Perception for Self Driving Cars | Robotics with Sakshay | [2:05–13:55](https://www.youtube.com/watch?v=sPu-V5Qy3CY&t=125s) | 11.8 | Tracking by detection with persistent IDs (YOLO boxes every frame); the Kalman filter predicts each track’s next box under a constant-velocity model and is updated with the matched detection; IoU score matrix solved for the best total with the Hungarian algorithm (SORT); DeepSORT adds an appearance descriptor (cosine distance) and Mahalanobis gating | Tracking by detection and persistent IDs; Cost matrix and the Hungarian algorithm; Kalman filter: predict, match, update; SORT, DeepSORT and ByteTrack |
| 2 | The Munkres Assignment Algorithm (Hungarian Algorithm) | CompSci | [0:00–5:45](https://www.youtube.com/watch?v=cQ5MsiGaDY8&t=0s) | 5.8 | The Hungarian algorithm worked on a 3×3 cost matrix: subtract row minima, column minima, cover zeros with the fewest lines, shift, assign one zero per row and column for the cheapest total | Cost matrix and the Hungarian algorithm |
| 3 | Object Tracking YOLOv8 and ByteTrack (Player Tracking and ByteTrack Algorithm Explained) | Kevin Wood | Robotics & AI | [0:47–5:30](https://www.youtube.com/watch?v=6LGpf-a1K1Q&t=47s) | 4.7 | ByteTrack: split detections into high- and low-score sets, predict tracks with a Kalman filter, match high-score boxes first by IoU, then match leftover tracks to the low-score boxes, start new tracks only from unmatched high-score boxes | SORT, DeepSORT and ByteTrack |

### More videos

- [Visually Explained: Kalman Filters](https://www.youtube.com/watch?v=IFeCIbljreY) — Visually Explained, en, deeper: Kalman filter: predict, match, update

### Not covered by the English path

- **Tracking metrics: MOTA and ID switches**: MOTA (multiple object tracking accuracy) = 1 − (misses + false positives + ID switches) ÷ number of ground-truth objects, summed over all frames; it can go negative. An ID switch is counted each time a ground-truth object’s assigned track ID changes, the headline failure of a tracker (for example after an occlusion or when two people cross). The worksheet says to report MOTA and ID switches, not per-frame mAP alone; ByteTrack and DeepSORT exist to cut ID switches.

Evidence: EN boundaries from English captions. Sakshay’s SORT step maximises total IoU, which is the same as minimising total 1 − IoU. The Hungarian clip is a generic worker-to-job example; in tracking the matrix is tracks × detections with cost 1 − IoU (contest 1 Q25: total 1.2) and the walkthrough works that case. The ByteTrack clip is a code tutorial whose first five minutes explain the algorithm from the paper; an AI-voiced paper podcast (n3OpvFKasu0) was rejected. No clip teaching MOTA was found: the "Multiple Object Tracking" course channel teaches GOSPA for radar tracking instead. No Hindi video for this block.
