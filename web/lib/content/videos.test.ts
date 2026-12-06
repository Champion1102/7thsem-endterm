// Curated YouTube videos: schema, attach logic and the Watch source choice.
// Run: npm test (node --test with type stripping, from web/).

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import {
  addPlayed, addWatched, clipId, clipLength, clipsWatchedKey, firstUnwatched, formatDuration, fullVideoMarkers, hasWatchable,
  minutesLabel, newlyWatched, OUTSIDE_PATH, parseWatched, pathLength, pathVideos, playedThrough, resolveWatchLang,
  resolveWatchMode, resolveWatchSource, videoChapterAt, watchLangKey, watchModeKey, watchSourceKey, youtubeSummary,
  type Played,
} from "../lesson/watch-source.ts";
import { lessonHref } from "../lesson/urls.ts";
import type { Walk } from "../walk/types.ts";
import { attachVideos, parseVideos, sortVideos, unknownWalkConcepts, VideosError, type BlockVideos } from "./videos.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(fs.readFileSync(path.join(here, "videos.fixture.json"), "utf8")) as Record<string, unknown>;
const BLOCKS = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"];
const valid = () => parseVideos({ ...fixture, subject: "compiler-design" }, "fixture", "compiler-design", BLOCKS);

const walk = (ids: string[]): Walk => ({
  version: 2, title: "w", glossary: {},
  concepts: ids.map((id) => ({ id, title: `Title ${id}`, examLine: "", scenes: [] })),
});

const errorText = (fn: () => unknown): string => {
  try { fn(); } catch (e) { assert.ok(e instanceof VideosError, String(e)); return e.message; }
  assert.fail("expected a VideosError");
};

describe("videos.json schema", () => {
  it("accepts the fixture", () => {
    const file = valid();
    assert.equal(file.blocks.length, 2);
    assert.equal(file.blocks[0]!.videos.length, 3);
  });

  it("accepts a file with no blocks and a block with no videos", () => {
    parseVideos({ subject: "nlp", blocks: [] }, "x", "nlp", ["01"]);
    parseVideos({ subject: "nlp", blocks: [{ block: "01", videos: [], gaps: [] }] }, "x", "nlp", ["01"]);
  });

  it("rejects bad shapes with every problem listed", () => {
    const bad = {
      subject: "compiler-design",
      blocks: [{
        block: "1",
        videos: [{ youtubeId: "short", title: "", channel: "c", lang: "fr", durationSec: -1, covers: [], role: "main", extra: 1 }],
        gaps: [{ item: "i" }],
      }],
    };
    const msg = errorText(() => parseVideos(bad, "bad.json", "compiler-design", BLOCKS));
    for (const part of ["blocks.0.block", "youtubeId", "title", "lang", "durationSec", "role", "extra", "gaps.0.note"]) {
      assert.match(msg, new RegExp(part.replace(/\./g, "\\.")), `mentions ${part}`);
    }
  });

  it("cross-checks subject, blocks, duplicates, start and chapters", () => {
    const v = { youtubeId: "abcdefghijk", title: "t", channel: "c", lang: "en", durationSec: 100, covers: [], role: "primary" };
    const msg = errorText(() => parseVideos({
      subject: "other",
      blocks: [
        { block: "11", videos: [], gaps: [] },
        { block: "01", videos: [v, v], gaps: [] },
        { block: "01", videos: [{ ...v, youtubeId: "bcdefghijkl", start: 100, chapters: [{ t: 50, label: "b" }, { t: 10, label: "a" }] }], gaps: [] },
        { block: "02", videos: [{ ...v, chapters: [{ t: 120, label: "late" }] }], gaps: [] },
      ],
    }, "x", "compiler-design", BLOCKS));
    assert.match(msg, /expected "compiler-design"/);
    assert.match(msg, /block 11\): no such block/);
    assert.match(msg, /listed twice in this block/);
    assert.match(msg, /block listed twice/);
    assert.match(msg, /start 100 is not before the end/);
    assert.match(msg, /chapter times must increase/);
    assert.match(msg, /chapter starts after the video ends/);
  });

  it("allows a null duration with any start", () => {
    parseVideos({
      subject: "s",
      blocks: [{ block: "01", videos: [{ youtubeId: "abcdefghijk", title: "t", channel: "c", lang: "hi", durationSec: null, start: 9999, covers: ["x"], role: "deeper" }], gaps: [] }],
    }, "x", "s", ["01"]);
  });
});

