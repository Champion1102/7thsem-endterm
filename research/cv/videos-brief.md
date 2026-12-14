# Computer Vision: YouTube watch paths (brief for video researchers)

Goal: give every Computer Vision block (`subjects/cv/subject.js`, blocks 01–16) a Watch
section like NLP's: a short English path of timestamped clips that teaches each of the
block's topics once, a Hindi/Hinglish path where a good one exists, the remaining
verified videos under "More videos", and `gaps` for topics no clip teaches.

Learners: 4th-year B.Tech CS+AI students, first proper pass through computer vision, one evening before the exam (15 Dec 2026: 60% theory from worksheets L1–L20, 40% PyTorch CNN coding). Prefer clear teaching videos over hype. Short focused clips beat long lectures tonight.

## Read first

- `research/nlp/videos.md`: the method used for NLP (follow it).
- `subjects/nlp/videos.json`: the exact shape (`subject`, `blocks[]` with `block`,
  `paths[]` `{lang, clips[]}`, `videos[]`, `gaps[]`).
- `web/lib/content/videos.ts`: the schema and checks the site applies. Your output
  must pass it.
- `subjects/cv/subject.js`: each block's `topics`. Every string in a clip's or
  video's `covers` must equal one of that block's topics exactly.
- `lessons/cv-NN-<slug>/walk.json`: the block's walkthrough concepts (`c01`, `c02`…),
  needed for the gap map.

## Rules (same as NLP)

- A path is the shortest ordered set of clips (video + start–end, in seconds) that
  teaches each topic once, in teaching order, without intros, outros, sponsor reads or
  recaps. English path first. Add a Hindi/Hinglish path only where a channel covers
  the block well. Long videos are fine when they teach well.
- Read clip boundaries from the captions: `yt-dlp --skip-download --write-auto-subs
  --sub-langs en,hi --sub-format vtt -o '<scratch>/%(id)s' <url>`, and use chapters
  where they exist. If yt-dlp hits HTTP 429, use
  `uv run --no-project --with youtube-transcript-api python …`. Starts rounded down,
  ends up to 5 s later, at sentence boundaries. `covers` lists only topics the caption
  text inside that range actually teaches.
- Check every id with `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json`.
  A 401 means embedding is disabled: do not use that video.
- Topics no clip teaches go in `gaps` as `{item, note}`, where the `note` gives a short
  plain-English summary. The walkthrough already teaches every topic, so record which
  walk concept teaches each gap in `lessons/cv-NN-<slug>/gap-map.json` as
  `{"<exact gap item>": "cNN"}`.
- Never present a video's claim as the exam answer when it contradicts the course
  (see `sources/cv/worksheet-notes/` and `research/cv/brief.md`). Note
  any such conflict in your notes.
- Use your own judgement on channels. Good sources for this material include First Principles of Computer Vision (Shree Nayar, Columbia), Computerphile, StatQuest, 3Blue1Brown, Andrej Karpathy, Yannic Kilcher, AI Coffee Break with Letitia, Umar Jamil, Aladdin Persson, sentdex, freeCodeCamp / OpenCV courses, deeplizard, CampusX (Hindi, strong on DL), Krish Naik (Hinglish), Code With Aarohi, CodeEmporium, Outlier, Jeremy Howard / fast.ai. Verify every pick from its captions; never trust a title.

## Also (CV-specific)

The user has one evening. Besides per-block paths, write `research/cv/videos/crash-course.md`: the best 1–3 hour set of full videos (or 2–4 videos) that give a whole-syllabus overview, in study order, each with its link, length, and which blocks it covers. Note which syllabus parts no crash course covers.
