import type { Metadata } from "next";

import { Placeholder } from "@/components/shell/placeholder";
import { REVISE_TIERS, TIER_LABEL, type ReviseTier } from "@/components/shell/routes";
import { getSubject, getSubjects, loadNotes } from "@/lib/content";

export const dynamicParams = false;
export function generateStaticParams() {
  return getSubjects().flatMap((s) => REVISE_TIERS.map((tier) => ({ subject: s.id, tier })));
}

export async function generateMetadata({ params }: PageProps<"/[subject]/revise/[tier]">): Promise<Metadata> {
  const { tier } = await params;
  return { title: `Revise · ${TIER_LABEL[tier as ReviseTier]}` };
}

// Revision sheets: full | day | hours | minutes. Owner: P2.
export default async function RevisePage({ params }: PageProps<"/[subject]/revise/[tier]">) {
  const { subject: id, tier } = await params;
  const subject = getSubject(id);
  const chapters = loadNotes(id).filter((n) => n.slug !== subject.pastPapers);
  const t = tier as ReviseTier;
  const withTier = t === "full" ? chapters : chapters.filter((n) => n.revision[t]);
  const chars = withTier.reduce((n, c) => n + (t === "full" ? c.html : c.revision[t] ?? "").length, 0);
  return (
    <Placeholder
      eyebrow="Revise"
      title={TIER_LABEL[t]}
      owner="P2 hub pages"
      facts={[
        ["Chapters with this tier", `${withTier.length} of ${chapters.length}`],
        ["Total HTML", `${Math.round(chars / 1024)} KB`],
      ]}
    />
  );
}
