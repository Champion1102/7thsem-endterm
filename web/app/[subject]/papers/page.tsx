import type { Metadata } from "next";

import { Placeholder } from "@/components/shell/placeholder";
import { getSubjects, loadPapers } from "@/lib/content";

export const dynamicParams = false;
export function generateStaticParams() {
  return getSubjects().map((s) => ({ subject: s.id }));
}

export const metadata: Metadata = { title: "Past papers" };

// Solved past papers. Owner: P2.
export default async function PapersPage({ params }: PageProps<"/[subject]/papers">) {
  const { subject } = await params;
  const papers = loadPapers(subject);
  return (
    <Placeholder
      eyebrow="Papers"
      title="Past papers, solved"
      owner="P2 hub pages"
      facts={[
        ["Assessments", papers.length],
        ["Questions", papers.reduce((n, p) => n + p.questions.length, 0)],
      ]}
    >
      <ul className="space-y-1 text-sm">
        {papers.map((p) => (
          <li key={p.id}>{p.title}: {p.questions.length} questions</li>
        ))}
      </ul>
    </Placeholder>
  );
}
