// The Videos page (/[subject]/videos): one summary row per block from subjects/<subject>/videos.json
// (watch paths per language, gaps, "More videos") plus our film, and a subject total.
// Pure, with explicit .ts imports, so the tests run under node --test.

import type { BlockVideos, WatchLang } from "./videos.ts";

export interface PathSummary {
  clips: number;
  /** Seconds the path plays (sum of clip lengths). */
  seconds: number;
}

export interface BlockVideoSummary {
  id: string;
  slug: string;
  title: string;
  en: PathSummary | null;
  hi: PathSummary | null;
  /** Syllabus topics some path clip covers, not counting topics listed as gaps. */
  covered: number;
  /** The block's syllabus topics. */
  total: number;
  /** "Not covered in these videos" entries for the block. */
  gaps: number;
  /** Whole videos listed under "More videos" (or the plain list when there is no path). */
  more: number;
  /** Our narrated film: its chapter count, or null when the block has none. */
  film: { chapters: number } | null;
  /** Something to open on the Watch stage (a path, a video or our film). */
  watchable: boolean;
}

export interface SubjectVideoSummary {
  enSeconds: number;
  hiSeconds: number;
  enClips: number;
  hiClips: number;
  /** Blocks with every topic covered and no gaps. */
  fullyCovered: number;
  blocks: number;
  films: number;
}

function pathSummary(entry: BlockVideos | undefined, lang: WatchLang): PathSummary | null {
  const path = entry?.paths?.find((p) => p.lang === lang);
  if (!path) return null;
  return { clips: path.clips.length, seconds: path.clips.reduce((n, c) => n + (c.end - c.start), 0) };
}

/**
 * One block's row. Covered topics come from the paths' clip `covers` (from the whole videos'
 * `covers` when the block has no path); a topic the curator listed as a gap never counts as covered.
 */
export function blockVideoSummary(
  block: { id: string; slug: string; title: string; topics: readonly string[] },
  entry: BlockVideos | undefined,
  film: { chapters: number } | null = null,
): BlockVideoSummary {
  const paths = entry?.paths ?? [];
  const covers = new Set(paths.length
    ? paths.flatMap((p) => p.clips.flatMap((c) => c.covers))
    : (entry?.videos ?? []).flatMap((v) => v.covers));
  const gapItems = new Set((entry?.gaps ?? []).map((g) => g.item));
  const covered = block.topics.filter((t) => covers.has(t) && !gapItems.has(t)).length;
  return {
    id: block.id,
    slug: block.slug,
    title: block.title,
    en: pathSummary(entry, "en"),
    hi: pathSummary(entry, "hi"),
    covered,
    total: block.topics.length,
    gaps: entry?.gaps.length ?? 0,
    more: entry?.videos.length ?? 0,
    film,
    watchable: Boolean(film || paths.length || entry?.videos.length),
  };
}

/** A block counts as fully covered when the videos teach every topic and list no gap. */
export const isFullyCovered = (b: Pick<BlockVideoSummary, "covered" | "total" | "gaps">) => b.total > 0 && b.covered === b.total && b.gaps === 0;

export function subjectVideoSummary(blocks: readonly BlockVideoSummary[]): SubjectVideoSummary {
  return {
    enSeconds: blocks.reduce((n, b) => n + (b.en?.seconds ?? 0), 0),
    hiSeconds: blocks.reduce((n, b) => n + (b.hi?.seconds ?? 0), 0),
    enClips: blocks.reduce((n, b) => n + (b.en?.clips ?? 0), 0),
    hiClips: blocks.reduce((n, b) => n + (b.hi?.clips ?? 0), 0),
    fullyCovered: blocks.filter(isFullyCovered).length,
    blocks: blocks.length,
    films: blocks.filter((b) => b.film).length,
  };
}

/** "45 min", "1 h 05 min", "7 h": minutes rounded, at least 1 when there is any time. */
export function hoursMinutes(seconds: number): string {
  if (seconds <= 0) return "0 min";
  const total = Math.max(1, Math.round(seconds / 60));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${String(m).padStart(2, "0")} min` : `${h} h`;
}
