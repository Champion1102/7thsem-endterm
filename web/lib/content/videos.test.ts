// Curated YouTube videos: schema, attach logic and the Watch source choice.
// Run: npm test (node --test with type stripping, from web/).

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { formatDuration, resolveWatchSource, videoChapterAt, watchSourceKey } from "../lesson/watch-source.ts";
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

describe("attachVideos", () => {
  const entry = (): BlockVideos => valid().blocks[0]!;

  it("returns undefined for a missing or empty entry", () => {
    assert.equal(attachVideos("s", undefined, undefined), undefined);
    assert.equal(attachVideos("s", { block: "01", videos: [], gaps: [] }, undefined), undefined);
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
      if (lesson.walk) assert.equal(lesson.youtube?.gaps[0]?.walkConcept?.id, "c06");
      assert.equal(load.blockLesson("compiler-design", b03)?.youtube, undefined, "block 03 has no entry");
      // A block with videos but no lesson gets a YouTube-only page; one with a lesson does not.
      assert.equal(load.blockVideosOnly("compiler-design", b01), undefined);
      const only = load.blockVideosOnly("compiler-design", { ...b01, lessons: [] });
      assert.equal(only?.videos.length, 3);
      assert.ok(only?.gaps.every((g) => g.walkConcept === undefined), "no walkthrough to link to");
      assert.equal(load.blockVideosOnly("compiler-design", { ...b03, lessons: [] }), undefined);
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
