import type { Metadata } from "next";

import { chapterOptions, papersReaderDoc } from "@/components/hub/data";
import { NotesReader } from "@/components/hub/notes-reader";
import { getSubject, getSubjects, loadNote, loadPapers } from "@/lib/content";
import { joinList, paperKinds } from "@/lib/content/paper-summary";

export const dynamicParams = false;
export function generateStaticParams() {
  return getSubjects().map((s) => ({ subject: s.id }));
}

export const metadata: Metadata = { title: "Past papers" };

// Solved past papers: the past-papers note in the reader (hub.js renders it with renderNotes).
// Each question links the notes of the blocks it draws on.
export default async function PapersPage({ params }: PageProps<"/[subject]/papers">) {
  const { subject: id } = await params;
  const subject = getSubject(id);
  const doc = papersReaderDoc(id);
  if (!doc || !subject.pastPapers) {
    return (
      <div className="mx-auto max-w-[44rem] py-16">
        <h1 className="text-2xl font-semibold tracking-tight">No past papers yet</h1>
        <p className="mt-2 text-muted-foreground">Add a past-papers note for {subject.title} and set <code className="font-mono text-sm">pastPapers</code> in its subject.js.</p>
      </div>
    );
  }
  const papers = loadPapers(id);
  const questions = papers.reduce((n, p) => n + p.questions.length, 0);
  // Every answer sits in a "Model answer" fold; say "every" only when the counts agree.
  const solved = (loadNote(id, subject.pastPapers)?.html.match(/<summary>Model answer/g) ?? []).length;
  const intro = (
    <>
    <p className="-mt-6 mb-6 max-w-[60ch] text-[15px] leading-relaxed text-muted-foreground" data-testid="papers-lead">
      Inside: {joinList(paperKinds(papers.map((p) => p.title)))}, {questions} questions in all.{" "}
      {solved >= questions ? "Every question is solved with full working." : `${solved} of them have a full solution.`}{" "}
      Try each one on paper first, then open the model answer to check. Use this as your final check after the walkthroughs.
    </p>
    <ul className="mb-12 divide-y rounded-lg border bg-card" aria-label="Assessments" data-tour="papers-list">
      {papers.map((p) => (
        <li key={p.id}>
          <a href={`#${p.id}`} className="flex items-baseline gap-4 px-4 py-3 text-sm transition-colors duration-100 hover:bg-accent/50">
            <span className="min-w-0 flex-1 truncate font-medium">{p.title.replace(/\s*\(.*\)\s*$/, "")}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {p.questions.length} question{p.questions.length === 1 ? "" : "s"}
              {p.marks !== null && ` · ${p.marks} marks`}
              {p.minutes !== null && ` · ${p.minutes} min`}
            </span>
          </a>
        </li>
      ))}
    </ul>
    </>
  );
  return <NotesReader subject={id} doc={doc} block={null} chapters={chapterOptions(id)} current={subject.pastPapers} intro={intro} />;
}
