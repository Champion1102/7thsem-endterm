"use client";

// A one-time line on Today pointing at Walkthroughs, for anyone who has not dismissed it
// (new learners, and learners from before the tour existed). Stored as `hint` in study:guide:v1.

import { Compass, X } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { GUIDE_KEY } from "@/lib/progress/keys";
import { useHydrated } from "@/lib/progress/store";

import { href } from "./routes";
import { markGuide, openGuide, parseGuide, useStoredValue } from "./shell-store";

export function GuideHint({ subject }: { subject: string }) {
  const hydrated = useHydrated();
  const guide = parseGuide(useStoredValue(GUIDE_KEY));
  if (!hydrated || guide.hint) return null;
  return (
    <aside
      className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-l-[3px] border-l-focus-border bg-focus-bg px-5 py-3"
      aria-label="How to study here" data-testid="guide-hint"
    >
      <Compass className="size-4 shrink-0 text-focus" aria-hidden />
      <p className="min-w-0 flex-1 text-sm leading-relaxed">
        <span className="font-medium">New here? Do the Walkthroughs first.</span>{" "}
        <span className="text-muted-foreground">They explain every block step by step. Videos are extra help.</span>
      </p>
      <div className="flex items-center gap-1">
        {!guide.seen && (
          <Button variant="ghost" size="sm" onClick={() => { markGuide("hint"); openGuide(); }} data-testid="guide-hint-tour">Take the tour</Button>
        )}
        <Button asChild variant="outline" size="sm" className="bg-background">
          <Link href={href.walkthroughs(subject)} onClick={() => markGuide("hint")}>Open Walkthroughs</Link>
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={() => markGuide("hint")} aria-label="Dismiss" className="text-muted-foreground">
          <X aria-hidden />
        </Button>
      </div>
    </aside>
  );
}
