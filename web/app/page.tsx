import Link from "next/link";

import { getSubjects } from "@/lib/content";
import { href } from "@/components/shell/routes";

// Subject picker. P2 adds the redirect (one subject or last used) and the
// legacy `#/...` hash shim.
export default function Home() {
  const subjects = getSubjects();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Choose a subject</h1>
      <ul className="grid gap-3">
        {subjects.map((s) => (
          <li key={s.id}>
            <Link href={href.subject(s.id)} className="block rounded-md border bg-card p-4 hover:bg-accent">
              <span className="font-semibold">{s.title}</span>
              <span className="block text-sm text-muted-foreground">{s.long} · {s.blocks.length} blocks</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
