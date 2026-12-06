"use client";

import { ExternalLink, Footprints } from "lucide-react";
import { useCallback, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { RichText } from "@/components/walk/rich-text";
import type { LessonVideos, YouTubeVideo } from "@/lib/content/types";
import { formatDuration } from "@/lib/lesson/watch-source";
import { lessonHref, plainClick } from "@/lib/lesson/urls";
import { cn } from "@/lib/utils";

import { YouTubePlayer, YouTubePoster, type YouTubeHandle } from "./youtube-player";

const ROLE_LABEL: Record<YouTubeVideo["role"], string> = { primary: "Primary", alternative: "Alternative", deeper: "Go deeper" };
const LABEL = "text-xs font-semibold tracking-[.06em] text-muted-foreground uppercase";

function LangBadge({ lang }: { lang: YouTubeVideo["lang"] }) {
  return (
    <Badge variant="outline" className="h-5 px-1.5 font-mono text-[11px] tracking-[.04em]" title={lang === "hi" ? "Hindi" : "English"}>
      {lang.toUpperCase()}
    </Badge>
  );
}

const watchUrl = (v: YouTubeVideo, at: number) => `https://www.youtube.com/watch?v=${v.youtubeId}${at > 0 ? `&t=${at}s` : ""}`;

/**
 * The Watch stage's YouTube view: the selected video (click-to-load, then Vidstack),
 * its chapters, the block's list of picks (primary first) and the "Not covered in these
 * videos" panel, whose links open the walkthrough at a concept (?stage=walk&concept=id).
 */
export function YouTubeView({
  youtube, base, retryQ, navigate,
}: {
  youtube: LessonVideos;
  base: string;
  retryQ: number | null;
  navigate: (href: string) => void;
}) {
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
  const link = (href: string) => (event: React.MouseEvent) => { if (plainClick(event)) { event.preventDefault(); navigate(href); } };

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
              <YouTubePoster video={video} onLoad={() => setLoaded(true)} />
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
                href={watchUrl(video, startAt)}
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

      {gaps.length > 0 && (
        <section aria-labelledby="yt-gaps" className="rounded-[var(--radius-lg)] border bg-card p-5" data-testid="youtube-gaps">
          <h2 id="yt-gaps" className={cn(LABEL, "mb-3")}>Not covered in these videos</h2>
          <ul className="divide-y">
            {gaps.map((g) => {
              const walk = g.walkConcept ? lessonHref(base, { stage: "walk", q: retryQ, concept: g.walkConcept.id }) : null;
              return (
                <li key={g.item} className="grid gap-1 py-3 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-x-6">
                  <p className="font-semibold">
                    {g.item}
                    {g.uncertain && <span className="ml-2 align-middle text-xs font-normal text-muted-foreground" title="A video may touch on this; the curator could not confirm from its chapters.">may be partly covered</span>}
                  </p>
                  <div className="min-w-0 space-y-1.5">
                    <p className="max-w-[72ch] text-muted-foreground"><RichText text={g.note} /></p>
                    {walk && g.walkConcept && (
                      <a
                        href={walk}
                        onClick={link(walk)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-2 hover:underline"
                        data-testid="gap-walk-link"
                      >
                        <Footprints aria-hidden="true" className="size-3.5 text-muted-foreground" />
                        Covered in Walk through → {g.walkConcept.title}
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
