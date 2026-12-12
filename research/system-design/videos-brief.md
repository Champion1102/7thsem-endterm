# System Design: YouTube watch paths (brief for video researchers)

Goal: give every System Design block (`subjects/sd/subject.js`, blocks 01–16) a Watch
section like NLP's: a short English path of timestamped clips that teaches each of the
block's topics once, a Hindi/Hinglish path where a good one exists, the remaining
verified videos under "More videos", and `gaps` for topics no clip teaches.

Learners: 4th-year B.Tech students who know frontend/backend but are new to these
topics. Exam: 14 Dec 2026, 10:00 (MCQ, LLD coding in Java/Python, HLD written + one
diagram question). Prefer clear teaching videos over hype.

## Read first

- `research/nlp/videos.md`: the method used for NLP (follow it).
- `subjects/nlp/videos.json`: the exact shape (`subject`, `blocks[]` with `block`,
  `paths[]` `{lang, clips[]}`, `videos[]`, `gaps[]`).
- `web/lib/content/videos.ts`: the schema and checks the site applies. Your output
  must pass it.
- `subjects/sd/subject.js`: each block's `topics`. Every string in a clip's or
  video's `covers` must equal one of that block's topics exactly.
- `lessons/sd-NN-<slug>/walk.json`: the block's walkthrough concepts (`c01`, `c02`…),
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
  walk concept teaches each gap in `lessons/sd-NN-<slug>/gap-map.json` as
  `{"<exact gap item>": "cNN"}`.
- Never present a video's claim as the exam answer when it contradicts the course
  (see `sources/system-design/guide/` and `research/system-design/brief.md`). Note
  any such conflict in your notes.
- Use your own judgement on channels. Courses that teach this material well include
  Gaurav Sen, ByteByteGo, Hussein Nasser, Arpit Bhayani, Concept && Coding
  (Hinglish, strong on LLD and HLD), Telusko and Coder Army; for UML/ER, Gate
  Smashers and similar. Verify every pick from its captions; never trust a title.

## Output (do not edit `subjects/sd/videos.json`; the lead merges)

For each of your blocks NN:
1. `research/system-design/videos/NN.json`: that block's single entry,
   `{"block": "NN", "paths": [...], "videos": [...], "gaps": [...]}`.
2. `lessons/sd-NN-<slug>/gap-map.json`: only if the block has gaps.
3. A section in `research/system-design/videos/NN.md` giving the table row (clips,
   minutes, topics covered per path), and an evidence note (where each boundary came
   from, partial covers, rejected videos and why).

Do not commit, do not run `npm run build`, and do not edit `web/` or any other block.
