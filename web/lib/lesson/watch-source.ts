// Watch stage source: our rendered film or the block's curated YouTube videos.
// Pure (no imports), so it is unit-tested.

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
