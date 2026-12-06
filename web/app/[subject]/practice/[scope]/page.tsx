import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Placeholder } from "@/components/shell/placeholder";
import { getSubject, getSubjects, loadQuestions } from "@/lib/content";

// Scopes: mixed | weak | review | block-NN. Topic scopes (topic-NN-<slug>) are left to P3.
const FIXED = ["mixed", "weak", "review"];

export const dynamicParams = false;
export function generateStaticParams() {
  return getSubjects().flatMap((s) => [...FIXED, ...s.blocks.map((b) => `block-${b.id}`)].map((scope) => ({ subject: s.id, scope })));
}

export async function generateMetadata({ params }: PageProps<"/[subject]/practice/[scope]">): Promise<Metadata> {
  const { scope } = await params;
  return { title: `Practice · ${scope}` };
}

// Practice and quiz. Owner: P3. weak/review are computed client-side from progress.
export default async function PracticePage({ params }: PageProps<"/[subject]/practice/[scope]">) {
  const { subject: id, scope } = await params;
  const subject = getSubject(id);
  const all = loadQuestions(id);
  const blockId = /^block-(\d\d)$/.exec(scope)?.[1];
  const block = blockId ? subject.blocks.find((b) => b.id === blockId) : undefined;
  if (blockId && !block) notFound();
  const pool = block ? all.filter((q) => q.block === block.id) : all;
  const skills = (s: string) => pool.filter((q) => q.skill === s).length;
  return (
    <Placeholder
      eyebrow="Practice"
      title={block ? `Block ${block.id} · ${block.title}` : scope === "mixed" ? "Mixed practice" : scope === "weak" ? "Weak topics" : "Review"}
      owner="P3 progress and practice"
      facts={[
        ["Scope", scope],
        ["Questions in pool", pool.length],
        ["Recognize / produce / explain", `${skills("recognize")} / ${skills("produce")} / ${skills("explain")}`],
        ["MCQ / typed", `${pool.filter((q) => q.type === "mcq").length} / ${pool.filter((q) => q.type === "input").length}`],
      ]}
    />
  );
}
