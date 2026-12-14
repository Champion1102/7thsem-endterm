window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-02-01', block: '02',
    topic: 'HSV and thresholding hue',
    skill: 'recognize', type: 'mcq',
    prompt: 'You must detect a red object under changing lighting, after converting the image to HSV. Which channel do you threshold?',
    options: ['H (Hue)', 'S (Saturation)', 'V (Value)', 'All three of R, G and B'],
    answer: 0,
    why: 'Hue carries which colour the pixel is. When the light changes, mostly V (brightness) changes while H stays put: bright red and shaded red both have H = 0 [L2 Part 1].',
    wrong: {
      1: 'S is how vivid the colour is; it does not name the colour, and greys and pastels share low S whatever their hue.',
      2: 'V is brightness, exactly the thing the lighting changes. A V rule would break in shade.',
      3: 'RGB mixes colour and brightness; a shadow lowers all three channels, which is the problem HSV was chosen to avoid.'
    },
    source: 'Mid-sem Q4 (also Contest 1) · options rebuilt'
  },
  {
    id: 'cv-02-02', block: '02',
    topic: 'LAB and enhancing L',
    skill: 'recognize', type: 'mcq',
    prompt: 'You want to apply CLAHE (contrast-limited adaptive histogram equalization) to a colour photo without shifting its colours. Where do you apply it?',
    options: [
      'Separately on each of the R, G and B channels',
      'On the L channel after converting BGR → LAB, then convert back',
      'On the H channel after converting BGR → HSV',
      'On the whole BGR image at once with cv2.equalizeHist'
    ],
    answer: 1,
    why: 'LAB puts all brightness in L and all colour in a and b. Enhancing only L changes contrast while a and b stay untouched, so there is no colour cast [L2 Part 1–2].',
    wrong: {
      0: 'Changing R, G and B independently changes their ratios, which shifts the colours (a tint).',
      2: 'H is the colour itself; equalizing it would change which colours the pixels are.',
      3: 'cv2.equalizeHist accepts one channel only, and global equalization is not CLAHE.'
    },
    source: 'Mid-sem Q11 (also Contest 1) · options rebuilt'
  },
  {
    id: 'cv-02-03', block: '02',
    topic: 'CLAHE: clipLimit and tileGridSize',
    skill: 'explain', type: 'mcq',
    prompt: 'In CLAHE, what happens when you raise <code>clipLimit</code> (for example from 2.0 to 8.0)?',
    options: [
      'More contrast, but more noise amplification',
      'Less contrast and less noise',
      'The tiles get smaller, so the enhancement becomes more local',
      'Nothing changes except the number of histogram bins'
    ],
    answer: 0,
    why: 'clipLimit caps the histogram peaks before each tile is equalized. A higher cap lets taller peaks through, so each tile gets more contrast; but tall peaks are often noise, so noise is amplified more [L2 R6].',
    wrong: {
      1: 'That is what LOWERING clipLimit does: a milder, safer enhancement.',
      2: 'Tile size is the other knob, tileGridSize; clipLimit does not change the tiles.',
      3: 'The number of bins is not a CLAHE knob; clipLimit changes how much each tile is stretched.'
    },
    source: 'Mid-sem Q17 (also Contest 1; and the L2–3 revision quiz, clipLimit 2 → 8) · options rebuilt'
  },
  {
    id: 'cv-02-04', block: '02',
    topic: 'CLAHE: clipLimit and tileGridSize',
    skill: 'explain', type: 'mcq',
    prompt: 'A YOLO (You Only Look Once) detector misses pedestrians in a dark, foggy night-time CCTV feed. You cannot retrain the model. Which preprocessing pipeline does the worksheet prescribe?',
    options: [
      'Global histogram equalization on the BGR image, then YOLO',
      'BGR → HSV, threshold V to remove dark pixels, then YOLO',
      'BGR → LAB, CLAHE on the L channel, LAB → BGR, then YOLO',
      'Gaussian blur to reduce the fog, then a median filter, then YOLO'
    ],
    answer: 2,
    why: 'LAB isolates brightness in L; CLAHE brightens dark regions tile by tile and its clip stops fog and noise being amplified; converting back gives YOLO a natural colour image. No retraining needed [L2 Part 4 scenario].',
    wrong: {
      0: 'cv2.equalizeHist works on one channel, and one global mapping mishandles uneven night lighting and amplifies noise.',
      1: 'Thresholding V throws pixels away; it does not improve contrast, and dark people would be removed.',
      3: 'Blurring removes detail and does nothing for low contrast; the problem is darkness, not salt-and-pepper noise.'
    },
    source: 'Contest 1 (YOLO at night, no retraining) and the L2–3 revision quiz · wording from L2 worksheet MCQ 7'
  },
  {
    id: 'cv-02-05', block: '02',
    topic: 'LAB and enhancing L',
    skill: 'explain', type: 'mcq',
    prompt: 'A team wants to brighten a dark retinal fundus image without any colour cast. (A) add 50 to each of R, G, B; or (B) convert to LAB, apply CLAHE to L only, and convert back. Which is correct?',
    options: [
      'A: adding equally to all channels preserves colour',
      'B: LAB isolates brightness in L while a and b hold colour, so enhancing L alone changes brightness without touching colour',
      'Both are equivalent',
      'A for bright images; B only if the image is already in LAB'
    ],
    answer: 1,
    why: 'The worksheet\'s rule: contrast enhancement is done on L, not on R, G, B. Only L changes, so a and b (the colour) are untouched [L2 Part 1].',
    wrong: {
      0: 'Adding a constant changes the channel ratios and saturates bright channels at 255, which shifts the colour; it also adds no contrast.',
      2: 'They differ: B changes only lightness and adds local contrast; A changes all three channels.',
      3: 'Any colour image can be converted to LAB; the pipeline does exactly that conversion.'
    },
    source: 'L2 worksheet MCQ 6 (asked in the L2 revision quiz)'
  },
  {
    id: 'cv-02-06', block: '02',
    topic: 'HSV and thresholding hue',
    skill: 'recognize', type: 'mcq',
    prompt: 'A colour-based detector must find green traffic lights at dawn and at midday. Which colour space and channel do you threshold?',
    options: [
      'LAB; threshold the a channel because it carries green–red',
      'HSV; threshold H, because hue carries colour identity regardless of brightness',
      'BGR; threshold G high, because green lights are bright',
      'HSV; threshold V, because lights are brighter than the background'
    ],
    answer: 1,
    why: 'DECIDE row 1: colour detection that must survive lighting changes → HSV, threshold H. Dawn and midday differ mainly in V; the green hue stays the same.',
    wrong: {
      0: 'LAB is the worksheet\'s choice for brightening without colour shift, not for colour detection.',
      2: 'G drops at dawn along with R and B, so a fixed G threshold breaks.',
      3: 'V is the brightness that changes between dawn and midday; it does not say "green".'
    },
    source: 'L2 worksheet MCQ 9 (asked in the L2 revision quiz)'
  },
  {
    id: 'cv-02-07', block: '02',
    topic: 'Histograms and global histogram equalization',
    skill: 'recognize', type: 'mcq',
    prompt: 'A foggy photo has all its pixels between 140 and 180. A student applies global histogram equalization. What happens?',
    options: [
      'All pixels map to 160, the midpoint',
      'Values shift left by 140 to run 0–40',
      'Equalization fails because the range does not include 0 or 255',
      'The cluster is stretched: 140 maps near 0, 180 near 255, using the cumulative pixel count'
    ],
    answer: 3,
    why: 'Equalization remaps each value by the CDF (cumulative distribution function), pushing the darkest toward 0 and the brightest toward 255, so the narrow band fills the full range [L2 Part 2].',
    wrong: {
      0: 'Mapping everything to one value would destroy contrast, the opposite of equalization.',
      1: 'A shift keeps the band 40 levels wide; equalization stretches it.',
      2: 'A narrow band is exactly the case equalization is for.'
    },
    source: 'L2 worksheet MCQ 10 (asked in the L2–3 revision quiz)'
  },
  {
    id: 'cv-02-08', block: '02',
    topic: 'RGB/BGR and why it breaks under lighting changes',
    skill: 'explain', type: 'mcq',
    prompt: 'A program detects a red ball with the rule "R > 200". It works in bright light (255, 0, 0) but fails in shade (120, 0, 0). What does this show?',
    options: [
      'The camera sensor adds noise to all three channels',
      'The rule is too strict; "R > 100" would fix it without changing colour space',
      'The ball\'s colour really changed in the shade',
      'RGB mixes colour and brightness into the same numbers, so a lighting change moves R even though the hue is the same'
    ],
    answer: 3,
    why: 'RGB entangles colour and brightness: any task that must survive lighting changes is fighting the representation itself. In HSV both pixels have H = 0 [L2 Part 1].',
    wrong: {
      0: 'Noise is a different problem; here the drop from 255 to 120 is the shadow.',
      1: 'A looser threshold just fails in a darker shadow; the representation is still wrong.',
      2: 'The ball is still red to the eye; only the light changed.'
    },
    source: 'L2 worksheet MCQ 1'
  },
  {
    id: 'cv-02-09', block: '02',
    topic: 'Histograms and global histogram equalization',
    skill: 'explain', type: 'mcq',
    prompt: 'Global histogram equalization is applied to a surveillance image: half bright sky (180–255), half a dark person (20–60). What goes wrong?',
    options: [
      'The person becomes invisible because all dark pixels map to one value',
      'The sky becomes uniform grey',
      'The single mapping is driven by the many sky pixels; the few dark pixels are over-stretched, amplifying noise so the person looks grainy',
      'Nothing; the two regions are enhanced independently'
    ],
    answer: 2,
    why: 'One global mapping treats the dark region and the bright sky with the same rule. It over-brightens shadows, blows out highlights and amplifies noise. CLAHE\'s local tiles fix this [L2 R5, S4].',
    wrong: {
      0: 'Equalization spreads dark values apart rather than merging them; the problem is that it spreads them too hard.',
      1: 'Equalization does not average pixels; the sky keeps its detail range.',
      3: 'Independent, per-region enhancement is what CLAHE does; global equalization uses one mapping.'
    },
    source: 'L2 worksheet MCQ 4'
  },
  {
    id: 'cv-02-10', block: '02',
    topic: 'CLAHE: clipLimit and tileGridSize',
    skill: 'explain', type: 'mcq',
    prompt: 'CLAHE differs from global histogram equalization in two ways. Which option names both, with the problem each solves?',
    options: [
      'A larger kernel (solves blur) and all three RGB channels at once (solves colour shift)',
      'Global with a clip limit (solves over-brightening) and grayscale only (solves colour shift)',
      'Adaptive kernel sizes (solves edge blur) and unit-area histograms (solves noise)',
      'Each tile equalized locally (solves over-brightening under uneven light) and histogram peaks clipped before equalizing (solves noise amplification)'
    ],
    answer: 3,
    why: 'CLAHE = local equalization per tile (no global over-brightening) + clip limit (no noise amplification). It is applied to the L channel so colour is preserved [L2 S5].',
    wrong: {
      0: 'CLAHE has no blur kernel, and applying it to R, G, B separately would shift colours.',
      1: 'CLAHE is adaptive (local), not global.',
      2: 'Neither idea is about edge blur or unit area; they are tiles and clipping.'
    },
    source: 'L2 worksheet MCQ 5'
  },
  {
    id: 'cv-02-11', block: '02',
    topic: 'HSV and thresholding hue',
    skill: 'recognize', type: 'mcq',
    prompt: 'After <code>cv2.cvtColor(img, cv2.COLOR_BGR2HSV)</code>, what is the range of the H channel in OpenCV?',
    options: ['0 to 360', '0 to 179', '0 to 255', '0 to 100'],
    answer: 1,
    why: 'Hue is an angle of 0–360°, but OpenCV halves it to fit one byte, so H runs 0–179. Thresholds must use this range or they silently fail [L2 Part 1].',
    wrong: {
      0: '0–360 is the textbook angle; OpenCV stores half of it.',
      2: 'S and V run 0–255 in OpenCV, but H does not.',
      3: 'Percent scales are used by some paint programs, not by OpenCV.'
    },
    source: 'L2 worksheet MCQ 11'
  },
  {
    id: 'cv-02-12', block: '02',
    topic: 'LAB and enhancing L',
    skill: 'recognize', type: 'mcq',
    prompt: 'LAB is called "perceptually uniform". What does that mean?',
    options: [
      'Equal numeric differences in LAB look like equal differences to the human eye',
      'L, a and b all have the same numeric range',
      'LAB is unaffected by camera white balance',
      'a and b are always zero'
    ],
    answer: 0,
    why: 'Perceptually uniform: equal numeric steps look like equal changes to the eye, so a distance in LAB matches how different two colours look [L2 key terms].',
    wrong: {
      1: 'Equal ranges would be a numeric convenience, not a statement about perception.',
      2: 'White balance changes the a and b values too; LAB does not undo it.',
      3: 'a and b are zero only for neutral greys; coloured pixels have non-zero a, b.'
    },
    source: 'L2 worksheet MCQ 12'
  },
  {
    id: 'cv-02-13', block: '02',
    topic: 'CLAHE: clipLimit and tileGridSize',
    skill: 'recognize', type: 'mcq',
    prompt: 'According to the worksheet, what does making CLAHE\'s tiles smaller do?',
    options: [
      'Each tile is equalized from fewer, nearer pixels, so the enhancement becomes more local',
      'It reduces computation but has no effect on locality',
      'Each tile holds more pixels, so it behaves more like global equalization',
      'It lowers the effective clipLimit automatically'
    ],
    answer: 0,
    why: 'tileGridSize sets how local the enhancement is: smaller tiles = more local. Each region is equalized from its own nearby range, so contrast follows local lighting more closely [L2 R7].',
    wrong: {
      1: 'Tile size directly controls locality.',
      2: 'Smaller tiles hold fewer pixels, not more; bigger tiles behave more like global equalization.',
      3: 'clipLimit is a separate knob.'
    },
    source: 'L2 worksheet MCQ 13 (reworded to "smaller tiles")'
  },
  {
    id: 'cv-02-14', block: '02',
    topic: 'Histograms and global histogram equalization',
    skill: 'produce', type: 'input',
    prompt: 'A 4×4 patch has 16 pixels with counts: 100 → 2, 105 → 2, 110 → 3, 115 → 3, 120 → 3, 125 → 1, 130 → 2. Using <code>new = round((CDF(v) − CDF_min) ÷ (N − CDF_min) × 255)</code>, what does 110 become?',
    accept: ['91'],
    why: 'CDF(110) = 2 + 2 + 3 = 7; CDF_min = 2; N = 16. (7 − 2) ÷ 14 × 255 = 91.07 → 91. The same formula sends 100 → 0 and 130 → 255 (checked with cv2.equalizeHist).',
    source: 'new example on the L2 Part 2 patch'
  },
  {
    id: 'cv-02-15', block: '02',
    topic: 'HSV and thresholding hue',
    skill: 'produce', type: 'input',
    prompt: 'A red ball in shade has RGB (120, 0, 0). In OpenCV HSV it is H = 0, S = 255, V = ?. Type V.',
    accept: ['120'],
    why: 'V is the brightness: the largest of R, G, B, here 120. In sun the same ball is H 0, S 255, V 255; only V changed, from 255 to 120, while H stayed 0 [L2 Part 1].',
    source: 'L2 Part 1 HSV table'
  }
);