describe("watch paths schema", () => {
  const clip = (over: Record<string, unknown> = {}) => ({ youtubeId: "abcdefghijk", title: "t", channel: "c", start: 0, end: 60, label: "l", covers: ["x"], ...over });
  const v = { youtubeId: "abcdefghijk", title: "t", channel: "c", lang: "en", durationSec: 100, covers: [], role: "primary" };
  const file = (paths: unknown, videos: unknown[] = []) => ({ subject: "s", blocks: [{ block: "01", paths, videos, gaps: [] }] });

  it("accepts the fixture's paths and a block with paths but no videos list", () => {
    const b01 = valid().blocks[0]!;
    assert.deepEqual(b01.paths?.map((p) => [p.lang, p.clips.length]), [["en", 4], ["hi", 2]]);
    assert.equal(valid().blocks[1]!.paths, undefined, "block 02 has no path");
    const parsed = parseVideos({ subject: "s", blocks: [{ block: "01", paths: [{ lang: "hi", clips: [clip()] }], gaps: [] }] }, "x", "s", ["01"]);
    assert.deepEqual(parsed.blocks[0]!.videos, [], "videos defaults to []");
  });

  it("rejects bad path shapes", () => {
    const msg = errorText(() => parseVideos(file([
      { lang: "fr", clips: [] },
      { lang: "en", clips: [{ ...clip({ youtubeId: "x", start: -1, end: 0, label: "", covers: [""] }), extra: 1 }] },
      { lang: "hi" },
    ]), "x", "s", ["01"]));
    for (const part of ["paths.0.lang", "paths.0.clips", "paths.1.clips.0.youtubeId", "paths.1.clips.0.start", "paths.1.clips.0.end", "paths.1.clips.0.label", "paths.1.clips.0.covers.0", "extra", "paths.2.clips"]) {
      assert.match(msg, new RegExp(part.replace(/\./g, "\\.")), `mentions ${part}`);
    }
  });

  it("cross-checks one path per language, start < end, end within a known duration and overlaps", () => {
    const msg = errorText(() => parseVideos(file([
      { lang: "en", clips: [clip({ start: 60, end: 60 }), clip({ start: 50, end: 120 }), clip({ start: 55, end: 70 })] },
      { lang: "en", clips: [clip()] },
    ], [v]), "x", "s", ["01"]));
    assert.match(msg, /start 60 is not before end 60/);
    assert.match(msg, /end 120 is after the video ends \(100s\)/);
    assert.match(msg, /clips\.2 \(abcdefghijk 55-70\): overlaps clips\.1 of the same video/);
    assert.match(msg, /a second en path/);
    assert.doesNotMatch(msg, /clips\.1 \(abcdefghijk 50-120\): overlaps/, "an empty range overlaps nothing");
  });

  it("allows adjacent clips, the same range in each language, and any end for an unknown duration", () => {
    parseVideos(file([
      { lang: "en", clips: [clip({ start: 0, end: 60 }), clip({ start: 60, end: 5000, youtubeId: "zzzzzzzzzzz" })] },
      { lang: "hi", clips: [clip({ start: 0, end: 60 })] },
    ], [v]), "x", "s", ["01"]);
    // A duration known from another block's videos list bounds the clip too.
    const msg = errorText(() => parseVideos({
      subject: "s",
      blocks: [
        { block: "01", videos: [v], gaps: [] },
        { block: "02", paths: [{ lang: "en", clips: [clip({ end: 101 })] }], gaps: [] },
      ],
    }, "x", "s", ["01", "02"]));
    assert.match(msg, /block 02\) paths\.0 \(en\) clips\.0 .*after the video ends/);
  });
});

