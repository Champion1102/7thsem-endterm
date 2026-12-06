// Server-side data for /[subject]/walkthroughs: every block in syllabus order with the
// shape of its walkthrough (v2 concepts and scene ids, or the classic step count).
import "server-only";

import { href } from "@/components/shell/routes";
import { getBlockLesson, getBlockVideosOnly, getSubject, loadNote } from "@/lib/content";

import type { WalkthroughBlock, WalkthroughSubject } from "./types";

export function getWalkthroughSubject(id: string): WalkthroughSubject {
  const s = getSubject(id);
  const blocks: WalkthroughBlock[] = s.blocks.map((b) => {
    const lesson = getBlockLesson(id, b.slug);
    const base = { id: b.id, slug: b.slug, title: b.title, priority: b.priority, without: null };
    if (!lesson) {
      const videos = getBlockVideosOnly(id, b.slug);
      const without: WalkthroughBlock["without"] = videos
        ? { kind: "videos", href: href.learn(id, b.slug) }
        : loadNote(id, b.slug) ? { kind: "videos", href: href.notes(id, b.slug) } : { kind: "soon" };
      return { ...base, walk: null, without };
    }
    if (lesson.walk) {
      return {
        ...base,
        walk: {
          kind: "new",
          topic: lesson.topic,
          ...lesson.walkTime,
          concepts: lesson.walk.concepts.map((c) => ({ id: c.id, title: c.title, scenes: c.scenes.map((sc) => sc.id) })),
        },
      };
    }
    return { ...base, walk: { kind: "classic", topic: lesson.topic, steps: lesson.steps.length, ...lesson.walkTime } };
  });
  const known = new Set(blocks.map((b) => b.id));
  return {
    id: s.id,
    title: s.title,
    blocks,
    order: [...new Set([...s.recommendedOrder.map((r) => r.block), ...blocks.map((b) => b.id)])].filter((b) => known.has(b)),
  };
}
