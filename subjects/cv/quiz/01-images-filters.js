window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-01-01', block: '01',
    topic: 'Median filter and salt-and-pepper noise',
    skill: 'recognize', type: 'mcq',
    prompt: 'An image is corrupted by salt-and-pepper noise (random pure-white and pure-black pixels). Which filter should you apply first?',
    options: ['Mean (box) filter 3×3', 'Gaussian blur 3×3', 'Median filter 3×3', 'Bilateral filter'],
    answer: 2,
    why: 'Salt-and-pepper is impulse noise. A median sorts the nine neighbours and keeps the middle one; a 0 or 255 lands at an end of the sorted list and never becomes the middle, so the dot disappears [L1 Part 2].',
    wrong: {
      0: 'The mean adds the 255 (or 0) into the average, so the dot becomes a grey smudge instead of vanishing.',
      1: 'The Gaussian is also a weighted average; it smears each dot into a grey blob.',
      3: 'A 255 among values near 50 looks like a strong edge to the bilateral filter (very different brightness), so it is protected, not removed.'
    },
    source: 'Mid-sem Q1 (also Contest 1) · options rebuilt'
  },
  {
    id: 'cv-01-02', block: '01',
    topic: 'Images as arrays: grayscale H×W, colour H×W×3',
    skill: 'recognize', type: 'mcq',
    prompt: 'A 1280×720 colour image is read with <code>cv2.imread</code>. What is <code>img.shape</code>, and how many values does the array hold?',
    options: ['(1280, 720, 3), 2,764,800 values', '(720, 1280, 3), 2,764,800 values', '(3, 720, 1280), 2,764,800 values', '(720, 1280), 921,600 values'],
    answer: 1,
    why: 'NumPy/OpenCV shape is (height, width, channels). "1280×720" is 1280 wide and 720 tall, so the shape is (720, 1280, 3), and 720 × 1280 × 3 = 2,764,800 values.',
    wrong: {
      0: 'Width and height are swapped. The first axis is the number of rows, i.e. the height (720).',
      2: 'Channels-first (3, H, W) is the PyTorch tensor layout, not what cv2.imread returns.',
      3: 'That is a grayscale shape. cv2.imread loads colour by default, which adds the third axis of 3 (BGR).'
    },
    source: 'Mid-sem Q5 (also Contest 1) · options rebuilt'
  },
  {
    id: 'cv-01-03', block: '01',
    topic: 'Bilateral filter and edge preservation',
    skill: 'explain', type: 'mcq',
    prompt: 'How does the bilateral filter decide how much weight a neighbouring pixel gets?',
    options: [
      'A neighbour gets high weight only if it is near in position AND similar in brightness',
      'A neighbour gets high weight if it is near in position OR similar in brightness',
      'Every neighbour gets the same weight, as in a box filter',
      'Neighbours are sorted and only the middle value is used'
    ],
    answer: 0,
    why: 'The bilateral filter is a Gaussian plus a brightness check: a neighbour earns a real vote only if it is close in position and also close in brightness. Pixels across an edge fail the brightness check, so the edge stays sharp [L1 Part 2].',
    wrong: {
      1: 'With OR, a bright pixel right next to a dark one would still count (it is near), so the edge would blur. Both checks must pass.',
      2: 'Equal weights describe the box (mean) filter, which blurs edges.',
      3: 'Sorting and taking the middle is the median filter, not the bilateral.'
    },
    source: 'Mid-sem Q7 (also Contest 1) · options rebuilt'
  },
  {
    id: 'cv-01-04', block: '01',
    topic: 'Gaussian blur',
    skill: 'produce', type: 'mcq',
    prompt: 'Apply the Gaussian kernel <code>[1 2 1 / 2 4 2 / 1 2 1] ÷ 16</code> to a 3×3 patch whose eight border pixels are all 20 and whose centre is 100. What is the new centre value?',
    options: ['28', '30', '40', '100'],
    answer: 2,
    why: 'Corners 1 × 20 × 4 = 80; edge-neighbours 2 × 20 × 4 = 160; centre 4 × 100 = 400. Total 640 ÷ 16 = 40 [L1 P2].',
    wrong: {
      0: '28.9 is the flat 1/9 average (260 ÷ 9), not the Gaussian.',
      1: '30 is the worksheet\'s other example (centre 90, border 10: 480 ÷ 16).',
      3: '100 would mean the filter did nothing; the border pixels pull the centre down.'
    },
    source: 'L1 worksheet MCQ 6 (asked in the L1 revision quiz)'
  },
  {
    id: 'cv-01-05', block: '01',
    topic: 'Median filter and salt-and-pepper noise',
    skill: 'recognize', type: 'mcq',
    prompt: 'A pixel value of 240 sits in a 3×3 patch where every surrounding pixel is between 49 and 52. Which filter handles this best, and what value approximately replaces 240?',
    options: [
      'Median filter; about 50, because 240 is sorted to the last position and a normal neighbour value is chosen',
      'Gaussian blur; about 30, because centre-heavy weighting limits how much 240 pulls the output',
      'Bilateral filter; about 240, because the pixel is closest to itself in position',
      'Gaussian blur; about 72, because the average is pulled toward the outlier'
    ],
    answer: 0,
    why: 'Sorted, the patch is 49, 49, 50, 50, 51, 51, 52, 52, 240: the 5th value is 51, about 50. The spike lands last and never reaches the middle.',
    wrong: {
      1: 'The centre gets the largest Gaussian weight, so 240 pulls the result up (to about 98 here), not down to 30.',
      2: 'The bilateral treats 240 as an edge (very different brightness) and keeps it, so the spike survives.',
      3: 'About 72 is roughly the mean, which shows exactly why averaging is the wrong tool for a spike.'
    },
    source: 'L1 worksheet MCQ 10 (asked in the L1 revision quiz)'
  },
  {
    id: 'cv-01-06', block: '01',
    topic: 'Bilateral filter and edge preservation',
    skill: 'explain', type: 'mcq',
    prompt: 'A bilateral filter has parameters sigmaSpace and sigmaColor. A team sets sigmaColor = 5 (very small) when filtering a chest X-ray. What happens?',
    options: [
      'Only neighbours within a few brightness levels count, so even small noise is treated like an edge and gets near-zero weight; the filter barely denoises',
      'The filter only looks at the 5 pixels nearest the centre',
      'It is the correct default for medical images; smaller is always better',
      'It makes the bilateral filter behave exactly like a Gaussian'
    ],
    answer: 0,
    why: 'sigmaColor controls how different in brightness a neighbour may be and still count. At 5, noise differences of 10–20 levels already fail the check, so almost nothing is averaged and the image stays noisy.',
    wrong: {
      1: 'Spatial reach is set by sigmaSpace and the diameter, not by sigmaColor.',
      2: 'Too small a sigmaColor switches smoothing off; it is not a safe default.',
      3: 'A very LARGE sigmaColor makes every neighbour pass the brightness check, which is when the bilateral approaches a Gaussian.'
    },
    source: 'L1 worksheet MCQ 9 (asked in the L2 revision quiz)'
  },
  {
    id: 'cv-01-07', block: '01',
    topic: 'Median filter and salt-and-pepper noise',
    skill: 'explain', type: 'mcq',
    prompt: 'The median filter is described as "not a convolution". What property of convolution is missing from the median filter?',
    options: [
      'Convolution slides across the image; the median is applied only to the centre pixel',
      'Convolution uses a fixed grid of weights and a weighted sum; the median uses no weights and no multiplication, only sorting and selection',
      'Both are linear, but the median uses different weights',
      'Convolution kernels sum to 1; the median kernel sums to 9'
    ],
    answer: 1,
    why: 'Convolution multiplies each neighbour by a weight and adds. The median sorts the neighbours and picks the middle one: no weights, no multiplication, just ranking [L1 S5].',
    wrong: {
      0: 'Both slide across the whole image, recomputing every pixel.',
      2: 'The median is not linear and has no weights at all.',
      3: 'The median has no kernel of weights, so nothing "sums to 9".'
    },
    source: 'L1 worksheet MCQ 12'
  },
  {
    id: 'cv-01-08', block: '01',
    topic: 'Choosing a filter for the noise',
    skill: 'explain', type: 'mcq',
    prompt: 'A low-light security camera image has random grain everywhere AND occasional pure-white spike pixels. Which order of filters is best?',
    options: [
      'Gaussian blur first, then a median filter',
      'Median filter first, then Gaussian or bilateral smoothing',
      'Bilateral filter only',
      'Median filter only'
    ],
    answer: 1,
    why: 'Remove the spikes first with the median (sorting throws them out cleanly), then smooth the remaining random grain with a Gaussian, or a bilateral if edges matter.',
    wrong: {
      0: 'Gaussian first smears each spike into a grey blob that the median can no longer remove cleanly.',
      2: 'The bilateral treats a spike as an edge and keeps it.',
      3: 'The median handles spikes but is not the tool for fine random grain; averaging cancels random errors better.'
    },
    source: 'L1 worksheet MCQ 5'
  },
  {
    id: 'cv-01-09', block: '01',
    topic: 'Choosing a filter for the noise',
    skill: 'recognize', type: 'mcq',
    prompt: 'A retinal fundus image has random noise throughout, and the sharp optic-disc boundary must stay sharp for diagnosis. Which filter?',
    options: [
      'Bilateral filter: only neighbours close in position and in brightness are averaged, so the disc boundary stays crisp',
      'Gaussian blur: the centre gets the most weight, so boundaries are preserved',
      'Median filter: it never averages across boundaries',
      'Gaussian blur: there is no salt-and-pepper, so any convolution is fine'
    ],
    answer: 0,
    why: 'DECIDE table row 3: remove noise but keep edges sharp → bilateral. Bright disc pixels fail the brightness check for a dark neighbour, so the two sides never blend [L1 Part 4].',
    wrong: {
      1: 'Centre weighting does not stop averaging across an edge; the Gaussian softens the boundary.',
      2: 'The median is the tool for impulse (black/white dot) noise, not random grain.',
      3: 'The problem is the edge, not the noise type; a Gaussian would blur the boundary needed for diagnosis.'
    },
    source: 'L1 worksheet MCQ 8'
  },
  {
    id: 'cv-01-10', block: '01',
    topic: 'Gaussian blur',
    skill: 'explain', type: 'mcq',
    prompt: 'A Gaussian blur is applied to an image with a sharp edge (dark on the left, bright on the right). What happens to the edge?',
    options: [
      'It sharpens, because pixels that differ from the centre get more weight',
      'It is preserved, because the Gaussian detects boundaries',
      'It is unaffected; a Gaussian only changes flat regions',
      'It softens, because the Gaussian averages across the boundary, mixing dark and bright'
    ],
    answer: 3,
    why: 'A pixel next to the edge has neighbours on the other side; the weighted average pulls it toward them, so a sharp step becomes a ramp. This is the Gaussian\'s catch [L1 Part 2; S1].',
    wrong: {
      0: 'That describes a sharpening (high-pass) filter. The Gaussian gives less weight to farther pixels, never more to different ones.',
      1: 'The Gaussian has no idea where edges are; only the bilateral adds a brightness check.',
      2: 'Flat regions barely change at all; it is the edges that change most.'
    },
    source: 'L1 worksheet MCQ 4'
  },
  {
    id: 'cv-01-11', block: '01',
    topic: 'Convolution and kernels',
    skill: 'recognize', type: 'mcq',
    prompt: 'What is the border problem in convolution, and what does padding do?',
    options: [
      'Border pixels are noisier; padding adds a noise-free frame',
      'A kernel centred on a border pixel has neighbours outside the image; padding adds extra rows and columns (often zeros) so the kernel always has a full neighbourhood',
      'Padding makes the output bigger than the input',
      'Padding stops the kernel visiting the same pixel twice'
    ],
    answer: 1,
    why: 'At the edge the 3×3 window hangs off the image. Padding adds border values so every pixel, edges included, has nine values under the kernel [L1 Part 2].',
    wrong: {
      0: 'Border pixels are not noisier; the issue is missing neighbours.',
      2: 'Padding keeps the output the same size as the input; it does not enlarge it.',
      3: 'Overlapping windows are normal in convolution; padding has nothing to do with that.'
    },
    source: 'L1 worksheet MCQ 13'
  },
  {
    id: 'cv-01-12', block: '01',
    topic: 'Images as arrays: grayscale H×W, colour H×W×3',
    skill: 'recognize', type: 'mcq',
    prompt: 'A grayscale image is 480 pixels tall and 640 pixels wide. What is its NumPy shape, and what does the value 0 mean?',
    options: [
      '(3, 480, 640); 0 means white',
      '(480, 640, 3); 0 means fully transparent',
      '(640, 480); 0 means white',
      '(480, 640); 0 means black'
    ],
    answer: 3,
    why: 'Grayscale has one number per pixel, so the shape is (height, width) = (480, 640) with no channel axis. Intensity 0 is black and 255 is white [L1 Part 1].',
    wrong: {
      0: 'A leading 3 is a channels-first colour tensor, not grayscale; and 0 is black.',
      1: 'A trailing 3 is a colour image; pixel values are brightness, not transparency.',
      2: 'Height comes first (480), and 0 is black, not white.'
    },
    source: 'L1 worksheet MCQ 1'
  },
  {
    id: 'cv-01-13', block: '01',
    topic: 'Convolution and kernels',
    skill: 'produce', type: 'input',
    prompt: 'Apply the 1/9 box (averaging) kernel to the patch <code>[12 18 24 / 30 36 42 / 48 54 60]</code>. Type the new centre value.',
    accept: ['36'],
    why: 'Sum = 12 + 18 + 24 + 30 + 36 + 42 + 48 + 54 + 60 = 324; 324 ÷ 9 = 36. Forgetting to divide gives 324 [L1 P1].',
    source: 'L1 Practice P1'
  },
  {
    id: 'cv-01-14', block: '01',
    topic: 'Gaussian blur',
    skill: 'produce', type: 'input',
    prompt: 'Apply the Gaussian kernel <code>[1 2 1 / 2 4 2 / 1 2 1] ÷ 16</code> to the patch <code>[10 10 10 / 10 90 10 / 10 10 10]</code>. Type the new centre value.',
    accept: ['30'],
    why: 'Corners 1 × 10 × 4 = 40; edges 2 × 10 × 4 = 80; centre 4 × 90 = 360. Total 480 ÷ 16 = 30. The flat average would be only 170 ÷ 9 ≈ 18.9 [L1 Part 2].',
    source: 'L1 Part 2 worked example'
  },
  {
    id: 'cv-01-15', block: '01',
    topic: 'Median filter and salt-and-pepper noise',
    skill: 'produce', type: 'input',
    prompt: 'Median filter on the patch <code>[60 62 61 / 59 0 63 / 58 64 60]</code> (the 0 is a pepper pixel). Type the new centre value.',
    accept: ['60'],
    why: 'Sorted: 0, 58, 59, 60, 60, 61, 62, 63, 64. The 5th (middle) value is 60. The 0 sits first and never reaches the middle [L1 P3].',
    source: 'L1 Practice P3'
  },
  {
    id: 'cv-01-16', block: '01',
    topic: 'Images as arrays: grayscale H×W, colour H×W×3',
    skill: 'produce', type: 'input',
    prompt: 'How many numbers does a 1920×1080 colour image hold? Type the number (digits only, no commas).',
    accept: ['6,220,800', '6220800'],
    why: 'Shape (1080, 1920, 3): 1080 × 1920 = 2,073,600 pixels, × 3 channels = 6,220,800 numbers [L1 R2].',
    source: 'L1 Reflect R2'
  }
);
