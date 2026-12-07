// The sidebar's sections: label, icon and the one line the "How to use this" guide shows.
// The sidebar and the guide both read this, so the map always matches the sidebar.

import {
  BookOpen, FileText, FlaskConical, Footprints, GraduationCap, House, ListChecks, ListOrdered, MonitorPlay, NotebookText,
  type LucideIcon,
} from "lucide-react";

export type NavId = "today" | "learn" | "walkthroughs" | "videos" | "notes" | "practice" | "revise" | "papers" | "order" | "lab";

export interface NavMeta {
  label: string;
  icon: LucideIcon;
  /** One plain line for the guide's map. */
  line: string;
}

export const NAV_META: Record<NavId, NavMeta> = {
  today: { label: "Today", icon: House, line: "What to do next, your weak topics and the exam countdown." },
  learn: { label: "Learn", icon: GraduationCap, line: "Your current block, in three stages: Watch, Walk through, Practice." },
  walkthroughs: { label: "Walkthroughs", icon: Footprints, line: "Every block explained step by step. Start here." },
  videos: { label: "Videos", icon: MonitorPlay, line: "Every block's videos, in English and Hindi, and what they cover." },
  notes: { label: "Notes", icon: NotebookText, line: "The full written notes for each block." },
  practice: { label: "Practice", icon: ListChecks, line: "Exam-style questions, your weak topics and review." },
  revise: { label: "Revise", icon: BookOpen, line: "Short revision sheets: 1 day, 2 hours or 30 minutes." },
  papers: { label: "Papers", icon: FileText, line: "Past exam papers, every question solved." },
  order: { label: "Best order", icon: ListOrdered, line: "The order of blocks that gets you marks fastest." },
  lab: { label: "Lab", icon: FlaskConical, line: "Type a grammar and see its sets, tables and parse steps." },
};

/** Sidebar order. Lab only for a subject that has it. */
export function navOrder(hasLab: boolean): NavId[] {
  return ["today", "learn", "walkthroughs", "videos", "notes", "practice", "revise", "papers", "order", ...(hasLab ? ["lab" as const] : [])];
}
