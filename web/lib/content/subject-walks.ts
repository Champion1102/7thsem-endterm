// Walkthrough-only lessons for subjects without lesson.js files (NLP and later subjects).
// A block gets a full lesson (Watch / Walk through / Practice) as soon as a folder
// lessons/<subject>-<NN>-<slug>/walk.json exists: no subject.js or code change. Its topic
// id is `<subject>-<NN>` (e.g. `nlp-04`), which also names its progress keys
// (`nlp:nlp-04:walk2`, see lib/progress/keys.ts). An optional gap-map.json in the same
// folder, `{ "<videos.json gap item>": "<concept id>" }`, sets those gaps' walkConcept
// when videos.json is loaded, so subjects/<subject>/videos.json is never hand-edited.
//
// Pure functions only (the file system is read in load.ts), so they are unit-tested.

import type { BlockVideos } from "./videos.ts";

/** Topic id of a subject's walkthrough-only lesson for one block: `nlp-04`. */
export const subjectLessonTopic = (subjectId: string, blockId: string) => `${subjectId}-${blockId}`;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export interface WalkFolders {
  /** Block id -> folder name under lessons/. */
  folders: Map<string, string>;
  /** Folders ignored because an earlier one (alphabetical) already claimed the block. */
  duplicates: { block: string; folder: string; kept: string }[];
}

/**
 * Pick the walkthrough folder for each block from the names of folders under lessons/
 * that contain a walk.json. A folder matches `<subject>-<NN>-<slug>` with a two-digit
 * block id and a lower-case slug; the first match in alphabetical order wins.
 */
export function findWalkFolders(subjectId: string, folderNames: readonly string[], blockIds: readonly string[]): WalkFolders {
  const pattern = new RegExp(`^${escape(subjectId)}-(\\d\\d)-[a-z0-9][a-z0-9-]*$`);
  const folders = new Map<string, string>();
  const duplicates: WalkFolders["duplicates"] = [];
  for (const name of [...folderNames].sort()) {
    const block = pattern.exec(name)?.[1];
    if (!block || !blockIds.includes(block)) continue;
    const kept = folders.get(block);
    if (kept) duplicates.push({ block, folder: name, kept });
    else folders.set(block, name);
  }
  return { folders, duplicates };
}

export class GapMapError extends Error {}

/** Validate a parsed gap-map.json: an object whose values are concept ids. */
export function parseGapMap(raw: unknown, where: string): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new GapMapError(`${where}: must be an object { "<gap item>": "<concept id>" }`);
  const bad = Object.entries(raw).filter(([item, id]) => !item || typeof id !== "string" || !id);
  if (bad.length) throw new GapMapError(`${where}: every value must be a concept id string (${bad.map(([k]) => JSON.stringify(k)).join(", ")})`);
  return raw as Record<string, string>;
}

/**
 * Set each gap's walkConcept from the block's gap map. The map wins over a walkConcept
 * already in videos.json (the walkthrough author owns the concept ids). Returns the new
 * entry and the map's items that name no gap of the block (reported as warnings).
 */
export function mergeGapMap(entry: BlockVideos, map: Readonly<Record<string, string>>): { entry: BlockVideos; unknownItems: string[] } {
  const items = new Set(entry.gaps.map((g) => g.item));
  const unknownItems = Object.keys(map).filter((item) => !items.has(item));
  if (Object.keys(map).length === unknownItems.length) return { entry, unknownItems };
  const gaps = entry.gaps.map((g) => (Object.hasOwn(map, g.item) ? { ...g, walkConcept: map[g.item]! } : g));
  return { entry: { ...entry, gaps }, unknownItems };
}
