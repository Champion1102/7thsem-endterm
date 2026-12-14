# Computer Vision End-Sem: Coding Prep Guide (40% of the paper)

Built from the 22 course notebooks in this folder, in lecture order. The teacher's own Colab of "all the important codes" was not available, so this guide reconstructs it from the notebooks.

**How the answers were checked.** Every shape, parameter count and printed value below was produced by actually running the code (numpy 2.4, OpenCV 5.1, PyTorch 2.x, torchvision 0.29, scikit-learn 1.8, SciPy 1.17). Answers for YOLO (`ultralytics`), SAM (`segment_anything`) and the Hugging Face models (CLIP, DINOv2, GIT) come from the documented APIs; those weights were not downloaded.

**What the exam questions will probably look like.** The L6 AlexNet worksheet shows the teacher's style: code with `____` blanks plus an instructor answer key (`num_classes=3`, the ImageNet mean/std, `lr=1e-4`, `num_workers=2`, ...). Expect:
- fill-the-blank,
- "what is the output shape / printed value",
- "find the bug",
- "write a function that ...".

**How to use this guide.**
1. Learn the cheat sheet at the end first.
2. Write each CORE snippet once by hand without looking.
3. Do the practice questions with the answers hidden. Each answer is inside a collapsible "Answer" block.

---

## Contents

