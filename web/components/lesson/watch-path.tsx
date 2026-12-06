"use client";

import { Check, ChevronDown, ExternalLink, MonitorPlay, Play } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { LessonVideos, WatchClip, WatchLang } from "@/lib/content/types";
import {
  addPlayed, addWatched, clipId, clipLength, clipsWatchedKey, firstUnwatched, formatDuration, fullVideoMarkers, minutesLabel,
  newlyWatched, parseWatched, pathLength, pathVideos, resolveWatchLang, resolveWatchMode, watchLangKey, watchModeKey,
  type Played, type WatchMode,
} from "@/lib/lesson/watch-source";
import { cn } from "@/lib/utils";

import { useStoredRaw } from "./use-stored-raw";
import { YouTubePlayer, YouTubePoster, type YouTubeHandle } from "./youtube-player";
import { GapsPanel, LABEL, LangBadge, watchUrl } from "./youtube-parts";

/** Seconds of "Next: <label>" before the next clip plays. */
const ADVANCE_SECONDS = 3;
const TOGGLE_ITEM = "px-3 font-mono text-xs text-muted-foreground data-[state=on]:border-ring data-[state=on]:bg-accent data-[state=on]:text-foreground";
const MODE_ITEM = "px-3 text-xs text-muted-foreground data-[state=on]:border-ring data-[state=on]:bg-accent data-[state=on]:text-foreground";
const LANG_NAME: Record<WatchLang, string> = { en: "English", hi: "Hindi" };

const range = (c: Pick<WatchClip, "start" | "end">) => `${formatDuration(c.start)}–${formatDuration(c.end)}`;

/** A path clip (Clips), a path video played whole from `startAt` (Full videos), or one of "More videos". */
type Showing =
  | { kind: "clip"; index: number }
  | { kind: "full"; index: number; startAt: number }
  | { kind: "video"; index: number };

/**
 * The Watch stage's watch path: an ordered playlist of clips (a video and a start–end range)
 * that covers the block once. Clips play through Vidstack with clipStartTime/clipEndTime, so
 * the seek bar shows only the clip; at a clip's end it is ticked (study:<subject>:clips-watched:<block>)
 * and, after a 3-second "Next" countdown the learner can cancel, the next clip plays. EN/HI paths
 * switch with a toggle (study:<subject>:watch-lang). "Full videos" mode (study:<subject>:watch-mode)
 * lists the path's distinct videos instead and plays them whole, with the clip ranges as chapter
 * markers on the seek bar; a clip played through there is ticked too. Nothing loads from YouTube
 * until the first play. Below: "More videos" (whole videos, collapsed) and the gaps panel.
 */