describe("attachVideos", () => {
  const entry = (): BlockVideos => valid().blocks[0]!;

  it("returns undefined for a missing or empty entry", () => {
    assert.equal(attachVideos("s", undefined, undefined), undefined);
    assert.equal(attachVideos("s", { block: "01", videos: [], gaps: [] }, undefined), undefined);
    assert.equal(attachVideos("s", { block: "01", paths: [], videos: [], gaps: [] }, undefined), undefined);
  });

  it("carries the block id and the paths, English first, and counts a path as watchable", () => {
    const yt = attachVideos("s", entry(), undefined)!;
    assert.equal(yt.block, "01");
    assert.deepEqual(yt.paths.map((p) => p.lang), ["en", "hi"]);
    const hiFirst = attachVideos("s", { ...entry(), paths: [...entry().paths!].reverse() }, undefined)!;
    assert.deepEqual(hiFirst.paths.map((p) => p.lang), ["en", "hi"]);
    const pathOnly = attachVideos("s", { block: "01", paths: [entry().paths![1]!], videos: [], gaps: [] }, undefined)!;
    assert.equal(pathOnly.paths.length, 1);
    assert.ok(hasWatchable(pathOnly));
    assert.ok(!hasWatchable(attachVideos("s", { block: "01", videos: [], gaps: entry().gaps }, undefined)), "gaps alone");
    assert.deepEqual(attachVideos("s", valid().blocks[1]!, undefined)!.paths, [], "no paths: as before");
  });

  it("puts primary first, then alternative, then deeper, keeping file order within a role", () => {
    const yt = attachVideos("compiler-design", entry(), walk(["c06", "c09"]))!;
    assert.equal(yt.subject, "compiler-design");
    assert.deepEqual(yt.videos.map((v) => v.role), ["primary", "alternative", "deeper"]);
    const twoPrimaries = sortVideos([
      { ...entry().videos[2]!, youtubeId: "aaaaaaaaaaa", role: "deeper" },
      { ...entry().videos[1]!, youtubeId: "bbbbbbbbbbb", role: "primary" },
      { ...entry().videos[1]!, youtubeId: "ccccccccccc", role: "primary" },
    ]);
    assert.deepEqual(twoPrimaries.map((v) => v.youtubeId), ["bbbbbbbbbbb", "ccccccccccc", "aaaaaaaaaaa"]);
  });

  it("resolves walkConcept to the concept title and drops unknown ones", () => {
    const yt = attachVideos("s", entry(), walk(["c06"]))!;
    assert.deepEqual(yt.gaps[0]!.walkConcept, { id: "c06", title: "Title c06" });
    assert.equal(yt.gaps[1]!.walkConcept, undefined, "c09 is not in this walk");
    assert.equal(yt.gaps[2]!.walkConcept, undefined, "no walkConcept");
    assert.equal(yt.gaps[2]!.note.includes("`digits"), true, "note keeps its markup for RichText");
    const noWalk = attachVideos("s", entry(), undefined)!;
    assert.ok(noWalk.gaps.every((g) => g.walkConcept === undefined));
  });

  it("reports unknown walkConcepts for the check script", () => {
    assert.deepEqual(unknownWalkConcepts(entry(), walk(["c06", "c09"])), []);
    assert.deepEqual(unknownWalkConcepts(entry(), walk(["c06"])), ["c09"]);
    assert.deepEqual(unknownWalkConcepts(entry(), undefined), ["c06", "c09"]);
  });

  it("links a gap to the walkthrough at its concept", () => {
    assert.equal(lessonHref("/cd/learn/01-foundations/", { stage: "walk", concept: "c06" }), "/cd/learn/01-foundations/?stage=walk&concept=c06");
  });
});

