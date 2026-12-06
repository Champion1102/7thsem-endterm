"use client";

import { Check, ChevronDown, ExternalLink, Play } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { LessonVideos, WatchClip, WatchLang } from "@/lib/content/types";
import {
  addWatched, clipId, clipLength, clipsWatchedKey, firstUnwatched, formatDuration, minutesLabel, parseWatched,
  pathLength, resolveWatchLang, watchLangKey,
} from "@/lib/lesson/watch-source";
import { cn } from "@/lib/utils";

import { useStoredRaw } from "./use-stored-raw";
import { YouTubePlayer, YouTubePoster } from "./youtube-player";
import { GapsPanel, LABEL, LangBadge, watchUrl } from "./youtube-parts";

/** Seconds of "Next: <label>" before the next clip plays. */
const ADVANCE_SECONDS = 3;
const TOGGLE_ITEM = "px-3 font-mono text-xs text-muted-foreground data-[state=on]:border-ring data-[state=on]:bg-accent data-[state=on]:text-foreground";
const LANG_NAME: Record<WatchLang, string> = { en: "English", hi: "Hindi" };

const range = (c: WatchClip) => `${formatDuration(c.start)}–${formatDuration(c.end)}`;

type Showing = { kind: "clip"; index: number } | { kind: "video"; index: number };

/**
 * The Watch stage's watch path: an ordered playlist of clips (a video and a start–end range)
 * that covers the block once. Clips play through Vidstack with clipStartTime/clipEndTime, so
 * the seek bar shows only the clip; at a clip's end it is ticked (study:<subject>:clips-watched:<block>)
 * and, after a 3-second "Next" countdown the learner can cancel, the next clip plays. EN/HI paths
 * switch with a toggle (study:<subject>:watch-lang). Nothing loads from YouTube until the first
 * play. Below: "More videos" (whole videos, collapsed) and the gaps panel.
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

  /** The clip the learner picked; until then, the first unwatched one. */
  const [picked, setPicked] = useState<Showing | null>(null);
  const showing = useMemo<Showing>(() => picked ?? { kind: "clip", index: firstUnwatched(clips, watched) }, [picked, clips, watched]);
  /** The learner pressed play once; later clips load straight away (this visit only). */
  const [loaded, setLoaded] = useState(false);
  const [countdown, setCountdown] = useState<{ to: number; left: number } | null>(null);
  const [finished, setFinished] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const clip = showing.kind === "clip" ? clips[showing.index] : undefined;
  const video = showing.kind === "video" ? videos[showing.index] : undefined;
  const total = pathLength(path);
  const watchedCount = clips.filter((c) => watched.has(clipId(c))).length;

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
              {video && (
                <>
                  <h2 className="text-lg leading-snug font-semibold" data-testid="youtube-title">{video.title}</h2>
                  <p className="text-sm text-muted-foreground">{video.channel} · Outside the watch path</p>
                </>
              )}
            </div>
            {(clip ?? video) && (
              <a
                href={clip ? watchUrl(clip.youtubeId, clip.start) : watchUrl(video!.youtubeId, video!.start ?? 0)}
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
          <header className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <div className="min-w-0">
              <h2 className={LABEL} data-testid="path-header">
                Watch path · {clips.length} {clips.length === 1 ? "clip" : "clips"} · {minutesLabel(total)}
              </h2>
              <p className="text-xs text-muted-foreground tabular-nums">{watchedCount} of {clips.length} watched</p>
            </div>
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
          </header>
          <ol className="space-y-1.5" data-testid="path-clips">
            {clips.map((c, i) => {
              const current = showing.kind === "clip" && showing.index === i;
              const done = watched.has(clipId(c));
              return (
                <li key={`${i}:${clipId(c)}`}>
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
                      <span className="block text-[15px] leading-snug font-medium text-foreground">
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
                </li>
              );
            })}
          </ol>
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
