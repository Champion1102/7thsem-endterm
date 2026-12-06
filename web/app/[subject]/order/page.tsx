import type { Metadata } from "next";

import { Placeholder } from "@/components/shell/placeholder";
import { getSubject, getSubjects } from "@/lib/content";

export const dynamicParams = false;
export function generateStaticParams() {
  return getSubjects().map((s) => ({ subject: s.id }));
}

export const metadata: Metadata = { title: "Best order" };

// Best order (Learn's default view). Owner: P2.
export default async function OrderPage({ params }: PageProps<"/[subject]/order">) {
  const { subject: id } = await params;
  const subject = getSubject(id);
  return (
    <Placeholder
      eyebrow="Learn"
      title="Best order for marks"
      owner="P2 hub pages"
      facts={[["Steps", subject.recommendedOrder.length]]}
    >
      <ol className="list-decimal space-y-1 pl-5 text-sm">
        {subject.recommendedOrder.map((o) => {
          const block = subject.blocks.find((b) => b.id === o.block);
          return <li key={o.block}>{o.block} {block?.title} · {o.film}</li>;
        })}
      </ol>
    </Placeholder>
  );
}
