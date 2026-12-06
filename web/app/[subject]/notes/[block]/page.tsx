import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Placeholder } from "@/components/shell/placeholder";
import { getBlock, getSubjects, loadNote } from "@/lib/content";

export const dynamicParams = false;
export function generateStaticParams() {
  return getSubjects().flatMap((s) => s.blocks.map((b) => ({ subject: s.id, block: b.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[subject]/notes/[block]">): Promise<Metadata> {
  const { subject, block } = await params;
  return { title: loadNote(subject, block)?.title ?? block };
}

// Notes reader. Owner: P2.
export default async function NotesPage({ params }: PageProps<"/[subject]/notes/[block]">) {
  const { subject, block: slug } = await params;
  const block = getBlock(subject, slug);
  const note = loadNote(subject, slug);
  if (!block || !note) notFound();
  const subsections = note.sections.reduce((n, s) => n + s.children.length, 0);
  return (
    <Placeholder
      eyebrow={`Notes · Block ${block.id}`}
      title={note.title}
      owner="P2 hub pages"
      facts={[
        ["Sections", note.sections.length],
        ["Subsections", subsections],
        ["Syllabus topics", block.topics.length],
        ["HTML size", `${Math.round(note.html.length / 1024)} KB`],
        ["Revision tiers", Object.keys(note.revision).join(", ") || "none"],
      ]}
    >
      <ol className="list-decimal space-y-1 pl-5 text-sm">
        {note.sections.map((s) => <li key={s.id} id={`toc-${s.id}`}>{s.title}</li>)}
      </ol>
    </Placeholder>
  );
}
