// The Videos page summary and the Papers intro helpers.
// Run: npm test (node --test with type stripping, from web/).

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isProgressKey, GUIDE_KEY } from "../progress/keys.ts";
import { joinList, paperKinds } from "./paper-summary.ts";
import { blockVideoSummary, hoursMinutes, isFullyCovered, subjectVideoSummary } from "./video-summary.ts";
import type { BlockVideos } from "./videos.ts";

const clip = (start: number, end: number, covers: string[]) => ({
  youtubeId: "abcdefghijk", title: "T", channel: "C", start, end, label: "L", covers,
});
const block = { id: "01", slug: "01-x", title: "X", topics: ["A", "B", "C"] };

describe("blockVideoSummary", () => {
  it("sums each language's clips and seconds, and counts covered topics", () => {
    const entry: BlockVideos = {
      block: "01",
      paths: [
        { lang: "hi", clips: [clip(0, 600, ["A"])] },
        { lang: "en", clips: [clip(0, 120, ["A"]), clip(200, 500, ["B", "not a topic"])] },
      ],
      videos: [],
      gaps: [{ item: "C", note: "n" }],
    };
    const s = blockVideoSummary(block, entry, { chapters: 9 });
    assert.deepEqual(s.en, { clips: 2, seconds: 420 });
    assert.deepEqual(s.hi, { clips: 1, seconds: 600 });
    assert.equal(s.covered, 2);
    assert.equal(s.total, 3);
    assert.equal(s.gaps, 1);
    assert.deepEqual(s.film, { chapters: 9 });
    assert.equal(s.watchable, true);
    assert.equal(isFullyCovered(s), false);
  });

  it("never counts a topic listed as a gap, even when a clip names it", () => {
    const entry: BlockVideos = { block: "01", paths: [{ lang: "en", clips: [clip(0, 60, ["A", "B", "C"])] }], videos: [], gaps: [{ item: "B", note: "n" }] };
    assert.equal(blockVideoSummary(block, entry).covered, 2);
  });

  it("is fully covered with every topic and no gap", () => {
    const entry: BlockVideos = { block: "01", paths: [{ lang: "en", clips: [clip(0, 60, ["A", "B", "C"])] }], videos: [], gaps: [] };
    const s = blockVideoSummary(block, entry);
    assert.equal(isFullyCovered(s), true);
    assert.equal(s.hi, null);
  });

  it("uses the whole videos' covers when the block has no path", () => {
    const entry: BlockVideos = {
      block: "01", gaps: [],
      videos: [{ youtubeId: "abcdefghijk", title: "T", channel: "C", lang: "en", durationSec: 60, covers: ["A"], role: "primary" }],
    };
    const s = blockVideoSummary(block, entry);
    assert.equal(s.covered, 1);
    assert.equal(s.more, 1);
    assert.equal(s.en, null);
    assert.equal(s.watchable, true);
  });

  it("handles a block with no entry", () => {
    const s = blockVideoSummary(block, undefined);
    assert.deepEqual([s.covered, s.gaps, s.more, s.watchable], [0, 0, 0, false]);
    assert.equal(blockVideoSummary(block, undefined, { chapters: 3 }).watchable, true);
  });
});

describe("subjectVideoSummary", () => {
  it("totals minutes, clips, films and fully covered blocks", () => {
    const full: BlockVideos = { block: "01", paths: [{ lang: "en", clips: [clip(0, 60, ["A", "B", "C"])] }], videos: [], gaps: [] };
    const part: BlockVideos = { block: "02", paths: [{ lang: "en", clips: [clip(0, 30, ["A"])] }, { lang: "hi", clips: [clip(0, 90, ["A"])] }], videos: [], gaps: [] };
    const t = subjectVideoSummary([blockVideoSummary(block, full, { chapters: 1 }), blockVideoSummary({ ...block, id: "02" }, part)]);
    assert.deepEqual(t, { enSeconds: 90, hiSeconds: 90, enClips: 2, hiClips: 1, fullyCovered: 1, blocks: 2, films: 1 });
  });
});

describe("hoursMinutes", () => {
  it("formats minutes and hours", () => {
    assert.equal(hoursMinutes(0), "0 min");
    assert.equal(hoursMinutes(20), "1 min");
    assert.equal(hoursMinutes(45 * 60), "45 min");
    assert.equal(hoursMinutes(65 * 60), "1 h 05 min");
    assert.equal(hoursMinutes(7 * 3600), "7 h");
  });
});

describe("paperKinds", () => {
  it("groups the Compiler Design titles", () => {
    assert.deepEqual(paperKinds([
      "Contest 1 — Sep 2026 (15 marks, 25 min)",
      "Mid Semester Examination Set A — Oct 2026 (15 marks, 25 min)",
      "Re-Mid Semester Examination Set B — Oct 2026 (15 marks, 25 min)",
      "Contest 2 Set A — Nov 2026 (25 marks, 60 min)",
      "Contest 2 Set B — Nov 2026 (25 marks, 60 min)",
    ]), ["3 contests", "a mid-term exam", "a re-mid exam"]);
  });

  it("groups the NLP titles, with a mid-term quiz", () => {
    assert.deepEqual(paperKinds([
      "Practice Sample Paper (60 questions)",
      "Practice Worksheet (12 problems)",
      "Portal Mid-Term Examination Quiz — 14 Oct 2026 (94 marks)",
      "Portal Contest 2 — 9 Oct 2026 (48 marks)",
    ]), ["a sample paper", "a worksheet", "a mid-term quiz", "a contest"]);
  });

  it("keeps an unknown title, shortened", () => {
    assert.deepEqual(paperKinds(["Lab viva — Nov 2026 (10 marks)", "Lab viva — Dec 2026 (10 marks)"]), ["2 × Lab viva"]);
  });

  it("joins a list in plain English", () => {
    assert.equal(joinList([]), "");
    assert.equal(joinList(["a"]), "a");
    assert.equal(joinList(["a", "b", "c"]), "a, b and c");
  });
});

describe("guide key", () => {
  it("is exported with progress", () => {
    assert.ok(isProgressKey(GUIDE_KEY));
  });
});
