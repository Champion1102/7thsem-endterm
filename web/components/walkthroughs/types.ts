import type { Priority } from "@/lib/content/types";

interface WalkTiming {
  /** Expected total, rounded to 5 minutes (lib/content/walk-time.ts). */
  minutes: number;
  /** Seconds per scene (flat order) or per classic step, for "time left". */
  parts: number[];
}

export type BlockWalk =
  | ({ kind: "new"; topic: string; concepts: { id: string; title: string; scenes: string[] }[] } & WalkTiming)
  | ({ kind: "classic"; topic: string; steps: number } & WalkTiming);

export interface WalkthroughBlock {
  id: string;
  slug: string;
  title: string;
  priority: Priority;
  walk: BlockWalk | null;
  /**
   * For a block without a walkthrough: "videos" when it has a YouTube Watch page or notes
   * ("Videos + notes"), else "soon" ("Coming soon"). Null when the block has a walkthrough.
   */
  without: { kind: "videos"; href: string } | { kind: "soon" } | null;
}

export interface WalkthroughSubject {
  id: string;
  title: string;
  blocks: WalkthroughBlock[];
  /** Block ids in Best order (recommendedOrder first, then the rest). */
  order: string[];
}
