import { Check, ChevronRight, Clapperboard } from "lucide-react";
import Link from "next/link";

import { href } from "@/components/shell/routes";
import { hoursMinutes, isFullyCovered, subjectVideoSummary, type BlockVideoSummary, type PathSummary } from "@/lib/content/video-summary";
import { cn } from "@/lib/utils";

import type { VideosSubject } from "./data";

const HEAD = "text-[11px] font-semibold tracking-[.06em] text-muted-foreground uppercase";

function PathCell({ path, lang }: { path: PathSummary | null; lang: string }) {
  if (!path) return <span className="text-muted-foreground/70" aria-label={`No ${lang} path`}>–</span>;
  return (
    <span className="tabular-nums">
      <span className="font-medium text-foreground">{hoursMinutes(path.seconds)}</span>
      <span className="block text-xs text-muted-foreground">{path.clips} clip{path.clips === 1 ? "" : "s"}</span>
    </span>
  );
}

function TopicsCell({ b }: { b: BlockVideoSummary }) {
  const pct = b.total ? Math.round((100 * b.covered) / b.total) : 0;
  const full = isFullyCovered(b);
  return (
    <span className="block tabular-nums">
      <span className={cn("font-medium", full ? "text-reason" : "text-foreground")}>
        {full && <Check className="mr-1 inline size-3.5 -translate-y-px" aria-hidden />}
        {b.covered} of {b.total}
      </span>
      <span className="mt-1.5 block h-1 w-full overflow-hidden rounded-full bg-muted" aria-hidden>
        <span className={cn("block h-full rounded-full", full ? "bg-chart-1" : "bg-muted-foreground/50")} style={{ width: `${pct}%` }} />
      </span>
    </span>
  );
}

function Row({ subject, b, films }: { subject: string; b: BlockVideoSummary; films: boolean }) {
  const cells = (
    <>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{b.id}</span>
      <span className="min-w-0 truncate font-medium">{b.title}</span>
      {films && (
        <span className="text-muted-foreground">
          {b.film ? <span className="inline-flex items-center gap-1.5 text-foreground"><Clapperboard className="size-3.5 text-muted-foreground" aria-hidden />{b.film.chapters} ch.</span> : "–"}
        </span>
      )}
      <PathCell path={b.en} lang="English" />
      <PathCell path={b.hi} lang="Hindi" />
      <TopicsCell b={b} />
      <span className="tabular-nums text-muted-foreground">{b.gaps === 0 ? "None" : `${b.gaps} topic${b.gaps === 1 ? "" : "s"}`}</span>
      <ChevronRight className={cn("size-4 text-muted-foreground", !b.watchable && "invisible")} aria-hidden />
    </>
  );
  const grid = cn("grid items-center gap-x-5 px-5 py-3 text-sm", films ? GRID_FILM : GRID);
  return (
    <li data-testid="video-row" data-block={b.id} data-full={isFullyCovered(b) || undefined}>
      {b.watchable ? (
        <Link
          href={`${href.learn(subject, b.slug)}?stage=watch`}
          className={cn(grid, "transition-colors duration-100 hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-none")}
          aria-label={`Watch ${b.id} ${b.title}`}
        >
          {cells}
        </Link>
      ) : <div className={cn(grid, "opacity-60")}>{cells}</div>}
    </li>
  );
}

const GRID = "grid-cols-[2rem_minmax(0,1fr)_6.5rem_6.5rem_8.5rem_6.5rem_1rem]";
const GRID_FILM = "grid-cols-[2rem_minmax(0,1fr)_5rem_6.5rem_6.5rem_8.5rem_6.5rem_1rem]";

/** Every block's videos in one list: watch-path minutes per language, topics covered, gaps, and our film. */
export function VideosPage({ subject }: { subject: VideosSubject }) {
  const t = subjectVideoSummary(subject.blocks);
  const films = t.films > 0;
  return (
    <div className="mx-auto w-full max-w-[64rem] pb-24">
      <header className="mb-8">
        <p className="mb-2 text-xs font-semibold tracking-[.07em] text-muted-foreground uppercase">Learn</p>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.02em]">Videos</h1>
          <span className="text-sm text-muted-foreground tabular-nums" data-testid="videos-full">
            {t.fullyCovered} of {t.blocks} blocks fully covered
          </span>
        </div>
        <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-muted-foreground">
          Every block&rsquo;s videos, for when you want another explanation.
          Each watch path is a playlist of YouTube clips, cut so each topic is taught once, in English (EN) or Hindi (HI).
          {films && " Our film is the narrated lesson we made for each block."} The walkthrough still covers everything.
        </p>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm tabular-nums" data-testid="videos-summary">
          <span><span className="text-muted-foreground">EN path</span> <span className="font-medium">{hoursMinutes(t.enSeconds)}</span> <span className="text-muted-foreground">· {t.enClips} clips</span></span>
          <span><span className="text-muted-foreground">HI path</span> <span className="font-medium">{hoursMinutes(t.hiSeconds)}</span> <span className="text-muted-foreground">· {t.hiClips} clips</span></span>
          {films && <span><span className="text-muted-foreground">Our film</span> <span className="font-medium">{t.films} of {t.blocks} blocks</span></span>}
        </p>
      </header>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className={cn("grid items-end gap-x-5 border-b bg-muted/40 px-5 py-2.5", films ? GRID_FILM : GRID)} aria-hidden>
          <span className={HEAD}>#</span>
          <span className={HEAD}>Block</span>
          {films && <span className={HEAD}>Our film</span>}
          <span className={HEAD}>EN path</span>
          <span className={HEAD}>HI path</span>
          <span className={HEAD}>Topics covered</span>
          <span className={HEAD}>Not covered</span>
          <span />
        </div>
        <ul className="divide-y" data-testid="videos-list" aria-label="Blocks">
          {subject.blocks.map((b) => <Row key={b.id} subject={subject.id} b={b} films={films} />)}
        </ul>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        &ldquo;Not covered&rdquo; topics are not in these videos. The block&rsquo;s Watch page links each one to the walkthrough.
      </p>
    </div>
  );
}
