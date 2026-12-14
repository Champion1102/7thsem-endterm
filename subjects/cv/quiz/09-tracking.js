// Quiz bank for CV block 09 (L9 · Following objects across frames).
// Portal questions first (stems and keys from sources/cv/portal/CV_portal_questions.md; the export keeps
// only stem and answer, so distractors are rebuilt), then L9 worksheet MCQs, then typed numericals.
window.QUIZ_BANK = window.QUIZ_BANK || [];
window.QUIZ_BANK.push(
  {
    id: 'cv-09-01', block: '09', topic: 'SORT, DeepSORT and ByteTrack', skill: 'recognize', type: 'mcq',
    prompt: 'What is ByteTrack\'s key idea?',
    options: ['It adds an appearance (re-identification) network to the matching cost', 'It keeps low-confidence boxes and uses them in a second matching pass', 'It raises the detector\'s confidence threshold so only sure boxes are matched', 'It replaces the Kalman filter with a transformer'],
    answer: 1,
    why: 'Faint or half-hidden objects give low-confidence boxes. Most trackers drop them, so the track dies and the object returns with a new ID. ByteTrack first matches the high-confidence boxes, then matches leftover tracks to the low-confidence boxes. No new network.',
    wrong: { 0: 'Adding appearance features is DeepSORT, which fixes ID swaps when objects cross.', 2: 'That is the opposite: ByteTrack keeps the boxes others throw away.', 3: 'ByteTrack keeps the usual motion model; its only change is the second association pass.' },
    source: 'Contest 1 (ByteTrack key idea)'
  },
  {
    id: 'cv-09-02', block: '09', topic: 'Cost matrix and the Hungarian algorithm', skill: 'produce', type: 'mcq',
    prompt: 'IoUs between tracks and detections: T1-D1 0.6, T1-D2 0.3, T2-D1 0.5, T2-D2 0.1. Cost = 1 − IoU. Which assignment does the Hungarian algorithm pick, and what is the total cost?',
    options: ['T1→D1, T2→D2, total 1.3', 'T1→D2, T2→D1, total 1.2', 'T1→D1, T2→D1, total 0.9', 'T1→D2, T2→D1, total 0.8'],
    answer: 1,
    why: 'Costs: T1 [0.4, 0.7], T2 [0.5, 0.9]. Straight: 0.4 + 0.9 = 1.3. Swap: 0.7 + 0.5 = 1.2. The Hungarian algorithm minimises the total, so it picks the swap, even though T1-D1 is the best single pair.',
    wrong: { 0: '1.3 is what you get by greedily grabbing the cheapest cell (T1-D1 0.4); it forces T2 into its worst cell, 0.9.', 2: 'D1 cannot be given to both tracks: the assignment must be one-to-one.', 3: '0.8 adds the IoUs 0.3 + 0.5 instead of the costs 1 − IoU.' },
    source: 'Contest 1 (Hungarian on 1 − IoU)'
  },
  {
    id: 'cv-09-03', block: '09', topic: 'Tracking by detection and persistent IDs', skill: 'recognize', type: 'mcq',
    prompt: 'A per-frame detector finds three cars in frame 1 and three cars in frame 2. What question can the detector NOT answer, and what does a tracker add?',
    options: ['How many cars there are; a tracker counts them', 'Which car in frame 2 is the same physical car as each car in frame 1; a tracker gives each object a persistent ID', 'What class each object is; a tracker classifies them', 'Where the cars are; a tracker draws the boxes'],
    answer: 1,
    why: 'A detector has no memory between frames. A tracker links detections over time so that "car #2" stays car #2, which is what speed estimation, counting and following need.',
    wrong: { 0: 'The detector already counts three cars in each frame.', 2: 'Classification is part of detection, not something tracking adds.', 3: 'Boxes come from the detector; the tracker only links them.' },
    source: 'L9 worksheet MCQ 1'
  },
  {
    id: 'cv-09-04', block: '09', topic: 'Cost matrix and the Hungarian algorithm', skill: 'produce', type: 'mcq',
    prompt: 'Cost matrix: T1-D1 = 0.10, T1-D2 = 0.40, T2-D1 = 0.20, T2-D2 = 0.95. Greedy takes the cheapest cell first (T1→D1), then T2→D2. What is the optimal assignment and what does the disagreement show?',
    options: ['Optimal is T1→D1, T2→D2 at 1.05; greedy is always enough', 'Optimal is T1→D2, T2→D1 at 0.60; greedy gives 1.05, so a real solver such as the Hungarian algorithm is needed', 'Optimal is T1→D1, T2→D1 at 0.30', 'Optimal is T1→D2, T2→D2 at 1.35'],
    answer: 1,
    why: 'Greedy: 0.10 + 0.95 = 1.05. The other one-to-one assignment: 0.40 + 0.20 = 0.60, which is cheaper. Grabbing the single cheapest cell can lock you into an expensive rest; the Hungarian algorithm optimises the total.',
    wrong: { 0: '1.05 is more than 0.60, so greedy is not optimal here.', 2: 'D1 is used twice; the assignment must be one-to-one.', 3: 'D2 is used twice, and 1.35 is not even cheap.' },
    source: 'L9 worksheet MCQ 7 (Practice P1b)'
  },
  {
    id: 'cv-09-05', block: '09', topic: 'Kalman filter: predict, match, update', skill: 'explain', type: 'mcq',
    prompt: 'A fast cyclist loses its track ID even though it is never occluded. What is the cause and the fix?',
    options: ['The detector misses the cyclist; fine-tune the detector', 'Matching uses the stale last-frame box, which barely overlaps the cyclist\'s new position; predict the track forward with the motion model before matching', 'Two cyclists swap IDs; add appearance features', 'The confidence threshold is too high; use ByteTrack'],
    answer: 1,
    why: 'The cyclist moves far between frames, so its old box and new box hardly overlap and 1 − IoU is high. A Kalman filter predicts where it should be now from its velocity; the new detection overlaps that prediction and matches cheaply.',
    wrong: { 0: 'The cyclist is detected every frame; the failure is in matching.', 2: 'Only one cyclist is involved and nothing crosses.', 3: 'Nothing is occluded or faint, so there are no low-confidence boxes to rescue.' },
    source: 'L9 worksheet MCQ 10 (Practice P2c)'
  },
  {
    id: 'cv-09-06', block: '09', topic: 'SORT, DeepSORT and ByteTrack', skill: 'explain', type: 'mcq',
    prompt: 'Pedestrians keep getting new IDs every time they pass behind a lamppost. Name the most likely cause and one fix.',
    options: ['The cost threshold is too high; lower the IoU threshold', 'The Kalman velocity is wrong; retrain the motion model on lamppost footage', 'The detector calls occluded pedestrians background; fine-tune the detector', 'The tracker discards the low-confidence box of the half-hidden pedestrian, so the track dies; use ByteTrack\'s second pass to keep low-confidence boxes'],
    answer: 3,
    why: 'Behind the lamppost the pedestrian gives a faint box or none. Dropping it kills the track, and the pedestrian comes back with a new ID. ByteTrack\'s second pass (or coasting on the motion model) keeps the track alive.',
    wrong: { 0: 'Threshold tuning affects bad matches, not tracks that die for lack of a box.', 1: 'The Kalman filter is a black box you do not retrain here; the root cause is the discarded faint box.', 2: 'The detector does produce a box, just a low-confidence one; the tracker throws it away.' },
    source: 'L9 worksheet MCQ 8 (Practice P2a)'
  },
  {
    id: 'cv-09-07', block: '09', topic: 'SORT, DeepSORT and ByteTrack', skill: 'explain', type: 'mcq',
    prompt: 'Two people cross paths and their IDs swap after the crossing. Which fix does the worksheet\'s decision table give, and why does it help?',
    options: ['ByteTrack\'s second pass, because low-confidence boxes resolve the crossing', 'Add appearance features to the cost (DeepSORT): even when the boxes overlap, each person\'s look (clothes, face) tells them apart', 'Raise the IoU threshold so neither ID matches the crossing region', 'Make the Kalman prediction box bigger so it covers both people'],
    answer: 1,
    why: 'While crossing, the two boxes overlap heavily, so IoU alone cannot tell who is who. DeepSORT adds an appearance (re-identification) feature to the cost, so identity, not just overlap, decides.',
    wrong: { 0: 'ByteTrack rescues occluded, faint objects; it does not separate two overlapping people.', 2: 'A stricter threshold would reject both matches, not decide which is which.', 3: 'A bigger predicted box increases overlap and makes the confusion worse.' },
    source: 'L9 worksheet MCQ 9 (Practice P2b)'
  },
  {
    id: 'cv-09-08', block: '09', topic: 'Tracking by detection and persistent IDs', skill: 'recognize', type: 'mcq',
    prompt: 'A new detection has a very high cost (IoU about 0) to every existing track. What does the tracker do with it?',
    options: ['Discard it as a false positive', 'Send it to ByteTrack\'s second pass', 'Start a new track with a new ID', 'Merge it with the nearest track anyway'],
    answer: 2,
    why: 'High cost to every track means no existing object is there: a new object has entered. The tracker starts a new track with a fresh ID instead of forcing a bad match.',
    wrong: { 0: 'Unmatched detections are how new tracks begin, not junk.', 1: 'The second pass is for leftover tracks and low-confidence boxes, not a confident new object.', 3: 'Forcing a high-cost match would corrupt an existing track\'s identity.' },
    source: 'L9 worksheet MCQ 13'
  },
  {
    id: 'cv-09-09', block: '09', topic: 'Tracking metrics: MOTA and ID switches', skill: 'explain', type: 'mcq',
    prompt: 'What does MOTA combine, and what does a high ID-switch count tell you even when MOTA is high?',
    options: ['Misses, false positives and ID switches; the boxes are right but identities keep changing, the very failure tracking exists to prevent', 'Precision, recall and F1; the detector is too slow', 'IoU, mAP and Dice; the cost threshold is too low', 'Resolution, frame rate and confidence; the model runs too slowly'],
    answer: 0,
    why: 'MOTA (multi-object tracking accuracy) combines misses, false positives and ID switches into one number. Many ID switches mean labels jump or swap between objects, which breaks counting and following even if the boxes are good.',
    wrong: { 1: 'Precision, recall and F1 are classification metrics (L7), not MOTA\'s parts.', 2: 'IoU, mAP and Dice score boxes and masks; they are not MOTA\'s components.', 3: 'These are system settings, not metric components.' },
    source: 'L9 worksheet MCQ 5'
  },
  {
    id: 'cv-09-10', block: '09', topic: 'Kalman filter: predict, match, update', skill: 'recognize', type: 'mcq',
    prompt: 'The tracker loop has three steps per frame. Which order is correct?',
    options: ['Match, predict, update', 'Update, match, predict', 'Predict next positions, match detections to the predictions with the cost matrix, update tracks with their matched detections', 'Predict, update, match'],
    answer: 2,
    why: 'Predict first so that matching compares new detections with where each track should be now, then match with the cost matrix and Hungarian algorithm, then update each track with its detection.',
    wrong: { 0: 'Matching before predicting compares against stale last-frame boxes.', 1: 'You cannot update a track before you know which detection belongs to it.', 3: 'Update needs the match result, so match must come before update.' },
    source: 'L9 worksheet MCQ 14'
  },
  {
    id: 'cv-09-11', block: '09', topic: 'Cost matrix and the Hungarian algorithm', skill: 'produce', type: 'input',
    prompt: 'IoU(T1,D1) = 0.9, IoU(T1,D2) = 0.1, IoU(T2,D1) = 0.2, IoU(T2,D2) = 0.8. With cost = 1 − IoU, what is the minimum total cost of a one-to-one assignment?',
    accept: ['0.3'],
    why: 'Costs: T1 [0.1, 0.9], T2 [0.8, 0.2]. T1→D1 + T2→D2 = 0.1 + 0.2 = 0.3; the swap costs 0.9 + 0.8 = 1.7. Both IDs are kept.',
    source: 'L9 Part 2 worked example; MCQ 2'
  },
  {
    id: 'cv-09-12', block: '09', topic: 'Cost matrix and the Hungarian algorithm', skill: 'produce', type: 'input',
    prompt: 'IoU(T1,D1) = 0.7, IoU(T1,D2) = 0.3, IoU(T2,D1) = 0.2, IoU(T2,D2) = 0.6. With cost = 1 − IoU, what is the cheapest total cost?',
    accept: ['0.7'],
    why: 'Costs: T1 [0.3, 0.7], T2 [0.8, 0.4]. T1→D1 + T2→D2 = 0.3 + 0.4 = 0.7; the swap costs 0.7 + 0.8 = 1.5.',
    source: 'L9 Practice P1a; MCQ 6'
  },
  {
    id: 'cv-09-13', block: '09', topic: 'Tracking metrics: MOTA and ID switches', skill: 'produce', type: 'input',
    prompt: 'Over a clip there are 100 ground-truth object-frames, 10 misses, 5 false positives and 3 ID switches. Using MOTA = 1 − (FN + FP + IDSW)/GT, what is MOTA (2 decimals)?',
    accept: ['0.82'],
    why: 'MOTA = 1 − (10 + 5 + 3)/100 = 1 − 0.18 = 0.82. Each miss, false alarm and ID switch costs the same in MOTA, which is why the ID-switch count is also reported on its own.',
    source: 'new (standard MOTA formula; L9 Part 4)'
  }
);
