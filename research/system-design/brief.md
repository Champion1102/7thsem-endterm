# System Design subject build: shared brief

Subject id **`sd`** (`subjects/sd/subject.js`). The exam is the SESD/SDSE end-semester,
**online, 2026-12-14, 10:00–13:00**. Today is 2026-12-13, so the material must be
usable by tonight.

## The exam (from the demo contest, the instructor's own mock)

| Part | Marks | Format |
|---|---|---|
| MCQs | 40 | 20 questions × 2: Java output, UML/sequence/ER symbols, SOLID, patterns, indexing, BASE, fault isolation, CDN, consistent hashing, CAP, capacity maths |
| LLD coding | 30 | 3 problems with given driver code and exact output: Discount Processing (Strategy + Factory), Student Result (SRP), Valid Rectangle (invariant) |
| HLD written | 30 (with the diagram) | 10 short answers (queue, consistent hashing, CAP, replication lag, write-through vs write-back, stateless, cache-aside, CDN, least-connections, vertical vs horizontal) |
| HLD diagram | | Instagram story + diagram, 5 numbered parts (FRs, NFRs with numbers, C vs A per feature, DB choice, celebrity problem). AI-evaluated: terms, numbers, a reason for every choice. |

## The learners

- 4th-year engineering students. They know frontend/backend basics (HTTP, APIs, SQL,
  a web app), but this is their **first time learning system design**.
- Some learn better from these walkthroughs than from the PDF guide. The walkthrough
  must teach everything the guide teaches, in the exam's way: what can be asked, the
  MCQ patterns and traps, how to write written answers, how to answer the diagram
  question, how to do the coding round.
- **Spell out every abbreviation at first use** (SRP = Single Responsibility Principle,
  TTL = time to live, p99, QPS, DAU, SPOF, L4/L7, CAP, ACID, BASE, CDN, PoP, SSE …). The user
  caught missing full forms before; this is a hard rule.
- Teach concepts and patterns so a student can solve a **new** question of the same
  pattern. Real past questions are used as worked examples and Checks, not as a list to
  memorise.

## Sources (private; `sources/` is never deployed)

- `sources/system-design/guide/`: the finished study material, HTML parts of three PDFs.
  **This is your content checklist and the source of truth for facts and numbers.**
  - `p1_oop.html` LLD 1 OOP (1.1–1.7) · `p2_uml.html` UML/ER (1.8–1.12)
  - `p3_solid_patterns.html` LLD 2 SOLID + LLD 3 patterns (3.1–3.8)
  - `p4_coding.html` the coding round (C.1–C.9, solutions in Java and Python)
  - `p5_hld1_4.html` HLD 1–4 · `p6_hld5_7.html` HLD 5–7 · `p7_hld8_10.html` HLD 8–10
  - `p8_hld11_written.html` HLD 11 (11.0 method, Instagram + 5 systems) and "How to write a written answer"
  - `p9_traps_checklist.html` elimination rules, syllabus checklist, last-hour sheet
  - `pr_mcq_lld.html`, `pr_mcq_hld.html`: Practice Bank Part A, the **35 MCQ patterns**
    (A.1–A.35), each with a teaching box, "other forms" and a solved real question
  - `pr_written.html`: Practice Bank Part B, model answers for the 10 demo written
    questions + 15 variants