describe("loader", () => {
  it("attaches the fixture by block number under VIDEOS_FIXTURE; blocks without an entry are unchanged", async () => {
    const before = process.env.VIDEOS_FIXTURE;
    process.env.VIDEOS_FIXTURE = "compiler-design";
    try {
      const load = await import("./load.ts");
      const subject = load.loadSubject("compiler-design");
      const b01 = subject.blocks.find((b) => b.id === "01")!;
      const b03 = subject.blocks.find((b) => b.id === "03")!;
      const lesson = load.blockLesson("compiler-design", b01)!;
      assert.equal(lesson.youtube?.videos[0]?.youtubeId, "fixture0001");
      assert.equal(lesson.youtube?.gaps.length, 3);
      assert.equal(lesson.youtube?.paths[0]?.clips.length, 4);
      if (lesson.walk) assert.equal(lesson.youtube?.gaps[0]?.walkConcept?.id, "c06");
      assert.equal(load.blockLesson("compiler-design", b03)?.youtube, undefined, "block 03 has no entry");
      // A block with videos but no lesson gets a YouTube-only page; one with a lesson does not.
      assert.equal(load.blockVideosOnly("compiler-design", b01), undefined);
      const only = load.blockVideosOnly("compiler-design", { ...b01, lessons: [] });
      assert.equal(only?.videos.length, 3);
      assert.ok(only?.gaps.every((g) => g.walkConcept === undefined), "no walkthrough to link to");
      assert.equal(load.blockVideosOnly("compiler-design", { ...b03, lessons: [] }), undefined);
      assert.equal(only?.paths.length, 2, "a YouTube-only page gets the paths too");
    } finally {
      if (before === undefined) delete process.env.VIDEOS_FIXTURE; else process.env.VIDEOS_FIXTURE = before;
    }
  });
});

describe("watch source", () => {
  it("uses the stored choice only when both sources exist", () => {
    assert.deepEqual(resolveWatchSource(true, true, null), { available: ["film", "youtube"], current: "film", switchable: true });
    assert.equal(resolveWatchSource(true, true, "youtube").current, "youtube");
    assert.equal(resolveWatchSource(true, true, "junk").current, "film");
    assert.deepEqual(resolveWatchSource(false, true, "film"), { available: ["youtube"], current: "youtube", switchable: false });
    assert.deepEqual(resolveWatchSource(true, false, "youtube"), { available: ["film"], current: "film", switchable: false });
    assert.equal(resolveWatchSource(false, false, null).current, null);
    assert.equal(watchSourceKey("nlp"), "study:nlp:watch-source");
  });

  it("formats durations and finds the playing chapter", () => {
    assert.equal(formatDuration(754), "12:34");
    assert.equal(formatDuration(5), "0:05");
    assert.equal(formatDuration(3725), "1:02:05");
    const ch = [{ t: 12 }, { t: 140 }, { t: 305 }];
    assert.equal(videoChapterAt(ch, 0), -1);
    assert.equal(videoChapterAt(ch, 12), 0);
    assert.equal(videoChapterAt(ch, 200), 1);
    assert.equal(videoChapterAt(ch, 9999), 2);
  });
});

