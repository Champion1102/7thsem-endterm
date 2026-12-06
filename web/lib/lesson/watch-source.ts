// Watch stage source: our rendered film or the block's curated YouTube videos, and the
// watch-path helpers (language, clip lengths, watched ticks, auto-advance).
// Pure (type imports only), so it is unit-tested and safe for client bundles.

import type { LessonVideos, VideoChapter, VideoInfo, WatchClip, WatchLang, WatchPath } from "../content/videos.ts";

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

/** The watched set plus some clips, serialized for storage. */
export const addWatched = (watched: ReadonlySet<string>, ...ids: string[]) => JSON.stringify([...new Set([...watched, ...ids])]);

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

// ---------------------------------------------------------------- full videos

/** "clips" plays the path's clips; "full" plays the path's videos whole. */
export type WatchMode = "clips" | "full";

/** localStorage key for the Clips / Full videos choice, per subject. */
export const watchModeKey = (subject: string) => `study:${subject}:watch-mode`;

export const resolveWatchMode = (stored: string | null): WatchMode => (stored === "full" ? "full" : "clips");

/** A clip of a path video: its place in the path and its range. */
export interface PathVideoClip {
  /** Index in the path's clips. */
  index: number;
  start: number;
  end: number;
  label: string;
}

/** A distinct video of a path, with the clips the path takes from it. */
export interface PathVideo {
  youtubeId: string;
  title: string;
  channel: string;
  /** Known length (from a videos list in videos.json), else null. */
  durationSec: number | null;
  /** The video's own chapters, when videos.json lists them. */
  chapters: VideoChapter[];
  /** In path order. */
  clips: PathVideoClip[];
}

/** The path's distinct videos in the order they first appear, each with its clips. */
export function pathVideos(
  clips: readonly Pick<WatchClip, "youtubeId" | "title" | "channel" | "start" | "end" | "label">[],
  info: Readonly<Record<string, VideoInfo>> = {},
): PathVideo[] {
  const byId = new Map<string, PathVideo>();
  clips.forEach((c, index) => {
    let video = byId.get(c.youtubeId);
    if (!video) {
      const known = info[c.youtubeId];
      video = {
        youtubeId: c.youtubeId, title: c.title, channel: c.channel,
        durationSec: known?.durationSec ?? null, chapters: [...(known?.chapters ?? [])], clips: [],
      };
      byId.set(c.youtubeId, video);
    }
    video.clips.push({ index, start: c.start, end: c.end, label: c.label });
  });
  return [...byId.values()];
}

/** A seek-bar marker in full mode: from `t` until the next marker. `clip` is the path index when inside a clip. */
export interface FullMarker extends VideoChapter {
  clip?: number;
}

/** Marker label for the stretches outside every clip and every chapter. */
export const OUTSIDE_PATH = "Outside the path";

/** "Clip 2 · Tokens, lexemes and patterns" */
export const clipMarkerLabel = (c: Pick<PathVideoClip, "index" | "label">) => `Clip ${c.index + 1} · ${c.label}`;

/**
 * Chapter-style markers for a whole video: each clip range is a marker named after the clip,
 * and the stretches between clips take the video's own chapter there (else "Outside the path").
 * A clip wins over a chapter it overlaps. Adjacent stretches with one name merge. Boundaries at
 * or after `durationSec` (when known) are dropped, so no marker is empty.
 */
export function fullVideoMarkers(
  clips: readonly PathVideoClip[],
  chapters: readonly VideoChapter[] = [],
  durationSec: number | null = null,
): FullMarker[] {
  const sorted = [...chapters].sort((a, b) => a.t - b.t);
  const cuts = [...new Set([0, ...clips.flatMap((c) => [c.start, c.end]), ...sorted.map((c) => c.t)])]
    .filter((t) => t >= 0 && (durationSec === null || t < durationSec))
    .sort((a, b) => a - b);
  const markers: FullMarker[] = [];
  for (const t of cuts) {
    const clip = clips.find((c) => c.start <= t && t < c.end);
    let marker: FullMarker;
    if (clip) marker = { t, label: clipMarkerLabel(clip), clip: clip.index };
    else {
      const chapter = sorted.filter((c) => c.t <= t).at(-1);
      marker = { t, label: chapter?.label ?? OUTSIDE_PATH };
    }
    const last = markers.at(-1);
    if (last && last.label === marker.label && last.clip === marker.clip) continue;
    markers.push(marker);
  }
  return markers;
}

/** Played stretches of a video, [from, to] in seconds, sorted and merged. */
export type Played = readonly (readonly [number, number])[];

/** Largest gap between two time updates that still counts as playing (a seek is larger, or backwards). */
export const PLAY_STEP_MAX = 2;

/**
 * Add the step from `prev` to `now` (two successive playback times) to the played stretches,
 * when it looks like playing: forwards by at most PLAY_STEP_MAX. Otherwise unchanged.
 */
export function addPlayed(played: Played, prev: number, now: number): Played {
  if (!(now > prev) || now - prev > PLAY_STEP_MAX) return played;
  const ranges = [...played, [prev, now] as const].sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [from, to] of ranges) {
    const last = merged.at(-1);
    if (last && from <= last[1]) last[1] = Math.max(last[1], to);
    else merged.push([from, to]);
  }
  return merged;
}

/** Seconds of [start, end) covered by the played stretches. */
function coveredSeconds(played: Played, start: number, end: number): number {
  return played.reduce((n, [from, to]) => n + Math.max(0, Math.min(to, end) - Math.max(from, start)), 0);
}

/**
 * A clip counts as watched in full mode when the learner played through its range: playback
 * reached its last second and covered at least 90% of it (a few skipped seconds are fine).
 */
export function playedThrough(clip: Pick<WatchClip, "start" | "end">, played: Played): boolean {
  const length = clip.end - clip.start;
  if (length <= 0) return false;
  const reachedEnd = played.some(([from, to]) => to >= clip.end - 1 && from < clip.end);
  return reachedEnd && coveredSeconds(played, clip.start, clip.end) >= 0.9 * length;
}

/** Ids of the clips of `video` that the played stretches now cover and are not yet ticked. */
export function newlyWatched(
  clips: readonly Pick<WatchClip, "youtubeId" | "start" | "end">[],
  played: Played,
  watched: ReadonlySet<string>,
): string[] {
  return clips.filter((c) => !watched.has(clipId(c)) && playedThrough(c, played)).map(clipId);
}
