"use client";

import {
  BookOpen, CalendarCheck, ChevronsUpDown, FileText, FlaskConical, GraduationCap, House, ListChecks, NotebookText,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarRail,
} from "@/components/ui/sidebar";
import type { ShellBlock, ShellSubject } from "@/lib/content/shell";
import { daysLeft } from "@/lib/days";
import { useHydrated, useProgress } from "@/lib/progress/store";
import type { HubState, LegacyProgress } from "@/lib/progress/keys";
import { cn } from "@/lib/utils";

import { href, parsePath } from "./routes";

export type BlockStatus = "none" | "read" | "ok" | "weak";

/** hub.js row status at block level: tried ? (>=70% first-try ? ok : weak) : read ? read : none. */
export function blockStatus(block: ShellBlock, hub: HubState | undefined, legacy: LegacyProgress): BlockStatus {
  if (!hub) return "none";
  const tried = block.questionIds.filter((id) => hub.answers[id]);
  if (tried.length) {
    const right = tried.filter((id) => hub.answers[id]?.first).length;
    return right / tried.length >= 0.7 ? "ok" : "weak";
  }
  const read = Boolean(hub.read[block.slug]) || block.legacy.some((t) => legacy.completed[t]);
  return read ? "read" : "none";
}

const STATUS_LABEL: Record<BlockStatus, string> = { none: "not started", read: "read", ok: "70%+", weak: "weak" };
const STATUS_DOT: Record<BlockStatus, string> = {
  none: "border border-chart-5 bg-transparent",
  read: "bg-chart-2",
  ok: "bg-chart-1",
  weak: "bg-chart-4",
};

function StatusDot({ status }: { status: BlockStatus }) {
  return (
    <span
      aria-label={STATUS_LABEL[status]}
      title={STATUS_LABEL[status]}
      className={cn("size-2 shrink-0 rounded-full", STATUS_DOT[status])}
    />
  );
}

function DaysLeft({ subject }: { subject: string }) {
  const hydrated = useHydrated();
  const date = useProgress((s) => s.hubs[subject]?.examDate ?? "");
  const days = hydrated ? daysLeft(date) : null;
  if (days === null) return <span className="text-muted-foreground">No exam date</span>;
  if (days < 0) return <span className="text-muted-foreground">Exam passed</span>;
  return <span className="tabular-nums text-muted-foreground">{days === 0 ? "Exam today" : `${days} day${days === 1 ? "" : "s"} left`}</span>;
}

export function AppSidebar({ subjects }: { subjects: ShellSubject[] }) {
  const pathname = usePathname();
  const parsed = parsePath(pathname);
  const subject = subjects.find((s) => s.id === parsed.subject) ?? subjects[0];
  const hydrated = useHydrated();
  const hub = useProgress((s) => (subject ? s.hubs[subject.id] : undefined));
  const legacy = useProgress((s) => s.legacy);
  if (!subject) return null;

  const firstBlock = subject.blocks[0]?.slug ?? "";
  const activeBlock = parsed.section === "notes" || parsed.section === "learn" ? parsed.arg : null;
  const nav = [
    { label: "Today", icon: House, to: href.subject(subject.id), active: parsed.section === "today" },
    { label: "Learn", icon: GraduationCap, to: href.order(subject.id), active: parsed.section === "order" || parsed.section === "learn" },
    { label: "Notes", icon: NotebookText, to: href.notes(subject.id, firstBlock), active: parsed.section === "notes" },
    { label: "Practice", icon: ListChecks, to: href.practice(subject.id, "mixed"), active: parsed.section === "practice" },
    { label: "Revise", icon: BookOpen, to: href.revise(subject.id, "day"), active: parsed.section === "revise" },
    { label: "Papers", icon: FileText, to: href.papers(subject.id), active: parsed.section === "papers" },
    ...(subject.hasLab ? [{ label: "Lab", icon: FlaskConical, to: href.lab(subject.id), active: parsed.section === "lab" }] : []),
  ];

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent" aria-label="Switch subject">
                  <span className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary font-mono text-xs text-sidebar-primary-foreground">
                    {subject.mark}
                  </span>
                  <span className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">{subject.title}</span>
                    <span className="truncate text-xs"><DaysLeft subject={subject.id} /></span>
                  </span>
                  <ChevronsUpDown className="ml-auto" aria-hidden />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-56" align="start" side="bottom">
                <DropdownMenuLabel className="text-xs text-muted-foreground">Subjects</DropdownMenuLabel>
                {subjects.map((s) => (
                  <DropdownMenuItem key={s.id} asChild>
                    <Link href={href.subject(s.id)} className="gap-2">
                      <span className="flex size-6 items-center justify-center rounded-sm border font-mono text-[10px]">{s.mark}</span>
                      <span className="flex-1 truncate">{s.title}</span>
                      <span className="text-xs"><DaysLeft subject={s.id} /></span>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {nav.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton asChild isActive={item.active} tooltip={item.label}>
                    <Link href={item.to} aria-current={item.active ? "page" : undefined}>
                      <item.icon aria-hidden />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Blocks</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {subject.blocks.map((block) => {
                const status = hydrated ? blockStatus(block, hub, legacy) : "none";
                const active = activeBlock === block.slug;
                return (
                  <SidebarMenuItem key={block.id}>
                    <SidebarMenuButton asChild isActive={active} tooltip={`${block.id} ${block.title}`}>
                      <Link href={href.notes(subject.id, block.slug)}>
                        <StatusDot status={status} />
                        <span className="w-5 shrink-0 font-mono text-xs tabular-nums text-muted-foreground">{block.id}</span>
                        <span className="truncate">{block.title}</span>
                      </Link>
                    </SidebarMenuButton>
                    {active && block.topics.length > 0 && (
                      <SidebarMenuSub>
                        {block.topics.map((topic) => (
                          <SidebarMenuSubItem key={topic.slug}>
                            <SidebarMenuSubButton asChild size="sm">
                              <Link href={href.notes(subject.id, block.slug, topic.slug)}>
                                <span className="truncate">{topic.title}</span>
                              </Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="mt-auto group-data-[collapsible=icon]:hidden">
          <SidebarGroupContent>
            <p className="flex items-center gap-1.5 px-2 text-xs text-muted-foreground">
              <CalendarCheck className="size-3.5" aria-hidden />
              Progress stays in this browser.
            </p>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
