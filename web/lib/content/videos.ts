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

/** One stretch of a video in a watch path: [start, end) in seconds of the original video. */
const clip = z.strictObject({
  youtubeId,
  title: z.string().min(1),
  channel: z.string().min(1),
  start: seconds,
  end: seconds.positive(),
  /** What this clip teaches, shown as the clip's name in the path. */
  label: z.string().min(1),
  /** Syllabus items this clip covers (chips). */
  covers: z.array(z.string().min(1)),
});

/** An ordered playlist of clips that covers the block's syllabus once, in one language. */
const watchPath = z.strictObject({
  lang: z.enum(["en", "hi"]),
  clips: z.array(clip).min(1),
});

const blockEntry = z.strictObject({
  block: z.string().regex(/^\d\d$/, "a two-digit block id such as \"01\""),
  /** At most one path per language. When present, the Watch stage shows the path first. */
  paths: z.array(watchPath).optional(),
  /** Whole videos: the list itself, or "More videos" under a path. */
  videos: z.array(video).default([]),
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
export type WatchClip = z.infer<typeof clip>;
export type WatchPath = z.infer<typeof watchPath>;
export type WatchLang = WatchPath["lang"];
/** What videos.json knows about a video from any block's videos list. */
export interface VideoInfo {
  durationSec: number | null;
  chapters?: VideoChapter[];
}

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
  // Known lengths, from any block's videos list, to bound clip ends.
  const durations = new Map<string, number>();
  for (const b of file.blocks) for (const v of b.videos) if (v.durationSec) durations.set(v.youtubeId, v.durationSec);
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
    const seenLangs = new Set<string>();
    for (const [pi, p] of (b.paths ?? []).entries()) {
      const pat = `${at} paths.${pi} (${p.lang})`;
      if (seenLangs.has(p.lang)) problems.push(`${pat}: a second ${p.lang} path (at most one per language)`);
      seenLangs.add(p.lang);
      for (const [ci, c] of p.clips.entries()) {
        const cat = `${pat} clips.${ci} (${c.youtubeId} ${c.start}-${c.end})`;
        if (c.start >= c.end) problems.push(`${cat}: start ${c.start} is not before end ${c.end}`);
        const length = durations.get(c.youtubeId);
        if (length !== undefined && c.end > length) problems.push(`${cat}: end ${c.end} is after the video ends (${length}s)`);
        // No repeats: two clips of one video in a path must not overlap.
        for (const [oi, o] of p.clips.slice(0, ci).entries()) {
          if (o.youtubeId === c.youtubeId && c.start < c.end && o.start < o.end && c.start < o.end && o.start < c.end) problems.push(`${cat}: overlaps clips.${oi} of the same video`);
        }
      }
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

/** The lesson's `youtube` field: the block's watch paths (English first), picks (primary first) and gaps. */
export interface LessonVideos {
  subject: string;
  /** Two-digit block id, for per-block progress keys. */
  block: string;
  paths: WatchPath[];
  videos: YouTubeVideo[];
  gaps: LessonGap[];
  /** Length and chapters of the videos the paths use, when some block's videos list has them. */
  videoInfo: Record<string, VideoInfo>;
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
 * The `youtube` field for a lesson, or undefined when the block has no paths, videos or
 * gaps. A walkConcept is resolved to the concept's id and title; an unknown one is
 * dropped here (the check script reports it). `allBlocks` (the whole file) lets a path
 * video borrow its length and chapters from another block's videos list.
 */
export function attachVideos(
  subject: string, entry: BlockVideos | undefined, walk: Walk | undefined, allBlocks: readonly BlockVideos[] = [],
): LessonVideos | undefined {
  const paths = [...(entry?.paths ?? [])].sort((a, b) => (a.lang === b.lang ? 0 : a.lang === "en" ? -1 : 1));
  if (!entry || (entry.videos.length === 0 && entry.gaps.length === 0 && paths.length === 0)) return undefined;
  const concepts = new Map((walk?.concepts ?? []).map((c) => [c.id, c.title]));
  const gaps = entry.gaps.map((g): LessonGap => {
    const title = g.walkConcept ? concepts.get(g.walkConcept) : undefined;
    return { item: g.item, note: g.note, ...(g.uncertain ? { uncertain: true } : {}), ...(g.walkConcept && title !== undefined ? { walkConcept: { id: g.walkConcept, title } } : {}) };
  });
  const used = new Set(paths.flatMap((p) => p.clips.map((c) => c.youtubeId)));
  const videoInfo: Record<string, VideoInfo> = {};
  // This block's own list wins over other blocks'.
  for (const v of [...allBlocks.flatMap((b) => b.videos), ...entry.videos]) {
    if (!used.has(v.youtubeId)) continue;
    const prev = videoInfo[v.youtubeId];
    videoInfo[v.youtubeId] = {
      durationSec: v.durationSec ?? prev?.durationSec ?? null,
      ...(v.chapters?.length ? { chapters: v.chapters } : prev?.chapters ? { chapters: prev.chapters } : {}),
    };
  }
  return { subject, block: entry.block, paths, videos: sortVideos(entry.videos), gaps, videoInfo };
}
