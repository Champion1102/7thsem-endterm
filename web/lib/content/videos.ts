// Curated YouTube videos for the lesson Watch stage: subjects/<subject>/videos.json.
// The file is optional; a subject without it changes nothing. parseVideos() validates
// the shape with zod and cross-checks it against the subject's blocks, throwing
// VideosError with every problem listed (fails `npm run check` and the build).
// attachVideos() is the pure step that turns one block entry into the lesson's
// `youtube` field. Plain TypeScript with explicit .ts imports, shared by the build,
// the check script and the tests.

import { z } from "zod";

import type { Walk } from "../walk/types.ts";

const youtubeId = z.string().regex(/^[A-Za-z0-9_-]{11}$/, "an 11-character YouTube video id");
const seconds = z.number().int().nonnegative();

const chapter = z.strictObject({ t: seconds, label: z.string().min(1) });

const video = z.strictObject({
  youtubeId,
  title: z.string().min(1),
  channel: z.string().min(1),
  lang: z.enum(["en", "hi"]),
  durationSec: seconds.positive().nullable(),
  start: seconds.optional(),
  chapters: z.array(chapter).optional(),
  covers: z.array(z.string().min(1)),
  role: z.enum(["primary", "alternative", "deeper"]),
});

const gap = z.strictObject({
  item: z.string().min(1),
  note: z.string().min(1),
  walkConcept: z.string().min(1).optional(),
  /** The curator could not confirm from chapters/description whether a video covers it. */
  uncertain: z.boolean().optional(),
});

const blockEntry = z.strictObject({
  block: z.string().regex(/^\d\d$/, "a two-digit block id such as \"01\""),
  videos: z.array(video),
  gaps: z.array(gap),
});

export const videosFileSchema = z.strictObject({
  subject: z.string().min(1),
  blocks: z.array(blockEntry),
});

export type VideosFile = z.infer<typeof videosFileSchema>;
export type BlockVideos = z.infer<typeof blockEntry>;
export type YouTubeVideo = z.infer<typeof video>;
export type VideoChapter = z.infer<typeof chapter>;
export type VideoRole = YouTubeVideo["role"];

export class VideosError extends Error {}

/** Validate a parsed videos.json. `blockIds` are the subject's block ids. */
export function parseVideos(raw: unknown, where: string, subjectId: string, blockIds: readonly string[]): VideosFile {
  const result = videosFileSchema.safeParse(raw);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`);
    throw new VideosError(`${where}: ${problems.length} problem(s)\n${problems.join("\n")}`);
  }
  const file = result.data;
  const problems: string[] = [];
  if (file.subject !== subjectId) problems.push(`subject is "${file.subject}", expected "${subjectId}"`);
  const seenBlocks = new Set<string>();
  for (const [bi, b] of file.blocks.entries()) {
    const at = `blocks.${bi} (block ${b.block})`;
    if (!blockIds.includes(b.block)) problems.push(`${at}: no such block in subject.js`);
    if (seenBlocks.has(b.block)) problems.push(`${at}: block listed twice`);
    seenBlocks.add(b.block);
    const seenIds = new Set<string>();
    for (const [vi, v] of b.videos.entries()) {
      const vat = `${at} videos.${vi} (${v.youtubeId})`;
      if (seenIds.has(v.youtubeId)) problems.push(`${vat}: video listed twice in this block`);
      seenIds.add(v.youtubeId);
      const end = v.durationSec ?? Infinity;
      if (v.start !== undefined && v.start >= end) problems.push(`${vat}: start ${v.start} is not before the end (${v.durationSec}s)`);
      const ts = (v.chapters ?? []).map((c) => c.t);
      if (ts.some((t, i) => i > 0 && t <= ts[i - 1]!)) problems.push(`${vat}: chapter times must increase`);
      if (ts.some((t) => t >= end)) problems.push(`${vat}: a chapter starts after the video ends`);
    }
  }
  if (problems.length) throw new VideosError(`${where}: ${problems.length} problem(s)\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  return file;
}

export interface LessonGap {
  item: string;
  note: string;
  /** Set when walkConcept names a concept of the lesson's walk.json. */
  walkConcept?: { id: string; title: string };
  /** A video may partly cover it; the curator could not confirm. */
  uncertain?: boolean;
}

/** The lesson's `youtube` field: the block's picks (primary first) and its gaps. */
export interface LessonVideos {
  subject: string;
  videos: YouTubeVideo[];
  gaps: LessonGap[];
}

const ROLE_ORDER: Record<VideoRole, number> = { primary: 0, alternative: 1, deeper: 2 };

/** Primary first, then alternative, then deeper; the file order within a role. */
export function sortVideos(videos: readonly YouTubeVideo[]): YouTubeVideo[] {
  return videos.map((v, i) => ({ v, i }))
    .sort((a, b) => ROLE_ORDER[a.v.role] - ROLE_ORDER[b.v.role] || a.i - b.i)
    .map(({ v }) => v);
}

/** walkConcept ids in a block entry that the lesson's walk.json does not have. */
export function unknownWalkConcepts(entry: BlockVideos, walk: Walk | undefined): string[] {
  const ids = new Set(walk?.concepts.map((c) => c.id) ?? []);
  return entry.gaps.flatMap((g) => (g.walkConcept && !ids.has(g.walkConcept) ? [g.walkConcept] : []));
}

/**
 * The `youtube` field for a lesson, or undefined when the block has neither videos nor
 * gaps. A walkConcept is resolved to the concept's id and title; an unknown one is
 * dropped here (the check script reports it).
 */
export function attachVideos(subject: string, entry: BlockVideos | undefined, walk: Walk | undefined): LessonVideos | undefined {
  if (!entry || (entry.videos.length === 0 && entry.gaps.length === 0)) return undefined;
  const concepts = new Map((walk?.concepts ?? []).map((c) => [c.id, c.title]));
  const gaps = entry.gaps.map((g): LessonGap => {
    const title = g.walkConcept ? concepts.get(g.walkConcept) : undefined;
    return { item: g.item, note: g.note, ...(g.uncertain ? { uncertain: true } : {}), ...(g.walkConcept && title !== undefined ? { walkConcept: { id: g.walkConcept, title } } : {}) };
  });
  return { subject, videos: sortVideos(entry.videos), gaps };
}
