"use client";

import { ExternalLink } from "lucide-react";
import { useCallback, useRef, useState } from "react";

import type { LessonVideos, YouTubeVideo } from "@/lib/content/types";
import { formatDuration } from "@/lib/lesson/watch-source";
import { cn } from "@/lib/utils";

import { WatchPathView } from "./watch-path";
import { YouTubePlayer, YouTubePoster, type YouTubeHandle } from "./youtube-player";
import { GapsPanel, LABEL, LangBadge, watchUrl } from "./youtube-parts";

const ROLE_LABEL: Record<YouTubeVideo["role"], string> = { primary: "Primary", alternative: "Alternative", deeper: "Go deeper" };

interface ViewProps {
  youtube: LessonVideos;
  base: string;
  retryQ: number | null;
  navigate: (href: string) => void;
}

/**
 * The Watch stage's YouTube view. A block with a watch path shows the path (watch-path.tsx);
 * otherwise the selected video (click-to-load, then Vidstack), its chapters, the block's
 * list of picks (primary first) and the "Not covered in these videos" panel, whose links
 * open the walkthrough at a concept (?stage=walk&concept=id).
 */
export function YouTubeView(props: ViewProps) {
  return props.youtube.paths.length > 0 ? <WatchPathView {...props} /> : <VideoListView {...props} />;
}

function VideoListView({ youtube, base, retryQ, navigate }: ViewProps) {
  const { videos, gaps } = youtube;
  const [index, setIndex] = useState(0);
  /** The learner pressed play once; later picks load straight away (this visit only). */
  const [loaded, setLoaded] = useState(false);
  const [startAt, setStartAt] = useState(videos[0]?.start ?? 0);
  const [playing, setPlaying] = useState(-1);
  const player = useRef<YouTubeHandle>(null);
  const video = videos[index];
  const chapters = video?.chapters ?? [];
  const onChapterChange = useCallback((i: number) => setPlaying(i), []);

  function pick(i: number) {
    if (i === index) return;
    setIndex(i);
    setStartAt(videos[i]?.start ?? 0);
    setPlaying(-1);
  }

  function seek(t: number) {
    if (loaded && player.current) player.current.seek(t);
    else { setStartAt(t); setLoaded(true); }
  }

  return (
    <div className="space-y-6" data-testid="youtube-view">
      {video && (
        <div className="grid gap-x-6 gap-y-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="min-w-0 space-y-3">
            {loaded ? (
              <YouTubePlayer key={video.youtubeId} ref={player} video={video} startAt={startAt} onChapterChange={onChapterChange} />
            ) : (
              <YouTubePoster title={video.title} channel={video.channel} meta={video.durationSec ? formatDuration(video.durationSec) : undefined} onLoad={() => setLoaded(true)} />
            )}
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
              <div className="min-w-0 space-y-0.5">
                <h2 className="text-lg leading-snug font-semibold" data-testid="youtube-title">{video.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {video.channel}
                  {video.covers.length > 0 && <> · Covers {video.covers.join(", ")}</>}
                </p>
              </div>
              <a
                href={watchUrl(video.youtubeId, startAt)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
              >
                Open on YouTube<ExternalLink aria-hidden="true" className="size-3.5" />
              </a>
            </div>
            {chapters.length > 0 && (
              <nav aria-label="Video chapters">
                <h3 className={cn(LABEL, "mb-1.5")}>Chapters</h3>
                <ol className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-x-3 gap-y-0.5" data-testid="youtube-chapters">
                  {chapters.map((c, i) => (
                    <li key={c.t}>
                      <button
                        type="button"
                        onClick={() => seek(c.t)}
                        aria-current={i === playing ? "true" : undefined}
                        className="flex min-h-9 w-full items-baseline gap-3 rounded-md px-2 py-1 text-left text-sm outline-none transition-colors duration-120 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-[current]:bg-muted aria-[current]:font-semibold"
                      >
                        <span className="w-12 shrink-0 font-mono text-xs text-muted-foreground tabular-nums">{formatDuration(c.t)}</span>
                        <span className="min-w-0">{c.label}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>

          <nav aria-label="Videos for this block" className="min-w-0">
            <h2 className={cn(LABEL, "mb-2")}>Videos for this block · {videos.length}</h2>
            <ul className="space-y-1.5" data-testid="youtube-list">
              {videos.map((v, i) => {
                const current = i === index;
                return (
                  <li key={v.youtubeId}>
                    <button
                      type="button"
                      onClick={() => pick(i)}
                      aria-current={current ? "true" : undefined}
                      data-role={v.role}
                      className={cn(
                        "w-full space-y-1 rounded-[var(--radius-md)] border px-3 py-2.5 text-left outline-none transition-colors duration-120 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                        current ? "border-ring bg-accent" : "border-border",
                      )}
                    >
                      <span className="flex items-center gap-2 text-[11px] font-semibold tracking-[.06em] text-muted-foreground uppercase">
                        {ROLE_LABEL[v.role]}
                        <LangBadge lang={v.lang} />
                      </span>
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
          </nav>
        </div>
      )}

      <GapsPanel gaps={gaps} base={base} retryQ={retryQ} navigate={navigate} />
    </div>
  );
}
