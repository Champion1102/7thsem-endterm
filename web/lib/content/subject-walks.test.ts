// Walkthrough-only lessons: folder discovery, gap-map merging, progress keys, and the
// loader end to end on a throwaway repo (STUDY_REPO_ROOT).
// Run: npm test (node --test with type stripping, from web/).

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { isProgressKey, isSubjectLessonTopic, lessonKeyPrefix, walk2CheckKey, walk2Key } from "../progress/keys.ts";
import { findWalkFolders, GapMapError, mergeGapMap, parseGapMap, subjectLessonTopic } from "./subject-walks.ts";
import type { BlockVideos } from "./videos.ts";

const here = path.dirname(fileURLToPath(import.meta.url));

describe("findWalkFolders", () => {
  const blocks = ["01", "02", "04", "10"];

  it("maps <subject>-<NN>-<slug> folders to their block", () => {
    const { folders, duplicates } = findWalkFolders("nlp", ["nlp-04-attention", "nlp-01-preprocessing", "b01-foundations", "05-bottom-up", "nlp-10-semantic-search"], blocks);
    assert.deepEqual([...folders.entries()].sort(), [["01", "nlp-01-preprocessing"], ["04", "nlp-04-attention"], ["10", "nlp-10-semantic-search"]]);
    assert.deepEqual(duplicates, []);
  });

  it("ignores other subjects, unknown blocks and malformed names", () => {
    const { folders } = findWalkFolders("nlp", ["nlpx-01-a", "nlp-1-a", "nlp-03-rnn", "nlp-01", "nlp-02-Word", "compiler-design-01-x", "nlp-02-ok"], blocks);
    assert.deepEqual([...folders.entries()], [["02", "nlp-02-ok"]]);
  });

  it("keeps the first folder alphabetically and reports the rest", () => {
    const { folders, duplicates } = findWalkFolders("nlp", ["nlp-04-zeta", "nlp-04-attention"], blocks);
    assert.equal(folders.get("04"), "nlp-04-attention");
    assert.deepEqual(duplicates, [{ block: "04", folder: "nlp-04-zeta", kept: "nlp-04-attention" }]);
  });

  it("escapes the subject id", () => {
    assert.equal(findWalkFolders("a.b", ["axb-01-x", "a.b-01-x"], ["01"]).folders.get("01"), "a.b-01-x");
    assert.equal(subjectLessonTopic("nlp", "04"), "nlp-04");
  });
});

describe("gap maps", () => {
  const entry: BlockVideos = {
    block: "10", videos: [],
    gaps: [
      { item: "Euclidean Distance and Dot Product", note: "n1" },
      { item: "IVF", note: "n2", walkConcept: "old" },
      { item: "Untouched", note: "n3", walkConcept: "keep" },
    ],
  };

  it("sets walkConcept from the map, overriding videos.json, and leaves other gaps alone", () => {
    const { entry: merged, unknownItems } = mergeGapMap(entry, { "Euclidean Distance and Dot Product": "c04", IVF: "c07" });
    assert.deepEqual(merged.gaps.map((g) => g.walkConcept), ["c04", "c07", "keep"]);
    assert.deepEqual(unknownItems, []);
    assert.equal(entry.gaps[0]!.walkConcept, undefined, "the input entry is not mutated");
  });

  it("reports items that are not gaps of the block", () => {
    const { entry: merged, unknownItems } = mergeGapMap(entry, { "Not a gap": "c01" });
    assert.equal(merged, entry);
    assert.deepEqual(unknownItems, ["Not a gap"]);
  });

  it("an empty map changes nothing", () => {
    assert.equal(mergeGapMap(entry, {}).entry, entry);
  });

  it("validates the file shape", () => {
    assert.deepEqual(parseGapMap({ a: "c01" }, "x"), { a: "c01" });
    assert.throws(() => parseGapMap([], "x"), GapMapError);
    assert.throws(() => parseGapMap({ a: 3 }, "x"), /concept id string/);
    assert.throws(() => parseGapMap({ a: "" }, "x"), GapMapError);
  });
});

describe("progress keys for walkthrough-only lessons", () => {
  it("prefixes nlp-04 keys with the subject, legacy topics with compiler-design", () => {
    assert.equal(walk2Key("nlp-04"), "nlp:nlp-04:walk2");
    assert.equal(walk2CheckKey("nlp-04", "c01-s3"), "nlp:nlp-04:walk2-check:c01-s3");
    assert.equal(walk2Key("b01"), "compiler-design:b01:walk2");
    assert.equal(walk2Key("automata-basics"), "compiler-design:automata-basics:walk2");
    assert.equal(lessonKeyPrefix("bottomup"), "compiler-design");
    assert.ok(isSubjectLessonTopic("nlp-04"));
    assert.ok(!isSubjectLessonTopic("b01"));
    assert.ok(!isSubjectLessonTopic("automata-basics"));
  });

  it("export/import accepts the new keys only when prefix and topic agree", () => {
    assert.ok(isProgressKey("nlp:nlp-04:walk2"));
    assert.ok(isProgressKey("nlp:nlp-04:walk2-check:c01-s3"));
    assert.ok(isProgressKey("compiler-design:b01:walk2"));
    assert.ok(!isProgressKey("nlp:other-04:walk2"));
    assert.ok(!isProgressKey("nlp:nlp-04:walk-step"));
  });
});

