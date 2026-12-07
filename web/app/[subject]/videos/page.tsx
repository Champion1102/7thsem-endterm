import type { Metadata } from "next";

import { getVideosSubject } from "@/components/videos/data";
import { VideosPage } from "@/components/videos/videos-page";
import { getSubjects } from "@/lib/content";

export const dynamicParams = false;
export function generateStaticParams() {
  return getSubjects().map((s) => ({ subject: s.id }));
}

export const metadata: Metadata = { title: "Videos" };

// Every block's watch path in one list; each row opens /learn/[block]?stage=watch.
export default async function Videos({ params }: PageProps<"/[subject]/videos">) {
  const { subject } = await params;
  return <VideosPage subject={getVideosSubject(subject)} />;
}
