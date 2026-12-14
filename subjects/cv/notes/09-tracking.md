# 09 · L9 · Following objects across frames

> Sources: Worksheet L9 "Following Objects Across Frames" (Parts 1–4, DECIDE table, Practice P1–P2, Reflect, the Real Question, Self-check S1–S7), L9 worksheet MCQs 1–15, Contest 1 (ByteTrack's key idea; Hungarian on 1 − IoU, total 1.2), revision quiz "L5–L8 feature-matching pipeline" (what else uses nearest neighbour in some space).
> Exam weight evidence: two Contest 1 questions (ByteTrack, a Hungarian numerical), the revision-quiz cost-matrix thread, and the worksheet's long "Real Question" (design a football-tracking pipeline).

## Big picture

A detector (block 08) finds the cars in each frame but has no memory: it cannot say whether the left car in frame 2 is the same car as in frame 1. **Multi-object tracking (MOT)** gives each object a persistent **ID** across frames. The usual way is **tracking-by-detection**: run a detector every frame, then **match** the new detections to the existing tracks. The match is a **cost matrix** (rows = tracks, columns = detections, cost = 1 − IoU) solved by the **Hungarian algorithm**. Before matching, a **Kalman filter** predicts where each track should be now. **ByteTrack** keeps faint, low-confidence boxes for a second matching pass, which saves IDs through occlusion. Trackers are judged by **MOTA** and **ID switches**.

> **Analogy:** a teacher on a school trip who takes a head count at every stop. Counting heads is detection. Knowing that the child at the bus is the same Riya who was at the museum is tracking.

> **Yaad rakho:** detect, predict, match, update — har frame mein yahi chaar kaam.

## Concepts

### Tracking by detection and persistent IDs

- Detection works one frame at a time and forgets between frames. **MOT** adds a persistent **identity (ID)**: "car #2" stays car #2.
- **Track:** one object's sequence of boxes over time under one ID.
- **Tracking-by-detection:** run a detector each frame, then match its boxes to existing tracks. Tracking = detection + matching. The links drawn between box 1 here and box 1 there are the IDs.
- **Key insight:** the detector answers "what is in this frame"; the tracker answers "which object is which, across frames". Almost all the work is the per-frame match (**data association**), and it is a cost matrix.
- **Why IDs matter:** speed needs the same car located in two frames [L9 Reflect 1.1]; counting people through a doorway would count the same person every frame without IDs [L9 Reflect 1.2].
- **In code:** `tracks = tracker.update(detections, frame)` returns boxes with stable IDs.

### Cost matrix and the Hungarian algorithm

- **Cost matrix:** one row per existing track, one column per new detection; each cell = cost of matching them. Natural cost = **1 − IoU**.
- **Why 1 − IoU, not IoU:** the solver *minimises* total cost, so a good match must be cheap; high overlap → low cost [L9 Reflect 2.1, S3].
- **Assignment problem:** match rows to columns one-to-one at minimum total cost. The **Hungarian algorithm** solves it optimally (black box: "assign rows to columns at minimum total cost").
- **Greedy fails:** grabbing the single cheapest cell can lock you into an expensive rest [L9 Practice P1b; Contest 1].
- **New object:** a detection whose cost to every track is near 1 (IoU ≈ 0) is not a continuation; it **starts a new track with a new ID** [L9 Reflect 2.2].
- **The cost-matrix thread:** shredder strip matching (opener) → SIFT feature matching (L4; SIFT = scale-invariant feature transform) → tracking association (L9) → DETR's Hungarian matching loss (L10; DETR = DEtection TRansformer). All are "nearest neighbour in some space" [L9 S7; revision quiz L5–L8].
- **In code:** `from scipy.optimize import linear_sum_assignment`; `linear_sum_assignment(cost)` returns the matched row and column indices.

### Kalman filter: predict, match, update

- A moving object's box this frame is not where last frame's box was. Matching against the stale box loses IDs on fast objects.
- **Motion model:** predicts where a track will be next from its recent movement. The usual one is the **Kalman filter** (black box): it keeps an estimate of each track's position and velocity, **predicts** the next position, and **corrects** itself when the real detection arrives ("predict then correct").
- **The loop, every frame:** **predict** every track forward → **match** detections to the predictions with the cost matrix → **update** each track with its matched detection.
- **Coasting through occlusion:** with no detection, the filter keeps predicting from the velocity; when the object reappears near the prediction it is matched back to the same ID [L9 Reflect 3.2].
- Tiny picture (new example): a cyclist at x = 100 px moving +20 px per frame. Last-frame box at 100, new detection at 120. Prediction = 100 + 20 = 120, so the detection overlaps the prediction (cheap) instead of the stale box (costly).
- You do not need the Kalman maths, only that it supplies the prediction the cost matrix matches against.

### SORT, DeepSORT and ByteTrack

- **SORT** (Simple Online and Realtime Tracking): the plain recipe of this block — Kalman predict + Hungarian on 1 − IoU + update. Fast, but IoU-only.
- **DeepSORT:** adds an **appearance feature (re-ID** = re-identification descriptor of how the object looks) to the cost, so identity, not just overlap, decides. Fixes ID swaps when two people cross [L9 Practice P2b].
- **ByteTrack:** most trackers throw away low-confidence boxes. A half-occluded object often produces exactly such a box; discard it → the track dies → the object reappears with a new ID (an **ID switch**). ByteTrack **keeps low-confidence detections** for a **second association pass**:
  1. match high-confidence boxes to tracks;
  2. match the leftover tracks to the low-confidence boxes before giving up.
  - No new network, just smarter use of the cost matrix. Feed it the detector's raw boxes, low-confidence ones included.
- **In code:** `tracker = ByteTrack()`, then per frame `tracks = tracker.update(detections)`.

### Tracking metrics: MOTA and ID switches

- **ID switch:** an object's ID changes mid-track though it is the same object; tracking's headline failure.
- **MOTA** (multi-object tracking accuracy) combines misses, false positives and ID switches into one number. The standard form (CLEAR MOT, not written in the worksheet) is

        MOTA = 1 − (FN + FP + IDSW) / GT

  where GT is the number of ground-truth objects summed over all frames.
- **Reading the metrics:** high detection accuracy but many ID switches → boxes in the right places, labels jumping or swapping [L9 Reflect 4.2, S6]. Low MOTA with few ID switches → the problem is detection (misses / false positives), not identity [L9 MCQ 15].
- Report MOTA and ID switches, not per-frame mAP alone.

## Worked examples

### 1. Worksheet cost matrix [L9 Part 2; MCQ 2; S2]

IoU(T1,D1) = 0.9, IoU(T1,D2) = 0.1, IoU(T2,D1) = 0.2, IoU(T2,D2) = 0.8. Cost = 1 − IoU:

| | D1 | D2 |
|---|---|---|
| T1 | 0.1 | 0.9 |
| T2 | 0.8 | 0.2 |

Two possible one-to-one assignments:

    T1→D1 + T2→D2 = 0.1 + 0.2 = 0.3   ← cheapest
    T1→D2 + T2→D1 = 0.9 + 0.8 = 1.7

Both IDs preserved.

### 2. Practice P1a [L9 Practice P1a; MCQ 6]

IoU 0.7, 0.3 / 0.2, 0.6 → costs T1: [0.3, 0.7], T2: [0.8, 0.4].

    T1→D1 + T2→D2 = 0.3 + 0.4 = 0.7   ← cheapest
    T1→D2 + T2→D1 = 0.7 + 0.8 = 1.5

### 3. Greedy vs optimal [L9 Practice P1b; MCQ 7]

Costs T1: [0.10, 0.40], T2: [0.20, 0.95].

    greedy: grab T1→D1 (0.10), forced T2→D2 (0.95)  = 1.05
    optimal: T1→D2 (0.40) + T2→D1 (0.20)            = 0.60

They disagree: the Hungarian algorithm optimises the total, not one cell at a time.

### 4. Contest 1 Hungarian question

IoU T1D1 0.6, T1D2 0.3, T2D1 0.5, T2D2 0.1. Cost = 1 − IoU:

| | D1 | D2 |
|---|---|---|
| T1 | 0.4 | 0.7 |
| T2 | 0.5 | 0.9 |

    straight T1→D1 + T2→D2 = 0.4 + 0.9 = 1.3
    swap     T1→D2 + T2→D1 = 0.7 + 0.5 = 1.2   ← cheapest

Answer: **T1→D2, T2→D1, total 1.2**. Trap: T1-D1 has the best single IoU (0.6), but taking it forces T2 into its worst cell (0.9).

### 5. MOTA (new example, standard formula)

Over a clip, GT = 100 object-frames, FN = 10, FP = 5, ID switches = 3.

    MOTA = 1 − (10 + 5 + 3)/100 = 1 − 0.18 = 0.82

## How it is asked

- **Pattern 1: Hungarian on 1 − IoU** (numerical MCQ). Other forms: worksheet example (MCQ 2), P1a (MCQ 6), greedy vs optimal (P1b, MCQ 7).
  - Real question [Contest 1] (portal stem): *IoUs T1D1 0.6, T1D2 0.3, T2D1 0.5, T2D2 0.1; cost = 1 − IoU. Which assignment and total?* Answer **T1→D2, T2→D1, total 1.2**. T1→D1, T2→D2 (1.3) is the greedy trap; using IoU as the cost and maximising would also pick 1.3's pairing; 0.4 + 0.5 is not one-to-one (D1 used twice).
- **Pattern 2: ByteTrack's idea** (recall MCQ). Other forms: lamppost ID loss (P2a, MCQ 8), why low-confidence boxes reduce ID switches (Reflect 4.1).
  - Real question [Contest 1] (portal stem): *ByteTrack's key idea?* Answer **it keeps low-confidence boxes for a second matching pass**. Not "a new appearance network" (that is DeepSORT), not "a stricter confidence threshold" (the opposite), not "a better detector" (ByteTrack adds no network).
- **Pattern 3: diagnose the failure** (DECIDE table): new IDs behind a lamppost → ByteTrack / coasting; IDs swap when crossing → appearance features (DeepSORT); fast cyclist loses ID → motion model; detection matches nothing → new track.
- **Pattern 4: the cost-matrix thread** [revision quiz L5–L8]: *what else uses nearest neighbour in some space?* Shredder strip matching, ByteTrack association, DETR Hungarian loss.
- **Pattern 5: long answer** — the worksheet's Real Question: track every player in a 5-minute football clip.

## Exam recipe

1. **Association numerical:** convert IoU → cost = 1 − IoU → draw the 2×2 table → list both one-to-one assignments with totals → pick the smaller → state who keeps which ID.
2. **Loop:** detect → predict (Kalman) → match (cost matrix + Hungarian) → update; unmatched detection → new track; unmatched track → coast, then delete.
3. **Diagnosis:** occlusion → ByteTrack second pass / coast; crossing swap → appearance (DeepSORT); fast object → motion model; new object → new ID.
4. **Metric:** MOTA = 1 − (FN + FP + IDSW)/GT and the ID-switch count.
5. **Pipeline answer (Real Question):** detector (YOLO for speed) → Kalman → cost 1 − IoU + appearance, Hungarian → ByteTrack second pass + coasting → MOTA and ID switches; hardest failure = ID switches on crossings, fixed with appearance features.

## Traps

- Using IoU as the cost while minimising. Use 1 − IoU.
- Greedy cheapest cell first. Compare totals of whole assignments.
- Forcing a new object onto an old track. High cost everywhere → new track.
- Matching against last frame's box. Predict forward first.
- Saying ByteTrack adds an appearance network. That is DeepSORT; ByteTrack only adds a second pass over low-confidence boxes.
- Judging a tracker by per-frame mAP. Report MOTA and ID switches.

## Practice

1. Costs T1: [0.10, 0.40], T2: [0.20, 0.95]. Greedy vs optimal?

<details><summary>Answer</summary>

Greedy takes T1→D1 (0.10) and is forced into T2→D2 (0.95): total 1.05. Optimal T1→D2 + T2→D1 = 0.40 + 0.20 = 0.60. Greedy fails, so association needs a real solver like the Hungarian algorithm.

</details>

2. Pedestrians get new IDs every time they pass behind a lamppost. Cause and fix?

<details><summary>Answer</summary>

Behind the lamppost the pedestrian is undetected or only low-confidence, the track is dropped, and it returns with a new ID. Fix: keep low-confidence detections for a second association pass (ByteTrack), or let the motion model coast through the gap.

</details>

3. Two people cross paths and their IDs swap. Cause and fix?

<details><summary>Answer</summary>

Their boxes overlap heavily while crossing, so IoU-only association picks the wrong pairing. Add appearance (re-ID) features to the cost (DeepSORT), so how each person looks decides.

</details>

4. A fast cyclist loses its ID though never occluded. Cause and fix?

<details><summary>Answer</summary>

Matching uses the stale last-frame box, which hardly overlaps the cyclist's new position, so 1 − IoU is high. Predict the track forward with the motion model (Kalman) before matching.

</details>

5. Outline a pipeline to track every player in a 5-minute football clip (crossings, occlusions, fast motion), and the failure you expect to fight hardest.

<details><summary>Answer</summary>

Tracking-by-detection with a pretrained one-stage detector (YOLO) every frame; Kalman motion model to predict each player forward; cost = 1 − IoU plus appearance features (DeepSORT-style), solved with the Hungarian algorithm; ByteTrack second pass on low-confidence boxes and coasting for occlusions; report MOTA and ID switches. Hardest failure: ID switches when players cross, fought with appearance (re-ID) features [L9 Real Question].

</details>

## One-day revision

- **MOT:** persistent IDs across frames. **Tracking-by-detection:** detector each frame + match to tracks. Track = one object's boxes under one ID.
- **Cost matrix:** rows tracks, columns detections, cost 1 − IoU (low cost = good match).
- **Hungarian:** cheapest one-to-one assignment (total, not greedy). Worksheet: 0.3 vs 1.7; P1a: 0.7 vs 1.5; P1b: greedy 1.05 vs optimal 0.60; Contest 1: swap 1.2 vs straight 1.3.
- **New detection** with cost ≈ 1 everywhere → new track, new ID.
- **Kalman filter:** position + velocity; predict, then correct. Loop: predict → match → update. Coasts through occlusion.
- **SORT** = Kalman + Hungarian on IoU. **DeepSORT** = + appearance (fixes crossing swaps). **ByteTrack** = second pass with low-confidence boxes (fixes occlusion ID switches).
- **MOTA** = 1 − (FN + FP + IDSW)/GT; **ID switches** = identity failures.
- Cost-matrix thread: shredder → SIFT → tracking → DETR.

## Two-hour revision

- Tracking adds persistent IDs; tracking-by-detection = detect + match.
- Cost = 1 − IoU; Hungarian minimises the total.
- Contest 1: IoU 0.6/0.3/0.5/0.1 → T1→D2, T2→D1, total 1.2.
- Predict (Kalman) → match → update.
- ByteTrack keeps low-confidence boxes for a second pass (Contest 1).
- DeepSORT adds appearance; MOTA and ID switches measure it.

## Thirty-minute revision

- Detector = what; tracker = which one is which.
- Cost = 1 − IoU, minimise the total, never greedy.
- Contest 1 answer: 1.2 (swap).
- Kalman predicts before matching.
- ByteTrack = second pass on low-confidence boxes.
- Crossing swaps → appearance (DeepSORT).
- Metric = MOTA + ID switches.
