// Server-only entry for pages and layouts. Loaders run during `next build`
// (Server Components) and their results are cached in module scope.
import "server-only";

export * from "./load.ts";
export type * from "./types.ts";

import { blockLesson, blockVideosOnly, loadSubject, loadSubjects } from "./load.ts";

export const getSubjects = loadSubjects;

/** Throws during the build for an unknown id; routes only receive ids from generateStaticParams. */
export function getSubject(id: string) {
  return loadSubject(id);
}

export function getBlock(subjectId: string, blockSlugOrId: string) {
  const subject = loadSubject(subjectId);
  return subject.blocks.find((b) => b.slug === blockSlugOrId || b.id === blockSlugOrId);
}

export function getBlockLesson(subjectId: string, blockSlugOrId: string) {
  const block = getBlock(subjectId, blockSlugOrId);
  return block ? blockLesson(subjectId, block) : undefined;
}

/** Curated videos for a block that has no lesson (YouTube-only Watch page), else undefined. */
export function getBlockVideosOnly(subjectId: string, blockSlugOrId: string) {
  const block = getBlock(subjectId, blockSlugOrId);
  return block ? blockVideosOnly(subjectId, block) : undefined;
}
