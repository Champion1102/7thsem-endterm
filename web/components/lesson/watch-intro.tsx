import { Info } from "lucide-react";

import type { WatchSource } from "@/lib/lesson/watch-source";

/**
 * One quiet line under the Watch header saying what this page is: our narrated film, or the
 * YouTube watch path (clips cut so each topic comes once; Clips / Full videos; EN / HI; More
 * videos; "Not covered" points to the walkthrough), or a plain list of YouTube picks.
 */
export function WatchIntro({ source, hasPath, switchable }: { source: WatchSource; hasPath: boolean; switchable: boolean }) {
  const text = source === "film"
    ? `Our film is the narrated lesson for this block. Jump to any chapter, or open that part in the walkthrough.${switchable ? " Switch to YouTube for short clips in English or Hindi." : ""}`
    : hasPath
      ? "The watch path is a playlist of YouTube clips, cut so each topic is taught once. Pick Clips or Full videos, and EN (English) or HI (Hindi). More videos has extra picks, and Not covered links each missing topic to the walkthrough."
      : "Hand-picked YouTube videos for this block, best first. Not covered links each missing topic to the walkthrough.";
  return (
    <p className="flex max-w-[90ch] items-start gap-2 text-sm leading-relaxed text-muted-foreground" data-testid="watch-intro">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{text}</span>
    </p>
  );
}
