window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-03-01', block: '03',
    topic: 'Canny edge detection: smoothing, gradient, non-maximum suppression, hysteresis',
    skill: 'recognize', type: 'mcq',
    prompt: 'Which stage of the Canny edge detector thins edges down to a single pixel wide?',
    options: ['Gaussian smoothing', 'Sobel gradient', 'Non-maximum suppression', 'Hysteresis thresholding'],
    answer: 2,
    why: 'Non-maximum suppression keeps only the local maximum of the gradient across the edge and zeroes its neighbours, turning a thick ridge into a 1-pixel line [L3 Part 4].',
    wrong: {
      0: 'Smoothing removes noise before the gradient; if anything it widens edges.',
      1: 'Sobel produces the gradient, which is the thick, blurry band that still needs thinning.',
      3: 'Hysteresis decides which edge pixels survive (strong, or weak but connected); it links edges, it does not thin them.'
    },
    source: 'Mid-sem Q3 (also Contest 1) · options rebuilt'
  },
  {
    id: 'cv-03-02', block: '03',
    topic: 'Thresholding: global, Otsu and adaptive',
    skill: 'explain', type: 'mcq',
    prompt: 'When does Otsu\'s automatic thresholding fail, and what should you use then?',
    options: [
      'When the histogram has two clear humps; use a manual T instead',
      'When lighting changes strongly across the image; use adaptive thresholding (a local T per region)',
      'When the image is larger than 1000 pixels; downsample it first',
      'When no pixel reaches 255; normalise the image first'
    ],
    answer: 1,
    why: 'Otsu picks ONE global T from the whole histogram. With a shadow across part of the frame, no single cutoff fits every region. Adaptive thresholding computes a different T for each region [L3 Part 1].',
    wrong: {
      0: 'Two clear humps (bimodal) is exactly when Otsu works best.',
      2: 'Image size does not matter to Otsu; it only looks at the histogram.',
      3: 'Otsu does not need values at 255; it finds the best split wherever the humps are.'
    },
    source: 'Mid-sem Q6 (also Contest 1) · options rebuilt'
  },
  {
    id: 'cv-03-03', block: '03',
    topic: 'Morphology: erosion, dilation, opening, closing',
    skill: 'recognize', type: 'mcq',
    prompt: 'A binary mask has small white specks in the background. You must remove them and keep the object\'s size. Which operation?',
    options: ['Erosion alone', 'Dilation alone', 'Opening (erode, then dilate)', 'Closing (dilate, then erode)'],
    answer: 2,
    why: 'Erosion kills the specks (they are too small to survive), and the dilation that follows grows the object back to about its original size [L3 Part 2].',
    wrong: {
      0: 'Erosion removes the specks but also shrinks the object, and the question asks to keep its size.',
      1: 'Dilation grows the specks, making them bigger.',
      3: 'Closing fills small black holes inside the object; its first step (dilation) would grow the specks.'
    },
    source: 'Mid-sem Q12 (also Contest 1) · options rebuilt'
  },
  {
    id: 'cv-03-04', block: '03',
    topic: 'Thresholding: global, Otsu and adaptive',
    skill: 'produce', type: 'mcq',
    prompt: 'Threshold the row <code>[70, 200, 110, 255, 40, 150]</code> at T = 120 (pixel ≥ 120 → 255, else 0).',
    options: ['[0, 255, 0, 255, 0, 255]', '[255, 255, 0, 255, 0, 255]', '[0, 255, 255, 255, 0, 255]', '[0, 255, 0, 255, 255, 255]'],
    answer: 0,
    why: '70, 110 and 40 are below 120 → 0; 200, 255 and 150 are ≥ 120 → 255 [L3 P1, official].',
    wrong: {
      1: '70 is below 120, so it must be 0.',
      2: '110 is close to 120 but still below it, so it must be 0.',
      3: '40 is below 120, so it must be 0.'
    },
    source: 'L3 worksheet MCQ 1 (Practice P1)'
  },
  {
    id: 'cv-03-05', block: '03',
    topic: 'Thresholding: global, Otsu and adaptive',
    skill: 'recognize', type: 'mcq',
    prompt: 'A histogram has two clear humps, a dark one around 50 and a bright one around 200. Which method chooses T automatically, and roughly where?',
    options: [
      'Otsu\'s method; in the valley between the humps, about 125',
      'Adaptive thresholding; a different T per region',
      'Global histogram equalization; it stretches the humps first',
      'Canny; it uses the two peaks as its hysteresis thresholds'
    ],
    answer: 0,
    why: 'Otsu finds the cutoff that makes each of the two groups as tight as possible. For humps at 50 and 200 that is the valley, about 125 [L3 Part 1].',
    wrong: {
      1: 'Adaptive thresholding is for uneven lighting; with two clean humps one global T is enough.',
      2: 'Equalization changes contrast; it does not choose a threshold.',
      3: 'Canny finds edges; its t1 and t2 are gradient thresholds, not intensity humps.'
    },
    source: 'L3 worksheet MCQ 2'
  },
  {
    id: 'cv-03-06', block: '03',
    topic: 'Contours and counting objects',
    skill: 'produce', type: 'mcq',
    prompt: 'Contour detection returns blob areas {920, 1050, 25, 980, 12, 1100}. A filter keeps only area > 100. How many blobs are kept?',
    options: ['5', '3', '4', '6'],
    answer: 2,
    why: '920, 1050, 980 and 1100 are above 100; 25 and 12 are dropped as noise. Count = 4 [L3 P3, official].',
    wrong: {
      0: '5 would drop only one blob, but both 25 and 12 fail the filter.',
      1: '3 would drop a real blob; all four large areas are well above 100.',
      3: '6 would keep the noise blobs 25 and 12.'
    },
    source: 'L3 worksheet MCQ 4 (Practice P3)'
  },
  {
    id: 'cv-03-07', block: '03',
    topic: 'Canny edge detection: smoothing, gradient, non-maximum suppression, hysteresis',
    skill: 'recognize', type: 'mcq',
    prompt: 'Name the four stages of the Canny edge detector in the correct order.',
    options: [
      'Gradient (Sobel), smooth (Gaussian), non-max suppression, hysteresis',
      'Smooth (Gaussian), non-max suppression, gradient (Sobel), hysteresis',
      'Gradient (Sobel), non-max suppression, smooth (Gaussian), hysteresis',
      'Smooth (Gaussian), gradient (Sobel), non-max suppression, hysteresis'
    ],
    answer: 3,
    why: 'Smooth, gradient, thin, link: remove noise, find the change, thin it to one pixel, then keep strong edges and the weak ones connected to them [L3 Part 4].',
    wrong: {
      0: 'The gradient must come after smoothing, or noise is reported as edges.',
      1: 'NMS thins the gradient, so the gradient must exist before NMS.',
      2: 'Smoothing at stage 3 is too late: noise has already produced false gradients.'
    },
    source: 'L3 worksheet MCQ 5'
  },
  {
    id: 'cv-03-08', block: '03',
    topic: 'Morphology: erosion, dilation, opening, closing',
    skill: 'explain', type: 'mcq',
    prompt: 'A segmentation mask has background speckle AND small holes inside the object. The worksheet says run opening first, then closing. Why does the order matter?',
    options: [
      'It does not; opening and closing commute',
      'Erosion cannot run on a mask with holes',
      'Closing first is always preferred because dilation is more stable',
      'Closing first would grow the specks (and maybe merge them into the object) before any erosion; opening first clears the background, then closing fills the holes'
    ],
    answer: 3,
    why: 'Opening-then-closing and closing-then-opening give different results. Clearing the specks first means the closing\'s dilation has nothing stray to grow [L3 Part 2; R4].',
    wrong: {
      0: 'The worksheet states the order changes the result.',
      1: 'Erosion runs on any binary mask.',
      2: 'Closing first is the risky order here, as explained in the right option.'
    },
    source: 'L3 worksheet MCQ 6'
  },
  {
    id: 'cv-03-09', block: '03',
    topic: 'Canny edge detection: smoothing, gradient, non-maximum suppression, hysteresis',
    skill: 'explain', type: 'mcq',
    prompt: 'In Canny\'s hysteresis stage, a pixel whose gradient lies between t1 (low) and t2 (high) is a "weak edge". When is it kept?',
    options: [
      'Never; only pixels above t2 survive',
      'If its average with its neighbours exceeds t1',
      'If its direction matches the nearest strong edge, whether connected or not',
      'Only if it is connected to a strong edge (above t2)'
    ],
    answer: 3,
    why: 'Strong edges are kept; weak edges survive only when they link to a strong one, so faint parts of a real boundary stay while isolated noise blips are dropped [L3 Part 4].',
    wrong: {
      0: 'Then faint parts of real boundaries would break up; hysteresis exists to keep them.',
      1: 'No averaging happens in hysteresis.',
      2: 'The rule is spatial connection, not direction alone.'
    },
    source: 'L3 worksheet MCQ 10'
  },
  {
    id: 'cv-03-10', block: '03',
    topic: 'Morphology: erosion, dilation, opening, closing',
    skill: 'recognize', type: 'mcq',
    prompt: 'A binary mask has small black holes inside a white region. Which operation fills them while keeping the outer size?',
    options: [
      'Opening (erosion then dilation)',
      'Erosion alone',
      'Closing (dilation then erosion)',
      'Dilation alone'
    ],
    answer: 2,
    why: 'Dilation grows white into the holes and fills them; the erosion after it shrinks the outer boundary back to about its original size [L3 Part 2].',
    wrong: {
      0: 'Opening removes white specks; its erosion would make the holes bigger first.',
      1: 'Erosion shrinks white, so holes grow.',
      3: 'Dilation fills the holes but also makes the object bigger.'
    },
    source: 'L3 worksheet MCQ 13'
  },
  {
    id: 'cv-03-11', block: '03',
    topic: 'Canny edge detection: smoothing, gradient, non-maximum suppression, hysteresis',
    skill: 'explain', type: 'mcq',
    prompt: 'Why must Gaussian smoothing come before the Sobel gradient in Canny?',
    options: [
      'Smoothing increases resolution so Sobel has more pixels',
      'Sobel measures sharp intensity change, and random noise also looks like sharp change, so noise must go first or it is reported as edges',
      'Smoothing converts the image to grayscale',
      'Sobel needs an equalized histogram'
    ],
    answer: 1,
    why: 'A gradient operator responds to any rapid change. Without smoothing, every noisy pixel produces a false edge [L3 R6].',
    wrong: {
      0: 'Blurring does not add pixels or resolution.',
      2: 'Grayscale conversion is a separate step (cvtColor).',
      3: 'Sobel works on any image; equalization is not required.'
    },
    source: 'L3 worksheet MCQ 12'
  },
  {
    id: 'cv-03-12', block: '03',
    topic: 'Contours and counting objects',
    skill: 'explain', type: 'mcq',
    prompt: 'A night camera shows headlights as bright blobs on a dark road. You must count vehicles per minute with no deep learning. Which pipeline?',
    options: [
      'CLAHE for contrast → threshold to a mask → opening then closing → contours with an area filter → count',
      'Canny → count edges per frame → divide by average edge length',
      'Contours on the raw frame → filter by brightness → threshold the areas',
      'Global equalization → Canny → count closed edge loops'
    ],
    answer: 0,
    why: 'Enhance contrast (L2), threshold to a mask, clean it with morphology, then count with contours and an area filter, tallied over frames [L3 Part 4 scenario].',
    wrong: {
      1: 'Edge counts do not map to objects; one blob gives many edge pixels.',
      2: 'findContours needs a binary mask; the raw frame is not one.',
      3: 'Global equalization amplifies noise at night, and edge loops are fragile to count.'
    },
    source: 'L3 worksheet MCQ 8'
  },
  {
    id: 'cv-03-13', block: '03',
    topic: 'Thresholding: global, Otsu and adaptive',
    skill: 'explain', type: 'mcq',
    prompt: 'Object pixels range 80–200 and background 0–50. If T is set to 30, what happens to the mask?',
    options: [
      'The mask is perfect; 30 lies between the groups',
      'Background pixels from 30 to 50 become white, merging with the object',
      'The object disappears because 30 is below 80',
      'The mask is all zeros'
    ],
    answer: 1,
    why: 'Every pixel ≥ 30 becomes 255, so the brighter part of the background turns white too. A bad T destroys the mask; choosing T is the whole game [L3 R1].',
    wrong: {
      0: 'The gap between the groups is 50–80; 30 is inside the background range.',
      2: 'Object pixels are all ≥ 30, so they stay white.',
      3: 'A low T makes more pixels white, not fewer.'
    },
    source: 'L3 worksheet MCQ 11'
  },
  {
    id: 'cv-03-14', block: '03',
    topic: 'Contours and counting objects',
    skill: 'produce', type: 'input',
    prompt: 'Contour areas are {950, 1020, 30}. Keep only area > 100. How many objects are counted?',
    accept: ['2'],
    why: '950 and 1020 pass; 30 is dropped as noise. Count = 2 [L3 Part 3].',
    source: 'L3 Part 3 worked example'
  },
  {
    id: 'cv-03-15', block: '03',
    topic: 'Canny edge detection: smoothing, gradient, non-maximum suppression, hysteresis',
    skill: 'produce', type: 'input',
    prompt: 'Apply the Sobel-x kernel <code>[−1 0 1 / −2 0 2 / −1 0 1]</code> to the patch <code>[10 10 200 / 10 10 200 / 10 10 200]</code>. Type gx.',
    accept: ['760'],
    why: 'Right column: 200 × 1 + 200 × 2 + 200 × 1 = 800. Left column: 10 × (−1) + 10 × (−2) + 10 × (−1) = −40. Middle × 0 = 0. gx = 800 − 40 = 760: a large gradient, so an edge.',
    source: 'new example (Sobel stage of L3 Part 4)'
  },
  {
    id: 'cv-03-16', block: '03',
    topic: 'Morphology: erosion, dilation, opening, closing',
    skill: 'produce', type: 'input',
    prompt: 'A 3×3 mask has a single white pixel (1) in the centre and 0 everywhere else. After one dilation with a 3×3 structuring element, how many pixels are white?',
    accept: ['9'],
    why: 'Dilation: a pixel becomes white if ANY pixel under the element is white. Every one of the nine pixels has the centre in its 3×3 window, so all 9 become 1. (Erosion would give 0.) [L3 Part 2]',
    source: 'L3 Part 2 worked example'
  }
);