describe("watch path helpers", () => {
  const path = valid().blocks[0]!.paths![0]!;

  it("measures clips and paths", () => {
    assert.equal(clipLength({ start: 12, end: 305 }), 293);
    assert.equal(pathLength(path), 293 + 380 + 234 + 510);
    assert.equal(minutesLabel(pathLength(path)), "24 min");
    assert.equal(minutesLabel(20), "1 min");
    const yt = attachVideos("s", valid().blocks[0]!, undefined)!;
    assert.equal(youtubeSummary(yt), "YouTube watch path · EN and HI");
    assert.equal(youtubeSummary({ ...yt, paths: [] }), "3 curated YouTube videos");
  });

  it("keys and resolves the language choice", () => {
    assert.equal(watchLangKey("nlp"), "study:nlp:watch-lang");
    assert.equal(clipsWatchedKey("nlp", "03"), "study:nlp:clips-watched:03");
    const both = [{ lang: "en" as const }, { lang: "hi" as const }];
    assert.equal(resolveWatchLang(both, null), "en");
    assert.equal(resolveWatchLang(both, "hi"), "hi");
    assert.equal(resolveWatchLang(both, "fr"), "en");
    assert.equal(resolveWatchLang([{ lang: "hi" }], "en"), "hi");
    assert.equal(resolveWatchLang([], "en"), null);
  });

  it("stores watched ticks by clip id and resumes at the first unwatched clip", () => {
    assert.equal(clipId(path.clips[0]!), "fixture0001@12-305");
    assert.deepEqual([...parseWatched(null)], []);
    assert.deepEqual([...parseWatched("not json")], []);
    assert.deepEqual([...parseWatched('{"a":1}')], []);
    assert.deepEqual([...parseWatched('["a", 3, "b"]')], ["a", "b"]);
    const once = parseWatched(addWatched(new Set(), clipId(path.clips[0]!)));
    const twice = parseWatched(addWatched(once, clipId(path.clips[0]!)));
    assert.deepEqual([...twice], ["fixture0001@12-305"], "no duplicates");
    assert.equal(firstUnwatched(path.clips, new Set()), 0);
    assert.equal(firstUnwatched(path.clips, twice), 1);
    assert.equal(firstUnwatched(path.clips, new Set(path.clips.map(clipId))), 0, "all watched: start over");
  });
});