1. [L1: Image as numbers, noise, Gaussian kernel, convolution, median, bilateral](#l1)
2. [L2a: Colour spaces (BGR/RGB, HSV, YCrCb, LAB, Gray)](#l2a)
3. [L2b: Histogram equalisation and CLAHE](#l2b)
4. [L3: Canny edge detection from scratch](#l3)
5. [L4: SIFT, ratio test, homography](#l4)
6. [L5: LeNet and THE PyTorch training loop](#l5)
7. [L6a: AlexNet from scratch (worksheet)](#l6a)
8. [L6b: Pretrained AlexNet on imbalanced data (freeze/unfreeze, sampler, weighted loss)](#l6b)
9. [L6c: ResNet50 transfer learning (frozen backbone, new head)](#l6c)
10. [L8: YOLO11 detection and counting (+ NMS)](#l8)
11. [L9: Tracking with IoU, cost matrix, Hungarian, SORT/DeepSORT/BoT-SORT](#l9)
12. [L10: U-Net segmentation with Dice/IoU](#l10)
13. [L11: Hybrid ResNet18 features + SVM / Random Forest](#l11)
14. [L13: Vision Transformer from scratch](#l13)
15. [L18: Diffusion model (DDPM) on MNIST](#l18)
16. [L19: Deployment (quantisation, pruning, distillation, depthwise conv)](#l19)
17. [L20: Shipping (roofline, conv-BN folding, ONNX, cost, KV cache, drift)](#l20)
18. [CLIP zero-shot classification and retrieval](#clip1)
19. [CLIP internals: tiny ViT-CLIP and contrastive loss](#clip2)
20. [Vision foundation models: DINOv2, linear probe, SAM via HF](#fm)
21. [SAM (segment_anything): automatic masks and box prompts](#sam)
22. [VLM: fine-tuning GIT for image captioning](#vlm)
23. [Must-memorise API cheat sheet (one page)](#cheat)
24. [Priority ranking: what is most likely to be asked](#rank)

---

<a id="l1"></a>
## 1. L1: Image as numbers (Filters.ipynb)

**What it does.** Treats an image as a NumPy array, adds Gaussian and salt-and-pepper noise, then builds Gaussian blur (weighted average), median blur (rank filter) and a bilateral filter from scratch using only NumPy. PIL is used for file I/O only.

### CORE snippet

```python
import numpy as np
from PIL import Image

clean = np.asarray(Image.open("1.png").convert("L")).astype(float)  # (H, W); float so maths can't overflow

# ---- noise ----
rng   = np.random.default_rng(0)
noisy = clean + rng.normal(0, 8, clean.shape)   # Gaussian grain (values may leave 0..255)
sp    = rng.random(clean.shape)                 # one uniform U(0,1) per pixel
noisy[sp < 0.04] = 0                            # 4% pepper
noisy[sp > 0.96] = 255                          # 4% salt
noisy = np.clip(noisy, 0, 255)                  # ALWAYS clip before casting to uint8

# ---- 2-D Gaussian kernel ----
def gaussian_kernel(ksize, sigma):
    assert ksize % 2 == 1, "kernel size must be odd (needs a centre pixel)"
    r  = ksize // 2                             # radius: 2 for a 5x5
    ax = np.arange(-r, r + 1)                   # offsets -r..+r
    xx, yy = np.meshgrid(ax, ax)                # 2-D grids of x and y offsets
    k = np.exp(-(xx**2 + yy**2) / (2.0 * sigma**2))
    k /= (2.0 * np.pi * sigma**2)               # constant factor (cancels out on the next line anyway)
    k /= k.sum()                                # normalise: weights sum to 1, so brightness is preserved
    return k

# ---- replicate padding by clamping indices ----
def pad(img, r):
    H, W = img.shape
    rows = np.clip(np.arange(-r, H + r), 0, H - 1)   # -1 -> 0, H -> H-1 ...
    cols = np.clip(np.arange(-r, W + r), 0, W - 1)
    return img[np.ix_(rows, cols)]              # same as np.pad(img, r, mode="edge")

# ---- convolution: loop over the small kernel, not over the millions of pixels ----
def convolve2d(img, kernel):
    k = kernel.shape[0]; r = k // 2
    padded = pad(img, r)
    out = np.zeros_like(img, dtype=float)
    for i in range(k):
        for j in range(k):
            shifted = padded[i:i + img.shape[0], j:j + img.shape[1]]
            out += kernel[i, j] * shifted       # weight * neighbour, accumulated
    return out

def gaussian_blur(img, ksize=5, sigma=1.5):
    return convolve2d(img, gaussian_kernel(ksize, sigma))

# ---- median blur: stack all k*k shifted copies, sort, take the middle ----
def median_blur(img, ksize=3):
    r = ksize // 2
    padded = pad(img, r); H, W = img.shape
    windows = [padded[i:i+H, j:j+W] for i in range(ksize) for j in range(ksize)]
    stack = np.sort(np.stack(windows, axis=0), axis=0)   # (k*k, H, W), sorted per pixel
    return stack[(ksize * ksize) // 2]                   # middle element = median

# ---- array -> file ----
def array_to_image(arr, path):
    arr8 = np.clip(arr, 0, 255).astype(np.uint8)  # step 1 clamp, step 2 cast
    Image.fromarray(arr8).save(path)
    return arr8

# ---- colour: apply a 2-D filter channel by channel ----
def blur_rgb(img_rgb, ksize, sigma):
    ch = [gaussian_blur(img_rgb[:, :, i], ksize, sigma) for i in range(3)]
    return np.clip(np.stack(ch, axis=2), 0, 255).astype(np.uint8)

ks = int(2 * np.ceil(3 * sigma) + 1)              # window that covers about +/-3 sigma
```

Bilateral filter, the core lines only (multiplies a spatial weight by an intensity weight):

```python
for i in range(-r, r + 1):
    for j in range(-r, r + 1):
        spatial   = np.exp(-(i*i + j*j) / (2*sigma_s**2))                 # one number
        neighbour = padded[r+i:r+i+H, r+j:r+j+W]                          # shifted image
        range_w   = np.exp(-((neighbour - img)**2) / (2*sigma_r**2))      # per pixel: small if intensity differs
        w = spatial * range_w
        out += w * neighbour; wsum += w
return out / wsum                                                         # normalise per pixel
```

The OpenCV one-liners (commented out at the end of the notebook):

```python
cv2.GaussianBlur(img, (9, 9), sigmaX=1.5)                       # ksize is a tuple, odd
cv2.medianBlur(img_uint8, 3)                                    # ksize is a single odd int
cv2.bilateralFilter(img, d=9, sigmaColor=75, sigmaSpace=75)
```

Checked: the from-scratch `convolve2d` equals `cv2.filter2D(..., borderType=cv2.BORDER_REPLICATE)`, `median_blur` equals `cv2.medianBlur` exactly, and `gaussian_kernel(5,1)` equals `g @ g.T` with `g = cv2.getGaussianKernel(5, 1.0)`.

### Practice questions

**Q1 (output value).** `K3 = gaussian_kernel(3, 1.0)`. What are the centre, edge and corner weights, and what is `K3.sum()`?
<details><summary>Answer</summary>

```
[[0.0751 0.1238 0.0751]
 [0.1238 0.2042 0.1238]
 [0.0751 0.1238 0.0751]]   sum = 1.0
```
Centre 0.2042, edge 0.1238, corner 0.0751. For a 5x5 kernel with sigma 1, the centre is 0.1621 and the corner 0.0030.
</details>

**Q2 (output).** `demo = [[1,2,3],[4,5,6],[7,8,9]]`. What does `pad(demo, 1)` print, and what is `pad(demo, 2).shape`?
<details><summary>Answer</summary>

```
[[1 1 2 3 3]
 [1 1 2 3 3]
 [4 4 5 6 6]
 [7 7 8 9 9]
 [7 7 8 9 9]]
```
`pad(demo, 2).shape` is `(7, 7)`. In general the result is `(H + 2r, W + 2r)`.
</details>

**Q3 (value).** For the window `[52, 49, 255, 50, 51, 48, 47, 53, 50]`, what are the median and the mean? Which filter would you use for salt-and-pepper noise, and why?
<details><summary>Answer</summary>

Median = **50**, mean = **72.8**. The mean is dragged up by the 255 outlier, while the median ignores it. So use the median for salt-and-pepper noise.

On a flat 100-valued image with one 255 speck, a 3x3 median gives 100 everywhere, but a 3x3 mean gives 117 at the speck: (8*100 + 255)/9 = 117.2.
</details>

**Q4 (find the bug).**
```python
noisy = (clean + rng.normal(0, 12, clean.shape)).astype(np.uint8)
```
<details><summary>Answer</summary>

There is no clip before the cast, so out-of-range values wrap instead of saturating. `np.array([300., -5., 255.7]).astype(np.uint8)` gives `[44, 251, 255]`; with clipping first it gives `[255, 0, 255]`.

Fix: `np.clip(x, 0, 255).astype(np.uint8)`.

A related trap: `np.uint8(200) + np.uint8(100)` gives **44**, but `cv2.add` gives **255** (it saturates). Likewise `50 - 100` in uint8 gives **206**, but `cv2.subtract` gives **0**.
</details>

**Q5 (fill the blank / value).** `ks = int(2*np.ceil(3*sigma) + 1)`. What is `ks` for sigma = 0.8, 1.5, 3.0 and 6.0?
<details><summary>Answer</summary>

7, 11, 19, 37. Note that a bigger `k` with the same sigma barely changes the result: **sigma** controls the amount of blur, not k.
</details>

**Q6 (write a function).** Write `median_blur(img, ksize)` without loops over pixels.
<details><summary>Answer</summary>

See the CORE snippet. The key line is `np.sort(np.stack(windows, 0), 0)[(ksize*ksize)//2]`.
</details>

### Pitfalls
- `img.shape` is **(H, W)** or **(H, W, C)**: rows first. Index pixels as `img[y, x]`. `img.size` is H*W*C (the number of elements), not the dimensions.
- A PNG can load as **RGBA** with 4 channels. The notebook itself unpacks `r, g, b, _ = patch[i, j]`. Use `.convert("RGB")` or `.convert("L")`.
- Convert to `float` before filtering; `clip` then `astype(np.uint8)` before saving.
- The kernel must be normalised (sum = 1), otherwise the image gets brighter or darker. ksize must be odd.
- `convolve2d` here is technically **correlation** (the kernel is not flipped). For symmetric kernels like the Gaussian this makes no difference.
- Median keeps edges and removes 1-pixel specks, but only if a speck fills less than half the window. Gaussian smears specks. Bilateral preserves edges but is weak on salt-and-pepper noise.

---

<a id="l2a"></a>
## 2. L2a: Colour spaces (L2_color_spaces.ipynb)

**What it does.** Loads a BGR image with OpenCV and converts it to RGB (for display), HSV (colour masking with `inRange`), YCrCb (skin detection), LAB (CLAHE on the L channel only) and grayscale.

### CORE snippet

```python
import cv2, numpy as np

img = cv2.imread('demo_image.jpg')                 # BGR!  shape (H, W, 3), dtype uint8
if img is None:                                    # imread does NOT raise on a bad path, it returns None
    raise FileNotFoundError("Could not read 'demo_image.jpg'")

img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)     # only needed for plt.imshow
B, G, R = cv2.split(img)                           # unpack in BGR order

# ---- HSV: H in 0..179 (half-degrees to fit uint8), S and V in 0..255 ----
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
H, S, V = cv2.split(hsv)
lower_orange = np.array([5, 150, 50])              # hue 5-20 = orange, S>150 = vivid, V>50 = not too dark
upper_orange = np.array([20, 255, 255])
mask = cv2.inRange(hsv, lower_orange, upper_orange)   # (H, W) uint8 with values 0 or 255
extracted = cv2.bitwise_and(img, img, mask=mask)      # keep the pixels where mask = 255

# ---- YCrCb skin detector (channel order is Y, Cr, Cb) ----
ycrcb = cv2.cvtColor(img, cv2.COLOR_BGR2YCrCb)
lower_skin = np.array([0, 133, 77]); upper_skin = np.array([255, 173, 127])  # any Y; Cr 133-173; Cb 77-127
skin_mask = cv2.inRange(ycrcb, lower_skin, upper_skin)
skin_only = cv2.bitwise_and(img, img, mask=skin_mask)

# ---- LAB: enhance lightness only, colour stays the same ----
lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
L, a, b = cv2.split(lab)
clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
L_enhanced = clahe.apply(L)                        # apply() needs a single-channel uint8 image
lab_enhanced = cv2.merge([L_enhanced, a, b])
enhanced_bgr = cv2.cvtColor(lab_enhanced, cv2.COLOR_LAB2BGR)

# ---- Gray: Y = 0.299 R + 0.587 G + 0.114 B ----
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)       # shape (H, W): the channel axis is gone

# ---- round trip ----
back_to_bgr = cv2.cvtColor(cv2.cvtColor(img, cv2.COLOR_BGR2HSV), cv2.COLOR_HSV2BGR)
diff = cv2.absdiff(img, back_to_bgr)               # near 0 (small rounding loss)
```

### Practice questions

**Q1 (value).** What does `cv2.cvtColor(px, cv2.COLOR_BGR2HSV)` give for a BGR pixel of pure red `(0,0,255)`, pure blue `(255,0,0)`, pure green `(0,255,0)` and orange `(0,165,255)`? Does the orange pixel pass the orange mask?
<details><summary>Answer</summary>

| BGR pixel | HSV |
|---|---|
| red (0,0,255) | [0, 255, 255] |
| blue (255,0,0) | [120, 255, 255] |
| green (0,255,0) | [60, 255, 255] |
| orange (0,165,255) | [19, 255, 255] |

Hue 19 is inside [5, 20], so the mask value is 255 for orange and 0 for the other three (checked). OpenCV hue is degrees / 2.
</details>

**Q2 (value / bug).** What is the gray value of a BGR pure-red pixel `(0,0,255)` with `COLOR_BGR2GRAY`? What do you get if someone wrongly uses `COLOR_RGB2GRAY` on the BGR image?
<details><summary>Answer</summary>

`COLOR_BGR2GRAY` gives **76** (0.299 * 255). The wrong code `COLOR_RGB2GRAY` treats the 255 as blue and gives **29** (0.114 * 255). The image comes out with the wrong brightness and you get no error.
</details>

**Q3 (shape).** `img` is a 480x640 colour photo. What are `img.shape`, `gray.shape`, `mask.shape` and `mask.dtype` (from `inRange`)?
<details><summary>Answer</summary>

`(480, 640, 3)`, `(480, 640)`, `(480, 640)`, `uint8` (values 0 or 255 only).
</details>

**Q4 (write a function).** Write `red_mask(img_bgr)`. Red sits at both ends of the hue circle, so how do you catch both?
<details><summary>Answer</summary>

```python
def red_mask(img_bgr):
    hsv = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2HSV)
    m1 = cv2.inRange(hsv, np.array([0, 120, 70]),   np.array([10, 255, 255]))
    m2 = cv2.inRange(hsv, np.array([170, 120, 70]), np.array([179, 255, 255]))
    return cv2.bitwise_or(m1, m2)          # hue wraps around at 180
```
</details>

**Q5 (find the bug).**
```python
img = cv2.imread("a.jpg"); img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
hsv = cv2.cvtColor(img_rgb, cv2.COLOR_BGR2HSV)       # (1)
plt.imshow(img)                                       # (2)
```
<details><summary>Answer</summary>

(1) It feeds RGB data into a BGR conversion, so R and B are swapped and red comes out with hue around 120 (blue). Use `cv2.cvtColor(img, cv2.COLOR_BGR2HSV)` or `COLOR_RGB2HSV`.

(2) `plt.imshow` expects RGB, so the BGR image is displayed with a blue/red tint. Show `img_rgb` instead.
</details>

### Pitfalls
- **OpenCV is BGR; matplotlib, PIL and torchvision are RGB.**
- `cv2.imread` returns `None` on a bad path and does not raise. Always check.
- Hue range is **0-179** in OpenCV, not 0-360.
- Apply CLAHE to the **L channel** of LAB (or V of HSV), never to each RGB channel separately, because that shifts the colours.
- `cv2.merge` takes a **list** of channels, and every channel must be the same size and dtype.
- In `cv2.bitwise_and(img, img, mask=mask)`, the mask is a keyword argument and must be uint8 with the same H, W.

---

<a id="l2b"></a>
## 3. L2b: Histogram equalisation and CLAHE (L2_CLAHE_Histogram.ipynb)

**What it does.** Plots the histogram and CDF, then compares global histogram equalisation (GHE, `cv2.equalizeHist`: one look-up table for the whole image) with CLAHE (one table per tile, with a clip limit and bilinear blending). For colour images it applies CLAHE to the LAB L channel.

### CORE snippet

```python
import cv2, numpy as np

def ghe(img):                                  # global HE: grayscale uint8 only
    return cv2.equalizeHist(img)

def clahe(img, clip=3.0, grid=(8, 8)):         # Contrast Limited Adaptive HE
    return cv2.createCLAHE(clipLimit=clip, tileGridSize=grid).apply(img)

chest = cv2.imread(IMAGE_PATH, cv2.IMREAD_GRAYSCALE)   # load directly as (H, W)

# histogram and CDF
h, b = np.histogram(img.flatten(), bins=256, range=[0, 256])   # range end is 256, so each bin is 1 wide
cdf  = h.cumsum() / img.size                                    # normalised running total in [0, 1]

# GHE by hand: the LUT formula (checked: identical to cv2.equalizeHist)
hist    = np.bincount(img.ravel(), minlength=256)
cdf     = hist.cumsum()
cdf_min = cdf[cdf > 0].min()
lut     = np.round((cdf - cdf_min) / (img.size - cdf_min) * 255).clip(0, 255).astype(np.uint8)
equalised = lut[img]                                            # apply the LUT by fancy indexing

# colour-safe CLAHE (input is RGB here, e.g. skimage data)
def clahe_lab(img_rgb, clip=5.0, grid=(8, 8)):
    lab     = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2LAB)
    l, a, b = cv2.split(lab)
    l_eq    = cv2.createCLAHE(clipLimit=clip, tileGridSize=grid).apply(l)
    return cv2.cvtColor(cv2.merge([l_eq, a, b]), cv2.COLOR_LAB2RGB)

def clahe_per_channel(img_rgb, clip=8.0, grid=(8, 8)):          # the WRONG way (colour shift)
    cl = cv2.createCLAHE(clipLimit=clip, tileGridSize=grid)
    return np.stack([cl.apply(img_rgb[:, :, i]) for i in range(3)], axis=2)
```

### Practice questions

**Q1 (value).** An image has every pixel in 40..89. After `cv2.equalizeHist`, what are the min and max output values?
<details><summary>Answer</summary>

**0 and 255** (checked). GHE stretches the CDF so that the full range is used.
</details>

**Q2 (fill the blank).**
`h, b = np.histogram(img.flatten(), bins=____, range=[0, ____])` and `cdf = h.cumsum() / ____`
<details><summary>Answer</summary>

`256`, `256`, `img.size`. The range end must be 256, not 255; with 255 the 256 bins are narrower than one intensity level.
</details>

**Q3 (find the bug / what happens).** `cv2.createCLAHE(3.0, (8,8)).apply(img_bgr)` on a 3-channel image, and `cv2.equalizeHist(img.astype(np.float32))`.
<details><summary>Answer</summary>

Both raise `cv2.error` (checked). CLAHE and equalizeHist need a **single-channel 8-bit** image (CLAHE also accepts 16-bit). Split to LAB and use L, or convert to gray first.
</details>

**Q4 (concept as code).** Why does CLAHE need `clipLimit`, and what does `tileGridSize=(8,8)` mean?
<details><summary>Answer</summary>

The image is cut into an 8x8 grid of tiles, and each tile gets its own LUT (adaptive). Each tile histogram is clipped at `clipLimit` before building its CDF; this bounds the slope of the CDF so that noise in flat regions is not amplified. Neighbouring tile LUTs are bilinearly blended to avoid block artefacts. Use GHE when the lighting is uniform, and CLAHE (on L) when it is uneven, for medical images, or for colour images.
</details>

### Pitfalls
- GHE and CLAHE work on **one channel**. For colour, go BGR/RGB -> LAB, process L, merge, convert back.
- Per-channel RGB CLAHE distorts hue (the notebook measures the hue shift to prove this).
- `cv2.COLOR_RGB2LAB` vs `COLOR_BGR2LAB`: match the order the image was loaded in (skimage and PIL give RGB, cv2 gives BGR).

---

<a id="l3"></a>
## 4. L3: Canny edge detection from scratch (canny_edge_detection.ipynb)

**What it does.** Implements the five Canny steps with NumPy/SciPy: grayscale, Gaussian blur, Sobel gradients (magnitude and direction), non-maximum suppression, then double threshold with hysteresis using connected components.

### CORE snippet

```python
import numpy as np
from scipy.ndimage import gaussian_filter, convolve, label

blurred = gaussian_filter(img, sigma=1.4)                      # 1. denoise (img is a float gray in [0,1])

Kx = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=float)   # d/dx, fires on VERTICAL edges
Ky = np.array([[-1,-2,-1], [ 0, 0, 0], [ 1, 2, 1]], dtype=float)   # d/dy, fires on HORIZONTAL edges
Gx = convolve(blurred, Kx)                                     # 2. gradients
Gy = convolve(blurred, Ky)
magnitude = np.hypot(Gx, Gy)                                   # sqrt(Gx^2 + Gy^2)
direction = np.arctan2(Gy, Gx)                                 # radians in (-pi, pi]

def non_max_suppression(mag, angle):                           # 3. thin the edges to 1 px
    rows, cols = mag.shape
    out = np.zeros_like(mag)
    ang = np.degrees(angle) % 180                              # direction is a line: 45 and 225 are the same
    for i in range(1, rows - 1):
        for j in range(1, cols - 1):
            a = ang[i, j]
            if a < 22.5 or a >= 157.5: n1, n2 = mag[i, j-1],   mag[i, j+1]     # 0 deg   -> left/right
            elif a < 67.5:             n1, n2 = mag[i-1, j+1], mag[i+1, j-1]   # 45 deg
            elif a < 112.5:            n1, n2 = mag[i-1, j],   mag[i+1, j]     # 90 deg  -> up/down
            else:                      n1, n2 = mag[i-1, j-1], mag[i+1, j+1]   # 135 deg
            out[i, j] = mag[i, j] if mag[i, j] >= max(n1, n2) else 0          # keep only local maxima
    return out

nms = non_max_suppression(magnitude, direction)
mag_norm = nms / nms.max()                                     # 4. double threshold on [0,1]
strong = mag_norm >= 0.15
weak   = (mag_norm >= 0.05) & (mag_norm < 0.15)

def hysteresis(strong, weak):                                  # 5. keep weak pixels connected to strong ones
    combined = strong | weak
    labeled, _ = label(combined, structure=np.ones((3, 3)))    # 3x3 structure = 8-connectivity
    keep = np.unique(labeled[strong])                          # component ids that contain a strong pixel
    keep = keep[keep != 0]                                     # 0 = background
    return np.isin(labeled, keep).astype(float)

edges = hysteresis(strong, weak)

# The OpenCV one-liner (exam favourite): uint8 gray input, (low, high) thresholds, output 0/255
edges_cv = cv2.Canny(gray_u8, 100, 200)
```

### Practice questions

**Q1 (value).** `step` is a 5x6 image with 0 in the left columns and 1 from column 3. What does row 2 of `scipy.ndimage.convolve(step, Kx)` print, and what does `cv2.Sobel(step, cv2.CV_64F, 1, 0, ksize=3)` print? Does the sign difference break Canny?
<details><summary>Answer</summary>

- `convolve`: `[0, 0, -4, -4, 0, 0]`
- `cv2.Sobel`, `scipy correlate` and `cv2.filter2D`: `[0, 0, 4, 4, 0, 0]`

True convolution **flips** the kernel, so the sign reverses (checked). Canny is not affected: the magnitude is unchanged, and the direction moves by 180 degrees, which `% 180` removes.
</details>

**Q2 (output).** `np.degrees(np.arctan2(1, 0))` and `(-135) % 180`. Which neighbours does NMS compare for each?
<details><summary>Answer</summary>

- 90 degrees: the up/down neighbours, `mag[i-1,j]` and `mag[i+1,j]`.
- -135 % 180 = **45**: the diagonal pair `mag[i-1,j+1]` and `mag[i+1,j-1]`.
</details>

**Q3 (output).** `strong` is True only at (0,0); `weak` is True at (1,1) and (3,3). Which pixels does `hysteresis` keep? What changes with `label(combined)` (no structure argument)?
<details><summary>Answer</summary>

It keeps `(0,0)` and `(1,1)`, because (1,1) touches (0,0) diagonally in an 8-connected component, and drops (3,3). With the default structure (4-connectivity), the diagonal neighbour is a separate component (3 components instead of 2), so (1,1) is also dropped (checked).
</details>

**Q4 (fill the blank).** List the five steps in order and give the two `cv2.Canny` threshold arguments.
<details><summary>Answer</summary>

Gray, Gaussian blur, Sobel gradient (magnitude and direction), NMS, double threshold with hysteresis. `cv2.Canny(img, threshold1=low, threshold2=high)`; a high:low ratio of about 2:1 to 3:1 is typical.
</details>

### Pitfalls
- Blur **before** taking gradients; derivatives amplify noise.
- `np.arctan2(Gy, Gx)`: y comes first.
- NMS compares neighbours **along the gradient direction**, which is perpendicular to the edge.
- `cv2.Canny` needs uint8 input. The scratch version works on floats in [0,1].

---

<a id="l4"></a>
## 5. L4: SIFT, matching, homography (sift_classroom.ipynb)

**What it does.** Detects SIFT keypoints and 128-d descriptors, matches an image against a rotated copy using brute-force kNN plus Lowe's ratio test, then finds a cropped patch inside the scene with a RANSAC homography and draws its outline.

### CORE snippet

```python
import cv2, numpy as np

img      = cv2.imread('demo_image.jpg')
img_rgb  = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)              # SIFT works on intensity only

sift = cv2.SIFT_create()                                       # main package since OpenCV 4.4 (patent expired 2020)
keypoints, descriptors = sift.detectAndCompute(img_gray, None) # None = no mask
# descriptors: (N, 128) float32. Each keypoint has .pt (x, y), .size (scale), .angle (deg), .response
kp_strongest = max(keypoints, key=lambda k: k.response)
vis = cv2.drawKeypoints(img_rgb, keypoints, None, color=(0, 255, 0),
                        flags=cv2.DRAW_MATCHES_FLAGS_DRAW_RICH_KEYPOINTS)   # circle = scale, line = orientation

# ---- rotate the image by 30 deg ----
h, w = img_gray.shape                                          # rows (h) first
M = cv2.getRotationMatrix2D((w // 2, h // 2), angle=30, scale=1.0)   # centre is (x, y); M is 2x3
rotated = cv2.warpAffine(img, M, (w, h))                       # dsize = (width, height)
rotated_gray = cv2.cvtColor(rotated, cv2.COLOR_BGR2GRAY)

kp1, des1 = sift.detectAndCompute(img_gray, None)
kp2, des2 = sift.detectAndCompute(rotated_gray, None)

bf = cv2.BFMatcher()                                           # default NORM_L2: right for SIFT
matches = bf.knnMatch(des1, des2, k=2)                         # each item = (best, second best) DMatch
good = [m for m, n in matches if m.distance < 0.75 * n.distance]   # Lowe's ratio test

# ---- find an object patch in the scene ----
object_patch = img[y1:y2, x1:x2].copy()                        # rows are y, columns are x
kp_obj, des_obj = sift.detectAndCompute(cv2.cvtColor(object_patch, cv2.COLOR_BGR2GRAY), None)
kp_scene, des_scene = sift.detectAndCompute(img_gray, None)
good = [m for m, n in bf.knnMatch(des_obj, des_scene, k=2) if m.distance < 0.75 * n.distance]

src_pts = np.float32([kp_obj[m.queryIdx].pt   for m in good]).reshape(-1, 1, 2)  # queryIdx -> 1st arg
dst_pts = np.float32([kp_scene[m.trainIdx].pt for m in good]).reshape(-1, 1, 2)  # trainIdx -> 2nd arg
H, mask = cv2.findHomography(src_pts, dst_pts, cv2.RANSAC, ransacReprojThreshold=5.0)  # needs >= 4 points
print(f'Inliers: {mask.sum()} / {len(good)}')

h_obj, w_obj = object_patch.shape[:2]
object_corners = np.float32([[0, 0], [w_obj, 0], [w_obj, h_obj], [0, h_obj]]).reshape(-1, 1, 2)
scene_corners  = cv2.perspectiveTransform(object_corners, H)
located = img_rgb.copy()
cv2.polylines(located, [np.int32(scene_corners)], isClosed=True, color=(0, 255, 0), thickness=4)

matches_vis = cv2.drawMatches(img, kp1, rotated, kp2, good[:50], None,
                              flags=cv2.DrawMatchesFlags_NOT_DRAW_SINGLE_POINTS)
```

### Practice questions

**Q1 (shape).** What are the shapes of `descriptors`, `M` (from getRotationMatrix2D), `H` (from findHomography), `mask` and `scene_corners`? Why 128?
<details><summary>Answer</summary>

- `descriptors`: `(N, 128)` float32
- `M`: `(2, 3)`
- `H`: `(3, 3)`, with `H[2,2] = 1`
- `mask`: `(len(good), 1)` uint8
- `scene_corners`: `(4, 1, 2)`

128 = 4x4 spatial cells times 8 orientation bins. All checked.
</details>

**Q2 (value).** Write out `cv2.getRotationMatrix2D((320, 240), 30, 1.0)`.
<details><summary>Answer</summary>

```
[[ 0.866   0.5    -77.128]
 [-0.5     0.866  192.154]]
```
The 2x2 part is [[cos, sin], [-sin, cos]] with cos 30 = 0.866 and sin 30 = 0.5. The last column is the translation that keeps the centre fixed (checked).
</details>

**Q3 (fill the blank).** `good = [m for m, n in matches if m.distance < ____ * n.distance]`, with `matches = bf.knnMatch(des1, des2, k=____)`.
<details><summary>Answer</summary>

`0.75` and `2`. The ratio test needs the two nearest neighbours.
</details>

**Q4 (find the bug).**
```python
dst_pts = np.float32([kp_scene[m.queryIdx].pt for m in good]).reshape(-1,1,2)
patch = img[x1:x2, y1:y2]
```
<details><summary>Answer</summary>

(1) `queryIdx` indexes the **first** descriptor set (the object); scene points need `m.trainIdx`.

(2) Slicing is rows first: `img[y1:y2, x1:x2]`.
</details>

**Q5 (concept).** Why is the ratio test better than a fixed distance threshold? What is the minimum number of matches for a homography?
<details><summary>Answer</summary>

If the best match is barely better than the second best, it is ambiguous (repeated texture), so it is rejected. A fixed threshold cannot tell that apart. A homography needs **4** point pairs (8 degrees of freedom); RANSAC rejects the outliers.
</details>

### Pitfalls
- SIFT expects **grayscale** input.
- Point coordinates `.pt` are `(x, y)`, but array shapes are `(h, w)`.
- `warpAffine` dsize is `(w, h)`.
- SIFT descriptors are float, so use `NORM_L2` (the BFMatcher default). ORB descriptors are `(N, 32) uint8` and need `cv2.NORM_HAMMING`.
- Point arrays passed to findHomography and perspectiveTransform must be `float32` and shaped `(-1, 1, 2)`.

---

<a id="l5"></a>
## 6. L5: LeNet and the PyTorch training loop (LeNet Traininhg.ipynb)

**What it does.** Loads colon histopathology images with `ImageFolder` (32x32 grayscale), splits them 80/20 with `random_split`, and trains a Tanh/AvgPool LeNet with Adam and CrossEntropyLoss using the standard train/validate loop. It then runs ablations on input resolution, gray vs RGB, normalisation, learning rate with ReduceLROnPlateau, dropout and weight decay, augmentation, and early stopping.

**This is the single most reused piece of code in the course.** The same loop appears in L6 (x3), L10, L13, L18, L19, CLIP and the VLM notebook.

### CORE snippet

```python
import torch, torch.nn as nn, torch.optim as optim
from torchvision import datasets, transforms
from torch.utils.data import DataLoader, random_split

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

transform = transforms.Compose([
    transforms.Grayscale(),                     # 3 -> 1 channel (so in_channels=1)
    transforms.Resize((32, 32)),                # tuple = exact (H, W); a single int resizes the short side
    transforms.ToTensor(),                      # PIL HWC uint8 0..255 -> tensor CHW float 0..1
    transforms.Normalize([0.5], [0.5]),         # (x - 0.5)/0.5 -> [-1, 1]; one value per channel
])
dataset = datasets.ImageFolder(DATA_DIR, transform=transform)   # one sub-folder per class, sorted A-Z
train_size = int(0.8 * len(dataset)); val_size = len(dataset) - train_size
train_ds, val_ds = random_split(dataset, [train_size, val_size],
                                generator=torch.Generator().manual_seed(42))
train_loader = DataLoader(train_ds, batch_size=64, shuffle=True)   # shuffle train only
val_loader   = DataLoader(val_ds,   batch_size=64)

class LeNet(nn.Module):
    def __init__(self, img_size=32, in_channels=1, num_classes=2, dropout=0.0):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(in_channels, 6, kernel_size=5, padding=2),  # 1x32x32 -> 6x32x32
            nn.Tanh(),
            nn.AvgPool2d(2),                                      # -> 6x16x16
            nn.Conv2d(6, 16, kernel_size=5),                      # -> 16x12x12
            nn.Tanh(),
            nn.AvgPool2d(2),                                      # -> 16x6x6
        )
        conv_out = ((img_size // 2) - 4) // 2                    # 32 -> 6, 64 -> 14, 128 -> 30
        fc_in    = 16 * conv_out * conv_out                       # 576 for 32x32
        layers = [nn.Linear(fc_in, 120), nn.Tanh()]
        if dropout > 0: layers.append(nn.Dropout(dropout))
        layers += [nn.Linear(120, 84), nn.Tanh()]
        if dropout > 0: layers.append(nn.Dropout(dropout))
        layers.append(nn.Linear(84, num_classes))                 # raw logits; NO softmax (CE applies it)
        self.classifier = nn.Sequential(*layers)

    def forward(self, x):
        x = self.features(x)
        x = x.view(x.size(0), -1)                                 # flatten, keep the batch dim
        return self.classifier(x)

model     = LeNet(num_classes=2).to(DEVICE)
criterion = nn.CrossEntropyLoss()                                 # takes logits + integer labels
optimizer = optim.Adam(model.parameters(), lr=1e-3, weight_decay=0.0)
scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, patience=3, factor=0.5)

for epoch in range(EPOCHS):
    model.train()                                   # dropout ON, BatchNorm uses batch stats
    t_loss, correct, total = 0, 0, 0
    for X, y in train_loader:
        X, y = X.to(DEVICE), y.to(DEVICE)
        optimizer.zero_grad()                       # 1. clear old grads (they ACCUMULATE otherwise)
        out  = model(X)                             # 2. forward -> (B, num_classes) logits
        loss = criterion(out, y)                    # 3. loss
        loss.backward()                             # 4. backprop
        optimizer.step()                            # 5. update weights
        t_loss  += loss.item()                      # .item() -> python float (no graph kept)
        correct += (out.argmax(1) == y).sum().item()
        total   += y.size(0)
    train_loss, train_acc = t_loss / len(train_loader), correct / total

    model.eval()                                    # dropout OFF, BN uses running stats
    v_loss, correct, total = 0, 0, 0
    with torch.no_grad():                           # no graph -> less memory, faster
        for X, y in val_loader:
            X, y = X.to(DEVICE), y.to(DEVICE)
            out = model(X)
            v_loss  += criterion(out, y).item()
            correct += (out.argmax(1) == y).sum().item()
            total   += y.size(0)
    val_loss = v_loss / len(val_loader)
    scheduler.step(val_loss)                        # ReduceLROnPlateau needs the metric

    # early stopping (patience)
    if val_loss < best_val_loss:
        best_val_loss, patience_counter = val_loss, 0
    else:
        patience_counter += 1
        if patience_counter >= patience: break
```

Dataset mean/std for `Normalize` (Nuance 3):

```python
mean_sum = std_sum = 0.0
for imgs, _ in DataLoader(full_ds, batch_size=512):
    mean_sum += imgs.mean(); std_sum += imgs.std()
ds_mean = (mean_sum / len(loader)).item(); ds_std = (std_sum / len(loader)).item()
transforms.Normalize([ds_mean], [ds_std])
```

Augmentation (training only):

```python
transforms.RandomHorizontalFlip(), transforms.RandomVerticalFlip(), transforms.RandomRotation(15)
```
These go **before** `ToTensor()`.

### Practice questions

**Q1 (shapes).** Give the shape after every layer of `LeNet()` for input `(4, 1, 32, 32)`, and the output shape.
<details><summary>Answer</summary>

| Layer | Output |
|---|---|
| Conv(5, pad 2) | (4, 6, 32, 32) |
| Tanh | same |
| AvgPool | (4, 6, 16, 16) |
| Conv(5) | (4, 16, 12, 12) |
| AvgPool | (4, 16, 6, 6) |
| flatten | (4, 576) |
| Linear | (4, 120) |
| Linear | (4, 84) |
| Linear (output) | **(4, 2)** |

Formula: out = floor((W - K + 2P)/S) + 1. For example (32 - 5 + 4)/1 + 1 = 32, and (16 - 5)/1 + 1 = 12.
</details>

**Q2 (value).** How many parameters does `LeNet(img_size=32, in_channels=1, num_classes=2)` have? The worksheet says "about 60,000". Is that right for this code? What about `img_size=64`?
<details><summary>Answer</summary>

**82,146** (checked). The classic ~60k LeNet-5 has no `padding=2`, so it gets 16x5x5 = 400 features into fc1. Here fc1 receives 576 inputs.

With `img_size=64`: conv_out = (32 - 4)//2 = 14, fc_in = 16*14*14 = 3136, and the model has **389,346** parameters. An RGB input (`in_channels=3`) gives 82,446.
</details>

**Q3 (find the bug).** The transform is changed to `Resize((64,64))`, but the model is still `LeNet()` (default img_size=32). What error do you get?
<details><summary>Answer</summary>

`RuntimeError: mat1 and mat2 shapes cannot be multiplied (Bx3136 and 576x120)`. The flatten size no longer matches fc1. Pass `img_size=64`, or use `nn.AdaptiveAvgPool2d` as AlexNet does.

Similarly, RGB images without `Grayscale()` into `in_channels=1` give "expected input[...,3,32,32] to have 1 channels".
</details>

**Q4 (printed value).** `out = [[0.1, 2.0], [1.5, 0.3], [0.2, 0.9]]`, `y = [1, 0, 0]`. What are `out.argmax(1)` and `(out.argmax(1) == y).sum().item()`?
<details><summary>Answer</summary>

`tensor([1, 0, 1])` and **2**. Without `dim`, `argmax()` flattens the whole tensor, which is a classic bug.
</details>

**Q5 (find the bug).**
```python
for X, y in train_loader:
    out = model(X); loss = criterion(out, y)
    loss.backward(); optimizer.step()
```
<details><summary>Answer</summary>

`optimizer.zero_grad()` is missing, so gradients accumulate across batches. In the check, three backward passes of `2w` gave `grad = 6` instead of 2.

Also missing: `.to(DEVICE)` on X and y (device mismatch on GPU), and the `model.train()` / `model.eval()` switching.

Note that `zero_grad()` at the start of the step, or after `optimizer.step()` (as the VLM notebook does), are both correct. Calling it **between** `backward()` and `step()` is the bug.
</details>

**Q6 (fill the blank).** Fill in the order: `optimizer.____()`, `out = model(X)`, `loss = criterion(out, y)`, `loss.____()`, `optimizer.____()`.
<details><summary>Answer</summary>

`zero_grad`, `backward`, `step`.
</details>

### Pitfalls
- Never put `nn.Softmax` before `nn.CrossEntropyLoss`: CE expects raw logits.
- Labels for CE are `long` class indices of shape `(B,)`, not one-hot vectors.
- `model.eval()` alone does **not** disable gradients; use `torch.no_grad()` as well. And `torch.no_grad()` alone does **not** switch Dropout or BN to eval mode.
- `Normalize` comes **after** `ToTensor`. Augmentations go in the train transform only.
- `loss.item()` when accumulating; summing the `loss` tensors keeps the graph alive and leaks memory.
- Average loss over batches (`/ len(loader)`) or over samples (`loss.item() * B` then `/ len(dataset)`, as L6b does). Know both.

---

<a id="l6a"></a>
## 7. L6a: AlexNet from scratch (AlexNet_Lung_Worksheet.ipynb)

**What it does.** A worksheet with `____` blanks. It trains a 57M-parameter AlexNet from scratch on three lung classes at 128x128 with ImageNet normalisation, compares a no-augmentation baseline (which overfits) with augmentation, weight decay, dropout, a scheduler and early stopping, and restores the best checkpoint.

### CORE snippet (blanks filled with the instructor key)

```python
import random, numpy as np, torch, torch.nn as nn
from torchvision import transforms, datasets
from torch.utils.data import DataLoader, random_split

def set_seed(seed=42):                     # reproducibility: seed every RNG
    random.seed(seed); np.random.seed(seed)
    torch.manual_seed(seed); torch.cuda.manual_seed_all(seed)

count = len(os.listdir(folder))            # blank: images in one class folder

IMG_SIZE = 128
normalize = transforms.Normalize(mean=[0.485, 0.456, 0.406],    # blank: ImageNet RGB mean
                                 std=[0.229, 0.224, 0.225])     # blank: ImageNet RGB std
train_transform = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.RandomHorizontalFlip(),     # blank: augmentations valid for histopathology
    transforms.RandomVerticalFlip(),
    transforms.RandomRotation(20),
    transforms.ToTensor(), normalize,
])
val_transform = transforms.Compose([transforms.Resize((IMG_SIZE, IMG_SIZE)),
                                    transforms.ToTensor(), normalize])          # NO augmentation

# same folder, two transforms, same seed -> identical index split
full_train_view = datasets.ImageFolder(LUNG_DIR, transform=train_transform)
full_val_view   = datasets.ImageFolder(LUNG_DIR, transform=val_transform)
n_train = int(0.8 * len(full_train_view)); n_val = len(full_train_view) - n_train
train_ds, _ = random_split(full_train_view, [n_train, n_val], generator=torch.Generator().manual_seed(42))
_, val_ds   = random_split(full_val_view,   [n_train, n_val], generator=torch.Generator().manual_seed(42))
train_loader = DataLoader(train_ds, batch_size=64, shuffle=True,  num_workers=2, pin_memory=True)  # blank: 2
val_loader   = DataLoader(val_ds,   batch_size=64, shuffle=False, num_workers=2, pin_memory=True)

class AlexNet(nn.Module):
    def __init__(self, num_classes=3, dropout=0.5):                 # blank: 3 lung classes
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 64, kernel_size=11, stride=4, padding=2), nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=3, stride=2),
            nn.Conv2d(64, 192, kernel_size=5, padding=2), nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=3, stride=2),
            nn.Conv2d(192, 384, kernel_size=3, padding=1), nn.ReLU(inplace=True),
            nn.Conv2d(384, 256, kernel_size=3, padding=1), nn.ReLU(inplace=True),
            nn.Conv2d(256, 256, kernel_size=3, padding=1), nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=3, stride=2),
        )
        self.avgpool = nn.AdaptiveAvgPool2d((6, 6))      # any input size -> 256x6x6
        self.classifier = nn.Sequential(
            nn.Dropout(dropout), nn.Linear(256 * 6 * 6, 4096), nn.ReLU(inplace=True),
            nn.Dropout(dropout), nn.Linear(4096, 4096), nn.ReLU(inplace=True),
            nn.Linear(4096, num_classes),
        )
    def forward(self, x):
        x = self.features(x)
        x = self.avgpool(x)
        x = torch.flatten(x, 1)                          # same as x.view(x.size(0), -1)
        return self.classifier(x)

# inside run_experiment: keep the best checkpoint (early stopping)
if history["val_loss"][-1] < best_val_loss:
    best_val_loss = history["val_loss"][-1]
    best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}   # clone = real copy
    wait = 0
else:
    wait += 1
    if wait >= patience: break
...
if best_state is not None: model.load_state_dict(best_state)

baseline = run_experiment(base_model, base_train_loader, val_loader, label="baseline", epochs=15, lr=1e-4)  # blank: 1e-4
improved = run_experiment(AlexNet(num_classes=3, dropout=0.5), train_loader, val_loader, label="improved",
                          epochs=15, lr=1e-4, weight_decay=1e-4, use_scheduler=True, patience=4)   # blanks
```

### Practice questions

**Q1 (shapes).** Give the feature-map shapes after each conv/pool for a 128x128 input, then for 224x224. What does `avgpool` output?
<details><summary>Answer</summary>

| Layer | 128x128 input | 224x224 input |
|---|---|---|
| conv1 (k11, s4, p2) | 64x31x31 | 64x55x55 |
| pool | 64x15x15 | 64x27x27 |
| conv2 | 192x15x15 | 192x27x27 |
| pool | 192x7x7 | 192x13x13 |
| conv3 | 384x7x7 | 384x13x13 |
| conv4 | 256x7x7 | 256x13x13 |
| conv5 | 256x7x7 | 256x13x13 |
| pool | **256x3x3** | **256x6x6** |

`avgpool` always gives **256x6x6** (9216 features), so the classifier works for both sizes (checked). conv1 at 128: floor((128 - 11 + 4)/4) + 1 = 31.
</details>

**Q2 (value).** Parameter count of `AlexNet(num_classes=3)`?
<details><summary>Answer</summary>

**57,016,131** (about 57M; the notebook says "about 60 million"). Most of them are in `Linear(9216, 4096)`: 37.7M.
</details>

**Q3 (fill the blanks).** ImageNet `mean=[____]`, `std=[____]`; `num_classes=____`; `lr=____`; `num_workers=____`.
<details><summary>Answer</summary>

`[0.485, 0.456, 0.406]`, `[0.229, 0.224, 0.225]`, `3`, `1e-4`, `2`.
</details>

**Q4 (find the bug).** `best_state = model.state_dict()` (with no clone), later followed by `model.load_state_dict(best_state)`.
<details><summary>Answer</summary>

`state_dict()` returns references to the live tensors, so `best_state` keeps changing as training continues, and you "restore" the last epoch instead of the best one (checked). Use `{k: v.cpu().clone() for k, v in ...}` or `copy.deepcopy`.
</details>

**Q5 (concept).** Why do two `ImageFolder` "views" with the same seed work? What goes wrong with one dataset and `train_ds.dataset.transform = val_transform`?
<details><summary>Answer</summary>

`random_split` with the same seed gives identical index permutations, so train and val never overlap and each split keeps its own transform. A `Subset` shares the underlying dataset, so changing its transform changes the train split too: augmentation would leak into validation, or disappear from training.
</details>

### Pitfalls
- A big model on a small dataset overfits quickly. Regularisation matters much more for AlexNet (57M parameters) than for LeNet (82k).
- `ReLU(inplace=True)` saves memory but overwrites its input.
- The validation transform must not contain random augmentation.

---

<a id="l6b"></a>
## 8. L6b: Pretrained AlexNet on imbalanced data (alexNet_Training_on_imbalanced_data.ipynb)

**What it does.** Alzheimer MRI, 4 imbalanced classes. It uses ImageNet-pretrained `models.alexnet`, replaces `classifier[6]`, freezes `features` for 5 epochs then unfreezes them, balances batches with `WeightedRandomSampler`, also weights the CE loss, and reports accuracy, macro-F1, kappa, MCC, a classification report and a confusion matrix.

### CORE snippet

```python
from torchvision import models, transforms, datasets
from torch.utils.data import DataLoader, WeightedRandomSampler
from sklearn.metrics import f1_score, classification_report, confusion_matrix

train_transforms = transforms.Compose([
    transforms.Resize((256, 256)), transforms.CenterCrop(224),     # AlexNet expects 224
    transforms.RandomHorizontalFlip(), transforms.RandomVerticalFlip(), transforms.RandomRotation(15),
    transforms.RandomAffine(degrees=0, translate=(0.05, 0.05), shear=5),
    transforms.ColorJitter(brightness=0.3, contrast=0.3), transforms.RandomGrayscale(p=0.2),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])

# ---- imbalance 1: oversample rare classes ----
class_counts = np.zeros(NUM_CLASSES)
for _, label in train_dataset: class_counts[label] += 1        # (faster: np.bincount(train_dataset.targets))
class_weights  = 1.0 / class_counts                              # inverse frequency
sample_weights = torch.FloatTensor([class_weights[label] for _, label in train_dataset])
sampler = WeightedRandomSampler(weights=sample_weights, num_samples=len(train_dataset), replacement=True)
train_loader = DataLoader(train_dataset, batch_size=16, sampler=sampler, num_workers=2)  # NO shuffle=True

# ---- transfer learning ----
def build_alexnet(num_classes):
    model = models.alexnet(weights=models.AlexNet_Weights.DEFAULT)   # ImageNet weights
    model.classifier[6] = nn.Linear(4096, num_classes)                # replace the 1000-way output layer
    return model
model = build_alexnet(NUM_CLASSES).to(device)

for param in model.features.parameters():   # freeze the conv backbone
    param.requires_grad = False

# ---- imbalance 2: weighted loss ----
class_weights_tensor = torch.FloatTensor(class_weights / class_weights.sum() * NUM_CLASSES).to(device)
criterion = nn.CrossEntropyLoss(weight=class_weights_tensor)
optimizer = optim.Adam(model.parameters(), lr=1e-5)   # contains ALL params, so unfreezing later works

for epoch in range(NUM_EPOCHS):
    if epoch == 5:                                     # gradual unfreezing
        for param in model.features.parameters():
            param.requires_grad = True
    model.train()
    for images, labels in train_loader:
        images, labels = images.to(device), labels.to(device)
        optimizer.zero_grad()
        outputs = model(images)
        loss = criterion(outputs, labels)
        loss.backward(); optimizer.step()
        train_loss += loss.item() * images.size(0)     # sum per sample, then / len(dataset)
        train_preds_all.extend(outputs.argmax(1).cpu().numpy())
        train_labels_all.extend(labels.cpu().numpy())
    t_f1 = f1_score(train_labels_all, train_preds_all, average='macro') * 100

print(classification_report(all_labels, all_preds, target_names=class_names))
cm = confusion_matrix(all_labels, all_preds)                   # rows = actual, columns = predicted
torch.save(model.state_dict(), "alexnet_alzheimer.pth")       # save weights, not the whole object
```

### Practice questions

**Q1 (value).** The class counts are `[100, 300, 600]`. What are `class_weights = 1/counts` and the normalised loss weights `w / w.sum() * 3`?
<details><summary>Answer</summary>

`[0.01, 0.003333, 0.001667]`, which normalise to **`[2.0, 0.667, 0.333]`** (they sum to K = 3). The rare class gets 6x the weight of the common one.
</details>

**Q2 (find the bug).** `DataLoader(train_dataset, batch_size=16, sampler=sampler, shuffle=True)`
<details><summary>Answer</summary>

`ValueError: sampler option is mutually exclusive with shuffle` (checked). The sampler already randomises, so drop `shuffle`.
</details>

**Q3 (value).** With 4 classes, how many parameters are trainable after freezing `features`, out of how many in total? What does `models.alexnet().classifier[6]` print before it is replaced?
<details><summary>Answer</summary>

**54,550,532** trainable out of **57,020,228**. The frozen conv part is only about 2.47M parameters; almost all of AlexNet is in the FC layers. Before replacement: `Linear(in_features=4096, out_features=1000, bias=True)`.
</details>

**Q4 (find the bug).**
```python
for p in model.features.parameters(): p.requires_grad = False
optimizer = optim.Adam(filter(lambda p: p.requires_grad, model.parameters()), lr=1e-5)
...
if epoch == 5:
    for p in model.features.parameters(): p.requires_grad = True
```
<details><summary>Answer</summary>

The optimizer only knows the classifier parameters, so after unfreezing, `features` get gradients but are **never updated**. Either build the optimizer over all parameters (as the notebook does), or call `optimizer.add_param_group({'params': model.features.parameters(), 'lr': 1e-5})`, or rebuild the optimizer at epoch 5.
</details>

**Q5 (concept).** Why report macro-F1 rather than accuracy here? Is it a problem to use both the sampler and the weighted loss?
<details><summary>Answer</summary>

On imbalanced data, always predicting the majority class still gives high accuracy. Macro-F1 averages F1 over classes equally, so a rare class that is never found pulls it down.

Using both corrections can over-correct: the sampler already balances the batches, and the weighted loss then up-weights the rare classes a second time. Usually you pick one, or tune them together.
</details>

### Pitfalls
- **Replace the head.** AlexNet and VGG: `model.classifier[6]`. ResNet: `model.fc`. ViT (torchvision): `model.heads.head`.
- `weights=models.AlexNet_Weights.DEFAULT` is the current API; `pretrained=True` is deprecated.
- `requires_grad=False` must be set **before** building an optimizer that filters on it.
- In the confusion matrix, rows are actual and columns are predicted.
- `loss.item() * images.size(0)` and then `/ len(dataset)` gives the true per-sample mean even when the last batch is smaller.

---

<a id="l6c"></a>
## 9. L6c: ResNet50 transfer learning (resnetv1.ipynb)

**What it does.** Loads `resnet50(weights=ResNet50_Weights.IMAGENET1K_V2)`, freezes every parameter, replaces `fc` with Dropout, Linear(2048, 128), ReLU, Dropout, Linear(128, C), and optimises only `model.fc.parameters()`. During training the backbone stays in eval mode so the BatchNorm statistics stay fixed. It evaluates with a classification report and a confusion matrix.

### CORE snippet

```python
from torchvision import models, transforms, datasets
from torchvision.models import ResNet50_Weights

IMAGENET_MEAN = [0.485, 0.456, 0.406]; IMAGENET_STD = [0.229, 0.224, 0.225]
eval_transform = transforms.Compose([transforms.Resize((224, 224)), transforms.ToTensor(),
                                     transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD)])

model = models.resnet50(weights=ResNet50_Weights.IMAGENET1K_V2)
for param in model.parameters():                 # freeze EVERYTHING
    param.requires_grad = False
in_features = model.fc.in_features               # 2048 for resnet50 (512 for resnet18/34)
model.fc = nn.Sequential(                        # new modules default to requires_grad=True
    nn.Dropout(p=0.30),
    nn.Linear(in_features, 128), nn.ReLU(),
    nn.Dropout(p=0.20),
    nn.Linear(128, num_classes),
)
model = model.to(device)                         # move AFTER replacing fc

trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
criterion = nn.CrossEntropyLoss()
optimizer = torch.optim.Adam(model.fc.parameters(), lr=1e-3)    # only the head

def train_one_epoch(model, loader, criterion, optimizer, device):
    model.eval()                 # frozen backbone: BN keeps its ImageNet running stats
    model.fc.train()             # but Dropout in the head stays active
    running_loss = correct = total = 0
    for images, labels in loader:
        images, labels = images.to(device), labels.to(device)
        optimizer.zero_grad()
        outputs = model(images)
        loss = criterion(outputs, labels)
        loss.backward(); optimizer.step()
        running_loss += loss.item() * labels.size(0)
        correct += (outputs.argmax(dim=1) == labels).sum().item(); total += labels.size(0)
    return running_loss / total, correct / total

@torch.no_grad()                 # decorator form of `with torch.no_grad():`
def evaluate(model, loader, criterion, device):
    model.eval()
    ...

def denormalize(image):          # undo Normalize before plt.imshow
    mean = torch.tensor(IMAGENET_MEAN).view(3, 1, 1)   # (3,1,1) broadcasts over H, W
    std  = torch.tensor(IMAGENET_STD).view(3, 1, 1)
    return (image.cpu() * std + mean).clamp(0, 1)
plt.imshow(denormalize(images[i]).permute(1, 2, 0))    # CHW -> HWC for matplotlib
```

### Practice questions

**Q1 (value).** What are `model.fc.in_features` for resnet50 and resnet18? With `num_classes=4`, how many parameters are trainable in the new head? Total parameters?
<details><summary>Answer</summary>

2048 and 512.

Head: (2048*128 + 128) + (128*4 + 4) = **262,788** trainable. The total is **23,770,820** (the stock resnet50 has 25,557,032, of which 2,049,000 are in the original fc).
</details>

**Q2 (fill the blank).** `model.fc = nn.Linear(model.fc.________, num_classes)` and `optimizer = Adam(model.____.parameters())`
<details><summary>Answer</summary>

`in_features`, `fc`.
</details>

**Q3 (value).** After `Normalize(IMAGENET_MEAN, IMAGENET_STD)`, what does a pure white pixel (1,1,1) become? A pure black one?
<details><summary>Answer</summary>

- White: `[2.2489, 2.4286, 2.6400]`
- Black: `[-2.1179, -2.0357, -1.8044]`

This is why `denormalize` (x*std + mean) is needed before display, and why the values are clamped to [0,1].
</details>

**Q4 (find the bug).**
```python
model = models.resnet50(weights=...).to(device)
model.fc = nn.Linear(2048, 4)
out = model(images.to(device))
```
<details><summary>Answer</summary>

The new `fc` was created **after** `.to(device)`, so it sits on the CPU while the input is on CUDA, giving "Expected all tensors to be on the same device". Call `.to(device)` after replacing the head.
</details>

**Q5 (concept).** Why `model.eval(); model.fc.train()` inside training?
<details><summary>Answer</summary>

`requires_grad=False` freezes the weights, but BatchNorm in train mode still **updates its running mean and variance** from your batches (checked: one forward pass in train mode moves `running_mean`). Keeping the backbone in eval mode preserves the ImageNet statistics. `fc.train()` keeps the head's Dropout active.
</details>

### Pitfalls
- Pretrained models expect **RGB, 224x224, ImageNet normalisation**.
- `Resize(256)` with one int resizes the short side and keeps the aspect ratio; `Resize((256, 256))` forces the size.
- `torch.save(model.state_dict(), path)`, then `model.load_state_dict(torch.load(path, map_location=device))`.
- Linear probe vs fine-tune: freeze everything and train the head (cheap, small data), or unfreeze and use a low learning rate (more data).

---

<a id="l8"></a>
## 10. L8: YOLO11 object detection and counting (yolo11_object_counting.ipynb)

**What it does.** Loads a COCO-pretrained `YOLO("yolo11n.pt")` (80 classes), runs `model.predict(conf=...)`, reads each box's class, confidence and coordinates, counts objects per class with `Counter`, draws boxes with `result.plot()`, sweeps the confidence threshold, and filters by a target class.

### CORE snippet

```python
from ultralytics import YOLO
from collections import Counter

model = YOLO("yolo11n.pt")                  # n/s/m/l/x = nano..extra-large; weights download on first use
print(len(model.names))                     # 80; model.names is a dict {0: 'person', 1: 'bicycle', 2: 'car', ...}

results = model.predict(source="sample_image.jpg", conf=0.25, verbose=False)
result  = results[0]                        # a LIST, one Results object per image
print(f"Number of objects detected: {len(result.boxes)}")

class_counts = Counter()
for box in result.boxes:
    class_id   = int(box.cls[0])            # tensor -> python int (needed for the dict lookup)
    confidence = float(box.conf[0])         # 0..1
    x1, y1, x2, y2 = map(int, box.xyxy[0])  # pixel corners
    class_counts[model.names[class_id]] += 1
for name, count in class_counts.most_common():
    print(f"{name:<15} : {count}")

# vectorised form: result.boxes.xyxy (N,4), result.boxes.conf (N,), result.boxes.cls (N,)

annotated = result.plot()                   # numpy array in BGR order, with boxes drawn
plt.imshow(annotated[..., ::-1])            # BGR -> RGB (or cv2.cvtColor(annotated, cv2.COLOR_BGR2RGB))

for threshold in [0.1, 0.25, 0.5, 0.8]:     # threshold sweep
    res = model.predict(source=image_path, conf=threshold, verbose=False)[0]
    print(threshold, len(res.boxes))

target = "person"                           # filter one class
n = sum(1 for b in results_all.boxes if model.names[int(b.cls[0])] == target)
# or let YOLO filter: model.predict(img, classes=[0]); 'iou=' sets the NMS IoU threshold
```

**Also learn NMS** (YOLO's post-processing). The course notebooks never implement it, but the IoU function from L9 makes it a natural exam question:

```python
def nms(boxes, scores, iou_thr=0.5):
    order = np.argsort(scores)[::-1]          # highest score first
    keep = []
    while len(order) > 0:
        i = order[0]; keep.append(int(i))     # keep the best remaining box
        rest = order[1:]
        order = np.array([j for j in rest if compute_iou(boxes[i], boxes[j]) < iou_thr], dtype=int)
        # drop every box that overlaps the kept one too much (same object)
    return keep
# library: torchvision.ops.nms(boxes_tensor, scores_tensor, 0.5) -> kept indices sorted by score
```

### Practice questions

**Q1 (value).** `boxes = [[0,0,10,10],[1,1,11,11],[20,20,30,30],[0,0,9,10]]`, `scores = [0.9, 0.8, 0.7, 0.95]`. What does `nms(boxes, scores, 0.5)` return?
<details><summary>Answer</summary>

**`[3, 2]`**, the same as `torchvision.ops.nms` (checked).
- Box 3 (score 0.95) is kept.
- Box 0 is removed (IoU with box 3 = 0.9).
- Box 1 is removed (IoU with box 3 = 0.61).
- Box 2 does not overlap anything, so it is kept.
</details>

**Q2 (concept / output).** Going from `conf=0.1` to `0.8`, can the number of detections go up?
<details><summary>Answer</summary>

No. A higher threshold keeps a **subset** of the boxes, so the count can only stay the same or fall. Low thresholds give more false positives; high thresholds miss real objects.
</details>

**Q3 (find the bug).**
```python
for box in result.boxes:
    name = model.names[box.cls[0]]
plt.imshow(result.plot())
```
<details><summary>Answer</summary>

(1) `box.cls[0]` is a float tensor, and tensors hash by identity, so `dict[tensor]` raises **KeyError** (checked). Use `int(box.cls[0])`.

(2) `result.plot()` is BGR, so the displayed colours are swapped. Use `[..., ::-1]`.
</details>

**Q4 (write a function).** Write `count_objects(model, path, conf)` that returns a dict mapping class name to count.
<details><summary>Answer</summary>

```python
def count_objects(model, path, conf=0.25):
    r = model.predict(source=path, conf=conf, verbose=False)[0]
    return dict(Counter(model.names[int(c)] for c in r.boxes.cls))
```
</details>

### Pitfalls
- `model.predict(...)` returns a **list**; take `[0]` for one image.
- `box.xyxy` is in corner format (x1, y1, x2, y2); `box.xywh` is centre format.
- In `predict`, `conf=` filters by score and `iou=` is the NMS overlap threshold.
- COCO ids used in the course: 0 person, 2 car, 5 bus, 7 truck.

---

<a id="l9"></a>
## 11. L9: Object tracking with IoU, Hungarian, SORT, DeepSORT, BoT-SORT (Object_Tracking_Demo.ipynb)

**What it does.** Runs YOLO on video frames with `cv2.VideoCapture`, then links detections over time:
- **SimpleSORT**: IoU cost matrix (1 - IoU) plus Hungarian assignment (`linear_sum_assignment`), with a `max_age` for unmatched tracks.
- **DeepSORT** (`deep_sort_realtime`): adds a Kalman filter and appearance features.
- **BoT-SORT**: built into ultralytics via `model.track(persist=True)`.

It writes the annotated video with `cv2.VideoWriter`.

### CORE snippet

```python
import cv2, numpy as np
from scipy.optimize import linear_sum_assignment

def compute_iou(box1, box2):                     # boxes as [x1, y1, x2, y2]
    x1 = max(box1[0], box2[0]); y1 = max(box1[1], box2[1])    # top-left of the intersection
    x2 = min(box1[2], box2[2]); y2 = min(box1[3], box2[3])    # bottom-right of the intersection
    intersection = max(0, x2 - x1) * max(0, y2 - y1)          # max(0, .) -> 0 if they don't overlap
    area1 = (box1[2] - box1[0]) * (box1[3] - box1[1])
    area2 = (box2[2] - box2[0]) * (box2[3] - box2[1])
    union = area1 + area2 - intersection                       # subtract the double-counted overlap
    return intersection / union if union > 0 else 0.0

def build_cost_matrix(tracks, detections):       # rows = tracks, columns = detections
    cost = np.zeros((len(tracks), len(detections)))
    for i, trk in enumerate(tracks):
        for j, det in enumerate(detections):
            cost[i][j] = 1 - compute_iou(trk, det)            # low cost = good match
    return cost

row_ind, col_ind = linear_sum_assignment(cost)   # Hungarian: minimum total cost, one-to-one

class SimpleSORT:
    def __init__(self, iou_threshold=0.3, max_age=5):
        self.tracks, self.next_id = [], 1
        self.iou_thresh, self.max_age, self.id_switches = iou_threshold, max_age, 0
    def update(self, detections):
        if len(self.tracks) == 0:                              # first frame: everyone gets a new ID
            for det in detections:
                self.tracks.append({'box': det, 'id': self.next_id, 'age': 0}); self.next_id += 1
            return self.tracks
        cost = build_cost_matrix([t['box'] for t in self.tracks], detections)
        matched_t, matched_d, updated = set(), set(), []
        if cost.size > 0:
            for r, c in zip(*linear_sum_assignment(cost)):
                if cost[r][c] < (1 - self.iou_thresh):         # i.e. IoU > iou_thresh
                    updated.append({'box': detections[c], 'id': self.tracks[r]['id'], 'age': 0})
                    matched_t.add(r); matched_d.add(c)
        for r, trk in enumerate(self.tracks):                  # unmatched tracks survive max_age frames
            if r not in matched_t and trk['age'] < self.max_age:
                updated.append({**trk, 'age': trk['age'] + 1})
        for j, det in enumerate(detections):                   # unmatched detections -> new IDs
            if j not in matched_d:
                self.id_switches += 1
                updated.append({'box': det, 'id': self.next_id, 'age': 0}); self.next_id += 1
        self.tracks = updated
        return self.tracks

# ---- video loop ----
cap = cv2.VideoCapture(video_path)
W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
FPS = int(cap.get(cv2.CAP_PROP_FPS));       TOTAL = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
out = cv2.VideoWriter('sort_output.mp4', cv2.VideoWriter_fourcc(*'mp4v'), FPS, (W, H))   # size = (W, H)
while True:
    ret, frame = cap.read()                    # frame is BGR
    if not ret: break                          # end of video
    results = model(frame, conf=0.5, verbose=False)[0]
    detections = [list(map(int, b.xyxy[0])) for b in results.boxes if model.names[int(b.cls[0])] == 'car']
    for trk in sort_tracker.update(detections):
        if trk['age'] > 0: continue            # only draw tracks matched in this frame
        x1, y1, x2, y2 = trk['box']
        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
        cv2.putText(frame, f"ID#{trk['id']}", (x1, y1 - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
    out.write(frame)
cap.release(); out.release()

# ---- DeepSORT: detections as ([left, top, w, h], conf, class) ----
from deep_sort_realtime.deepsort_tracker import DeepSort
tracker = DeepSort(max_age=60, n_init=3, nn_budget=100)
detections.append(([x1, y1, x2 - x1, y2 - y1], float(box.conf[0]), 'car'))
for track in tracker.update_tracks(detections, frame=frame):   # frame used for appearance features
    if not track.is_confirmed(): continue                     # needs n_init consecutive hits
    tid = int(track.track_id); x1, y1, x2, y2 = map(int, track.to_ltrb())

# ---- BoT-SORT built into ultralytics ----
results = model.track(frame, tracker="botsort.yaml", conf=0.55, iou=0.50,
                      classes=[2, 5, 7], persist=True, verbose=False)[0]   # persist keeps IDs across calls
if results.boxes.id is not None:
    for box, tid in zip(results.boxes.xyxy, results.boxes.id): ...
```

### Practice questions

**Q1 (values).** Compute `compute_iou` for:
(a) `[0,0,10,10]` and `[5,5,15,15]`; (b) identical boxes; (c) `[0,0,10,10]` and `[10,10,20,20]`; (d) `[0,0,10,10]` and `[0,0,5,10]`; (e) `[0,0,4,4]` and `[2,0,6,4]`.
<details><summary>Answer</summary>

| Pair | Working | IoU |
|---|---|---|
| (a) | 25 / (100 + 100 - 25) | **0.1429** |
| (b) | identical | **1.0** |
| (c) | they only touch at a corner | **0.0** |
| (d) | 50 / 100 | **0.5** |
| (e) | 8 / 24 | **0.3333** |

All checked, and they match `torchvision.ops.box_iou`.
</details>

**Q2 (find the bug).** `intersection = (x2 - x1) * (y2 - y1)` (no `max(0, ...)`). What does it return for `[0,0,10,10]` and `[20,20,30,30]`?
<details><summary>Answer</summary>

**1.0** instead of 0. Both differences are -10, and (-10)*(-10) = 100 = intersection = union (checked). Disjoint boxes look like a perfect match.
</details>

**Q3 (output).** Tracks are `[[0,0,10,10],[20,20,30,30]]`; detections are `[[21,21,31,31],[1,1,11,11],[50,50,60,60]]`. Give the cost matrix and the Hungarian assignment. With `iou_threshold=0.3`, which matches are accepted, and what happens to detection 2?
<details><summary>Answer</summary>

```
cost = [[1.0,    0.3193, 1.0],
        [0.3193, 1.0,    1.0]]
```
`row_ind = [0, 1]`, `col_ind = [1, 0]`: track 0 goes to detection 1 and track 1 to detection 0, each with IoU 0.68 (checked). Both have cost 0.319 < 0.7, so both are accepted. Detection 2 is unmatched and gets a new ID.
</details>

**Q4 (find the bug).** A DeepSORT detection is passed as `([x1, y1, x2, y2], conf, 'car')`.
<details><summary>Answer</summary>

`deep_sort_realtime` expects `[left, top, width, height]`, so pass `[x1, y1, x2-x1, y2-y1]`. Read results back with `track.to_ltrb()`.
</details>

**Q5 (concept).** Why does SORT fail on fast objects, and what does DeepSORT add? What does the notebook's `id_switches` actually count?
<details><summary>Answer</summary>

When an object moves fast, its boxes in consecutive frames don't overlap, so IoU = 0, cost = 1, there is no match, and it gets a new ID. DeepSORT adds a **Kalman filter** (predicts the next position from velocity) and **appearance embeddings**, so matching survives motion and occlusion.

The `id_switches` counter increments for **every** unmatched detection, including objects that genuinely just appeared, so it over-counts true ID switches.

MOTA = 1 - (FN + FP + IDSW) / GT.
</details>

### Pitfalls
- `cv2.VideoWriter` frame size is `(W, H)`, and every frame written must have exactly that size and be BGR uint8.
- Always `cap.release()` and `out.release()`, or the file may be corrupt.
- `linear_sum_assignment` **minimises** cost, so use 1 - IoU (or pass `maximize=True` on an IoU matrix).
- In ultralytics tracking, without `persist=True` the IDs reset on each call.

---

<a id="l10"></a>
## 12. L10: U-Net brain-tumour segmentation (brain_tumor_unet_pytorch_notebook.ipynb)

**What it does.** Pairs each MRI slice with its `_mask` file and splits **by patient** to avoid leakage. A custom `Dataset` resizes the image (bilinear) and the mask (nearest), binarises the mask and applies flip augmentation to both. It trains a 4-level U-Net (DoubleConv + MaxPool encoder, ConvTranspose2d + concat-skip decoder, 1x1 output conv) with BCEWithLogits + Dice loss, tracks Dice and IoU, saves the best model by validation Dice, and predicts a mask by thresholding the sigmoid at 0.5.

### CORE snippet

```python
import torch, torch.nn as nn, torch.nn.functional as F
from torch.utils.data import Dataset, DataLoader
from PIL import Image
import numpy as np, random

class BrainTumorSegmentationDataset(Dataset):
    def __init__(self, pairs, image_size=256, augment=False):
        self.pairs, self.image_size, self.augment = pairs, image_size, augment
    def __len__(self):
        return len(self.pairs)
    def __getitem__(self, idx):
        image_path, mask_path = self.pairs[idx]
        image = Image.open(image_path).convert('RGB')
        mask  = Image.open(mask_path).convert('L')
        image = image.resize((self.image_size, self.image_size), Image.BILINEAR)
        mask  = mask.resize((self.image_size, self.image_size), Image.NEAREST)   # NEAREST keeps the mask binary
        image = np.array(image, dtype=np.float32) / 255.0                      # [0, 1]
        mask  = (np.array(mask, dtype=np.float32) > 0).astype(np.float32)      # any non-zero -> tumour = 1
        if self.augment and random.random() < 0.5:                             # same flip for image AND mask
            image = np.flip(image, axis=1).copy(); mask = np.flip(mask, axis=1).copy()   # .copy(): no negative strides
        image = torch.from_numpy(image).permute(2, 0, 1).float()               # HWC -> CHW
        mask  = torch.from_numpy(mask).unsqueeze(0).float()                    # (H, W) -> (1, H, W)
        return image, mask

class DoubleConv(nn.Module):                     # (conv3x3 -> BN -> ReLU) x 2; padding=1 keeps H, W
    def __init__(self, in_channels, out_channels):
        super().__init__()
        self.block = nn.Sequential(
            nn.Conv2d(in_channels, out_channels, kernel_size=3, padding=1),
            nn.BatchNorm2d(out_channels), nn.ReLU(inplace=True),
            nn.Conv2d(out_channels, out_channels, kernel_size=3, padding=1),
            nn.BatchNorm2d(out_channels), nn.ReLU(inplace=True))
    def forward(self, x):
        return self.block(x)

class UNet(nn.Module):
    def __init__(self, in_channels=3, out_channels=1, features=(32, 64, 128, 256)):
        super().__init__()
        self.downs, self.ups = nn.ModuleList(), nn.ModuleList()   # ModuleList so the params are registered
        self.pool = nn.MaxPool2d(kernel_size=2, stride=2)
        c = in_channels
        for f in features:
            self.downs.append(DoubleConv(c, f)); c = f
        self.bottleneck = DoubleConv(features[-1], features[-1] * 2)
        for f in reversed(features):
            self.ups.append(nn.ConvTranspose2d(f * 2, f, kernel_size=2, stride=2))  # x2 upsample, halve channels
            self.ups.append(DoubleConv(f * 2, f))                                    # f (skip) + f (up) = 2f in
        self.final_conv = nn.Conv2d(features[0], out_channels, kernel_size=1)        # logits, no sigmoid
    def forward(self, x):
        skip_connections = []
        for down in self.downs:
            x = down(x); skip_connections.append(x); x = self.pool(x)   # save BEFORE pooling
        x = self.bottleneck(x)
        skip_connections = skip_connections[::-1]                      # deepest skip first
        for idx in range(0, len(self.ups), 2):                          # ups = [upconv, dconv, upconv, dconv, ...]
            x = self.ups[idx](x)
            skip = skip_connections[idx // 2]
            if x.shape != skip.shape:                                   # odd sizes after pooling
                x = F.interpolate(x, size=skip.shape[2:], mode='bilinear', align_corners=False)
            x = torch.cat((skip, x), dim=1)                             # concatenate on the CHANNEL dim
            x = self.ups[idx + 1](x)
        return self.final_conv(x)

def dice_coefficient_from_logits(logits, targets, threshold=0.5, eps=1e-7):
    preds = (torch.sigmoid(logits) > threshold).float()
    intersection = (preds * targets).sum(dim=(1, 2, 3))                 # per image over C, H, W
    union = preds.sum(dim=(1, 2, 3)) + targets.sum(dim=(1, 2, 3))
    return ((2.0 * intersection + eps) / (union + eps)).mean()          # Dice = 2|A n B| / (|A| + |B|)

def iou_from_logits(logits, targets, threshold=0.5, eps=1e-7):
    preds = (torch.sigmoid(logits) > threshold).float()
    intersection = (preds * targets).sum(dim=(1, 2, 3))
    union = preds.sum(dim=(1, 2, 3)) + targets.sum(dim=(1, 2, 3)) - intersection
    return ((intersection + eps) / (union + eps)).mean()                # IoU = |A n B| / |A u B|

class DiceBCELoss(nn.Module):
    def __init__(self):
        super().__init__(); self.bce = nn.BCEWithLogitsLoss()          # sigmoid + BCE in one stable op
    def forward(self, logits, targets):
        bce_loss = self.bce(logits, targets)
        probs = torch.sigmoid(logits)                                   # SOFT dice: differentiable, no threshold
        inter = (probs * targets).sum(dim=(1, 2, 3))
        union = probs.sum(dim=(1, 2, 3)) + targets.sum(dim=(1, 2, 3))
        dice_loss = 1.0 - ((2.0 * inter + 1e-7) / (union + 1e-7)).mean()
        return bce_loss + dice_loss

# training: the standard loop; metrics use logits.detach()
# save the best:  if val_dice > best_val_dice: torch.save(model.state_dict(), best_model_path)

@torch.no_grad()
def predict_single_image(model, image_path, device, image_size=256, threshold=0.5):
    model.eval()
    image = Image.open(image_path).convert('RGB').resize((image_size, image_size), Image.BILINEAR)
    image_np = np.array(image, dtype=np.float32) / 255.0
    tensor = torch.from_numpy(image_np).permute(2, 0, 1).unsqueeze(0).float().to(device)  # (1, 3, H, W)
    prob = torch.sigmoid(model(tensor))[0, 0].cpu().numpy()                               # (H, W)
    return image_np, prob, (prob > threshold).astype(np.float32)
```

### Practice questions

**Q1 (shapes).** For `UNet()` with input `(2, 3, 256, 256)`, give each skip, the bottleneck, each decoder concat and the output. How many entries does `len(model.ups)` have?
<details><summary>Answer</summary>

| Stage | Shape |
|---|---|
| skips | (2,32,256,256), (2,64,128,128), (2,128,64,64), (2,256,32,32) |
| after the last pool | (2,256,16,16) |
| bottleneck | **(2,512,16,16)** |
| up + concat | (2,512,32,32) -> DoubleConv (2,256,32,32) |
| | (2,256,64,64) -> (2,128,64,64) |
| | (2,128,128,128) -> (2,64,128,128) |
| | (2,64,256,256) -> (2,32,256,256) |
| output | **(2,1,256,256)** |

`len(ups)` = **8** (4 ConvTranspose2d + 4 DoubleConv). Parameters: **7,765,985**. A 250x250 input still outputs 250x250 thanks to `F.interpolate` (all checked).
</details>

**Q2 (value).** pred (4x4) has ones at (0,0),(0,1),(1,0),(1,1); target has ones at (0,1),(0,2),(1,1),(1,2). Compute Dice and IoU.
<details><summary>Answer</summary>

Intersection = 2, |A| = |B| = 4. Dice = 2*2/8 = **0.5**. IoU = 2/(4 + 4 - 2) = **0.333** (checked). Identity: Dice = 2J/(1+J). Empty prediction and empty target give Dice = 1.0 thanks to eps.
</details>

**Q3 (fill the blank).** `self.ups.append(nn.ConvTranspose2d(f*____, f, kernel_size=____, stride=____))`, `x = torch.cat((skip, x), dim=____)`, `self.final_conv = nn.Conv2d(features[0], out_channels, kernel_size=____)`
<details><summary>Answer</summary>

`2`, `2`, `2`, `1` (channel dim), `1`.
</details>

**Q4 (find the bug).**
```python
logits = model(images)
loss = nn.BCEWithLogitsLoss()(torch.sigmoid(logits), masks)
```
<details><summary>Answer</summary>

Double sigmoid. `BCEWithLogitsLoss` already applies sigmoid internally, so pass **raw logits**. (Or use `nn.BCELoss` on probabilities, which is less stable.) A logit of 0 against target 1 gives BCE = ln 2 = 0.6931.
</details>

**Q5 (concept).** Why resize the mask with NEAREST, why split by patient, and why use Dice rather than accuracy?
<details><summary>Answer</summary>

- **NEAREST:** bilinear creates fractional values on the mask edges, so it is no longer binary.
- **Patient split:** slices of one patient are near-duplicates, so an image-level split leaks into the test set.
- **Dice:** tumour pixels are usually only a few percent of the image, so predicting all-background gives very high accuracy but a Dice score near 0.
</details>

### Pitfalls
- `nn.ModuleList`, not a Python list (otherwise the parameters are not registered or moved to the device).
- Save the skip **before** pooling; reverse the list for the decoder.
- Concatenate on `dim=1` (channels); `dim=0` would stack batches.
- Flip the image and mask together, and `.copy()` after `np.flip` before `torch.from_numpy`.
- The mask needs a channel dim `(B,1,H,W)` so it matches the logits.

---

<a id="l11"></a>
## 13. L11: Hybrid CNN features + classical ML (sorghum_resnet18_hybrid_svm_rf.ipynb)

**What it does.** Uses a frozen ImageNet ResNet18 with `fc = nn.Identity()` as a 512-d feature extractor, makes a stratified 75/10/15 split, extracts features once, then trains `StandardScaler + linear SVC` and a `RandomForestClassifier`. It evaluates accuracy, balanced accuracy, top-3, macro/weighted F1, ROC-AUC and confusion matrices.

### CORE snippet

```python
from torchvision import models, transforms, datasets
from torchvision.models import ResNet18_Weights
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.ensemble import RandomForestClassifier

# stratified 75 / 10 / 15
targets = np.array(base_dataset.targets)
train_idx, temp_idx = train_test_split(np.arange(len(base_dataset)), test_size=0.25,
                                       random_state=42, stratify=targets)            # 75 / 25
val_rel, test_rel = train_test_split(np.arange(len(temp_idx)), test_size=0.60,
                                     random_state=42, stratify=targets[temp_idx])    # 25 -> 10 / 15
val_idx, test_idx = temp_idx[val_rel], temp_idx[test_rel]

feature_transform = transforms.Compose([transforms.Resize(256), transforms.CenterCrop(224),
    transforms.ToTensor(), transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])])

def build_resnet18_feature_extractor(pretrained=True):
    model = models.resnet18(weights=ResNet18_Weights.DEFAULT if pretrained else None)
    model.fc = nn.Identity()                     # output = the 512-d pooled feature, not 1000 logits
    for p in model.parameters(): p.requires_grad = False
    return model.eval()

@torch.no_grad()
def extract_features(model, loader, device):
    model.eval(); feats, labels = [], []
    for images, batch_labels, _ in loader:
        f = model(images.to(device)).flatten(start_dim=1)        # (B, 512)
        feats.append(f.cpu().numpy()); labels.append(batch_labels.numpy())
    return np.concatenate(feats), np.concatenate(labels)

X_train, y_train = extract_features(feature_extractor, train_loader, DEVICE)   # (N_train, 512)

svm_model = make_pipeline(StandardScaler(),                     # SVM is scale-sensitive
                          SVC(kernel="linear", C=1.0, class_weight="balanced", probability=True, random_state=42))
svm_model.fit(X_train, y_train)
rf_model = RandomForestClassifier(n_estimators=300, class_weight="balanced_subsample", random_state=42, n_jobs=-1)
rf_model.fit(X_train, y_train)
y_pred, y_proba = svm_model.predict(X_test), svm_model.predict_proba(X_test)   # proba: (N, n_classes)
```

### Practice questions

**Q1 (shape).** What is `X_train.shape` with 750 training images? What would the output be without `fc = nn.Identity()`?
<details><summary>Answer</summary>

`(750, 512)`. Without Identity you get `(750, 1000)` ImageNet logits, which are less general features (checked: Identity gives `(B, 512)`).
</details>

**Q2 (value).** For 1000 images (4 balanced classes), how many land in train, val and test with the two-stage split above?
<details><summary>Answer</summary>

**750 / 100 / 150** (checked). The second split's `test_size=0.60` of the 25% gives 15% test, and the remaining 40% gives 10% val.
</details>

**Q3 (concept / bug).** Why is `StandardScaler` in the SVM pipeline but not before the Random Forest? What is wrong with `scaler.fit(np.vstack([X_train, X_test]))`?
<details><summary>Answer</summary>

SVMs use distances and margins, so features on different scales dominate; tree splits are scale-invariant. Fitting the scaler on the test data **leaks** test statistics. Always fit on train only; a `Pipeline` does this automatically.
</details>

### Pitfalls
- Feature extraction needs `model.eval()` + `no_grad()`. There is no augmentation, and `shuffle=False` is fine: the labels travel with the features.
- `class_weight="balanced"` is the sklearn equivalent of the weighted CE loss.
- `predict_proba` columns follow `model.classes_`.

---

<a id="l13"></a>
## 14. L13: Vision Transformer from scratch (ViT (1).ipynb)

**What it does.** Implements the four ViT equations:
- Patch embedding (a Conv2d with kernel = stride = patch size), plus a learnable class token and learnable position embeddings.
- Pre-norm encoder blocks: `x + MSA(LN(x))`, then `x + MLP(LN(x))`.
- A final LayerNorm and a Linear head on the class token.

It builds ViT-B/16 (86.6M parameters), trains a small ViT on CIFAR-10, and visualises the class-token attention and the position-embedding similarity.

### CORE snippet

```python
import torch, torch.nn as nn

class PatchEmbedding(nn.Module):
    def __init__(self, img_size=224, patch_size=16, in_channels=3, embed_dim=768):
        super().__init__()
        self.num_patches = (img_size // patch_size) ** 2                 # (224/16)^2 = 196
        self.proj = nn.Conv2d(in_channels, embed_dim,                    # cut into patches AND project,
                              kernel_size=patch_size, stride=patch_size) # all in one op (no overlap)
    def forward(self, x):            # (B, 3, 224, 224)
        x = self.proj(x)             # (B, 768, 14, 14)
        x = x.flatten(2)             # (B, 768, 196)   merge the grid dims
        x = x.transpose(1, 2)        # (B, 196, 768)   tokens first, as a Transformer expects
        return x

class MultiHeadSelfAttention(nn.Module):
    def __init__(self, embed_dim=768, num_heads=12):
        super().__init__()
        self.num_heads = num_heads
        self.head_dim  = embed_dim // num_heads                          # 64
        self.query = nn.Linear(embed_dim, embed_dim)
        self.key   = nn.Linear(embed_dim, embed_dim)
        self.value = nn.Linear(embed_dim, embed_dim)
        self.out   = nn.Linear(embed_dim, embed_dim)
    def forward(self, x):                                                # x: (B, N, D)
        B, N, D = x.shape
        q = self.query(x).reshape(B, N, self.num_heads, self.head_dim).transpose(1, 2)  # (B, h, N, d)
        k = self.key(x).reshape(B, N, self.num_heads, self.head_dim).transpose(1, 2)
        v = self.value(x).reshape(B, N, self.num_heads, self.head_dim).transpose(1, 2)
        scores  = (q @ k.transpose(-2, -1)) / (self.head_dim ** 0.5)   # (B, h, N, N); scaling stops softmax saturating
        weights = scores.softmax(dim=-1)                                 # each ROW sums to 1 (over keys)
        self.attn_weights = weights.detach()                             # saved for visualisation
        out = weights @ v                                                # (B, h, N, d)
        out = out.transpose(1, 2).reshape(B, N, D)                       # merge the heads back
        return self.out(out)

class MLP(nn.Module):
    def __init__(self, embed_dim=768, hidden_dim=3072):                  # 4x expansion
        super().__init__()
        self.fc1 = nn.Linear(embed_dim, hidden_dim); self.act = nn.GELU(); self.fc2 = nn.Linear(hidden_dim, embed_dim)
    def forward(self, x):
        return self.fc2(self.act(self.fc1(x)))

class EncoderBlock(nn.Module):
    def __init__(self, embed_dim=768, num_heads=12, hidden_dim=3072):
        super().__init__()
        self.norm1 = nn.LayerNorm(embed_dim); self.attn = MultiHeadSelfAttention(embed_dim, num_heads)
        self.norm2 = nn.LayerNorm(embed_dim); self.mlp  = MLP(embed_dim, hidden_dim)
    def forward(self, x):
        x = x + self.attn(self.norm1(x))      # Eq. 2: PRE-norm + residual
        x = x + self.mlp(self.norm2(x))       # Eq. 3
        return x

class VisionTransformer(nn.Module):
    def __init__(self, img_size=224, patch_size=16, in_channels=3, num_classes=1000,
                 embed_dim=768, depth=12, num_heads=12, hidden_dim=3072):
        super().__init__()
        self.patch_embed = PatchEmbedding(img_size, patch_size, in_channels, embed_dim)
        num_patches = self.patch_embed.num_patches
        self.class_token = nn.Parameter(torch.randn(1, 1, embed_dim) * 0.02)                   # learnable
        self.position_embedding = nn.Parameter(torch.randn(1, num_patches + 1, embed_dim) * 0.02)  # +1 for CLS
        self.blocks = nn.ModuleList([EncoderBlock(embed_dim, num_heads, hidden_dim) for _ in range(depth)])
        self.norm = nn.LayerNorm(embed_dim)
        self.head = nn.Linear(embed_dim, num_classes)
    def forward(self, x):
        B = x.shape[0]
        x = self.patch_embed(x)                               # (B, N, D)
        cls = self.class_token.expand(B, -1, -1)              # (B, 1, D); expand = no memory copy
        x = torch.cat([cls, x], dim=1)                        # (B, N+1, D); CLS at index 0
        x = x + self.position_embedding                       # Eq. 1 -> z0
        for block in self.blocks:
            x = block(x)
        x = self.norm(x)
        return self.head(x[:, 0])                             # Eq. 4: classify from the CLS token only

model = VisionTransformer(img_size=32, patch_size=4, num_classes=10,
                          embed_dim=192, depth=6, num_heads=6, hidden_dim=768)   # small CIFAR ViT

# class-token attention map (last block, average over heads)
attn = model.blocks[-1].attn.attn_weights[0].mean(dim=0)        # (65, 65)
class_to_patches = attn[0, 1:].reshape(8, 8)                    # row 0 = CLS, skip CLS column -> 64 -> 8x8
```

### Practice questions

**Q1 (shapes).** For input `(1, 3, 224, 224)` and ViT-B/16, give the shapes after `proj`, `flatten(2)`, `transpose(1,2)`, after adding CLS, of z0, the attention map and the output.
<details><summary>Answer</summary>

| Step | Shape |
|---|---|
| `proj` | (1, 768, 14, 14) |
| `flatten(2)` | (1, 768, 196) |
| `transpose(1,2)` | (1, 196, 768) |
| with CLS | (1, 197, 768) |
| z0 | (1, 197, 768) |
| attention map | **(1, 12, 197, 197)** |
| output | **(1, 1000)** |

Each patch vector is 16*16*3 = 768 numbers (all checked).
</details>

**Q2 (values).** Parameter count of ViT-B/16? Of the small CIFAR ViT (32px, patch 4, D 192, depth 6, heads 6, MLP 768)? How many tokens, and what is the head_dim?
<details><summary>Answer</summary>

- ViT-B/16: **86,567,656** (about 86M, as in the paper). One encoder block has 7,087,872.
- Small ViT: **2,693,578** parameters. It has (32/4)^2 = 64 patches, so **65 tokens**, the attention map is (B, 6, 65, 65), and head_dim = 192/6 = **32**. For ViT-B the head_dim is 768/12 = 64.

All checked.
</details>

**Q3 (find the bug).** A model built with `img_size=224` is fed a 256x256 image. What happens?
<details><summary>Answer</summary>

`RuntimeError: The size of tensor a (257) must match the size of tensor b (197)`. (256/16)^2 + 1 = 257 tokens, but the position embedding has 197 (checked). You must resize the input or interpolate the position embeddings.
</details>

**Q4 (find the bug).**
```python
x = torch.cat([x, cls], dim=1); ...; return self.head(x[:, 0])
weights = scores.softmax(dim=-2)
```
<details><summary>Answer</summary>

(1) CLS is appended at the end, but index 0 (a patch) is read. Put CLS first or read `x[:, -1]`.

(2) The softmax must be over the **keys** (`dim=-1`) so that each query's weights sum to 1.
</details>

**Q5 (fill the blank).** `self.num_patches = (img_size // ____) ** 2`, `nn.Conv2d(in_ch, embed_dim, kernel_size=____, stride=____)`, `scores = q @ k.transpose(-2,-1) / ____`
<details><summary>Answer</summary>

`patch_size`, `patch_size`, `patch_size`, `self.head_dim ** 0.5` (that is, sqrt(d_k)).
</details>

### Pitfalls
- `reshape` vs `view`: after a `transpose` the tensor is non-contiguous, so `.view` raises an error (checked). Use `.reshape` or `.contiguous().view`.
- The ViT block is pre-norm (LN inside the residual branch); the original Transformer was post-norm.
- Self-attention ignores token order, hence the position embeddings. With little data, a ViT trained from scratch underperforms a CNN (it lacks the CNN's built-in assumptions about images).

---

<a id="l18"></a>
## 15. L18: Diffusion model (DDPM) on MNIST (diffusion_model_mnist.ipynb)

**What it does.**
- Linear beta schedule (1e-4 to 0.02, T = 500) and the one-shot forward process `x_t = sqrt(a_bar) x0 + sqrt(1 - a_bar) eps`.
- A TinyUNet that predicts the noise, conditioned on a sinusoidal time embedding plus a class embedding (index 10 means "no label").
- MSE training with 10% label dropout.
- Reverse sampling with classifier-free guidance.

### CORE snippet

```python
import math, torch, torch.nn as nn, torch.nn.functional as F

class NoiseSchedule:
    def __init__(self, timesteps=500, device="cpu"):
        self.T = timesteps
        self.betas  = torch.linspace(1e-4, 0.02, timesteps, device=device)  # noise added per step
        self.alphas = 1.0 - self.betas
        self.alpha_bars = torch.cumprod(self.alphas, dim=0)                  # signal surviving up to step t
        self.sqrt_alpha_bars = torch.sqrt(self.alpha_bars)
        self.sqrt_one_minus_alpha_bars = torch.sqrt(1.0 - self.alpha_bars)
    def q_sample(self, x0, t, noise=None):               # x0 -> x_t in ONE shot (no loop over t)
        if noise is None: noise = torch.randn_like(x0)
        sqrt_ab    = self.sqrt_alpha_bars[t].view(-1, 1, 1, 1)            # (B,) -> (B,1,1,1) to broadcast
        sqrt_1m_ab = self.sqrt_one_minus_alpha_bars[t].view(-1, 1, 1, 1)
        return sqrt_ab * x0 + sqrt_1m_ab * noise, noise

transform = T.Compose([T.ToTensor(), T.Normalize([0.5], [0.5])])      # pixels in [-1, 1], like the noise

class SinusoidalTimeEmbedding(nn.Module):
    def __init__(self, dim): super().__init__(); self.dim = dim
    def forward(self, t):                                              # t: (B,) ints -> (B, dim)
        half  = self.dim // 2
        freqs = torch.exp(-math.log(10000) * torch.arange(half, device=t.device).float() / half)
        args  = t.float().unsqueeze(1) * freqs.unsqueeze(0)            # (B, half)
        return torch.cat([torch.sin(args), torch.cos(args)], dim=1)

# inside TinyUNet: emb = self.time_embed(t) + self.class_embed(y), with class_embed = nn.Embedding(num_classes + 1, emb_dim)
# ResBlock: h = conv1(silu(norm1(x))); h = h + emb_proj(emb)[:, :, None, None]; h = conv2(silu(norm2(h))); return h + skip(x)

# ---- training step ----
for x0, y in train_loader:
    x0, y = x0.to(device), y.to(device)
    B = x0.shape[0]
    y = y.clone()
    y[torch.rand(B, device=device) < P_UNCOND] = UNCOND_LABEL         # 10% "no label" -> enables CFG later
    t = torch.randint(0, schedule.T, (B,), device=device)             # a random timestep per image
    x_t, true_noise = schedule.q_sample(x0, t)
    pred_noise = model(x_t, t, y)
    loss = F.mse_loss(pred_noise, true_noise)                         # "guess the noise"
    opt.zero_grad(); loss.backward(); opt.step()

# ---- reverse process with classifier-free guidance ----
@torch.no_grad()
def sample(model, schedule, labels, guidance_scale=3.0, img_size=28, device="cpu"):
    model.eval()
    B = labels.shape[0]
    x = torch.randn(B, 1, img_size, img_size, device=device)          # start from pure noise
    uncond = torch.full_like(labels, model.class_embed.num_embeddings - 1)
    for t_step in reversed(range(schedule.T)):                        # T-1 ... 0
        t_batch = torch.full((B,), t_step, device=device, dtype=torch.long)
        eps_c = model(x, t_batch, labels)
        eps_u = model(x, t_batch, uncond)
        eps = eps_u + guidance_scale * (eps_c - eps_u)                # CFG
        a, ab, b = schedule.alphas[t_step], schedule.alpha_bars[t_step], schedule.betas[t_step]
        mean = (1 / torch.sqrt(a)) * (x - (b / torch.sqrt(1 - ab)) * eps)
        x = mean + torch.sqrt(b) * torch.randn_like(x) if t_step > 0 else mean   # no noise on the last step
    return x.clamp(-1, 1)
```

### Practice questions

**Q1 (values).** With T = 500 and betas = linspace(1e-4, 0.02), what are alpha_bar at t = 0, 99, 249, 499 and sqrt(alpha_bar) at t = 499? What does x_499 look like?
<details><summary>Answer</summary>

| t | alpha_bar |
|---|---|
| 0 | 0.9999 |
| 99 | 0.8125 |
| 249 | 0.2807 |
| 499 | **0.00635** |

At t = 499, sqrt(alpha_bar) = **0.0797** and sqrt(1 - alpha_bar) = 0.9968, so x_499 is almost pure noise (checked).
</details>

**Q2 (find the bug).** `sqrt_ab = self.sqrt_alpha_bars[t]` (no `.view`), with x0 of shape (8, 1, 28, 28).
<details><summary>Answer</summary>

`sqrt_ab` has shape (8,). Broadcasting lines it up with the **last** axis (28), giving "size of tensor a (8) must match ... (28) at dimension 3" (checked). Reshape it to (8, 1, 1, 1).
</details>

**Q3 (value).** With eps_uncond = 1.0 and eps_cond = 3.0, what is the guided eps for guidance_scale 0, 1 and 3?
<details><summary>Answer</summary>

**1.0, 3.0, 7.0**. A scale of 0 ignores the label, 1 is plain conditional, and above 1 pushes harder toward the label.
</details>

**Q4 (fill the blank).** `loss = F.____(pred_noise, ____)`; `t = torch.randint(0, ____, (B,))`; `nn.Embedding(num_classes + ____, emb_dim)`
<details><summary>Answer</summary>

`mse_loss`, `true_noise`, `schedule.T`, `1` (the extra index 10 is "unconditional").
</details>

**Q5 (shape).** What are the TinyUNet resolutions? What do `Conv2d(64,64,4,stride=2,padding=1)` on 28x28 and `ConvTranspose2d(128,128,4,2,1)` on 7x7 give? What is the time-embedding shape for t of shape (2,) with dim 256?
<details><summary>Answer</summary>

28 -> 14 -> 7 (bottleneck with self-attention) -> 14 -> 28. The conv gives 14x14 and the transposed conv gives 14x14. The time embedding is (2, 256). The output has the same shape as the input, (B, 1, 28, 28), because it is the predicted noise (checked).
</details>

### Pitfalls
- The data must be in [-1, 1] to match N(0, 1) noise, so normalise with 0.5/0.5 and display with vmin=-1, vmax=1.
- The network predicts the **noise**, not the clean image.
- Sampling loops `reversed(range(T))` under `no_grad`, in eval mode.
- Without label dropout during training, CFG has no unconditional model to compare against.

---

<a id="l19"></a>
## 16. L19: Making models shippable (CV_WS19_Deployment_Demo.ipynb)

**What it does.** Trains a small CIFAR CNN and reports parameters, disk size, and latency vs throughput (with warm-up and `cuda.synchronize`). It then demonstrates:
- fp16 conversion and dynamic int8 quantisation;
- L1 unstructured pruning;
- knowledge distillation (KL on temperature-softened logits);
- depthwise-separable convolutions;
- a fits-the-budget check.

### CORE snippet

```python
import torch, torch.nn as nn, torch.nn.functional as F, time, os, copy

class SmallDetector(nn.Module):                      # 32 -> 16 -> 8 -> 4
    def __init__(self, width=64):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, width, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(width, width*2, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(width*2, width*2, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2))
        self.head = nn.Sequential(nn.Flatten(), nn.Linear(width*2*4*4, 10))
    def forward(self, x): return self.head(self.features(x))

# ---- knowledge distillation loss ----
with torch.no_grad():
    t_logits = teacher(x)                                    # the teacher is frozen, in eval mode
soft = F.kl_div(F.log_softmax(logits / T_temp, dim=1),       # student: LOG-probs
                F.softmax(t_logits / T_temp, dim=1),         # teacher: probs
                reduction="batchmean") * (T_temp * T_temp)   # T^2 keeps the gradient scale
hard = F.cross_entropy(logits, y)
loss = alpha * soft + (1 - alpha) * hard

# ---- honest latency measurement ----
@torch.no_grad()
def measure(model, batch_size, iters=50, warmup=10):
    model.to(device).eval()
    x = torch.randn(batch_size, 3, 32, 32, device=device)
    for _ in range(warmup): model(x)                         # warm-up: cudnn autotune, caches
    if device.type == "cuda": torch.cuda.synchronize()       # GPU calls are async
    t0 = time.perf_counter()
    for _ in range(iters): model(x)
    if device.type == "cuda": torch.cuda.synchronize()
    dt = (time.perf_counter() - t0) / iters
    return dt * 1000, dt * 1000 / batch_size, batch_size / dt   # latency ms, per-item ms, throughput img/s

def size_mb_on_disk(model, path="/tmp/_m.pt"):
    torch.save(model.state_dict(), path); mb = os.path.getsize(path) / 1e6; os.remove(path); return mb

det_fp16 = copy.deepcopy(detector).half()                     # fp16: inputs must also be .half()
det_int8 = torch.quantization.quantize_dynamic(copy.deepcopy(detector).cpu().eval(), {nn.Linear}, dtype=torch.qint8)

import torch.nn.utils.prune as prune
for m in model.modules():
    if isinstance(m, nn.Conv2d):
        prune.l1_unstructured(m, name="weight", amount=0.8)  # zeroes the 80% smallest |w|, no speed-up on dense hardware

class DepthwiseSeparable(nn.Module):
    def __init__(self, cin, cout, k=3):
        super().__init__()
        self.depthwise = nn.Conv2d(cin, cin, k, padding=k//2, groups=cin, bias=False)  # one filter per channel
        self.pointwise = nn.Conv2d(cin, cout, 1, bias=False)                           # 1x1 channel mixing
    def forward(self, x): return self.pointwise(self.depthwise(x))
```

### Practice questions

**Q1 (values).** A model has 8M parameters. What is its size in fp32, fp16, int8 and int4? What is the fp32 to int8 compression?
<details><summary>Answer</summary>

32 MB, 16 MB, 8 MB, 4 MB; **4x** compression (size = parameters x bytes per parameter).
</details>

**Q2 (values).** Parameter counts for a standard 3x3 conv from 32 to 64 channels (no bias) vs depthwise-separable? What is the reduction?
<details><summary>Answer</summary>

Standard: 3*3*32*64 = **18,432**. Separable: 3*3*32 + 32*64 = 288 + 2048 = **2,336**. Reduction: **7.9x**, which equals 1/(1/Cout + 1/K^2) = 1/(1/64 + 1/9) (checked).
</details>

**Q3 (values).** Parameters of `SmallDetector(width=64)` and its fp32 size? Teacher width 96 vs student width 24?
<details><summary>Answer</summary>

- width 64: **243,722** parameters, about 0.97 MB in fp32.
- width 96: 531,466 parameters.
- width 24: 39,562 parameters.

The ratio is about 13.4x (checked). A 64x64 input crashes the head: (1x8192) vs (2048x10).
</details>

**Q4 (find the bug).** `F.kl_div(F.softmax(s/T, 1), F.softmax(t/T, 1))`
<details><summary>Answer</summary>

`kl_div` expects **log-probabilities** as its first argument, so use `F.log_softmax(s/T, 1)`. Also add `reduction="batchmean"` and multiply by T^2.

Temperature in action: softmax([2,1,0]) = [0.665, 0.245, 0.090] at T = 1, and [0.419, 0.326, 0.254] at T = 4 (checked). The softer distribution carries "dark knowledge" about which classes are similar.
</details>

**Q5 (concept).** Why do the warm-up and `torch.cuda.synchronize()` matter? Why does 80% unstructured pruning give no speed-up?
<details><summary>Answer</summary>

CUDA kernels run asynchronously, so without synchronize you time only the kernel launches, and the first calls include one-off setup costs.

Unstructured pruning leaves dense tensors full of zeros that standard hardware still multiplies. Structured (channel) pruning gives a genuinely smaller dense model.
</details>

### Pitfalls
- Latency (time per request) vs throughput (images per second): batching raises throughput but also raises per-batch latency.
- An fp16 model needs fp16 inputs (`x.half()`).
- Dynamic quantisation here touches only `nn.Linear` layers.

---

<a id="l20"></a>
## 17. L20: Shipping it (CV_WS20_Shipping_Demo.ipynb)

**What it does.**
- Roofline analysis: arithmetic intensity vs the hardware ridge point, to decide whether a layer is compute-bound or memory-bound.
- Folds BatchNorm into the preceding conv (the exact maths) and exports to ONNX.
- Latency-budget and cost-per-image arithmetic, and KV-cache savings.
- Population Stability Index (PSI) for label-free drift detection, and confidence-threshold routing to a human.

### CORE snippet

```python
def roofline(flops, bytes_moved, peak_flops, bandwidth):
    ai    = flops / bytes_moved            # arithmetic intensity, FLOP per byte
    ridge = peak_flops / bandwidth         # hardware ridge point
    return "compute-bound" if ai > ridge else "memory-bound"
flops = 2 * K * K * Cin * Cout * Hout * Wout * batch      # 1 multiply-add = 2 FLOPs

def fold_conv_bn(conv, bn):                 # at inference, BN is a fixed per-channel scale and shift
    fused = nn.Conv2d(conv.in_channels, conv.out_channels, conv.kernel_size,
                      stride=conv.stride, padding=conv.padding, bias=True)
    w = conv.weight.clone()
    b = conv.bias.clone() if conv.bias is not None else torch.zeros(conv.out_channels)
    scale = bn.weight / torch.sqrt(bn.running_var + bn.eps)          # gamma / sqrt(var + eps)
    fused.weight.data = w * scale.reshape(-1, 1, 1, 1)               # scale each output filter
    fused.bias.data   = (b - bn.running_mean) * scale + bn.bias      # (b - mu) * scale + beta
    return fused

torch.onnx.export(model.eval(), x, buf, input_names=["image"], output_names=["logits"], opset_version=17)

def cost_per_image(price_per_hour, throughput_img_s):
    return price_per_hour / (throughput_img_s * 3600)

def psi(reference, live, bins=10):         # Population Stability Index
    edges = np.percentile(reference, np.linspace(0, 100, bins + 1)); edges[0], edges[-1] = -np.inf, np.inf
    ref_pct  = np.histogram(reference, edges)[0] / len(reference) + 1e-6
    live_pct = np.histogram(live, edges)[0] / len(live) + 1e-6
    return np.sum((live_pct - ref_pct) * np.log(live_pct / ref_pct))
# PSI < 0.1 stable, 0.1-0.25 investigate, > 0.25 significant drift
auto = np.array(confidences) >= 0.85        # route the rest to a human/specialist
```

### Practice questions

**Q1 (value).** A layer does 1 GFLOP and moves 0.25 GB on hardware with 80 TFLOP/s and 1.6 TB/s. Is it compute-bound or memory-bound? What about a conv with Cin = Cout = 256, K = 3, 56x56 output, fp32, batch 1?
<details><summary>Answer</summary>

- The layer: arithmetic intensity = 1e9/0.25e9 = **4 FLOP/byte**, ridge = 80e12/1.6e12 = **50**, so it is **memory-bound** (optimise data movement: fewer bits, fusion).
- The conv: 3.70 GFLOP and 8.78 MB moved, so AI is about 421 > 50: **compute-bound**.
- For comparison, a 1x1 conv with 512 channels on a 7x7 map has AI of about 20.6: memory-bound (checked).
</details>

**Q2 (values).** An instance costs $3.00/hour and serves 200 img/s. What is the cost per million images? With $1.20/hour and 100 img/s, how many images per hour and what cost per million?
<details><summary>Answer</summary>

- $3.00 / (200*3600) = $4.17e-6 per image, about **$4.17 per million**.
- 100*3600 = **360,000 img/hour**, and $1.20 / 360,000 gives about **$3.33 per million** (checked).
</details>

**Q3 (values).** The latency budget at 30 fps is 33 ms. Do pre 5 + inference 20 + post 6 fit? What if inference is 25? How much attention work is there for 1024 tokens with and without a KV cache?
<details><summary>Answer</summary>

- 31 ms fits; 36 ms fails.
- Without a cache the work is 1 + 2 + ... + 1024 = **524,800**; with a cache it is **1,024**, a speed-up of 512.5x. For 16 tokens: 136 vs 16, or 8.5x (checked).
</details>

**Q4 (concept / code).** Why can BN be folded into the conv? Write the fused weight and bias.
<details><summary>Answer</summary>

At inference BN uses fixed running stats: y = gamma (x - mu)/sqrt(var + eps) + beta, which is linear in x. So W' = W * gamma/sqrt(var + eps) (per output channel), and b' = (b - mu) * gamma/sqrt(var + eps) + beta. The maximum difference from conv + BN was 4.8e-6 (checked). It must be done in `eval()` mode.
</details>

---

<a id="clip1"></a>
## 18. CLIP zero-shot classification (CLIP/clip_zero_shot_class_demo.ipynb)

**What it does.** Loads `openai/clip-vit-base-patch32` with Hugging Face `CLIPProcessor` and `CLIPModel`. It turns labels into prompts ("a photo of ..."), scores one image against many texts (`logits_per_image.softmax(dim=1)`), ranks many images against one text (`logits_per_text`), and builds a cosine-similarity matrix from normalised `image_embeds` and `text_embeds`.

### CORE snippet

```python
import torch
from transformers import CLIPProcessor, CLIPModel

model_name = "openai/clip-vit-base-patch32"
device = "cuda" if torch.cuda.is_available() else "cpu"
processor = CLIPProcessor.from_pretrained(model_name)          # resize/crop/normalise images + tokenise text
model = CLIPModel.from_pretrained(model_name).to(device)       # image encoder + text encoder
model.eval()

def classify_image(image, labels):                              # image: PIL
    prompts = [f"a photo of {label}" for label in labels]       # prompt engineering helps
    inputs = processor(text=prompts, images=image, return_tensors="pt", padding=True).to(device)
    with torch.no_grad():
        outputs = model(**inputs)                                # ** unpacks input_ids, attention_mask, pixel_values
    scores = outputs.logits_per_image.softmax(dim=1)[0].cpu().numpy()   # (n_images, n_texts) -> row of image 0
    return list(zip(labels, scores))

def rank_images(query, image_dict):                             # text -> images (retrieval)
    names, image_list = list(image_dict.keys()), list(image_dict.values())
    inputs = processor(text=[query], images=image_list, return_tensors="pt", padding=True).to(device)
    with torch.no_grad():
        scores = model(**inputs).logits_per_text.softmax(dim=1)[0].cpu().numpy()  # (n_texts, n_images)
    return sorted(zip(names, scores), key=lambda x: x[1], reverse=True)

# shared embedding space: cosine-similarity matrix
with torch.no_grad():
    outputs = model(**processor(text=text_prompts, images=list(images.values()),
                                return_tensors="pt", padding=True).to(device))
    image_features = torch.nn.functional.normalize(outputs.image_embeds, dim=1)   # (n_img, 512)
    text_features  = torch.nn.functional.normalize(outputs.text_embeds,  dim=1)   # (n_txt, 512)
similarity_matrix = (image_features @ text_features.T).cpu().numpy()             # (n_img, n_txt), in [-1, 1]
```

Equivalent explicit form (good to know): `model.get_image_features(pixel_values=...)` and `model.get_text_features(input_ids=..., attention_mask=...)`, then normalise, then `logit_scale.exp() * img @ txt.T`.

### Practice questions

**Q1 (shapes).** One image and 4 labels: what are the shapes of `logits_per_image` and `logits_per_text`? With 4 images and 4 prompts, what is the shape of `similarity_matrix`? What is the embedding dim of ViT-B/32?
<details><summary>Answer</summary>

`(1, 4)` and `(4, 1)` (they are transposes of each other); `(4, 4)`; **512**.
</details>

**Q2 (find the bug).** `scores = outputs.logits_per_image.softmax(dim=0)[0]` with one image.
<details><summary>Answer</summary>

On a (1, 4) tensor, a softmax over dim 0 normalises each column of length 1, so every score is **1.0** (checked). The softmax must be over the labels: `dim=1` (or `dim=-1`). With dim=1, logits like [3, 1, 0.5, 0.2] give [0.782, 0.106, 0.064, 0.048], which sum to 1.
</details>

**Q3 (concept).** Why are these scores not "true" probabilities? What changes when you add a fifth label?
<details><summary>Answer</summary>

The softmax is taken **only over the labels you supplied**, so the scores are relative. Adding a label redistributes the probability mass and changes every score; the image itself never changed. Prompt wording also changes the text embedding, so "cat" and "a photo of a cat" score differently.
</details>

**Q4 (write a function).** Return the top-1 label for an image.
<details><summary>Answer</summary>

```python
def top1(image, labels):
    inputs = processor(text=[f"a photo of {l}" for l in labels], images=image,
                       return_tensors="pt", padding=True).to(device)
    with torch.no_grad():
        idx = model(**inputs).logits_per_image.argmax(dim=1).item()
    return labels[idx]
```
</details>

### Pitfalls
- `padding=True` is needed for prompts of different lengths. Use `return_tensors="pt"`, and `.to(device)` on the processor output (a BatchEncoding).
- Normalise before the dot product if you want cosine similarity; `logits_per_image` already includes normalisation and the learned temperature.
- Zero-shot means no training at all, so no optimizer and `torch.no_grad()`.

---

<a id="clip2"></a>
## 19. CLIP internals: tiny ViT-CLIP and the contrastive loss (CLIP/clip_vit_training_internals_demo.ipynb)

**What it does.** Builds a CLIP from scratch on 4 image-caption pairs:
- an `unfold`-based patchify, a tiny ViT image encoder with CLS + position embeddings + `nn.TransformerEncoder`;
- a word-level tokenizer with [PAD]/[CLS] and a tiny Transformer text encoder with a padding mask;
- projection heads, L2 normalisation and a learnable temperature;
- the symmetric cross-entropy (contrastive) loss trained with AdamW until the diagonal dominates.

### CORE snippet

```python
import math, re, torch, torch.nn as nn, torch.nn.functional as F

def image_to_tensor(image):                         # PIL -> (3, 64, 64) in [-1, 1]
    array = np.array(image).astype("float32") / 255.0
    return torch.tensor((array - 0.5) / 0.5).permute(2, 0, 1)

def words(text): return re.findall(r"[a-z]+", text.lower())
vocab = {"[PAD]": 0, "[CLS]": 1}
for caption in captions:
    for w in words(caption):
        if w not in vocab: vocab[w] = len(vocab)
max_length = 1 + max(len(words(c)) for c in captions)            # +1 for [CLS]
token_batch = torch.zeros(len(captions), max_length, dtype=torch.long)   # 0 = [PAD]
for row, caption in enumerate(captions):
    ids = [vocab["[CLS]"]] + [vocab[w] for w in words(caption)]
    token_batch[row, :len(ids)] = torch.tensor(ids)

patch_size = 16
def patchify(images):                               # [B, C, H, W] -> [B, num_patches, C*p*p]
    patches = images.unfold(2, patch_size, patch_size).unfold(3, patch_size, patch_size)  # B,C,4,4,16,16
    patches = patches.permute(0, 2, 3, 1, 4, 5)                                            # B,4,4,C,16,16
    return patches.reshape(images.shape[0], -1, 3 * patch_size * patch_size)               # B,16,768

class TinyViTImageEncoder(nn.Module):
    def __init__(self, image_size=64, patch_size=16, width=64, layers=2, heads=4):
        super().__init__()
        self.num_patches = (image_size // patch_size) ** 2
        self.patch_projection = nn.Linear(3 * patch_size * patch_size, width)   # Linear instead of Conv2d
        self.cls_token = nn.Parameter(torch.randn(1, 1, width) * 0.02)
        self.position_embedding = nn.Parameter(torch.randn(1, self.num_patches + 1, width) * 0.02)
        block = nn.TransformerEncoderLayer(d_model=width, nhead=heads, dim_feedforward=width * 2,
                                           batch_first=True, dropout=0.0)        # batch_first: (B, N, D)
        self.transformer = nn.TransformerEncoder(block, num_layers=layers)
        self.layer_norm = nn.LayerNorm(width)
    def forward(self, images):
        tokens = self.patch_projection(patchify(images))
        tokens = torch.cat([self.cls_token.expand(images.shape[0], -1, -1), tokens], dim=1)
        tokens = tokens + self.position_embedding
        return self.layer_norm(self.transformer(tokens)[:, 0])                  # CLS vector

class TinyTextEncoder(nn.Module):  # same idea: nn.Embedding + positions + TransformerEncoder
    def forward(self, token_ids):
        tokens = self.token_embedding(token_ids) + self.position_embedding[:, :token_ids.shape[1]]
        pad_mask = token_ids == self.pad_id                                     # True = IGNORE this position
        encoded = self.transformer(tokens, src_key_padding_mask=pad_mask)
        return self.layer_norm(encoded[:, 0])

class TinyCLIP(nn.Module):
    def __init__(self, vocab_size, max_length, width=64, embed_dim=32):
        super().__init__()
        self.image_encoder = TinyViTImageEncoder(width=width)
        self.text_encoder  = TinyTextEncoder(vocab_size, max_length, width=width)
        self.image_projection = nn.Linear(width, embed_dim)                     # into the SHARED space
        self.text_projection  = nn.Linear(width, embed_dim)
        self.logit_scale = nn.Parameter(torch.tensor(math.log(1 / 0.07)))       # learnable temperature
    def forward(self, images, token_ids):
        img = F.normalize(self.image_projection(self.image_encoder(images)), dim=-1)
        txt = F.normalize(self.text_projection(self.text_encoder(token_ids)), dim=-1)
        return self.logit_scale.exp() * img @ txt.T                             # (N_img, N_txt)

def clip_loss(logits):
    labels = torch.arange(logits.shape[0], device=logits.device)   # correct pairs are on the diagonal
    image_to_text = F.cross_entropy(logits, labels)                # each row: pick the right caption
    text_to_image = F.cross_entropy(logits.T, labels)              # each column: pick the right image
    return (image_to_text + text_to_image) / 2

optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)
for step in range(301):
    model.train(); optimizer.zero_grad()
    loss = clip_loss(model(image_batch, token_batch))
    loss.backward(); optimizer.step()
```

### Practice questions

**Q1 (printed value).** For the captions "a photo of a cat", "a photo of coffee", "a photo of an astronaut" and "a photo of a rocket", what do `vocab`, `max_length` and `token_batch` print?
<details><summary>Answer</summary>

```
{'[PAD]': 0, '[CLS]': 1, 'a': 2, 'photo': 3, 'of': 4, 'cat': 5, 'coffee': 6, 'an': 7, 'astronaut': 8, 'rocket': 9}
max_length = 6
[[1, 2, 3, 4, 2, 5],
 [1, 2, 3, 4, 6, 0],      # "coffee" has one fewer word -> padded with 0
 [1, 2, 3, 4, 7, 8],
 [1, 2, 3, 4, 2, 9]]
```
All checked.
</details>

**Q2 (shapes).** For `image_batch` of shape (4, 3, 64, 64) with patch 16, what are the shapes after `unfold, unfold`, after `permute`, and the patchify output?
<details><summary>Answer</summary>

`(4, 3, 4, 4, 16, 16)`, then `(4, 4, 4, 3, 16, 16)`, then **`(4, 16, 768)`** (checked).
</details>

**Q3 (value).** What is `logit_scale` at initialisation and its exp? What is `clip_loss` of an all-zeros 4x4 logit matrix, and of a strongly diagonal one?
<details><summary>Answer</summary>

`log(1/0.07)` = **2.6593**, and exp gives **14.29**. All-zeros (uniform) gives **ln 4 = 1.3863**. `10 * eye(4)` gives about 0.00014 (checked). The random-guess loss for N pairs is ln N.
</details>

**Q4 (fill the blank / bug).** `labels = torch.________(logits.shape[0])`. What is wrong with `labels = torch.zeros(N, dtype=torch.long)`?
<details><summary>Answer</summary>

`arange`. With zeros, every image is told its caption is caption 0. The correct pair for row i is column i, which is why the target is the diagonal.
</details>

**Q5 (concept).** Why normalise the embeddings? Why compute the loss in both directions? Where do the negatives come from?
<details><summary>Answer</summary>

After normalisation the dot product is cosine similarity, bounded to [-1, 1] and independent of vector length; the temperature then sets the sharpness. The two directions train both image-to-text and text-to-image retrieval. The negatives are the **other pairs in the batch**, so bigger batches give more negatives, and the negatives stop the embeddings from collapsing to a single point.
</details>

---

<a id="fm"></a>
## 20. Vision foundation models: DINOv2, linear probe, SAM via HF (Foundation models/02_...Practice.ipynb)

**What it does.**
- Shows collapse (only pulling embeddings together drives them all to one point) and two augmented views of one image.
- Explains the adaptation spectrum: zero-shot, linear probe, LoRA, full fine-tune.
- Lab: CLIP zero-shot again; DINOv2 patch tokens reduced to RGB with PCA; a DINOv2 CLS-feature **linear probe** with `LogisticRegression` on 2000 CIFAR images; SAM from one point prompt via `transformers`.

### CORE snippet

```python
from transformers import AutoModel, AutoImageProcessor, SamModel, SamProcessor
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression

dino  = AutoModel.from_pretrained("facebook/dinov2-base").to(device).eval()
dproc = AutoImageProcessor.from_pretrained("facebook/dinov2-base")
inp = dproc(images=image, return_tensors="pt").to(device)
with torch.no_grad():
    patches = dino(**inp).last_hidden_state[0, 1:]     # drop CLS (index 0) -> (num_patches, 768)
side = int(patches.shape[0] ** 0.5)                    # 224 crop / patch 14 = 16 -> 256 patches
rgb  = PCA(n_components=3).fit_transform(patches.cpu().numpy())
rgb  = ((rgb - rgb.min(0)) / (np.ptp(rgb, 0) + 1e-8)).reshape(side, side, 3)   # per-component min-max to [0,1]

def embed(pil_list):                                   # frozen CLS feature per image
    out = []
    for i in range(0, len(pil_list), 64):
        batch = dproc(images=pil_list[i:i+64], return_tensors="pt").to(device)
        with torch.no_grad():
            out.append(dino(**batch).last_hidden_state[:, 0].cpu().numpy())   # [:, 0] = CLS
    return np.concatenate(out)
X   = embed(imgs)                                       # (2000, 768)
clf = LogisticRegression(max_iter=1000).fit(X[:1500], ys[:1500])   # ONLY this linear layer is trained
print("Linear-probe accuracy:", round(clf.score(X[1500:], ys[1500:]), 3))

sam   = SamModel.from_pretrained("facebook/sam-vit-base").to(device).eval()
sproc = SamProcessor.from_pretrained("facebook/sam-vit-base")
inp = sproc(image, input_points=[[[150, 110]]], return_tensors="pt").to(device)   # [image][point][x, y]
with torch.no_grad():
    out = sam(**inp)
mask = sproc.image_processor.post_process_masks(
    out.pred_masks.cpu(), inp["original_sizes"].cpu(), inp["reshaped_input_sizes"].cpu())[0][0, 0].numpy()
```

### Practice questions

**Q1 (concept / code).** What exactly is trained in a linear probe? Compare it with full fine-tuning and zero-shot.
<details><summary>Answer</summary>

- **Linear probe:** only the linear classifier on top of the **frozen** features (here sklearn LogisticRegression on 768-d CLS vectors). It needs little data and compute.
- **Full fine-tune:** updates every weight and needs the most data.
- **Zero-shot:** trains nothing (CLIP prompts).
- **LoRA/adapters:** train well under 1% of the weights.
</details>

**Q2 (shape).** What is the difference between `last_hidden_state[0, 1:]` and `last_hidden_state[:, 0]`?
<details><summary>Answer</summary>

`[0, 1:]` gives all **patch** tokens of image 0, shape (num_patches, 768), used for the dense PCA map. `[:, 0]` gives the **CLS** token of every image in the batch, shape (B, 768), used as the global feature for the probe. With the default 224 crop and DINOv2's 14-pixel patches there are 16x16 = 256 patches, so side = 16.
</details>

**Q3 (concept).** What is representation collapse, and how do contrastive and self-distillation methods prevent it?
<details><summary>Answer</summary>

If the objective only pulls views together, every embedding moves to one point: the loss is satisfied but nothing is learned. Contrastive methods (CLIP, SimCLR) add **negatives** that push apart. Self-distillation methods (DINO, BYOL) use a teacher-student setup with an EMA teacher and stop-gradient.
</details>

---

<a id="sam"></a>
## 21. SAM: Segment Anything (SAM/SAM-roboflow.ipynb)

**What it does.** Loads `sam_vit_h` from a checkpoint with `sam_model_registry`, generates all masks automatically (`SamAutomaticMaskGenerator`), and does box-prompted segmentation with `SamPredictor` (`set_image` once, then `predict(box=...)`). It visualises with `supervision`, and converts COCO xywh boxes to xyxy prompts for a Roboflow MRI dataset.

### CORE snippet

```python
import cv2, numpy as np, torch
from segment_anything import sam_model_registry, SamAutomaticMaskGenerator, SamPredictor

DEVICE = torch.device('cuda:0' if torch.cuda.is_available() else 'cpu')
sam = sam_model_registry["vit_h"](checkpoint=CHECKPOINT_PATH).to(device=DEVICE)   # vit_h / vit_l / vit_b

image_bgr = cv2.imread(IMAGE_PATH)
image_rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)       # SAM expects RGB uint8 (H, W, 3)

# 1) automatic: segment everything
mask_generator = SamAutomaticMaskGenerator(sam)
sam_result = mask_generator.generate(image_rgb)               # list of dicts, one per mask
# keys: segmentation (H,W bool), area, bbox (x, y, w, h), predicted_iou, point_coords, stability_score, crop_box
masks = [m['segmentation'] for m in sorted(sam_result, key=lambda x: x['area'], reverse=True)]

# 2) prompted: box -> mask
mask_predictor = SamPredictor(sam)
mask_predictor.set_image(image_rgb)                           # computes the heavy image embedding ONCE
box = np.array([x, y, x + w, y + h])                          # predict wants xyxy, not xywh
masks, scores, logits = mask_predictor.predict(box=box, multimask_output=True)
# masks: (3, H, W) bool, scores: (3,), logits: (3, 256, 256) low-res
best = masks[np.argmax(scores)]                               # (the notebook picks the largest area instead)

# COCO annotation bbox is [x_min, y_min, width, height] -> xyxy
xyxy = [x_min, y_min, x_min + width, y_min + height]
```

### Practice questions

**Q1 (shape).** With `multimask_output=True`, what shapes do `masks`, `scores` and `logits` have? With `False`?
<details><summary>Answer</summary>

True: `(3, H, W)` bool, `(3,)`, `(3, 256, 256)`. False: `(1, H, W)`, `(1,)`, `(1, 256, 256)`. The 3 candidates exist because a single prompt can be ambiguous (part, object, whole).
</details>

**Q2 (find the bug).**
```python
mask_predictor.set_image(cv2.imread(p))
masks, _, _ = mask_predictor.predict(box=np.array([68, 247, 555, 678]))  # from a widget giving x, y, w, h
```
<details><summary>Answer</summary>

(1) The image is BGR; SAM expects RGB.

(2) The box is in xywh. Convert it: `[68, 247, 68+555, 247+678]` = `[68, 247, 623, 925]`.
</details>

**Q3 (concept).** Why call `set_image` once and `predict` many times?
<details><summary>Answer</summary>

The ViT image encoder (the expensive part) runs once in `set_image`. The prompt encoder and mask decoder are light, so many point or box prompts are cheap. This is the "promptable" design.
</details>

### Pitfalls
- The notebook's markdown says `segmentation` has shape `(W, H)`. That is wrong: like every NumPy mask it is **(H, W)**.
- The automatic `bbox` is xywh, while `predict(box=...)` takes xyxy.
- In the Roboflow COCO export, `class_id - 1` corrects the 1-based category ids.

---

<a id="vlm"></a>
## 22. VLM: fine-tuning GIT for captioning (Visual_Language_Models/version1_overfitting.ipynb)

**What it does.** Parses Flickr8k `captions.txt` into JSON, groups the captions by image and splits **by image** 80/10/10. A Dataset runs `AutoProcessor(images, text)` with max-length padding and sets the pad tokens in `labels` to -100. It fully fine-tunes `microsoft/git-base` (`AutoModelForCausalLM`, a CLIP vision encoder plus a GPT-style decoder) with AdamW, using `outputs.loss`, then plots train vs val loss to show overfitting and calls `save_pretrained`.

### CORE snippet

```python
from transformers import AutoProcessor, AutoModelForCausalLM

class CaptionDataset(Dataset):
    def __init__(self, data, processor, image_dir="", max_length=50):
        self.data, self.processor, self.image_dir, self.max_length = data, processor, image_dir, max_length
    def __len__(self): return len(self.data)
    def __getitem__(self, idx):
        item  = self.data[idx]
        image = Image.open(os.path.join(self.image_dir, item["image"])).convert("RGB")
        encoding = self.processor(images=image, text=item["text"], padding="max_length",
                                  max_length=self.max_length, truncation=True, return_tensors="pt")
        encoding = {k: v.squeeze(0) for k, v in encoding.items()}    # drop the batch dim the processor adds
        labels = encoding["input_ids"].clone()
        labels[labels == self.processor.tokenizer.pad_token_id] = -100   # -100 = ignored by the CE loss
        encoding["labels"] = labels
        return encoding

processor = AutoProcessor.from_pretrained("microsoft/git-base")
model = AutoModelForCausalLM.from_pretrained("microsoft/git-base").to(device)
optimizer = torch.optim.AdamW(model.parameters(), lr=5e-5)          # small LR for fine-tuning

for epoch in range(EPOCHS):
    model.train()
    for batch in train_loader:
        batch = {k: v.to(device) for k, v in batch.items()}
        outputs = model(pixel_values=batch["pixel_values"], input_ids=batch["input_ids"],
                        attention_mask=batch["attention_mask"], labels=batch["labels"])
        loss = outputs.loss                                          # HF computes the shifted LM loss for you
        loss.backward(); optimizer.step(); optimizer.zero_grad()     # zero_grad AFTER step is also fine
    model.eval()
    with torch.no_grad():
        for batch in val_loader: ...                                 # outputs.loss.item()

model.save_pretrained(save_dir); processor.save_pretrained(save_dir)

# inference (standard HF API; not in the notebook):
# ids = model.generate(pixel_values=processor(images=img, return_tensors="pt").pixel_values.to(device), max_length=50)
# caption = processor.batch_decode(ids, skip_special_tokens=True)[0]
```

### Practice questions

**Q1 (concept / value).** Why set the padding tokens in `labels` to -100?
<details><summary>Answer</summary>

`nn.CrossEntropyLoss` has `ignore_index=-100` by default (checked), so padded positions add nothing to the loss. Otherwise the model would learn to predict padding. In the check, a CE over [valid, -100] equals the CE over the valid token alone.
</details>

**Q2 (find the bug / concept).** Captions are shuffled and split at the caption level (80/10/10) instead of the image level. What goes wrong?
<details><summary>Answer</summary>

Each image has 5 captions, so the same image appears in both train and test, which is **leakage** and gives optimistic scores. Group by image first, as the notebook does. This is the same idea as the patient-level split in L10.
</details>

**Q3 (shape).** Why `v.squeeze(0)` in `__getitem__`?
<details><summary>Answer</summary>

With `return_tensors="pt"`, the processor returns tensors with a batch dimension of 1, for example `input_ids` of shape (1, 50). The DataLoader adds its own batch dim, so without the squeeze you would get (B, 1, 50).
</details>

---

<a id="cheat"></a>
## 23. Must-memorise API cheat sheet (one page)

**OpenCV and NumPy**
```python
img = cv2.imread(p)                      # BGR (H,W,3) uint8; None if the path is bad
g   = cv2.imread(p, cv2.IMREAD_GRAYSCALE)  # (H,W)
cv2.cvtColor(img, cv2.COLOR_BGR2RGB / BGR2GRAY / BGR2HSV / BGR2LAB / BGR2YCrCb / LAB2BGR)
b, g, r = cv2.split(img);  cv2.merge([b, g, r])
cv2.inRange(hsv, lower, upper)           # -> (H,W) uint8 0/255;  cv2.bitwise_and(img, img, mask=m)
cv2.GaussianBlur(img, (5,5), 1.4);  cv2.medianBlur(img, 3);  cv2.bilateralFilter(img, 9, 75, 75)
cv2.equalizeHist(gray);  cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8,8)).apply(L)
cv2.Canny(gray, 100, 200);  cv2.Sobel(g, cv2.CV_64F, 1, 0, ksize=3)
sift = cv2.SIFT_create(); kp, des = sift.detectAndCompute(gray, None)          # des (N,128)
m = cv2.BFMatcher().knnMatch(d1, d2, k=2); good = [a for a, b in m if a.distance < 0.75*b.distance]
H, mask = cv2.findHomography(src, dst, cv2.RANSAC, 5.0);  cv2.perspectiveTransform(pts, H)
M = cv2.getRotationMatrix2D((cx, cy), angle, scale); cv2.warpAffine(img, M, (w, h))
cv2.rectangle(f, (x1,y1), (x2,y2), (0,255,0), 2); cv2.putText(f, txt, (x,y), cv2.FONT_HERSHEY_SIMPLEX, 0.7, col, 2)
cap = cv2.VideoCapture(p); ret, frame = cap.read(); cap.get(cv2.CAP_PROP_FPS); cap.release()
out = cv2.VideoWriter(p, cv2.VideoWriter_fourcc(*'mp4v'), fps, (W, H)); out.write(frame)
np.clip(x, 0, 255).astype(np.uint8)      # ALWAYS before saving
```

**Shape formulas.**
- Conv/pool output: `floor((W - K + 2P) / S) + 1`.
- ConvTranspose2d(k=2, s=2) doubles H and W.
- Conv2d(k=4, s=2, p=1) halves them.
- Conv parameters: `K*K*Cin*Cout + Cout`. Linear parameters: `in*out + out`.
- Depthwise-separable: `K*K*Cin + Cin*Cout`.
- Size in bytes = params x (4 fp32 | 2 fp16 | 1 int8).

**PyTorch data**
```python
transforms.Compose([transforms.Resize((224,224)), transforms.RandomHorizontalFlip(),   # aug: train only
                    transforms.ToTensor(),                                             # HWC 0-255 -> CHW 0-1
                    transforms.Normalize([0.485,0.456,0.406], [0.229,0.224,0.225])])   # ImageNet
ds = datasets.ImageFolder(root, transform=tf)   # ds.classes (sorted), ds.targets
tr, va = random_split(ds, [n_tr, n_va], generator=torch.Generator().manual_seed(42))
DataLoader(tr, batch_size=64, shuffle=True, num_workers=2, pin_memory=True)   # sampler= XOR shuffle=
x.permute(2,0,1)  # HWC->CHW;   x.unsqueeze(0)  # add batch;   x.flatten(1) / x.view(x.size(0), -1)
```

**Training loop (write it in your sleep)**
```python
model.train()
for X, y in loader:
    X, y = X.to(device), y.to(device)
    optimizer.zero_grad(); out = model(X); loss = criterion(out, y); loss.backward(); optimizer.step()
model.eval()
with torch.no_grad(): pred = model(X).argmax(dim=1)
torch.save(model.state_dict(), p);  model.load_state_dict(torch.load(p, map_location=device))
```

**Losses.**
- `nn.CrossEntropyLoss(weight=w)` takes logits (B,C) and long labels (B,), with ignore_index=-100.
- `nn.BCEWithLogitsLoss()` takes logits and float targets of the same shape.
- `F.mse_loss` (diffusion).
- KD: `F.kl_div(F.log_softmax(s/T,1), F.softmax(t/T,1), reduction="batchmean")*T*T`.
- CLIP: `(CE(L, arange) + CE(L.T, arange)) / 2`.

**Transfer learning**
```python
m = models.resnet50(weights=models.ResNet50_Weights.IMAGENET1K_V2)   # resnet18: ResNet18_Weights.DEFAULT
for p in m.parameters(): p.requires_grad = False
m.fc = nn.Linear(m.fc.in_features, C)            # resnet: .fc (2048 / 512); alexnet/vgg: .classifier[6]
m.fc = nn.Identity()                             # -> feature extractor (512-d for resnet18)
opt = torch.optim.Adam(m.fc.parameters(), lr=1e-3);  m = m.to(device)   # .to AFTER replacing
WeightedRandomSampler(weights=per_sample_w, num_samples=len(ds), replacement=True)
```

**Metrics.**
- IoU = inter / (A1 + A2 - inter), with inter = `max(0, x2-x1) * max(0, y2-y1)`.
- Dice = 2|A n B| / (|A| + |B|) = 2J/(1+J).
- NMS: sort by score, keep the best, drop boxes with IoU >= thr, repeat.
- Hungarian: `scipy.optimize.linear_sum_assignment(1 - IoU)` (minimises).
- sklearn: `f1_score(y, p, average='macro')`, `classification_report`, `confusion_matrix` (rows = true).

**YOLO (ultralytics)**
```python
model = YOLO("yolo11n.pt"); r = model.predict(src, conf=0.25, iou=0.5, classes=[0], verbose=False)[0]
r.boxes.xyxy (N,4); r.boxes.conf (N,); r.boxes.cls (N,); model.names[int(c)]; r.plot()  # BGR
model.track(frame, persist=True, tracker="botsort.yaml")[0].boxes.id
```

**ViT numbers.**
- N = (H/P)^2 patches (224/16 gives 196), plus 1 CLS = 197 tokens.
- Patch vector = P*P*3 = 768.
- Attention map (B, heads, N+1, N+1); head_dim = D/heads.
- Patch embed = `Conv2d(3, D, P, P)` -> `.flatten(2).transpose(1,2)`.
- Attention = `softmax(Q K^T / sqrt(d)) V`, with the softmax over the last dim.
- Block: `x = x + attn(LN(x)); x = x + mlp(LN(x))`; classify from `x[:, 0]`.

**Diffusion.**
- `alpha_bar = cumprod(1 - beta)`; `x_t = sqrt(ab) x0 + sqrt(1 - ab) eps`, using `ab[t].view(-1,1,1,1)`.
- Train: `MSE(model(x_t, t, y), eps)`.
- CFG: `eps_u + s (eps_c - eps_u)`.

**Hugging Face**
```python
proc = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32"); clip = CLIPModel.from_pretrained(...)
inp = proc(text=prompts, images=img, return_tensors="pt", padding=True)
probs = clip(**inp).logits_per_image.softmax(dim=1)      # (n_img, n_txt); out.image_embeds (n, 512)
# AutoModel / AutoImageProcessor ("facebook/dinov2-base"): last_hidden_state[:, 0] = CLS, [:, 1:] = patches
# AutoProcessor + AutoModelForCausalLM ("microsoft/git-base"): model(pixel_values, input_ids, attention_mask, labels).loss
```

**SAM**
```python
sam = sam_model_registry["vit_h"](checkpoint=ckpt).to(device)
SamAutomaticMaskGenerator(sam).generate(rgb)               # list of dicts: segmentation, area, bbox(xywh)...
pred = SamPredictor(sam); pred.set_image(rgb); masks, scores, logits = pred.predict(box=xyxy, multimask_output=True)
```

**Golden rules.**
- BGR != RGB.
- Shapes are (H, W, C) for images and (B, C, H, W) for tensors.
- Clip before uint8.
- zero_grad, backward, step.
- eval() + no_grad() for inference.
- ImageNet mean/std for pretrained models.
- Replace the head, and freeze with `requires_grad=False`.
- No softmax before CE; no sigmoid before BCEWithLogits.
- Split by patient or image to avoid leakage.

---

<a id="rank"></a>
## 24. Priority ranking: snippets most likely to be asked

The ranking uses three signals:
- **(a)** how many notebooks reuse the code;
- **(b)** whether it is short enough to write by hand in an exam;
- **(c)** whether it has a single checkable answer (a shape, a value, a bug). The teacher's worksheet style (`____` blanks with an answer key) rewards exactly that.

### Tier 1: expect at least one question from each

| # | Snippet | Why |
|---|---|---|
| 1 | **PyTorch train/eval loop** (zero_grad, forward, loss, backward, step; eval + no_grad; argmax accuracy) | Appears in about 9 notebooks (L5, L6 x3, L10, L13, L18, L19, VLM). It is the classic "order the lines" or "find the bug" question. |
| 2 | **Transfer learning**: load weights, freeze `requires_grad=False`, replace `fc` / `classifier[6]`, optimise only the head, ImageNet Normalize | L6b, L6c, L11. The worksheet already blanks the ImageNet mean/std and num_classes. Trainable-parameter questions are easy to set. |
| 3 | **Classical OpenCV**: BGR to RGB/HSV/LAB, `inRange` mask, CLAHE on L, Canny / Sobel / NMS / hysteresis, Gaussian kernel and median from scratch | L1-L3 are pure code with deterministic outputs (HSV of a pixel, kernel values, pad output), ideal for "what is printed". |
| 4 | **IoU + NMS + YOLO result parsing** (`box.xyxy/conf/cls`, `model.names[int(...)]`, Counter) | IoU is written from scratch in L9 and is the base of NMS, SORT and Dice. IoU arithmetic and the `max(0, .)` bug are classic. |
| 5 | **U-Net** (DoubleConv, skip-concat on dim 1, ConvTranspose2d) **+ Dice/IoU + BCEWithLogits** | A full architecture you can write in about 30 lines, with shape-tracing and Dice arithmetic questions, plus the double-sigmoid bug. |
| 6 | **ViT patching**: Conv2d patch embed, flatten/transpose, CLS cat, position embedding, `QK^T/sqrt(d)` softmax(-1), pre-norm block | Shape questions (196/197 tokens, 768-dim, (B,h,N,N)) are the most natural ViT exam items. The same patching reappears in CLIP internals. |
| 7 | **CLIP zero-shot** (processor, `logits_per_image.softmax(dim=1)`, prompts, normalised embeddings) **+ the CLIP contrastive loss** (`arange` labels, symmetric CE) | Appears in CLIP x2 and in Foundation models. A short API, with one-line bugs (dim, arange). |

### Tier 2: likely as a short question or a sub-part

| # | Snippet | Why |
|---|---|---|
| 8 | CNN shape and parameter arithmetic (LeNet, AlexNet, conv formula, AdaptiveAvgPool) | Pure computation; the worksheet asks about parameter counts. Know 82,146 vs "~60k" and 57M. |
| 9 | SIFT + ratio test + homography (`queryIdx`/`trainIdx`, 0.75, `(-1,1,2)` float32) | A self-contained OpenCV pipeline with fill-the-blank and shape questions (N,128), (2,3), (3,3). |
| 10 | Diffusion: schedule, `q_sample` with `.view(-1,1,1,1)`, MSE noise loss, CFG formula | Short formulas with numeric answers; the broadcasting bug is a natural "find the bug". |
| 11 | Imbalance handling: inverse-frequency weights, WeightedRandomSampler (no shuffle), weighted CE, macro-F1 | Easy numeric question; the sampler/shuffle error is classic. |
| 12 | Deployment arithmetic: size per precision, depthwise-separable count, KD loss, roofline, cost per image, latency budget | The notebooks contain explicit "Practice P1/P3" worksheet problems with numeric answers, so they could easily appear verbatim. |
| 13 | Hungarian / SimpleSORT update logic | Builds on IoU; "which detection gets a new ID" questions. |

### Tier 3: know the API, lower probability

| # | Snippet | Why |
|---|---|---|
| 14 | SAM `SamPredictor` (set_image, predict box xyxy, 3 masks) and the automatic generator keys | API recall only; heavy weights make it a poor hand-written exam item, but output shapes and the xywh/xyxy conversion are fair game. |
| 15 | Hybrid ResNet18 + SVM/RF (fc=Identity, StandardScaler pipeline, stratified split) | Short, but mostly sklearn; ask about the 512-d shape and the split sizes. |
| 16 | DINOv2 linear probe / PCA, conv-BN folding, PSI, KV cache | Conceptual demos; a one-line "what is trained" or formula question at most. |
| 17 | GIT captioning fine-tune (labels = -100, split by image) | Mostly HF boilerplate; the -100 and leakage ideas are the only exam-worthy bits. |

**If you only have 3 hours:**
1. Write #1, #2, #4 (IoU + NMS) and #5 (U-Net + Dice) from memory.
2. Drill the colour-space and Canny questions (#3).
3. Memorise the ViT shapes (#6) and the CLIP zero-shot block (#7).
4. Skim the cheat sheet.
