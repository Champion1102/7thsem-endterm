"use client";

import "@/styles/board.css";

import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { LessonVideos } from "@/lib/content/types";
import { youtubeSummary } from "@/lib/lesson/watch-source";

import { WatchIntro } from "./watch-intro";
import { YouTubeView } from "./youtube-view";

/**
 * Watch page for a block that has curated YouTube videos but no lesson of ours (a new
 * subject): the YouTube view directly, then links to the block's notes and practice.
 */
export function VideoOnlyStage({
  title, youtube, base, links,
}: {
  title: string;
  youtube: LessonVideos;
  base: string;
  links: { notes: string; practice: string };
}) {
  return (
    <section aria-labelledby="watch-title" className="mx-auto w-full max-w-[72rem] space-y-3 py-2" data-testid="video-only-stage" data-source="youtube">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 id="watch-title" className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{youtubeSummary(youtube)}</p>
      </header>
      <WatchIntro source="youtube" hasPath={youtube.paths.length > 0} switchable={false} />
      <YouTubeView youtube={youtube} base={base} retryQ={null} navigate={(to) => { window.location.assign(to); }} />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button asChild variant="outline" className="h-11 px-4"><a href={links.practice}>Practice this block</a></Button>
        <Button asChild className="h-11 px-4"><a href={links.notes}>Read the notes<ArrowRight aria-hidden="true" /></a></Button>
      </div>
    </section>
  );
}
