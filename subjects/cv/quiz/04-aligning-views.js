window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-04-01', block: '04', topic: 'Lowe ratio test', skill: 'produce', type: 'mcq',
    prompt: 'Feature matching uses Lowe\'s ratio test with threshold 0.75. For one keypoint the best match distance is 30 and the second-best is 36. What happens to this match?',
    options: [
      'Accepted, because 30 is a small distance',
      'Rejected, because 30 / 36 = 0.83, which is above 0.75',
      'Accepted, because 30 / 36 = 0.83, which is above 0.75',
      'Rejected, because RANSAC must run before the ratio test'
    ],
    answer: 1,
    why: 'Ratio = best ÷ second-best = 30 ÷ 36 = 0.833. A match is kept only when the ratio is below 0.75 (one clear winner). 0.833 is close to 1, a near-tie, so the match is ambiguous and is rejected.',
    wrong: {
      0: 'The test never looks at the raw distance alone; it compares the best with the runner-up.',
      2: 'The rule is the other way round: accept only when the ratio is BELOW 0.75.',
      3: 'The order is ratio test first, then RANSAC on the survivors.'
    },
    source: 'Mid-sem Q16 (also Contest 1)'
  },
  {
    id: 'cv-04-02', block: '04', topic: 'Keypoints and descriptors: SIFT vs ORB', skill: 'recognize', type: 'mcq',
    prompt: 'An app must match features between camera frames in real time on a mobile phone. Which detector and distance should it use?',
    options: [
      'SIFT with Hamming distance',
      'SIFT with L2 (Euclidean) distance',
      'ORB with Hamming distance',
      'ORB with L2 (Euclidean) distance'
    ],
    answer: 2,
    why: 'ORB (Oriented FAST and Rotated BRIEF) is fast and light and gives a 256-bit binary descriptor. Binary strings are compared with Hamming distance (XOR then count the 1-bits), which is extremely cheap. That suits real time on a phone.',
    wrong: {
      0: 'SIFT (Scale-Invariant Feature Transform) descriptors are 128 float numbers, not bits, so Hamming distance does not apply.',
      1: 'This pair is correct for accuracy-first offline work, but SIFT is too slow and heavy for real time on a phone.',
      3: 'ORB descriptors are binary; the descriptor type sets the metric, and for bits that is Hamming. L2 throws away what makes ORB fast.'
    },
    source: 'Mid-sem Q18 (also Contest 1)'
  },
  {
    id: 'cv-04-03', block: '04', topic: 'Matching: cost matrix, brute force and FLANN, Hamming vs L2', skill: 'produce', type: 'mcq',
    prompt: 'Binary query descriptor QA = 1100. Candidates: D1 = 1110, D2 = 0000, D3 = 0011. Which candidate is the nearest neighbour by Hamming distance?',
    options: ['D1 (distance 1)', 'D2 (distance 2)', 'D3 (distance 4)', 'D2 (distance 3)'],
    answer: 0,
    why: 'Count the positions that differ. 1100 vs 1110: only bit 3 → 1. 1100 vs 0000: bits 1 and 2 → 2. 1100 vs 0011: all four bits → 4. The smallest is D1 with distance 1.',
    wrong: {
      1: 'D2 has distance 2, but D1 is closer at 1.',
      2: 'D3 differs at every bit, so it is the farthest candidate, not the nearest.',
      3: 'D2 differs at exactly two bits (1 and 2), so its distance is 2, and it is still not the minimum.'
    },
    source: 'Portal quiz: L4 Aligning views Q1'
  },
  {
    id: 'cv-04-04', block: '04', topic: 'Geometric transforms: affine and homography', skill: 'explain', type: 'mcq',
    prompt: 'Team A stitches photos of a flat wall mural taken from a tripod that only rotates. Team B stitches photos of a furnished room taken while walking sideways. Using one homography, what happens?',
    options: [
      'Both work, because a homography has 8 degrees of freedom',
      'A works; B fails, because a 3D scene seen from a translating camera has parallax that one homography cannot model',
      'B works; A fails, because pure rotation needs an affine transform',
      'Neither works; stitching always needs a deep network'
    ],
    answer: 1,
    why: 'A homography is exact only for a planar scene or a camera that only rotates. The mural on a tripod meets both. Walking past a 3D room moves the camera, so near and far objects shift by different amounts (parallax), which no single 3×3 matrix can describe.',
    wrong: {
      0: 'Extra degrees of freedom do not help when the model itself (one plane) is wrong for a 3D scene with camera translation.',
      2: 'This is reversed: the rotating tripod is exactly the case a homography handles.',
      3: 'Classical homography stitching is the standard tool for planar or rotation-only views.'
    },
    source: 'Portal quiz: L4 Aligning views Q2'
  },
  {
    id: 'cv-04-05', block: '04', topic: 'RANSAC and the verified homography', skill: 'recognize', type: 'mcq',
    prompt: 'What is the correct order of the feature-matching pipeline that aligns two images?',
    options: [
      'Ratio test → detect keypoints → RANSAC → cost matrix → warp',
      'Detect keypoints → RANSAC → ratio test → cost matrix → warp',
      'Detect keypoints and descriptors → cost matrix (nearest neighbour) → ratio test → RANSAC → warp with the verified homography',
      'Cost matrix → detect keypoints → ratio test → warp → RANSAC'
    ],
    answer: 2,
    why: 'You need descriptors before you can compare them, matches before you can filter them, and a verified homography before you can warp. So: detect and describe, nearest neighbour in the cost matrix, ratio test, RANSAC, warp.',
    wrong: {
      0: 'The ratio test needs best and second-best distances, which come from matching; it cannot be first.',
      1: 'RANSAC is fed the matches that survived the ratio test; it comes after it, and after matching.',
      3: 'The cost matrix needs descriptors, which come from keypoint detection; and the warp needs RANSAC\'s homography.'
    },
    source: 'Portal quiz: L5–L8 feature-matching pipeline Q1'
  },
  {
    id: 'cv-04-06', block: '04', topic: 'Matching: cost matrix, brute force and FLANN, Hamming vs L2', skill: 'recognize', type: 'mcq',
    prompt: 'Descriptor matching builds a distance table and picks the minimum in each row. Which other places in the course reuse this same cost-matrix / nearest-neighbour idea?',
    options: [
      'Gaussian and bilateral filtering',
      'The shredder-strip opener, ByteTrack association across frames, and the DETR Hungarian matching loss',
      'Histogram equalization and CLAHE (contrast-limited adaptive histogram equalization)',
      'Morphological opening and closing'
    ],
    answer: 1,
    why: 'The worksheet calls the cost matrix the course\'s connective thread: edge SSD between paper strips in the shredder opener, descriptor matching here, ByteTrack matching detections across frames (L9), and DETR\'s Hungarian matching loss (L10).',
    wrong: {
      0: 'These filters weight neighbouring pixels; they do not match items between two sets.',
      2: 'These remap brightness values through a histogram; nothing is paired up.',
      3: 'These are local shape operations on a binary mask, not matching.'
    },
    source: 'Portal quiz: L5–L8 feature-matching pipeline Q2'
  },
  {
    id: 'cv-04-07', block: '04', topic: 'Lowe ratio test', skill: 'explain', type: 'mcq',
    prompt: 'Why does Lowe\'s test compare the best match with the second-best, instead of accepting every match below a fixed distance?',
    options: [
      'A fixed threshold is slower to compute',
      'A fixed threshold works only for float descriptors',
      'The ratio separates a unique match (clear winner) from an ambiguous near-tie; a fixed threshold cannot',
      'The ratio keeps more matches, which RANSAC needs'
    ],
    answer: 2,
    why: 'A fixed threshold only asks "is the best close enough?". Best 5 with second 50 (ratio 0.10) and best 5 with second 6 (ratio 0.83) look the same to it. The ratio measures the margin over the runner-up, so it rejects near-ties.',
    wrong: {
      0: 'The ratio test needs two neighbours per keypoint, so it is not cheaper; speed is not the reason.',
      1: 'A fixed threshold can be applied to Hamming distances too; the problem is ambiguity, not data type.',
      3: 'The ratio test is a stricter filter; it removes matches rather than keeping more.'
    },
    source: 'Portal quiz: L5–L8 feature-matching pipeline Q3'
  },
  {
    id: 'cv-04-08', block: '04', topic: 'Geometric transforms: affine and homography', skill: 'explain', type: 'mcq',
    prompt: 'An affine transform needs 3 point correspondences; a homography needs 4. What does the 4th pair buy, and what does a homography NOT preserve?',
    options: [
      'It adds translation; it does not preserve pixel brightness',
      'It allows curved warps; it does not preserve straight lines',
      'It allows perspective (keystone) distortion; it does not preserve parallel lines',
      'It removes the need for RANSAC; it does not preserve scale'
    ],
    answer: 2,
    why: 'The 4th pair gives 2 more equations for the 2 extra degrees of freedom (8 vs 6). Those let a homography model perspective, so parallel lines may meet, while straight lines stay straight.',
    wrong: {
      0: 'Translation is already in the affine matrix (third column), and no geometric transform changes brightness.',
      1: 'A homography keeps straight lines straight; it only gives up parallelism.',
      3: 'RANSAC is still needed to reject outlier matches when estimating the homography.'
    },
    source: 'L4 worksheet MCQ 2'
  },
  {
    id: 'cv-04-09', block: '04', topic: 'RANSAC and the verified homography', skill: 'recognize', type: 'mcq',
    prompt: 'RANSAC (Random Sample Consensus) runs after the ratio test. Which bad matches does it remove that the ratio test cannot?',
    options: [
      'Matches whose descriptors are far apart',
      'Matches where two candidates are almost equally close',
      'Matches with a good, unambiguous descriptor distance but a position that is inconsistent with the homography most matches agree on',
      'Matches found at different scales'
    ],
    answer: 2,
    why: 'RANSAC fits a homography to 4 random matches many times and keeps the one with the most inliers. Matches that disagree with that geometry are outliers, even if their descriptor distance was excellent.',
    wrong: {
      0: 'Far-apart descriptors never become nearest neighbours in the first place.',
      1: 'Near-ties are exactly what the ratio test removes.',
      3: 'Handling scale is the job of a scale-invariant detector such as SIFT, not RANSAC.'
    },
    source: 'L4 worksheet MCQ 5'
  },
  {
    id: 'cv-04-10', block: '04', topic: 'Geometric transforms: affine and homography', skill: 'explain', type: 'mcq',
    prompt: 'Why is a point written as [x, y, 1] before multiplying by the 2×3 affine matrix?',
    options: [
      'The 1 normalises the vector to unit length',
      'The 1 lets the third column of the matrix hold the translation, so shift, rotate, scale and shear are one multiply',
      'It is only an OpenCV convention with no meaning',
      'The 1 lets the 2×3 matrix model perspective'
    ],
    answer: 1,
    why: 'With [x, y, 1], the matrix [[1,0,tx],[0,1,ty]] gives (x + tx, y + ty): translation sits in the third column. Without the 1, translation would need separate addition code.',
    wrong: {
      0: '[x, y, 1] is not unit length in general; normalising is not the purpose.',
      2: 'It has a clear meaning: it encodes translation inside the matrix.',
      3: 'Perspective needs the full 3×3 homography; the 2×3 affine matrix cannot model it.'
    },
    source: 'L4 worksheet MCQ 11'
  },
  {
    id: 'cv-04-11', block: '04', topic: 'Geometric transforms: affine and homography', skill: 'produce', type: 'mcq',
    prompt: 'A horizontal shear x\' = x + y, y\' = y is applied to the square (0,0), (2,0), (2,2), (0,2). What does the square become?',
    options: [
      'A larger square; right angles stay',
      'A parallelogram (0,0), (2,0), (4,2), (2,2): parallel sides stay parallel, right angles are lost',
      'A trapezoid whose top and bottom are no longer parallel',
      'The same square, because shear only changes brightness'
    ],
    answer: 1,
    why: 'Bottom corners have y = 0, so they do not move. Top corners move right by y = 2: (2,2) → (4,2) and (0,2) → (2,2). Shear is affine, so parallel sides stay parallel, but the corners are no longer 90°.',
    wrong: {
      0: 'The sides lean after the shear, so the angles are no longer right angles.',
      2: 'Affine transforms always keep parallel lines parallel; a trapezoid needs a homography.',
      3: 'Geometric transforms move pixels; they never change brightness.'
    },
    source: 'L4 worksheet MCQ 12'
  },
  {
    id: 'cv-04-12', block: '04', topic: 'Matching: cost matrix, brute force and FLANN, Hamming vs L2', skill: 'explain', type: 'mcq',
    prompt: 'Why does ORB use Hamming distance, and what makes it fast?',
    options: [
      'ORB descriptors are floats, and Hamming avoids float maths',
      'ORB descriptors are binary strings; Hamming counts differing bits with XOR plus a popcount instruction',
      'Hamming is more accurate than L2 for rotated features',
      'Hamming normalises the descriptor length automatically'
    ],
    answer: 1,
    why: 'The descriptor type sets the metric. ORB\'s BRIEF descriptor is 256 bits, so you compare two descriptors by XOR (1 where bits differ) and popcount (count the 1s), each a single cheap hardware instruction.',
    wrong: {
      0: 'ORB descriptors are binary, not floats.',
      2: 'Accuracy comes from the descriptor, not the metric; Hamming is chosen because the data are bits.',
      3: 'Hamming does no normalising; it just counts different bits.'
    },
    source: 'L4 worksheet MCQ 15'
  },
  {
    id: 'cv-04-13', block: '04', topic: 'Keypoints and descriptors: SIFT vs ORB', skill: 'recognize', type: 'mcq',
    prompt: 'An offline pipeline matches the same farm field across seasons, captured at very different sensor zoom levels. Which feature suits it best?',
    options: [
      'ORB, because its descriptor is smaller',
      'SIFT, because its Difference-of-Gaussians scale space makes it robust to scale change, and speed is not critical offline',
      'ORB, because FAST corners handle zoom better',
      'SIFT, because L2 distance is scale-invariant'
    ],
    answer: 1,
    why: 'SIFT (Scale-Invariant Feature Transform) finds keypoints across a scale space, so it copes with large zoom differences. The pipeline is offline, so its extra cost is fine. ORB is weaker to large scale changes.',
    wrong: {
      0: 'A compact descriptor does not give scale robustness; ORB is weaker to large scale change.',
      2: 'FAST detects corners at a fixed scale; it does not beat the scale-space detector of SIFT.',
      3: 'Scale invariance comes from the detector and descriptor, not from the distance metric.'
    },
    source: 'L4 worksheet MCQ 14'
  },
  {
    id: 'cv-04-14', block: '04', topic: 'Matching: cost matrix, brute force and FLANN, Hamming vs L2', skill: 'recognize', type: 'mcq',
    prompt: 'You must match 80,000 descriptors per image pair. Which matcher should you use?',
    options: [
      'Brute force, because it is exact',
      'FLANN (Fast Library for Approximate Nearest Neighbors), because exact all-pairs search is too slow at this size',
      'RANSAC, because it matches descriptors directly',
      'The ratio test, because it replaces matching'
    ],
    answer: 1,
    why: 'Brute force computes all N × M distances, fine for hundreds to a few thousand descriptors. At tens of thousands the cost explodes, so FLANN approximates the nearest neighbour much faster, trading a little exactness.',
    wrong: {
      0: 'It is exact but its cost grows with N × M, far too slow at 80,000.',
      2: 'RANSAC filters matches by geometry; it does not find them.',
      3: 'The ratio test filters matches after matching; it needs the matcher\'s best and second-best.'
    },
    source: 'new (L4 DECIDE table)'
  },
  {
    id: 'cv-04-15', block: '04', topic: 'Geometric transforms: affine and homography', skill: 'produce', type: 'input',
    prompt: 'Rotate the point (4, 1) by 90° counter-clockwise using R = [[0, −1, 0], [1, 0, 0]] on [x, y, 1]. Type the result as <code>x,y</code>.',
    accept: ['-1,4', '(-1,4)', '−1,4'],
    why: 'x\' = 0·4 + (−1)·1 + 0 = −1; y\' = 1·4 + 0·1 + 0 = 4. So (4, 1) → (−1, 4). A positive angle turns counter-clockwise, as in cv2.getRotationMatrix2D.',
    source: 'L4 worked example (Part 1)'
  },
  {
    id: 'cv-04-16', block: '04', topic: 'Lowe ratio test', skill: 'produce', type: 'input',
    prompt: 'Keypoint KP2 has best distance 7 and second-best 8. Type the ratio (3 decimals). Is it accepted at 0.75?',
    accept: ['0.875'],
    why: '7 ÷ 8 = 0.875, which is above 0.75, so KP2 is rejected as ambiguous (a near-tie). KP1 (1/2 = 0.50) and KP3 (2/9 = 0.22) pass.',
    source: 'L4 Practice P3'
  },
  {
    id: 'cv-04-17', block: '04', topic: 'Matching: cost matrix, brute force and FLANN, Hamming vs L2', skill: 'produce', type: 'input',
    prompt: 'Hamming distance between the 4-bit descriptors 1011 and 0110?',
    accept: ['3'],
    why: '1011 vs 0110 differ at bits 1, 2 and 4, so the distance is 3. (1011 vs 1001 differ only at bit 3, distance 1, so 1001 would be the nearest neighbour.)',
    source: 'L4 worked example (Part 4)'
  }
);
