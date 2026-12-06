import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LessonPlayer, LessonPlayerFallback } from "@/components/lesson/lesson-player";
import { VideoOnlyStage } from "@/components/lesson/video-only-stage";
import { href } from "@/components/shell/routes";
import { subjectQuestions } from "@/lib/analytics";
import { getBlock, getBlockLesson, getBlockVideosOnly, getSubject, getSubjects, loadQuestions } from "@/lib/content";
import { nextBlockInOrder } from "@/lib/lesson/order";
import { getProgressCatalog } from "@/lib/progress/server";

export const dynamicParams = false;
export function generateStaticParams() {
  return getSubjects().flatMap((s) => s.blocks
    .filter((b) => getBlockLesson(s.id, b.slug) || getBlockVideosOnly(s.id, b.slug))
    .map((b) => ({ subject: s.id, block: b.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[subject]/learn/[block]">): Promise<Metadata> {
  const { subject, block } = await params;
  return { title: getBlockLesson(subject, block)?.title ?? getBlock(subject, block)?.title ?? block };
}

// Lesson player (?stage=watch|walk|practice&step=N&q=N, read client-side in Suspense). Owner: P4.
export default async function LearnPage({ params }: PageProps<"/[subject]/learn/[block]">) {
  const { subject: subjectId, block: slug } = await params;
  const subject = getSubject(subjectId);
  const block = getBlock(subjectId, slug);
  const lesson = getBlockLesson(subjectId, slug);
  if (!block) notFound();
  if (!lesson) {
    // A block with curated YouTube videos but no lesson of ours: the videos alone.
    const youtube = getBlockVideosOnly(subjectId, slug);
    if (!youtube) notFound();
    return (
      <VideoOnlyStage
        title={`${block.id} ${block.title}`}
        youtube={youtube}
        base={href.learn(subjectId, block.slug)}
        links={{ notes: href.notes(subjectId, block.slug), practice: href.practice(subjectId, `block-${block.id}`) }}
      />
    );
  }
  const next = nextBlockInOrder(subject, block);
  const links = {
    notes: href.notes(subjectId, block.slug),
    blockPractice: href.practice(subjectId, `block-${block.id}`),
    next: next && getBlockLesson(subjectId, next.slug) ? { href: href.learn(subjectId, next.slug), title: `${next.id} ${next.title}` } : null,
  };
  // A walkthrough-only lesson practises with the block's quiz bank (as /practice/block-NN does).
  const bank = lesson.practice === "bank"
    ? {
      catalog: getProgressCatalog(subjectId),
      scope: `block-${block.id}`,
      title: `Block ${block.id} · ${block.title}`,
      pool: subjectQuestions(subject, loadQuestions(subjectId)).filter((q) => q.block === block.id),
    }
    : null;
  return (
    <Suspense fallback={<LessonPlayerFallback title={lesson.title} />}>
      <LessonPlayer lesson={lesson} base={href.learn(subjectId, block.slug)} links={links} bank={bank} />
    </Suspense>
  );
}