// ---------------------------------------------------------------- loader, end to end

describe("loader on a throwaway repo", () => {
  let root = "";
  let load: typeof import("./load.ts");

  const write = (rel: string, data: string | object) => {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof data === "string" ? data : JSON.stringify(data));
  };
  const block = (id: string) => `{ id: '${id}', slug: '${id}-b', title: 'Block ${id}', priority: 'top', evidence: 'e', lessons: [], topics: ['T'] }`;
  const walkFixture = fs.readFileSync(path.join(here, "..", "walk", "fixture.walk.json"), "utf8");

  before(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "subject-walks-"));
    write("subjects/registry.js", "window.SUBJECT_IDS = ['demo'];");
    write("subjects/demo/subject.js", `window.registerSubject({ id: 'demo', title: 'Demo', long: 'Demo', mark: 'D', goal: 'g', motto: 'm', quizPrefix: 'demo', finalWalks: ['03'], blocks: [${["01", "02", "03", "04"].map(block).join(", ")}] });`);
    write("lessons/demo-01-good/walk.json", walkFixture);
    write("lessons/demo-01-good/gap-map.json", { "Gap one": "machines", "Not a gap": "tokens" });
    write("lessons/demo-02-draft/walk.json", { version: 2, title: "half written" });
    write("lessons/demo-02-draft/gap-map.json", { "Gap two": "tokens" });
    write("lessons/demo-03-final/walk.json", { version: 2, title: "broken" });
    write("lessons/demo-04-plan-only/walk-plan.md", "no walk yet");
    write("subjects/demo/videos.json", {
      subject: "demo",
      blocks: [
        { block: "01", videos: [], gaps: [{ item: "Gap one", note: "n" }, { item: "Gap three", note: "n" }] },
        { block: "02", videos: [], gaps: [{ item: "Gap two", note: "n" }] },
      ],
    });
    process.env.STUDY_REPO_ROOT = root;
    load = await import("./load.ts");
  });
  after(() => { fs.rmSync(root, { recursive: true, force: true }); });

  it("discovers a valid walk.json as a lesson with topic <subject>-<NN>", () => {
    const subject = load.loadSubject("demo");
    const lesson = load.lessonForBlock(subject.blocks[0]!, "demo");
    assert.ok(lesson?.walk);
    assert.equal(lesson.topic, "demo-01");
    assert.equal(lesson.folder, "demo-01-good");
    assert.equal(lesson.practice, "bank");
    assert.deepEqual([lesson.steps.length, lesson.checks.length, lesson.chapters.length], [0, 0, 0]);
    assert.equal(lesson.video, undefined);
    assert.ok(lesson.walkTime.minutes > 0);
  });

  it("skips an invalid walk of a block not in finalWalks, with a warning", () => {
    const subject = load.loadSubject("demo");
    assert.equal(load.lessonForBlock(subject.blocks[1]!, "demo"), undefined);
    const skips = load.skippedWalks("demo");
    assert.equal(skips.length, 1);
    assert.match(skips[0]!.file, /demo-02-draft\/walk\.json$/);
    assert.match(skips[0]!.message, /not in finalWalks/);
  });

  it("a folder without walk.json is not a lesson", () => {
    const subject = load.loadSubject("demo");
    assert.equal(load.lessonForBlock(subject.blocks[3]!, "demo"), undefined);
    assert.equal(load.subjectWalkFolders("demo").has("04"), false);
  });

  it("an invalid walk of a block in finalWalks fails the load", () => {
    const subject = load.loadSubject("demo");
    assert.throws(() => load.lessonForBlock(subject.blocks[2]!, "demo"), /demo-03-final/);
  });

  it("merges the gap map into videos.json at load, only for loaded walks", () => {
    const videos = load.loadVideos("demo")!;
    const one = videos.blocks.find((b) => b.block === "01")!;
    assert.deepEqual(one.gaps.map((g) => g.walkConcept), ["machines", undefined]);
    const two = videos.blocks.find((b) => b.block === "02")!;
    assert.equal(two.gaps[0]!.walkConcept, undefined, "the skipped walk's gap map is not applied");
    assert.deepEqual(load.gapMapNotes("demo").map((n) => n.message), ['"Not a gap" is not a gap of block 01 in videos.json']);
  });

  it("the block lesson resolves the gap to the concept title", () => {
    const subject = load.loadSubject("demo");
    const lesson = load.blockLesson("demo", subject.blocks[0]!);
    const gap = lesson?.youtube?.gaps.find((g) => g.item === "Gap one");
    assert.equal(gap?.walkConcept?.id, "machines");
    assert.ok(gap?.walkConcept?.title);
  });
});
