import type { Metadata } from "next";

import { Placeholder } from "@/components/shell/placeholder";
import { getSubject, getSubjects } from "@/lib/content";

// Only subjects whose blocks link to the grammar lab get a /lab page.
export const dynamicParams = false;
export function generateStaticParams() {
  return getSubjects()
    .filter((s) => s.blocks.some((b) => b.lessons.some((l) => l.href.startsWith("grammar-lab.html"))))
    .map((s) => ({ subject: s.id }));
}

export const metadata: Metadata = { title: "Grammar lab" };

// Grammar lab (assets/grammar-engine.js, ?tab=ll1|lr0|...). Owner: P5.
export default async function LabPage({ params }: PageProps<"/[subject]/lab">) {
  const { subject: id } = await params;
  const subject = getSubject(id);
  const tabs = subject.blocks.flatMap((b) => b.lessons.filter((l) => l.href.startsWith("grammar-lab.html")).map((l) => new URLSearchParams(l.href.split("?")[1]).get("tab")));
  return (
    <Placeholder
      eyebrow="Lab"
      title="Grammar lab"
      owner="P5 shell, search and lab"
      facts={[["Linked tabs", tabs.join(", ")]]}
    />
  );
}
