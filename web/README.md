# Study hub v2 (web/)

Next.js 16 + React 19 + TypeScript + Tailwind 4 + shadcn/ui, exported as a static
site. Plans: `research/ux-v2/architecture.md`, `visual-design.md` and `learning-ux.md`.
The current static site (`index.html`, `lessons/course-topic.html`, `grammar-lab.html`)
remains the primary study surface until v2 reaches parity.

Content is **not** copied into `web/`. Loaders read `../subjects` and `../lessons` at
build time, so edit content where it lives (see `subjects/AUTHORING.md`).

## Run

Needs Node 22.18 or newer (the check script uses Node's built-in TypeScript stripping).

```sh
cd web
npm install
npm run dev        # http://localhost:3000 (predev syncs the media first)
npm run check      # load all content, print counts, fail on broken references
npm run build      # sync media, check, next build -> out/, then check out/
npm run serve      # serve out/ at http://localhost:4173 (or: npx serve out)
npm run lint
npm run typecheck
npm run notes      # regenerate subjects/*/notes/*.js (python3 ../tools/build_notes.py)
```

`out/` uses absolute `/_next/...` paths, so open it through a server, not `file://`.

## What the build does

| Step | Script | What it checks or makes |
|---|---|---|
| `prebuild` | `scripts/sync-media.mjs` | Copies `lessons/<folder>/video/*.{mp4,jpg}` to `public/media/<folder>/` (hard links locally, copies on CI/Vercel, unchanged files skipped). `public/media/` is gitignored. |
| `prebuild` | `scripts/check-content.ts` | Loads every subject, quiz, note, lesson and past paper. Fails if a `?topic=` link has no lesson file, a notes `.md` is newer than its `.js`, a check points past the last step, and so on. |
| `build` | `next build` | `output: 'export'`, `trailingSlash: true`, unoptimized images; `turbopack.root` and `outputFileTracingRoot` are the repo root. |
| `postbuild` | `check-content.ts --out` | Fails if any path in `out/` contains `sources/` or any file in `out/` is byte-identical to a file in `sources/`. |

Expected `npm run check` counts for Compiler Design: 10 blocks, 137 topics, 166
questions, 11 notes (10 chapters and past papers), 5 assessments with 37 questions,
10 block lessons (one per block), and 19 lessons in total (803 steps, 278 checks).

## Walkthrough v2

A lesson switches to the v2 walkthrough when `lessons/<folder>/walk.json` exists (an optional
`walk-data.json` beside it may hold named `machines`, `tables`, `trees` and `grammars`).
`npm run check` and the build validate it and fail with every problem listed. To develop
the renderer against the fixture, build with `WALK_FIXTURE=<topic>` (for example
`WALK_FIXTURE=b02 npm run build`); never set it for a real build.

### Walkthrough-only lessons (NLP and later subjects)

A subject without `lesson.js` files gets a full lesson for a block by **folder discovery**, with
no code or `subject.js` change: `lib/content/load.ts` (`subjectLesson`, helpers in
`lib/content/subject-walks.ts`) looks for `lessons/<subject>-<NN>-<slug>/walk.json`, where `NN`
is the block id (e.g. `lessons/nlp-04-attention/walk.json`). Rebuild and the block shows Watch
(the block's YouTube path; no "Our film"), Walk through (the walk2 player) and Practice (the
block's quiz bank, the same set as `/practice/block-NN`). It is listed on the Walkthroughs page
and its walkthrough time shows in Best order. The topic id is `<subject>-<NN>` (`nlp-04`), so its
progress keys are `nlp:nlp-04:walk2` and `nlp:nlp-04:walk2-check:<sceneId>`; finishing it sets
`completed["nlp-04"]` in `compiler-design:progress:v1`.

- `npm run check` validates these files with the real schema. An invalid one fails the build
  only when its block is in the subject's `finalWalks` (in `subject.js`); otherwise it is skipped
  with a check warning, so a walkthrough still being written never breaks the build.
- An optional `gap-map.json` beside it, `{ "<videos.json gap item>": "<concept id>" }`, sets those
  gaps' `walkConcept` when `videos.json` is loaded (the map wins), so "Covered in Walk through →"
  links work without editing `videos.json`. It applies only while the walk loads; an item that
  is not a gap of the block is a check warning, and an unknown concept id fails the check.

Typed checks (`check.answer` as a string) are forgiving (`lib/walk/answer.ts`): trim, ignore
case and spaces, ignore thousands commas, and, when the answer is a number, accept a typed number
or simple fraction (`4/9`) that rounds to it at the answer's number of decimals (`0.496`
accepts `0.4958`). Write the answer with the precision you expect.

### Features (for walk.json writers)

Everything below is optional and additive; a file written only against spec §7 still renders
the same. `lib/walk/fixture.walk.json` (concept `engine2`) shows each feature; build with
`WALK_FIXTURE=b02` to see it at `/compiler-design/learn/02-automata/?stage=walk`.

**Stages**

| Stage | Fields | Notes |
|---|---|---|
| `elements` | `items: El[]` | 1000×600 box, (x, y) is an element's centre. Types: `text code chip box slot label char stack`. |
| `automaton` | `ref`, `layout?`, `input?`, `hidden?`, `dimmed?` | `input` draws a tape that `trace` reads. |
| `table` | `ref`, `hidden?`, `dimmed?`, `reason?` | Small tables keep the roomy mono-32 look. Bigger ones auto-size: the font steps down to fit (never below 18), then long cells wrap at spaces; a `\n` in a cell forces a line break. Fits a 5×6 LL(1) table (27 px) and a 12-state SLR table with 9 columns (18 px). `reason` is one line under the table (marks allowed), id `reason`, so `set`/`mark`/`tone` work on it. |
| `tree` | `ref`, `hidden?`, `dimmed?` | |

Table data (`data.tables.<name>`): `cols`, `rows: [{head, cells}]` (the row heads are the row
header column), `corner?` (its header), `split?` (ACTION/GOTO rule), and
`groups?: [{label, span}]`, a header row over the column heads, e.g.
`[{"label":"ACTION","span":6},{"label":"GOTO","span":3}]`. The spans must add up to the
column count, and a rule is drawn between groups. Ids: cells `<head>:<col>`, row heads
`<head>`, column heads `col:<col>`, groups `group:<label>`.

**Element fields:** `id type text x y w? tone? hidden?` and `dimmed?: true`, which starts the
element at 40% opacity (`undim` restores it). A `stack` element is a tray of chips, with the
floor on the left and the top on the right (the instructor's notation). `text` holds the
starting chips separated by spaces (`"$ E"`), with ids `<id>:0`, `<id>:1`, and so on.
The default `w` is 360; give it room for the tallest stack (`npm run check` warns when the
chips outgrow it). Single glyphs such as ✓, ε and ⇒ may be a little wider than the size formula; they are
drawn centred on (x, y) and never clipped, and the box (and so the overlap check) is unchanged.

**Moves** (each reveal's `moves`)

| Move | Shape | What it does |
|---|---|---|
| appear, dim, undim, mark, unmark, hide | `{do, ids}` | As spec §6. On an automaton, `mark` on a state draws a dashed amber ring about 10 px outside the circle (one soft pulse in), so it never reads as an accepting double ring; marks on edges and elements are unchanged. |
| group | `{do:"group", ids, into}` | Characters slide into a chip (elements). |
| fly | `{do:"fly", id, to}` | Moves an element to a slot or element position (elements). |
| trace | `{do:"trace", path}` | Lights ids in order; on an automaton, edges and states. |
| **active** | `{do:"active", ids}` | Automaton only. Sets the whole current set of states, as in an NFA run: every listed state gets the same teal fill as the DFA's active state (a 300 ms fade). The set replaces the previous one; `[]` clears it. It sits alongside `trace` (a reveal may hold both) and does not move the tape. Use it instead of `mark` for live NFA branches: a `mark` ring around a single-ring state reads like an accepting double ring. `npm run check` rejects ids that are not states of the machine, repeats, and other stages. |
| arrow | `{do:"arrow", from, to, label?}` | Draws an arrow. |
| set | `{do:"set", id, text}` | Changes a text, cell or the `reason` line. |
| **copy** | `{do:"copy", id, to, as}` | A duplicate of `id` flies to `to` (a slot/element id or an `[x, y]` point) as new element `as`; the original stays. A filled slot hides its outline. Later moves may name `as`. Elements only. |
| **tone** | `{do:"tone", ids, tone}` | Changes tones mid-scene (`ink look reason trap exam muted`) with a 200 ms colour fade, e.g. a cell turning `trap` on a conflict. Elements (also stack chips and copies), table cells, groups, `reason`, and tree nodes. Not automata. |
| **push** | `{do:"push", stack, text, id?}` | A chip slides onto the right (top) end of a `stack` element. The default id is `<stack>:<n>`, where n counts every chip the stack has had. |
| **pop** | `{do:"pop", stack, count?}` | The top `count` chips (default 1) slide off the right. |

**Widgets** (`try` scenes): `tokenizer {start}`, `regex {pattern, tests}`, `dfa {ref, start}`,
and `grammar {ref, tab, parser?, input?}`. Grammar tabs: `"ff"` (FIRST/FOLLOW), `"ll1"`
(the table), and `"trace"`. The trace tab lets the learner type an input (with spaces
between tokens, or none, as in `id*id+id`) and step the parse row by row:
Stack | Input | Action, with the stack top on the right. `parser` is
`"ll1" | "slr" | "clr" | "lalr"` (default `"ll1"`); `input` is the starting string. The
rows come from `ll1Trace` / `lrTrace` in `assets/grammar-engine.js`, and LR traces list the
numbered rules r1…rn.

## Curated YouTube videos

An optional `subjects/<subject>/videos.json` adds YouTube picks to each block's Watch stage
(shape and checks in `lib/content/videos.ts`; zod-validated by `npm run check` and the build).
Entries attach to the block's lesson by block number (`"01"`). With both our film and picks,
an Our film / YouTube switch appears (stored in `study:<subject>:watch-source`); a lesson with
no film shows YouTube directly, and a block with picks but no lesson gets a YouTube-only page.
Videos play through Vidstack's YouTube provider (youtube-nocookie.com) behind a click-to-load
poster, so nothing loads from YouTube before play. `gaps` render under the videos; a gap's
`walkConcept` links to `?stage=walk&concept=<id>`, and an unknown concept fails the check.

A block entry may also carry a **watch path** per language:
`paths: [{ lang: "en" | "hi", clips: [{ youtubeId, title, channel, start, end, label, covers }] }]`,
an ordered playlist of clips (`start`/`end` in seconds of the original video) that covers the
block's syllabus once. The check allows at most one path per language, needs `start < end`,
`end` within the video's `durationSec` when any block's `videos` list gives it, and no two
overlapping clips of one video in a path. With a path, the YouTube view shows it first: a
clip list (number or tick, label, channel, `mm:ss–mm:ss`, length, `covers` chips) under a
"Watch path · N clips · M min" header, an EN/HI toggle when both exist (stored in
`study:<subject>:watch-lang`), and Vidstack's `clipStartTime`/`clipEndTime`, so the seek bar
shows only the clip. At a clip's end it is ticked (`study:<subject>:clips-watched:<block>`,
a JSON array of `youtubeId@start-end`, included in progress export) and a 3-second
"Next: <label>" countdown with Cancel plays the next clip. The view opens at the first
unwatched clip. `videos` (now optional) becomes a collapsed "More videos" list under the path,
then the gaps panel. Blocks without paths show the video list as before.

A **Clips / Full videos** toggle tops the path (`study:<subject>:watch-mode`). Full videos lists
the path's distinct videos in path order (title, channel, full length, and "Clips from this
video" range chips that jump there) and plays the whole video. Its seek bar carries
chapter-style markers: each clip range is a marker named "Clip N · label", and the stretches
between take the video's own chapters, else "Outside the path". The length and chapters come
from any block's `videos` entry for that id (`videoInfo`), else from the player once it loads.
Each clip row in Clips mode has a "Full video" action that switches mode and starts the video
at the clip's start. A clip played through in Full videos (playback reached its end and covered
at least 90% of it, seeks excluded) is ticked under the same id as in Clips mode.

To develop against `lib/content/videos.fixture.json` (block 01 has EN and HI paths, block 02
only videos), build with `VIDEOS_FIXTURE=<subject>` (never for a real build).

## Deploy (Vercel)

- Use a **Git-connected** project. Set Root Directory to `web` and keep "Include
  files outside the root directory" on, because the build reads `../subjects`,
  `../lessons` and `../tools`. `web/vercel.json` sets the build command,
  `outputDirectory: out` and a cache header for `/media/*`.
- Do not deploy with the CLI from the repo root. The Hobby plan caps CLI source
  uploads at 100 MB, and the lesson videos alone are about 336 MB. Whether
  `vercel deploy --prebuilt` counts against that cap is unverified, so avoid it.
- `out/` is about 345 MB, mostly video. Watch bandwidth on the usage page. To move
  media to Blob or R2, set `NEXT_PUBLIC_MEDIA_BASE`; every media URL goes through
  `lib/media.ts`.
- `sources/` must never ship. `web/.vercelignore` covers uploads from `web/`. The
  repo root still needs a `.vercelignore` (`sources/`, `render-output/`,
  `research/**/*.mp4`) for uploads from the root. The foundation package was not
  allowed to edit root files, so it did not add one. The postbuild check is the
  hard guard.

## Layout

```
app/
  layout.tsx            root: fonts, ThemeProvider, ProgressHydrator, AppShell, Toaster
  globals.css           tokens from visual-design.md §2 (light + dark + 4 meanings)
  fonts.ts, fonts/      Inter Variable + JetBrains Mono, full files (OFL), next/font/local
  page.tsx              subject picker
  [subject]/page.tsx                    Today (dashboard)
  [subject]/notes/[block]/page.tsx      block = note slug, e.g. 06-bottom-up
  [subject]/learn/[block]/page.tsx      the block's primary lesson (?stage=&step=&q= client-side)
  [subject]/practice/[scope]/page.tsx   mixed | weak | review | block-NN
  [subject]/revise/[tier]/page.tsx      full | day | hours | minutes
  [subject]/papers/page.tsx
  [subject]/order/page.tsx              Best order (Learn's default)
  [subject]/lab/page.tsx                only for subjects linking grammar-lab.html
components/ui/          shadcn (generated; radix-nova style)
components/shell/       sidebar, header, theme toggle, ⌘K stub, route helpers, placeholder
lib/content/            build-time loaders (vm sandbox) and typed models
  types.ts              Subject, Block, Note, Question, Lesson, Step, Check, Paper, ...
  load.ts               plain Node loaders (shared with the check script)
  index.ts              server-only entry for pages: getSubjects, getBlock, getBlockLesson, ...
  shell.ts              serialisable sidebar data
lib/progress/           client progress store (zustand) on the v1 localStorage keys
  keys.ts               every key and shape (see below)
  storage.ts            read/store port of course-topic.js (localStorage, sessionStorage fallback)
  store.ts              useProgress, useHydrated, ProgressHydrator
  transfer.ts           exportProgress, downloadProgress, importProgress
lib/walk/               walkthrough v2 (research/walkthrough-v2/spec.md): types, zod schema, stage frames,
                        lexer / regex / DFA engines for the widgets, fixture.walk.json (dev only)
components/walk/        the v2 walk stage, used when lessons/<folder>/walk.json exists
lib/legacy-topics.ts    topic -> lessons/<folder>, copied from assets/course-topic.js
lib/media.ts            mediaUrl()
scripts/                sync-media.mjs, check-content.ts, serve.mjs
```

### Progress keys (shared with v1; same origin means progress carries over)

| Key | Shape |
|---|---|
| `study-hub:<subject>:v1` | `{ read: {[slug]: ts}, answers: {[qid]: {first, conf, tries, at}}, examDate }` |
| `compiler-design:progress:v1` | `{ scores: {[topic]: {earned, checked, possible, at}}, completed: {[topic]: bool} }` |
| `compiler-design:<topic>:walk-step` | step number |
| `compiler-design:<topic>:walk-step:predict:<n>` | `{ first, tries, skipped }` |
| `compiler-design:<topic>:check:<n>` | `{ answer, draft?, assisted?, sawHint? }` |
| `compiler-design:<topic>:film-time` | seconds as a raw string |
| `compiler-design:<topic>:walk2` | v2 walkthrough position `{ concept, scene, reveal }` (ids, 0-based reveal) |
| `compiler-design:<topic>:walk2-check:<sceneId>` | `{ first, tries, skipped }` |
| `<subject>:<subject>-<NN>:walk2`, `…:walk2-check:<sceneId>` | the same, for a walkthrough-only lesson (`nlp:nlp-04:walk2`) |
| `compiler-design:marks-scenario:v1` | `{ total, prepared, other }` |
| `grammar-lab:v1` | `{ g, input }` |
| `study:theme` | `system` \| `light` \| `dark` (raw string; next-themes uses the same key) |

Pages prerender with empty progress. Read progress only when `useHydrated()` is
true, so server and client markup match.

## File ownership for the later packages

P1 (this foundation) owns the config files, `package.json`, `components/ui/**`,
`app/globals.css`, `app/fonts*`, `lib/content/**`, `lib/legacy-topics.ts`,
`lib/media.ts`, `scripts/**`, `vercel.json` and `.vercelignore`. Other packages
import shadcn components but never run `shadcn add`. Ask P1 for a missing one.

| Package | Owns | Replaces |
|---|---|---|
| P2 Hub pages | `app/page.tsx`, `app/[subject]/{page,notes,revise,papers,order}/**`, `components/hub/**`, `styles/notes.css` | the placeholders for Today, notes, revise, papers and order. It also adds the redirect from `/` and the legacy `#/...` hash shim. |
| P3 Progress and practice | `lib/progress/**` (extends it; keep keys and shapes), `app/[subject]/practice/**`, `components/quiz/**`, `lib/analytics.ts` | the practice placeholder. It adds topic scopes and the review ladder. |
| P4 Lesson player | `app/[subject]/learn/**`, `components/lesson/**`, `lib/lesson/**`, `styles/board.css` | the learn placeholder (Watch, Walk through, Practise). |
| P5 Shell, search and lab | `app/layout.tsx`, `components/shell/**`, `app/[subject]/lab/**`, `components/lab/**`, `lib/grammar-engine.d.ts`, the search index | the ⌘K stub and the lab placeholder. |

Only P5 edits `app/layout.tsx`, and only P1 edits `app/globals.css`.
