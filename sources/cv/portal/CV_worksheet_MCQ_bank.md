# CV Worksheet MCQ Bank — L1 to L20 (from cv_lecture_N_mcqs.csv)

Practice: cover the answer line and attempt first. ✅ = correct option.


## Lecture 1 (15 MCQs)

**1.1** A grayscale image is 480 pixels tall and 640 pixels wide. What is the shape of its NumPy array, and what does the value 0 mean?
- A. Shape (3, 480, 640); value 0 means the pixel is white
- B. Shape (480, 640, 3); value 0 means the pixel is fully transparent
- C. Shape (640, 480); value 0 means the pixel is white
- D. Shape (480, 640); value 0 means the pixel is black

> ✅ **D**. The worksheet states: 'A grayscale image is a matrix of pixel intensities, each from 0 (black) to 255 (white).' A grayscale image has no colour channel, so its NumPy array has shape (height, width) = (480, 640). The value 0 means the pixel is black (zero brightness). Option A adds a leading channel dimension of 3, which belongs to a colour image, not grayscale. Option B gives the colour-image shape (H, W, 3) and wrong semantics for 0. Option C swaps height and width (NumPy arrays are row-major: first axis is height) and incorrectly maps 0 to white.

**1.2** Apply the 1/9 averaging kernel to the 3x3 patch below. What is the new centre pixel value? Patch: [12, 18, 24 / 30, 36, 42 / 48, 54, 60]
- A. 36
- B. 40
- C. 50
- D. 324

> ✅ **A**. This is Practice P1 from the worksheet. Sum = 12+18+24+30+36+42+48+54+60 = 324. New centre = 324/9 = 36. Option B (40) is the result of the Gaussian kernel worked example, not the flat average. Option C (50) is the result of the different averaging example in the worksheet's worked convolution (patch 10-20-30, 40-50-60, 70-80-90). Option D (324) is the raw sum before dividing by 9, forgetting the normalisation step.

**1.3** A patch has these nine values: 48, 52, 50, 51, 255, 49, 50, 47, 53. The centre pixel (255) is a salt-noise spike. What does a median filter return as the new centre value, and why does it outperform a mean filter here?
- A. 72; the median averages the two middle values, pulling it toward the outlier
- B. 255; the median always returns the maximum value in a patch containing a spike
- C. 50; the median divides the sum by 9 after removing the highest and lowest values
- D. 50; after sorting the values, the outlier 255 moves to the end of the list and does not affect the middle value

> ✅ **D**. This is the worksheet's salt-noise worked example. Sorted values: 47, 48, 49, 50, 50, 51, 52, 53, 255. The middle (5th) value is 50. The worksheet states: 'An extreme outlier sits at the far end of the sorted list and never reaches the middle, so it is simply ignored.' The mean would be approximately 72.8, dragged toward 255. Option B gives approximately the mean, not the median. Option C is wrong: the median returns the middle value, not the maximum; 255 ends up at position 9, not position 5. Option D describes a trimmed mean, not a median; the median does not divide a sum.

**1.4** A Gaussian blur is applied to an image with a sharp edge (dark on the left, bright on the right). What happens to the edge, and why?
- A. The edge sharpens because the Gaussian gives more weight to pixels that differ from the centre
- B. The edge is preserved because the Gaussian kernel detects boundaries automatically
- C. The edge is unaffected; Gaussian blur only changes uniform flat regions
- D. The edge softens because the Gaussian averages across the boundary, mixing bright and dark pixels

> ✅ **D**. The worksheet states: 'Gaussian blur blurs edges, because it averages across a boundary.' A centre pixel sitting on one side of an edge has neighbours on the other side with very different brightness values. The Gaussian weighted average pulls the centre value toward those neighbours, producing a gradual transition where there was a sharp one. Option A describes an edge-sharpening or high-pass filter, which is the opposite of Gaussian blur. Option B is wrong: the Gaussian kernel has no edge-detection mechanism; it is a smoothing kernel. Option D is wrong: Gaussian blur affects every pixel including those on edges; it does not distinguish between uniform regions and boundaries.

**1.5** An image from a low-light security camera has two types of noise: Gaussian random noise across the whole image, and occasional pure-white (salt) pixel spikes. Which combination of filters should be applied first, and why?
- A. Gaussian blur first, then median filter; Gaussian removes the spikes and median then smooths the residual
- B. Median filter first, then Gaussian or bilateral blur; the median removes the spikes without smearing them, then smoothing handles the remaining random noise
- C. Bilateral filter only; it handles both spike noise and random noise while preserving edges
- D. Median filter only; it handles all noise types including Gaussian random noise better than any convolution filter

> ✅ **B**. The worksheet assigns each filter to its noise type: the median filter is the right tool for salt-and-pepper (impulse) noise because sorting pushes the spike out of the middle. Gaussian blur handles random (Gaussian) noise because averaging cancels independent random errors. Applying Gaussian first would smear the spike into a grey blob that the subsequent median cannot cleanly remove; removing spikes first leaves the residual random noise for the Gaussian or bilateral filter to handle. Option A applies Gaussian first, which smears the 255-spike rather than eliminating it. Option C is wrong: bilateral filter smooths while preserving edges, but it does not eliminate spike outliers; a 255-spike has high spatial proximity (it passes the position check) so it still influences the bilateral output. Option D is wrong: the median filter preserves edges and removes impulse noise, but it is weaker than averaging at suppressing Gaussian random noise spread across many pixels.

**1.6** Apply the Gaussian kernel (divide by 16) to the patch below. Kernel: [1,2,1 / 2,4,2 / 1,2,1]. Patch: all border pixels = 20, centre = 100. What is the new centre pixel value?
- A. 28
- B. 30
- C. 40
- D. 100

> ✅ **C**. This is Practice P2 from the worksheet. Corners (weight 1 each, four of them): 1 x 20 x 4 = 80. Edges (weight 2 each, four of them): 2 x 20 x 4 = 160. Centre (weight 4): 4 x 100 = 400. Total = 80 + 160 + 400 = 640. Result = 640 / 16 = 40. Option A (28) arises from using weight 1 everywhere (flat average of the border pixels only). Option B (30) is the Gaussian result from the worked example in the worksheet, which used a different patch (all 10s with centre 90). Option D (100) would mean the kernel has no smoothing effect, equivalent to a delta kernel that returns the centre unchanged.

**1.7** Find the median of this 3x3 patch (Practice P3 from the worksheet): [60, 62, 61 / 59, 0, 63 / 58, 64, 60]. The centre pixel (0) is a pepper-noise spike.
- A. 0
- B. 59
- C. 60
- D. 61

> ✅ **C**. Sorted values: 0, 58, 59, 60, 60, 61, 62, 63, 64. The middle (5th) value is 60. The pepper spike (0) moves to position 1 in the sorted list and never reaches the middle, so it is ignored. Option A (0) would be the result if the median somehow returned the outlier, which is the opposite of what sorting achieves. Option B (59) is the 3rd value in the sorted list, not the 5th (middle). Option D (61) is the 6th sorted value; close but off by one position.

**1.8** A retinal fundus image has Gaussian random noise throughout and a sharp optic-disc boundary that must stay sharp for diagnosis. Which filter should the team use, and why is the bilateral filter the right choice over Gaussian?
- A. Bilateral filter; it only averages pixels that are both spatially close and similar in brightness, so pixels on opposite sides of the disc boundary get near-zero weight and the edge stays crisp
- B. Gaussian blur; it gives the centre the most weight, so boundaries are partially preserved
- C. Median filter; it preserves edges perfectly because it does not average across boundaries
- D. Gaussian blur; the retinal image has no salt-and-pepper noise, so a convolution filter is always preferable to a ranking filter

> ✅ **A**. The worksheet's bilateral filter section states: 'a neighbour only earns a real vote if it is both close in position and similar in brightness. Two pixels on opposite sides of an edge never blend, and the edge stays crisp.' For a dark retinal region next to the bright optic disc, the bright neighbours fail the brightness-similarity check and receive near-zero weight, so the edge is preserved while the dark region is smoothed. Option A is wrong: Gaussian blur gives extra weight to the centre but still averages across the boundary, softening it. Option B is partially true (the median does preserve edges) but the median filter is designed for impulse noise, not Gaussian random noise; it is weaker than the bilateral filter at suppressing continuous random noise. Option D argues from noise type alone and ignores the critical edge-preservation requirement.

**1.9** A bilateral filter has two parameters: sigmaSpace and sigmaColor. A team sets sigmaColor = 5 (very small) when filtering a chest X-ray. What effect does this have, and is it likely correct for denoising?
- A. sigmaColor = 5 allows only very similar-brightness neighbours to contribute, so even slight noise excursions are treated as edges and receive near-zero weight; the filter barely denoises
- B. sigmaColor = 5 means the filter only processes the 5 pixels closest to the centre, reducing its spatial reach
- C. sigmaColor = 5 is the correct default for medical images; smaller values always improve diagnostic accuracy
- D. sigmaColor = 5 makes the bilateral filter behave identically to a Gaussian blur of the same kernel size

> ✅ **A**. The worksheet describes bilateral filter's sigmaColor as the gate on brightness similarity: 'a neighbour only earns a real vote if it is similar in brightness.' With sigmaColor = 5, a neighbour must be within 5 intensity levels of the centre to receive any meaningful weight. Noise excursions of 10 to 20 intensity units are common, so those noisy neighbours are effectively excluded. The filter then averages over almost no neighbours and performs almost no denoising. A larger sigmaColor (e.g. 50 to 80) lets genuinely similar-brightness noise neighbours in and achieves real smoothing while still blocking across-edge blending. Option B confuses sigmaColor with sigmaSpace; sigmaSpace controls the spatial neighbourhood size. Option C is wrong: there is no universal correct sigmaColor; a very small value is counterproductive for denoising. Option D is wrong: a bilateral filter converges toward Gaussian blur only when sigmaColor is very large (allowing all neighbours in regardless of brightness), not when it is very small.

**1.10** The worksheet's key insight says: 'a filter fixes a pixel by trusting its neighbours.' A pixel value of 240 sits in a patch where every surrounding pixel is between 49 and 52. Which filter handles this best, and what value approximately replaces 240?
- A. Median filter; the new centre is approximately 50 because 240 is sorted to the last position and the true neighbourhood value is chosen
- B. Gaussian blur; the new centre is approximately 30 because the centre-heavy weighting limits how much 240 pulls the output
- C. Bilateral filter; the new centre is approximately 240 because 240 has high confidence from its spatial proximity to itself
- D. Gaussian blur; the new centre is approximately 72 because the Gaussian average is pulled toward the outlier

> ✅ **A**. The worksheet presents exactly this scenario: a noisy patch with centre 240 surrounded by 49 to 52 values. The median sorts all nine values; 240 lands at position 9 and never reaches the middle. The median returns a value close to 50, cleanly removing the spike. Option A proposes Gaussian blur: while the centre-heavy weighting dampens 240's influence, it still contributes (the worksheet shows the mean would be approximately 72.8 for similar data); Gaussian does not eliminate the spike, it smears it. Option B proposes bilateral filter: the spike at 240 is far in brightness from its neighbours (49 to 52), so the bilateral filter gives the spike near-zero weight from neighbours and keeps it high, but as the centre pixel being evaluated it has no self-vote mechanism that preserves it; in practice bilateral does not cleanly remove spikes the way median does. Option D describes what happens when Gaussian is applied: the average is dragged toward 240, producing approximately 72, which is the wrong filter for this noise type.

**1.11** A colour image is 720 pixels tall and 1280 pixels wide. What is the shape of its NumPy array in OpenCV (BGR channel order)?
- A. Shape (3, 720, 1280)
- B. Shape (1280, 720, 3)
- C. Shape (720, 1280)
- D. Shape (720, 1280, 3)

> ✅ **D**. A colour image adds a third dimension for the three colour channels. NumPy arrays are stored row-major, so the shape is (height, width, channels) = (720, 1280, 3). OpenCV uses BGR channel order internally, but the shape convention is the same. Option A places the channel dimension first (C, H, W), which is the PyTorch tensor convention, not NumPy/OpenCV. Option B swaps height and width: the first axis is always height (number of rows) in NumPy. Option D gives the grayscale shape with no channel dimension.

**1.12** The median filter is explicitly described as 'not a convolution.' What precise property of convolution is absent in the median filter?
- A. Convolution slides across the image; the median filter is applied only to the centre pixel
- B. Convolution uses a fixed grid of weights and computes a weighted sum; the median filter uses no weights and no multiplication, only sorting and selection
- C. Convolution is linear and the median filter is also linear, but the median uses a different set of weights
- D. Convolution requires the kernel to sum to 1; the median filter uses a kernel that sums to 9

> ✅ **B**. The worksheet states explicitly: 'The median filter is not a convolution: no weights, no multiplication, just ranking.' Convolution takes a kernel of weights, multiplies each neighbour by its weight, and sums the products. The median filter takes the nine neighbours, sorts them, and picks the middle one. No multiplication or kernel weights are involved. Option A is wrong: both filters slide across every pixel of the image. Option C is wrong: the median filter is non-linear precisely because it involves sorting, a rank-order operation that cannot be expressed as a weighted sum. Option D is wrong: whether a kernel sums to 1 is a normalisation choice; it is not the defining property of convolution.

**1.13** Padding is mentioned in the worksheet as the solution to a border problem. What is the border problem, and what does padding do to solve it?
- A. Border pixels have higher noise levels; padding adds a noise-free frame so the filter treats border pixels like interior ones
- B. A kernel centred on a border pixel has neighbours outside the image; padding adds extra rows and columns (often zeros) so the kernel always has a full neighbourhood
- C. Without padding the convolution output is smaller than the input; padding adds pixels to restore the original resolution after the filter runs
- D. Padding prevents the kernel from being applied to the centre pixel twice when the kernel slides across the image

> ✅ **B**. The worksheet's key insight states: 'At the border we pad so the kernel always has neighbours.' A kernel centred on a pixel at the edge of the image would extend outside the image boundary on one or more sides. Padding extends the image by adding extra rows and columns (zero-padding is common) so that every pixel, including those at the border, can be surrounded by a full neighbourhood for the kernel to operate on. Option A is wrong: border pixels are not necessarily noisier; the padding is not about noise levels. Option C describes a consequence of not padding (output size reduction), not the cause; the worksheet focuses on having a complete neighbourhood, which is the primary reason for padding. Option D is wrong: convolution applies the kernel to each position exactly once; double-application of the centre is not a real problem that padding addresses.

**1.14** The Gaussian kernel gives the centre pixel weight 4 and corner pixels weight 1. A flat (averaging) kernel gives all nine pixels weight 1/9. For a patch where the centre is 90 and all eight neighbours are 10, which filter produces a higher output and why?
- A. Flat average: 18.9; Gaussian: 30. Gaussian is higher because its centre-heavy weighting preserves more of the bright centre
- B. Flat average: 30; Gaussian: 18.9. Flat average is higher because it treats all pixels equally, giving no discount to distant neighbours
- C. Both produce 30 because the centre pixel always dominates regardless of kernel shape
- D. Flat average: 18.9; Gaussian: 30. The flat average is pulled down by the many low-value neighbours
- E. Flat average: 18.9; Gaussian: 30. The Gaussian output is lower because the kernel ignores the centre pixel.

> ✅ **A**. This is the worksheet's Gaussian worked example. Flat average: (90 + 8 x 10) / 9 = (90 + 80) / 9 = 170 / 9 = 18.9. Gaussian: corners 1x10x4=40, edges 2x10x4=80, centre 4x90=360, total 480/16 = 30. Gaussian is higher because the centre pixel (90) carries weight 4 out of 16 (25%), compared to only 1/9 (11%) in the flat average; the eight low-value (10) neighbours pull the flat average down much more. Option B swaps the two values. Option C is wrong: the flat average gives 18.9, not 30; the centre does not always dominate. Option D correctly identifies the values but mislabels which filter produces which number.

**1.15** The worksheet states: 'every CV operation is arithmetic on this matrix.' Which of the following operations is NOT a valid example of this principle on a grayscale image array?
- A. Adding 50 to every pixel value to brighten the image
- B. Multiplying each pixel by 0 to produce a black image
- C. Sorting pixel values by their geographical GPS coordinates to reorder the image
- D. Subtracting one image array from another to compute a difference image

> ✅ **C**. The worksheet's principle is that a grayscale image is a matrix of integers and every CV operation is arithmetic on that matrix: addition, subtraction, multiplication, or weighted summation of the pixel values. GPS coordinates are not stored in the pixel intensity matrix and are not part of the image array; sorting by GPS coordinates is not an arithmetic operation on the pixel values and violates the principle. Option A (add 50) is scalar addition applied element-wise: valid arithmetic. Option B (multiply by 0) is scalar multiplication: valid arithmetic producing a zero matrix. Option D (subtract arrays) is element-wise matrix subtraction: valid arithmetic used in frame differencing and image comparison.


## Lecture 2 (15 MCQs)

**2.1** A program detects a red ball using the rule 'R > 200' in RGB. It works in bright light (R=255, G=0, B=0) but fails in shade (R=120, G=0, B=0). What does this reveal about RGB for colour detection?
- A. RGB is unreliable because the camera sensor adds noise to all three channels
- B. The rule 'R > 200' is too strict; using 'R > 100' would fix the problem without changing colour space
- C. RGB is fine for colour detection; the problem is that the ball's actual colour changed in shade
- D. RGB mixes colour and brightness into the same numbers; a lighting change shifts R without the hue changing, breaking any fixed-threshold colour rule

> ✅ **D**. The worksheet's key insight: 'RGB entangles colour and brightness. Any task that must survive lighting changes is fighting the representation itself.' The ball's hue (red) did not change; the lighting did. But in RGB, lighting changes shift all three channel values together, so a fixed threshold on R cannot separate the two conditions. Option A (sensor noise) is a different problem; the worksheet describes this as a representation issue, not hardware noise. Option C is a partial fix at best: any fixed R threshold will fail at some illumination level because brightness and colour are inseparable in RGB. Option D is wrong: the ball is the same red both times; its RGB values changed because the lighting changed, not its colour.

**2.2** In HSV, a bright-red pixel is H=0, S=255, V=255. The same red ball moves into shade: H=0, S=255, V=120. Which channel stayed constant, and why does that make HSV better for colour detection under lighting changes?
- A. H stayed constant; hue carries colour identity, and lighting changes only V, which you can ignore
- B. S stayed constant; saturation carries colour identity and is unaffected by brightness changes
- C. V stayed constant; brightness does not change in shade, only H and S shift
- D. All three channels stay constant; HSV is fully invariant to lighting

> ✅ **A**. The worksheet's HSV table shows: bright red H=0, S=255, V=255; shaded red H=0, S=255, V=120. H (hue) stayed at 0, S (saturation) stayed at 255; only V (value/brightness) changed. The takeaway: 'HSV separates colour (H) from brightness (V); threshold H for lighting-robust colour detection.' For 'is this red?' you threshold H near 0 and ignore V, so the rule holds in sun and shade. Option A is partly true (S also stayed constant here) but misidentifies S, not H, as the sole carrier of colour identity; H is the canonical colour-identity channel in HSV. Option C is wrong: V changed from 255 to 120, which is exactly the brightness reduction caused by shade. Option D is wrong: HSV is not fully invariant; V changes with lighting, which is precisely why you ignore it.

**2.3** A chest X-ray image looks dark and washed out. Its histogram has all pixel values bunched between 100 and 130. What does this narrow histogram tell you, and what does global histogram equalization do to it?
- A. The histogram indicates good contrast; equalization would darken the image further
- B. The narrow histogram indicates low contrast; equalization stretches the cluster to fill 0 to 255 by remapping intensities using cumulative pixel count
- C. The narrow histogram indicates the image is overexposed; equalization clips the bright end to restore balance
- D. The histogram indicates normal range; only medical images with values below 50 need equalization

> ✅ **B**. The worksheet's key insight: 'Narrow histogram = low contrast. Widening it means more contrast.' An image bunched between 100 and 130 never reaches true black (0) or true white (255), so it looks flat grey. Histogram equalization remaps each intensity so the final histogram spreads across the full 0 to 255 range, pushing the darkest pixels (100) toward 0 and the brightest (130) toward 255, using the cumulative pixel count to decide each new value. Option A is wrong: a narrow histogram means low contrast, not good contrast. Option C confuses equalization with clipping; equalization stretches, it does not clip. Option D is wrong: images with values only in the 100 to 130 range are low-contrast regardless of the medical context.

**2.4** Global histogram equalization is applied to a surveillance image: half is bright sky (values 180 to 255), half is a dark foreground person (values 20 to 60). What failure mode does the worksheet predict, and why?
- A. The person becomes invisible because equalization maps all dark pixels to the same output value
- B. The sky becomes perfectly uniform grey because equalization averages all pixel values globally
- C. The global mapping is pulled by the dominant sky pixels; the few dark foreground pixels are over-stretched, amplifying noise and making the person look grainy
- D. Equalization works correctly here; the two regions are enhanced independently because their histograms do not overlap

> ✅ **C**. The worksheet's key insight: 'One global mapping mishandles uneven lighting: it over-brightens shadows, blows out highlights, and amplifies noise, because it treats a dark corner and a bright sky with the same single rule.' The sky contains many more pixels, so the cumulative distribution is dominated by sky intensities. The mapping that works well for the sky stretches the tiny dark foreground range enormously, amplifying any noise present in that range and making the person look grainy. Option A is wrong: equalization does not collapse dark pixels to a single value; it spreads them. Option B is wrong: equalization does not average pixels; it remaps them by rank. Option D is wrong: global equalization uses one mapping for the whole image; it does not detect or separate regions.

**2.5** CLAHE differs from global histogram equalization in two specific ways. Which statement correctly names both differences and what problem each solves?
- A. CLAHE uses a larger kernel size (solving blur) and applies equalization to all three RGB channels simultaneously (solving colour shift)
- B. CLAHE equalizes globally but with a clip limit (solving over-brightening) and applies only to grayscale images (solving colour shift)
- C. CLAHE uses adaptive kernel sizes (solving edge blur) and normalises the histogram to unit area (solving noise amplification)
- D. CLAHE equalizes each tile locally (solving uneven lighting over-brightening) and clips histogram peaks before equalizing (solving noise amplification)

> ✅ **D**. The worksheet's key insight: 'CLAHE = local equalization per tile (no global over-brightening) + clip limit (no noise amplification). Applied to the L channel so colour is preserved.' Adaptive (local) means the image is split into small tiles and each is equalized from its own pixel range, so a dark corner is not over-stretched by bright-sky pixels. Contrast-limited means histogram peaks are clipped at clipLimit before equalizing, preventing noise spikes from being amplified. Option A describes spatial filtering, not histogram operations. Option C is wrong: CLAHE is local, not global; its defining feature is per-tile equalization. Option D's 'adaptive kernel sizes' and 'unit-area normalisation' are not CLAHE concepts.

**2.6** A team wants to brighten a dark retinal fundus image without introducing any colour cast. They consider two approaches: (A) add 50 to each R, G, B channel equally, or (B) convert to LAB, apply CLAHE to the L channel only, then convert back. Which approach is correct and why?
- A. Approach A is correct; adding equally to all three channels preserves the ratio of R, G, B and therefore preserves colour
- B. Approach B is correct; LAB isolates brightness in L while a and b hold colour, so enhancing L alone changes brightness without touching colour
- C. Both approaches are equivalent; any linear operation on RGB that preserves relative channel ratios leaves colour unchanged
- D. Approach A is correct for bright images; approach B is only needed when the image is already in LAB format

> ✅ **B**. The worksheet's key insight: 'LAB isolates brightness in L, which is exactly why contrast enhancement is done on L, not on R, G, B. Enhancing RGB directly shifts colours; enhancing L does not.' Adding a constant to all three RGB channels does not preserve colour: the nonlinear perception of colour means equal additive shifts change the apparent hue and saturation. Enhancing only L in LAB keeps a (green-red) and b (blue-yellow) channels untouched, so no colour cast appears. Option A is wrong: equal additive shifts in RGB do not preserve perceived colour, as the worksheet's reflect question illustrates. Option C is wrong: the equivalence claim ignores the nonlinear relationship between RGB and perceived colour. Option D is wrong: the LAB approach is superior regardless of image brightness level, not reserved for images already in LAB.

**2.7** A YOLO detector misses pedestrians in a dark, foggy night-time CCTV feed. You cannot retrain the model. Which preprocessing pipeline does the worksheet prescribe, and in what order?
- A. Apply global histogram equalization directly to the BGR image, then feed to YOLO
- B. Convert BGR to HSV, threshold the V channel to remove dark pixels, then feed to YOLO
- C. Convert BGR to LAB, apply CLAHE to the L channel, convert LAB back to BGR, then feed to YOLO
- D. Apply a Gaussian blur to reduce fog noise, then apply median filter for any remaining spikes, then feed to YOLO

> ✅ **C**. The worksheet's scenario question and CLAHE pipeline specify exactly this sequence: BGR to LAB, apply CLAHE to the L channel, merge L back with unchanged a and b, convert LAB to BGR. The decision table maps 'low light, uneven lighting, or medical images' to 'CLAHE on L'. This locally enhances contrast in dark regions, clips noise amplification, and preserves colour. Option A uses global equalization, which the worksheet warns amplifies noise under uneven lighting. Option B thresholds V in HSV, which segments by brightness but does not enhance contrast for the downstream model. Option D applies spatial filters designed for pixel noise (Gaussian, median) but does not address the low-contrast, low-light problem that causes YOLO to miss detections.

**2.8** The CLAHE parameter clipLimit is raised from 2.0 to 8.0 for a low-light medical image. What effect does this have, and what is the trade-off?
- A. Higher clipLimit allows taller histogram peaks through before clipping; more contrast is added but noise peaks are also amplified more
- B. Higher clipLimit makes each tile smaller, so enhancement becomes more local and less smooth
- C. Higher clipLimit reduces the number of tiles, making CLAHE behave more like global equalization
- D. Higher clipLimit has no effect on noise; it only controls how many intensity bins are used in the histogram

> ✅ **A**. The worksheet's key term: 'clipLimit: CLAHE knob capping how much contrast (and noise) each tile receives; higher = more contrast, more risk of noise.' And the reflect question: 'a higher clip allows taller histogram peaks through before equalizing. Tall peaks usually represent noise.' A clipLimit of 8.0 lets the histogram peaks grow taller before clipping, producing more aggressive contrast enhancement but also letting noise spikes through. Option A confuses clipLimit with tileGridSize; tileGridSize controls tile size, not clipLimit. Option C is also wrong: clipLimit does not affect the number of tiles; tileGridSize does. Option D is wrong: clipLimit directly controls noise amplification; the whole point of the clip mechanism is to prevent noise spikes from being amplified.

**2.9** A colour-based detector must find green traffic lights at dawn and at midday. The worksheet's decision table maps 'colour detection that must survive lighting changes' to one specific approach. Which approach and which channel do you threshold?
- A. Convert to LAB; threshold the a channel because it carries green-red information
- B. Convert to HSV; threshold the H channel because hue carries colour identity regardless of how bright the scene is
- C. Stay in BGR; threshold the G channel with a high value because green lights are always bright
- D. Convert to HSV; threshold the V channel because traffic lights are always brighter than the background

> ✅ **B**. The worksheet's decision table maps 'colour detection that must survive lighting changes' to 'HSV, threshold H' because 'colour identity lives in H; lighting changes V which you ignore.' Green lights at dawn (low V) and at midday (high V) share the same H value. Thresholding H for green and ignoring V produces a lighting-invariant rule. Option A is wrong: the a channel in LAB runs from green to red, so it does carry green information, but LAB is used for brightness enhancement, not lighting-robust colour thresholding; HSV is the canonical choice. Option C is wrong: in RGB, G changes with lighting just as R did in the worksheet's red-ball example. Option D thresholds V, which is the brightness channel; thresholding brightness does not reliably distinguish colour across different times of day.

**2.10** A low-contrast foggy photo has all pixels between 140 and 180. A student applies global histogram equalization. Which output is closest to what the worksheet says will happen?
- A. All pixels are mapped to 160, the midpoint, because equalization normalises to the mean
- B. The histogram is shifted left by 140 so values run 0 to 40, preserving relative differences
- C. Equalization fails entirely because the range 140 to 180 does not include 0 or 255
- D. The cluster is stretched so the darkest pixels (140) map near 0 and the brightest (180) map near 255, using the cumulative pixel count

> ✅ **D**. The worksheet describes equalization: 'darkest pixel (100) remapped toward 0, brightest pixel (130) remapped toward 255, pixels in between stretched by cumulative count.' The same logic applies here: 140 maps toward 0, 180 maps toward 255, and the 40-unit cluster is stretched to fill the full 0 to 255 range. This is achieved by computing the cumulative distribution function of pixel intensities and using it as the remapping function. Option A is wrong: equalization does not map everything to the mean; it redistributes intensities by rank. Option C (shift left) would only subtract a constant, leaving the range 0 to 40; equalization does far more than a linear shift. Option D is wrong: equalization does not require the input to already span 0 to 255; improving an image that doesn't use the full range is precisely its purpose.

**2.11** OpenCV reads images with cv2.imread, which loads in BGR channel order. A student converts directly to HSV with cv2.cvtColor(img, cv2.COLOR_BGR2HSV). In OpenCV's HSV, what is the range of the H channel, and why does this matter?
- A. H runs 0 to 360; a threshold for red set at H < 360 will always match correctly
- B. H runs 0 to 179 (not 0 to 360); thresholds and rules must use OpenCV's range or they will be wrong
- C. H runs 0 to 255 to match the other channels; a red threshold at H < 10 in OpenCV is the same as H < 20 in the standard convention
- D. H runs 0 to 100; this is why OpenCV uses percent-based hue values

> ✅ **B**. The worksheet states explicitly: 'cv2.cvtColor(img, cv2.COLOR_BGR2HSV); OpenCV H runs 0 to 179, not 0 to 360.' Standard hue is an angle from 0 to 360 degrees, but OpenCV halves it to fit in one byte. If a student writes a threshold assuming H < 20 for red (standard) but OpenCV stores hue as half that value, the threshold should be H < 10 in OpenCV. Using the wrong range is a silent error: the code runs but the colour mask is wrong. Option A is wrong: OpenCV does not use 0 to 360; it halves hue to fit in a uint8. Option C is wrong: H in OpenCV runs 0 to 179, not 0 to 255. Option D is wrong: OpenCV does not use percent-based hue values.

**2.12** LAB is described as 'perceptually uniform.' What does this mean in practice for a CV engineer comparing two colours?
- A. Equal numeric differences in LAB look like equal perceptual differences to the human eye, so a distance of 10 in LAB always looks the same regardless of which colours you compare
- B. Perceptually uniform means L, a, and b all have the same numeric range, making computations simpler
- C. Perceptually uniform means the colour space is invariant to camera white-balance settings
- D. Perceptually uniform means the a and b channels are always zero for achromatic (grey) pixels

> ✅ **A**. The worksheet defines perceptually uniform: 'equal numeric steps look like equal changes to the eye.' In RGB or HSV, a numeric distance of 10 between two colours may look like a large or small difference depending on the region of colour space. In LAB, equal numeric distances correspond to equal perceived colour differences, which makes LAB useful for colour similarity comparisons and quality control. Option B is wrong: L runs 0 to 100 in standard LAB while a and b run approximately -128 to 127; they do not share the same range. Option C is wrong: perceptual uniformity is about visual distance, not camera calibration. Option D is correct as a separate fact (a=0, b=0 for grey in LAB) but is not what perceptually uniform means.

**2.13** The tileGridSize parameter of CLAHE is changed from (8,8) to (4,4). What effect does this have on the enhancement?
- A. Smaller tiles mean the enhancement is based on fewer pixels per region, making it more local and potentially more aggressive in each region
- B. Smaller tiles reduce computation time but have no effect on the spatial locality of the enhancement
- C. Smaller tiles mean more pixels per tile, making the enhancement more like global equalization
- D. Smaller tiles lower the effective clipLimit, reducing noise amplification automatically

> ✅ **A**. The worksheet's key term: 'tileGridSize: CLAHE knob setting how local the enhancement is; smaller tiles = more local.' A 4x4 grid creates smaller tiles than 8x8; each tile covers a smaller image region and is equalized from its own, more restricted pixel range. This makes the enhancement hyper-local: even small dark pockets get their own boost. The trade-off is that very small tiles may create visible tiling artefacts at tile boundaries (CLAHE uses bilinear interpolation to blend, but very small tiles amplify this). Option B is wrong: tileGridSize directly controls locality, which is its primary purpose. Option C inverts the relationship: smaller grid means smaller tiles, not more pixels per tile. Option D is wrong: tileGridSize and clipLimit are independent parameters; changing one does not automatically change the other.

**2.14** An industrial inspection system must find yellow product labels on a conveyor belt under fluorescent lights that flicker and change intensity. Using the worksheet's decision table, which approach and channel do you use?
- A. Stay in BGR and threshold all three channels simultaneously for the yellow range
- B. Convert to LAB and apply CLAHE to the L channel to boost contrast before thresholding in BGR
- C. Convert to HSV and threshold the H channel for yellow, ignoring V so flickering intensity does not affect detection
- D. Apply global histogram equalization first, then threshold in BGR for yellow

> ✅ **C**. The worksheet's decision table maps 'colour detection that must survive lighting changes' to 'HSV, threshold H' because 'colour identity lives in H; lighting changes V which you ignore.' Flickering fluorescent lights change pixel brightness (V) but not hue (H). Thresholding H for yellow (H around 25 to 35 in OpenCV's 0 to 179 range) produces a rule that is stable across intensity changes. Option A is wrong: in BGR, flickering changes all three channels, making a fixed multi-channel threshold unreliable, exactly the RGB problem from Part 1. Option B applies CLAHE for contrast enhancement, which addresses a different problem (low contrast in dark images, not lighting-robust colour detection). Option D applies global equalization before BGR thresholding, which does not solve the colour-brightness entanglement of RGB.

**2.15** The worksheet says CLAHE is 'the low-light and medical imaging workhorse' and is applied to the L channel of LAB. A student argues: 'Why not just apply CLAHE directly to the grayscale image and skip the LAB conversion?' When is the student's shortcut valid, and when does it fail?
- A. The shortcut is valid for grayscale images; for colour images it would require applying CLAHE separately to R, G, and B, which shifts colours independently and introduces colour casts
- B. The shortcut is always valid; LAB is only needed when the image already contains colour metadata
- C. The shortcut is never valid; CLAHE cannot be applied to single-channel images by definition
- D. The shortcut is valid whenever clipLimit is set below 3.0; higher values require the LAB pipeline to avoid saturation

> ✅ **A**. The worksheet's pipeline (BGR to LAB, CLAHE on L, back to BGR) is specifically designed for colour images. LAB isolates brightness in L so that enhancing L alone changes brightness without touching colour. For a true grayscale image (single channel), CLAHE applied directly is correct and equivalent: there is no colour to preserve, so no LAB conversion is needed. For a colour image, applying CLAHE independently to R, G, and B would stretch each channel separately by different amounts, shifting the relative channel ratios and producing unnatural colour casts. Option A is wrong: there is no 'colour metadata' concept that triggers the need for LAB; the need arises from having three colour channels. Option C is wrong: CLAHE in OpenCV is explicitly designed to operate on single-channel images. Option D is wrong: the clipLimit parameter does not change when the LAB pipeline is required.


## Lecture 3 (15 MCQs)

**3.1** Apply threshold T = 120 to the row: [70, 200, 110, 255, 40, 150]. Rule: pixel >= 120 becomes 255; else 0. What is the output row?
- A. [0, 255, 0, 255, 0, 255]
- B. [255, 255, 0, 255, 0, 255]
- C. [0, 255, 255, 255, 0, 255]
- D. [0, 255, 0, 255, 255, 255]

> ✅ **A**. This is Practice P1 from the worksheet. Rule: pixel >= 120 becomes 255, else 0. 70 < 120 -> 0. 200 >= 120 -> 255. 110 < 120 -> 0. 255 >= 120 -> 255. 40 < 120 -> 0. 150 >= 120 -> 255. Output: [0, 255, 0, 255, 0, 255]. Option B incorrectly maps 70 to 255, as if the threshold were below 70. Option C incorrectly maps 110 to 255; 110 is below 120 and should be 0. Option D incorrectly maps 40 to 255; 40 is well below 120.

**3.2** A histogram has two clear humps: a dark cluster around 50 and a bright cluster around 200. Which method automatically chooses T, and approximately where does it place it?
- A. Otsu's method; it places T in the valley between the two humps, approximately at 125
- B. Adaptive thresholding; it places a different T in each region of the image
- C. Global histogram equalization; it stretches the two clusters to fill 0 to 255 before thresholding
- D. Canny edge detection; it uses the two cluster peaks as its two hysteresis thresholds

> ✅ **A**. The worksheet states: Otsu's method chooses T automatically. It finds the cutoff that best separates pixels into two groups so that each group is as tight as possible. It works beautifully when the histogram has two clear humps. With one cluster at 50 and one at 200, Otsu places T in the valley between them, roughly at 125. Option A describes adaptive thresholding, which computes a local T per region and is used when lighting is uneven; it does not find a single global valley. Option C describes histogram equalization, a contrast-enhancement step, not a thresholding method. Option D is wrong: Canny uses gradient magnitudes for hysteresis thresholds, not pixel intensity cluster peaks.

**3.3** A binary mask has tiny white specks scattered in the background. Which morphological operation removes them, and what is the sequence of base operations?
- A. Closing (dilation then erosion); dilation fills the specks before erosion removes them
- B. Erosion alone; erosion shrinks all white regions including specks until they vanish
- C. Opening (erosion then dilation); erosion kills the specks and the following dilation restores the main object to its original size
- D. Dilation alone; dilation merges the specks with the background, making them invisible

> ✅ **C**. The worksheet: 'Opening = erosion then dilation. Net effect: removes background noise, object size preserved.' Erosion first kills the tiny specks (they are too small to survive erosion) and slightly shrinks the main object. The following dilation restores the main object to roughly its original size. Option A (closing) does the opposite: it fills black holes inside the object, not background specks. Option B (erosion alone) would remove specks but also permanently shrink the main object; the paired dilation of opening cancels that side-effect. Option D is wrong: dilation grows white regions; it would expand the specks, not merge them with the background.

**3.4** Contour detection on a clean mask returns blob areas: {920, 1050, 25, 980, 12, 1100}. A filter keeps only blobs with area > 100. How many blobs are kept, and what is the purpose of the area filter?
- A. 5 blobs kept; the filter removes the largest blob which is likely overexposed
- B. 3 blobs kept; only blobs with area above the mean are meaningful objects
- C. 4 blobs kept; the area filter discards small blobs (area 25 and 12) as noise while counting the real objects
- D. 6 blobs kept; the filter is a suggestion and does not affect the count

> ✅ **C**. This is Practice P3 from the worksheet. Filter: area > 100. 920 > 100: kept. 1050 > 100: kept. 25 is not > 100: discarded. 980 > 100: kept. 12 is not > 100: discarded. 1100 > 100: kept. Final count = 4. The worksheet explains: 'keep contours whose area is above a minimum, discard tiny ones as noise.' Option A is wrong: 5 blobs would imply only one was discarded; two blobs (25 and 12) fail the filter. Option B is wrong: mean-based filtering is not the rule; the explicit criterion is area > 100. Option D is wrong: the filter is enforced; blobs with area 25 and 12 are removed.

**3.5** Name the four stages of the Canny edge detector in the correct order.
- A. Gradient (Sobel), Smooth (Gaussian), Non-max suppression, Hysteresis thresholding
- B. Smooth (Gaussian), Non-max suppression, Gradient (Sobel), Hysteresis thresholding
- C. Gradient (Sobel), Non-max suppression, Smooth (Gaussian), Hysteresis thresholding
- D. Smooth (Gaussian), Gradient (Sobel), Non-max suppression, Hysteresis thresholding

> ✅ **D**. The worksheet's Canny table lists the four stages: 1. Smooth (Gaussian): remove noise before computing gradients. 2. Gradient (Sobel): find where and how fast intensity changes. 3. Non-max suppression: thin each thick gradient ridge to a single-pixel line. 4. Hysteresis thresholding: keep strong edges and weak edges connected to strong ones. Option A swaps stages 1 and 2; computing the gradient before smoothing means noise is mistaken for edges. Option C places non-max suppression before the gradient, which is impossible since NMS operates on gradient values. Option D swaps gradient with smoothing and places smoothing after NMS, breaking the logical dependency.

**3.6** A DL segmentation model produces a noisy mask with speckle in the background and small black holes inside the detected object. The worksheet says run opening first, then closing. Why does order matter here?
- A. Order does not matter; opening and closing are commutative operations on binary masks
- B. Opening first is required because erosion cannot be applied to a mask that contains holes
- C. Closing first is always preferred because dilation is more stable than erosion on noisy masks
- D. Closing first would expand background specks before erosion removes them, making some specks harder to eliminate; opening first clears the background cleanly before closing fills interior holes

> ✅ **D**. The worksheet states: 'Order matters: opening-then-closing and closing-then-opening give different results. For a mask with both problems, run opening first (clear the background), then closing (fill the interior).' If closing is applied first, dilation expands every white region including the background specks, potentially merging small specks with larger white areas and making them harder to remove by the subsequent erosion. Opening first eliminates the specks cleanly before any dilation occurs, leaving a clean background for the closing step to fill interior holes without interference. Option A is wrong: the worksheet explicitly states order changes the result. Option C is wrong: erosion can operate on any binary mask regardless of whether it contains holes. Option D is wrong: the worksheet prescribes opening first, not closing first, for the specific problem of background specks plus interior holes.

**3.7** Canny's stage 3 is non-maximum suppression. What specific problem does it fix that raw Sobel output does not solve?
- A. Sobel detects edges only in one direction; non-max suppression adds vertical edge detection
- B. Sobel produces fat, blurry gradient bands several pixels wide; non-max suppression thins each band to a single-pixel line by keeping only the local maximum
- C. Sobel amplifies noise; non-max suppression applies a Gaussian to suppress noise peaks before hysteresis
- D. Sobel misses weak edges; non-max suppression uses a lower threshold to recover them

> ✅ **B**. The worksheet's Canny table: 'Non-max suppression: thin each thick gradient ridge to a single-pixel line by keeping only the local maximum across the edge. Raw Sobel produces fat blurry edges; this makes them crisp.' An edge in a Sobel output spans several pixels because the gradient falls off gradually from its peak. Non-max suppression keeps only the pixel with the highest gradient along the edge direction and zeros the rest. Option A is wrong: Sobel is computed in both x and y; the combined magnitude detects edges in all directions. Option C is wrong: noise suppression is stage 1 (Gaussian smoothing), not stage 3. Option D is wrong: recovering weak edges is the job of stage 4 (hysteresis thresholding), not non-max suppression.

**3.8** A night-time camera shows vehicle headlights as bright blobs on a dark road. You must count vehicles per minute using no deep learning. The worksheet's scenario asks you to sketch the full pipeline. Which sequence is correct?
- A. Apply CLAHE to enhance contrast, threshold to get a binary mask, apply opening then closing to clean the mask, run contours with area filter to count blobs
- B. Apply Canny edge detection, then count edges per frame, then divide by average edge length
- C. Run contour detection directly on the raw frame, filter by brightness, then threshold the contour areas
- D. Apply global histogram equalization, then Canny edge detection, then count connected edge loops as vehicles

> ✅ **A**. The worksheet's scenario hint: 'enhance contrast (Lecture 2), threshold to a mask, clean the mask with morphology, then count with contours and an area filter.' CLAHE on the L channel improves visibility of the bright blobs. Thresholding creates a binary mask of the bright headlight regions. Opening removes stray noise and closing fills any gaps in headlight blobs. Contour detection with area filter counts the real vehicle headlights and discards tiny noise blobs. Option A applies Canny, which finds outlines but cannot directly count enclosed objects. Option C runs contours on the raw frame before any thresholding; contours require a binary mask input. Option D uses global equalization (worse than CLAHE for uneven night-time lighting) and Canny; counting closed edge loops is fragile and not the standard approach.

**3.9** Otsu's method is applied to an image with uneven lighting: the left half is in shadow (pixels mostly 30 to 80) and the right half is in sunlight (pixels mostly 150 to 200). Why does Otsu fail here, and what is the correct fix?
- A. Otsu fails because the histogram has more than two humps; the fix is to run Otsu multiple times
- B. Otsu computes one global T for the whole image; pixels in the shadow that belong to the bright object fall below T and are missed; adaptive thresholding uses a local T per region
- C. Otsu fails because the pixel values do not reach 255; normalising the image first would fix the problem
- D. Otsu fails because it requires the two clusters to have equal numbers of pixels; the fix is to balance the dataset

> ✅ **B**. The worksheet: 'Otsu struggles when lighting is uneven across the image, because one global T cannot fit the whole frame, and you reach for adaptive thresholding (a different local T per region) instead.' With a shadow on the left and sunlight on the right, the histogram may have two humps but they overlap confusingly; a single T that works for one region fails in the other. Adaptive thresholding computes T from each small local neighbourhood, adjusting for local brightness. Option A is wrong: the issue is not the number of humps but the spatially varying baseline; running Otsu repeatedly would not give local thresholds. Option C is wrong: normalising the image globally would not remove the spatial brightness gradient. Option D is wrong: Otsu does not require equal cluster sizes; it minimises intra-class variance regardless of cluster proportions.

**3.10** Canny's stage 4 uses hysteresis with two thresholds t1 (low) and t2 (high). A pixel with gradient magnitude between t1 and t2 is called a 'weak edge.' What rule decides whether a weak edge is kept or dropped?
- A. Weak edges are always dropped; only pixels above t2 survive as strong edges
- B. Weak edges are averaged with their neighbours; if the average exceeds t1 they are promoted to strong edges
- C. Weak edges are kept if their gradient direction aligns with the nearest strong edge, regardless of spatial connection
- D. Weak edges are kept only if they are connected to a strong edge (gradient above t2); isolated weak edges are dropped as noise

> ✅ **D**. The worksheet's stage 4 description: 'Two thresholds (t1, t2): keep strong edges, and keep weak edges only if they connect to a strong one. Noise speckles are dropped; real faint edges that belong to a boundary survive.' A weak edge pixel that lies between t1 and t2 is kept only if it is spatially connected to at least one pixel above t2. This prevents isolated noise blips (which rarely connect to real edges) from surviving while preserving faint but continuous boundary segments. Option A is wrong: this would discard all weak edges and produce broken, incomplete outlines. Option C is wrong: hysteresis does not average gradient values; it uses spatial connectivity. Option D is wrong: gradient direction is used in non-max suppression (stage 3), not in hysteresis linking.

**3.11** The worksheet says 'the hard part is not the operation; it is choosing T.' If T is set too low (say T = 30) on an image where the object pixels range from 80 to 200 and background pixels range from 0 to 50, what happens to the mask?
- A. The mask is perfect; T = 30 lies between the two groups
- B. Most background pixels (0 to 50) become white because they are at or above T = 30, merging object and background
- C. The object disappears because T = 30 is below the object's minimum value of 80
- D. The mask is all zeros because no pixel reaches 255 at such a low threshold

> ✅ **B**. The thresholding rule: pixel >= T becomes 255 (foreground). With T = 30, any pixel at or above 30 becomes white. Background pixels in the range 30 to 50 satisfy this condition and become white, making them indistinguishable from the object pixels. The mask includes most of the background as foreground, destroying the separation. Option A is wrong: T = 30 does not lie between the groups because background pixels go up to 50, so many background pixels exceed T. Option C is wrong: object pixels (80 to 200) are all above T = 30 and all become white; the object is not lost. Option D is wrong: the threshold controls which pixels become white; a low T makes more pixels white, not zero.

**3.12** Why must the Gaussian smoothing stage come before the Sobel gradient stage in Canny?
- A. Gaussian smoothing increases the image resolution so the Sobel operator has more pixels to process
- B. The Sobel operator measures sharp intensity change; random pixel noise also looks like sharp change, so noise must be removed first or it is mistaken for real edges
- C. Gaussian smoothing is needed to convert the image to grayscale before Sobel can run
- D. Sobel requires the histogram to be equalized; Gaussian smoothing has that side-effect

> ✅ **B**. The worksheet's stage 1 explanation: 'Remove noise before computing gradients. Noise looks like tiny sharp changes; smoothing stops it being mistaken for real edges.' The Sobel operator responds to any rapid intensity change, whether from a real object boundary or from random noise. Applying Gaussian blur first attenuates high-frequency noise so that the Sobel response is dominated by genuine edges. Option A is wrong: Gaussian blur reduces resolution (it blurs); it does not add pixels. Option C is wrong: Canny and Sobel operate on grayscale images, but grayscale conversion is a separate preprocessing step, not what Gaussian smoothing does. Option D is wrong: Gaussian blur does not equalize the histogram.

**3.13** A binary mask has small black holes inside a connected white region. Which operation fills them, and what is the sequence of base operations?
- A. Opening (erosion then dilation); erosion removes the holes and dilation restores the boundary
- B. Erosion alone; eroding the black holes turns them white
- C. Closing (dilation then erosion); dilation fills the holes and the following erosion restores the outer boundary to its original size
- D. Dilation alone; dilation expands the white region into the holes without any size penalty

> ✅ **C**. The worksheet: 'Closing = dilation then erosion. Net effect: fills holes inside the object, object size preserved.' Dilation first expands the white region into the small black holes, filling them. The following erosion shrinks the outer boundary back to approximately its original size, cancelling the unwanted expansion of the perimeter. Option A (opening) does the opposite: it removes background specks, not internal holes. Option B is wrong: erosion operates on white pixels; black holes are zero-valued and erosion does not convert them to white. Option D is wrong: dilation alone fills holes but also permanently bloats the entire object boundary; the paired erosion of closing cancels that side-effect.

**3.14** The worksheet's 'carry this forward' box states that morphology will reappear later in the course. In which specific later context does it appear, and what role does it play?
- A. In post-processing a deep learning segmentation mask: opening and closing clean a noisy U-Net output before the mask is counted or measured
- B. In training a CNN: morphology is used as a data augmentation technique to vary the shapes of training objects
- C. In CLAHE preprocessing: morphology cleans the L channel before contrast enhancement
- D. In NMS for object detection: morphological erosion suppresses duplicate bounding boxes

> ✅ **A**. The worksheet's carry-this-forward box: 'Later, when a U-Net produces a noisy segmentation mask, you will clean it with exactly the opening and closing from Block 4, and count structures with the contours from Block 5. The classical mask-cleanup skill becomes the post-processing stage of a deep pipeline.' Morphology is not used during CNN training (augmentation is a different concept), not during CLAHE preprocessing (which operates on the L channel intensity directly), and not in NMS (which uses IoU comparisons on bounding boxes, not morphological erosion).

**3.15** The worksheet links Otsu's global thresholding failure to the same tension seen in Lecture 2. Which Lecture 2 concept is this parallel to, and what is the shared underlying problem?
- A. The HSV vs LAB choice: both involve picking the colour space before processing
- B. Global histogram equalization vs CLAHE: both fail when a single global parameter cannot handle spatially varying conditions across the image
- C. sigmaColor in the bilateral filter: both involve a threshold that trades off noise and detail
- D. The BGR to HSV conversion: both require converting to a different representation before applying a threshold

> ✅ **B**. The worksheet's key insight: 'Otsu = automatic T from a bimodal histogram. Uneven lighting breaks one global T; use adaptive thresholding there. This is the same global-versus-local tension as equalization vs CLAHE in Lecture 2.' In Lecture 2, global histogram equalization applies one mapping to the whole image and fails when lighting is uneven; CLAHE applies local equalization per tile to handle that. Here, Otsu applies one global T and fails when lighting is spatially uneven; adaptive thresholding applies a local T per region to handle that. The shared problem is: a single global parameter cannot capture spatially varying image conditions. Options A, C, and D identify other Lecture 2 concepts but do not share the global-vs-local tension the worksheet names.


## Lecture 4 (15 MCQs)

**4.1** Apply the uniform-scale-by-2 affine matrix M = [[2,0,0],[0,2,0]] to point (3, 2). The point is written as [x, y, 1] = [3, 2, 1]. What is the output (x', y')?
- A. (5, 4)
- B. (3, 2)
- C. (6, 2)
- D. (6, 4)

> ✅ **D**. This is Practice P1a from the worksheet. x' = 2*3 + 0*2 + 0 = 6. y' = 0*3 + 2*2 + 0 = 4. Result: (6, 4). Option A (5, 4) could arise from adding 3+2=5 for x instead of multiplying. Option C returns the original point unchanged, as if no transform was applied. Option D (6, 2) computes x' correctly but forgets to scale y, returning the original y value.

**4.2** An affine transform has 6 degrees of freedom and needs 3 point correspondences to determine it. A homography needs 4 point correspondences. What specific capability does the 4th point pair buy over affine, and what does homography NOT preserve?
- A. The 4th pair adds translation; homography does not preserve pixel intensities
- B. The 4th pair enables non-linear warping; homography does not preserve straight lines
- C. The 4th pair enables modelling perspective and keystone distortion; homography does not preserve parallel lines
- D. The 4th pair removes the need for RANSAC; homography does not preserve image scale

> ✅ **C**. The worksheet comparison table: homography has 8 degrees of freedom (vs affine 6), needs 4 point pairs (vs 3), models perspective/keystone (affine cannot), and does NOT preserve parallel lines (affine does). The 2 extra degrees of freedom enable the perspective model; the 4th point pair supplies the 2 extra equations needed. Option A is wrong: translation is already part of affine; adding perspective is what the extra pair enables. Option C is wrong: homography does preserve straight lines; it only breaks parallel lines. Option D is wrong: RANSAC is still needed after homography estimation to reject outlier matches.

**4.3** SIFT uses a 128-D float descriptor compared with L2/SSD distance. ORB uses a 256-bit binary descriptor compared with Hamming distance. A team needs feature matching on a mobile phone at 30 frames per second. Which feature detector should they choose and why?
- A. SIFT; its 128-D descriptor is smaller than ORB and therefore faster to compute on mobile
- B. SIFT; floating-point distance is more accurate than Hamming on mobile hardware
- C. ORB; it is fast and lightweight, uses binary descriptors with Hamming distance (fast via XOR), and is designed for real-time or edge devices
- D. Either; SIFT and ORB have identical speed on modern mobile chips

> ✅ **C**. The worksheet's SIFT/ORB comparison table: ORB is 'fast, lightweight' and used 'real-time, edge device, or mobile'; SIFT is 'slower, heavier' and used 'accuracy matters, offline pipeline.' ORB's binary descriptor enables Hamming distance computation via XOR, which is extremely fast on modern hardware. Option A is wrong: SIFT's 128-D float is not smaller than ORB's 32-byte (256-bit) binary; 128 floats at 4 bytes each = 512 bytes vs ORB's 32 bytes. Option B is wrong: floating-point SSD is slower than integer XOR on mobile hardware, not faster. Option D is wrong: ORB is substantially faster than SIFT; the worksheet is explicit.

**4.4** Apply the ratio test (accept if best / second-best < 0.75) to three keypoints: KP1 (best=1, second=2), KP2 (best=7, second=8), KP3 (best=2, second=9). Which keypoints pass?
- A. KP1 and KP2 only
- B. KP2 and KP3 only
- C. KP1 only
- D. KP1 and KP3 only

> ✅ **D**. This is Practice P3 from the worksheet. KP1: 1/2 = 0.50 < 0.75. Accept. KP2: 7/8 = 0.875. Not < 0.75. Reject. KP3: 2/9 = 0.222 < 0.75. Accept. KP1 and KP3 pass. Option A keeps KP2 (ratio 0.875), which fails; this is the convention-reversal distractor. Option B keeps KP2 and KP3 but drops KP1 (which clearly passes at 0.50). Option C keeps only KP1, missing KP3 (ratio 0.222, a very strong match).

**4.5** RANSAC is applied after the ratio test in the feature-matching pipeline. What specific type of bad match does RANSAC remove that the ratio test cannot?
- A. Matches where the two descriptors are far apart in Hamming distance
- B. Matches where two B-descriptors are equally close to the same A-descriptor
- C. Matches where the keypoints are detected at different scales in the two images
- D. Matches with good descriptor distance but geometrically impossible positions that are inconsistent with any single homography

> ✅ **D**. The worksheet's key insight: 'Ratio test kills ambiguous matches (two B-descriptors equally close). RANSAC kills geometrically impossible ones (good descriptor distance, but inconsistent with the scene geometry). Both filters are needed because they catch different failure modes.' A match can pass the ratio test (one clear best match in descriptor space) yet be geometrically wrong (e.g. the match implies a point on the left edge of image A maps to the right edge of image B while all other matches imply the opposite transformation). RANSAC detects this by fitting a homography and counting inliers. Option A describes a match that would have been rejected by the nearest-neighbour step already. Option B is what the ratio test handles; RANSAC is the next stage. Option D (scale mismatch) is handled by scale-invariant detectors like SIFT, not RANSAC.

**4.6** Compute the Hamming distances between QA = 1100 and each candidate: D1 = 1110, D2 = 0000, D3 = 0011. Which candidate is QA's nearest neighbour?
- A. D1 (Hamming distance 1)
- B. D2 (Hamming distance 2)
- C. D3 (Hamming distance 4)
- D. D2 (Hamming distance 3)

> ✅ **A**. This is Practice P2 from the worksheet. QA=1100. D1=1110: bits differ at position 3 only (0 vs 1). Hamming=1. D2=0000: bits differ at positions 1 and 2 (both 1s in QA are 0 in D2). Hamming=2. D3=0011: bits differ at all four positions. Hamming=4. Nearest neighbour is D1 with distance 1, clearly the smallest. Option B says D2 with distance 2, which is not the minimum. Option C says D3 with distance 4, the farthest candidate. Option D gives D2 with the wrong distance (3 instead of 2); D2 has two differing bits.

**4.7** A team stitches two photos of a flat mural taken by rotating a tripod camera. A second team stitches two photos of a 3D room taken by walking sideways. Which transform works for the first team but fails for the second, and why?
- A. Homography works for the rotating tripod (planar scene, pure rotation) but fails for the walking camera (3D scene with camera translation breaks the planar assumption)
- B. Affine works for both; homography is only needed when the images have different resolutions
- C. Homography works for the walking camera (more degrees of freedom handle translation) but fails for the rotating tripod (pure rotation needs affine only)
- D. Neither works; panorama stitching requires a dedicated deep learning model

> ✅ **A**. The worksheet's reflect question 2 and key insight: 'A homography only holds for planar scenes (or pure camera rotation). A 3D scene with a translating camera cannot be captured by one homography.' The mural is flat and the camera only rotates: both conditions for a valid homography are met. The 3D room is not planar and the camera translates: the planar assumption is violated and homography fails. Option A is wrong: affine cannot model perspective distortion, which the rotating tripod may introduce. Option C inverts the answer; extra degrees of freedom in homography do not help when the geometric model itself is wrong for 3D scenes. Option D is wrong: classical homography is the standard tool for panorama stitching of planar or purely rotating views.

**4.8** The worksheet describes the feature-matching pipeline as five steps. What is the correct order?
- A. Ratio test, nearest-neighbour matching, RANSAC, detect keypoints, warp image
- B. Detect keypoints, RANSAC, ratio test, build cost matrix, warp image
- C. Detect keypoints, build cost matrix (nearest neighbour), ratio test, RANSAC, warp image with verified homography
- D. Build cost matrix, detect keypoints, ratio test, warp image, RANSAC

> ✅ **C**. The worksheet's five-step pipeline: 1. Detect keypoints and compute descriptors (SIFT or ORB). 2. Build cost matrix; pick nearest neighbour per descriptor. 3. Ratio test: keep matches where best distance < 0.75 x second-best. 4. RANSAC: fit homography to 4 random pairs, keep largest consistent inlier set. 5. Warp image with the verified homography. Option A starts with the ratio test before matching, which is impossible. Option C places RANSAC before the ratio test, reversing the two filter steps. Option D builds the cost matrix before detecting keypoints, which requires descriptors that do not exist yet.

**4.9** Why does the Lowe ratio test compare best distance to second-best, rather than simply accepting all matches below a fixed distance threshold?
- A. A fixed threshold is more computationally expensive; the ratio test avoids computing distances to all candidates
- B. A fixed threshold only works with L2 distance; the ratio test is needed to handle Hamming distance for ORB descriptors
- C. A fixed threshold rejects too many matches; the ratio test is more permissive and keeps more candidates for RANSAC
- D. A fixed threshold cannot distinguish a genuinely unique match (clear winner) from an ambiguous one (near-tie); the ratio can, because it measures the margin between the best and second-best

> ✅ **D**. The worksheet's reflect question: 'a fixed threshold cannot tell apart a unique strong match from a near-tie. The ratio can.' A strong match has one B-descriptor much closer than all others; a fixed threshold might accept a match where the best distance is 5 and second-best is 6 (ambiguous, ratio 0.83) as readily as one where best is 5 and second-best is 50 (unambiguous, ratio 0.10). The ratio test explicitly measures uniqueness, not just absolute similarity. Option B is wrong: the ratio test requires computing at least the two nearest neighbours, which is not cheaper than one threshold check. Option C is wrong: fixed thresholds can be applied to Hamming distance equally well. Option D is wrong: the ratio test is a stricter filter (it rejects more matches than a fixed threshold alone), not a more permissive one.

**4.10** The worksheet says matching is 'nearest neighbour in descriptor space' and connects it to the recurring cost-matrix idea. Which other contexts in the course share this same nearest-neighbour-in-some-space idea?
- A. Gaussian filtering and bilateral filtering, because both weight pixels by spatial distance
- B. Thresholding and histogram equalization, because both operate on pixel intensity distributions
- C. The shredder-strip matching opener, ByteTrack detection-to-track association, and DETR Hungarian matching loss
- D. CLAHE tile equalization and morphological opening, because both operate locally on image regions

> ✅ **C**. The worksheet explicitly names the cost-matrix thread: 'This cost matrix is the same idea from the shredder opener (edge SSD between strips), and it returns in L9 (ByteTrack matching detections across video frames) and L10 (DETR Hungarian matching loss).' All four are instances of finding the nearest neighbour in some feature space by building a pairwise distance (cost) matrix and selecting the minimum per row. Options A, B, and D describe other classical CV operations that involve local computations or intensity distributions but do not share the nearest-neighbour matching structure the course thread refers to.

**4.11** Why does the affine transform use [x, y, 1] as the input vector rather than just [x, y]?
- A. The extra 1 normalises the vector to unit length, preventing numerical overflow during matrix multiplication
- B. The extra 1 allows the third column of the 2x3 matrix to encode translation, so all four affine operations (translate, rotate, scale, shear) are one unified multiply
- C. The extra 1 is a legacy convention from OpenCV and has no mathematical significance
- D. The extra 1 makes the input a 3D vector so the 2x3 matrix can also handle perspective distortion

> ✅ **B**. The worksheet explains: 'Why [x, y, 1] rather than [x, y]? The extra 1 allows the matrix to encode translation in its third column. Without it, translation would need separate addition code outside the matrix, and you could not express all four affine operations as one unified multiply.' Option A is wrong: the homogeneous coordinate trick is not about normalisation; the length of [x, y, 1] is not 1 in general. Option C is wrong: the mathematical significance is exactly translation encoding, as the reflect question demonstrates. Option D is wrong: the affine 2x3 matrix with a homogeneous 1 cannot model perspective; that requires the full 3x3 homography.

**4.12** A horizontal shear transform has rule x' = x + y, y' = y. A square with corners (0,0), (2,0), (2,2), (0,2) is sheared. Which property of the square survives the transform?
- A. Right angles at every corner are preserved; the square becomes a larger square
- B. Parallel lines are preserved (the top and bottom edges remain parallel); right angles are lost (it becomes a parallelogram)
- C. The area of the shape is doubled because the shear stretches the top edge
- D. Parallel lines are lost; only the perimeter length is preserved

> ✅ **B**. This is Practice P1b from the worksheet. Applying x'=x+y, y'=y to the four corners: (0,0)->(0,0), (2,0)->(2,0), (2,2)->(4,2), (0,2)->(2,2). The bottom edge (y=0) stays horizontal; the top edge (y=2) shifts right by 2 but stays horizontal. Both edges remain horizontal so they are still parallel, making the shape a parallelogram. The original 90-degree corners are gone because the left and right sides are now slanted. The worksheet reflect: 'parallel lines survive; right angles are lost.' Option A is wrong: the shape is a parallelogram, not a square; right angles are gone. Option C is wrong: shear is an area-preserving transform (determinant = 1). Option D is wrong: affine transforms (including shear) always preserve parallel lines.

**4.13** A homography fails when 'the scene is not planar and the camera also translates.' Which of the following use cases is therefore safe for a homography?
- A. Rectifying a photo of a flat document taken at an angle with a fixed camera
- B. Stitching drone footage of a 3D city skyline captured while the drone flies forward
- C. Aligning two frames of a video where a person walks toward the camera
- D. Removing perspective from a 3D architectural model rendered from two different viewpoints

> ✅ **A**. The worksheet's homography key insight: 'It only models a flat surface, or a camera that only rotates. A 3D scene with a translating camera cannot be captured by one homography.' Rectifying a flat document (planar surface, fixed camera) satisfies both conditions: the scene is planar and the camera does not translate. Option A (3D city, forward-flying drone) violates both conditions: non-planar scene and translating camera. Option C (person walking toward camera) introduces depth change and camera-relative motion, breaking planarity. Option D (3D architectural model, two viewpoints) is a 3D scene with camera translation.

**4.14** SIFT is described as 'strong to scale, rotation, illumination' while ORB is 'strong to rotation, weaker to large scale change.' A satellite imagery task requires matching the same crop field across seasons with different sensor zoom levels. Which feature and why?
- A. ORB; its binary descriptor is more compact and therefore handles scale change more efficiently
- B. SIFT; it is explicitly robust to scale changes through its Difference-of-Gaussians scale-space detection, and accuracy matters more than real-time speed in an offline satellite pipeline
- C. ORB; FAST corner detection handles scale change better than DoG
- D. SIFT; its L2 distance metric is scale-invariant by definition, unlike ORB's Hamming distance

> ✅ **B**. The worksheet: SIFT is 'strong to scale, rotation, illumination' and 'used when accuracy matters, offline pipeline.' Different sensor zoom levels mean the same field appears at different scales. SIFT's Difference-of-Gaussians keypoint detector finds features across a scale-space pyramid, making it explicitly scale-invariant. The task is offline (satellite image analysis), so SIFT's slower speed is acceptable. Option A is wrong: ORB's compactness does not address scale invariance; it is 'weaker to large scale change.' Option C is wrong: FAST detects corners at a fixed scale; it does not handle scale change better than DoG. Option D is wrong: the distance metric (L2 vs Hamming) has nothing to do with scale invariance; scale invariance comes from the keypoint detector and descriptor construction.

**4.15** The worksheet says SIFT uses L2 (SSD / Euclidean) distance and ORB uses Hamming distance. What is the reason ORB uses Hamming rather than L2, and what hardware makes Hamming fast?
- A. Hamming is used because ORB descriptors are floating-point vectors and L2 is undefined for floats on embedded chips
- B. Hamming is used because ORB descriptors are binary strings; Hamming counts differing bits, computed by XOR plus popcount, a single-clock-cycle hardware instruction
- C. Hamming is used because it is more accurate than L2 for matching rotated features
- D. Hamming is used because it normalises descriptor length automatically, whereas L2 requires an extra normalisation step

> ✅ **B**. The worksheet's key insight: 'The descriptor type sets the distance metric. SIFT gives float vectors compared with SSD; ORB gives binary strings compared with Hamming distance.' The reflect question adds: 'what hardware instruction counts differing bits between two integers in a single clock cycle?' The answer is XOR followed by POPCNT (population count), a hardware instruction on modern CPUs. Hamming is not a choice but a consequence of the binary descriptor type: you cannot apply L2 to a bit string, and Hamming via XOR/POPCNT is exactly what makes ORB fast. Option A is wrong: ORB descriptors are binary strings, not floats; L2 is not applicable by design. Option C is wrong: Hamming is not more accurate than L2; accuracy depends on the descriptor quality, not the metric. Option D is wrong: Hamming does not normalise descriptor length; the two metrics are simply suited to different data types.


## Lecture 5 (15 MCQs)

**5.1** In one CNN training step, what is the correct order of the four moves?
- A. Backward, Forward, Loss, Update
- B. Forward, Backward, Loss, Update
- C. Loss, Forward, Update, Backward
- D. Forward, Loss, Backward, Update

> ✅ **D**. The worksheet defines the four-move loop explicitly: Forward (run the image through current filters to get a prediction), Loss (measure how wrong the prediction is), Backward (compute the gradient via backpropagation), Update (adjust weights by a step sized by the learning rate). Backward must follow Loss because backpropagation differentiates the loss; Update must be last because it consumes the gradient. Option A places Backward before Forward, which is impossible since there is nothing to differentiate yet. Option B computes gradients before the loss exists. Option C begins with Loss before any prediction has been made.

**5.2** In the worksheet's worked example (w=2, x=3, y=10, lr=0.01), the learning rate controls which quantity?
- A. The total number of epochs the model trains for
- B. The size of the step taken along the gradient direction
- C. The number of filters in the convolutional layer
- D. The value of the loss before the first weight update

> ✅ **B**. The worksheet states the learning rate 'gives the step size' in the direction the gradient points, and the key insight reinforces: 'the learning rate gives the step size.' Epoch count is a separate hyperparameter set before training. Filter count is a model architecture decision fixed before any gradient is computed. The initial loss value depends on the starting weights and data, not on the learning rate.

**5.3** A CNN training on CIFAR-10 shows train loss falling to 0.08 while val loss falls to 0.40 and then climbs steadily to 0.75 over the next 30 epochs. Which of the four failure-mode signatures does this describe?
- A. Diverge
- B. Stagnate
- C. Overfit
- D. Healthy

> ✅ **C**. The worksheet identifies overfit by two features: train loss continues to fall while val loss first falls then rises, and the train-val gap is large. Both are present here (train 0.08 vs val 0.75). Diverge produces NaN or exploding loss in the first few steps. Stagnate shows both curves stuck near the random-chance baseline with no movement. A healthy run shows both curves decreasing together with a small, stable gap.

**5.4** The worksheet says 'the gradient is only correct for the current weights.' Why does this make running many epochs over the data necessary rather than taking one very large step?
- A. More epochs allow the optimizer to download better pretrained weights from the internet
- B. Each gradient is a local linear approximation; many small steps re-estimate direction at each new position and converge more reliably
- C. Running extra epochs forces the model to use all available GPU memory efficiently
- D. Additional epochs allow the model to memorize more training images, reducing loss to zero

> ✅ **B**. Gradient descent computes the direction of steepest descent at the current weight position. Because the loss surface is curved, that direction changes as soon as the weights move even slightly. Many small steps each re-estimate the gradient at the new position, tracing a path that reliably reaches a minimum. One large step following the initial gradient would likely overshoot into a worse region. Option A is false; no standard optimizer downloads external weights during a training run. Option C conflates epoch count with memory allocation, which is unrelated. Option D describes memorization, a side-effect of too many epochs, not the purpose of multiple epochs.

**5.5** Using the update rule w_new = w - lr x gradient, where gradient = 2 x (pred - y) x x: starting weight w = 1, input pixel x = 2, target y = 8, lr = 0.1. What is w_new after one full training step?
- A. -1.4
- B. 1.24
- C. 2.2
- D. 3.4

> ✅ **D**. Forward: pred = 1 x 2 = 2. Gradient = 2 x (2 - 8) x 2 = 2 x (-6) x 2 = -24. w_new = 1 - 0.1 x (-24) = 1 + 2.4 = 3.4. Option A (-1.4) results from treating the gradient as positive (+24) and subtracting: 1 - 0.1 x 24 = -1.4. Option B (1.24) uses lr = 0.01 instead of 0.1: 1 - 0.01 x (-24) = 1.24. Option C (2.2) omits the input x from the gradient formula, computing 2 x (2 - 8) = -12, giving 1 - 0.1 x (-12) = 2.2.

**5.6** A CNN training on 500 retinal fundus images logs: train loss falls to 0.05 by epoch 20; val loss falls to 0.35 then rises to 0.60 by epoch 40. Which failure mode and primary fix apply?
- A. Diverge: reduce the learning rate immediately
- B. Stagnate: increase model capacity or raise the learning rate
- C. Overfit: add dropout or image augmentation
- D. Healthy: continue training for more epochs

> ✅ **C**. Train loss continues to fall while val loss first falls then rises: this is the textbook overfit signature. The 0.55-point train-val gap confirms memorization of the 500 training images. Dropout prevents neuron co-adaptation; augmentation diversifies the training distribution. Either targets the root cause. Diverge produces NaN or explosive loss in early steps, not a gradual rise after initial improvement. Stagnate shows both curves motionless near random-chance loss; here both curves moved substantially. Calling it Healthy and training longer would worsen the gap, not close it.

**5.7** A CNN on CIFAR-10 logs train loss = 2.30 and val loss = 2.29 across 20 epochs with no movement. Note: ln(10) = 2.30 is the loss of a model guessing uniformly across 10 classes. Which failure mode is this and what is the best first fix?
- A. Overfit: add weight decay to reduce memorization
- B. Stagnate: raise the learning rate or verify that gradients are flowing
- C. Diverge: reduce the learning rate immediately
- D. Healthy: the model is converging correctly and needs more epochs

> ✅ **B**. Both losses pinned at 2.30 (the random-guess baseline for 10 classes) across 20 epochs is the stagnate signature: the model is learning nothing at all. The most common causes are a learning rate so small that weight updates are negligible or a gradient-flow problem (e.g., dead ReLUs, missing optimizer step call). Raising the learning rate is the correct first lever. Overfit would show train loss well below 2.30 while val loss stays high. Diverge would show loss spiking to NaN or very large values in the first few steps. Calling it Healthy is wrong because no learning is occurring.

**5.8** A factory conveyor-belt defect detector reaches 97% train accuracy and 78% val accuracy after 60 epochs on 800 images. Four fixes are proposed: (1) horizontal flip augmentation, (2) dropout p=0.4 before the final layer, (3) lower lr from 0.01 to 0.0001, (4) train for 100 more epochs. Which combination is best supported by the failure mode?
- A. Fixes 3 and 4 only
- B. Fix 4 only: the model just needs more training time
- C. All four fixes simultaneously
- D. Fixes 1 and 2 only

> ✅ **D**. The 19-point train-val gap is a clear overfit signature. Augmentation (fix 1) diversifies the input distribution, destroying incidental cues the model memorizes. Dropout (fix 2) prevents neuron co-adaptation. Together they attack memorization from the data side and the network side. Lowering the learning rate (fix 3) only slows convergence; it does not reduce memorization and would cause the model to overfit more slowly, not less. Training longer (fix 4) will widen the train-val gap further, making overfit worse. Applying all four simultaneously makes it impossible to isolate which fix worked, violating good experimental practice.

**5.9** Image augmentation reduces overfitting in a chest X-ray pneumonia classifier. Which mechanism most precisely explains why?
- A. It increases the number of model parameters, giving the network more learning capacity
- B. It adds random noise to class labels so the model cannot memorize exact targets
- C. It slows gradient updates by artificially increasing the effective batch size
- D. It destroys incidental cues such as fixed orientation and fixed colour cast that the model would otherwise memorize

> ✅ **D**. The worksheet's key insight states augmentation 'destroys the incidental cues (fixed orientation, fixed crop, fixed colour cast) the model would otherwise memorize, while preserving the actual content.' Regularization trades a little training accuracy for a lot of generalization. Option A is wrong: augmentation does not add parameters; more parameters would typically worsen overfit. Option B describes label smoothing, a separate technique unrelated to image augmentation. Option C is wrong: standard augmentation does not change effective batch size or gradient update speed.

**5.10** A student applies early stopping (patience=5) to a tumour classifier trained on 600 MRI scans and val accuracy improves to 81%. A colleague objects: 'Early stopping improved val accuracy without changing the model or the images. That makes no sense.' Which response correctly explains the mechanism?
- A. Early stopping modifies the loss function to penalize large weights, reducing memorization
- B. Early stopping rescales the learning rate so the model converges to a flatter, more generalizable minimum
- C. Early stopping saves the checkpoint where val accuracy peaked, before additional epochs overfit the training set
- D. Early stopping removes the lowest-confidence training images each epoch, reducing noise in the gradient

> ✅ **C**. Early stopping monitors validation accuracy each epoch and saves the model checkpoint at its peak. When training continues past that point the model memorizes training data and val accuracy falls. Early stopping simply selects the best-generalizing checkpoint; it changes when you stop, not the model, the loss, or the data. Option A describes weight decay (L2 regularization), not early stopping. Option B conflates early stopping with learning-rate scheduling; early stopping does not touch the LR. Option D describes a data-selection strategy that does not exist in standard early stopping.

**5.11** Dropout with p=0.3 applied during CNN training means:
- A. 30 percent of training images are randomly skipped each epoch
- B. The learning rate is reduced by 30 percent after each batch
- C. Each neuron's activation is set to zero with probability 0.3 on each forward pass
- D. Weights whose absolute value falls below 0.3 are zeroed during each parameter update

> ✅ **C**. Dropout randomly zeros individual neuron activations with the specified probability p on each forward pass during training, preventing neurons from co-adapting and forcing the network to learn redundant representations. Option A describes a data-sampling strategy, not dropout. Option B describes learning-rate decay, a different regularization technique. Option D describes weight pruning or a threshold-based zeroing rule, which is not how dropout operates: dropout ignores weight magnitude entirely and zeroes based on probability alone.

**5.12** From the worksheet's P3 table: train acc = 70 at epoch 5, 88 at epoch 15, 98 at epoch 30; val acc = 68 at epoch 5, 80 at epoch 15, 79 at epoch 30. Around which epoch should early stopping have triggered, and why?
- A. Epoch 5, because the train-val gap is smallest there
- B. Epoch 30, because training accuracy is highest there
- C. Epoch 15, because val accuracy peaks there before declining
- D. Never: the model should train until train accuracy reaches 100 percent

> ✅ **C**. Val accuracy peaks at 80 (epoch 15) and then falls to 79 (epoch 30), while train accuracy keeps rising to 98. Early stopping saves the checkpoint at the val-accuracy peak, which is epoch 15. Option A is wrong: a small gap at epoch 5 simply means the model has not learned much yet; val accuracy of 68 is not the best the model achieves. Option B is wrong: choosing the checkpoint with the highest training accuracy guarantees the most overfit model. Option D is wrong: training to 100 percent train accuracy almost always produces severe overfitting on new images.

**5.13** Weight decay adds a penalty proportional to the sum of squared weights to the loss. How does this reduce overfitting in a CNN trained on a small cell-microscopy dataset?
- A. It zeroes out filters that have not been updated in the last 5 epochs, pruning the network
- B. It pushes weights toward zero unless the gradient strongly justifies keeping them large, discouraging memorization of rare patterns
- C. It increases the learning rate for weights that are already small, balancing the parameter distribution
- D. It replaces the cross-entropy loss with mean squared error, which is smoother and easier to optimize

> ✅ **B**. Weight decay (L2 regularization) adds lambda x sum(w^2) to the loss. At each update the gradient of this penalty term shrinks every weight toward zero by a small amount. A weight survives large only if the data gradient consistently pushes it there, i.e., only if many training examples support it. Rare, dataset-specific patterns that allow memorization cannot sustain large weights against the penalty, so they are suppressed. Option A describes magnitude-based pruning, a deployment optimization technique unrelated to weight decay. Option C inverts the effect: weight decay reduces large weights, it does not amplify small ones. Option D is wrong: weight decay modifies the existing loss by adding a regularization term; it does not replace cross-entropy.

**5.14** A learning-rate that is too large causes divergence (NaN loss). A learning-rate that is too small causes stagnation. You are tuning a ResNet on a 3-class skin-lesion dataset. Loss after 5 epochs is 1.07 (ln(3) = 1.10 is the random-guess baseline). What does this tell you about the learning rate, and what should you do?
- A. The learning rate is too high: reduce it by 10x immediately
- B. The learning rate is too low: the model has barely moved from the random-guess baseline after 5 epochs
- C. The model is healthy: 1.07 is below the baseline so learning is confirmed
- D. The model is overfitting: add dropout before checking the learning rate

> ✅ **B**. A loss of 1.07 after 5 epochs is only 0.03 below the random-guess baseline of 1.10 (ln(3)) for a 3-class problem. The model has learned almost nothing, which is the stagnate signature. The most likely cause is a learning rate so small that weight updates are negligible. Raising the learning rate is the right first lever. Option A (diverge diagnosis) is wrong: diverge would show loss spiking to NaN or very large values, not sitting near baseline. Option C is wrong: 1.07 is technically below 1.10, but by a margin so small it is statistically indistinguishable from chance after 5 epochs. Option D (overfit diagnosis) is wrong: overfit requires train loss to be well below baseline; here both are near baseline.

**5.15** A student uses both random horizontal flip augmentation and dropout p=0.3 on the same chest X-ray overfitting problem. A peer says one regularizer is enough. What is the strongest justification for using both together?
- A. Using two regularizers always doubles the improvement in val accuracy
- B. Augmentation blocks memorization through the input data; dropout blocks it through the network activations; they target two different memorization pathways
- C. Dropout is mandatory whenever augmentation is used because augmentation alone always causes underfitting
- D. Two regularizers together replace the need for early stopping, simplifying the training pipeline

> ✅ **B**. The worksheet states augmentation and dropout 'block memorization from two different sides': augmentation diversifies the input distribution so fixed pixel patterns cannot be memorized, while dropout prevents individual neurons from co-adapting to specific training-set artifacts. Because they operate on different parts of the pipeline they are complementary, not redundant. Option A is wrong: regularization effects do not add linearly; the benefit depends on which bottleneck is limiting generalization. Option C is wrong: augmentation does not cause underfitting; it reduces overfitting, and dropout is not mandatory alongside it. Option D is wrong: early stopping monitors the val curve and catches overfit that survives other regularizers; using two regularizers does not make early stopping unnecessary.


## Lecture 6 (15 MCQs)

**6.1** You have 600 labelled images of manufacturing defects. The defect textures look nothing like ImageNet photos. According to the worksheet's transfer-learning table, which strategy is correct?
- A. Freeze the entire backbone and train only a new classifier head
- B. Fine-tune all layers at the same learning rate used for training from scratch
- C. Freeze early layers, fine-tune later layers plus the new head at a low learning rate
- D. Discard the pretrained weights and train from scratch on the 600 images

> ✅ **C**. The worksheet's table maps small dataset + different domain to: freeze early layers, fine-tune later layers and head at a low LR. Early layers encode general edges and textures that transfer even across very different domains; later layers encode task-specific patterns that must be updated for the new domain. Option A (freeze everything) leaves only the head trainable, which is the strategy for a similar-domain small dataset. Option B (full fine-tune at scratch LR) risks overwriting pretrained features with noise on only 600 images. Option D (train from scratch) fails on 600 images, the exact scenario the worksheet hook opens with.

**6.2** A pretrained ResNet backbone is frozen and a new head is trained on 300 cat-vs-dog images already present in ImageNet. Why is freezing the backbone correct here?
- A. The domain is similar and the dataset is tiny, so each unfrozen weight is one more thing to overfit on 300 examples
- B. Frozen weights consume less GPU memory, which matters most when data is small
- C. Freezing prevents the learning rate from decaying too quickly during fine-tuning
- D. ImageNet weights are copyrighted and cannot be modified without a commercial licence

> ✅ **A**. The worksheet's key insight: 'The less data you have, the more you freeze, because you have fewer examples to safely fit.' Each unfrozen weight is a degree of freedom that must be estimated from data. With only 300 images and a domain already covered by ImageNet, the backbone features are ideal as-is. Option B (GPU memory) is a side-effect of freezing, not the primary reason. Option C confuses layer freezing with learning-rate scheduling; they are independent. Option D is fictitious; pretrained weights are freely usable under their respective licenses.

**6.3** Which problem did residual (skip) connections in ResNet directly solve, and what is the residual block's output formula?
- A. Overfitting in large networks; output = F(x) x x
- B. Slow inference on edge hardware; output = F(x) / x
- C. Degradation (deeper plain nets have higher training error than shallower ones); output = F(x) + x
- D. Vanishing activations due to ReLU saturation; output = F(x) + x

> ✅ **C**. The worksheet names the degradation problem: a 56-layer plain CNN has higher training error than a 20-layer one. This is not overfitting (train itself is worse, not just val). The residual block outputs F(x) + x, providing a gradient highway so deep layers receive a usable gradient signal. Option A uses multiplication instead of addition, which would collapse rather than preserve gradients. Option B (inference speed) was not the motivation for skip connections. Option D names the correct formula but wrong problem: the worksheet specifically names degradation, not ReLU saturation, as the problem skip connections solve.

**6.4** Batch normalisation is used during training but model.eval() is never called at inference. What goes wrong and why?
- A. The model runs faster but produces slightly lower accuracy because normalisation adds useful noise during training
- B. Gradients are computed during inference, wasting memory but not affecting predictions
- C. Skip connections are disabled because BN gates the residual path at test time
- D. BN keeps using the current mini-batch statistics instead of stored running averages, so predictions vary with batch composition

> ✅ **D**. The worksheet states: 'forget model.eval() and BN keeps using batch stats at inference, and predictions wobble with batch composition.' During training, BN normalises using the current mini-batch mean and variance and accumulates running averages. At test time it should use those stored running statistics, because there is no reliable batch to normalise over. Without model.eval(), BN stays in training mode and varies with whatever batch is passed, producing inconsistent predictions. Option A is wrong: the omission does not speed inference; the effect is prediction instability, not minor accuracy loss. Option B describes torch.no_grad(), not BN behaviour. Option C is wrong: BN and skip connections are independent; BN does not gate the residual path.

**6.5** A ResNet trained on 50,000 similar-to-ImageNet images reaches a healthy plateau at epoch 40. More epochs at the same LR do not improve val accuracy. Which schedule applies and why?
- A. Warmup: ramp LR from near zero to help the model escape the plateau
- B. Remove scheduling and raise the LR to give the optimizer energy to escape the plateau
- C. Switch from SGD to Adam with a fixed LR of 0.1 to restart optimisation
- D. Step decay or cosine annealing: lower the LR so the model settles into the minimum instead of bouncing around it

> ✅ **D**. The worksheet explains a high constant LR plateaus because it bounces around the minimum without settling; lowering it late lets the model fine-tune its position to squeeze out the last few percent. Step decay cuts LR by 10x at fixed milestones; cosine annealing smoothly anneals toward zero. Both solve the plateau. Option A (warmup) is used at the start of training to avoid early divergence, not to recover a late plateau. Option B (raise LR) would worsen the bouncing. Option C confuses optimizer choice with scheduling; a fixed 0.1 LR is what caused the plateau.

**6.6** You fine-tune a pretrained ResNet on 800 chest X-ray images. In the first 3 epochs, val loss spikes and the run looks like it will diverge. Which schedule and explanation from the worksheet apply?
- A. Step decay at epoch 30: the LR needs to drop later in training, not at the start
- B. Warmup: pretrained weights are fragile in the first steps; ramping LR slowly from near zero avoids blowing them away
- C. Cosine annealing from epoch 1: smoothly decaying from the start prevents all early instability
- D. No schedule is needed; early divergence during fine-tuning always indicates an architecture mismatch

> ✅ **B**. The worksheet's key insight: 'Fine-tuning uses a low LR, often with warmup, to avoid blowing away pretrained weights in the first few unstable steps.' Warmup ramps LR from near zero so early updates are tiny and well-trained features survive. Option A (step decay at epoch 30) acts far too late; the divergence occurs in epoch 1 to 3. Option C (cosine annealing from epoch 1) starts at the full initial LR and decays from there; it does not specifically protect the very first steps from large updates the way warmup does. Option D is wrong: early divergence during fine-tuning is almost always a learning-rate problem, not an architecture problem.

**6.7** A team fine-tunes a ResNet on a small satellite-imagery dataset (very different from ImageNet). They unfreeze all layers and use the same LR as from-scratch training. Two epochs later, val accuracy is worse than the frozen-backbone baseline. Which two mistakes explain this?
- A. Too many layers unfrozen for the dataset size, and too high an LR overwriting the pretrained features
- B. Too many epochs and missing dropout regularization
- C. Missing warmup schedule and failure to replace the classification head
- D. Using step decay instead of cosine annealing for the learning-rate schedule

> ✅ **A**. The worksheet gives two rules for small different-domain data: freeze early layers (to avoid fitting too many weights on few examples) and use a low LR during fine-tuning (so you do not wreck what pretrained layers learned). Unfreezing all layers on a small set gives too many degrees of freedom. Using a from-scratch LR applies large updates that overwrite useful pretrained features in the first few steps. Option B blames epoch count and dropout, which are overfitting fixes unrelated to a collapse in only 2 epochs. Option C partially overlaps (warmup helps) but the collapse is driven by magnitude and freeze-depth errors, not by a missing head swap. Option D debates schedule type, which is secondary to the core LR magnitude and freeze-depth mistakes.

**6.8** A 56-layer plain CNN has higher training error than a 20-layer plain CNN on the same dataset. A colleague says the deeper model is overfitting. Why is this wrong, and what is the correct diagnosis?
- A. The colleague is right; add dropout and weight decay to the 56-layer model
- B. Overfitting means val is worse than train; here train itself is worse, so this is the degradation problem, fixed by skip connections
- C. The colleague is right; check val accuracy before ruling out overfitting
- D. Train failing means underfitting; add more data to both models

> ✅ **B**. Overfitting requires training accuracy to be high while validation accuracy is low. Here, training error of the deeper model is higher than the shallower one, so memorisation is not the issue. The worksheet names this the degradation problem: adding more plain layers hurts training because gradients vanish and extra layers fail to learn even an identity mapping. Skip connections (output = F(x) + x) fix this by providing a gradient highway. Option A applies regularisation, which targets memorisation, not degradation. Option C ignores the diagnostic signal from the training curve itself; if train is worse, val data is irrelevant to the diagnosis. Option D misidentifies degradation as a data-size problem; degradation occurs even with plentiful data and is architectural.

**6.9** During fine-tuning a ResNet on a small medical imaging set, a practitioner freezes the batch-norm running statistics in addition to the backbone weights. Which worksheet insight justifies this?
- A. Frozen BN statistics prevent the LR from being applied to the normalisation parameters
- B. Freezing BN statistics doubles the effective batch size, stabilising training on small datasets
- C. A few batches from a small medical set can shift the running mean and variance, corrupting the ImageNet statistics and hurting accuracy
- D. BN statistics must always be frozen when skip connections are used because the two components conflict

> ✅ **C**. The worksheet's key insight: 'When fine-tuning on a small set, freeze the batch-norm running statistics too, or a few odd batches can shift them and hurt accuracy.' The running mean and variance were estimated over millions of ImageNet images; a handful of medical batches that look very different can corrupt those statistics, making normalisation ineffective for the pretrained and new layers alike. Option A is wrong: freezing running statistics is independent of whether gamma and beta receive gradients. Option B is wrong: frozen BN statistics do not change batch size or gradient variance. Option D invents a conflict between BN and skip connections; ResNet uses both together by design.

**6.10** An engineer trains a Vision Transformer from scratch on a large industrial dataset. In the first 5 epochs the loss spikes then slowly recovers. Which schedule prevents this and why?
- A. Step decay: cutting the LR at epoch 5 stops the spike before it destabilises training
- B. Cosine annealing from epoch 1: smoothly decaying automatically prevents any early spike
- C. No schedule is needed; transformers self-correct through attention weight adjustments
- D. Warmup: ramping LR from near zero in the first few epochs avoids early divergence, especially common with transformers

> ✅ **D**. The worksheet's schedule table lists warmup under 'Reach for it when: large batches, transformers, or fine-tuning; avoids early divergence.' A ViT with random initialisation is sensitive to large early updates because attention layers have not yet formed stable representations. Warmup keeps LR near zero for the first few epochs, letting the weight landscape stabilise before full-sized steps are taken. Option A (step decay at epoch 5) reacts after the spike; it does not prevent it. Option B (cosine annealing from epoch 1) starts at the full initial LR; it does not specifically protect the first unstable steps. Option C is wrong: transformers are not self-correcting against LR spikes and are in fact more sensitive to them than CNNs.

**6.11** The architecture lineage runs LeNet, AlexNet, VGG, Inception, ResNet. What specific training problem did AlexNet address that made deep networks practical on GPUs?
- A. Overfitting on large image datasets: AlexNet introduced dropout and data augmentation as regularizers
- B. Degradation: AlexNet introduced skip connections to keep gradients flowing in networks deeper than 20 layers
- C. Slow inference: AlexNet replaced convolution with depthwise separable filters to cut multiply-adds
- D. Covariate shift: AlexNet introduced batch normalisation to stabilise activation distributions

> ✅ **A**. The worksheet teaches the lineage as failures and fixes, not a museum tour. AlexNet's lesson is regularization: dropout and data augmentation were its key contributions enabling training a large net on ImageNet. Option B describes ResNet's contribution (skip connections for degradation), introduced over two years after AlexNet. Option C describes MobileNet's depthwise separable convolutions, a much later efficiency innovation. Option D describes batch normalisation, introduced by Ioffe and Szegedy in 2015, three years after AlexNet (2012).

**6.12** Batch normalisation normalises each layer's activations to zero mean and unit variance. Which two training benefits does the worksheet credit to it?
- A. Eliminates the need for dropout and removes the degradation problem
- B. Stabilises the input distribution each layer sees (enabling higher LR) and acts as mild regularisation
- C. Replaces skip connections and doubles gradient magnitude in deep nets
- D. Reduces model parameters by merging normalisation weights into the preceding convolution

> ✅ **B**. The worksheet lists two BN benefits: it keeps the distribution feeding each layer stable so layers are not chasing a moving target, allows higher learning rates, and acts as mild regularisation. Option A is wrong: BN does not eliminate dropout (both often coexist) and BN did not solve degradation (skip connections did). Option C is wrong: BN and skip connections are complementary, not substitutes; BN does not double gradient magnitude. Option D describes a deployment optimisation (folding BN into conv at inference), not a training benefit, and BN does not reduce parameters during training.

**6.13** You have 50,000 food-dish images similar to ImageNet categories. Which transfer-learning strategy does the worksheet recommend?
- A. Freeze early layers only; fine-tune later layers and the head at a low LR
- B. Freeze the entire backbone; train only a new classification head
- C. Train from scratch; 50,000 images is sufficient to skip pretraining entirely
- D. Fine-tune all layers at a low learning rate

> ✅ **D**. The worksheet's table maps large dataset + similar domain to: fine-tune all layers at a low LR. With 50,000 images there is enough data to safely update every layer without overfitting, and the low LR preserves pretrained features while adapting them. Option A (freeze early layers) is for small + different-domain data. Option B (freeze everything) is for small + similar-domain data, where data is too scarce to fine-tune at all. Option C (train from scratch) ignores the efficiency of pretrained features; even with 50,000 images, starting from ImageNet weights converges faster to a better minimum.

**6.14** Why is learning the identity mapping F(x) = 0 easy with a skip connection but hard for a plain layer of the same depth?
- A. A plain layer must push all its weights to exactly reproduce x; a residual block only needs F(x) = 0 because the skip adds x automatically
- B. A plain layer receives a stronger gradient than a residual block, so it converges faster to the identity
- C. Skip connections multiply x by a learnable scalar initialised to 1, making identity the default
- D. Plain layers cannot represent the identity because ReLU clips all negative activations to zero

> ✅ **A**. The worksheet reflect question asks: 'What does the layer have to construct from scratch in the plain case?' A plain layer must learn weights that reproduce x exactly, a non-trivial optimisation target. A residual block outputs F(x) + x; if F(x) = 0 the block passes x through unchanged. Pushing residual weights toward zero is far easier than constructing an exact identity mapping from scratch. Option B is wrong: residual blocks have a better gradient signal (the skip path carries gradients directly), not worse. Option C is wrong: the skip connection adds x unconditionally without a learnable scalar. Option D is wrong: the difficulty is the optimisation landscape, not ReLU clipping.

**6.15** An intern argues that cosine annealing is strictly better than step decay and should always be used. What does the worksheet say that challenges this position?
- A. The worksheet agrees; cosine annealing is listed as the only modern schedule worth using
- B. Step decay is described as classic CNN training, simple and effective; cosine annealing squeezes out the last few percent but simplicity has real production value
- C. The worksheet recommends warmup over both because avoiding early divergence is the most important scheduling concern
- D. Step decay is preferred for transformers because their loss surfaces do not benefit from smooth annealing

> ✅ **B**. The worksheet's schedule table lists step decay as 'classic CNN training; simple and effective' and cosine annealing as 'modern default; squeezes out the last few percent.' Neither is strictly superior: step decay has fewer hyperparameters (just milestone epochs), which has production value for reproducibility and debugging. Cosine annealing gives a smoother decay and typically a marginal accuracy gain at the cost of one more hyperparameter. Option A overstates the worksheet's position. Option C confuses warmup with the step-vs-cosine debate; warmup addresses early instability, not late-training plateaus. Option D inverts reality; transformers typically benefit more from cosine annealing, not less.


## Lecture 7 (15 MCQs)

**7.1** A cancer-screening model scores 99% accuracy on a dataset with 990 healthy and 10 cancer scans. A model that predicts 'healthy' for every scan also scores 99%. What does this reveal about accuracy on imbalanced data?
- A. Accuracy is reliable here because 99% is very high regardless of class balance
- B. Accuracy hides the errors that matter: the lazy model catches zero cancers yet scores identically to a useful model
- C. The dataset needs more cancer scans before any metric is trustworthy
- D. Accuracy misleads only when classes are exactly 50/50; extreme imbalance actually makes it more reliable

> ✅ **B**. The worksheet's hook makes this exact point: a model predicting 'healthy' for all 1000 scans scores 99% accuracy yet catches zero cancers. Accuracy counts all correct predictions equally; when one class vastly outnumbers the other, always predicting the majority class earns high accuracy for free. Option A is wrong: a high accuracy number is meaningless without knowing whether the rare class is ever caught. Option C is wrong: more data helps training, but does not fix the metric's structural blindness to rare-class errors. Option D inverts the truth: the more imbalanced the data, the worse accuracy misleads, because the majority-class baseline score is even higher.

**7.2** A defect detector gives TP=45, FP=5, FN=15, TN=935. What are precision and recall?
- A. Precision = 0.90, Recall = 0.75
- B. Precision = 0.75, Recall = 0.90
- C. Precision = 0.75, Recall = 0.75
- D. Precision = 0.90, Recall = 0.90

> ✅ **A**. Precision = TP / (TP + FP) = 45 / (45 + 5) = 45/50 = 0.90. Recall = TP / (TP + FN) = 45 / (45 + 15) = 45/60 = 0.75. Option B swaps the two formulas: it computes TP/(TP+FN) for precision and TP/(TP+FP) for recall, the classic FP-FN reversal distractor. Option C sets both to 0.75, which would require FP = FN; here FP=5 and FN=15, so they differ. Option D sets both to 0.90, which would also require FP = FN.

**7.3** A tumour-screening model and a spam filter each have precision=0.70 and recall=0.50. Which metric should each team prioritise, and why?
- A. Both should optimise precision: false alarms waste doctor and user time equally
- B. Both should optimise F1 because it always balances both errors equally well
- C. Tumour team: precision (false alarms cause unnecessary biopsies); spam team: recall (missing spam is annoying)
- D. Tumour team: recall (a missed tumour is fatal); spam team: precision (a deleted real email is the expensive error)

> ✅ **D**. The worksheet's key insight: 'When a miss is dangerous (cancer, fraud, defect), optimise recall. When a false alarm is expensive (spam filter deleting real mail), optimise precision.' A missed tumour means an untreated cancer, which is fatal: recall is paramount. A spam filter that deletes real email imposes a high cost on the user: precision is paramount. Option A is wrong: the cost of a false alarm differs greatly between the two domains. Option B is wrong: F1 is appropriate when both errors matter equally; here they clearly do not. Option C reverses the prescription: unnecessary biopsies are bad but not as catastrophic as a missed cancer, and missing spam is annoying but less costly than deleting real mail.

**7.4** Ground-truth box area = 4x4 = 16. Predicted box area = 4x4 = 16. Overlap region = 2x4 = 8. What is the IoU, and does this count as a correct detection at the standard 0.5 threshold?
- A. IoU = 0.50; yes, it clears the threshold
- B. IoU = 0.25; no, it is below the threshold
- C. IoU = 0.33; no, it is below the 0.5 threshold
- D. IoU = 0.50; no, the threshold requires strictly greater than 0.5

> ✅ **C**. This is the worksheet's worked example. Intersection = 2 x 4 = 8. Union = 16 + 16 - 8 = 24. IoU = 8/24 = 0.333. The standard IoU threshold is 0.5; 0.333 is below it, so this does not count as a TP. Option A computes IoU = 8/16 = 0.5, using only one box's area as the denominator instead of the union. Option B halves the intersection, computing IoU = 4/16 = 0.25. Option D arrives at the correct ratio of 0.5 using the wrong denominator, then misquotes the threshold rule as 'strictly greater than 0.5'; the IoU here is in any case 0.333, not 0.5.

**7.5** Predicted mask = 100 pixels, ground-truth mask = 120 pixels, overlap = 80 pixels. What is the Dice coefficient?
- A. Dice = 80/220 = 0.36
- B. Dice = 160/220 = 0.73
- C. Dice = 80/140 = 0.57
- D. Dice = 160/140 = 1.14

> ✅ **B**. This is the worksheet's worked Dice example. Dice = 2 x |overlap| / (|A| + |B|) = 2 x 80 / (100 + 120) = 160/220 = 0.727. Option A omits the factor of 2 in the numerator, computing 80/220 = 0.36. Option C is the IoU of these two masks: overlap / (|A| + |B| - overlap) = 80/140 = 0.57; this confuses IoU for Dice. Option D places 2 x overlap in the numerator but keeps the IoU denominator (140), producing a number above 1, which is impossible for both Dice and IoU.

**7.6** A rare-defect classifier for a production line gives 98% accuracy. Defects are 2% of all products. A colleague says the model is excellent. What is the minimum additional information you need and which metric would you compute?
- A. The validation loss curve: a falling loss confirms the model is learning the right patterns
- B. The test set size: accuracy is trustworthy once the test set exceeds 1000 samples
- C. The architecture depth: deeper models generalise better on imbalanced data
- D. The confusion matrix (TP, FP, FN, TN); then compute recall to see how many actual defects are caught

> ✅ **D**. With 2% defects, a model predicting 'no defect' for every sample would score 98% accuracy. The worksheet states: 'accuracy hides the errors that matter.' To know whether any defects are caught, you need the confusion matrix to separate TP from FN, then recall = TP / (TP + FN) to measure the fraction of real defects detected. Option A (loss curve) tells you about convergence during training, not class-level performance at inference. Option B is wrong: sample size does not fix accuracy's structural blindness to rare-class errors. Option C is wrong: architecture depth does not address the metric problem.

**7.7** A chest X-ray pneumonia classifier reports precision=0.95 and recall=0.40. A radiologist asks: 'What is this model actually doing?' Which plain-language description is correct?
- A. The model flags most pneumonia cases and almost never raises a false alarm
- B. When the model raises an alarm it is almost always right, but it misses 60% of real pneumonia cases
- C. The model is wrong 5% of the time on healthy patients and 60% of the time on sick ones
- D. The model has good overall accuracy because 0.95 and 0.40 average to 0.675

> ✅ **B**. Precision=0.95 means 95% of cases the model flags as pneumonia truly have pneumonia: very few false alarms. Recall=0.40 means of all actual pneumonia cases, only 40% are flagged: 60% are missed. Option A describes high recall, which this model does not have (recall=0.40). Option C misinterprets precision as the error rate on healthy patients; 1 - precision is the false-discovery rate, not the healthy-patient error rate. Option D is meaningless: precision and recall cannot be averaged to produce an accuracy-like number.

**7.8** A pedestrian detector scores 0.72 mAP@0.5 but only 0.41 mAP@0.5:0.95. What does this gap reveal about the detector?
- A. The detector localises objects well enough to clear the loose 0.5 IoU threshold but its boxes are not tight enough to score well at stricter IoU thresholds
- B. The model overfits to the training set; the gap indicates high train accuracy and low val accuracy
- C. The model performs worse on rare pedestrian classes because mAP@0.5:0.95 averages over more classes
- D. The gap is normal and means nothing; all detectors score lower at mAP@0.5:0.95 by definition

> ✅ **A**. The worksheet explains: mAP@0.5 decides TP at IoU 0.5, while mAP@0.5:0.95 averages over several IoU thresholds (the stricter COCO standard). A large gap means the detector's boxes pass the loose 0.5 threshold but many fail stricter thresholds (0.6 to 0.95), indicating poor box localisation quality. Option B conflates a detection metric gap with the train-val overfitting signature from Lecture 5. Option C is wrong: mAP@0.5:0.95 averages over IoU thresholds, not over more classes; class averaging is identical in both variants. Option D is wrong: while the number is always lower at stricter thresholds, the size of the gap is diagnostic, not trivially expected.

**7.9** Ground-truth box: 6x4 area = 24. Predicted box: 6x6 area = 36. Overlap region: 3x4 = 12. What is the IoU, and does this detection count as a TP at threshold 0.5?
- A. IoU = 12/36 = 0.33; no, below the threshold
- B. IoU = 12/24 = 0.50; yes, clears the threshold
- C. IoU = 12/48 = 0.25; no, below the threshold
- D. IoU = 24/48 = 0.50; yes, clears the threshold

> ✅ **C**. This is Practice P2 from the worksheet. Intersection = 3 x 4 = 12. Union = 24 + 36 - 12 = 48. IoU = 12/48 = 0.25. At threshold 0.5, this does not count as a correct detection. Option A uses only the predicted box area (36) as the denominator instead of the union. Option B divides intersection by the ground-truth area alone (24), not the union. Option D places the ground-truth area (24) in the numerator instead of the intersection (12).

**7.10** A skin-lesion segmentation model predicts a mask of 150 pixels. Ground-truth mask = 100 pixels, overlap = 60 pixels. Which is higher, Dice or IoU, and why does medical imaging prefer Dice?
- A. IoU is higher; medical imaging prefers it because it penalises over-segmentation more harshly
- B. Dice is higher; it doubles the intersection in the numerator and does not subtract it in the denominator, weighting overlap more heavily and being more forgiving of small masks
- C. They are equal for the same overlap; the choice is a convention with no numerical consequence
- D. Dice is higher; it uses a larger denominator than IoU so the fraction is always closer to 1

> ✅ **B**. Dice = 2 x 60 / (150 + 100) = 120/250 = 0.48. IoU = 60 / (150 + 100 - 60) = 60/190 = 0.316. Dice is higher. The worksheet explains: 'Dice doubles the intersection in its numerator and does not subtract it in the denominator, so it weights the shared region more heavily. Dice is a touch more forgiving of small masks, which is why medical work prefers it.' Option A is wrong: IoU is always lower than or equal to Dice for the same overlap, never higher. Option C is wrong: Dice and IoU agree only at the extremes (0 and 1) and diverge for all intermediate overlaps. Option D mischaracterises the reason: Dice has a smaller denominator (|A| + |B|) than IoU's denominator (|A| + |B| - overlap), which is what makes Dice higher, not a larger denominator.

**7.11** ROC-AUC is described as 'threshold-free.' In what situation is ROC-AUC more informative than F1?
- A. When the dataset is balanced and you want one number combining precision and recall
- B. When classes are heavily imbalanced and you want to penalise the majority-class baseline most harshly
- C. When your model outputs hard class labels rather than confidence scores
- D. When you have not yet committed to an operating threshold and want to evaluate ranking quality across all thresholds

> ✅ **D**. The worksheet states: 'ROC-AUC is the odd one out: it is threshold-free and answers how well the model ranks positives above negatives, useful when you have not fixed an operating threshold yet.' F1 is computed at a single fixed threshold; ROC-AUC summarises performance across all thresholds as a ranking-quality number. Option A describes F1 (harmonic mean of precision and recall), not ROC-AUC. Option B is wrong: on highly imbalanced data, ROC-AUC can be misleadingly optimistic; precision-recall AUC is preferred there. Option C inverts the requirement: ROC-AUC needs confidence scores to sweep thresholds; hard label outputs make it impossible to compute.

**7.12** What does raising the IoU threshold from 0.5 to 0.75 do to mAP, and why?
- A. mAP rises because stricter thresholds reward only high-quality detections, pushing precision higher
- B. mAP falls because detections that previously counted as TP are reclassified as FP, lowering precision and recall at every confidence level
- C. mAP is unaffected because mAP averages over confidence thresholds, not IoU thresholds
- D. mAP falls only for small objects; large objects with high overlap are unaffected by the stricter threshold

> ✅ **B**. The worksheet's reflect question states: 'Raising the IoU threshold makes mAP go down. Why? What counts as a TP gets stricter.' A detection with IoU 0.6 was a TP at 0.5 but becomes a FP at 0.75. More FPs and fewer TPs shifts the precision-recall curve downward, reducing AP for each class and therefore mAP. Option A is wrong: a stricter threshold reclassifies existing predictions; it does not cause the model to produce tighter boxes at evaluation time. Option C is wrong: mAP@0.75 is directly defined by the IoU threshold; changing it changes mAP. Option D is wrong: the effect falls on all predictions with IoU between 0.5 and 0.75, regardless of object size.

**7.13** Which row in the worksheet's metric-selection table is correctly matched?
- A. Segmentation: report Dice or IoU (pixel-mask overlap; Dice favoured in medical imaging)
- B. Object detection: report Dice (pixel-mask overlap)
- C. Imbalanced classification: report accuracy (it is honest when classes are even)
- D. Cost of a false alarm is high: report recall (catching positives matters most)

> ✅ **A**. The worksheet's metric-selection table maps segmentation to Dice (or IoU), with Dice favoured in medical imaging because it is more forgiving of small masks. Option B is wrong: object detection uses mAP at a stated IoU, not Dice; Dice is for pixel masks. Option C is wrong: the table maps imbalanced classification to precision, recall, F1 because accuracy hides rare-class errors; accuracy is recommended only for balanced classification. Option D inverts the entry: high cost of a false alarm maps to precision; recall is recommended when the cost of a miss is high.

**7.14** In the correct order, how is mAP computed from a detector's confidence scores?
- A. Sort boxes by confidence, pick the top-K boxes, label each TP or FP by IoU, compute precision and recall at K, average over K values
- B. Compute IoU for every predicted box, average all IoU values per class, then average across classes
- C. Fix an IoU threshold, label each box TP or FP, sweep confidence threshold to build a PR curve, compute AP as area under it, average AP over classes
- D. Label each box TP or FP at confidence 0.5, build a confusion matrix, compute F1 per class, average F1 scores

> ✅ **C**. The worksheet states the chain: 'confidence threshold to PR curve, area under it to AP, average over classes to mAP.' The full correct sequence: fix an IoU threshold to decide TP vs FP per box; sweep the confidence threshold from high to low, computing precision and recall at each setting to trace a PR curve; compute AP as the area under that curve for one class; average AP over all classes to get mAP. Option A describes precision-at-K evaluation, a retrieval metric, not mAP. Option B averages raw IoU values directly, ignoring confidence ranking and precision-recall trade-offs. Option D uses a single confidence threshold and computes F1 per class, not mAP; mAP integrates across all confidence thresholds.

**7.15** A retail shelf-product detector and a skin-lesion segmentation model are both being evaluated. Which pair of metrics should each team report?
- A. Detector: Dice; segmentation: mAP. Both measure overlap and are interchangeable across tasks
- B. Detector: accuracy; segmentation: F1. Standard classification metrics apply to all CV tasks
- C. Detector: recall; segmentation: precision. Missing a product is worse than a false detection
- D. Detector: mAP at a stated IoU; segmentation: Dice. Detection needs box-overlap plus confidence ranking; segmentation needs pixel-mask overlap

> ✅ **D**. The worksheet's metric-selection table maps object detection to mAP at a stated IoU (because detection outputs boxes with confidence scores evaluated across thresholds) and segmentation to Dice or IoU (because segmentation outputs pixel masks and Dice is preferred in medical imaging). Option A swaps the two: Dice is for masks, mAP is for bounding boxes. Option B applies accuracy and F1 from classification to tasks where they are inappropriate: accuracy cannot handle the spatial bounding-box problem, and F1 alone ignores localisation quality. Option C picks recall and precision without the spatial overlap component that makes mAP and Dice the correct choices for detection and segmentation respectively.


## Lecture 8 (15 MCQs)

**8.1** A classifier and an object detector are both run on the same image containing two people and one car. What does each model output?
- A. Classifier: one label for the whole image; detector: one bounding box, one class, one confidence score per detected object
- B. Classifier: a bounding box per object; detector: a ranked list of class labels
- C. Classifier: confidence scores for every class; detector: a single label for the most prominent object
- D. Both output a bounding box and a class label; the detector additionally outputs a segmentation mask

> ✅ **A**. The worksheet states: 'Classification gives one label for the whole image. Object detection finds every object of interest and, for each, outputs a bounding box (where it is), a class (what it is), and a confidence score (how sure).' On an image with two people and one car a classifier gives a single label (whichever class dominates); the detector outputs three rows: two person entries and one car entry, each with its own box and score. Option B inverts the two: classifiers do not output boxes; detectors do not output ranked class lists. Option C describes a softmax probability vector for classifiers, which is partially correct, but the detector description is wrong. Option D incorrectly attributes segmentation masks to standard object detectors; segmentation is a separate task covered in Lecture 10.

**8.2** A YOLO detector floods a 416x416 image with thousands of candidate boxes before any filtering. Why is this flooding necessary, and what problem does it immediately create?
- A. Flooding is necessary to compute gradients for all image regions; the problem is that backpropagation becomes too slow
- B. Flooding covers every possible object location and scale; the problem is that multiple boxes fire on the same object and must be cleaned up
- C. Flooding is necessary because anchor boxes must tile the image; the problem is that anchors overlap with the ground-truth boxes
- D. Flooding is not necessary for YOLO; only two-stage detectors generate many candidate boxes

> ✅ **B**. The worksheet explains that a detector places anchors at every grid cell and at multiple scales, producing thousands of candidates so that no object location or size is missed. The immediate consequence is that many boxes fire on the same object, which is exactly what non-max suppression (NMS) must clean up. Option A confuses inference flooding with backpropagation; flooding happens at inference time, not during training. Option C is partially true (anchors tile the image) but misidentifies the problem as anchor-groundtruth overlap rather than duplicate detections. Option D is wrong: YOLO is a one-stage detector that also generates thousands of candidates from its grid and anchors.

**8.3** Run NMS at threshold 0.5 on four boxes: A (0.95), B (0.90), C (0.80), D (0.70). IoUs: A-B = 0.80, A-C = 0.10, A-D = 0.15, B-C = 0.12, C-D = 0.75. What are the final detections?
- A. A and B
- B. A, C, and D
- C. A and C
- D. A, B, and C

> ✅ **C**. This is the worksheet's worked NMS example. Sort by confidence: A, B, C, D. Step 1: Keep A (highest). Check IoU of every remaining box against A: B has IoU 0.80 > 0.5, so remove B. C has IoU 0.10, D has IoU 0.15; both stay. Step 2: Highest remaining is C (0.80). Keep C. Check remaining against C: D has IoU 0.75 > 0.5, so remove D. Nothing left. Final detections: A and C. Option A keeps B, which was suppressed in step 1 because IoU(A,B) = 0.80 exceeds the threshold. Option B keeps D, which was suppressed in step 2 because IoU(C,D) = 0.75 exceeds the threshold. Option D keeps both B and D, ignoring both suppression steps.

**8.4** Two real objects genuinely overlap in an image (two people hugging). Standard NMS with threshold 0.5 is applied. What goes wrong, and what is the fix?
- A. NMS keeps both boxes because it only suppresses boxes below the confidence threshold, not overlapping ones
- B. NMS suppresses the lower-confidence box as a duplicate even though it covers a real second object; Soft-NMS fixes this by lowering the neighbour's confidence instead of deleting it
- C. NMS fails because it cannot compute IoU when two ground-truth boxes overlap; the fix is to use Dice instead of IoU
- D. NMS keeps the lower-confidence box and deletes the higher-confidence one; the fix is to reverse the sort order

> ✅ **B**. The worksheet's key insight names this NMS failure mode: 'when two real objects genuinely overlap (two people hugging, touching cells), standard NMS deletes the second as a duplicate. The fix is Soft-NMS, which lowers a neighbour's confidence instead of deleting it.' Soft-NMS decays the confidence of overlapping boxes proportional to their IoU, so a genuine second object may survive with a reduced score rather than being deleted. Option A is wrong: NMS suppresses by IoU overlap, not by confidence threshold; the confidence threshold is a separate post-NMS filter. Option C is wrong: IoU computation is not impaired by ground-truth overlap; Dice is a segmentation metric and does not replace IoU in NMS. Option D inverts NMS behaviour; it always keeps the highest-confidence box first.

**8.5** A team must detect pedestrians on a live drone feed with a small onboard chip. A second team must count overlapping cells in offline microscopy images with maximum accuracy. Which detector family should each team choose?
- A. Drone team: two-stage (Faster R-CNN) for reliability; microscopy team: one-stage (YOLO) for speed
- B. Both teams: two-stage, because accuracy always matters more than speed
- C. Both teams: one-stage (YOLO), because modern one-stage detectors close the accuracy gap
- D. Drone team: one-stage (YOLO) for real-time speed on limited hardware; microscopy team: two-stage (Faster R-CNN) for accuracy on small overlapping objects

> ✅ **D**. The worksheet's key insight: 'The interview answer is never just YOLO; it is real-time on the edge so one-stage, or accuracy-critical small objects offline so two-stage, with the reason.' The drone task is real-time and compute-constrained: one-stage (YOLO) is the correct choice. The microscopy task is offline with small, overlapping objects: two-stage (Faster R-CNN) re-examines promising regions at higher effective resolution, giving better recall on tiny objects. Option A reverses both choices. Option B ignores the drone's real-time hardware constraint; Faster R-CNN is too slow for a small onboard chip. Option C is wrong for the microscopy case: modern one-stage detectors close the overall mAP gap but two-stage detectors still have an advantage on small, crowded objects.

**8.6** Run NMS at threshold 0.5 on boxes P (0.92), Q (0.85), R (0.78), S (0.60). IoUs: P-Q = 0.70, P-R = 0.05, P-S = 0.08, Q-R = 0.10, R-S = 0.65. What are the final detections?
- A. P and Q
- B. P, Q, and R
- C. P, R, and S
- D. P and R

> ✅ **D**. This is Practice P1 from the worksheet. Sort by confidence: P, Q, R, S. Step 1: Keep P. Check IoU of remaining against P: Q has IoU 0.70 > 0.5, removed. R has IoU 0.05, S has IoU 0.08; both stay. Step 2: Highest remaining is R (0.78). Keep R. Check remaining against R: S has IoU 0.65 > 0.5, removed. Nothing left. Final detections: P and R. Option A keeps Q, which was suppressed in step 1 (IoU(P,Q) = 0.70 > 0.5). Option B keeps both Q and R; Q should have been removed. Option C keeps S, which was suppressed in step 2 (IoU(R,S) = 0.65 > 0.5), and skips Q's removal.

**8.7** An NMS threshold is set to 0.9 (very high). A factory defect detector fires 12 overlapping boxes on a single large scratch. What happens, and why is this wrong?
- A. All 12 boxes are suppressed because a threshold of 0.9 means only perfect boxes survive
- B. The top box is kept and all others are suppressed, regardless of threshold value
- C. Most of the 12 boxes survive as separate detections because their pairwise IoU rarely exceeds 0.9, inflating the detection count
- D. Confidence scores are recalibrated to reflect the 0.9 threshold, so only the most confident box is reported

> ✅ **C**. The worksheet's key insight: 'Threshold matters: too high keeps duplicates, too low merges distinct nearby objects.' At a threshold of 0.9, a box is only suppressed if its IoU with the kept box exceeds 0.9. Two overlapping boxes on the same scratch may have IoU 0.7 or 0.8, which is below 0.9, so they both survive and are reported as separate detections. The single scratch is counted 12 times, badly inflating the detection count. Option A is wrong: a high threshold makes suppression harder, not easier; more boxes survive, not fewer. Option B is wrong: the threshold directly controls how many neighbours are suppressed; it is not irrelevant. Option D is wrong: NMS deletes or keeps boxes based on IoU; it does not recalibrate confidence scores (that is Soft-NMS's approach, and it decays scores, not recalibrates them).

**8.8** Faster R-CNN uses a Region Proposal Network (RPN) before classification. YOLO does everything in a single forward pass. What is the concrete speed-accuracy trade-off the worksheet describes, and when does the two-stage advantage on small objects actually matter?
- A. Two-stage is always more accurate; use it unless cost is a constraint
- B. One-stage trades a little accuracy for a lot of speed; two-stage's extra step re-examines promising regions at higher effective resolution, giving better recall on small objects in offline or accuracy-critical tasks
- C. Two-stage is faster because the RPN prunes the search space before the classifier runs
- D. One-stage is more accurate on small objects because the single forward pass avoids the resolution loss introduced by the RPN

> ✅ **B**. The worksheet's key insight: 'One-stage trades a little accuracy for a lot of speed by doing everything in a single pass; two-stage spends a region-proposal step to do better on hard objects. Why it wins on small objects: the proposal step zooms in and re-examines promising regions at higher effective resolution.' For real-time or edge-device tasks, one-stage is correct. For offline tasks requiring high small-object recall (e.g. microscopy cell counting), two-stage is correct. Option A is wrong: two-stage is not always more accurate; modern one-stage detectors have closed the gap substantially on standard benchmarks. Option C inverts the speed relationship: the RPN adds a second forward pass, making two-stage slower, not faster. Option D is wrong: the RPN does not introduce resolution loss; it is precisely the re-examination at higher resolution that gives two-stage its small-object advantage.

**8.9** A manager says 'just use the most accurate detector.' You are deploying to a mobile phone camera that must run at 30 frames per second. What is the complete answer the worksheet trains you to give?
- A. Agree: accuracy is paramount; optimise the two-stage model until it meets the frame-rate target
- B. The choice depends only on the dataset size; use two-stage for large datasets and one-stage for small ones
- C. Use the two-stage detector but quantise it to INT8 to meet the frame-rate requirement without sacrificing architecture choice
- D. Use a one-stage detector such as YOLO: real-time on edge hardware requires one-stage speed, and the accuracy trade-off is acceptable for most mobile use cases

> ✅ **D**. The worksheet explicitly trains students to give a justified answer rather than just naming a model. The correct answer structure is: 'real-time on the edge so one-stage, or accuracy-critical small objects offline so two-stage, with the reason.' A 30-fps mobile phone constraint is a real-time edge-device requirement: one-stage (YOLO) is the correct family, and the justification is speed on limited compute, with the accuracy trade-off acknowledged as acceptable. Option A ignores the hard latency constraint; Faster R-CNN cannot meet 30 fps on a mobile chip without radical changes. Option C is wrong: detector family choice is driven by speed-accuracy requirements and object characteristics, not dataset size. Option D conflates deployment optimisation (quantisation) with architecture selection; quantising a two-stage detector may still not meet the latency target, and the worksheet addresses architecture choice, not quantisation.

**8.10** An anchor box at a given grid cell has aspect ratio 1:3 (tall and thin). The ground-truth box for a pedestrian is also tall and thin with IoU 0.72 with this anchor. What role does this anchor play during training, and what would happen if no tall-thin anchor existed?
- A. The anchor is assigned as a positive training example; without a tall-thin anchor the network would have no responsible predictor for that pedestrian and recall would drop
- B. The anchor is discarded because IoU 0.72 exceeds the negative threshold; without it precision would improve
- C. The anchor is used only during NMS and not during training; its aspect ratio has no effect on what the network learns
- D. The anchor is assigned as a positive example; without a tall-thin anchor NMS would simply keep the next-best anchor automatically

> ✅ **A**. The worksheet describes anchors as the mechanism by which a detector commits each grid cell to specific shapes and scales. An anchor is assigned as a positive training example when its IoU with a ground-truth box exceeds the positive threshold (typically 0.5). With IoU 0.72, this anchor is a positive: the network is trained to predict the residual offset from this anchor to the ground-truth box. If no tall-thin anchor existed at this cell, no anchor would have high enough IoU with the pedestrian to be assigned positive, and the pedestrian would be missed (false negative), reducing recall. Option B misapplies the negative threshold; IoU 0.72 is well above the positive threshold, not a negative example. Option C is wrong: anchors are a training mechanism, not a post-processing tool; NMS operates on final predicted boxes, not on anchors. Option D is wrong: NMS has no role in assigning training responsibility; it cannot automatically compensate for a missing anchor shape.

**8.11** NMS sorts boxes by confidence and suppresses neighbours with IoU above a threshold. Which distractor most tempts students who half-remember the algorithm?
- A. NMS sorts by IoU and suppresses neighbours with confidence above a threshold
- B. NMS sorts by confidence, highest first, and suppresses neighbours whose IoU with the kept box exceeds a threshold
- C. NMS sorts by box area and removes smaller overlapping boxes
- D. NMS sorts by class score only, ignoring objectness, and suppresses neighbours whose IoU exceeds 0.3

> ✅ **B**. The worksheet's NMS algorithm: step 1 sorts all boxes by confidence (objectness x class score) highest first; step 3 removes every remaining box whose IoU with the kept box exceeds the threshold. Option A swaps the two quantities: it sorts by IoU and thresholds on confidence, inverting both roles. Option C uses box area as the sort key, which ignores prediction quality entirely; a large low-confidence box would incorrectly dominate. Option D uses only class score (ignoring objectness) and a fixed threshold of 0.3; the worksheet specifies confidence = objectness x class score and a threshold conventionally set at 0.5, not 0.3.

**8.12** The worksheet says detection does 'two jobs at once: localization and classification.' Which training loss design follows directly from this?
- A. A single cross-entropy loss applied to all output pixels simultaneously
- B. A single IoU loss computed between the predicted and ground-truth boxes, with class scores derived from the box coordinates
- C. Two separate loss terms: one for box coordinates (regression) and one for class probabilities (classification), summed during training
- D. A recall loss that maximises the number of detected objects regardless of box position

> ✅ **C**. Because detection simultaneously predicts where an object is (localization) and what it is (classification), modern detectors use at least two loss components: a regression loss (e.g. smooth-L1 or IoU loss) for box coordinates and a classification loss (cross-entropy) for class probabilities. YOLO additionally has an objectness term. Option A describes pixel-level cross-entropy, which is the segmentation loss, not the detection loss. Option C is wrong: class scores are predicted by a separate head, not derived from box coordinates. Option D describes a recall-only objective, which would ignore localisation quality entirely and produce many poorly localised boxes.

**8.13** The worksheet connects anchor boxes to the cost-matrix thread running across the course. Which statement best captures that connection?
- A. Anchor boxes replace the cost matrix entirely; DETR removes anchors and therefore does not use any matching
- B. Both anchor assignment and SIFT feature matching solve the same core problem: finding the nearest neighbour in some space, whether pixel-space or box-space
- C. The cost-matrix thread refers only to ByteTrack tracking; anchor boxes predate that framework and are unrelated
- D. Anchor boxes are assigned using the Hungarian algorithm, which is the same cost-matrix method used in DETR

> ✅ **B**. The course brief identifies a recurring cost-matrix thread: shredder opener to SIFT matching to ByteTrack association to DETR Hungarian matching. All of these are instances of the same nearest-neighbour-in-some-space idea: SIFT matches descriptors in feature space, anchor assignment matches candidate boxes to ground-truth boxes by IoU, ByteTrack matches tracks to detections by a cost matrix, and DETR uses Hungarian matching to assign predictions to ground truths. Option A is wrong: DETR replaces anchors with learnable queries but still uses Hungarian matching, which is itself a cost-matrix method. Option C wrongly limits the thread to ByteTrack; it runs from Lecture 1 through Lecture 9 and beyond. Option D is partially true for DETR but wrong for anchor-based detectors: traditional anchor assignment uses IoU thresholds, not the Hungarian algorithm.

**8.14** Feature Pyramid Networks (FPN) are used in modern detectors like Faster R-CNN. What problem do they solve that a single-scale feature map cannot?
- A. FPN solves the vanishing-gradient problem by adding skip connections between the backbone and the detection head
- B. FPN produces feature maps at multiple scales by combining deep semantic features with shallow high-resolution features, allowing the detector to handle objects of very different sizes
- C. FPN replaces anchor boxes entirely by predicting box offsets directly from the pyramid structure
- D. FPN solves the NMS duplicate problem by assigning each object to exactly one pyramid level, preventing multiple boxes from firing

> ✅ **B**. A single feature map from the backbone has one effective receptive field size: it detects objects that fit within that scale well but misses objects much smaller or larger. FPN merges deep, semantically rich but low-resolution features with shallow, high-resolution but less semantic features via top-down connections and lateral connections, producing a pyramid of feature maps. Each pyramid level is responsible for objects of a corresponding scale, greatly improving recall across sizes. Option A confuses FPN's lateral connections with ResNet's skip connections; they share a structural idea but serve different purposes (multi-scale detection vs gradient flow). Option C is wrong: FPN is a feature extraction enhancement used alongside anchor boxes, not a replacement for them. Option D is wrong: FPN does reduce duplicate box proposals per scale, but its purpose is multi-scale detection, not replacing NMS.

**8.15** mAP is the standard detection metric (covered in Lecture 7). IoU is used both inside mAP computation and inside NMS (covered in this lecture). Which statement correctly describes how the two IoU uses differ?
- A. In mAP, IoU decides whether a predicted box is a TP or FP against ground truth; in NMS, IoU decides whether two predicted boxes are duplicates of each other
- B. In mAP, IoU compares two predicted boxes; in NMS, IoU compares a predicted box to the ground truth
- C. IoU means the same thing in both contexts; mAP and NMS are simply two ways to report the same overlap calculation
- D. In NMS, IoU is replaced by Dice for segmentation detectors; in mAP, IoU is always used regardless of task

> ✅ **A**. The worksheet makes this distinction explicit. In mAP (Lecture 7): IoU is computed between a predicted box and a ground-truth box to decide if the prediction counts as a TP (IoU above threshold) or FP (below threshold). In NMS (this lecture): IoU is computed between two predicted boxes to decide if they are duplicates of the same object; the ground truth is not involved in NMS. Option B swaps the two: mAP uses predicted-vs-groundtruth IoU; NMS uses predicted-vs-predicted IoU. Option C is wrong: the inputs to the IoU calculation differ fundamentally between the two uses. Option D is wrong: Dice is a segmentation mask metric and is not substituted for IoU inside NMS.


## Lecture 9 (15 MCQs)

**9.1** A per-frame detector finds three cars in frame 1 and three cars in frame 2. What question can the detector NOT answer, and what does a tracker add to solve it?
- A. The detector cannot classify the car types; a tracker adds a classification head for each track
- B. The detector cannot run at real-time speed; a tracker reduces the number of detections per frame by reusing previous results
- C. The detector cannot handle occlusion in a single frame; a tracker fills in the missing pixels using inpainting
- D. The detector cannot tell which car in frame 2 is the same physical car as each car in frame 1; a tracker assigns a persistent ID to each object across frames

> ✅ **D**. The worksheet's key insight: 'A detector answers what is in this frame; a tracker answers which object is which, across frames.' A detector has no memory between frames; it sees each frame independently. Multi-object tracking (MOT) adds the missing piece: a persistent ID for each object kept consistent from frame to frame. Option A is wrong: classification is the detector's job; tracking does not add a classification head. Option C is wrong: trackers do not primarily reduce detection count; they add the association step on top of detection. Option D is wrong: single-frame occlusion handling and inpainting are unrelated to tracking's purpose.

**9.2** In the association cost matrix, rows represent existing tracks and columns represent new detections. The cost of each cell is 1 minus IoU. Two tracks (T1, T2) and two detections (D1, D2) give: IoU(T1,D1)=0.9, IoU(T1,D2)=0.1, IoU(T2,D1)=0.2, IoU(T2,D2)=0.8. Which assignment is cheapest, and what is its total cost?
- A. T1->D1 and T2->D2; total cost 0.3
- B. T1->D2 and T2->D1; total cost 1.7
- C. T1->D1 and T2->D1; total cost 0.1
- D. T1->D2 and T2->D2; total cost 1.1

> ✅ **A**. This is the worksheet's worked example. Cost = 1 - IoU. T1-D1 cost = 1 - 0.9 = 0.1. T1-D2 cost = 1 - 0.1 = 0.9. T2-D1 cost = 1 - 0.2 = 0.8. T2-D2 cost = 1 - 0.8 = 0.2. Assignment T1->D1 and T2->D2: 0.1 + 0.2 = 0.3. Assignment T1->D2 and T2->D1: 0.9 + 0.8 = 1.7. Cheapest is T1->D1 and T2->D2 at total cost 0.3. Option A is the more expensive assignment. Option B assigns both tracks to D1, which is not a valid one-to-one assignment. Option D assigns both tracks to D2, also invalid.

**9.3** In the predict-then-match loop, what does the Kalman filter contribute at each frame, and why is predicting the next position better than matching against last frame's box?
- A. The Kalman filter re-runs the detector on a cropped region; this is better because the detector gets a higher-resolution input
- B. The Kalman filter smooths the bounding box coordinates over time; this is better because the output boxes are less jittery for the user
- C. The Kalman filter predicts where each track will be in the next frame using its motion model; matching against the prediction rather than the stale last-frame box keeps fast-moving objects matched correctly
- D. The Kalman filter assigns new IDs when a detection is missed; this prevents ID switches when objects are briefly occluded

> ✅ **C**. The worksheet key insight: The motion model predicts where each track goes next, so matching compares detections against the predicted position rather than the outdated one. This is why a tracker holds IDs on fast-moving objects. A fast-moving object may have moved far enough between frames that its new box has little or no overlap with last frame's box, making the IoU-based cost matrix fail. Predicting the position forward closes this gap. Option A is wrong: the Kalman filter is a state estimator, not a detection crop-and-re-run system. Option C describes a useful side-effect but misses the primary purpose: enabling correct association for fast objects. Option D is wrong: the Kalman filter predicts positions; it does not assign IDs when detections are missing.

**9.4** ByteTrack's key contribution is a second association pass. What does it keep that standard trackers discard, and what problem does this solve?
- A. ByteTrack keeps high-confidence detections from previous frames; this solves the problem of fast objects moving out of frame
- B. ByteTrack keeps duplicate detections from NMS and uses them to resolve ID ambiguity when objects cross paths
- C. ByteTrack keeps all detections regardless of confidence by removing the IoU threshold from the cost matrix
- D. ByteTrack keeps low-confidence detections and uses them in a second pass to match leftover tracks; this rescues partially occluded objects and prevents ID switches

> ✅ **D**. The worksheet's key insight: 'ByteTrack keeps the low-confidence detections and uses them in a second association pass: first match high-confidence boxes to tracks, then try to match the leftover tracks to the low-confidence boxes before giving up. That second pass is what rescues partly-hidden objects and holds their IDs.' A half-occluded object produces a low-confidence box. Standard trackers discard it, killing the track; the object reappears with a new ID (ID switch). ByteTrack keeps it for a second association attempt. Option A describes using past detections, which is the motion model's role, not ByteTrack's innovation. Option C confuses NMS duplicate boxes with low-confidence boxes; they are different concepts. Option D is wrong: ByteTrack still uses confidence thresholds; it does not remove the IoU threshold.

**9.5** MOTA is the headline tracking metric. What three components does it combine, and what does a high ID-switch count tell you about a tracker even if MOTA is high?
- A. MOTA combines misses, false positives, and ID switches; a high ID-switch count means boxes are correct but object identities keep changing, the core failure tracking exists to prevent
- B. MOTA combines precision, recall, and F1; a high ID-switch count means the detector is too slow
- C. MOTA combines IoU, mAP, and Dice; a high ID-switch count means the cost matrix threshold is too low
- D. MOTA combines resolution, frame rate, and detection confidence; a high ID-switch count means the model runs too slowly to maintain consistency

> ✅ **A**. The worksheet: 'MOTA combines misses, false positives, and ID switches into one number. ID switches count how often an object's ID changes when it should have stayed the same, the headline failure tracking exists to avoid.' A tracker with high MOTA but high ID switches detects objects correctly (few misses and false positives) but fails at the core tracking task: maintaining consistent identities. The boxes are right but the labels keep jumping, which is exactly what makes tracking fail for downstream use cases like re-identification. Options A, C, and D list metrics or factors that are not MOTA's three components.

**9.6** Practice P1a: IoU(T1,D1)=0.7, IoU(T1,D2)=0.3, IoU(T2,D1)=0.2, IoU(T2,D2)=0.6. Fill the cost matrix (cost = 1 minus IoU) and choose the cheapest assignment. What is the optimal assignment and its total cost?
- A. T1->D1 and T2->D2; total cost 0.7
- B. T1->D2 and T2->D1; total cost 1.5
- C. T1->D1 and T2->D1; total cost 0.5
- D. T1->D2 and T2->D2; total cost 1.1

> ✅ **A**. This is Practice P1a from the worksheet. Cost = 1 - IoU. T1-D1 = 1 - 0.7 = 0.3. T1-D2 = 1 - 0.3 = 0.7. T2-D1 = 1 - 0.2 = 0.8. T2-D2 = 1 - 0.6 = 0.4. Assignment T1->D1 and T2->D2: 0.3 + 0.4 = 0.7. Assignment T1->D2 and T2->D1: 0.7 + 0.8 = 1.5. Cheapest is T1->D1 and T2->D2 at cost 0.7. Option A is the more expensive alternative assignment. Option B assigns both tracks to D1, an invalid one-to-one matching. Option D assigns both tracks to D2, also invalid.

**9.7** Practice P1b: Cost matrix has T1-D1=0.10, T1-D2=0.40, T2-D1=0.20, T2-D2=0.95. Greedy: take the cheapest cell first (T1->D1 at 0.10), then assign the rest (T2->D2 at 0.95). What is the optimal total assignment, and what does the disagreement show?
- A. Optimal is T1->D1 and T2->D2 at 1.05; greedy and optimal agree, showing greedy is always sufficient
- B. Optimal is T1->D2 and T2->D1 at 0.60; greedy gives 1.05, showing greedy fails and a solver like the Hungarian algorithm is needed
- C. Optimal is T1->D1 and T2->D1 at 0.30; greedy ties with optimal here
- D. Optimal is T1->D2 and T2->D2 at 1.35; greedy gives 1.05, which is cheaper, so greedy wins

> ✅ **B**. This is Practice P1b from the worksheet. Greedy: take T1->D1 at 0.10 first, then T2->D2 at 0.95. Total = 1.05. Optimal: T1->D2 at 0.40 plus T2->D1 at 0.20 = 0.60. Greedy gives 1.05 but optimal is 0.60: they disagree. This demonstrates that greedily taking the cheapest cell first can lock you into a suboptimal global assignment. The Hungarian algorithm (or linear_sum_assignment) finds the global optimum. Option A says they agree, which is wrong: 1.05 does not equal 0.60. Option C assigns both tracks to D1, an invalid one-to-one assignment. Option D proposes T1->D2 and T2->D2, also invalid (D2 used twice).

**9.8** Pedestrians keep getting new IDs every time they pass behind a lamppost. Name the most likely cause and one fix.
- A. Cause: the cost matrix threshold is too high, accepting poor matches; fix: lower the IoU threshold
- B. Cause: the Kalman filter's velocity estimate is wrong; fix: retrain the motion model on lamppost footage
- C. Cause: the detector misclassifies pedestrians behind lampposts as background; fix: fine-tune the detector on occluded examples
- D. Cause: the tracker discards the low-confidence detection produced by the partially occluded pedestrian, killing the track; fix: use ByteTrack's second association pass to keep low-confidence detections

> ✅ **D**. This is Practice P2a from the worksheet. A lamppost partially occludes the pedestrian, producing a low-confidence detection or no detection. Standard trackers discard low-confidence boxes; the track dies. When the pedestrian reappears it gets a new ID: an ID switch. The worksheet's decision table: 'IDs drop when objects are briefly occluded -> Keep low-confidence detections (ByteTrack second pass).' Option A blames threshold tuning, which is a different problem (bad matches, not lost tracks). Option B blames the Kalman model; while a better motion model helps, the root cause here is discarding the faint detection. Option D blames the detector's classification, but the issue is the tracker's confidence threshold, not the detector head.

**9.9** Two people cross paths and their IDs swap after the crossing. The worksheet's decision table maps this to a specific fix. What is that fix and why does it help?
- A. Use ByteTrack's second pass; low-confidence detections at the crossing resolve which ID belongs to which person
- B. Add appearance features to the cost (DeepSORT approach); even when boxes overlap, a person's appearance (face, clothing) distinguishes them and prevents the swap
- C. Increase the IoU threshold in the cost matrix; stricter overlap requirements prevent both IDs from matching the crossing region
- D. Increase the Kalman filter's uncertainty; a larger predicted box at the crossing covers both people and avoids the swap

> ✅ **B**. This is Practice P2b from the worksheet. When two people's boxes overlap during a crossing, IoU alone cannot distinguish which detection continues which track; both are equidistant in box-overlap space. The worksheet's decision table: 'IDs swap when two objects cross -> Add appearance features to the cost (DeepSORT).' DeepSORT extends the cost matrix with a re-identification embedding that captures each person's appearance. Even if their boxes overlap, their appearance vectors remain distinct, resolving the ambiguity. Option A is wrong: ByteTrack's second pass addresses occluded low-confidence detections, not ID swaps at crossings. Option C is wrong: a stricter IoU threshold would reject both associations, not resolve which ID belongs to whom. Option D is wrong: a larger predicted box makes the association problem worse by increasing overlap, not better.

**9.10** A fast cyclist loses its track ID even though it is never occluded. What is the cause and fix?
- A. Cause: the cyclist moves so fast that its new-frame box has little overlap with the last-frame prediction, making the IoU cost too high; fix: add or trust the motion model (Kalman filter) to predict the next position
- B. Cause: the detector confidence is low for cyclists; fix: fine-tune the detector on cycling footage
- C. Cause: ByteTrack's second pass ignores high-confidence detections; fix: disable the second pass for fast objects
- D. Cause: the Hungarian algorithm cannot handle large velocity differences; fix: replace it with a greedy matcher

> ✅ **A**. This is Practice P2c from the worksheet. The worksheet's decision table: 'Fast objects lose IDs -> Add/trust the motion model (predict before matching).' A fast cyclist moves far enough between frames that last frame's box has near-zero IoU with the new detection. The cost matrix then assigns the detection to no track, killing the existing ID. The Kalman filter predicts where the cyclist will be next frame; matching against the prediction rather than the stale box restores the overlap. Option B addresses detection quality, but the cyclist is never missed (it is detected); the problem is association. Option C is wrong: ByteTrack's second pass handles low-confidence boxes; this cyclist produces a normal detection. Option D is wrong: the Hungarian algorithm is not the bottleneck; it correctly minimises cost over whatever matrix it receives.

**9.11** The cost in the association matrix is set to 1 minus IoU rather than IoU directly. Why?
- A. IoU values are between 0 and 1, so 1 minus IoU converts them to percentages for easier interpretation
- B. The Hungarian algorithm minimises total cost; a good match has high IoU and therefore low cost (1 minus IoU), so the solver naturally picks the best-overlapping pairs
- C. IoU is undefined when two boxes do not overlap; 1 minus IoU ensures all costs are strictly positive
- D. 1 minus IoU is faster to compute than IoU because it avoids the union calculation

> ✅ **B**. The worksheet's reflect question: 'Why use cost = 1 minus IoU rather than IoU directly? Hint: the solver minimises; what should a good match cost?' The Hungarian algorithm finds the assignment that minimises total cost. A high IoU means good overlap, which should be preferred. By setting cost = 1 minus IoU, a high-overlap pair gets a low cost, which the minimiser naturally selects. If IoU were used directly, the solver would pick low-overlap pairs (minimising IoU is the opposite of what we want). Option A is wrong: both IoU and 1 minus IoU are already between 0 and 1; the conversion is not about percentages. Option C is wrong: when boxes do not overlap, IoU = 0 and 1 minus IoU = 1; both are well-defined, not undefined. Option D is wrong: computing 1 minus IoU requires computing IoU first; it is not cheaper.

**9.12** The worksheet says the tracking cost-matrix idea is its third appearance in the course, with a fourth coming. Which four contexts share the same nearest-neighbour-in-some-space structure?
- A. Gaussian blur, bilateral filter, median filter, and Canny edge detection
- B. Thresholding, histogram equalization, CLAHE, and morphological opening
- C. Transfer learning, batch normalisation, skip connections, and LR scheduling
- D. The shredder strip-matching opener, SIFT feature matching (WS4), tracking detection-to-track association (WS9), and DETR Hungarian matching loss (WS10)

> ✅ **D**. The worksheet's carry-this-forward box names the four cost-matrix appearances explicitly: 'edge-matching in the shredder opener, SIFT feature matching (WS4), track-to-detection association (now, WS9), and DETR Hungarian matching loss (WS10).' All four set up a cost matrix (rows, columns, costs), then find the globally cheapest one-to-one assignment. Options A, B, and D list other course topics that involve local computation, intensity processing, or training techniques but do not share the cost-matrix matching structure.

**9.13** A detection enters a frame with very high cost to every existing track (no good IoU match). What does the tracker do with it, according to the worksheet's decision table?
- A. The detection is discarded as a false positive because it does not match any track
- B. The detection is passed to ByteTrack's second association pass for another chance
- C. The detection starts a new track with a new persistent ID
- D. The detection is merged with the nearest existing track even if the cost is high

> ✅ **C**. The worksheet's decision table: 'A detection matches no track -> Start a new track (new ID).' High cost to every existing track means no existing object is at that location; the most natural interpretation is that a new object has entered the scene. The tracker responds by initialising a fresh track with a new ID. Option A is wrong: unmatched detections are not discarded; they are the origin of new tracks. Option B is wrong: ByteTrack's second pass handles low-confidence detections that are leftover; an unmatched detection that is high-confidence goes directly to a new track. Option D is wrong: forcing a match with high cost would corrupt an existing track's ID.

**9.14** The predict-then-match loop has three steps per frame. Which is the correct order?
- A. Match detections to tracks, predict next positions, update tracks with matched detections
- B. Update tracks with matched detections, match detections to tracks, predict next positions
- C. Predict next positions, match detections to predictions via cost matrix, update tracks with matched detections
- D. Predict next positions, update tracks with matched detections, match detections to predictions

> ✅ **C**. The worksheet's takeaway: 'Each frame the tracker predicts every track forward (Kalman filter), matches detections to those predictions, then updates; predict, match, update.' The correct order is: (1) Predict where each track should appear using the motion model. (2) Match this frame's detections to those predictions via the cost matrix. (3) Update each track with its matched detection so the Kalman filter corrects its state. Option A matches before predicting, which means the cost matrix uses stale last-frame positions. Option B updates first before matching, which is impossible since the match has not been determined. Option D updates before matching, the same impossible ordering as B.

**9.15** A tracker reports low MOTA but very few ID switches. What does this tell you about where the tracker is failing?
- A. The tracker is failing at identity continuity; it keeps IDs stable but assigns them to the wrong objects
- B. The tracker is failing at detection quality; it has many misses or false positives, dragging MOTA down even though it correctly maintains the IDs it does track
- C. The tracker is failing because the motion model is inaccurate; Kalman filter updates are pulling tracks to wrong positions
- D. The tracker is failing because MOTA and ID switches measure the same thing; they cannot disagree

> ✅ **B**. MOTA = 1 - (misses + false positives + ID switches) / ground truth count. Low MOTA with very few ID switches means the ID-switch term is small, so the drag must come from misses or false positives: the tracker either misses many real objects or generates many spurious detections, but the objects it does track retain stable IDs. This is the opposite of ByteTrack's target failure mode; here the detection-level quality is poor, not the association-level quality. Option A describes high ID switches, which contradicts the premise. Option C is possible but not the specific diagnosis the metric pattern reveals; a bad motion model would typically produce both missed matches and ID switches, not just missed matches. Option D is wrong: MOTA and ID switches are distinct quantities; MOTA includes misses and false positives that are independent of ID switches.


## Lecture 10 (15 MCQs)

**10.1** A segmentation network receives a 256 x 256 chest X-ray and must label every pixel as lung, heart, or background. What is the correct output shape?
- A. 256 x 256 x 3, one score per class at every pixel
- B. 256 x 256 x 1, one probability map for the dominant class
- C. 3 numbers, one score per class
- D. 256 x 256, a single integer class label per pixel with no channel dimension

> ✅ **A**. A segmenter must emit a class score at every spatial position, so the output is H x W x C where C equals the number of classes. For three classes the correct shape is 256 x 256 x 3. Option A mistakes the output for a single-channel probability map, which would only work for binary foreground-versus-background tasks. Option B is the output shape of a classifier, not a segmenter; it collapses spatial information entirely via global pooling. Option D describes a hard-label argmax output, which may be the final decoded mask but is not the raw network output; the network still needs the full C-channel logit map to compute softmax and a loss.

**10.2** In semantic segmentation of a microscopy image containing three touching tumour cells, how many distinct mask regions does a semantic segmenter produce for those three cells?
- A. Three, one region per cell, because each cell is a separate object
- B. One, because all three cells share the same class label and their pixels merge
- C. Zero, because semantic segmentation does not handle overlapping objects
- D. Three or one depending on whether the cells touch the image border

> ✅ **B**. Semantic segmentation assigns a class label to every pixel; it does not separate individual instances. Pixels belonging to all three touching cells receive the label 'tumour cell' and therefore merge into one contiguous foreground region. This is the core limitation semantic segmentation has compared with instance segmentation. Option A describes instance segmentation behaviour, not semantic. Option C is false; semantic segmentation handles overlapping classes correctly, it simply cannot distinguish separate objects within one class. Option D is a fabricated rule; border proximity has no bearing on whether objects are merged by label.

**10.3** In the U-Net architecture, what is the primary function of the skip connections that link each encoder stage to its corresponding decoder stage?
- A. They add the encoder feature map to the decoder feature map element-wise to prevent vanishing gradients, exactly as ResNet residual connections do
- B. They pass the class-probability vector from the bottleneck back to early layers so the encoder can refine its features
- C. They concatenate high-resolution encoder feature maps to the decoder, restoring spatial detail that downsampling discarded
- D. They replace transposed convolutions, allowing the decoder to upsample without any learned parameters

> ✅ **C**. U-Net skip connections concatenate the encoder's high-resolution feature maps to the corresponding decoder stage. The encoder's job is to capture 'what' (semantics), and downsampling discards fine spatial detail in doing so. The skip connections bring that discarded detail back so the decoder can answer 'where' precisely. Without them, boundaries in the predicted mask become blurry. Option A confuses U-Net skips with ResNet residual connections. ResNet adds tensors element-wise to prevent vanishing gradients during training; U-Net concatenates tensors to recover spatial resolution, a different operation with a different purpose. Option C describes a non-existent feedback path; the bottleneck does not pass class vectors back to the encoder. Option D is false; transposed convolutions remain the upsample mechanism; skips supply extra feature channels, not a replacement for learnable upsampling.

**10.4** Mask R-CNN extends Faster R-CNN by adding one extra component. What is that component, and what does it predict?
- A. A second RPN head that proposes finer bounding boxes for small objects
- B. A panoptic head that assigns a stuff label to every background pixel outside all proposed regions
- C. A depth-estimation head that predicts a distance value per pixel so the masks can be projected into 3-D
- D. A mask head that predicts a small binary mask inside each proposed region, run in parallel with the existing class and box heads

> ✅ **D**. Mask R-CNN keeps the full Faster R-CNN pipeline (RPN, classification head, box regression head) and bolts on a mask head that runs in parallel with the existing heads. For each proposed region the mask head predicts a small binary mask, one per class, giving instance segmentation almost for free because each detected object already has its own region. Option A describes a modification to the region proposal stage, which Mask R-CNN does not change; the RPN is inherited unchanged from Faster R-CNN. Option C conflates Mask R-CNN with panoptic segmentation models; panoptic is a separate task requiring a stuff branch that Mask R-CNN does not have natively. Option D introduces depth estimation, which is unrelated to Mask R-CNN's design.

**10.5** A tumour segmentation model on whole-slide pathology images achieves 99.2% pixel accuracy. The tumour region covers roughly 1% of each image. Why is this accuracy figure almost meaningless as a performance report?
- A. A model that predicts all pixels as background achieves approximately the same accuracy while finding no tumour at all
- B. Pixel accuracy is computed per batch, so it fluctuates and cannot be compared across runs
- C. Pixel accuracy does not account for the confidence scores the model outputs, only hard labels
- D. The accuracy is rounded to one decimal place, introducing rounding error that misrepresents true performance

> ✅ **A**. When the foreground class occupies only 1% of pixels, the dominant background class contributes 99% of the accuracy signal. A degenerate model that labels every pixel as background achieves roughly 99% pixel accuracy while detecting nothing clinically relevant. Pixel accuracy is therefore dominated by the easy class and gives no information about how well the rare foreground is found. Overlap metrics such as Dice and IoU fix this by measuring only how well the predicted foreground region overlaps the true foreground region. Option A is false; pixel accuracy is a deterministic ratio, not a per-batch statistic. Option C is a distractor about confidence calibration, which is a real concept but not the reason pixel accuracy fails here. Option D introduces a rounding argument that is irrelevant; even with perfect precision, 99.2% accuracy on a 1% foreground dataset is misleading for the reason stated in the correct answer.

**10.6** An engineer trains a U-Net to segment retinal vessels. At inference the predicted masks have correct overall coverage but blurry, imprecise vessel boundaries. The most likely cause is that the skip connections were removed during an ablation and never restored. Which statement best explains why removing skips causes this specific failure?
- A. Without skips the decoder has no gradient path, so weights in early encoder layers stop updating and the model underfits globally
- B. Without skips the decoder must reconstruct fine boundary detail from the heavily downsampled bottleneck alone; that spatial information was discarded by pooling and cannot be recovered, so boundaries melt
- C. Without skips the bottleneck feature map is too large to fit in GPU memory, forcing the decoder to operate at lower resolution
- D. Without skips the model behaves like a classifier because global average pooling takes over and collapses the spatial map to a single vector

> ✅ **B**. U-Net skip connections carry high-resolution feature maps from encoder stages directly to the decoder. These maps still encode fine-grained spatial detail such as vessel edges that is lost once the signal passes through multiple pooling layers. The decoder cannot reconstruct that detail from the bottleneck alone because pooling is a lossy operation. The result is masks with correct broad topology but smeared boundaries. Option A misdescribes the consequence as a gradient failure; gradients still flow through the decoder's upsampling path, so training continues but quality degrades for spatial precision, not globally. Option C conflates skip connections with memory usage; removing them actually reduces memory because fewer feature maps are concatenated. Option D is wrong because the decoder's transposed convolutions still upsample spatially; without skips the network becomes a weaker segmenter, not a classifier.

**10.7** In a factory conveyor-belt inspection system, Faster R-CNN is already drawing tight bounding boxes around defects. The quality team now needs pixel-accurate outlines to compute defect area. The engineer proposes swapping to Mask R-CNN. A colleague argues that RoIPool is sufficient because the boxes are already accurate. Who is correct, and why?
- A. The colleague is correct: RoIPool misalignment is at most one feature cell, which is negligible for area calculation on large industrial defects
- B. Both are wrong: pixel-accurate masks require a fully convolutional network such as U-Net; adding a mask head to a two-stage detector cannot produce accurate outlines
- C. The engineer is correct: RoIPool rounds region coordinates to the nearest feature-grid cell, shifting the crop by up to one full cell and misaligning every boundary in the binary mask even when the box itself is accurate
- D. The colleague is correct: the mask head runs after RoIPool so any misalignment is corrected by the mask head's own convolutions before the final prediction

> ✅ **C**. RoIPool rounds region boundaries to whole feature-grid positions. Each rounding can shift the crop by up to one feature cell, which corresponds to several image pixels at typical backbone strides of 16 or 32. For a bounding box this slop is invisible because the final score is pooled over the whole region. For a per-pixel mask the shift displaces every boundary pixel, making computed area unreliable. RoIAlign fixes this by sampling feature values at exact fractional positions using bilinear interpolation, so the mask aligns to the actual object boundary. Option A underestimates the impact: one feature cell at stride 16 means 16 pixels of boundary error, which is material for area measurement on small defects. Option C is false; Mask R-CNN demonstrably produces pixel-accurate masks. Option D is the right-outcome-wrong-justification trap: the mask head cannot undo a spatial misalignment introduced before its input.

**10.8** Given ground-truth mask G and predicted mask P on a 4 x 4 grid where |G| = 5, |P| = 7, and |G intersection P| = 4, compute the Dice score. Then state which metric a medical-imaging team should prefer as a training loss and why.
- A. Dice = 4/12 = 0.33; prefer IoU as a loss because it is easier to differentiate with respect to the predicted logits
- B. Dice = 2/12 = 0.17; prefer pixel accuracy as a loss because it penalises every misclassified pixel equally regardless of class frequency
- C. Dice = 8/12 = 0.67; prefer IoU as a loss because IoU always ranks models identically to Dice and is therefore an equivalent but simpler objective
- D. Dice = 8/12 = 0.67; prefer Dice as a loss because it weights the intersection twice, making it more forgiving of partial overlap on small foreground regions and more stable during training

> ✅ **D**. Dice = 2 x |G intersection P| divided by (|G| + |P|) = 2 x 4 divided by (5 + 7) = 8 divided by 12 = 0.67. Dice is preferred as a training loss in medical imaging because the foreground class is typically tiny. Dice counts the intersection twice in the numerator, rewarding partial overlap more generously than IoU does, and it remains numerically stable when both G and P are small. Option A computes 4/12 = 0.33, which applies only one factor of the intersection instead of two; this is the IoU formula applied incorrectly as Dice. Option C computes 2/12 = 0.17 with no valid formula and recommends pixel accuracy, which is dominated by the background class under high imbalance. Option D gets the correct Dice value but then incorrectly argues for IoU as a loss; while the two rank models identically, IoU loss has less stable gradients at low overlap and Dice loss is the standard choice in medical segmentation libraries.

**10.9** A surveillance system must label every pixel of a street scene with its class (road, building, sky, pedestrian, car) AND separately track which pedestrian is pedestrian 1, pedestrian 2, and so on, while still labelling the road as a single undifferentiated region. Which segmentation paradigm is required?
- A. Panoptic segmentation, which provides a per-pixel class label for all pixels and a per-instance ID for countable things, while treating amorphous stuff regions as a single labelled area
- B. Instance segmentation, because it assigns a separate mask to every detected object including road and sky
- C. Semantic segmentation with connected-component post-processing to separate same-class regions
- D. Semantic segmentation, because every pixel needs a class label and panoptic segmentation is only needed when objects overlap

> ✅ **A**. Panoptic segmentation simultaneously assigns a class label to every pixel (as semantic segmentation does) and a unique instance ID to each 'thing' object (countable objects like pedestrians and cars), while treating 'stuff' classes (road, sky, building) as undifferentiated labelled regions. Both the per-class label and the per-pedestrian identity are required here. Option A is wrong because instance segmentation covers only 'things'; it does not label every pixel, leaving stuff regions unlabelled. Option B would require connected-component analysis after semantic segmentation, a fragile heuristic that fails when pedestrians touch; it does not produce robust per-instance IDs. Option D is wrong on two counts: semantic segmentation cannot distinguish individual pedestrians, and panoptic is not limited to overlapping objects.

**10.10** Two colleagues debate which metric to use for a new retinal-vessel segmentation benchmark. One proposes mean IoU; the other proposes mean Dice. Both agree the foreground is about 8% of pixels. Which claim about the relationship between the two metrics is correct?
- A. Dice is always higher than IoU for the same mask pair and ranks models differently, so the choice of metric changes which model is declared best
- B. Dice is always at least as large as IoU for the same mask pair, but the two metrics rank models identically, so the choice affects only the reported number not the model ranking
- C. IoU is always higher than Dice for the same mask pair because it divides by the union rather than the sum of cardinalities
- D. Dice and IoU are numerically equal whenever the predicted mask has the same cardinality as the ground truth

> ✅ **B**. The relationship Dice = 2 x IoU divided by (1 + IoU) shows that Dice is a monotone transform of IoU: for any fixed IoU value, Dice is higher, and the direction of that inequality holds for all mask pairs (the intersection is counted twice in Dice's numerator). Because the transform is strictly monotone, any ordering of models by IoU is preserved exactly when ordering by Dice; the ranking is identical. The choice between them is therefore a reporting convention. Option A correctly states Dice is higher but incorrectly claims the ranking differs; the monotone relationship guarantees identical rankings. Option B reverses the inequality; IoU is strictly lower than Dice for any non-perfect overlap. Option D is false; Dice equals IoU only in the trivial case of perfect overlap (both equal 1), not whenever |P| equals |G|.

**10.11** In U-Net, the deepest skip connection (from the bottleneck) carries the least fine-grained spatial detail, while the shallowest skip connection carries the most. What explains this gradient of detail?
- A. The deepest encoder stage uses larger convolutional kernels that blur fine edges more than the shallow stages
- B. The shallowest skip is applied first during the forward pass, so it receives gradients earlier and learns finer features through priority training
- C. The deepest encoder stage has survived the most pooling operations, so its feature maps are at the coarsest spatial resolution with the least position information, while shallow stages still have high-resolution maps
- D. Skip connections at greater depth carry more channels, and more channels statistically encode coarser features because each channel specialises on a broader receptive field

> ✅ **C**. Each pooling layer halves the spatial resolution and doubles the receptive field. A feature map at the deepest encoder stage has been pooled many times, so each spatial location summarises a large image region and fine boundaries have been discarded. A feature map at the shallowest stage has been pooled once or twice and retains high spatial resolution with precise edge information. This is why shallow skips are the critical carriers of boundary detail in U-Net. Option A is false; kernel size is constant across stages in standard U-Net; the blurring comes from pooling, not from kernel dimensions. Option C invents a 'priority training' mechanism that does not exist; gradient flow to all stages is determined by backpropagation through the full graph. Option D conflates channel count with spatial precision in a causally incorrect way; the key factor is the number of pooling operations survived, not channel depth.

**10.12** Mask R-CNN predicts one binary mask per class for each proposed region rather than a single multi-class mask. What is the architectural reason for this design?
- A. Predicting one mask per class reduces the mask head's parameter count because smaller binary outputs require fewer convolutional filters
- B. A single multi-class mask would require a softmax over all classes at each pixel, which makes the loss incompatible with the binary cross-entropy used for bounding-box regression
- C. Predicting per-class masks allows the system to handle overlapping objects of different classes in the same region by reading multiple masks simultaneously
- D. The mask head never needs to compete across classes; the classification head decides which class label the region receives, and only that class's mask is read at inference, so each binary mask independently answers 'is this pixel part of this class's object'

> ✅ **D**. Mask R-CNN decouples mask prediction from class prediction. The mask head produces K binary masks (one per class) for each region, but the classification head is what decides the class. At inference only the mask corresponding to the predicted class is read. This means the mask head asks a simple binary question for each class independently, with no softmax competition across classes. This design was shown empirically to improve mask quality compared with predicting a single argmax mask. Option A is backwards; predicting K binary masks increases the output dimension by a factor of K compared with one mask. Option C is a category confusion: the mask head uses pixel-wise binary cross-entropy independently of the regression head; the two losses do not need to be identical. Option D describes a limited benefit but misstates the primary reason for the design; the motivation is to avoid inter-class competition, not overlapping-object handling.

**10.13** A colleague reports IoU = 0.72 for a liver segmentation model. Using only that number, compute the Dice score.
- A. Dice = 2 x 0.72 divided by (1 + 0.72) = 1.44 divided by 1.72, approximately 0.84
- B. Dice = 0.72, because Dice and IoU are numerically equal for medical images
- C. Dice = 0.72 divided by (2 minus 0.72) = 0.72 divided by 1.28, approximately 0.56
- D. Dice cannot be computed from IoU alone without knowing |G| and |P| separately

> ✅ **A**. The closed-form relationship is Dice = 2 x IoU divided by (1 + IoU). Substituting IoU = 0.72 gives 1.44 divided by 1.72, which is approximately 0.84. This confirms that Dice is always higher than IoU for any non-perfect overlap. Option A is wrong because Dice is strictly greater than IoU for any partial overlap; they are equal only at perfect overlap (both equal 1). Option C inverts the formula incorrectly; the denominator should be 1 + IoU, not 2 minus IoU. Option D is wrong because the algebraic relationship between Dice and IoU is exact and requires only the IoU value, not the individual set sizes.

**10.14** The worksheet identifies DETR as the fourth appearance of the cost-matrix idea in the course, using Hungarian matching inside its training loss. Which sequence lists the previous three appearances in the correct lecture order?
- A. SIFT descriptor matching (L4), ByteTrack track association (L9), and NMS box suppression (L8)
- B. Global average pooling (L5), anchor-box IoU matching (L8), and ByteTrack track association (L9)
- C. Hamming distance comparison (L4), RoIPool coordinate rounding (L10), and ByteTrack track association (L9)
- D. The shredder puzzle matching (L1), SIFT descriptor matching (L4), and ByteTrack track association (L9)

> ✅ **D**. The cost-matrix thread names the same nearest-neighbour-in-some-space idea each time it reappears. The first appearance is the shredder strip-matching puzzle in Lecture 1, which introduced finding the best assignment between two sets by minimising a cost. The second is SIFT descriptor matching in Lecture 4, where nearest neighbour in 128-dimensional space assigns keypoints across frames. The third is ByteTrack in Lecture 9, where detections are associated with existing tracks via a linear assignment problem over an IoU cost matrix. DETR is the fourth, using the Hungarian algorithm inside the training loss. Option A replaces the shredder with NMS; NMS is a greedy suppression heuristic, not an assignment problem. Option C replaces the shredder and SIFT with global pooling and anchor matching; neither is a cost-matrix formulation. Option D replaces the shredder with Hamming distance and inserts RoIPool; neither is a full assignment problem.

**10.15** A team trains a U-Net on chest CT scans to segment lung nodules and then applies morphological closing as a post-processing step on the predicted binary masks. Which course thread does this illustrate, and what specific problem does closing solve that the network alone does not?
- A. It illustrates the lineage thread: closing is a ResNet-era technique bolted onto a U-Net to compensate for the lack of residual connections in the decoder
- B. It illustrates the cost-matrix thread: closing computes an assignment between foreground pixels and their nearest background neighbours to decide which gaps to fill
- C. It illustrates the hybrid-pipeline thread: classical post-processing (morphological closing) wraps a deep core (U-Net) to fill small holes and close gaps that the network leaves because it optimises a smooth pixel loss rather than hard mask topology
- D. It illustrates data-augmentation practice: closing is applied during training as a mask-level augmentation to make the model robust to boundary uncertainty

> ✅ **C**. The hybrid-pipeline thread describes the pattern of wrapping classical pre- or post-processing around a deep learning core. U-Net is the deep core: it produces a probabilistic mask that is thresholded to binary. Morphological closing (dilation followed by erosion) is the classical post-processor: it fills small holes and bridges narrow gaps in the binary mask. The network alone does not enforce topological constraints such as a fully closed region boundary, because its training loss (Dice or cross-entropy) penalises average pixel error, not structural holes. Classical morphology is cheap and deterministic and improves mask quality without retraining. Option A misidentifies the thread and fabricates a connection between closing and residual connections; the two are entirely unrelated. Option C misidentifies the thread; morphological closing is dilation then erosion, not an assignment problem between pixels. Option D misidentifies closing as a training-time augmentation; it is applied at inference on predicted masks, not during training on ground-truth masks.


## Lecture 11 (15 MCQs)

**11.1** A factory vision model scores 97% accuracy on a held-out test set but misses almost every defective part on the production line. The test set was drawn from the same images used for training. Which of the four practical-data villains best explains this failure?
- A. Distribution shift: the test set was drawn from the same curated source as training, so it does not represent the real production environment
- B. Occlusion: parts are half-hidden by the conveyor rim so the model never learned to see them fully
- C. Small data: 97% accuracy proves the model has enough data and the problem must be label noise
- D. Class imbalance: the model scores high by predicting the majority class, and 97% accuracy can coexist with missing every defect

> ✅ **A**. The key phrase is 'test set drawn from the same images used for training.' When the test distribution matches training but the deployment distribution does not, the villain is distribution shift: benchmark scores look good but real-world performance collapses. Benchmarks are curated with balanced classes, clean lighting, and centred objects; production lines are none of those. Option A (occlusion) is a real factory problem but the question specifies the root cause is the test-set sampling, not object visibility. Option C misreads the evidence: high accuracy alongside missed defects is the hallmark of class imbalance, not small data, and label noise is not mentioned. Option D describes imbalance correctly in isolation but misidentifies the villain here: the test-set leakage is the stated mechanism, pointing to distribution shift rather than imbalance alone.

**11.2** A binary defect classifier is trained on 1,200 normal images and 300 defective images (N = 1,500, K = 2). Using the balanced class-weight formula w = N / (K x n), what is the weight assigned to the defective class?
- A. w_defect = 1,500 / (2 x 1,200) = 0.625
- B. w_defect = 1,500 / (2 x 300) = 2.5
- C. w_defect = 300 / 1,500 = 0.2
- D. w_defect = 1,200 / 300 = 4.0

> ✅ **B**. The balanced weight formula is w_m = N / (K x n_m). Substituting N = 1,500, K = 2, n_defect = 300 gives w_defect = 1,500 / (2 x 300) = 1,500 / 600 = 2.5. The weight ratio defect:normal = 2.5 : 0.625 = 4 : 1, which is exactly the inverse of the count ratio 1,200 : 300 = 4 : 1. Option A applies the formula to the normal class, not the defective one. Option C computes the raw class frequency of defects, which is not a weight but a proportion. Option D computes the raw count ratio without the N/(K x n) formula; it happens to equal the weight ratio but not any individual class weight.

**11.3** Focal loss with gamma = 2 is applied to two training examples: an easy correct prediction with model confidence p_t = 0.9, and a hard example with p_t = 0.2. What fraction of its original cross-entropy loss does each example retain?
- A. Easy retains (0.9)^2 = 0.81 (81%); hard retains (0.2)^2 = 0.04 (4%)
- B. Easy retains 0.9 / 2 = 0.45 (45%); hard retains 0.2 / 2 = 0.10 (10%)
- C. Easy retains (1 - 0.9)^2 = 0.01 (1%); hard retains (1 - 0.2)^2 = 0.64 (64%)
- D. Easy retains (1 - 0.9)^2 = 0.01 (1%); hard retains (1 - 0.8)^2 = 0.04 (4%), because p_t for the hard example becomes 1 - 0.2 = 0.8 after negation

> ✅ **C**. The focal modulating factor is (1 - p_t)^gamma where p_t is the model's confidence on the true class. For gamma = 2: easy example (p_t = 0.9) gives (1 - 0.9)^2 = (0.1)^2 = 0.01, so the loss is kept at 1% of plain cross-entropy. Hard example (p_t = 0.2) gives (1 - 0.2)^2 = (0.8)^2 = 0.64, so 64% is kept. Easy confident examples are almost silenced; hard uncertain ones dominate the gradient. Option B applies p_t directly instead of (1 - p_t), reversing the suppression direction: it would suppress hard examples and keep easy ones, which is the opposite of focal loss's intent. Option C divides by gamma rather than using the modulating factor formula. Option D misidentifies p_t for the hard example; p_t is the confidence on the true class, not 1 minus that. The hard example's p_t is 0.2 directly.

**11.4** A pneumonia screening model uses a 0.5 decision threshold. The clinical team wants to ensure no pneumonia case is missed, even if some healthy patients are incorrectly flagged for follow-up. Which adjustment achieves this goal, and what is the tradeoff?
- A. Raise the threshold to around 0.7; this tightens the decision boundary, so only high-confidence positives are flagged, reducing false negatives
- B. Lower the threshold to around 0.3; precision rises because fewer negative cases sneak through, and recall is unaffected
- C. Remove the threshold entirely and predict all patients as positive; recall is guaranteed at 1.0 with no tradeoff
- D. Lower the threshold to around 0.3; recall rises because more cases are predicted positive, but precision falls as more healthy patients are also flagged

> ✅ **D**. Lowering the decision threshold causes more inputs to be predicted positive. This catches more true positives (recall rises) but also lets more true negatives through as false positives (precision falls). For a screening task where missing a disease is far more costly than a false alarm, deliberately lowering the threshold is the standard clinical fix. Option B is backwards: raising the threshold makes the model more conservative, predicting fewer positives. That increases false negatives (misses more cases), which is the opposite of the goal. Option C correctly identifies that lowering the threshold raises recall but incorrectly states precision rises; adding more positive predictions always risks adding more false positives, dropping precision. Option D is the right outcome (recall = 1) but ignores the catastrophic tradeoff: precision collapses to the base rate, rendering the model clinically useless. The question asks for an adjustment, not an extreme degenerate strategy.

**11.5** A team building a chest X-ray pneumonia classifier considers four augmentations: random horizontal flip, random rotation by up to 15 degrees, colour jitter, and random crop. Which one is most likely to create invalid training examples for this domain, and why?
- A. Horizontal flip; flipping a chest X-ray swaps left and right lung anatomy, which changes medical meaning such as cardiac position and dextrocardia indicators
- B. Random rotation by up to 15 degrees; the heart and mediastinum shift position, which destroys the spatial layout the radiologist uses to diagnose
- C. Colour jitter; X-rays are greyscale so any colour change would corrupt the pixel values and destabilise training
- D. Random crop; cropping removes parts of the lung fields, which means the model never sees complete anatomy and generalises poorly

> ✅ **A**. The worksheet states explicitly that horizontally flipping a chest X-ray swaps left and right, changing medical meaning. The heart normally sits left of centre (dextrocardia is a rare pathological condition); a flipped X-ray presents anatomy that looks like a different condition. The label 'pneumonia' survives the flip in a text sense, but the underlying anatomical ground truth the model learns is now corrupted. Augmentation must encode invariances that are actually true for the domain; lateral symmetry is not a chest X-ray invariance. Option A (rotation by 15 degrees) is generally considered safe for X-rays because patient positioning varies slightly in real scans; small rotations are a real-world invariance. Option C is a plausible concern but colour jitter on a greyscale image simply adjusts brightness and contrast, which models X-ray exposure variation and is commonly used. Option D (random crop) reduces visible anatomy but does not change anatomical meaning; it is widely used and helps with scale variation.

**11.6** A retinal-disease classifier reports 98.5% accuracy on a test set where 98% of images are healthy retinas. The per-class recall for the diseased class is 0.12. A colleague proposes retraining with a lower learning rate to improve stability. What is the actual villain and the correct first fix?
- A. Villain: small data. Fix: collect more retinal images of the diseased class before any other intervention
- B. Villain: class imbalance. Fix: move the decision threshold down and report per-class recall or F1 instead of accuracy
- C. Villain: class imbalance. Fix: raise the learning rate so the model updates faster on the rare diseased examples
- D. Villain: distribution shift. Fix: obtain a test set from a different hospital to check whether the 98.5% is dataset-specific

> ✅ **B**. The symptom is exactly the imbalance signature: very high overall accuracy coexisting with near-zero recall on the rare class. A model predicting 'healthy' for every image would score 98% accuracy while finding no disease at all. The cheapest first fix from the worksheet is to move the threshold down (level 3), which costs nothing and immediately catches more positives, and to switch the reported metric to per-class recall or F1 so honest performance is visible. Option A (small data) may also be true, but the symptom points to imbalance first; the worksheet's four-lever hierarchy says fix the threshold before deciding whether more data is needed. Option C identifies the villain correctly but prescribes the wrong fix: raising the learning rate does not address class frequency; it is a training-stability knob unrelated to imbalance. Option D (distribution shift) could coexist but is not supported by the given evidence; the 98.5% accuracy itself is suspicious under imbalance, not a deployment mismatch.

**11.7** A hospital has 400 labelled dermoscopy images of rare melanoma subtypes and wants to train a classifier. A team member proposes training a ResNet-50 from random initialisation with heavy dropout. Which small-data strategy from the worksheet does this violate, and what should they do instead?
- A. It violates the augmentation rule; they should apply horizontal flips and colour jitter before adding dropout
- B. It violates the cross-validation rule; they should use k-fold validation instead of a single split before choosing any architecture
- C. It violates the transfer-learning principle; 400 images is far too few to learn good features from scratch, so they should start from an ImageNet- pretrained backbone and fine-tune with a low learning rate and heavy regularization
- D. It is the correct approach; heavy dropout is the primary small-data defence and random initialisation avoids negative transfer from ImageNet features

> ✅ **C**. The worksheet is explicit: training from scratch with hundreds of images overfits. The correct small-data strategy is to start from a pretrained backbone (transfer learning), which already encodes low-level features, then fine-tune with a low learning rate and heavy regularization including dropout, weight decay, and early stopping. Dropout alone on randomly initialised weights cannot compensate for the absence of good feature initialisation. Option A (augmentation first) is a real recommendation but does not address the primary mistake of ignoring pretrained weights; it is a complementary step, not the replacement strategy. Option C (cross-validation) is also recommended for small datasets but again is complementary; it does not fix the training-from-scratch mistake. Option D is the trap of right outcome wrong justification: dropout does help, but random initialisation on 400 images is the error. Negative transfer from ImageNet is a concern only when domains are extremely dissimilar; dermoscopy benefits strongly from ImageNet pretraining.

**11.8** A factory line camera must flag defective parts from 2,000 images where 3% are defective, lighting varies across the day, and two parts sometimes touch and occlude each other. A student designs the following pipeline: classical histogram equalisation as a pre-processing step, a fine-tuned ResNet classifier as the deep core, and morphological opening as a post-processing step to remove noise speckles in the predicted defect mask. Which hybrid-pipeline principle does this illustrate, and which villain does histogram equalisation directly target?
- A. It illustrates the cost-matrix thread; histogram equalisation targets class imbalance by equalising the histogram of defect versus normal counts
- B. It illustrates the lineage thread; histogram equalisation is a ResNet-era technique applied before the backbone to compensate for missing batch normalisation
- C. It illustrates the hybrid-pipeline thread; histogram equalisation targets class imbalance by making rare defect pixels more visible to the loss function
- D. It illustrates the hybrid-pipeline thread; histogram equalisation targets distribution shift by normalising illumination variation before the deep core sees the image

> ✅ **D**. The hybrid-pipeline thread (recurring across the course) describes classical pre- or post-processing wrapped around a deep core. Here: histogram equalisation (classical pre-processing) normalises per-image illumination, directly targeting the distribution shift caused by lighting variation across the day. The ResNet classifier is the deep core. Morphological opening (classical post-processing) removes noise speckles from the output mask. This is the canonical hybrid structure. Option A misidentifies the thread (cost-matrix is about assignment problems) and misidentifies what histogram equalisation does; it operates on pixel intensity values, not on class-label counts. Option C misidentifies the thread as lineage and invents a connection to batch normalisation that does not exist. Histogram equalisation predates deep learning and is entirely unrelated to ResNet architectural choices. Option D correctly identifies the thread but gives the wrong target: histogram equalisation redistributes pixel intensities for consistent contrast; it has no mechanism for changing class frequency or influencing the loss.

**11.9** A fraud-detection model is evaluated on a dataset where 0.5% of transactions are fraudulent. The model scores ROC-AUC = 0.96, which the team reports as evidence of strong performance. A reviewer argues this metric is misleading and demands PR-AUC instead. Why is the reviewer correct?
- A. ROC-AUC rewards the model for correctly ranking true negatives, of which there are overwhelmingly many at 99.5% of data; a model that is mediocre on fraud can still score high ROC-AUC by correctly ranking the easy negatives. PR-AUC measures precision-recall trade-offs that directly reflect performance on the rare positive class
- B. ROC-AUC is harder to compute than PR-AUC so the team probably made an arithmetic error; PR-AUC provides a simpler sanity check
- C. PR-AUC and ROC-AUC are numerically identical when classes are balanced, so under imbalance PR-AUC is always the higher number and is therefore a more optimistic report
- D. ROC-AUC is only defined for binary classification, so a fraud dataset with multiple transaction types requires PR-AUC to handle multi-class scoring

> ✅ **A**. ROC-AUC measures performance across all thresholds using true positive rate and false positive rate. Under heavy imbalance the false positive rate is dominated by the vast majority class: even a model that classifies most fraud correctly can achieve very low false positive rate simply by being good at the easy class, making ROC-AUC look excellent. PR-AUC uses precision and recall, both of which are computed only over the positive class; precision penalises false positives as a fraction of predicted positives, so a model that is poor on the rare class cannot hide behind the majority. The worksheet states: 'On imbalance, PR-AUC is more honest than ROC-AUC.' Option A is false; both metrics are straightforward to compute and correctness is not the issue. Option C reverses the relationship; PR-AUC tends to be lower (more pessimistic) than ROC-AUC under imbalance, precisely because it exposes the model's weakness on the rare class. Option D is false; ROC-AUC is well-defined for binary classification and the scenario described is binary (fraud vs not fraud).

**11.10** An interviewer hands you this brief: '3,000 chest X-rays, pneumonia prevalence roughly 8%, images from three different scanner models.' Name the primary villain you expect to fight hardest, and select the pipeline configuration that correctly addresses it alongside the other constraints.
- A. Primary villain: small data. Pipeline: train ResNet from scratch with heavy dropout; report accuracy; use a single 80/20 split
- B. Primary villain: class imbalance (8% pneumonia). Pipeline: fine-tune a pretrained backbone; apply domain-valid augmentation; use focal loss or class-weight reweighting; report per-class recall or F1; use cross-validation; consider lowering the pneumonia decision threshold
- C. Primary villain: distribution shift from scanner variation. Pipeline: fine-tune a pretrained backbone on scanner-stratified splits; apply contrast normalisation pre-processing; report per-class recall and use cross-validation across scanners; lower threshold for pneumonia
- D. Primary villain: distribution shift from scanner variation. Pipeline: fine-tune a pretrained backbone on scanner-stratified splits; apply contrast normalisation pre-processing; report per-class recall and use cross-validation across scanners; lower threshold for pneumonia

> ✅ **B**. With 3,000 images and known scanner variation, there are two villains: imbalance (8% pneumonia) and distribution shift (three scanner models). The worksheet names imbalance as the hardest fighter when prevalence is in single digits and the cost of a miss is high (pneumonia untreated). The correct pipeline addresses both: pretrained backbone for small-relative-to-ImageNet data; domain-valid augmentation; focal loss or class weighting for imbalance; per-class recall or F1 as the honest metric; cross-validation because 3,000 images is modest; and threshold adjustment for the high-recall clinical priority. Option A trains from scratch, ignores imbalance, and reports accuracy, committing three textbook errors. Options B and C are identical (a copy artifact) and correctly identify scanner variation as a villain but omit the imbalance fix entirely, leaving the 8% pneumonia class unaddressed in the loss and metric.

**11.11** On an imbalanced dataset, which metric does the worksheet recommend over accuracy for reporting minority-class performance, and why?
- A. ROC-AUC; it integrates over all thresholds, making it insensitive to any single cutoff choice and therefore the most complete summary
- B. Cross-entropy loss on the validation set; it is the same objective the model trains on and therefore the most internally consistent measure
- C. F1 or per-class recall; they reflect performance on the rare class directly, whereas accuracy is dominated by the easy majority class
- D. Pixel accuracy; it counts all correct predictions and is robust to class frequency when computed per image

> ✅ **C**. The worksheet's Level 4 instruction is explicit: stop reporting accuracy under imbalance. F1 is the harmonic mean of precision and recall; per-class recall measures how many actual positives are caught. Both metrics score the rare class directly and cannot be gamed by predicting the majority class. Option A (ROC-AUC) is better than raw accuracy but the worksheet specifically flags that PR-AUC is more honest than ROC-AUC under imbalance; ROC-AUC can still look inflated when the negative class is overwhelmingly large. Option C (cross-entropy loss) is a training objective, not an interpretable evaluation metric; it does not directly measure per-class performance. Option D conflates segmentation-specific pixel accuracy with classification metrics; pixel accuracy has the same imbalance problem as overall accuracy.

**11.12** A new team member applies random horizontal flips, brightness jitter, and random crop to both the training set and the validation set to 'make evaluation more robust.' What is wrong with augmenting the validation set?
- A. Nothing is wrong; augmenting the validation set makes it harder and gives a more conservative and honest performance estimate
- B. Augmenting the validation set inflates validation scores because the model has already seen augmented variants during training, so the val set is no longer independent
- C. Augmenting the validation set is fine for flips but not for crop, because crops change image resolution while flips preserve it
- D. Augmenting the validation set leaks information and inflates the validation metric, because the augmented val images no longer represent the true deployment distribution the model is being evaluated against

> ✅ **D**. The worksheet states the rule without exception: augment train only, never validation or test. Augmenting the validation set means the model is evaluated on images that no longer represent the true deployment distribution. Validation scores become optimistic because augmented images may be easier or more artificial than real deployment inputs, and the metric no longer measures what the model does on actual data. This is the WS5 warning the worksheet references. Option A inverts the consequence; augmenting val does not make evaluation more conservative, it makes it unreliable and typically inflated. Option B describes a partially correct concern (information leakage via the training-augmentation overlap) but the primary reason to avoid val augmentation is distribution mismatch with deployment, not overlap with training variants. Option D is a fabricated rule; the type of augmentation is irrelevant to whether val should be augmented at all.

**11.13** A retail-shelf detector trained on clean product images fails when products are partially hidden behind shelf dividers. A colleague suggests simply lowering the confidence threshold to flag more detections. Is this the right fix, and what should the team actually do?
- A. No; lowering the threshold increases false positives on background regions without teaching the model to recognise partial objects. The correct fixes are augmenting with synthetically occluded training images and using an architecture that handles partial visibility such as anchor-based detectors with NMS tuned for overlapping boxes
- B. Yes; lowering the threshold directly increases detection recall for occluded objects and is the cheapest available lever
- C. No; occlusion is a distribution shift problem, so the only fix is to collect images from the same shelves under the same dividers and retrain from scratch
- D. Yes; lowering the threshold is correct because the objects are present in the image and the model just needs a less strict cutoff to fire on their visible portion

> ✅ **A**. Lowering the threshold treats the symptom (missed detections) without curing the cause (model never learned to recognise partial objects). It will fire on background regions that vaguely resemble partially visible products, flooding the output with false positives. The correct approach is to address occlusion at the data and architecture level: augment with copy-paste or random erasing to create synthetically occluded training examples, and use an anchor-based two-stage or one-stage detector that was designed to score proposals against ground-truth boxes with partial IoU overlap. Option A captures the threshold mechanic correctly but mistakes a threshold shift for a genuine fix; the model's features have not learned to handle occlusion and will misfire. Option C correctly identifies the distribution shift angle but overstates the constraint; retraining from scratch is unnecessary if a pretrained backbone is fine-tuned with augmented occluded data. Option D restates option A with a different justification; partial visibility in the image does not mean the model's score on that region will be above any useful threshold without training on partial objects.

**11.14** A team has 500 labelled satellite images of crop disease and uses a single 80/20 split for training and validation. Their validation F1 swings by 0.12 between two identical runs differing only in random seed. What does this variance indicate, and what should they do?
- A. The variance indicates a bug in the data loader; identical architecture runs should be deterministic and the team should fix the random seed globally
- B. The variance indicates the validation set is too small to be a reliable estimator; the team should switch to k-fold cross-validation so every image appears in a validation fold and the metric is averaged over k runs
- C. The variance indicates the model is underfitting; adding more layers will reduce sensitivity to which specific images end up in the validation fold
- D. The variance indicates class imbalance in the split; the team should stratify the single 80/20 split by disease class and rerun once

> ✅ **B**. A swing of 0.12 F1 from random seed alone means the 100-image validation set is noisy: which specific images land in the val fold strongly determines the score. The worksheet states this directly: 'use cross-validation, not one split, because a small validation set is noisy.' With k-fold, each image appears in a val fold exactly once, and the metric is averaged over k folds, dramatically reducing variance. Option A conflates random seed sensitivity with a bug; training with different seeds produces different weight trajectories and different val-fold compositions, both legitimate sources of variance under a single split. Option B misdiagnoses underfitting; variance in the val metric reflects the split composition, not the model's capacity. Option D (stratified split) helps with imbalance but does not solve the noise problem: a stratified 100-image val set is still 100 images and still noisy.

**11.15** The worksheet describes WS11 as the course hinge where classical CV (WS1 to WS4) and deep learning (WS5 to WS10) meet as one pipeline. Which statement best captures what the hybrid-pipeline principle adds that neither classical nor deep alone provides?
- A. Classical methods provide accuracy guarantees that deep networks lack; wrapping them around a deep core makes the full pipeline certifiable
- B. Hybrid pipelines achieve higher benchmark scores than pure deep models because classical methods add inductive biases that reduce the number of labelled images needed to match state-of-the-art performance
- C. Classical pre-processing handles distribution shift and normalisation at almost zero cost before the deep core sees the data; classical post-processing enforces structural constraints the network's smooth loss does not; together they solve what neither can alone within a practical data and compute budget
- D. The hybrid principle is mainly about inference speed: classical operations run on CPU cheaply, replacing GPU-heavy deep components and cutting latency

> ✅ **C**. The hybrid-pipeline thread runs from WS1 through WS18. Classical pre-processing (histogram equalisation, background subtraction, morphological filters) handles known, structured transformations such as illumination normalisation cheaply and deterministically. The deep core handles the learning task. Classical post-processing enforces structural constraints the network cannot enforce through a pixel-wise loss, such as removing isolated noise speckles or closing holes in a binary mask. Each layer does what it is best at, within the real constraints of small data and limited compute. Option A overreaches: classical methods do not provide formal correctness guarantees, and 'certifiable' pipelines are a separate and much harder problem. Option C contains a grain of truth (inductive bias does help) but frames the hybrid principle as a benchmark-score claim, which is not the worksheet's framing. The motivation is practical robustness on real data, not leaderboard ranking. Option D reduces the principle to latency, which is a real benefit but is the deployment concern (L18), not the core reason for hybridisation taught in L11.


## Lecture 12 (15 MCQs)

**12.1** Name the four moves of one forward-backward training iteration in the correct order, and state what happens to the loss if the learning rate is set far too high.
- A. Forward pass, backward pass, loss computation, weight update; the loss decreases smoothly because larger steps reach the minimum faster
- B. Weight initialisation, forward pass, loss computation, backward pass; the loss plateaus because large steps cancel gradient updates
- C. Forward pass, loss computation, backward pass, weight update; the loss oscillates or diverges to NaN because each step overshoots the minimum
- D. Forward pass, loss computation, gradient clipping, weight update; the loss explodes unless gradient clipping is applied at every step

> ✅ **C**. The correct order is forward pass (compute predictions), loss computation (compare predictions to ground truth), backward pass (compute gradients via backpropagation), weight update (apply gradients scaled by the learning rate). When the learning rate is far too high, each update step overshoots the loss minimum, causing the loss to oscillate or diverge to NaN rather than converge. Option A has the correct first two steps but wrong consequence: large steps do not guarantee faster convergence; they cause oscillation or explosion. Option C inserts weight initialisation as a per-iteration step, which is wrong; initialisation happens once before training, not every iteration. Option D inserts gradient clipping as a mandatory step; clipping is an optional stabilisation technique and is not one of the four fundamental moves.

**12.2** A 56-layer plain network trains worse than a 20-layer one. Name this phenomenon, write the residual block output formula in terms of F and x, and state why adding the skip connection prevents the gradient from vanishing.
- A. Overfitting; output = F(x) + x; the skip adds a constant offset that keeps activations large throughout training
- B. Vanishing activations; output = F(x) times x; the multiplicative skip amplifies gradients in early layers
- C. The degradation problem; output = F(x) + x; the skip connection stores a running mean of activations that replaces batch normalisation in deep nets
- D. The degradation problem; output = F(x) + x; the additive identity path gives the gradient a direct route back through the network, so it flows undiminished even when F's gradient is small

> ✅ **D**. The degradation problem is the observation that adding more layers to a plain network makes training accuracy worse, not from overfitting but from optimisation difficulty. The residual block outputs F(x) + x, where F is the stack of convolutions and x is the input added back before the final ReLU. The skip creates an additive identity path: gradients can flow directly back through addition without passing through F, so even if F's weights produce small gradients, the total gradient reaching earlier layers is not multiplied away. The block can also learn F = 0 to recover the identity function, something a plain layer cannot easily do. Option A misnames the phenomenon as overfitting; degradation occurs even on the training set, which rules out overfitting. Option C writes F(x) times x, which is not the residual formula; multiplication would not provide a constant gradient path. Option D correctly names the phenomenon and writes the formula but invents a false mechanism involving running means; the skip connection has nothing to do with batch normalisation's running statistics.

**12.3** A detector outputs many overlapping boxes for each object. State the correct post-processing order and explain why the two steps cannot be swapped.
- A. Confidence threshold first, then NMS; thresholding reduces the candidate set NMS must sort, and running NMS on unthresholded boxes wastes compute on near-zero-confidence noise
- B. NMS first, then confidence threshold; NMS must see all boxes including low-confidence ones to correctly pick the highest-scoring box per cluster
- C. Both steps run simultaneously inside a single sorted pass; separating them changes the result only when two boxes have identical confidence scores
- D. Confidence threshold first, then NMS; if NMS ran first it would remove the highest-confidence box for each cluster, leaving only low-confidence detections

> ✅ **A**. The correct order is confidence threshold first, then NMS. Thresholding drops all boxes whose score falls below the cutoff, which dramatically reduces the candidate pool. NMS then works on the surviving candidates, sorting them by confidence and greedily suppressing high-IoU duplicates. Running NMS on the full unthresholded output is computationally wasteful because the vast majority of anchor proposals are near-zero-confidence noise. The two steps are not interchangeable: the answer key states explicitly that they are not, because thresholding first reduces the candidates NMS must sort. Option A has the order reversed and its justification is wrong: NMS selects the highest-scoring box per cluster by definition; it does not need to see subthreshold boxes to do so. Option C is false; the steps produce different candidate sets and their order matters regardless of score ties. Option D has the correct order but a completely wrong justification: NMS keeps the highest-confidence box in each cluster and suppresses the lower ones, so running NMS first would leave the best box, not remove it.

**12.4** CLAHE is described as the 'low-light and medical-imaging workhorse.' What does it do that global histogram equalisation does not, and what risk does its clip limit cap?
- A. CLAHE equalises contrast across colour channels rather than only luminance; the clip limit prevents colour saturation artefacts in RGB images
- B. CLAHE equalises contrast in local tiles rather than globally, fixing uneven lighting that global equalisation smears; the clip limit prevents noise amplification in flat regions
- C. CLAHE applies a Gaussian blur before equalising each tile, making it robust to salt-and-pepper noise; the clip limit caps the blur kernel size
- D. CLAHE uses the HSV colour space internally so it preserves hue while stretching value; the clip limit caps the maximum value channel stretch

> ✅ **B**. Global histogram equalisation stretches the contrast of the entire image at once, which can overexpose brightly lit areas while underexposing dark ones, and it amplifies noise in flat (low-gradient) regions because it treats all pixels uniformly. CLAHE divides the image into small tiles and equalises each tile independently, so local contrast problems are fixed without corrupting well-lit neighbouring regions. The clip limit caps how steeply the histogram is stretched in each tile, which prevents noise amplification in flat patches where even small intensity variations would otherwise be magnified. Option A is wrong on both counts: CLAHE operates on a single channel (usually L in LAB or V in HSV), not all colour channels; the clip limit is not about colour saturation. Option C invents a Gaussian pre-blur step that is not part of CLAHE; CLAHE addresses contrast, not impulsive noise. Option D is false; CLAHE can be applied to any channel and does not internally convert to HSV.

**12.5** A detection prediction overlaps a 5x4 ground-truth box over a 2x4 region. The prediction area is 20. Compute IoU and state whether it passes at a 0.5 threshold.
- A. Intersection = 8, union = 20 + 8 = 28, IoU = 8/28 = 0.286; fails at 0.5
- B. Intersection = 8, union = 20 + 20 = 40, IoU = 8/40 = 0.20; fails at 0.5
- C. Intersection = 8, union = 20 + 20 minus 8 = 32, IoU = 8/32 = 0.25; fails at 0.5
- D. Intersection = 8, union = 20 + 20 minus 8 = 32, IoU = 8/32 = 0.25; passes because 0.25 rounds up to 0.5

> ✅ **C**. Intersection area = 2 x 4 = 8. Ground-truth area = 5 x 4 = 20. Prediction area = 20. Union = |G| + |P| minus |G intersection P| = 20 + 20 minus 8 = 32. IoU = 8 / 32 = 0.25. This is below the 0.5 threshold, so the detection is counted as a false positive. The worksheet answer key confirms: IoU = 0.25, it fails at 0.5. Option B incorrectly adds only the prediction area and the intersection to form the union, producing a denominator of 28; union is ground truth plus prediction minus intersection, not prediction plus intersection. Option C omits the subtraction of the intersection from the union, double-counting the overlapping region and getting a denominator of 40. Option D computes IoU correctly as 0.25 but then claims rounding makes it pass; IoU is compared to the threshold numerically, not rounded.

**12.6** A model reaches 99% training accuracy and 72% validation accuracy, and the gap widens each epoch. Diagnose the problem and give three fixes at three distinct levels, identifying which level each fix targets.
- A. Underfitting; fixes: increase model capacity (model level), use a higher learning rate (training level), remove regularisation (data level)
- B. Distribution shift; fixes: apply CLAHE pre-processing (data level), use a pretrained backbone (model level), lower the decision threshold (training level)
- C. Overfitting; fixes: raise the learning rate (training level), increase batch size (data level), and add more layers to help the model generalise better (model level)
- D. Overfitting; fixes: add augmentation or collect more data (data level), add dropout or weight decay or use a smaller model (model level), apply early stopping at the best validation epoch (training level)

> ✅ **D**. A large and widening train-val accuracy gap is the canonical signature of overfitting: the model memorises the training set and fails to generalise. The worksheet answer key lists three levels. Data level: add augmentation or collect more training examples so the model encounters more variety. Model level: add dropout, weight decay, or use a smaller model to reduce capacity. Training level: apply early stopping, halting training at the epoch with the best validation loss before the gap explodes. The answer key also notes checking for a train-val data leak. Option A diagnoses underfitting, which would show low training accuracy, not 99%; and its fixes (remove regularisation, higher LR) would worsen overfitting. Option C diagnoses distribution shift, which typically shows consistently low val accuracy without the large train-val gap; the fixes listed do not target overfitting. Option D correctly identifies overfitting but prescribes wrong fixes: raising LR worsens instability; increasing batch size changes gradient noise but does not fix generalisation; adding more layers increases capacity, which would worsen overfitting.

**12.7** What does the Lowe ratio test protect against in SIFT matching, and why does it compare to the second-best match rather than a fixed absolute threshold? What does RANSAC then remove that the ratio test missed?
- A. The ratio test protects against ambiguous matches: when best and second-best descriptors are almost equally close, the match is unreliable and rejected. A fixed threshold cannot adapt to how distinctive a given descriptor is. RANSAC then removes geometrically inconsistent matches, ones that passed the ratio test individually but do not fit a single global transform
- B. The ratio test protects against duplicate keypoints by checking that the best match is at least twice as close as any other keypoint in the same image; RANSAC then removes scale-invariant failures
- C. The ratio test protects against outlier keypoints by computing a ratio of gradient magnitudes; a fixed threshold fails when image contrast varies. RANSAC then removes duplicate matches between the same keypoint pair
- D. The ratio test protects against rotation-variant matches by dividing the best match distance by the image diagonal; RANSAC then removes matches whose scale difference exceeds a fixed tolerance

> ✅ **A**. The Lowe ratio test rejects a match when best / second-best is above about 0.75: if the two nearest descriptors in descriptor space are nearly equidistant, the correct match cannot be distinguished from the wrong one, so the match is ambiguous and discarded. A fixed absolute threshold fails because a descriptor that is distinctive (far from everything else) would be rejected if the threshold is tight, while an ambiguous descriptor could slip through if it is just under the threshold. The ratio automatically adapts to how distinctive the descriptor is. RANSAC operates on the surviving ratio-test matches and discards geometrically impossible ones: matches that individually looked fine but do not fit a consistent global homography or fundamental matrix. Option A mischaracterises the test as checking distance to other keypoints in the same image rather than to the second-best match in the target image. Option C invents a gradient-magnitude ratio and misstates what RANSAC removes. Option D invents a rotation-variance mechanism and an image-diagonal divisor; neither is part of the Lowe ratio test.

**12.8** In a 2x2 track-to-detection association problem, cost = 1 minus IoU. IoUs are: T1-D1 = 0.7, T1-D2 = 0.1, T2-D1 = 0.2, T2-D2 = 0.6. Which assignment does the Hungarian algorithm pick, and what is the total cost?
- A. T1 to D2 and T2 to D1; total cost = (1 minus 0.1) + (1 minus 0.2) = 0.9 + 0.8 = 1.7
- B. T1 to D1 and T2 to D2; total cost = (1 minus 0.7) + (1 minus 0.6) = 0.3 + 0.4 = 0.7
- C. T1 to D1 and T2 to D2; total cost = 0.7 + 0.6 = 1.3 (sum of IoUs minimised)
- D. T1 to D1 and T2 to D1; total cost = 0.3 + 0.8 = 1.1 because both tracks prefer D1 and ties are broken by track index

> ✅ **B**. Cost matrix (cost = 1 minus IoU): T1-D1 = 0.3, T1-D2 = 0.9, T2-D1 = 0.8, T2-D2 = 0.4. The Hungarian algorithm finds the minimum-total-cost one-to-one assignment. Assignment T1 to D1 and T2 to D2 gives total cost 0.3 + 0.4 = 0.7. The cross-assignment T1 to D2 and T2 to D1 gives 0.9 + 0.8 = 1.7. The Hungarian picks T1 to D1 and T2 to D2 with total cost 0.7, which is confirmed by the worksheet answer key. Option B picks the cross-assignment, which has the maximum cost (1.7) rather than the minimum. Option C sums IoU values directly rather than applying the 1 minus IoU formula to convert to costs; it also incorrectly describes the algorithm as minimising a sum of IoUs rather than a sum of costs. Option D makes a one-to-many assignment (two tracks to the same detection), which is not a valid one-to-one matching and is never produced by the Hungarian algorithm.

**12.9** A model scores well on validation but fails in production. The worksheet lists four most likely causes. Which option correctly names all four and pairs each with its diagnostic test?
- A. (1) Underfitting: check if train accuracy is also low. (2) Wrong architecture: compare to state-of-the-art benchmarks. (3) Bad augmentation: remove augmentation and recheck. (4) Hardware mismatch: run the model on the target device
- B. (1) Overfitting: check train vs val accuracy gap. (2) Distribution shift: check input statistics. (3) Class imbalance: check per-class recall. (4) Low learning rate: check gradient norms
- C. (1) Train/val data leak: re-split cleanly by source and recheck. (2) Distribution shift: compare train vs production input statistics. (3) Wrong metric hiding the failure: recompute per-class recall or PR-AUC. (4) Overfitting the small val set: cross-validate and inspect failures with Grad-CAM
- D. (1) Train/val data leak: re-split by source. (2) Distribution shift: compare statistics. (3) Class imbalance: reweight or focal loss. (4) Low model capacity: add more layers or parameters

> ✅ **C**. The worksheet answer key for Q39 lists exactly four causes and their diagnostic actions. First, train/val leak: augmented or duplicate images crossing the split inflate val scores; fix by re-splitting cleanly by source. Second, distribution shift: training distribution does not match production; compare train vs production input statistics and add a classical front-end or collect target data. Third, wrong metric hiding the failure: accuracy on an imbalanced set looks good while the rare class is missed; recompute per-class recall or PR-AUC. Fourth, overfitting the small val set: cross-validate and inspect failure cases with Grad-CAM. Option A replaces three of the four with irrelevant causes (wrong architecture, bad augmentation, hardware mismatch) that are not in the answer key. Option C correctly identifies overfitting and shift but replaces the data-leak and metric causes with class imbalance and learning rate, which are not the four root causes named in A39. Option D lists leak and shift correctly but replaces the metric and val-set causes with imbalance treatment and capacity increase, which are fixes, not the four diagnostic root causes.

**12.10** An interviewer asks: 'Walk me through how you would approach any new CV problem.' Which ordered playbook from the checkpoint's answer key is complete and correct?
- A. (1) Understand the task and the real data (imbalanced, small, occluded, shifted). (2) Start from a pretrained backbone, fine-tune. (3) Add a classical front-end for input quality and classical back-end for output cleanup. (4) Augment train only with domain-valid transforms; regularize. (5) Choose an imbalance-honest metric and tune the decision threshold. (6) Diagnose failures with train/val curves and the confusion matrix, then fix at the cheapest level. (7) Name the failure no configuration fixes
- B. (1) Choose the best deep architecture. (2) Train from scratch on all available data. (3) Evaluate on accuracy. (4) Deploy with the default threshold. (5) Collect more data if performance is low
- C. (1) Understand the task. (2) Fine-tune a pretrained model. (3) Add augmentation. (4) Report accuracy. (5) Deploy
- D. (1) Understand the task and data. (2) Train from scratch with a large ResNet. (3) Augment train and validation sets. (4) Report mAP. (5) Tune hyperparameters until val loss stops improving

> ✅ **A**. The worksheet answer key for Q42 gives a seven-step playbook that synthesises the full first half of the course. Step 1 (understand task and real data) anchors everything; step 2 (pretrained backbone) reflects WS6; step 3 (classical front-end and back-end) is the hybrid-pipeline thread; step 4 (train-only augmentation, regularisation) is WS5 and WS11; step 5 (imbalance-honest metric and threshold) is WS7 and WS11; step 6 (diagnose with curves and confusion matrix, fix cheapest first) is the four-level hierarchy from WS11; step 7 (name what no configuration fixes) is the deployment honesty introduced in WS12. Option A omits the hybrid-pipeline principle, pretrained weights, honest metric, and diagnostic steps; it describes a naive from-scratch approach. Option C is a compressed version that skips the hybrid pipeline, the metric choice, and the diagnostic loop; it also omits the deployment honesty step. Option D augments both train and validation (violating the train-only rule from WS11) and trains from scratch with a large ResNet (violating the pretrained-backbone principle).

**12.11** U-Net and ResNet both use skip connections, but they differ in operation and purpose. Which statement correctly contrasts them on both dimensions?
- A. Both concatenate tensors from earlier to later layers; ResNet does so for spatial detail and U-Net does so to prevent vanishing gradients
- B. U-Net adds the input element-wise to prevent gradient vanishing; ResNet concatenates multi-scale feature maps to improve spatial resolution
- C. Both add the input element-wise; U-Net targets gradient flow while ResNet targets spatial resolution recovery
- D. ResNet adds the input tensor element-wise at the same resolution to keep gradients flowing during training; U-Net concatenates high-resolution encoder maps to lower-resolution decoder stages to recover spatial detail for precise localisation

> ✅ **D**. ResNet skip connections add the block input to the block output element-wise (F(x) + x) at the same spatial resolution. The purpose is to keep gradients flowing back through very deep networks during training (addressing the degradation problem). U-Net skip connections concatenate the encoder's feature map from a given resolution stage to the decoder's feature map at the same resolution, creating a wider tensor. The purpose is to bring high-resolution spatial detail (edges, boundaries) back to the decoder, which has discarded it through pooling. The operations are different (add vs concatenate) and the purposes are different (train deeper vs localise sharper). Option A reverses the purposes: concatenation is U-Net's operation, and it is for spatial detail; ResNet's element-wise addition is for gradient flow. Option C swaps both: U-Net concatenates and ResNet adds, not the other way. Option D states both add element-wise, which is correct for ResNet but wrong for U-Net.

**12.12** Every detected car has two bounding boxes; the model and confidence threshold are correct. What is misconfigured, and in which direction? When would you switch from hard NMS to Soft-NMS, and what does an FPN add over a single feature map?
- A. The confidence threshold is too low; raise it. Switch to Soft-NMS when objects are very small. FPN removes the need for NMS by predicting one box per scale level
- B. The NMS IoU threshold is too low, so valid detections are being merged; raise it. Switch to Soft-NMS for real-time pipelines because it is faster than hard NMS. FPN doubles the number of anchor boxes per location
- C. The NMS IoU threshold is too high, so near-duplicate boxes are not suppressed; lower it. Switch to Soft-NMS when true distinct objects overlap heavily (crowds), so hard NMS would delete a real neighbour. FPN adds multi-scale feature maps so small objects are found at high-resolution levels and large ones at coarse levels
- D. The confidence threshold is too high, causing duplicates to survive; lower it. Switch to Soft-NMS for medical imaging where precision matters more than recall. FPN provides attention weights across feature scales

> ✅ **C**. Two boxes per car means NMS is not suppressing the duplicate box. NMS suppresses a box when its IoU with the best box exceeds the NMS threshold. If the threshold is too high, near-duplicate boxes have an IoU below it and survive. The fix is to lower the NMS IoU threshold. The answer key states: 'NMS IoU threshold is too high; lower it.' Soft-NMS is used when true distinct objects (not duplicates) genuinely overlap, for example in crowds or dense scenes. Hard NMS would delete a real neighbour because its IoU with the top box is high; Soft-NMS decays the confidence of nearby boxes rather than deleting them. An FPN attaches lateral connections at multiple backbone resolution levels, providing feature maps at different scales so small objects are detected on fine (high-resolution) maps and large objects on coarse ones. Option A misidentifies the lever (confidence threshold, not NMS threshold) and invents a false relationship between Soft-NMS and object size. FPN does not eliminate NMS. Option C reverses the NMS threshold direction (should lower, not raise) and gives a false speed claim; Soft-NMS is slightly slower than hard NMS. Option D again targets the confidence threshold and invents false claims about Soft-NMS use cases and FPN attention.

**12.13** One idea runs through detection, tracking, segmentation, and descriptor matching across this course. Name it, and correctly identify all four of its appearances in the order the course introduced them.
- A. The encoder-decoder idea: appeared in U-Net (WS10), ResNet (WS6), YOLO (WS8), and ByteTrack (WS9)
- B. The cost-matrix / nearest-match idea: shredder strip matching (WS1), SIFT and ORB descriptor matching (WS4), track-to-detection association with the Hungarian algorithm (WS9), and DETR's Hungarian matching loss (WS10 carry forward)
- C. The hybrid-pipeline idea: classical front-end with CLAHE (WS2), Canny edge detection (WS3), RANSAC outlier removal (WS4), and morphological post-processing (WS10)
- D. The cost-matrix idea: IoU as a detection metric (WS7), NMS box suppression (WS8), ByteTrack association (WS9), and Dice score computation (WS10)

> ✅ **B**. The answer key for Q40 names the cost-matrix or nearest-match idea and gives four appearances. First: the shredder opener in WS1, where strips are matched by minimising an edge-difference cost (SSD). Second: SIFT and ORB descriptor matching in WS4, where each keypoint is matched to its nearest neighbour in descriptor space. Third: track-to-detection association in WS9, where a cost matrix (cost = 1 minus IoU) is solved with the Hungarian algorithm (ByteTrack, DeepSORT). Fourth: DETR's Hungarian matching inside the training loss (WS10 carry-forward), where predictions are assigned to ground-truth objects by minimising an assignment cost. Option A names the encoder-decoder idea, which is a real thread but not the one with four appearances across WS1, WS4, WS9, and WS10. Option C names the hybrid-pipeline idea, also real, but the worksheet assigns it a different set of appearances. Option D uses the correct label but fills in four wrong appearances: IoU as a metric, NMS, and Dice are not assignment problems; only ByteTrack is correct.

**12.14** Batch normalisation behaves differently at train time versus test time. State the difference and why model.eval() must be called before inference. Then state when AdamW is the safer default over SGD with momentum.
- A. At train time BN uses population statistics computed once on the full training set; at test time it uses the current mini-batch mean and variance. model.eval() switches to train mode. AdamW is better for CNNs trained from scratch; SGD is better for fine-tuning and transformers
- B. At train time BN is disabled to preserve gradient flow; at test time it normalises each sample independently. model.eval() disables dropout only; BN behaviour does not change. AdamW and SGD are interchangeable as long as the learning rate is tuned correctly
- C. At train time BN normalises per layer output; at test time it is skipped entirely to avoid information leakage from the test set. model.eval() removes BN from the computation graph. AdamW is always superior to SGD regardless of task
- D. At train time BN normalises using the current mini-batch mean and variance while accumulating running averages; at test time it uses the stored running statistics, so predictions are deterministic per sample. model.eval() activates this switch. AdamW converges faster with less tuning and is the safer default for fine-tuning and transformers; SGD with momentum often generalises slightly better for final CNN training

> ✅ **D**. During training, batch normalisation computes mean and variance from the current mini-batch and uses them to normalise; simultaneously it accumulates running (exponential moving) averages. During inference, it switches to the stored running statistics, making each prediction deterministic and independent of whatever other samples happen to be in the batch. model.eval() is the call that triggers this switch (and also disables dropout). Without it, test predictions depend on the mini-batch composition and vary run to run. The answer key states: SGD with momentum often generalises slightly better for final CNN training; AdamW converges faster with less tuning and is the safer default for fine-tuning and transformers. Option A reverses train and test behaviour entirely. Option C is wrong on all three counts: BN is active at train time, model.eval() affects both BN and dropout, and AdamW/SGD are not interchangeable without consequence. Option D is wrong on three counts: BN is not skipped at test time, it is not removed from the graph, and AdamW is not universally superior.

**12.15** Design the hybrid pipeline for smart surveillance that detects and tracks people and vehicles across night, fog, and yellow-light conditions, flags loiterers, and names one failure no configuration fixes. Which option matches the worksheet answer key?
- A. Pre (classical): colour-space normalisation plus CLAHE for night/fog/yellow-light; bilateral denoise. Core (learned): YOLO fine-tuned on a labelled subset of the actual conditions. Post (classical): confidence threshold then NMS; raise NMS IoU or use Soft-NMS for crowds. Temporal: ByteTrack to assign IDs and time loitering duration. Metric: mAP@0.5 and per-class recall for detection, MOTA and ID-switch count for tracking. Unfixable: a class or condition entirely absent from the fine-tuning data, or total occlusion in every frame
- B. Pre: greyscale conversion only. Core: train YOLO from scratch on night images. Post: hard NMS with default threshold. Temporal: frame differencing to count unique objects. Metric: pixel accuracy. Unfixable: low GPU memory
- C. Pre: CLAHE. Core: Faster R-CNN trained from scratch. Post: Dice score thresholding. Temporal: none needed because detection is per frame. Metric: F1. Unfixable: weather variation
- D. Pre: CLAHE plus Gaussian blur. Core: U-Net for semantic segmentation of people pixels. Post: morphological closing to clean the mask. Temporal: connected-component labelling frame by frame. Metric: Dice. Unfixable: occlusion

> ✅ **A**. The worksheet answer key for Q37 gives a complete hybrid pipeline with five named stages. Pre (classical): colour-space normalise plus CLAHE on L or V for night/fog/yellow-light, bilateral denoise. Core (learned): a detector fine-tuned on the actual conditions, not trained from scratch. Post (classical): confidence threshold then NMS; Soft-NMS or raised IoU threshold for crowd scenes. Temporal: ByteTrack assigns stable IDs so loitering duration can be timed. Metrics: mAP@0.5 and per-class recall for detection quality; MOTA and ID-switch count for tracking quality. Unfixable: a class or condition not in the fine-tuning data, or a target fully occluded every frame; only collecting that data fixes it. Option A trains from scratch (wrong), uses pixel accuracy (wrong for detection), and uses frame differencing instead of tracking. Option C uses Dice thresholding (a segmentation metric, not a detection post-processing step), omits temporal tracking, and names weather as unfixable without the nuance that CLAHE addresses it partially. Option D chooses U-Net semantic segmentation instead of a detector, which cannot provide per-object IDs for loitering analysis.


## Lecture 13 (15 MCQs)

**13.1** A CNN uses 3x3 convolutions throughout. Roughly how many layers are needed before a pixel can directly influence another pixel 20 positions away, and why does a single attention layer not have this limitation?
- A. About 10 layers, because each 3x3 conv extends the receptive field by 3 pixels per side; attention shares this limitation but resolves it by using larger kernels
- B. About 20 layers, because each 3x3 conv extends reach by 1 pixel per layer; attention avoids this by using depthwise separable convolutions that cover the full image in one pass
- C. About 7 layers, because each 3x3 conv triples the receptive field; attention avoids this by storing global feature maps in a lookup table
- D. About 10 layers, because each 3x3 conv extends the receptive field by roughly 2 pixels per layer, so 20 pixels of reach requires roughly 10 stacked layers; in one attention layer every token computes a relationship with every other token directly, so global reach is available from layer 1

> ✅ **D**. The worksheet states the hint explicitly: the receptive field grows by about 2 pixels per 3x3 layer. To reach a pixel 20 positions away requires roughly 10 stacked convolutional layers of wasted depth just to widen the view. Attention removes this constraint entirely: in one self-attention layer every token (patch or position) computes a dot-product relationship with every other token simultaneously, so global context is available from the very first layer without accumulating depth. The worksheet key insight states: 'Convolution is local by construction, so global relationships cost depth. Attention is global by construction.' Option A states '10 layers' correctly but then invents a false mechanism where attention uses larger kernels; attention does not use convolution kernels at all. Option C overstates the per-layer growth as 1 pixel (it is about 2) and attributes the attention advantage to depthwise separable convolutions, which are a CNN variant and unrelated to attention. Option D gives the wrong layer count (field grows by about 2, not by a factor of 3) and invents a lookup-table mechanism.

**13.2** In scaled dot-product attention, each token produces three vectors. Match each to its role: Query, Key, and Value.
- A. Query = the content a token contributes if selected; Key = what a token is looking for; Value = what each token offers for matching
- B. Query = what each token offers for matching; Key = the content a token contributes if selected; Value = what this token is looking for
- C. Query = what this token is looking for; Key = what each token offers for matching against queries; Value = the content each token contributes if matched
- D. Query = the softmax weight assigned to this token; Key = the raw dot-product score before scaling; Value = the scaled score after dividing by sqrt(d_k)

> ✅ **C**. The worksheet defines the three vectors precisely: Query (Q) is what this token is looking for; Key (K) is what each token offers, for matching against queries; Value (V) is the content each token contributes if matched. The attention mechanism dots the query against every key to score how well each key matches what the query is looking for, then takes a weighted sum of values. Option A swaps Query and Value: Query is 'what I am looking for', not 'the content I contribute'. Option C rotates all three roles incorrectly. Option D replaces the three learned projection vectors with scalar quantities (softmax weight, raw score, scaled score) from a later step of the computation; Q, K, and V are dense vectors produced by linear projections, not scalars.

**13.3** Scaled dot-product attention divides every raw score by the square root of d_k before applying softmax. What problem does this scaling solve?
- A. It normalises the scores to sum to 1, replacing the need for a separate softmax operation and reducing computation
- B. As d_k grows, dot products grow proportionally because they sum d_k terms; large scores push softmax toward a one-hot spike that kills the gradient and stops learning; dividing by sqrt(d_k) brings scores back to a range where softmax stays soft and gradients flow
- C. It prevents the keys and queries from becoming orthogonal during training, which would make all dot products zero and collapse the attention weights
- D. It converts the dot-product similarity from cosine similarity to L2 distance, making the matching more robust to scale differences between tokens

> ✅ **B**. A dot product sums d_k individual products, so its expected magnitude grows with d_k. At large d_k (for example 64), the raw scores can be very large even for semantically similar query-key pairs. Large inputs to softmax cause it to saturate toward a one-hot distribution where one token gets weight approximately 1 and all others get approximately 0. In this saturated regime the gradient of softmax is near zero and training stalls. Dividing by sqrt(d_k) rescales the scores back to a manageable range regardless of dimension, keeping softmax soft and gradients healthy. The worksheet shows this numerically: scaled scores [2, 0, 1] give soft weights [0.67, 0.09, 0.24], while unscaled scores [16, 0, 8] give [0.9997, 0, 0.0003]. Option A is false; dividing by sqrt(d_k) does not make scores sum to 1 and does not replace softmax. Option C invents an orthogonality problem; the scaling has nothing to do with preventing orthogonal keys and queries. Option D confuses the motivation; the scaling is about gradient stability, not about converting to L2 distance.

**13.4** A 224x224 RGB image is processed by a ViT with 16x16 patches. How many patches are there, what is the flattened length of each patch vector, and what is the total sequence length fed into the transformer encoder?
- A. 196 patches; flattened length = 16x16x3 = 768; sequence length = 197 (196 patch tokens plus 1 CLS token)
- B. 196 patches; flattened length = 16x16 = 256; sequence length = 196
- C. 224 patches; flattened length = 16x16x3 = 768; sequence length = 225
- D. 196 patches; flattened length = 16x16x3 = 768; sequence length = 196 because the CLS token replaces one patch token

> ✅ **A**. Patches per side = 224 / 16 = 14. Total patches = 14 x 14 = 196. Each patch is 16 x 16 pixels with 3 colour channels, so the flattened vector is 16 x 16 x 3 = 768 values. The CLS token is prepended as one additional learnable token, so the sequence length entering the encoder is 196 + 1 = 197. This is the worked example in the worksheet. Option A uses only 2 channels (missing the RGB factor of 3) and forgets the CLS token in the sequence length. Option C confuses patches per side with total patches (it takes 224/16 = 14 per side but then says 224 patches total instead of 14 x 14 = 196). Option D correctly computes patches and flattened length but claims the CLS token replaces a patch token; the CLS token is prepended, adding to the sequence, not substituting for any patch.

**13.5** A hospital has 3,000 labelled chest X-rays and wants the best classifier. A colleague proposes training ViT-Large from scratch. What single ViT property makes this plan fail at this data size, and what should be done instead?
- A. ViT processes images as sequences, which makes inference slower than CNN; use a CNN instead for real-time clinical deployment
- B. ViT uses global self-attention, which causes it to overfit to background patches rather than the lesion; apply random crop augmentation to suppress background tokens before training
- C. ViT has almost no inductive bias about image structure, so it must learn locality and translation equivariance from data itself; 3,000 images is far too few for this; fine-tune a large pretrained ViT or use a pretrained CNN instead
- D. ViT requires square images of exactly 224x224 pixels and chest X-rays are rectangular; resize and pad the images before using any transformer-based model

> ✅ **C**. A CNN has locality and translation equivariance baked into its convolution kernel: nearby pixels are assumed to relate, and features are assumed to look the same wherever they appear. These are strong, correct priors for natural images that allow CNNs to learn efficiently from limited data. A ViT has almost none of this; the only spatial prior is the learned position embeddings. A ViT must learn image structure from data itself, which requires either a very large dataset or large-scale pretraining. With 3,000 images, a ViT trained from scratch loses badly to a fine-tuned CNN or a fine-tuned pretrained ViT. The worksheet states: 'A ViT trained from scratch on a few thousand images will lose to a fine-tuned CNN every time.' Option A conflates inference latency with training data efficiency; the stated problem is accuracy, not speed. Option C invents a background-overfit mechanism; ViT's attention on background patches is a real phenomenon but is not the reason the from-scratch plan fails at 3,000 images. Option D is a practical concern but is not the property that causes the plan to fail; ViT can handle non-square inputs with appropriate resizing.

**13.6** In a single-head attention computation with d_k = 4 and scale = sqrt(4) = 2, query q = [2,0,0,0], keys k1 = [2,0,0,0] and k2 = [1,0,0,0], values v1 = [1,0] and v2 = [0,1]. Given e^2 = 7.39 and e^1 = 2.72, compute the raw scores, scaled scores, softmax weights, and weighted-sum output.
- A. Raw scores: [4, 2]; scaled: [4, 2]; softmax: [7.39/(7.39+2.72), 2.72/(7.39+2.72)] = [0.731, 0.269]; output: [0.731, 0.269]
- B. Raw scores: [2, 1]; scaled: [1, 0.5]; softmax: [0.5, 0.5]; output: 0.5 x [1,0] + 0.5 x [0,1] = [0.5, 0.5]
- C. Raw scores: [4, 2]; scaled: [2, 1]; softmax: [0.5, 0.5]; output: 0.5 x [1,0] + 0.5 x [0,1] = [0.5, 0.5]
- D. Raw scores: [4, 2]; scaled: [2, 1]; softmax: [7.39/(7.39+2.72), 2.72/(7.39+2.72)] = [0.731, 0.269]; output: 0.731 x [1,0] + 0.269 x [0,1] = [0.731, 0.269]

> ✅ **D**. Step 1 (Score): dot q with each key. q . k1 = 2x2 + 0 + 0 + 0 = 4. q . k2 = 2x1 + 0 + 0 + 0 = 2. Raw scores = [4, 2]. Step 2 (Scale): divide by sqrt(d_k) = sqrt(4) = 2. Scaled scores = [2, 1]. Step 3 (Softmax): exp(2) / (exp(2) + exp(1)) = 7.39 / (7.39 + 2.72) = 7.39 / 10.11 = 0.731. exp(1) / 10.11 = 2.72 / 10.11 = 0.269. Weights = [0.731, 0.269]. Step 4 (Output): 0.731 x [1,0] + 0.269 x [0,1] = [0.731, 0.269]. Option A skips the scaling step entirely (scaled = raw), so the softmax input is wrong even though the softmax values happen to look plausible. Option C computes raw scores as dot products divided by 2 before the explicit scaling step, effectively applying scale twice, giving [1, 0.5]; the softmax of [1, 0.5] is not [0.5, 0.5]. Option D correctly computes raw scores [4,2] and scaled scores [2,1] but then applies softmax incorrectly as [0.5, 0.5]; softmax([2,1]) = [0.731, 0.269], not a uniform distribution.

**13.7** A ViT is fed its patch tokens in a randomly scrambled order, and the positional encodings are not added. Does the class prediction change, and why?
- A. Yes; shuffling the input changes the attention scores because the linear patch-embedding layer is position-sensitive and produces different vectors for the same patch depending on where in the sequence it appears
- B. No; attention is order-invariant, so the CLS token accumulates the same weighted blend of value vectors regardless of the input order; the prediction is identical
- C. No; the CLS token is prepended after positional encodings are added, so it retains its position information even when the patch tokens are shuffled
- D. Yes; without positional encodings, the layer normalisation before each attention block uses the input order to compute running statistics, so shuffling changes the normalisation and therefore the output

> ✅ **B**. Self-attention computes a weighted sum over value vectors where the weights depend only on dot products between queries and keys. Because addition is commutative and summation is order-independent, the same set of tokens in any order produces the same weighted sum. Without positional encodings there is no information about where a patch came from, so attention cannot distinguish 'patch from top-left' from 'patch from bottom-right'. The final CLS representation is a weighted blend of the same value vectors regardless of order; the class prediction does not change. This is precisely why positional encodings are added: to inject order information that attention throws away by design. The worksheet practice P2 asks this directly. Option B claims the patch-embedding layer is position-sensitive; it is not. The same linear layer is applied to every patch independently; its output depends only on the patch pixel values, not its position in the sequence. Option C confuses when the CLS token is added; it is prepended before positional encodings are added and has its own positional encoding; shuffling the other tokens still changes their relative encodings if those were present. Option D invents a false mechanism where layer normalisation uses input order; LayerNorm normalises across feature dimensions of each token independently and is fully order-invariant.

**13.8** A transformer uses multi-head attention with H = 8 heads and model dimension D = 512. What is d_k per head, and what does using multiple heads provide that a single head with the full D-dimensional Q, K, V cannot?
- A. d_k = 64; each head learns a different relationship type simultaneously (for example one head tracks local texture, another tracks long-range structure); the outputs are concatenated and projected, giving the model a richer joint representation than a single head can capture
- B. d_k = 512; multiple heads reduce memory by processing each head on a separate GPU core in parallel, but learn the same relationships as a single full-dimension head
- C. d_k = 64; multiple heads force the model to use only 64-dimensional representations, reducing overfitting on small datasets
- D. d_k = 512 / 8 = 64; multiple heads each attend to the same relationship but from slightly different random initialisations, providing an ensemble effect that averages out noise

> ✅ **A**. With D = 512 and H = 8 heads, d_k per head = 512 / 8 = 64. Each head runs its own independent attention computation with its own learned Q, K, V projection matrices. Because the heads are independently parameterised, each can learn to attend to a different type of relationship: spatial proximity, semantic similarity, long-range structure, and so on simultaneously. The head outputs are concatenated and linearly projected back to dimension D. A single head with d_k = 512 can only represent one blended pattern at a time; multiple heads each at d_k = 64 learn several distinct relationship types in parallel and combine them. The worksheet key insight: 'Multi-head attention learns several relationships at once.' Option A gives d_k = 512, which is the full model dimension with no split across heads; the split is the whole point of multi-head attention. It also frames the benefit as parallelism rather than representational diversity. Option C gets d_k right but misframes the benefit as regularisation; the point is representational richness, not overfitting reduction. Option D gets d_k right but describes an ensemble of identical relationships from different initialisations; heads converge on different relationships, not the same one with noise.

**13.9** A medical-imaging research team has access to 500,000 labelled pathology slides and is choosing between a CNN (ResNet-50) and a ViT (ViT-Base). A second team has only 2,000 labelled slides. Which architecture should each team prefer, and why does the decision flip?
- A. Both teams should use CNN; ViT is only useful for natural-language tasks and does not transfer well to medical images regardless of dataset size
- B. Team with 500k: CNN, because larger datasets reduce overfitting and CNN's inductive bias still applies at scale; Team with 2k: ViT, because its global attention can find rare pathological patterns in a small set
- C. Team with 500k: ViT, because at large data scale ViT can learn better-than-hand-coded spatial structure and outperforms CNN; Team with 2k: CNN or fine-tuned pretrained ViT, because CNN's built-in locality and translation equivariance let it learn well from limited data while a ViT trained from scratch would need far more data to discover the same structure
- D. Both teams should use ViT; the inductive bias of CNN is a disadvantage at all data scales because it limits the model to local features and prevents it from learning global pathological patterns in slides

> ✅ **C**. The worksheet's ViT vs CNN table and Part 5 argument are explicit. CNN has built-in locality and translation equivariance priors that are 'strong, correct priors about images.' These allow CNNs to learn efficiently from limited data. A ViT has almost no spatial inductive bias and must learn image structure from the data itself. At small data scales (2,000 images) CNN wins because its priors substitute for missing data. At large scale (500,000 images) the ViT can learn better-than-hand-coded structure and overtakes the CNN; the crossover happens when there is enough data for ViT to discover what convolution assumed for free. The table's 'best when' row: CNN = limited data, edge, real-time; ViT = large data or strong pretraining. Option A is wrong; ViT transfers well to medical imaging and is state-of-the-art on pathology benchmarks with sufficient data. Option C reverses the decision: CNN does not dominate at large scale and ViT does not have an advantage at small data trained from scratch. Option D incorrectly frames CNN's inductive bias as a disadvantage at all scales; the bias is helpful, not limiting, when data is scarce.

**13.10** A ViT currently uses 16x16 patches on a 384x384 image. A researcher proposes switching to 8x8 patches to improve accuracy. How does the token count change, and what does this do to the attention computation cost?
- A. Token count doubles from 576 to 1152; attention cost doubles because it scales linearly with the number of tokens
- B. Token count quadruples from 576 to 2304 (plus CLS); attention cost increases by a factor of 16 because attention cost scales with the square of the number of tokens
- C. Token count quadruples from 576 to 2304 (plus CLS); attention cost quadruples with it because cost scales linearly with token count
- D. Token count doubles from 576 to 1152 (plus CLS); attention cost increases by a factor of 4 because cost scales with the square of token count

> ✅ **B**. At 16x16 patches on a 384x384 image: patches per side = 384/16 = 24, total patches = 24x24 = 576. At 8x8 patches: patches per side = 384/8 = 48, total patches = 48x48 = 2304. The token count quadruples (576 to 2304). Attention computes dot products between every pair of tokens, so cost scales as O(N^2) where N is the token count. Quadrupling N multiplies cost by 4^2 = 16. The worksheet reflect question states this explicitly: 'attention cost grows with the square of the token count.' Smaller patches give finer-grained tokens and improve accuracy but are extremely expensive. Option A says token count doubles; halving the patch side length (16 to 8) means four times as many patches per dimension, giving 4x patches total, not 2x. Option B gets the token count right (quadruples) but claims cost scales linearly; attention is O(N^2), not O(N). Option D says token count doubles (wrong for halved patch size) and then applies the O(N^2) rule to the wrong base count.

**13.11** What is the role of the [CLS] token in a Vision Transformer, and what makes it suitable for reading out the image-level class prediction?
- A. The CLS token is a fixed all-zeros vector prepended to suppress noise patches; the classifier reads it because zeros do not distort the output
- B. The CLS token is the patch token with the highest attention weight after the final encoder layer; selecting the maximum-attention patch gives the most discriminative region for classification
- C. The CLS token is a randomly initialised token appended after all patch tokens; it collects residual information that the patch tokens did not use
- D. The CLS token is one extra learnable token prepended to the sequence; because it attends to every other patch token at every encoder layer, its final state is a summary of the whole image that the MLP head reads to produce the class

> ✅ **D**. The CLS token is a learnable vector prepended before any patch tokens. During every transformer encoder layer it participates in self-attention alongside all patch tokens and can therefore attend to any patch. By the final encoder layer its state has aggregated information from every patch in the image, making it a global summary of the image content. The MLP head reads only this final CLS vector to produce the class logits. The worksheet states: 'its final state is what the classifier reads.' Option A is wrong on two counts: the CLS token is learnable (not fixed zeros), and its suitability comes from its global attention, not from a zero value. Option C confuses the CLS token with a patch selection mechanism; the CLS token is a separate prepended token, not the highest-scoring patch. Option D has the position wrong (it is prepended, not appended) and invents a 'residual information' role that is not how attention works.

**13.12** A transformer encoder block contains four named components. Which option lists them correctly and gives the purpose of the LayerNorm placement?
- A. Multi-head self-attention with residual add and LayerNorm, then a feed-forward MLP with residual add and LayerNorm; LayerNorm normalises each token's features independently and makes the block trainable when stacked deep, in place of batch normalisation which depends on batch size
- B. Multi-head self-attention, feed-forward MLP, batch normalisation, and dropout; batch normalisation uses the mini-batch mean to stabilise activations across layers
- C. Scaled dot-product attention, positional encoding injection, feed-forward MLP, and softmax output; positional encodings are injected at each block to refresh position information that attention discards
- D. Multi-head self-attention, cross-attention to the CLS token, feed-forward MLP, and LayerNorm; cross-attention ensures the CLS token sees every patch at every layer

> ✅ **A**. The transformer encoder block has two sub-layers, each wrapped with a residual connection and a LayerNorm. The first sub-layer is multi-head self-attention; the second is a position-wise feed-forward MLP. LayerNorm normalises each token's feature vector independently across the feature dimension, not across the batch. This makes it suitable for transformers where batch size can be small and sequence length varies, unlike batch normalisation which depends on batch statistics. The worksheet takeaway: 'A transformer block is multi-head self-attention and a feed-forward layer, each with a residual add and a LayerNorm.' The residual connections apply the WS6 skip idea (gradient flow). Option A replaces LayerNorm with batch normalisation and adds dropout; transformers use LayerNorm, not batch normalisation. Option C inserts positional encoding injection at every block; positional encodings are added once before the encoder, not at each block. Option D invents cross-attention to the CLS token; all tokens including CLS participate in standard self-attention with each other, not in a separate cross-attention mechanism.

**13.13** The worksheet frames attention as the fifth appearance of the matching idea that runs through this course, with the key difference that attention returns a weighted blend instead of a single winner. Which statement correctly identifies how attention's soft matching differs from the Hungarian matching used in ByteTrack?
- A. They are mechanically identical; attention and the Hungarian algorithm both minimise an assignment cost and return the one-to-one mapping that does so
- B. The Hungarian algorithm uses cosine similarity while attention uses L2 distance; the difference is purely the distance metric, and both return a blend of candidates
- C. Both use dot-product scores to rank candidates, but the Hungarian algorithm picks one winner per query and is not differentiable; attention takes a softmax-weighted blend of all values and is differentiable, making it trainable end-to-end
- D. Attention is the same as nearest-neighbour matching but adds a temperature parameter; when temperature equals zero it becomes identical to Hungarian matching

> ✅ **C**. The worksheet explicitly names the contrast. The Hungarian algorithm (ByteTrack, WS9) solves a linear assignment problem and returns one winner per track: a hard, discrete assignment. This is not differentiable through the assignment step, so it cannot be used as a loss function directly. Attention replaces the hard pick with a softmax-weighted blend: every value vector gets a weight proportional to how well its key matched the query, and the output is a continuous weighted sum. Softmax is differentiable, so gradients flow back through the attention weights to the query, key, and value projections. This is what makes transformers trainable end-to-end. The worksheet states: 'A hard matcher (Hungarian) would return v1 alone; attention returns the softened blend, and that softness is what makes it differentiable and trainable.' Option A is wrong; they are mechanically different in precisely this respect. Option C is wrong; both use dot products (not L2 distance for attention or cosine for Hungarian), and the Hungarian algorithm does not return a blend. Option D invents a temperature parameter and a limit equivalence that is not described in the worksheet.

**13.14** A 384x384 RGB image is processed by a ViT with 32x32 patches. Compute the number of patches, the flattened patch vector length, and the full sequence length including the CLS token.
- A. 144 patches; flattened length = 32x32 = 1024; sequence length = 145
- B. 144 patches; flattened length = 32x32x3 = 3072; sequence length = 145
- C. 144 patches; flattened length = 32x32x3 = 3072; sequence length = 144
- D. 192 patches; flattened length = 32x32x3 = 3072; sequence length = 193

> ✅ **B**. Patches per side = 384 / 32 = 12. Total patches = 12 x 12 = 144. Flattened patch length = 32 x 32 x 3 (RGB channels) = 3072. Sequence length = 144 patch tokens + 1 CLS token = 145. This is the Practice P3 computation from the worksheet. Option A omits the RGB factor of 3 in the flattened length (uses 32x32 = 1024 instead of 32x32x3 = 3072) but gets the patch count and sequence length right. Option B correctly computes patches and flattened length but states sequence length as 144, forgetting to add the CLS token. Option D computes patches per side as 384/32 = 12 but then writes 192 patches, which is 12 x 16, an arithmetic error.

**13.15** A colleague summarises the ViT pipeline as: 'flatten patches, run through convolutional layers, apply global average pooling, read the pooled vector.' Identify every step that is wrong, and state the correct six-step ViT pipeline.
- A. The convolutional layers and global average pooling are both wrong. Correct pipeline: (1) patchify the image into fixed-size patches, (2) flatten each patch and linearly embed it as a token, (3) prepend a learnable CLS token, (4) add positional encodings, (5) run through L transformer encoder blocks where every patch attends to every other, (6) read the final CLS token through an MLP head to get the class
- B. Only the pooling step is wrong; ViT uses max pooling instead of average pooling. Correct pipeline: flatten patches, CNN encoder, max pooling, MLP head
- C. Only the convolutional layers are wrong; global average pooling is correct because the CLS token is the average of all patch embeddings. Correct pipeline: patchify, linear embed, add CLS as average, add positions, transformer encoder, MLP head
- D. All steps are wrong. Correct pipeline: convert to greyscale, divide into non-overlapping windows, apply window-level self-attention, read the centre window's output as the class

> ✅ **A**. The colleague's pipeline has two fundamental errors. First, 'convolutional layers' is wrong: ViT replaces the CNN encoder entirely with a transformer encoder consisting of multi-head self-attention and feed-forward MLP blocks. The only image-specific learned step is the single shared linear patch embedding. Second, 'global average pooling' is wrong: ViT reads the final state of the CLS token, a dedicated learnable token that gathers a global summary by attending to all patches, not by averaging feature maps. The correct six-step pipeline from the worksheet: (1) patchify, (2) flatten and linearly embed each patch into a token, (3) prepend the CLS token, (4) add positional encodings, (5) run L transformer encoder blocks, (6) read the CLS token through the MLP head. Option A only flags the pooling type (average vs max) and still includes CNN layers, missing the more fundamental error. Option C incorrectly states that the CLS token is the average of patch embeddings; the CLS token is a separate learnable parameter initialised independently, not computed as an average. Option D introduces greyscale conversion and window-level self-attention; ViT uses RGB patches and full global self-attention, not windowed attention (that is Swin Transformer).


## Lecture 14 (10 MCQs)

**14.1** A foundation model trains on 5 billion images. Labeling each image takes 10 seconds. Roughly how many years would hand-labeling take, and what does this force the training strategy to be?
- A. About 500 years; the model must use semi-supervised learning with a small labelled seed set to bootstrap labels for the rest
- B. About 160 years; the team should crowdsource labels on a platform like Mechanical Turk to reduce wall-clock time to a manageable level
- C. About 1,600 years; hand-labeling is impossible at this scale, so supervision must come from the data itself through self-supervised learning where a pretext task hides part of the input and trains the model to recover it
- D. About 1,600 years; the solution is to use active learning so the model labels easy images itself and humans only label the hard ones

> ✅ **C**. 5 billion images x 10 seconds each = 5 x 10^10 seconds. One year is approximately 3.15 x 10^7 seconds. 5 x 10^10 / 3.15 x 10^7 is approximately 1,587, roughly 1,600 years. The worksheet states this explicitly as the labeling bottleneck that forces self-supervised learning: a pretext task hides part of the input and the model learns by recovering it, so no human labels are needed. Option A gives the wrong order of magnitude (500 vs 1,600) and proposes semi-supervised learning, which still requires some labels. Option C gives 160 years (off by a factor of 10) and proposes crowdsourcing, which does not scale to billions of images. Option D gives the correct time but misidentifies the solution as active learning; active learning still requires human annotators and cannot scale to billions of images.

**14.2** The worksheet names three pretext-task families for self-supervised pretraining. Which option correctly matches each family to the capability it produces?
- A. Masked modeling (MAE): strong features for fine-tuning especially at the pixel level; contrastive image-text (CLIP): zero-shot and retrieval via aligned image-text space; self-distillation (DINO): dense features for segmentation and retrieval
- B. Masked modeling (MAE): zero-shot text-guided recognition; contrastive image-text (CLIP): dense per-pixel features for segmentation; self-distillation (DINO): masked-patch reconstruction
- C. Masked modeling (MAE): zero-shot recognition from text prompts; contrastive image-text (CLIP): dense features via patch reconstruction; self-distillation (DINO): contrastive training with negative pairs
- D. All three families produce the same general-purpose features; the difference is only compute cost, with MAE cheapest and CLIP most expensive

> ✅ **A**. The worksheet's key insight and model tour map each family to its capability. Masked modeling (MAE): hides patches and reconstructs them, producing strong dense features well-suited to fine-tuning and pixel-level tasks. Contrastive image-text (CLIP): aligns images and text in a shared embedding space, enabling zero-shot recognition and retrieval by comparing image embeddings to text embeddings. Self-distillation (DINO / DINOv2): uses a teacher-student setup to learn dense, locally consistent features that excel at segmentation and dense retrieval. The takeaway: 'Pick the pretext task by the capability you want.' Option A swaps the capabilities of all three families entirely. Option C swaps MAE and CLIP: it is CLIP that enables zero-shot from text, and MAE that does patch reconstruction; DINO does not use contrastive negatives (it uses self-distillation). Option D is false; the choice of pretext task fundamentally changes what capability the model acquires.

**14.3** A model is trained with the objective: 'make two augmented views of the same image have similar embeddings.' It achieves near-zero loss almost immediately and performs no better than random on downstream tasks. What happened, and what is this failure called?
- A. Overfitting: the model memorised the augmentation pairs in the training set and cannot generalise to new images
- B. Distribution shift: the augmented views come from a different distribution than the test images, so the learned embeddings do not transfer
- C. Gradient vanishing: deep networks without residual connections cannot propagate the similarity signal back to early layers, leaving them uninitialised
- D. Representation collapse: the cheapest way to make all pairs similar is to map every image to the same constant vector; the objective is satisfied trivially while the model learns nothing discriminative

> ✅ **D**. The worksheet's hook asks exactly this question. The cheapest solution to 'make two views similar' is to output the same constant vector for every image; all pairwise similarities are then maximised trivially. The loss goes to zero, but the model has learned nothing discriminative because all images map to the same point. This degenerate solution is called representation collapse. It explains why simply training with an agreement objective is insufficient and why both contrastive negatives and self-distillation were developed as anti-collapse mechanisms. Option A confuses collapse with overfitting; overfitting shows high training performance and low test performance due to memorisation, not because all embeddings are identical. Option C confuses collapse with distribution shift; the problem here is the degenerate constant-output solution, not a mismatch between training and test distributions. Option D attributes the failure to vanishing gradients, which is a training pathology of deep plain networks, not the specific collapse failure of agreement-only objectives.

**14.4** A masked image model hides 75% of patches (as in MAE). A colleague argues that hiding only 10% would be better because the model has more context to learn from. Why does the worksheet argue the opposite, and what criterion does a good pretext task must satisfy that resolves this?
- A. More masking is better because it reduces the sequence length the transformer encoder must process, cutting compute cost by 75%
- B. 75% masking is better because with only 10% hidden the task is too easy: nearby visible patches give away the answer, so the model can solve it without understanding global image structure; a good pretext task must be hard enough to force understanding, not solvable by local interpolation
- C. The colleague is correct: 10% masking gives the model richer context and produces better features because the model can interpolate from nearby visible patches
- D. 75% masking is better purely because it matches the MAE paper's default hyperparameter; the difficulty criterion is not the reason

> ✅ **B**. The worksheet's reflect question asks why 75% masking produces better features than 10%, with the hint 'the hard enough to require understanding criterion.' With only 10% masked, each hidden patch is surrounded by many visible neighbours; the model can reconstruct it by simple local interpolation without ever building a high-level understanding of the image. The task is solvable by texture copying. With 75% masked, the model cannot rely on neighbours; it must build a semantic model of the scene to guess what goes in large empty regions. The three criteria a good pretext task must satisfy are: solvable from data (no labels needed), hard enough to force understanding, and transferable. Difficulty is what makes the learned features rich. Option A is a practical benefit of high masking (shorter encoder input) but not the reason the features are better. Option B is the colleague's wrong argument; easy tasks produce shallow features. Option D is a non-explanation; the 75% ratio was chosen precisely because the difficulty criterion shows it produces better features.

**14.5** Two methods prevent representation collapse in self-supervised learning. Contrastive methods (CLIP, SimCLR) use one mechanism; self-distillation methods (DINO, BYOL) use a different one. Correctly identify both mechanisms and explain why each makes collapse impossible.
- A. Contrastive methods use a momentum encoder; self-distillation uses negative pairs. Both prevent collapse by keeping the teacher weights frozen so the student cannot copy a collapsing target
- B. Both methods use the same mechanism: they add a projection head that maps embeddings to a higher-dimensional space where collapse is less likely because the loss landscape has more saddle points
- C. Contrastive methods add negative pairs that require different images to have dissimilar embeddings, so a constant-output solution is impossible because it would make all negatives similar; self-distillation uses a teacher with a stop-gradient and an EMA update, so the target the student chases moves slowly and is anchored outside the student's gradient path
- D. Contrastive methods prevent collapse by using very large batch sizes so enough negatives are seen per step; self-distillation prevents it by training for more epochs so the model has time to spread embeddings apart naturally

> ✅ **C**. The worksheet contrasts the two anti-collapse mechanisms explicitly. Contrastive methods (CLIP, SimCLR) add negative pairs: the loss pulls matching pairs together and pushes all other image pairs apart. A constant vector satisfies the pull objective but fails the push objective, making collapse impossible. Self-distillation methods (DINO, BYOL) use a teacher network updated by exponential moving average (EMA) of the student weights, with a stop-gradient applied so the teacher's output is not directly differentiated through. The student chases a slowly moving target that is not subject to the same collapse pressure, keeping the representation spread. Option A swaps the mechanisms between the two method families. Option C is wrong: both families do use projection heads, but the projection head is not the anti-collapse mechanism; it is the negatives vs stop-gradient EMA that prevents collapse. Option D is wrong: large batch size helps contrastive methods see more negatives per step, but the anti-collapse mechanism is the negatives themselves, not the batch size; and self-distillation does not prevent collapse by training longer.

**14.6** Match each deployment scenario to the correct adaptation method: zero-shot, linear probe, LoRA, or full fine-tune. (a) Tag retail shelf photos against a changing text catalogue tonight, no labels. (b) Quick accuracy baseline on 500 labelled X-rays with a frozen backbone. (c) Near-best accuracy on a moderate defect set without full fine-tuning cost. (d) Top accuracy for a critical task with ample labels and compute.
- A. (a) linear probe; (b) zero-shot; (c) full fine-tune; (d) LoRA
- B. (a) zero-shot; (b) LoRA; (c) linear probe; (d) full fine-tune
- C. (a) full fine-tune; (b) linear probe; (c) zero-shot; (d) LoRA
- D. (a) zero-shot; (b) linear probe; (c) LoRA; (d) full fine-tune

> ✅ **D**. The worksheet's Practice P4 gives one-line reasoning for each scenario. (a) Zero-shot: no labels are available and the text catalogue changes, so CLIP's text-guided zero-shot inference is the only option. (b) Linear probe: a frozen backbone with one trainable linear layer is the cheapest way to get a quick, cheap accuracy baseline from a small labelled set. (c) LoRA: low-rank adaptation updates a small number of parameters injected into the backbone, giving near-best performance without the compute and memory cost of full fine-tuning. (d) Full fine-tune: when labels and compute are ample and top accuracy is required, updating all backbone weights gives the highest ceiling. Option A assigns linear probe to the no-labels scenario (impossible) and zero-shot to the labelled X-ray scenario (wastes the labels). Option C correctly places zero-shot for (a) but swaps linear probe and LoRA, using LoRA (heavier) for the quick-baseline task and linear probe (lighter) for the near-best-accuracy task. Option D assigns full fine-tune to the no-labels scenario, which is impossible.

**14.7** A foundation backbone has 86 million parameters. A linear-probe head for 20 classes with embedding dimension 768 has 768 x 20 + 20 = 15,380 parameters. What fraction of the backbone does the probe add, and why does this make linear probing so much cheaper than full fine-tuning?
- A. Fraction = 15,380 / 86,000,000 = approximately 0.018%, meaning the probe adds less than 1/5,000 of the backbone's parameter count; only the probe is trained while all 86 million backbone weights are frozen, so the backward pass and optimizer state cover only the tiny head
- B. Fraction = 15,380 / 86,000,000 = approximately 18%, because the linear layer must be compared to the total parameter budget including the head
- C. Fraction = 768 / 86,000,000 = approximately 0.001%; the 20 bias terms are excluded from the count because they do not affect the fraction
- D. Fraction = 15,380 / (86,000,000 + 15,380) = approximately 0.018%, but the cost is the same as full fine-tuning because gradients still flow through the frozen backbone during inference

> ✅ **A**. 15,380 / 86,000,000 = 0.0001788, approximately 0.018%. This is less than 2 ten-thousandths of the backbone. The linear probe trains only these 15,380 parameters; the backbone weights are frozen so no gradients flow through them during training. The backward pass, gradient storage, and optimizer state (momentum, variance in AdamW) cover only the head, making the memory and compute cost a tiny fraction of full fine-tuning which would update all 86 million weights. Option B gives 18%, which is five orders of magnitude wrong; it may arise from misplacing the decimal point. Option C excludes the bias terms; the correct numerator is 15,380 (weights plus biases), and excluding 20 bias terms barely changes the fraction. Option D correctly computes the fraction but then falsely claims cost is the same as full fine-tuning because of inference; inference does not compute gradients or update weights; the cost difference is in training, not in the frozen forward pass at inference time.

**14.8** What are the three defining properties of a vision foundation model that distinguish it from a task-specific model?
- A. (1) Trained on ImageNet with full supervision; (2) uses a ResNet backbone; (3) fine-tuned on every target task from scratch
- B. (1) Trained once on a large varied dataset; (2) adapted cheaply to many tasks; (3) pays the big training cost once and reuses it, reducing the per-task labelled data requirement
- C. (1) Uses self-attention as its core operation; (2) has more than one billion parameters; (3) is open-source so anyone can adapt it
- D. (1) Achieves state-of-the-art on all standard benchmarks; (2) is trained on curated balanced datasets; (3) requires no adaptation for any task

> ✅ **B**. The worksheet's Part 1 defines the foundation-model pattern as: train one large model once on a very large varied dataset; adapt it cheaply to many tasks; pay the big cost once and reuse it. This gives the label-efficiency payoff: adapting a foundation model reaches strong performance with far less labelled data per task than training from scratch. The analogy used is hiring one broadly educated graduate who can be trained for almost any role, versus hiring a different specialist for every chore. Option A describes the old task-specific training pattern (ImageNet supervised, fine-tuned from scratch), which is exactly what the foundation model paradigm replaces. Option C lists architectural requirements (self-attention, billion parameters, open-source) that are not in the worksheet's definition; foundation models can use various backbones and do not need to be open-source. Option D is wrong: foundation models do not achieve state-of-the-art on all tasks without adaptation, and they are trained on diverse unlabelled data, not curated balanced datasets.

**14.9** The worksheet defines 'alignment' in two senses for vision models. Which option correctly states both and identifies which one makes CLIP zero-shot classification possible?
- A. Sense 1: alignment means the model's weights are synchronised with the EMA teacher; Sense 2: alignment means the model passes a safety review. CLIP uses Sense 1 to match image embeddings to text
- B. Sense 1: representational alignment; Sense 2: alignment to human intent. CLIP uses Sense 2 because zero-shot classification requires the model to follow human-specified class names, which is an alignment-to-intent task
- C. Sense 1: representational alignment, bringing two embedding spaces together so related things land near each other; Sense 2: alignment to human intent and values (making outputs follow what people want). CLIP's representational alignment (Sense 1) places image embeddings near their matching text embeddings, making zero-shot recognition possible by comparing an image embedding to class-name text embeddings
- D. Both senses refer to the same concept: making the model's predictions match human-provided labels. CLIP zero-shot works because its labels were collected from humans during pretraining

> ✅ **C**. The worksheet defines alignment in two senses. Representational alignment (Sense 1): bringing two representation spaces together so related things land near each other; CLIP is the clearest example, aligning images and text in a shared space so a picture of a cat sits near 'a photo of a cat.' Alignment to human intent and values (Sense 2): making outputs follow what people want; it matters more for generative and multimodal systems. CLIP zero-shot classification works because of Sense 1: at inference, the image embedding is compared to text embeddings of candidate class names (for example 'a photo of a cat', 'a photo of a dog'), and the closest text embedding determines the predicted class. No task-specific training is needed because the shared space was learned during pretraining. Option A invents meanings for both senses that are not in the worksheet. Option C identifies both senses correctly but assigns zero-shot to Sense 2; zero-shot requires representational alignment (Sense 1), not alignment to human intent. Option D conflates both senses into a single definition and mischaracterises CLIP's pretraining as label collection from humans.

**14.10** An interviewer asks: 'When would you not use a foundation model for a new CV task?' Which answer correctly names limits from the worksheet and gives a concrete scenario where each matters?
- A. Foundation models have no real limits; a fine-tuned foundation model always outperforms a task-specific model regardless of data size, domain, or compute budget
- B. Limit 1 - cost and access: if the team has enough compute and data to pretrain from scratch, a foundation model adds unnecessary overhead. Limit 2 - bias: web-scale data carries social and visual biases that may be unacceptable for regulated medical or legal applications. Limit 3 - evaluation difficulty: measuring a general capability is harder than scoring one task, so you may not know how good the model actually is until it fails in deployment
- C. Limit 1 - inference speed: foundation models are too large for any edge device, so a lightweight task-specific model always wins on latency. Limit 2 - accuracy ceiling: task-specific models trained from scratch always outperform adapted foundation models given enough labelled data
- D. Foundation models should not be used when the input images are colour, because they were pretrained on greyscale web images and do not transfer to colour domains

> ✅ **B**. The worksheet's honesty close lists four limitations. Cost and access: pretraining needs resources few groups have, so most practitioners adapt rather than pretrain; a scenario where this matters is a team with only a single GPU that cannot even download the largest models. Bias: web-scale data carries social and visual biases into the model, which is unacceptable in regulated domains such as medical diagnosis or criminal-justice applications. Environmental impact: large training runs use significant energy. Evaluation: measuring a general capability is harder than scoring one task, echoing the WS7 metric-honesty thread. These are all real scenarios where a smaller task-specific model or domain-specific pretraining may be preferable. Option A is false; the worksheet explicitly lists limits and the adapting paradigm does not universally beat specialised models. Option C overstates the inference-speed limit (quantised foundation models do run on edge devices, addressed in L18) and falsely claims task-specific models always win on accuracy. Option D is factually wrong; foundation models are pretrained on colour web images, not greyscale.


## Lecture 15 (10 MCQs)

**15.1** A classifier trained on ImageNet's 1,000 classes is shown a chest X-ray labelled 'pneumothorax.' It cannot output that word. What are the three limits of fixed-label classification that this illustrates, and how does a shared image-text embedding space remove them?
- A. Limits: low accuracy, high latency, large model size. Shared space removes them by distilling the model into a smaller architecture
- B. Limits: the model overfits to ImageNet distributions; the label set is too small; inference is slow. Shared space removes them by using a larger training corpus and a faster dual encoder
- C. Limits: the label set is frozen; class indices carry no meaning. A shared space removes these two but still requires retraining whenever a new class is added because the text encoder must be updated
- D. Limits: the label set is frozen at training time; every new class needs fresh labelled data and retraining; class indices carry no semantic meaning. A shared image-text space removes all three: new classes are just text typed at test time, no retraining is needed, and the text description carries full meaning

> ✅ **D**. The worksheet lists exactly three limits. First, the label set is frozen at training time: any class not in the training vocabulary cannot be predicted. Second, every new class needs fresh labelled data and retraining. Third, labels carry no meaning: class 7 is just an index, so the model knows nothing about how classes relate semantically. A shared image-text embedding space removes all three: classifying becomes nearest-text-match, so any class expressible in language is available at test time with no retraining, and the text description encodes semantic meaning by construction. Option A lists architectural properties unrelated to the label-set limits. Option C misidentifies the limits as overfitting and slow inference; these are not the three limits the worksheet names. Option D correctly identifies two limits but wrongly claims the text encoder must be updated for new classes; the whole point of the shared space is that new classes are handled by typing text, requiring no model update.

**15.2** In a CLIP training batch of N image-text pairs, the model computes an NxN similarity matrix. Which cells does the loss maximise, which does it minimise, and why is no manual annotation needed?
- A. Maximise the off-diagonal cells (mismatched pairs); minimise the diagonal (matched pairs); annotation is not needed because the model learns from the raw pixel values
- B. Maximise the diagonal cells (each image paired with its own caption); minimise all off-diagonal cells (all other pairings); no manual annotation is needed because the natural image-caption pairing itself is the label
- C. Maximise every cell in the top half of the matrix; minimise every cell in the bottom half; annotation is not needed because images are scraped from the web and automatically clustered
- D. Maximise all NxN cells simultaneously; minimise only the largest off-diagonal cell per row; manual annotation provides the diagonal labels for each batch

> ✅ **B**. The worksheet's NxN matrix diagram is explicit: diagonal cells are correct pairs (image I_i with its caption T_i) and are maximised; every off-diagonal cell is a wrong pair and is minimised. The key sentence: 'The pairing IS the label: no manual annotation needed.' Web-collected image-caption pairs provide the supervision signal; the fact that image I_i goes with text T_i is all the label the contrastive loss needs. This is what allows training on hundreds of millions of pairs without human annotators. Option A reverses the objective: it would push matched pairs apart and pull mismatched pairs together, which is the opposite of what CLIP learns. Option C invents a top/bottom half rule that has no basis in the contrastive objective. Option D is wrong on both counts: CLIP maximises only the diagonal (N cells, not all N^2), minimises all off-diagonal cells, and requires no manual annotation.

**15.3** Describe the five steps of CLIP zero-shot classification for a new class set at test time, and state why the class list can change without any model update.
- A. (1) Fine-tune the image encoder on class examples; (2) embed the image; (3) compute dot products; (4) argmax; (5) return class. The class list can change because the image encoder is retrained each time
- B. (1) Collect one labelled example per class; (2) embed it; (3) embed the query; (4) find nearest neighbour; (5) return its label. This is one-shot not zero-shot, but it is how CLIP actually works
- C. (1) Write a prompt per class; (2) text-encode every prompt; (3) image-encode the query image; (4) cosine-similarity the image against each prompt; (5) softmax the similarities and take the top class. The class list can change without any model update because the classifier is just the set of text embeddings chosen at test time
- D. (1) Write prompts; (2) image-encode prompts; (3) text-encode the image; (4) cosine similarity; (5) softmax. The class list can change because text and image encoders are interchangeable in CLIP

> ✅ **C**. The worksheet gives the five steps precisely: (1) write a text prompt per class, for example 'a photo of a {class}'; (2) text-encode every prompt; (3) image-encode the query image; (4) compute cosine similarity between the image embedding and each prompt embedding; (5) softmax the similarities and take the highest as the predicted class. The class list is the set of text embeddings chosen at test time, so changing the classes means writing new prompts and re-embedding them; neither encoder is updated. Option A describes fine-tuning the image encoder, which is not zero-shot. Option C describes one-shot nearest-neighbour matching using labelled examples, not zero-shot text prompts. Option D swaps the encoder roles: prompts are text and go through the text encoder; the image goes through the image encoder; they are not interchangeable.

**15.4** Compute the cosine similarity between image embedding i = [1, 2, 2] and text embedding t = [2, 0, 1]. Show the dot product and both norms.
- A. dot = 1x2 + 2x0 + 2x1 = 4; ||i|| = sqrt(1+4+4) = 3; ||t|| = sqrt(4+0+1) = sqrt(5); cos = 4 / (3 x sqrt(5)) = 4 / 6.71 = 0.596
- B. dot = 1x2 + 2x2 + 2x1 = 8; ||i|| = 3; ||t|| = sqrt(5); cos = 8 / (3 x sqrt(5)) = 1.19, which is greater than 1 and impossible
- C. dot = 4; ||i|| = sqrt(9) = 3; ||t|| = sqrt(5); cos = 4 / sqrt(5) = 1.79, omitting the ||i|| denominator term
- D. dot = 1x2 + 2x0 + 2x1 = 4; ||i|| = 1+2+2 = 5; ||t|| = 2+0+1 = 3; cos = 4 / (5 x 3) = 0.267

> ✅ **A**. Dot product: 1x2 + 2x0 + 2x1 = 2 + 0 + 2 = 4. Norm of i: sqrt(1^2 + 2^2 + 2^2) = sqrt(1 + 4 + 4) = sqrt(9) = 3. Norm of t: sqrt(2^2 + 0^2 + 1^2) = sqrt(4 + 0 + 1) = sqrt(5) approximately 2.236. Cosine similarity = 4 / (3 x 2.236) = 4 / 6.708 approximately 0.596. This is the Practice P1(a) computation from the worksheet. Option B computes the dot product as 1x2 + 2x2 + 2x1 = 8, which misreads t = [2, 0, 1] as t = [2, 2, 1] for the middle term; 2x0 = 0, not 2x2 = 4. Option C computes the dot product correctly but divides only by ||t||, omitting the ||i|| = 3 factor in the denominator. Option D computes norms as sums of components rather than as square roots of sums of squares: ||i|| = 5 (sum) instead of 3 (L2 norm), and ||t|| = 3 (sum) instead of sqrt(5).

**15.5** One image's cosine similarities to three text prompts are [0.9, 0.2, 0.1] and the first text is the correct match. With temperature tau = 0.5, compute the scaled scores, the softmax probability on the correct pair, and the contrastive loss. Given e^1.8 = 6.05, e^0.4 = 1.49, e^0.2 = 1.22.
- A. Scaled: [0.9, 0.2, 0.1] (no change); softmax p1 = 0.9/(0.9+0.2+0.1) = 0.75; loss = -ln(0.75) = 0.29
- B. Scaled: [1.8, 0.4, 0.2]; p1 = e^1.8 / (e^1.8 + e^0.4 + e^0.2) = 6.05 / 8.76 = 0.69; loss = -ln(0.31) = 1.17 because the loss targets the wrong pair
- C. Scaled: [0.45, 0.10, 0.05] (divide by 2); p1 = 0.45 / (0.45+0.10+0.05) = 0.75; loss = -ln(0.75) = 0.29
- D. Scaled: [1.8, 0.4, 0.2]; p1 = 6.05 / (6.05+1.49+1.22) = 6.05 / 8.76 = 0.69; loss = -ln(0.69) = 0.37

> ✅ **D**. Step 1 (scale): divide each similarity by tau = 0.5. 0.9/0.5 = 1.8, 0.2/0.5 = 0.4, 0.1/0.5 = 0.2. Scaled scores = [1.8, 0.4, 0.2]. Step 2 (softmax): p1 = e^1.8 / (e^1.8 + e^0.4 + e^0.2) = 6.05 / (6.05 + 1.49 + 1.22) = 6.05 / 8.76 = 0.69. Step 3 (loss): -ln(p1) = -ln(0.69) = 0.37. Small loss because p1 is high. This is the worked example in the worksheet. Option A skips the temperature scaling entirely, treating scaled scores as equal to raw similarities; dividing by tau = 0.5 doubles the scores. Option C correctly computes scaled scores and p1 but then takes -ln(1 - p1) or -ln(0.31), incorrectly targeting the complement; the loss is -ln(p_correct). Option D divides by 2 instead of 0.5, halving rather than doubling the scores; dividing by tau = 0.5 multiplies scores by 2, not divides.

**15.6** A team uses the bare word 'car' as a CLIP prompt instead of 'a photo of a car.' The worksheet predicts the bare word scores worse. Why? Then name two other CLIP failure modes from the worksheet that a fine-tuned model handles better.
- A. Bare words score worse because CLIP cannot tokenise single words; it requires at least a subject-verb-object sentence. Two failure modes: slow inference on large batches; cannot handle greyscale images
- B. Bare words score worse because CLIP's text encoder was trained on full sentences from image captions; bare words are out-of-distribution for the text encoder and produce embeddings far from the image embedding. Two failure modes: weak at counting and spatial relations; weak at fine-grained distinctions within a category (for example specific defect types or bird species)
- C. Bare words score the same as full prompts in practice; the paper's prompt engineering is a recommended but optional step. Two failure modes: requires GPU inference; limited to 77-token text inputs
- D. Bare words score worse because the image encoder produces longer vectors than the text encoder for short inputs, creating dimension mismatch. Two failure modes: cannot process video; requires normalised input images

> ✅ **B**. The worksheet key insight states: 'prompt wording matters because it must match the caption style CLIP learned from.' CLIP was trained on hundreds of millions of web image-caption pairs, which are full natural-language sentences describing what is in the photo, not bare category words. A bare word like 'car' is out of distribution for the text encoder, so its embedding lands far from where car image embeddings cluster. Full prompts like 'a photo of a car' mimic the training distribution and produce more accurate embeddings. The worksheet's failure modes include: weak at counting and spatial relations (CLIP recognises 'dogs' not 'exactly three dogs, small one left of big one'), weak at fine-grained distinctions (specific species or defect types are hard), prompt-sensitive, inherits web-scale bias, and not a localiser. Option B invents a minimum-sentence-length rule; CLIP tokenises single words fine mechanically, the problem is distributional mismatch. Option C is wrong; prompt engineering is not merely optional in the worksheet's framing; it substantively changes accuracy. Option D invents a dimension-mismatch mechanism; CLIP's encoders are designed to produce embeddings of the same dimension.

**15.7** A wildlife NGO has 200,000 unlabelled camera-trap images and a text list of 180 species updated as new species appear. They want a first-pass tagging system this month, then better accuracy on the 20 priority species later. Which strategy fits each phase, and what failure mode should be flagged upfront for the first-pass system?
- A. Phase 1: CLIP zero-shot with species-name prompts (for example 'a photo of a {species}') because no labels are available and the catalogue changes; Phase 2: collect labels for the 20 priority species and fine-tune a specialist model for higher accuracy. Failure mode: CLIP is weak at fine-grained distinctions between similar species, so similar-looking species will be confused
- B. Phase 1: train a ResNet-50 from scratch on the 200k images using the text list as pseudo-labels; Phase 2: fine-tune on manually labelled examples of the 20 priority species. Failure mode: ResNet needs labels and pseudo-labels from text are too noisy
- C. Phase 1: CLIP zero-shot; Phase 2: CLIP zero-shot with better prompts. Failure mode: none, because CLIP's accuracy improves automatically as the species list is updated
- D. Phase 1: linear probe on frozen CLIP features using the text embeddings as pseudo-labels; Phase 2: full fine-tune. Failure mode: linear probe requires labelled examples which are not available

> ✅ **A**. This is the Practice P4 scenario from the worksheet. Phase 1 fits CLIP zero-shot exactly: no labels, open vocabulary, catalogue changes weekly. Use species-name prompts and cosine-similarity scoring. Phase 2: once labels are collected for the 20 priority species, fine-tune a specialist model because the worksheet table shows 'fine-tuned specialist usually wins with labels' and the priority species need peak accuracy. The flagged failure mode is CLIP's weakness at fine-grained distinctions: similar-looking species are hard to separate (the worksheet lists 'specific bird species are hard' as a named failure). Option A trains from scratch on unlabelled data with text pseudo-labels, which is not a standard workflow and ignores the pretrained CLIP features. Option C keeps CLIP zero-shot for phase 2; for the 20 priority species with labels, a fine-tuned model is the correct upgrade. Option D proposes linear probe for phase 1 but acknowledges it requires labelled examples, contradicting the no-labels constraint.

**15.8** In CLIP's contrastive loss, a small temperature tau sharpens the softmax distribution and a large tau flattens it. What does a small tau do to the model's decisiveness, and why is this the desired effect during training?
- A. A small tau flattens the softmax, distributing probability evenly across all texts; this is desired because it prevents the model from becoming overconfident on easy pairs early in training
- B. A small tau has no effect on the softmax shape; it only scales the gradient magnitude without changing which text receives the highest probability
- C. A small tau sharpens the softmax toward the highest-scoring text, making the model more decisive; this is desired because it forces the model to clearly separate the correct pair from wrong pairs, giving stronger gradient signal on hard negatives
- D. A small tau sharpens the distribution but is undesirable during training because it causes the loss to saturate near zero too early, stopping learning before the model is fully trained

> ✅ **C**. The worksheet states: 'A small tau sharpens the distribution and makes the model more decisive.' When scores are divided by a small tau before softmax, the differences between scores are amplified, causing the highest-scoring text to dominate. This is desirable because it forces clear separation between matched and mismatched pairs in the embedding space; the gradients on hard negatives (texts with moderately high similarity to the wrong image) become larger, pushing them apart more forcefully. The worked example shows dividing by tau = 0.5 doubling the scores, which sharpen the resulting softmax probabilities from the raw-similarity range. Option A reverses the direction: small tau sharpens, not flattens. Option C is wrong; dividing by tau multiplicatively scales all scores equally in absolute terms, but because softmax is ratio-based, the relative differences grow, substantially changing the shape of the distribution. Option D is wrong; sharpening is the goal, not a pathology; the model needs the decisive gradient signal to learn discriminative embeddings.

**15.9** For retail-shelf tagging with no labels, the worksheet recommends a 'detect-then-match' pipeline. Describe the two stages, name which component from earlier in the course handles each, and state the metric to watch.
- A. Stage 1: CLIP embeds the whole shelf image and retrieves the closest catalogue description; Stage 2: a segmentation model (U-Net) draws a mask around each matched product. Metric: Dice score on shelf masks
- B. Stage 1: a detector (WS8) proposes crops of individual products on the shelf; Stage 2: CLIP zero-shot names each crop by cosine-similarity matching to catalogue text embeddings. Metric: per-class recall and precision (WS7); watch for fine-grained confusions between similar SKUs
- C. Stage 1: CLIP zero-shot classifies the full shelf image into one category; Stage 2: a tracker (ByteTrack) assigns IDs to each product across frames. Metric: MOTA and ID-switch count
- D. Stage 1: classical CLAHE and bilateral filter improve shelf image quality; Stage 2: CLIP zero-shot classifies the pre-processed whole image. Metric: mAP@0.5 across all shelf positions

> ✅ **B**. The worksheet's Scenario A describes the detect-then-match pattern precisely. Stage 1 (detect): a detector from WS8 proposes crops of individual products; each crop is a candidate region on the shelf. Stage 2 (match): CLIP zero-shot names each crop by computing cosine similarities between the crop's image embedding and the text embeddings of all catalogue descriptions, picking the closest match. The metric is per-class recall and precision (WS7 metrics), and the worksheet specifically flags watching for fine-grained confusions between similar SKUs, which is a named CLIP weakness. Option A collapses both stages into CLIP and replaces the detector with a segmentation model; CLIP alone cannot localise individual products on a crowded shelf. Option C applies CLIP to the full shelf image (CLIP scores whole images) and adds a tracker for product IDs, which is not the describe-and-name task. Option D applies classical pre-processing followed by whole-image CLIP classification, which cannot identify which specific product is in each shelf position.

**15.10** A hospital uses CLIP zero-shot with the prompt 'a chest X-ray showing pneumonia' to triage incoming scans. A radiologist asks whether the model can be the final decision-maker. What is the correct answer, and what path forward does the worksheet recommend?
- A. Yes; CLIP was trained on medical image-text pairs from PubMed so it has domain-specific knowledge; it can be used as a final decision-maker with appropriate confidence thresholding
- B. No; CLIP cannot process medical images at all because its text encoder was not trained on clinical terminology, so the prompt 'pneumonia' is out-of-vocabulary
- C. Yes for low-risk triage but no for final diagnosis; switch to CLIP with a lower temperature to make it more conservative, then no further fine-tuning is needed
- D. No; CLIP must not be the decision-maker because its web training under-represents medical images so accuracy is limited (distribution shift, WS11); it is a triage baseline only. Path forward: fine-tune on the labelled scans available and report recall on the critical class

> ✅ **D**. The worksheet's Scenario B is exact: use CLIP zero-shot as a triage baseline, not a diagnosis, and flag the honest failure: CLIP's web training under-represents medical images, so accuracy is limited. This is the distribution-shift problem from WS11 in a new context. CLIP must not be the final decision-maker. The path forward is to fine-tune on the labelled scans available (even a small set is better than zero-shot for a domain-shifted task) and to report recall on the critical class (pneumonia) rather than overall accuracy, following the WS7 metric-honesty and WS11 imbalance principles. Option A is false; CLIP was not trained on PubMed; it was trained on general web image-caption pairs in which medical images are rare. Option C overstates the limit; CLIP's text encoder does handle clinical terms like 'pneumonia' because they appear in web text, but the image-side distribution mismatch is the real problem. Option D introduces temperature adjustment as a substitute for fine-tuning; lowering temperature sharpens the softmax but does not fix the distributional gap between web images and chest X-rays.


## Lecture 16 (10 MCQs)

**16.1** Lecture 16 | A retail analyst asks a CLIP-style model, "How many people are waiting at the red light in this street photo?" Why can CLIP not answer this directly?
- A. CLIP requires the projector layer to convert pixels into visual tokens before any inference is possible
- B. CLIP treats the image as a sequence of numbered regions and can only report counts within labeled bounding boxes
- C. CLIP was trained only on grayscale images and cannot process color photos of streets
- D. CLIP produces a similarity score against a fixed set of prompts rather than generating a sentence, so it cannot compose an answer to an open question

> ✅ **D**. CLIP scores similarity between an image and text embeddings against prompts you supply, and it treats the image holistically, so it cannot compose a novel sentence or reason about a count. Option A wrongly imports the projector, which belongs to the MLLM vision encoder, projector, LLM pipeline, not CLIP; CLIP has no such component. Option B invents a numbered-region mechanism CLIP does not use. Option C fabricates a grayscale-only limitation with no basis in how CLIP is built.

**16.2** Lecture 16 | In the vision encoder, projector, LLM pipeline of an MLLM, what is the role of the projector?
- A. It translates the vision encoder's patch features into a form the LLM's embedding space can read as tokens
- B. It classifies the image into one of a fixed set of categories before the LLM sees it
- C. It reduces the image resolution to a single global thumbnail before tiling
- D. It performs the two-stage training procedure by freezing the LLM weights permanently

> ✅ **A**. The projector bridges the vision encoder's output and the LLM's input space, turning patch features into visual tokens the LLM can read alongside word tokens. Option B confuses the MLLM pipeline with a classifier, a mechanism borrowed from a different kind of model entirely. Option C mistakes the projector for the tiling and thumbnail step, which is a separate stage of preparing the image, not converting features into tokens. Option D conflates the projector, a component, with the training procedure, a process, and adds an invented claim about permanently freezing the LLM.

**16.3** Lecture 16 | The two-stage MLLM training procedure runs feature alignment first, then visual instruction tuning. Why does feature alignment need to happen first?
- A. It compresses the visual tokens down to a fixed budget so instruction tuning runs faster
- B. It teaches the LLM to generate grammatically correct English before it has ever seen an image
- C. It establishes a shared representation so visual tokens land in a region of the LLM's embedding space it can already interpret, before the model is trained to follow instructions with images
- D. It fine-tunes the vision encoder's convolutional filters to detect edges and corners

> ✅ **C**. Feature alignment maps the visual token space into something the LLM can already interpret, so that the later instruction-tuning stage is teaching the model to reason and follow instructions with tokens it can read, rather than teaching it to read and reason at the same time. Option A confuses feature alignment with token-count reduction, a separate efficiency technique covered later in the worksheet. Option B is unnecessary since the LLM's language ability is already pretrained before this pipeline begins. Option D describes generic vision-encoder pretraining rather than the alignment step that connects encoder output to the LLM.

**16.4** Lecture 16 | An image is 448 x 448 pixels and the patch size is 14 x 14. Following the same method as the worksheet's 336 x 336 example, how many visual tokens does this image produce?
- A. 576 tokens
- B. 784 tokens
- C. 1024 tokens
- D. 2304 tokens

> ✅ **C**. 448 divided by 14 gives 32 patches per side, and 32 squared is 1024 visual tokens. Option A, 576, is the worksheet's own answer for the 336 x 336 image, a memorized number applied without recomputing for the new size. Option B, 784, comes from squaring 28, a plausible-looking result of a patches-per-side arithmetic slip. Option D, 2304, is the tiled 2x2 crop total from the worksheet's 672 x 672 example, borrowed from the wrong stage of that calculation.

**16.5** Lecture 16 | A deployed MLLM system pools and merges patches through a resampler that outputs a fixed 64 tokens per image regardless of input resolution, instead of scaling tokens with patch count. What is the most accurate description of the trade-off this introduces?
- A. Inference becomes cheaper and faster, and accuracy on fine-grained detail is guaranteed to stay unchanged because the resampler learns which patches matter
- B. Inference becomes cheaper and faster, but fine detail such as small text or subtle defects is more likely to be lost
- C. The model can no longer answer open-ended questions because it now behaves like CLIP's fixed similarity score
- D. The two-stage training procedure must be discarded since a resampler makes feature alignment unnecessary

> ✅ **B**. Token reduction methods such as pooling, merging, or a resampler are explicitly described as cheaper and faster but capable of dropping fine detail, and that trade-off does not disappear just because the reduction is learned rather than fixed. Option A pairs the correct cheaper-and-faster outcome with a false guarantee, since a resampler approximates the original patches rather than preserving them losslessly. Option C wrongly claims the resampler output collapses to a CLIP-style similarity score, when the LLM still generates free-form language from whatever tokens it receives. Option D invents a causal link between token reduction and the training procedure, which are independent design choices.

**16.6** Lecture 16 | A compliance app feeds a phone photo of a medicine label, captured at low resolution, into an MLLM, and the model confidently reports a dosage value that is not actually legible in the image. What is the most likely combination of causes?
- A. The vision encoder crashed and returned a blank feature map, so the LLM invented a random number
- B. The projector layer applied the wrong patch size, causing the tokens to be misaligned with the LLM's vocabulary
- C. The CLIP similarity score for this image was too low, so the MLLM defaulted to its training set average
- D. The image lacked enough resolution or visual tokens to represent the fine print, and the language model's prior led it to generate a plausible-sounding value rather than signal uncertainty

> ✅ **D**. Insufficient resolution or visual tokens to represent fine print, combined with the language model's tendency to produce fluent, plausible text instead of admitting uncertainty, are the two causes this kind of hallucination traces back to. Option A fabricates a system crash with no basis in how MLLMs degrade under low resolution. Option B borrows a token-budget or tiling style error and misapplies it as the specific cause of confident wrong text. Option C mixes in a CLIP mechanism that this MLLM pipeline does not rely on at inference, an invented dependency between two separate model types.

**16.7** Lecture 16 | A factory needs an audited, high-accuracy system that counts defective units per hour on a conveyor belt, with a fixed, unchanging list of defect types and no requirement for natural-language explanations. Which tool is the best fit and why?
- A. An MLLM, because its free-form language output gives inspectors the most detailed defect descriptions
- B. A fine-tuned specialist model, because precise counting and localization are its strength and the defect list is fixed and known in advance
- C. CLIP zero-shot, because it needs no labeled training data and can be deployed immediately
- D. A resampler-based token reduction pipeline, because reducing visual tokens improves counting accuracy

> ✅ **B**. A fine-tuned task model is strong at precise counting and localization and cheap at inference, which fits an audited counting task built around a fixed, known label set. Option A leans on the MLLM's language fluency, but MLLMs are explicitly weak at precise counting, so that strength is a distraction from the actual requirement. Option C makes CLIP's label-free deployment sound appealing, but CLIP cannot do precise counting or localization at all, only open-vocabulary tagging. Option D invents a link between an MLLM efficiency technique and counting accuracy that the worksheet never makes; token reduction is about cost, not precision.

**16.8** Lecture 16 | An 896 x 896 image is tiled into a 2 x 2 grid of 448 x 448 crops, plus one global 448 x 448 thumbnail, using a patch size of 14 x 14. Following the worksheet's tiling method, what is the total visual token count?
- A. 5120 tokens
- B. 2880 tokens
- C. 2304 tokens
- D. 4096 tokens

> ✅ **A**. Each 448 x 448 crop yields 1024 visual tokens, so the four crops give 4096, and adding the 1024-token global thumbnail brings the total to 5120. Option B, 2880, is the worksheet's own answer for the 672 x 672 image tiled with 336 x 336 crops, a memorized number applied to the wrong image size. Option C, 2304, is the crop-only total from that same 672 example, doubly mismatched to this question's numbers. Option D, 4096, sums only the four crops and forgets to add the global thumbnail, a common by-hand omission.

**16.9** Lecture 16 | The worksheet states that doubling an image's resolution more than doubles the attention cost inside the vision encoder. What is the correct reasoning behind this?
- A. Doubling resolution doubles the number of patches per side, and attention cost scales linearly with patch count, so the total cost exactly doubles
- B. Visual token count scales with image area, so doubling resolution roughly quadruples the tokens, and attention cost grows with the square of the token count, compounding the increase further
- C. Attention cost is fixed per image regardless of resolution, so the worksheet's claim only applies when tiling adds a global thumbnail
- D. Higher resolution requires a larger patch size, which increases the projector's output dimensionality and slows the LLM's token generation

> ✅ **B**. Token count scales with image area, so doubling resolution roughly quadruples the tokens, and attention cost itself grows with the square of the token count, so the compounding effect is worse than a simple doubling. Option A correctly notices patches per side double but wrongly claims linear scaling and lands on exactly doubles, which contradicts the worksheet's explicit more than doubles framing. Option C invents an exception that contradicts the worksheet's key insight and wrongly pins the whole effect on the thumbnail alone. Option D fabricates a rule that patch size grows with resolution, when the tiling method keeps patch size fixed at 14 x 14 throughout.

**16.10** Lecture 16 | A team evaluates their MLLM only using a general VQA accuracy benchmark and reports a high score to leadership. What is the risk the worksheet's WS7 callback warns about?
- A. VQA accuracy benchmarks cannot be computed for MLLMs because the output is free-form language rather than a fixed label
- B. Model-graded evaluation should replace VQA accuracy in every case because it removes all bias from the judgment
- C. A single aggregate benchmark score can hide hallucination on the specific cases that matter, so the metric should be chosen to reflect the real task rather than a generic number
- D. Human evaluation is always more accurate than any benchmark, so the benchmark score should be discarded entirely

> ✅ **C**. The WS7 callback warns that a benchmark number can hide hallucination on the cases you actually care about, so the metric should be picked to reflect the real task rather than reported as one generic aggregate score. Option A is factually wrong, since VQA accuracy benchmarks are computable against reference answers despite the model's free-form generation. Option B overcorrects into an absolute claim the worksheet does not make, and it ignores that model-graded evaluation is described as carrying its own bias caveats, not as bias-free. Option D likewise overcorrects into an absolute claim; human evaluation is one option among several, not an automatic replacement for every benchmark.


## Lecture 17 (10 MCQs)

**17.1** Lecture 17 | A biologist in WS10 trained a U-Net to segment a fixed set of 5 organism classes from labelled masks. The boss now says "click any organism in this microscope image, including one we discovered last week, and get its mask." What does this require, and why can the WS10 segmenter not do it directly?
- A. A promptable segmenter like SAM, because it takes a spatial prompt and returns a class-agnostic mask with no retraining, while the WS10 segmenter only recognizes its fixed trained classes
- B. A larger version of the same U-Net, because more training data would let it recognize the new organism without changing the architecture
- C. A promptable segmenter like SAM, because it automatically names every organism species it detects without any prompt at all
- D. The WS10 segmenter, retrained overnight on the new species, since promptable segmentation cannot handle biological images

> ✅ **A**. Promptable segmentation flips the question from learn these classes to segment whatever I point at, returning a mask for the prompted object with no class label and no task-specific training, which is exactly what handles an unseen species; the WS10 segmenter is closed-world and stalls on any class outside its fixed trained set. Option B misapplies a scaling fix, since more data does not remove the need for a labeled class and retraining; the closed-world limitation is structural, not a data-volume problem. Option C reverses the core distinction: SAM has no idea what an object is and returns no name, it only tells you where, and naming would need a separate model like CLIP. Option D contradicts the entire premise, since retraining on the new species is exactly the retrain-every-time approach the question describes as insufficient.

**17.2** Lecture 17 | SAM is built from three components: an image encoder, a prompt encoder, and a mask decoder. Which pairing correctly matches each component to when it runs?
- A. All three components run once per image, before any prompt is given, and are cached together
- B. Mask decoder runs once per image and is cached; image encoder and prompt encoder both run every time a new prompt is added
- C. Image encoder runs once per image and is cached; prompt encoder and mask decoder both run every time a new prompt is added
- D. Prompt encoder runs once per image and is cached; image encoder and mask decoder both run every time a new prompt is added

> ✅ **C**. The image encoder is the heavy step that runs once per image up front and its embedding is cached, while the prompt encoder turns each new prompt into a few tokens and the mask decoder combines those tokens with the cached embedding, so both light components re-run per prompt. Option A wrongly caches the prompt encoder and mask decoder before any prompt exists, which is impossible since they need an actual prompt as input. Option B swaps the heavy and light roles by caching the mask decoder instead of the image encoder, reversing which component is expensive. Option D makes the same kind of swap, putting the prompt encoder on the cached-once side and the image encoder on the per-prompt side, which would destroy the entire speed asymmetry the worksheet describes.

**17.3** Lecture 17 | A user clicks once on a person's shirt in a crowd photo. Why does SAM return several scored masks for this single click rather than one best guess?
- A. SAM's mask decoder is unreliable on crowd scenes, so returning multiple masks compensates for low model confidence
- B. A single click is genuinely ambiguous, since it could mean the shirt, the person, or the group they stand in, so SAM proposes the valid nested options and scores each rather than guessing one
- C. SAM always returns exactly three masks for every prompt regardless of image content, as a fixed output format unrelated to ambiguity
- D. The image encoder produces three separate embeddings per image, so each embedding generates its own mask independently

> ✅ **B**. Because one click can refer to several nested things such as a part, the whole object, or a larger group, SAM's deliberate answer to that ambiguity is to propose the valid few candidates, typically three, each with a confidence score, rather than silently guessing a single interpretation. Option A invents an unreliability excuse that is not the worksheet's reasoning, since ambiguity is inherent to the prompt, not a defect in crowd-scene performance. Option C treats the multi-mask output as an arbitrary fixed format, missing that the number reflects genuine nested interpretations like part, object, and group. Option D fabricates multiple image embeddings, when the image encoder produces a single cached embedding per image that the mask decoder reuses across every prompt.

**17.4** Lecture 17 | SAM's image encoder takes 400 ms and runs once per image. Its mask decoder takes 10 ms and runs once per prompt. Following the same method as the worksheet's worked example, what is the total cost of 15 clicks on the same image?
- A. 150 ms
- B. 400 ms
- C. 550 ms
- D. 6150 ms

> ✅ **C**. The heavy encoder cost of 400 ms is paid once, and each of the 15 clicks adds only a 10 ms decoder pass, giving 400 plus 150, which is 550 ms. Option A only counts the decoder passes and forgets to add the one-time encoder cost. Option B stops after the encoder cost alone and forgets that 15 decoder passes still need to be added. Option D applies the naive re-encoding assumption, multiplying the full encoder-plus-decoder cost by 15 as if the image were re-encoded on every click, which is exactly the inefficient approach the worksheet's asymmetry is designed to avoid.

**17.5** Lecture 17 | A team has an existing car detector that outputs bounding boxes with high accuracy, but the boxes are too coarse for measuring exact car area in each frame. What is the most direct way to get pixel-accurate car masks without collecting any new labelled masks?
- A. Retrain the detector as a Mask R-CNN from scratch, since only a segmentation-specific architecture can output pixel-accurate masks
- B. Feed each detector box into SAM as a box prompt, since a box gives strong, unambiguous localization and SAM refines it into a precise class-agnostic mask
- C. Replace the detector entirely with CLIP, since CLIP can localize and mask objects directly from a text description of a car
- D. Lower the detector's confidence threshold so it draws tighter boxes, which will approximate pixel-accurate masks without any additional model

> ✅ **B**. A box prompt gives SAM strong, unambiguous localization, and composing an existing detector's boxes with SAM is exactly the detector-plus-SAM pattern for turning boxes into pixel-accurate masks without any new labelled data. Option A proposes retraining from scratch, which needs the labelled masks the question says are unavailable, and discards a detector that already works well. Option C misapplies CLIP, which produces a similarity score against text prompts and has no mask or box output at all. Option D confuses a confidence threshold with a localization mechanism, since tightening boxes does not produce pixel-level boundaries, which requires a segmentation step the detector was never built to do.

**17.6** Lecture 17 | A team must segment 500 different objects within one large image. Why is SAM's design particularly well suited to this compared to running a full trained segmenter 500 times?
- A. SAM produces all 500 masks in a single decoder pass with no additional cost per object, unlike a trained segmenter which must process each object independently
- B. A trained segmenter is always faster than SAM at this scale because it does not need an image encoder at all
- C. SAM avoids the cost problem because its image encoder becomes cheaper as more prompts are added to the same image
- D. SAM pays the heavy image encoder cost once for the image, then produces each of the 500 masks with a cheap decoder pass on the same cached embedding, while re-running a full segmenter 500 times would repeat its most expensive step every time

> ✅ **D**. The encode-once-decode-many asymmetry means the expensive encoder runs a single time regardless of how many objects are prompted, so each of the 500 masks only costs a light decoder pass, while a full segmenter re-run from scratch 500 times would repeat its heaviest computation every single time. Option A overstates the mechanism, claiming zero additional cost per object, when the worksheet's own numbers show each prompt still adds a small decoder cost, just a far smaller one than re-encoding. Option B fabricates a claim that a trained segmenter has no image encoder at all, when segmenters like U-Net or Mask R-CNN still process the full image through their own backbone. Option C invents a cost reduction for the encoder itself, when the encoder's cost is fixed and paid once, not something that decreases as prompts accumulate.

**17.7** Lecture 17 | A retail auditing system uses a point grid plus SAM to mask every product on a shelf, then CLIP to name each mask from a text catalogue. During review, several visually similar but differently priced SKUs are being mislabeled with each other's names, and a few adjacent boxed products have merged into a single mask. What does this indicate about the system's failure modes?
- A. SAM's encode-once-decode-many design has failed, since merged masks mean the cached image embedding is being recomputed incorrectly between prompts
- B. The naming errors point to a CLIP limitation on fine-grained visual distinctions, and the merged masks point to a SAM boundary limitation on closely touching objects, both of which the worksheet flags as guardrail cases needing verification or correction prompts
- C. Both problems trace back to a single cause: the point grid density is too low, and increasing it will fix both the naming errors and the merged masks simultaneously
- D. The system should abandon SAM and CLIP entirely and switch to a single trained WS10 segmenter, since composed pipelines are inherently less reliable than trained ones

> ✅ **B**. This matches the worksheet's own guardrails for the shelf-auditing scenario, where fine-grained SKUs confusing CLIP is a named naming limitation, and SAM boundaries near touching products merging is a named masking limitation, both meant to be caught with low-confidence verification or correction clicks rather than treated as one bug. Option A misattributes merged masks to the encoder cache mechanism, but merging is a boundary-decision issue in the decoder's output, not a sign the cached embedding is being recomputed. Option C collapses two distinct failure modes, a naming model's fine-grained discrimination limit and a segmentation boundary limit, into one cause that a single fix would resolve, which overstates what point grid density controls. Option D overreaches into an absolute recommendation the scenario does not support, since a trained segmenter would need labelled masks for a catalogue that keeps changing, which is exactly the closed-world problem promptable segmentation was chosen to avoid.

**17.8** Lecture 17 | SAM's image encoder takes 500 ms and its mask decoder takes 12 ms. If a system naively re-encoded the image on every one of 8 clicks instead of caching the embedding, what would the total cost be, and how does it compare to the correct encode-once-decode-many cost?
- A. Naive cost is 4096 ms, versus 500 ms for encode-once-decode-many, roughly 8 times slower
- B. Naive cost is 596 ms, versus 4096 ms for encode-once-decode-many, meaning caching is slower
- C. Naive cost is 500 ms, versus 4096 ms for encode-once-decode-many, meaning naive re-encoding is faster
- D. Naive cost is 4096 ms, versus 596 ms for encode-once-decode-many, roughly 6.9 times slower

> ✅ **D**. Naively re-encoding on every click means paying the full 512 ms encoder-plus-decoder cost 8 times, giving 4096 ms, while the correct design pays the 500 ms encoder cost once and adds 8 light 12 ms decoder passes, giving 596 ms, so caching is roughly 6.9 times faster, not 8 times. Option A gets the naive total right but incorrectly reports the cached total as just the encoder cost alone, forgetting to add the 8 decoder passes. Option B swaps which number belongs to which approach, attaching the small total to the naive method and the large total to the cached method, reversing the entire point of the asymmetry. Option C keeps that swap and makes the false claim that naive re-encoding could ever be faster than caching, contradicting the worksheet's core insight.

**17.9** Lecture 17 | Among SAM's prompt types, which one gives the strongest, most unambiguous localization on its own, without needing extra refinement clicks?
- A. A single foreground point, since one click on an object is always enough to isolate exactly which region the user means
- B. A background point, since excluding a region is inherently more precise than including one
- C. A rough box drawn around the target, since it constrains the region tightly enough that SAM rarely needs to output multiple nested interpretations
- D. A coarse mask prompt, since it requires no interaction from the user at all and is therefore the least ambiguous by default

> ✅ **C**. The worksheet describes the box prompt as giving strong, unambiguous localization, since a rough rectangle around the target constrains the region far more tightly than a single point, which is why box prompts do not typically trigger the same part-object-group ambiguity a single click does. Option A directly contradicts the worksheet's own hook example, where one click is described as genuinely ambiguous, capable of meaning the shirt, the person, or the crowd. Option B invents an asymmetry between foreground and background points that the worksheet never claims, since both are point prompts that carry the same nested-ambiguity risk. Option D wrongly assumes a coarse mask prompt requires no user interaction, when producing that coarse mask in the first place, typically from another model, is itself a form of input that still needs refining into a clean one.

**17.10** Lecture 17 | A satellite-imagery startup must segment and count every building in city images, then tag each as residential or commercial, where "commercial" is defined only by a short text description and no building masks exist for training. Which pipeline design best fits this task, and why not a single trained WS10 segmenter?
- A. A point grid or detector proposes building candidates, SAM converts each into a precise class-agnostic mask, and CLIP or an MLLM classifies each mask against the text description; a trained segmenter is unsuitable because there are no labelled building masks and the flexible text definition of commercial is not a fixed class it could learn
- B. A trained WS10 segmenter is the better choice here, because building outlines in satellite images are visually simple enough that a fixed two-class model would generalize without any labelled masks
- C. SAM alone is sufficient for the entire task, since its multi-mask output already includes a residential versus commercial label for every building it segments
- D. CLIP alone is sufficient for the entire task, since it can both localize each building's exact pixel boundary and classify it from the text description in a single pass

> ✅ **A**. This mirrors the worksheet's own composition pattern, a candidate proposer plus SAM for class-agnostic precise masks plus a naming model like CLIP or an MLLM for the flexible text-defined category, and a trained segmenter is ruled out precisely because it needs labelled masks that do not exist and a fixed class list, while commercial here is an open text description rather than a fixed label. Option B contradicts the premise directly, since a trained segmenter needs labelled masks to learn from regardless of how visually simple the objects look, and none exist. Option C overstates SAM's output, since SAM never produces a class label of any kind, only a mask and a confidence score, so it cannot supply the residential-versus-commercial tag on its own. Option D misapplies CLIP, which has no mask or precise localization output at all, only a similarity score against a whole image or region proposal.


## Lecture 18 (10 MCQs)

**18.1** Lecture 18 | For sixteen worksheets, models took an image in and produced a label, a box, or a mask. Diffusion reverses that direction. What is the core difference between the discriminative models built so far and a generative model like diffusion?
- A. A discriminative model needs a decision boundary between classes, while a generative model must capture the full structure of what real images look like, well enough to sample brand new ones
- B. A discriminative model requires more training data than a generative model, since generative models can be trained with only a handful of labelled examples
- C. A generative model still needs a fixed set of classes, the same as a discriminative model, but it outputs a probability instead of a label
- D. A discriminative model always uses a U-Net, while a generative model always uses a Vision Transformer, so the architectures are mutually exclusive

> ✅ **A**. Everything built through WS16 was discriminative, modelling given an image what is the label, while generation must model what real images even look like well enough to sample new ones, which the worksheet calls a far harder ask than finding a decision boundary. Option B invents a data-requirement comparison the worksheet never makes, since nothing here claims generative models need less data. Option C wrongly imports a fixed class list into generation, when diffusion has no class list at all, just a distribution over image structure. Option D fabricates an architecture exclusivity, since the worksheet's own denoiser is a U-Net, the same discriminative-style network from WS10, now repurposed for generation.

**18.2** Lecture 18 | The forward process in diffusion destroys an image with Gaussian noise over T fixed steps, while the reverse process is a learned denoiser. Why does this split make training possible without any labelled data beyond the raw images themselves?
- A. The forward process requires a human to label how noisy each image is at every step, which supplies the training signal
- B. The forward process is fixed and needs no learning, so applying it to any real image for free generates a noisy version paired with the exact noise that was added, which becomes the training target for the denoiser
- C. The forward process trains a separate discriminator network to distinguish real from noisy images, and that discriminator supplies the labels
- D. The reverse process only works after the forward process has been run on every possible timestep in sequence, generating a complete labelled dataset in advance

> ✅ **B**. Because the forward process is a fixed, no-learning schedule, running it on any real image gives a free training pair, a noisy image plus the exact noise that produced it, so the denoiser has a direct regression target without any human labelling. Option A invents a human-labelling step that contradicts the worksheet's explicit description of the forward process as fixed and requiring no learning. Option C fabricates a discriminator network, importing the adversarial GAN setup the worksheet specifically contrasts diffusion against. Option D wrongly implies the forward process must run through every timestep in order before training starts, when the whole point of the closed-form equation is that any single random timestep can be computed directly.

**18.3** Lecture 18 | Using the forward noising equation x_t equals the square root of alpha_bar_t times x_0, plus the square root of one minus alpha_bar_t times noise, compute x_t for x_0 = 0.5, alpha_bar_t = 0.36, and noise = 1.0.
- A. 0.3
- B. 0.8
- C. 1.1
- D. 1.4

> ✅ **C**. The square root of 0.36 is 0.6 and the square root of 1 minus 0.36 is the square root of 0.64, which is 0.8, so x_t equals 0.6 times 0.5 plus 0.8 times 1.0, which is 0.3 plus 0.8, giving 1.1. Option A stops after only the signal term, 0.6 times 0.5, and forgets to add the noise contribution entirely. Option B reports only the noise coefficient, the square root of 1 minus alpha_bar_t, as if it were the final answer rather than one term in the sum. Option D adds the two square roots together, 0.6 plus 0.8, instead of using them as coefficients multiplied by x_0 and noise respectively.

**18.4** Lecture 18 | One U-Net denoising step takes 30 ms. Using DDPM sampling with 1000 steps versus DDIM sampling with 50 steps, what is the total time for each, and roughly how many times faster is DDIM?
- A. DDPM takes 30 s, DDIM takes 1.5 s, DDIM is about 20 times faster
- B. DDPM takes 30 s, DDIM takes 1.5 s, DDIM is about 50 times faster
- C. DDPM takes 1000 s, DDIM takes 50 s, DDIM is about 20 times faster
- D. DDPM takes 30 s, DDIM takes 30 s, since both sample from the same trained model at the same speed per step

> ✅ **A**. DDPM's 1000 steps at 30 ms each gives 30000 ms, or 30 seconds, and DDIM's 50 steps at 30 ms each gives 1500 ms, or 1.5 seconds, and 30000 divided by 1500 is 20, matching the worksheet's own 20 times fewer steps giving about 20 times faster. Option B gets both individual times right but miscalculates the speedup ratio as 50 instead of 20, confusing the step-count ratio with the wrong comparison. Option C drops the per-step millisecond cost entirely and reports the raw step counts as if they were seconds, an easy but incorrect shortcut. Option D wrongly assumes fewer steps means no time saved, ignoring that each step costs the same fixed U-Net pass regardless of how many total steps are used.

**18.5** Lecture 18 | A designer sets the guidance weight w to 8, much higher than the default, hoping for a more striking image. noise_uncond = 0.3 and noise_cond = 0.5. What happens to the guided prediction and the likely visual outcome?
- A. noise_guided = 0.5, exactly equal to the conditional prediction, since w only matters when it is set to 1
- B. noise_guided = 0.2, since a higher w pulls the prediction toward the unconditional value rather than away from it
- C. noise_guided = 1.9, and the image will become more diverse and varied since a larger w always increases randomness in sampling
- D. noise_guided = 1.9, well past the plain conditional value of 0.5; the image will likely be sharper and stick closely to the prompt, at the cost of diversity and a risk of over-saturation

> ✅ **D**. Applying the formula gives 0.3 plus 8 times 0.2, which is 0.3 plus 1.6, or 1.9, pushed well past the plain conditional value of 0.5 in the prompt's direction, and the worksheet is explicit that larger w means sharper and more prompt-adherent images at the cost of diversity and a risk of over-saturation. Option A wrongly claims w only has an effect at exactly 1, when w equal to 1 is merely the plain conditional case and any other value changes the guided prediction. Option B reverses the direction of the formula, treating a large w as pulling toward the unconditional value when the formula explicitly pushes away from it, toward the conditional direction. Option C correctly computes the number but reverses the diversity relationship the worksheet states directly, since larger w reduces diversity rather than increasing it.

**18.6** Lecture 18 | A photo editing tool needs to remove a parked car from a street photo while keeping the rest of the scene pixel-for-pixel identical. Which conditioning approach fits, and what supplies the region to change?
- A. img2img, starting from the original photo with heavy noise added, so the model regenerates the entire scene in a similar style
- B. ControlNet conditioned on a depth map of the street, so the model preserves the car's exact shape while changing its appearance
- C. Inpainting, with a SAM mask marking the car, so the region outside the mask stays fixed and diffusion generates only inside it
- D. Classifier-free guidance with a high weight w, since pushing harder toward the text prompt "no car" will remove the car while preserving the rest of the image exactly

> ✅ **C**. The worksheet's inpainting mode keeps the image outside a mask fixed and generates only inside it, and pairing this with a SAM mask over the car is exactly the callback the worksheet draws to WS16, giving pixel-accurate control over which region changes. Option A misapplies img2img, which regenerates structure loosely from added noise across the whole image rather than keeping untouched regions pixel-for-pixel identical. Option B misapplies ControlNet, which follows a structural map like depth or edges for layout, but does not by itself protect specific pixels outside a region from being touched. Option D misunderstands guidance weight, which trades diversity for prompt-adherence globally, but has no mechanism for constraining changes to one specific region while leaving the rest of the image untouched.

**18.7** Lecture 18 | A factory has only 40 real images of a rare crack defect. An engineer generates 5000 synthetic crack images with diffusion, trains a detector on the combined set, and the detector's accuracy on a synthetic-heavy validation split jumps sharply. What is the correct next step before trusting this result?
- A. Deploy the detector immediately, since the accuracy jump on the validation split already proves the synthetic augmentation worked
- B. Validate the detector on a real, held-out set of genuine crack images, since a synthetic-inflated validation split can hide the model learning diffusion artifacts or an unrealistic distribution rather than real cracks
- C. Generate an additional 5000 synthetic images to further inflate the training set, since more synthetic data always improves real-world detector performance
- D. Certify that any part the detector flags as cracked is genuinely defective, since the synthetic data was generated specifically to represent that defect

> ✅ **B**. This is the worksheet's named synthetic-data trap, where augmenting with generated images can help but can also teach the model diffusion artifacts or a distribution that is not the real world, so a model can look better on synthetic-inflated validation and then fail in deployment, meaning the one rule is to always validate downstream on real, held-out data before trusting the result. Option A treats a synthetic-heavy validation number as sufficient proof, exactly the trap the worksheet warns against. Option C assumes more synthetic data is automatically better, ignoring that the danger scales with reliance on synthetic data rather than being solved by adding more of it. Option D violates the worksheet's explicit rule that synthetic images must never certify that a specific real part is defective, since diffusion output is generated detail, not evidence about any actual part.

**18.8** Lecture 18 | A 384 x 384 image is compressed to a 48 x 48 latent before running the diffusion loop. How many times fewer spatial elements does diffusion run on, following the worksheet's method?
- A. 8 times fewer
- B. 36 times fewer
- C. 64 times fewer
- D. 147456 times fewer

> ✅ **C**. The pixel space has 384 times 384, which is 147456 spatial values, and the latent space has 48 times 48, which is 2304 values, and 147456 divided by 2304 is 64, matching the worksheet's own 512 to 64 example, which also reduces spatial elements by a factor of 64. Option A, 8, is the linear compression factor per side, 384 divided by 48, not the area-based reduction the question asks for. Option B, 36, comes from squaring 6 rather than correctly dividing the two total pixel counts. Option D reports the raw pixel count itself as if it were the reduction factor, rather than the ratio between the two spaces.

**18.9** Lecture 18 | When a diffusion U-Net is conditioned on a text prompt through cross-attention, what plays the role of the queries, and what plays the role of the keys and values?
- A. The text embeddings are the queries, and the U-Net's image features are the keys and values
- B. The U-Net's image features are the queries, and the text embeddings are the keys and values
- C. Both the image features and the text embeddings serve as queries, keys, and values simultaneously in a single self-attention block
- D. The guidance weight w acts as the query, while the image features act as the keys and values

> ✅ **B**. The worksheet states this plainly, the U-Net's image features are the queries and the text embeddings are the keys and values, so at every denoising step the image attends to the prompt and is pulled toward it. Option A reverses the roles the worksheet assigns, which would have the text attending to the image rather than the image attending to the prompt. Option C collapses cross-attention into self-attention, but cross-attention specifically means queries come from one source and keys and values come from a different source, not all three from both. Option D confuses the guidance weight, a scalar knob applied after the noise predictions, with a query vector inside the attention mechanism, which are entirely different parts of the pipeline.

**18.10** Lecture 18 | A hospital's imaging team uses a diffusion model to upscale a blurry chest X-ray, and the sharpened output shows a small nodule that a radiologist then documents in the patient's official diagnostic report as a confirmed finding. What is wrong with this workflow?
- A. Nothing is wrong, since diffusion-based super-resolution and restoration are named uses the worksheet explicitly endorses for CV roles
- B. The problem is only that the guidance weight w was set too low, and raising w would have made the nodule detection reliable enough to document
- C. The problem is only that DDPM should have been used instead of DDIM, since more sampling steps would guarantee the nodule is real
- D. Diffusion invents plausible detail that is not real, so a generated image must never be treated as evidence for diagnosis, and any apparent finding needs confirmation from the original or a verified source, not the generated output

> ✅ **D**. The worksheet names hallucination as the defining risk of diffusion, invented plausible detail that is not real, and states directly that a generated nodule, defect, or measurement is fiction and must never be used as ground truth for diagnosis, so documenting a diffusion-sharpened finding as confirmed violates that trust boundary regardless of how good the restoration looks. Option A misreads the worksheet's endorsement of super-resolution as a use case, which covers making images clearer for viewing, not certifying generated detail as diagnostic evidence. Option B misdiagnoses the failure as a guidance-weight tuning problem, but guidance weight controls prompt-adherence and diversity in text-conditioned generation, not the trustworthiness of hallucinated detail in a restoration task. Option C misdiagnoses it as a sampler choice problem, but more denoising steps improve image quality and sampling fidelity, not the fundamental risk that any diffusion output can still fabricate detail that was never in the original signal.


## Lecture 19 (10 MCQs)

**19.1** Lecture 19 | For seventeen worksheets, one axis mattered: can the model do the task. Deployment adds three more axes. Which set correctly lists them?
- A. Latency, memory and size, and cost and power
- B. Accuracy, precision, and recall
- C. Dataset size, learning rate, and batch size
- D. Resolution, frame rate, and color depth

> ✅ **A**. Deployment adds latency, how long one answer takes, memory and size, whether it fits the device, and cost and power, whether you can afford to run it and whether the battery survives, on top of the accuracy axis that mattered before. Option B lists evaluation metrics from earlier in the course, not deployment constraints, a confusion between measuring correctness and measuring shippability. Option C lists training hyperparameters, which affect how a model is built, not whether a finished model fits a device budget. Option D lists camera or sensor properties, none of which are the deployment axes the worksheet names.

**19.2** Lecture 19 | A team reports "our model runs at 200 images per second," but a real-time camera feed built on it still stutters. What explains this apparent contradiction?
- A. The 200 images per second figure must be wrong, since a real model cannot process images that fast and still be accurate
- B. Real-time cameras cannot be measured in frames per second, so throughput is simply the wrong unit for this use case
- C. Throughput and latency are different axes, and a high throughput number, often achieved through batching, can come with a per-item latency too slow for a real-time stream that needs each frame answered immediately
- D. Throughput and latency are always numerically identical for the same model, so the stutter must come from a hardware failure unrelated to the model

> ✅ **C**. Throughput is answers per second in aggregate, what a batch server cares about, while latency is the time for one answer start to finish, what a real-time stream cares about, and batching raises throughput while also raising per-item latency, so a great throughput number can still hide a latency that fails a real-time budget. Option A wrongly assumes a high throughput figure is implausible, when batching on parallel hardware genuinely can reach that number. Option B dismisses frames per second as an invalid unit, when it is simply a throughput number, not the wrong concept, just the wrong number to check for this use case. Option D invents an equivalence between throughput and latency that the worksheet explicitly denies, calling out that optimizing one can hurt the other.

**19.3** Lecture 19 | A model runs single-image inference in 12 ms, and a batch of 24 finishes in 48 ms. Following the worksheet's method, what are the throughput and per-image latency at batch 24?
- A. Throughput 24 img/s, per-image latency 12 ms
- B. Throughput 500 img/s, per-image latency 48 ms
- C. Throughput 83 img/s, per-image latency 48 ms
- D. Throughput 500 img/s, per-image latency 12 ms

> ✅ **B**. Throughput at batch 24 is 24 divided by 0.048 seconds, which is 500 images per second, and per-image latency is the full 48 ms it takes the whole batch to finish, since every image in that batch is only available once the batch completes. Option A mistakes the batch size itself for throughput and reports the single-image latency instead of the batch latency, ignoring that batching changed both numbers. Option C miscalculates throughput by dividing 24 by 12 instead of by the batch completion time of 48 ms. Option D correctly computes throughput but wrongly keeps the single-image latency of 12 ms, missing that batching raises per-item latency along with throughput.

**19.4** Lecture 19 | A model has 12 million parameters. Following the worksheet's method, what is its size in fp32, its size in int8, and the compression factor from fp32 to int8?
- A. fp32 = 12 MB, int8 = 48 MB, compression = 4 times
- B. fp32 = 48 MB, int8 = 24 MB, compression = 2 times
- C. fp32 = 48 MB, int8 = 12 MB, compression = 8 times
- D. fp32 = 48 MB, int8 = 12 MB, compression = 4 times

> ✅ **D**. fp32 stores 4 bytes per parameter, giving 12 million times 4, or 48 MB, and int8 stores 1 byte per parameter, giving 12 MB, so the compression factor is 48 divided by 12, which is 4 times, matching the worksheet's own 25-million-parameter example. Option A swaps the fp32 and int8 sizes, reversing which precision uses more bytes per parameter. Option B reports the int8 size as if it used 2 bytes per parameter, which is actually the fp16 size, not int8. Option C gets both sizes right but miscalculates the compression ratio as 8 instead of correctly dividing 48 by 12 to get 4.

**19.5** Lecture 19 | A team applies post-training quantization to shrink a medical imaging model to int8, but accuracy on their validation set drops more than they can accept. What is the recommended next step, and why?
- A. Abandon quantization entirely and ship the full fp32 model, since no int8 model can ever be accurate enough for medical use
- B. Switch to quantization-aware training, which simulates quantization during training so the model learns to be robust to it, at the cost of more training work, to recover accuracy at that bit-width
- C. Increase the calibration set size for post-training quantization until the accuracy drop disappears, since calibration alone always fixes accuracy loss at any bit-width
- D. Quantize to int4 instead of int8, since more aggressive quantization always produces a smaller accuracy drop than a milder one

> ✅ **B**. The worksheet's rule of thumb is to try post-training quantization first and reach for quantization-aware training when the accuracy drop is too big, exactly this situation, since QAT simulates quantization during training so the model adapts to it and gives the best accuracy at low bit-widths, at the cost of more work. Option A overreacts by abandoning quantization altogether, when the worksheet's actual escalation path is QAT, not giving up on compression. Option C overstates what calibration can fix, since post-training quantization's calibration set chooses scale factors but does not retrain the model, so it has a ceiling that a bigger calibration set alone cannot always push past. Option D reverses the accuracy-risk relationship the worksheet states directly, that lower bit-widths carry more accuracy risk, not less.

**19.6** Lecture 19 | A cloud API serving thousands of users and a car's pedestrian detector both run the same trained model, but the API batches requests aggressively while the detector never batches. What explains this difference?
- A. The pedestrian detector should also batch, since batching always improves both latency and throughput regardless of the application
- B. The difference is only about hardware, since cars use CPUs and cloud servers use GPUs, and GPUs are the only hardware capable of batching
- C. The cloud API is throughput-bound, caring about total answers per second across many users, so batching's throughput gain is worth the added per-request latency; the pedestrian detector is latency-bound, since a delayed answer on a single frame directly costs safety margin, so it must run at batch 1
- D. The cloud API cannot batch either, since batching would violate the accuracy guarantees promised to paying customers

> ✅ **C**. This matches the worksheet's own framing of throughput-bound versus latency-bound systems, a batch server maximizes total throughput because no single user's request is safety-critical on a millisecond timescale, while a real-time camera in a car needs each frame answered now, so batching's latency cost is unacceptable regardless of the throughput gain. Option A contradicts the worksheet directly, which states batching raises throughput while also raising per-item latency, a real cost, not a universal improvement. Option B reduces the distinction to a hardware-only claim, when the real driver is the application's latency requirement, and CPUs can batch too, just typically with less parallel benefit than GPUs. Option D invents an accuracy-versus-batching tradeoff that the worksheet never claims, since batching is a latency-throughput tradeoff, not an accuracy one.

**19.7** Lecture 19 | An engineer prunes individual weights in a CNN to 80% sparsity, expecting a large speedup, but measures no speedup at all on the GPU. What is the most likely explanation, and what should they prune instead?
- A. The GPU driver is outdated, and updating it will unlock the expected speedup from the 80% sparse weights automatically
- B. Unstructured pruning of individual weights creates a sparse pattern that standard dense hardware cannot exploit without specialized sparse kernels; pruning whole channels or filters instead gives a dense speedup that ordinary hardware can use
- C. 80% sparsity is too low to see any speedup; only sparsity above 99% produces a measurable difference on GPUs
- D. Pruning never produces a speedup on any hardware, only a reduction in stored model size, so no pruning strategy would have worked here

> ✅ **B**. The worksheet distinguishes unstructured, individual-weight pruning, which leaves an irregular sparse pattern that ordinary dense hardware cannot skip over efficiently, from structured pruning of whole channels or filters, which removes entire dense chunks of computation and gives a speedup any hardware gets. Option A misattributes the problem to a driver issue, when the real cause is a mismatch between the pruning granularity and what dense hardware can exploit, not a software update. Option C invents a sparsity threshold the worksheet never states, and the issue is not the percentage but the unstructured pattern itself. Option D overgeneralizes a single unstructured-pruning failure into a claim that no pruning strategy ever produces speedup, contradicting the worksheet's own point about structured pruning.

**19.8** Lecture 19 | A standard convolution layer has kernel size K = 3, input channels Cin = 16, and output channels Cout = 32. Following the worksheet's method, what are the standard convolution's parameters, the depthwise-separable version's parameters, and the approximate reduction factor?
- A. Standard = 656, depthwise-separable = 4608, reduction is about 7 times
- B. Standard = 4608, depthwise-separable = 144, reduction is about 32 times
- C. Standard = 4608, depthwise-separable = 512, reduction is about 9 times
- D. Standard = 4608, depthwise-separable = 656, reduction is about 7 times

> ✅ **D**. The standard convolution has K times K times Cin times Cout parameters, which is 3 times 3 times 16 times 32, giving 4608, while the depthwise-separable version splits into a depthwise step of K times K times Cin, which is 144, plus a pointwise step of Cin times Cout, which is 512, totaling 656, so the reduction factor is 4608 divided by 656, about 7 times, in the same 8-to-9-times range the worksheet describes. Option A swaps which number belongs to which architecture, reversing the entire point that the separable version is cheaper. Option B only counts the depthwise step, 144, and forgets to add the pointwise step, understating the separable version's true cost. Option C only counts the pointwise step, 512, and forgets to add the depthwise step, again omitting half the calculation.

**19.9** Lecture 19 | A teacher model has 100 million parameters and 91 percent accuracy. A student trained from scratch on hard labels reaches 10 million parameters and 83 percent accuracy. The same student, distilled from the teacher, reaches 10 million parameters and 89 percent accuracy. Why train the large teacher at all, rather than only ever training the small student directly?
- A. The teacher is not actually needed; the 83 percent scratch-trained student could reach 89 percent simply by training for more epochs on the same hard labels
- B. Training the teacher is required by regulation for any model that will later be distilled, regardless of the accuracy numbers involved
- C. The teacher's soft probabilities carry richer information than hard labels alone, and distilling from it closes most of the gap the scratch-trained student left, recovering 6 of the 8 accuracy points, a result the small architecture could not reach with hard labels alone
- D. The teacher and the distilled student always end up with identical accuracy, so training the teacher first is simply a faster path to the same final number

> ✅ **C**. The worksheet's own numbers show the scratch-trained student stalls at 83 percent while the distilled student reaches 89 percent, the same 10 million parameters but taught with the teacher's soft probabilities instead of hard labels alone, recovering 6 of the 8 accuracy points lost by training small from scratch, which is the direct answer to why the larger model is trained first. Option A assumes more training epochs on hard labels alone would close the gap, but the worksheet's point is that hard labels themselves are the limitation, not training duration. Option B invents a regulatory requirement that has no basis in the worksheet's technical explanation. Option D wrongly claims the teacher and distilled student reach identical accuracy, when the numbers show the distilled student at 89 percent still trails the teacher's 91 percent.

**19.10** Lecture 19 | A model has 10 million parameters in fp32 and measures 35 ms latency. The device budget is 15 MB memory and 20 ms latency. After quantizing to int8, the model's size fits the memory budget, but latency is still 35 ms. What is the correct next step before declaring the model shippable?
- A. Apply additional latency-reducing moves such as distillation to a smaller student or an efficient architecture, then re-measure latency on the target hardware, and only declare it shippable once both memory and latency budgets are met and accuracy has been re-validated on real data
- B. Declare it shippable now, since fitting the memory budget after quantization is the only requirement that matters
- C. Increase the batch size to improve throughput, since a higher throughput number will satisfy the 20 ms per-image latency budget as well
- D. Quantize further to int4 without checking accuracy, since any additional bit-width reduction is guaranteed to bring latency under the 20 ms budget

> ✅ **A**. This mirrors the worksheet's own hit-a-device-budget worked example and practice problem, where quantization alone fixed memory but not latency, so additional moves like distillation or an efficient architecture are needed, and the honesty rule is to re-validate accuracy on real data only after both budgets are actually met, not to declare victory on one axis alone. Option B stops after satisfying only the memory axis, ignoring that the latency budget of 20 ms is still failed at 35 ms. Option C confuses throughput with latency, the exact distinction Part 2 of the worksheet warns against, since raising batch size to improve throughput would make per-image latency worse, not better, failing a real-time budget even further. Option D assumes further quantization is risk-free and guaranteed to fix latency, ignoring the accuracy-risk tradeoff the worksheet attaches to lower bit-widths and the fact that latency is not guaranteed to drop enough.


## Lecture 20 (10 MCQs)

**20.1** Lecture 20 | A model's speed can be limited by doing the arithmetic or by moving data between memory and the compute units. What determines which of these is the real bottleneck for a given layer on given hardware?
- A. Comparing the layer's arithmetic intensity, FLOPs divided by bytes moved, against the hardware's ridge point; below the ridge point the layer is memory-bound, above it the layer is compute-bound
- B. Counting the total number of parameters in the model; more parameters always means the model is compute-bound
- C. Checking whether the model runs on a GPU or a CPU; GPUs are always compute-bound and CPUs are always memory-bound
- D. Measuring wall-clock latency alone; a slower layer is always compute-bound and a faster layer is always memory-bound

> ✅ **A**. The worksheet's method is to compute arithmetic intensity, FLOPs divided by bytes moved, and compare it against the hardware's ridge point, the ratio of peak compute to peak bandwidth, since a layer below that ridge point is bottlenecked by data movement and a layer above it is bottlenecked by arithmetic. Option B substitutes parameter count for the actual comparison, but a model can have many parameters and still be memory-bound if its arithmetic intensity sits below the hardware's ridge point. Option C wrongly assigns a fixed bound-type to hardware categories, when the same GPU can run one memory-bound layer and one compute-bound layer depending on each layer's own arithmetic intensity. Option D conflates raw latency with the cause of that latency, when a slow layer could be slow for either reason and only the intensity-versus-ridge-point comparison reveals which.

**20.2** Lecture 20 | A model runs in PyTorch at 40 ms. It is exported to a runtime with no change to its weights or math, and it now runs at 12 ms. What is the source of this speedup?
- A. The runtime silently reduces the number of layers in the model, trading some accuracy for speed without telling the engineer
- B. The runtime always switches the model to a completely different, smaller architecture that approximates the original
- C. The runtime optimizes the computation graph itself, through operator fusion, kernel selection, precision lowering, and memory planning, so the identical math runs with far fewer memory round-trips and better kernels
- D. The runtime increases the batch size automatically, and the speedup is really a throughput gain being reported as if it were latency

> ✅ **C**. An inference runtime speeds a model up without changing its math by optimizing the graph, operator fusion, constant folding, kernel selection, precision lowering, and memory planning, and most of that gain comes from cutting memory round-trips, exactly matching the hook's same math, far fewer memory round-trips framing. Option A invents a silent layer-removal that would change the model's math, contradicting the premise that nothing about the math changed. Option B invents an architecture swap that the worksheet never describes; runtimes optimize the existing graph, they do not replace it with a different model. Option D confuses throughput and latency, a distinction from earlier worksheets, but the scenario explicitly reports the same single-inference latency number dropping, not a batch throughput figure.

**20.3** Lecture 20 | A layer performs 2 GFLOP and moves 0.5 GB of data. The hardware has a peak of 100 TFLOP/s and a peak bandwidth of 2 TB/s. Following the worksheet's roofline method, what is the arithmetic intensity, the ridge point, and is this layer compute-bound or memory-bound?
- A. Arithmetic intensity 50, ridge point 4, compute-bound
- B. Arithmetic intensity 4, ridge point 50, memory-bound
- C. Arithmetic intensity 0.25, ridge point 50, memory-bound
- D. Arithmetic intensity 4, ridge point 50, compute-bound

> ✅ **B**. Arithmetic intensity is FLOPs divided by bytes moved, 2 GFLOP divided by 0.5 GB, which is 4 FLOP per byte, and the ridge point is peak compute divided by peak bandwidth, 100 TFLOP/s divided by 2 TB/s, which is 50 FLOP per byte, and since 4 is well below 50, the layer is memory-bound. Option A swaps which number is the arithmetic intensity and which is the ridge point, reversing the entire comparison. Option C inverts the arithmetic intensity calculation, dividing bytes by FLOPs instead of FLOPs by bytes. Option D gets both numbers right but draws the opposite conclusion, calling a layer compute-bound when its intensity sits below the ridge point, which is the definition of memory-bound.

**20.4** Lecture 20 | A real-time system has a 40 ms latency budget. Pre-processing takes 6 ms, model inference takes 27 ms, and post-processing takes 9 ms. Does the pipeline fit the budget, and by how much?
- A. Total is 33 ms, which fits the budget with 7 ms to spare
- B. Total is 27 ms, which fits the budget, since only the model inference time counts against a latency budget
- C. Total is 42 ms, which fits the budget, since 42 rounds down to under 40 ms
- D. Total is 42 ms, which fails the budget by 2 ms

> ✅ **D**. A latency budget is a sum of the whole pipeline, pre-processing plus inference plus post-processing, so 6 plus 27 plus 9 is 42 ms, which exceeds the 40 ms budget by 2 ms. Option A miscalculates the sum, arriving at a number that does not match the three stated stage times added together. Option B wrongly counts only the model inference time, ignoring the worksheet's explicit point that pre and post-processing count too and that the bottleneck is often not the model. Option C asserts a false rounding rule; 42 ms does not become under 40 ms by any legitimate rounding, and a budget is a hard ceiling, not an approximate target.

**20.5** Lecture 20 | A wearable medical monitor must work with no internet connection and must never send patient data off the device. Cloud inference would add a 90 ms network round-trip plus 10 ms of inference time, while an equivalent edge model runs in 45 ms. The system's latency budget is 60 ms. Which deployment fits, and why?
- A. Cloud, because 90 plus 10 is only 100 ms, which is close enough to the 60 ms budget once network conditions are optimized
- B. Cloud, because a larger cloud model will always be more accurate than any model small enough to run on the wearable
- C. Edge, because at 45 ms it fits the 60 ms budget, and it also satisfies the offline and privacy requirements that cloud inference cannot meet regardless of its latency
- D. Either option works equally well, since the offline and privacy requirements only affect cost, not which deployment is technically valid

> ✅ **C**. The edge model's 45 ms fits comfortably under the 60 ms budget, and edge is also the only option that satisfies the offline requirement, since cloud needs connectivity, and the privacy requirement, since edge keeps data on the device while cloud sends it out. Option A miscalculates by claiming 100 ms is close enough to a 60 ms budget, which it clearly exceeds, and cloud also fails the offline and privacy requirements outright regardless of latency. Option B introduces an accuracy claim the scenario never raises, and even a more accurate cloud model would still violate the stated offline and privacy constraints. Option D wrongly treats offline and privacy as cost-only concerns, when the worksheet frames them as hard requirements that rule cloud out entirely for this task, independent of latency or cost.

**20.6** Lecture 20 | A shelf-audit model is deployed to 500 stores. A chain rebrands its packaging, and accuracy quietly drops, but no monitoring alert fires because fresh labels are scarce. What should have been monitored to catch this without labels, and what kind of problem is this?
- A. This is a model bug, not drift, so the fix is to retrain the exact same model architecture from scratch on the original training data
- B. This is input drift, since the product packaging changed and shifted the input distribution away from what the model saw during training; monitoring the distribution of model confidence scores or predicted classes over time can flag this shift without needing fresh ground-truth labels
- C. This cannot be caught without labels under any circumstances, so the only fix is to wait until enough new labelled data accumulates naturally
- D. This is a hardware failure at the edge devices, since accuracy drops in production are always caused by device degradation rather than changes in the input data

> ✅ **B**. This is input drift, the visual appearance of the products shifted away from what the model was trained on, and the worksheet's answer to monitoring without labels is to track proxies such as confidence score distributions or predicted class distributions, since a sudden shift in those signals is an early warning computable without ground truth. Option A misdiagnoses drift as a bug, when nothing about the model changed, only the world it operates on, so retraining on the same original data would not fix anything since that data no longer represents current packaging. Option C overstates the difficulty, ignoring that the worksheet specifically names label-free proxies like drift and confidence signals as the answer to exactly this situation. Option D invents a hardware explanation with no support in the scenario, when the described cause, a packaging rebrand, is explicitly a data-distribution change, not a device issue.

**20.7** Lecture 20 | An MLLM serving product is slow specifically because generating each new token from scratch means recomputing attention over the entire growing sequence every single step. Which optimization directly targets this bottleneck?
- A. Token reduction, since fewer visual tokens per image shrinks the input the model has to read before generating anything
- B. Speculative decoding, since a small draft model proposing tokens eliminates the need for the big model to compute attention at all
- C. Dynamic batching, since grouping multiple users' requests together removes the need to recompute attention for any individual request
- D. The KV cache, since storing past keys and values means each new token only needs a cheap incremental computation instead of a full quadratic recomputation over the whole sequence so far

> ✅ **D**. The KV cache is named specifically for this problem, storing past keys and values so each new token is cheap instead of a quadratic re-computation over the growing sequence, which is exactly the bottleneck described. Option A addresses a different problem, the size of the visual input at the start of generation, not the per-token recomputation cost during autoregressive generation. Option B misdescribes speculative decoding, which still requires the big model to verify proposed tokens using attention, it does not eliminate attention computation entirely. Option C misapplies dynamic batching, which raises serving throughput across concurrent requests but does not change the per-request computational pattern that causes quadratic recomputation within a single sequence.

**20.8** Lecture 20 | A cloud GPU instance costs $1.50 per hour and sustains a throughput of 150 images per second. Following the worksheet's method, what is the cost per million images?
- A. About $10.00 per million images
- B. About $27.78 per million images
- C. About $2.78 per million images
- D. About $0.15 per million images

> ✅ **C**. The instance produces 150 images per second times 3600 seconds, which is 540,000 images per hour, so cost per million images is 1.50 dollars divided by 540,000 images, then scaled up to a million, giving about 2.78 dollars, following the same method as the worksheet's 3.00 dollar and 200 images per second example. Option A overestimates by roughly scaling the price alone without correctly dividing by the actual hourly image count. Option B overestimates by roughly a factor of ten, consistent with dividing by images per second rather than images per hour. Option D underestimates by an order of magnitude, likely from misplacing a decimal point in the division.

**20.9** Lecture 20 | Fusing conv, batch-norm, and ReLU into a single kernel is described as directly attacking the memory-bound problem. Why does this fusion specifically help a memory-bound model, given that the total number of arithmetic operations does not change?
- A. Fusion reduces the number of arithmetic operations performed, which is what actually causes the speedup, since fewer operations always means less time regardless of memory movement
- B. Running three separate ops means writing the intermediate result to memory and reading it back twice between them; fusing into one kernel collapses those extra memory round-trips into a single pass, which is exactly the bottleneck a memory-bound model suffers from
- C. Fusion only helps because batch-norm is removed from the model entirely, eliminating one third of the total computation
- D. Fusion works by increasing the batch size internally, which raises throughput the same way dynamic batching does at the serving layer

> ✅ **B**. For a memory-bound model the true limit is data movement, not arithmetic, and running conv, batch-norm, and ReLU as three separate ops means each one writes its output to memory and the next one reads it back, while fusing them into one kernel means the data stays in fast on-chip memory the whole time, cutting memory round-trips exactly where the bottleneck lives, even though the arithmetic itself is unchanged. Option A contradicts the question's own premise that the arithmetic operation count does not change, and misattributes the speedup to a mechanism the worksheet explicitly rules out. Option C is factually wrong, since batch-norm still runs, it is folded into the convolution's weights as a fixed affine transform rather than being deleted, and its effect is still present in the fused computation. Option D confuses two unrelated concepts, graph-level operator fusion within a single inference call and serving-level batching across multiple requests, which operate at entirely different levels of the system.

**20.10** Lecture 20 | A hospital wants a chest X-ray triage assistant that must be fast at the point of care, keep patient data private, never miss a critical finding it is meant to flag, and stay accurate as scanners are replaced over the years. Which deployment design best satisfies all four requirements?
- A. Deploy a distilled, quantized, edge model for low latency and on-device privacy, but do not trade away recall on the critical-finding class when compressing it; monitor for input drift as scanners change and retrain and re-validate on real data before rollout, and route low-confidence predictions to a human specialist rather than letting the model decide alone
- B. Deploy a large cloud MLLM with no compression, since only the most capable model can be trusted to never miss a critical finding, and cloud scale handles any future scanner changes automatically
- C. Deploy a heavily quantized edge model optimized purely for the smallest possible size, accepting whatever accuracy results, since edge deployment inherently guarantees patient privacy regardless of any other design choice
- D. Deploy a cloud model behind a confidence threshold, and skip monitoring entirely, since a well-trained model does not need retraining once it reaches acceptable accuracy at launch

> ✅ **A**. This matches the worksheet's own capstone answer pattern, edge for latency and privacy, compression tools from WS18 to fit the device while explicitly protecting the safety-critical recall metric rather than trading it away, drift monitoring and re-validated retraining to handle scanner changes over time, and a human-in-the-loop guard for low-confidence cases, none of which any single tool alone provides. Option B ignores the offline and low-latency point-of-care requirement entirely and wrongly assumes cloud scale alone solves future scanner drift without any monitoring or retraining process. Option C treats size reduction as an unconditional goal and wrongly claims edge deployment alone guarantees privacy, when privacy also depends on how data is handled, not just where inference runs, and it explicitly abandons the never-miss-a-critical-finding requirement. Option D removes the monitoring and retraining loop entirely, contradicting the worksheet's central point that a deployed model is a loop, not a finish line, and models drift as the world, including scanner hardware, changes.