export function WatchPathView({
  youtube, base, retryQ, navigate,
}: {
  youtube: LessonVideos;
  base: string;
  retryQ: number | null;
  navigate: (href: string) => void;
}) {
  const { paths, videos, gaps, subject, block } = youtube;
  const [storedLang, setStoredLang] = useStoredRaw(watchLangKey(subject));
  const [storedWatched, setStoredWatched] = useStoredRaw(clipsWatchedKey(subject, block));
  const lang = resolveWatchLang(paths, storedLang) ?? paths[0]!.lang;
  const path = paths.find((p) => p.lang === lang) ?? paths[0]!;
  const clips = path.clips;
  const watched = useMemo(() => parseWatched(storedWatched), [storedWatched]);
  const [storedMode, setStoredMode] = useStoredRaw(watchModeKey(subject));
  const mode = resolveWatchMode(storedMode);
  const fullVideos = useMemo(() => pathVideos(clips, youtube.videoInfo), [clips, youtube.videoInfo]);
  /** Lengths the player reported for videos videos.json does not time. */
  const [reported, setReported] = useState<Record<string, number>>({});

  /** What the learner picked; until then, the first unwatched clip (or, in Full videos, its video). */
  const [picked, setPicked] = useState<Showing | null>(null);
  /** The learner pressed play once; later clips load straight away (this visit only). */
  const [loaded, setLoaded] = useState(false);
  const showing = useMemo<Showing>(() => {
    if (picked) return picked;
    const index = firstUnwatched(clips, watched);
    if (mode === "clips") return { kind: "clip", index };
    return { kind: "full", index: Math.max(0, fullVideos.findIndex((v) => v.youtubeId === clips[index]?.youtubeId)), startAt: 0 };
  }, [picked, clips, watched, mode, fullVideos]);
  const [countdown, setCountdown] = useState<{ to: number; left: number } | null>(null);
  const [finished, setFinished] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const clip = showing.kind === "clip" ? clips[showing.index] : undefined;
  const video = showing.kind === "video" ? videos[showing.index] : undefined;
  const full = showing.kind === "full" ? fullVideos[showing.index] : undefined;
  const fullLength = (v: { youtubeId: string; durationSec: number | null }) => v.durationSec ?? reported[v.youtubeId] ?? null;
  const fullDuration = full ? fullLength(full) : null;
  const markers = useMemo(() => (full ? fullVideoMarkers(full.clips, full.chapters, fullDuration) : []), [full, fullDuration]);
  const fullPlayer = useMemo(() => (full ? { youtubeId: full.youtubeId, title: full.title, chapters: markers } : null), [full, markers]);
  const total = pathLength(path);
  const watchedCount = clips.filter((c) => watched.has(clipId(c))).length;

  // Full videos: played stretches per video (this visit), ticking each clip played through.
  const player = useRef<YouTubeHandle>(null);
  const played = useRef(new Map<string, Played>());
  const lastTime = useRef<number | null>(null);
  /** The path clip under the playhead of the full video, for the list. */
  const [playing, setPlaying] = useState<{ youtubeId: string; clip: number | null } | null>(null);
  const playingClip = playing && playing.youtubeId === full?.youtubeId ? playing.clip : null;
  const fullId = full?.youtubeId;
  useEffect(() => { lastTime.current = null; }, [fullId, loaded]);

  const onFullTime = useCallback((t: number) => {
    if (!full) return;
    const prev = lastTime.current;
    lastTime.current = t;
    const inside = full.clips.find((c) => c.start <= t && t < c.end);
    const clipNow = inside ? inside.index : null;
    setPlaying((p) => (p && p.youtubeId === full.youtubeId && p.clip === clipNow ? p : { youtubeId: full.youtubeId, clip: clipNow }));
    if (prev === null) return;
    const now = addPlayed(played.current.get(full.youtubeId) ?? [], prev, t);
    played.current.set(full.youtubeId, now);
    const ids = newlyWatched(full.clips.map((c) => ({ youtubeId: full.youtubeId, start: c.start, end: c.end })), now, watched);
    if (ids.length) setStoredWatched(addWatched(watched, ...ids));
  }, [full, watched, setStoredWatched]);

  const onFullDuration = useCallback((d: number) => {
    if (!fullId) return;
    setReported((r) => (r[fullId] === Math.round(d) ? r : { ...r, [fullId]: Math.round(d) }));
  }, [fullId]);

  useEffect(() => {
    if (!countdown) return;
    const timer = window.setTimeout(() => {
      if (countdown.left > 1) setCountdown({ ...countdown, left: countdown.left - 1 });
      else { setCountdown(null); setPicked({ kind: "clip", index: countdown.to }); }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  const onClipEnded = useCallback(() => {
    if (showing.kind !== "clip" || !clip) return;
    setPicked(showing); // pin it: the tick below moves "first unwatched" on
    setStoredWatched(addWatched(watched, clipId(clip)));
    if (showing.index + 1 < clips.length) setCountdown({ to: showing.index + 1, left: ADVANCE_SECONDS });
    else setFinished(true);
  }, [showing, clip, clips.length, watched, setStoredWatched]);

  function show(next: Showing) {
    setPicked(next);
    setCountdown(null);
    setFinished(false);
  }

  function chooseMode(value: string) {
    if (value !== "clips" && value !== "full") return;
    setStoredMode(value satisfies WatchMode);
    setPicked(null);
    setCountdown(null);
    setFinished(false);
  }

  /** Full videos: play path video `index` from `at`. The video already playing just seeks. */
  function playFull(index: number, at: number) {
    if (loaded && showing.kind === "full" && showing.index === index && player.current) {
      player.current.seek(at);
      return;
    }
    show({ kind: "full", index, startAt: at });
  }

  /** A clip row's "Full video": switch to Full videos and play the clip's video from the clip's start. */
  function fullFromClip(i: number) {
    const c = clips[i]!;
    setStoredMode("full");
    show({ kind: "full", index: Math.max(0, fullVideos.findIndex((v) => v.youtubeId === c.youtubeId)), startAt: c.start });
  }

  function chooseLang(value: string) {
    if (value !== "en" && value !== "hi") return;
    setStoredLang(value);
    setPicked(null);
    setCountdown(null);
    setFinished(false);
  }

  /** First play: pin what is showing, then load YouTube. */
  function load() {
    setPicked(showing);
    setLoaded(true);
  }

  const nextClip = countdown ? clips[countdown.to] : undefined;

  return (
    <div className="space-y-6" data-testid="youtube-view" data-view="path">
      <div className="grid gap-x-6 gap-y-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-3">
          <div className="relative">
            {clip && (loaded ? (
              <YouTubePlayer
                key={`${lang}:${showing.index}:${clipId(clip)}`}
                video={clip}
                clip={{ start: clip.start, end: clip.end }}
                onEnded={onClipEnded}
              />
            ) : (
              <YouTubePoster
                title={clip.label}
                channel={`Clip ${showing.index + 1} of ${clips.length} · ${clip.channel}`}
                meta={`${range(clip)} · ${formatDuration(clipLength(clip))}`}
                onLoad={load}
              />
            ))}
            {full && fullPlayer && (loaded ? (
              <YouTubePlayer
                key={`full:${full.youtubeId}`}
                ref={player}
                video={fullPlayer}
                startAt={showing.kind === "full" ? showing.startAt : 0}
                onTime={onFullTime}
                onDuration={onFullDuration}
              />
            ) : (
              <YouTubePoster
                title={full.title}
                channel={`Full video · ${full.channel}`}
                meta={[
                  showing.kind === "full" && showing.startAt > 0 ? `from ${formatDuration(showing.startAt)}` : null,
                  fullDuration ? formatDuration(fullDuration) : null,
                ].filter(Boolean).join(" · ") || undefined}
                onLoad={load}
              />
            ))}
            {video && (loaded ? (
              <YouTubePlayer key={`video:${video.youtubeId}`} video={video} startAt={video.start ?? 0} />
            ) : (
              <YouTubePoster title={video.title} channel={video.channel} meta={video.durationSec ? formatDuration(video.durationSec) : undefined} onLoad={load} />
            ))}
            {nextClip && countdown && (
              <div
                role="status"
                className="absolute right-3 bottom-16 z-10 flex max-w-[calc(100%-1.5rem)] items-center gap-3 rounded-[var(--radius-lg)] border border-white/15 bg-[#111113]/90 py-2.5 pr-2.5 pl-4 text-[#edeef0] shadow-lg backdrop-blur"
                data-testid="clip-countdown"
              >
                <span className="min-w-0">
                  <span className="block text-xs text-[#b0b4ba]">Next in <span className="font-mono tabular-nums">{countdown.left}</span>s</span>
                  <span className="block truncate font-medium">Next: {nextClip.label}</span>
                </span>
                <Button size="sm" variant="secondary" onClick={() => show({ kind: "clip", index: countdown.to })}>Play now</Button>
                <Button size="sm" variant="ghost" className="text-[#edeef0] hover:bg-white/10 hover:text-white" onClick={() => setCountdown(null)} data-testid="clip-countdown-cancel">Cancel</Button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
            <div className="min-w-0 space-y-0.5">
              {clip && (
                <>
                  <h2 className="text-lg leading-snug font-semibold" data-testid="youtube-title">
                    <span className="mr-2 font-mono text-sm font-normal text-muted-foreground tabular-nums">{showing.index + 1}/{clips.length}</span>
                    {clip.label}
                  </h2>
                  <p className="text-sm text-muted-foreground">From “{clip.title}” · {clip.channel} · <span className="font-mono text-xs tabular-nums">{range(clip)}</span></p>
                </>
              )}
              {full && (
                <>
                  <h2 className="text-lg leading-snug font-semibold" data-testid="youtube-title">{full.title}</h2>
                  <p className="text-sm text-muted-foreground">
                    Full video · {full.channel}
                    {fullDuration ? <> · <span className="font-mono text-xs tabular-nums">{formatDuration(fullDuration)}</span></> : null}
                    {" "}· {full.clips.length} {full.clips.length === 1 ? "clip" : "clips"} marked on the seek bar
                  </p>
                </>
              )}
              {video && (
                <>
                  <h2 className="text-lg leading-snug font-semibold" data-testid="youtube-title">{video.title}</h2>
                  <p className="text-sm text-muted-foreground">{video.channel} · Outside the watch path</p>
                </>
              )}
            </div>
            {(clip ?? full ?? video) && (
              <a
                href={
                  clip ? watchUrl(clip.youtubeId, clip.start)
                    : full ? watchUrl(full.youtubeId, showing.kind === "full" ? showing.startAt : 0)
                      : watchUrl(video!.youtubeId, video!.start ?? 0)
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
              >
                Open on YouTube<ExternalLink aria-hidden="true" className="size-3.5" />
              </a>
            )}
          </div>
          {finished && (
            <p className="text-sm font-medium" role="status" data-testid="path-finished">
              Path complete: you have watched every clip for this block. Next, the walkthrough.
            </p>
          )}
        </div>

        <nav aria-label="Watch path" className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <ToggleGroup
              type="single" variant="outline" size="sm" value={mode}
              onValueChange={chooseMode}
              aria-label="Watch clips or full videos" data-testid="watch-mode"
            >
              <ToggleGroupItem value="clips" className={MODE_ITEM}>Clips</ToggleGroupItem>
              <ToggleGroupItem value="full" className={MODE_ITEM}>Full videos</ToggleGroupItem>
            </ToggleGroup>
            {paths.length > 1 && (
              <ToggleGroup
                type="single" variant="outline" size="sm" value={lang}
                onValueChange={chooseLang}
                aria-label="Path language" data-testid="watch-lang"
              >
                {paths.map((p) => (
                  <ToggleGroupItem key={p.lang} value={p.lang} className={TOGGLE_ITEM} aria-label={LANG_NAME[p.lang]}>
                    {p.lang.toUpperCase()}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            )}
          </div>
          <header className="mb-2 min-w-0">
            <h2 className={LABEL} data-testid="path-header">
              {mode === "clips"
                ? <>Watch path · {clips.length} {clips.length === 1 ? "clip" : "clips"} · {minutesLabel(total)}</>
                : <>Watch path · {fullVideos.length} full {fullVideos.length === 1 ? "video" : "videos"}</>}
            </h2>
            <p className="text-xs text-muted-foreground tabular-nums">{watchedCount} of {clips.length} clips watched</p>
          </header>
          {mode === "clips" ? (
            <ol className="space-y-1.5" data-testid="path-clips">
              {clips.map((c, i) => {
                const current = showing.kind === "clip" && showing.index === i;
                const done = watched.has(clipId(c));
                return (
                  <li key={`${i}:${clipId(c)}`} className="relative">
                    <button
                      type="button"
                      onClick={() => show({ kind: "clip", index: i })}
                      aria-current={current ? "true" : undefined}
                      data-watched={done ? "true" : undefined}
                      className={cn(
                        "grid w-full grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 rounded-[var(--radius-md)] border px-3 py-2.5 text-left outline-none transition-colors duration-120 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                        current ? "border-ring bg-accent" : "border-border",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid size-7 place-items-center rounded-full border font-mono text-xs tabular-nums",
                          done ? "border-transparent bg-primary text-primary-foreground" : current ? "border-ring text-foreground" : "text-muted-foreground",
                        )}
                        aria-hidden="true"
                      >
                        {done ? <Check className="size-3.5" strokeWidth={3} /> : current && loaded ? <Play className="size-3 translate-x-px fill-current" /> : i + 1}
                      </span>
                      <span className="min-w-0 space-y-1">
                        <span className="block pr-20 text-[15px] leading-snug font-medium text-foreground">
                          {c.label}
                          {done && <span className="sr-only"> (watched)</span>}
                        </span>
                        <span className="flex items-baseline justify-between gap-3 text-sm text-muted-foreground">
                          <span className="min-w-0 truncate">{c.channel}</span>
                          <span className="shrink-0 font-mono text-xs tabular-nums">
                            {range(c)} · {formatDuration(clipLength(c))}
                          </span>
                        </span>
                        {c.covers.length > 0 && (
                          <span className="flex flex-wrap gap-1 pt-0.5">
                            {c.covers.map((item) => (
                              <span key={item} className="rounded-sm bg-muted px-1.5 py-0.5 text-xs leading-tight text-muted-foreground">{item}</span>
                            ))}
                          </span>
                        )}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fullFromClip(i)}
                      aria-label={`Full video: “${c.title}” from ${formatDuration(c.start)}`}
                      title="Watch the whole video from this clip's start"
                      className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-sm px-1.5 py-1 text-xs text-muted-foreground outline-none transition-colors duration-120 hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                      data-testid="clip-full-video"
                    >
                      <MonitorPlay aria-hidden="true" className="size-3.5" />
                      Full video
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <ol className="space-y-1.5" data-testid="path-videos">
              {fullVideos.map((v, vi) => {
                const current = showing.kind === "full" && showing.index === vi;
                const length = fullLength(v);
                return (
                  <li
                    key={v.youtubeId}
                    className={cn("rounded-[var(--radius-md)] border transition-colors duration-120", current ? "border-ring bg-accent" : "border-border")}
                  >
                    <button
                      type="button"
                      onClick={() => playFull(vi, 0)}
                      aria-current={current ? "true" : undefined}
                      className="block w-full space-y-1 rounded-[var(--radius-md)] px-3 pt-2.5 pb-1.5 text-left outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="block text-[15px] leading-snug font-medium text-foreground">{v.title}</span>
                      <span className="flex items-baseline justify-between gap-3 text-sm text-muted-foreground">
                        <span className="min-w-0 truncate">{v.channel}</span>
                        <span className="shrink-0 font-mono text-xs tabular-nums">{length ? formatDuration(length) : "–"}</span>
                      </span>
                    </button>
                    <div className="flex flex-wrap items-center gap-1 px-3 pb-2.5">
                      <span className="mr-0.5 text-xs text-muted-foreground">Clips from this video:</span>
                      {v.clips.map((c) => {
                        const done = watched.has(clipId({ youtubeId: v.youtubeId, start: c.start, end: c.end }));
                        const here = current && loaded && playingClip === c.index;
                        return (
                          <button
                            key={c.index}
                            type="button"
                            onClick={() => playFull(vi, c.start)}
                            title={`Clip ${c.index + 1}: ${c.label}`}
                            aria-label={`Play from ${formatDuration(c.start)}: clip ${c.index + 1}, ${c.label}${done ? " (watched)" : ""}`}
                            aria-current={here ? "true" : undefined}
                            data-watched={done ? "true" : undefined}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-xs leading-tight tabular-nums outline-none transition-colors duration-120 hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                              here ? "border-ring bg-background text-foreground" : "border-transparent bg-muted text-muted-foreground",
                            )}
                          >
                            {done && <Check aria-hidden="true" className="size-3" strokeWidth={3} />}
                            {range(c)}
                          </button>
                        );
                      })}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </nav>
      </div>

      {videos.length > 0 && (
        <Collapsible open={moreOpen} onOpenChange={setMoreOpen} className="rounded-[var(--radius-lg)] border" data-testid="more-videos">
          <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 rounded-[var(--radius-lg)] px-5 py-3.5 text-left outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
            <span className={LABEL}>More videos · {videos.length}</span>
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              Whole videos, outside the path
              <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform duration-150", moreOpen && "rotate-180")} />
            </span>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="grid gap-1.5 px-5 pb-5 sm:grid-cols-2 xl:grid-cols-3">
              {videos.map((v, i) => {
                const current = showing.kind === "video" && showing.index === i;
                return (
                  <li key={v.youtubeId}>
                    <button
                      type="button"
                      onClick={() => show({ kind: "video", index: i })}
                      aria-current={current ? "true" : undefined}
                      className={cn(
                        "h-full w-full space-y-1 rounded-[var(--radius-md)] border px-3 py-2.5 text-left outline-none transition-colors duration-120 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                        current ? "border-ring bg-accent" : "border-border",
                      )}
                    >
                      <span className="flex items-center gap-2"><LangBadge lang={v.lang} /></span>
                      <span className="block text-[15px] leading-snug font-medium text-foreground">{v.title}</span>
                      <span className="flex items-baseline justify-between gap-3 text-sm text-muted-foreground">
                        <span className="min-w-0 truncate">{v.channel}</span>
                        <span className="shrink-0 font-mono text-xs tabular-nums">{v.durationSec ? formatDuration(v.durationSec) : "–"}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      )}

      <GapsPanel gaps={gaps} base={base} retryQ={retryQ} navigate={navigate} />
    </div>
  );
}
