"use client";

import type { CSSProperties } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import type { ShellSubject } from "@/lib/content/shell";

import { AppSidebar } from "./app-sidebar";
import { SiteHeader } from "./site-header";

/** Inset sidebar shell (shadcn sidebar-08): 15rem sidebar on `background`, content on a raised card. */
export function AppShell({ subjects, children }: { subjects: ShellSubject[]; children: React.ReactNode }) {
  return (
    <SidebarProvider style={{ "--sidebar-width": "15rem" } as CSSProperties}>
      <AppSidebar subjects={subjects} />
      <SidebarInset className="min-w-0">
        <SiteHeader subjects={subjects} />
        <div className="flex-1 p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
