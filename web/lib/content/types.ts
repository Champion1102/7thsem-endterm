// Typed models for the study content. The shapes follow research/ux-v2/architecture.md §2
// and the files they are evaluated from (subjects/**, lessons/*/lesson.js).
// Owned by P1. Later packages import these; extend rather than rename.

import type { Walk } from "../walk/types.ts";
import type { LessonVideos } from "./videos.ts";
import type { WalkTime } from "./walk-time.ts";

export type Priority = "top" | "high" | "core";

export interface LessonLink {
  title: string;
  label: string;
  href: string;
  /** Topic id for the old lesson player / legacy progress (`b01`, `regex`, `automata`, ...). */
  legacy?: string;
  /** Set when `href` is a `course-topic.html?topic=X` link: X. */
  topic?: string;
}

export interface Block {
  id: string; // "01".."10"
  slug: string; // "01-foundations"
  title: string;
  priority: Priority;
  evidence: string;
  lessons: LessonLink[];
  topics: string[];
}

export interface RecommendedStep {
  block: string;
  film: string;
  why: string;
  needs: string[];
}

export interface Subject {
  id: string;
  title: string;
  long: string;
  mark: string;
  goal: string;
  motto: string;
  quizPrefix: string;
  pastPapers?: string;
  /** ISO date of the end-semester exam; the default until the learner sets their own. */
  examDate?: string;
  legacyProgressKey?: string;
  /**
   * Block ids whose lessons/<subject>-<NN>-<slug>/walk.json is finished: an invalid one fails
   * the build. Any other block's invalid walk.json is skipped with a check warning.
   */
  finalWalks?: string[];
  recommendedOrder: RecommendedStep[];
  blocks: Block[];
}

export interface TocEntry {
  id: string;
  title: string;
  children: { id: string; title: string }[];
}

export type RevisionTier = "day" | "hours" | "minutes";

export interface Note {
  subject: string;
  slug: string;
  title: string;
  /** Generated HTML from tools/build_notes.py (committed notes/*.js), links not yet rewritten. */
  html: string;
  sections: TocEntry[];
  revision: Partial<Record<RevisionTier, string>>;
}

export type Skill = "recognize" | "produce" | "explain";

export interface QuestionBase {
  id: string;
  block: string;
  topic: string;
  skill: Skill;
  prompt: string;
  why: string;
  source: string;
}

export type Question = QuestionBase &
  (
    | { type: "mcq"; options: string[]; answer: number; wrong?: Record<number, string> }
    | { type: "input"; accept: string[]; set?: boolean }
  );

export type Whitespace = "tokens" | "exact";

export interface Predict {
  prompt: string;
  explain: string;
  wrong?: Record<string, string>;
  hint?: string;
  /** Option predicts. */
  options?: string[];
  correct?: number;
  /** Typed predicts. */
  answer?: string | string[];
  ignoreCase?: boolean;
  whitespace?: Whitespace;
}

export interface Step {
  title: string;
  board: string;
  caption: string;
  predict?: Predict;
  more?: string;
  keep?: string;
}

export interface Check {
  skill: string;
  /** 1-based walkthrough step to review. */
  step: number;
  prompt: string;
  feedback: string;
  options?: string[];
  correct: number | number[] | string | string[];
  ignoreCase?: boolean;
  whitespace?: Whitespace;
  hint?: string;
  help?: string;
}

export interface Chapter {
  title: string;
  time: number;
  step: number;
}

export interface Lesson {
  /**
   * Legacy topic id (`b01`, `bottomup`, ...), the key of LEGACY_TOPICS, or `<subject>-<NN>`
   * (`nlp-04`) for a walkthrough-only lesson (lib/content/subject-walks.ts).
   */
  topic: string;
  /** Folder under lessons/. */
  folder: string;
  title: string;
  intro: string;
  sources: { name: string; detail: string }[];
  chapters: Chapter[];
  steps: Step[];
  checks: Check[];
  paper?: { prompt: string; solution: string };
  /** Present only when lessons/<folder>/video/lesson.mp4 exists. URLs go through mediaUrl(). */
  video?: { src: string; poster: string };
  /** Walkthrough v2 (lessons/<folder>/walk.json), validated at build time. The walkthrough uses it when present. */
  walk?: Walk;
  /** Expected walkthrough time (lib/content/walk-time.ts): of `walk` when present, else of the classic steps. */
  walkTime: WalkTime;
  /** Curated YouTube picks and gaps for the lesson's block (subjects/<subject>/videos.json). */
  youtube?: LessonVideos;
  /** "bank": Practice runs the block's quiz bank (walkthrough-only lessons have no checks). */
  practice?: "bank";
}

export interface PaperQuestion {
  /** Heading id inside the past-papers note (use as #fragment). */
  id: string;
  title: string;
  marks: number | null;
  /** Block ids this question draws on, e.g. ["03", "06"]. */
  blocks: string[];
}

export interface Paper {
  /** Heading id of the assessment in the past-papers note. */
  id: string;
  title: string;
  marks: number | null;
  minutes: number | null;
  questions: PaperQuestion[];
}

export type { LessonGap, LessonVideos, VideoChapter, WatchClip, WatchLang, WatchPath, YouTubeVideo } from "./videos.ts";