- `sources/system-design/portal/`: every question the course has shown, verbatim:
  - `mid-sem-quiz.md` (instructor key; the learner's 9 misses are marked)
  - `demo-contest-section1-quiz.md` (20 demo MCQs, key + explanations)
  - `demo-contest-coding-sections.md` (coding problems, 10 written questions, Instagram diagram question)
  - `quiz-*.md` (23 portal quizzes; 4 have the instructor's key, 19 have no key. The
    guide's `pr_mcq_*.html` gives our answers for those.)
  - `coding-list.md` (51 portal coding problems)
- Original lecture material (optional extra depth), outside the repo:
  `/Users/ritesh/Downloads/SESD Course Content/` (lecture PDFs on SOLID, Singleton/Factory,
  Composite/Adapter, Observer/Strategy/Template, OOP crash course, the HLD course HTML/PDFs,
  worksheet folders). Read PDFs with `pdftotext -layout`.

## Blocks

| Block | Folder (walk) | Notes / quiz slug | Guide sections | MCQ patterns |
|---|---|---|---|---|
| 01 | `lessons/sd-01-oop` | `01-oop` | p1 1.1–1.7 | A.1–A.9 |
| 02 | `lessons/sd-02-uml-er` | `02-uml-er` | p2 1.8–1.12 | A.10–A.13 |
| 03 | `lessons/sd-03-solid` | `03-solid` | p3 LLD 2 | A.14–A.17 |
| 04 | `lessons/sd-04-design-patterns` | `04-design-patterns` | p3 3.1–3.8 | A.18–A.20 |
| 05 | `lessons/sd-05-hld-fundamentals` | `05-hld-fundamentals` | p5 HLD 1 | A.21–A.22 |
| 06 | `lessons/sd-06-scaling` | `06-scaling` | p5 HLD 2 | A.23 |
| 07 | `lessons/sd-07-load-balancing` | `07-load-balancing` | p5 HLD 3 | A.24, A.25 (routing) |
| 08 | `lessons/sd-08-caching` | `08-caching` | p5 HLD 4 | A.26–A.27 |
| 09 | `lessons/sd-09-cdn` | `09-cdn` | p6 HLD 5 | A.28 |
| 10 | `lessons/sd-10-databases` | `10-databases` | p6 HLD 6 | A.29–A.31 |
| 11 | `lessons/sd-11-distributed-theory` | `11-distributed-theory` | p6 HLD 7 | A.25, A.32–A.33 |
| 12 | `lessons/sd-12-messaging` | `12-messaging` | p7 HLD 8 | — |
| 13 | `lessons/sd-13-architecture` | `13-architecture` | p7 HLD 9 | A.34–A.35 |
| 14 | `lessons/sd-14-api-protection` | `14-api-protection` | p7 HLD 10 | — |
| 15 | `lessons/sd-15-design-problems` | `15-design-problems` | p8 HLD 11 | — |
| 16 | `lessons/sd-16-lld-coding` | `16-lld-coding` | p4 C.1–C.9 | — |

Topic names are in `subjects/sd/subject.js` (each quiz question's `topic` must be one of
its block's topics, exact text).

## What each block delivers

1. **Notes** `subjects/sd/notes/NN-slug.md` in the exact format of `subjects/AUTHORING.md`
   (same `##` headings, in order). Write the content from the guide sections. Don't run
   `tools/build_notes.py`: the lead builds every note at the end.
2. **Quiz bank** `subjects/sd/quiz/NN-slug.js`, ids `sd-NN-01…`, 12–20 questions: the real
   mid-sem, demo and portal questions for the block (source like `Mid-sem Q19`,
   `Demo Q18`, `Portal: Contest Placement Q8`), plus new ones of the same patterns. Every
   question needs `why` and a `wrong` reason for each wrong option.
3. **Walkthrough v2** in the block's folder: `walk-plan.md`, `build_walk.mjs`,
   `verify_walk.mjs`, `walk.json`. See `walk-brief.md`.

## Accuracy

- Facts and numbers must match the guide. Recompute every number with a throwaway script
  (Little's law, QPS, LRU/LFU traces, weighted split, ring ownership, quorum, index
  counts, Instagram capacity maths).
- No Java runtime is installed. Reason about Java output carefully; the answers in the
  guide and in the instructor's keys have been checked. Python is available for
  simulating logic.
- When the instructor's key and the guide disagree, the instructor's key wins. Tell the
  lead about any such disagreement.
