// Server-side data for /[subject]/videos: each block's watch-path summary and our film.
import "server-only";

import { getBlockLesson, getSubject, videosForBlock } from "@/lib/content";
import { blockVideoSummary, type BlockVideoSummary } from "@/lib/content/video-summary";

export interface VideosSubject {
  id: string;
  title: string;
  blocks: BlockVideoSummary[];
}

export function getVideosSubject(id: string): VideosSubject {
  const s = getSubject(id);
  const blocks = s.blocks.map((b) => {
    const lesson = getBlockLesson(id, b.slug);
    const film = lesson?.video ? { chapters: lesson.chapters.length } : null;
    return blockVideoSummary(b, videosForBlock(id, b.id), film);
  });
  return { id: s.id, title: s.title, blocks };
}
