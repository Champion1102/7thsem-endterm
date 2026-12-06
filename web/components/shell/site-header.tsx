"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";

import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import type { ShellSubject } from "@/lib/content/shell";

import { href, parsePath, TIER_LABEL, type ReviseTier } from "./routes";
import { SearchCommand } from "./search-command";
import { ThemeToggle } from "./theme-toggle";

const SECTION_LABEL = {
  today: "Today", learn: "Learn", notes: "Notes", practice: "Practice",
  revise: "Revise", papers: "Papers", order: "Best order", lab: "Grammar lab",
} as const;

function practiceLabel(scope: string): string {
  if (scope === "mixed") return "Mixed";
  if (scope === "weak") return "Weak topics";
  if (scope === "review") return "Review";
  const block = /^block-(\d\d)$/.exec(scope);
  return block ? `Block ${block[1]}` : scope;
}

/** One 48px line: sidebar toggle, breadcrumb, search trigger, theme toggle. */
export function SiteHeader({ subjects }: { subjects: ShellSubject[] }) {
  const parsed = parsePath(usePathname());
  const subject = subjects.find((s) => s.id === parsed.subject);
  const crumbs: { label: string; to?: string }[] = [];
  if (subject) {
    crumbs.push({ label: subject.title, to: href.subject(subject.id) });
    if (parsed.section && parsed.section !== "today") {
      crumbs.push({ label: SECTION_LABEL[parsed.section] });
      if (parsed.arg) {
        const block = subject.blocks.find((b) => b.slug === parsed.arg);
        const label = block ? `${block.id} ${block.title}`
          : parsed.section === "practice" ? practiceLabel(parsed.arg)
          : parsed.section === "revise" ? TIER_LABEL[parsed.arg as ReviseTier] ?? parsed.arg
          : parsed.arg;
        crumbs.push({ label });
      }
    }
  } else {
    crumbs.push({ label: "Study hub" });
  }

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-1 h-4! self-center!" />
      <Breadcrumb className="min-w-0 flex-1">
        <BreadcrumbList className="flex-nowrap">
          {crumbs.map((c, i) => (
            <Fragment key={`${c.label}-${i}`}>
              {i > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem className="min-w-0">
                {c.to && i < crumbs.length - 1 ? (
                  <BreadcrumbLink asChild><Link href={c.to} className="truncate">{c.label}</Link></BreadcrumbLink>
                ) : (
                  <BreadcrumbPage className="truncate">{c.label}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-1 justify-end">
        <SearchCommand />
      </div>
      <ThemeToggle />
    </header>
  );
}
