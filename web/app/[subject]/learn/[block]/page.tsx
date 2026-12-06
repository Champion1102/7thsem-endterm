import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Placeholder } from "@/components/shell/placeholder";
import { getBlock, getBlockLesson, getSubjects } from "@/lib/content";

export const dynamicParams = false;
export function generateStaticParams() {
  return getSubjects().flatMap((s) => s.blocks.map((b) => ({ subject: s.id, block: b.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[subject]/learn/[block]">): Promise<Metadata> {
  const { subject, block } = await params;
  return { title: getBlockLesson(subject, block)?.title ?? block };
}

// Lesson player (?stage=watch|walk|practice&step=N&q=N, read client-side in Suspense). Owner: P4.
export default async function LearnPage({ params }: PageProps<"/[subject]/learn/[block]">) {
  const { subject, block: slug } = await params;
  const block = getBlock(subject, slug);
  const lesson = getBlockLesson(subject, slug);
  if (!block || !lesson) notFound();
  return (
    <Placeholder
      eyebrow={`Learn · Block ${block.id}`}
      title={lesson.title}
      owner="P4 lesson player"
      facts={[
        ["Legacy topic", `${lesson.topic} (lessons/${lesson.folder})`],
        ["Steps", lesson.steps.length],
        ["Predicts", lesson.steps.filter((s) => s.predict).length],
        ["Checks", lesson.checks.length],
        ["Chapters", lesson.chapters.length],
        ["Video", lesson.video?.src ?? "none"],
      ]}
    />
  );
}
