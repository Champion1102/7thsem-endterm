// Watch stage source: our rendered film or the block's curated YouTube videos, and the
// watch-path helpers (language, clip lengths, watched ticks, auto-advance).
// Pure (type imports only), so it is unit-tested and safe for client bundles.

import type { LessonVideos, WatchClip, WatchLang, WatchPath } from "../content/videos.ts";

export type WatchSource = "film" | "youtube";

/** localStorage key for the learner's choice, per subject. */
export const watchSourceKey = (subject: string) => `study:${subject}:watch-source`;

export interface WatchSources {
  /** Sources this lesson can show, in switch order. */
  available: WatchSource[];
  /** What to show now. */
  current: WatchSource | null;
  /** Show the Our film / YouTube switch (both exist). */
  switchable: boolean;
}

/**
 * Both: the stored choice, else our film. One: that one, whatever is stored.
 * Neither: null (the stage shows its no-film message).
 */
export function resolveWatchSource(hasFilm: boolean, hasYouTube: boolean, stored: string | null): WatchSources {
  const available: WatchSource[] = [...(hasFilm ? ["film" as const] : []), ...(hasYouTube ? ["youtube" as const] : [])];
  const current = available.includes(stored as WatchSource) ? (stored as WatchSource) : (available[0] ?? null);
  return { available, current, switchable: available.length > 1 };
}

/** The chapter playing at `time` (chapters sorted by t), or -1 before the first. */
export function videoChapterAt(chapters: readonly { t: number }[], time: number): number {
  let index = -1;
  chapters.forEach((c, i) => { if (time + 0.25 >= c.t) index = i; });
  return index;
}

/** "m:ss" or "h:mm:ss". */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

// ---------------------------------------------------------------- watch paths

/** Something to play: a watch path or a video. A gaps-only entry has nothing. */
export const hasWatchable = (yt: Pick<LessonVideos, "paths" | "videos"> | undefined | null): yt is LessonVideos =>
  Boolean(yt && (yt.paths.length > 0 || yt.videos.length > 0));

/** Seconds a clip plays. */
export const clipLength = (c: Pick<WatchClip, "start" | "end">) => c.end - c.start;

/** Seconds a whole path plays. */
export const pathLength = (p: Pick<WatchPath, "clips">) => p.clips.reduce((n, c) => n + clipLength(c), 0);

/** Stable id of a clip, the same in either path and at any position (watched ticks). */
export const clipId = (c: Pick<WatchClip, "youtubeId" | "start" | "end">) => `${c.youtubeId}@${c.start}-${c.end}`;

/** localStorage key for the EN/HI path choice, per subject. */
export const watchLangKey = (subject: string) => `study:${subject}:watch-lang`;

/** localStorage key for the watched clip ids (JSON array), per subject and block. */
export const clipsWatchedKey = (subject: string, block: string) => `study:${subject}:clips-watched:${block}`;

/** The stored language when that path exists, else the first path's (English first). */
export function resolveWatchLang(paths: readonly Pick<WatchPath, "lang">[], stored: string | null): WatchLang | null {
  const langs = paths.map((p) => p.lang);
  return langs.includes(stored as WatchLang) ? (stored as WatchLang) : (langs[0] ?? null);
}

/** The stored watched-clip ids; anything malformed reads as none. */
export function parseWatched(raw: string | null): Set<string> {
  if (!raw) return new Set();
  try {
    const value: unknown = JSON.parse(raw);
    return new Set(Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : []);
  } catch {
    return new Set();
  }
}

/** The watched set plus one clip, serialized for storage. */
export const addWatched = (watched: ReadonlySet<string>, id: string) => JSON.stringify([...new Set([...watched, id])]);

/** Where to start a path: the first clip not yet watched, else the first. */
export function firstUnwatched(clips: readonly Pick<WatchClip, "youtubeId" | "start" | "end">[], watched: ReadonlySet<string>): number {
  const i = clips.findIndex((c) => !watched.has(clipId(c)));
  return i < 0 ? 0 : i;
}

/** "26 min" for a path header (at least 1 min). */
export const minutesLabel = (seconds: number) => `${Math.max(1, Math.round(seconds / 60))} min`;

/** The Watch header line: "YouTube watch path · EN and HI", or "3 curated YouTube videos". */
export function youtubeSummary(yt: Pick<LessonVideos, "paths" | "videos">): string {
  if (yt.paths.length > 0) return `YouTube watch path · ${yt.paths.map((p) => p.lang.toUpperCase()).join(" and ")}`;
  return `${yt.videos.length} curated YouTube ${yt.videos.length === 1 ? "video" : "videos"}`;
}