describe("full videos", () => {
  const yt = () => attachVideos("s", valid().blocks[0]!, undefined, valid().blocks)!;
  const en = () => yt().paths[0]!.clips;

  it("keys and resolves the Clips / Full videos choice", () => {
    assert.equal(watchModeKey("nlp"), "study:nlp:watch-mode");
    assert.equal(resolveWatchMode(null), "clips");
    assert.equal(resolveWatchMode("full"), "full");
    assert.equal(resolveWatchMode("junk"), "clips");
  });

  it("attaches length and chapters for path videos from any block's videos list", () => {
    const info = yt().videoInfo;
    assert.equal(info.fixture0001!.durationSec, 754);
    assert.equal(info.fixture0001!.chapters!.length, 4);
    assert.equal(info.fixture0002!.durationSec, 1265);
    assert.equal(info.fixture0005, undefined, "not in any videos list");
    assert.equal(info.fixture0003, undefined, "not used by a path");
    const other = attachVideos("s", { block: "02", paths: [{ lang: "en", clips: [en()[0]!] }], videos: [], gaps: [] }, undefined, valid().blocks)!;
    assert.equal(other.videoInfo.fixture0001!.durationSec, 754, "borrowed from block 01");
  });

  it("lists the path's distinct videos in path order, each with its clips", () => {
    const vids = pathVideos(en(), yt().videoInfo);
    assert.deepEqual(vids.map((v) => v.youtubeId), ["fixture0001", "fixture0005", "fixture0002"]);
    assert.deepEqual(vids[0]!.clips.map((c) => [c.index, c.start, c.end]), [[0, 12, 305], [2, 520, 754]]);
    assert.equal(vids[0]!.durationSec, 754);
    assert.equal(vids[1]!.durationSec, null, "unknown length");
    assert.deepEqual(vids[1]!.chapters, []);
    assert.deepEqual(pathVideos([]), []);
  });

  it("builds seek-bar markers from clip ranges alone", () => {
    const clips = [{ index: 0, start: 12, end: 305, label: "A" }, { index: 2, start: 520, end: 754, label: "B" }];
    assert.deepEqual(fullVideoMarkers(clips, [], 754), [
      { t: 0, label: OUTSIDE_PATH },
      { t: 12, label: "Clip 1 · A", clip: 0 },
      { t: 305, label: OUTSIDE_PATH },
      { t: 520, label: "Clip 3 · B", clip: 2 },
    ], "no empty marker at the video's end");
    assert.equal(fullVideoMarkers(clips, [], null).at(-1)!.t, 754, "length unknown: the end stays");
    assert.deepEqual(fullVideoMarkers([{ index: 0, start: 0, end: 60, label: "A" }], []).map((m) => m.t), [0, 60]);
  });

  it("merges clip ranges with the video's own chapters, clips winning where they overlap", () => {
    const chapters = [{ t: 0, label: "Intro" }, { t: 200, label: "Lexer" }, { t: 400, label: "Parser" }];
    const clips = [{ index: 1, start: 150, end: 250, label: "Tokens" }];
    assert.deepEqual(fullVideoMarkers(clips, chapters, 600), [
      { t: 0, label: "Intro" },
      { t: 150, label: "Clip 2 · Tokens", clip: 1 },
      { t: 250, label: "Lexer" },
      { t: 400, label: "Parser" },
    ], "Lexer resumes after the clip; the chapter at 200 is inside it");
    // Two adjacent clips stay two markers; a chapter that starts where a clip ends follows it.
    const back = fullVideoMarkers([{ index: 0, start: 0, end: 100, label: "X" }, { index: 1, start: 100, end: 200, label: "Y" }], [{ t: 200, label: "Tail" }]);
    assert.deepEqual(back.map((m) => m.label), ["Clip 1 · X", "Clip 2 · Y", "Tail"]);
    // Unsorted chapters are sorted first.
    assert.deepEqual(fullVideoMarkers([], [{ t: 50, label: "B" }, { t: 0, label: "A" }]).map((m) => m.label), ["A", "B"]);
  });

  it("records played stretches only for forward steps of up to 2 seconds", () => {
    let played: Played = [];
    played = addPlayed(played, 10, 10.5);
    played = addPlayed(played, 10.5, 11.5);
    assert.deepEqual(played, [[10, 11.5]]);
    assert.equal(addPlayed(played, 11.5, 30), played, "a seek forward is not playing");
    assert.equal(addPlayed(played, 30, 5), played, "a seek back is not playing");
    assert.equal(addPlayed(played, 5, 5), played, "paused");
    played = addPlayed(played, 20, 21);
    assert.deepEqual(played, [[10, 11.5], [20, 21]]);
    played = addPlayed(played, 11, 12.5);
    assert.deepEqual(played, [[10, 12.5], [20, 21]], "overlaps merge");
  });

  it("ticks a clip played through in full mode, and only then", () => {
    const clip = { youtubeId: "fixture0001", start: 100, end: 200 };
    const play = (from: number, to: number, step = 0.5): Played => {
      let p: Played = [];
      for (let t = from; t < to; t += step) p = addPlayed(p, t, Math.min(t + step, to));
      return p;
    };
    assert.ok(playedThrough(clip, play(0, 300)), "the whole video");
    assert.ok(playedThrough(clip, play(100, 200)), "exactly the range");
    assert.ok(playedThrough(clip, [...play(100, 150), ...play(155, 200)]), "5 s skipped (95%)");
    assert.ok(!playedThrough(clip, play(100, 190)), "stopped before the end");
    assert.ok(!playedThrough(clip, play(170, 200)), "jumped in near the end");
    assert.ok(!playedThrough(clip, [...play(100, 130), ...play(160, 200)]), "skipped 30 s");
    assert.ok(!playedThrough({ start: 5, end: 5 }, play(0, 10)), "empty range");

    const other = { youtubeId: "fixture0001", start: 300, end: 400 };
    const played = play(90, 210);
    assert.deepEqual(newlyWatched([clip, other], played, new Set()), [clipId(clip)]);
    assert.deepEqual(newlyWatched([clip, other], played, new Set([clipId(clip)])), [], "already ticked");
    // The same id as Clips mode, so a tick from either mode shows in both.
    assert.equal(clipId(clip), "fixture0001@100-200");
    assert.deepEqual(JSON.parse(addWatched(new Set(["a"]), "b", "a", "c")), ["a", "b", "c"]);
  });
});
