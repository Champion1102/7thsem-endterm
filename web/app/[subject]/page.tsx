import type { Metadata } from "next";

import { Placeholder } from "@/components/shell/placeholder";
import { getSubject, getSubjects, loadNotes, loadQuestions } from "@/lib/content";

export const dynamicParams = false;
export function generateStaticParams() {
  return getSubjects().map((s) => ({ subject: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/[subject]">): Promise<Metadata> {
  const { subject } = await params;
  return { title: getSubject(subject).title };
}

// Dashboard (Today). Owner: P2 (with P3's analytics).
export default async function Dashboard({ params }: PageProps<"/[subject]">) {
  const { subject: id } = await params;
  const subject = getSubject(id);
  return (
    <Placeholder
      eyebrow="Today"
      title={subject.title}
      owner="P2 hub pages"
      facts={[
        ["Goal", subject.goal],
        ["Blocks", subject.blocks.length],
        ["Syllabus topics", subject.blocks.reduce((n, b) => n + b.topics.length, 0)],
        ["Questions", loadQuestions(id).length],
        ["Note chapters", loadNotes(id).filter((n) => n.slug !== subject.pastPapers).length],
      ]}
    />
  );
}
