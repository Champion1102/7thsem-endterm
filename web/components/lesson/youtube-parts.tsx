"use client";

import { Footprints } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { RichText } from "@/components/walk/rich-text";
import type { LessonGap, WatchLang } from "@/lib/content/types";
import { lessonHref, plainClick } from "@/lib/lesson/urls";
import { cn } from "@/lib/utils";

// Pieces shared by the video list (youtube-view.tsx) and the watch path (watch-path.tsx).

export const LABEL = "text-xs font-semibold tracking-[.06em] text-muted-foreground uppercase";

export function LangBadge({ lang }: { lang: WatchLang }) {
  return (
    <Badge variant="outline" className="h-5 px-1.5 font-mono text-[11px] tracking-[.04em]" title={lang === "hi" ? "Hindi" : "English"}>
      {lang.toUpperCase()}
    </Badge>
  );
}

export const watchUrl = (youtubeId: string, at: number) => `https://www.youtube.com/watch?v=${youtubeId}${at > 0 ? `&t=${at}s` : ""}`;

/** "Not covered in these videos": each gap, linked to its walkthrough concept when it has one. */
export function GapsPanel({
  gaps, base, retryQ, navigate,
}: {
  gaps: readonly LessonGap[];
  base: string;
  retryQ: number | null;
  navigate: (href: string) => void;
}) {
  const link = (href: string) => (event: React.MouseEvent) => { if (plainClick(event)) { event.preventDefault(); navigate(href); } };
  return (
    <>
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
    </>
  );
}
