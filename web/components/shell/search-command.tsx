"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";

// Stub for the ⌘K palette. P5 owns the real one (prebuilt index, ranking, groups):
// research/ux-v2/learning-ux.md §2. Opens with ⌘K / Ctrl+K and "/".
export function SearchCommand() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest("input, textarea, select, [contenteditable='true']");
      if ((event.key === "k" || event.key === "K") && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((o) => !o);
      } else if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="h-8 w-full max-w-[28rem] justify-start gap-2 bg-background font-normal text-muted-foreground shadow-none"
        aria-label="Search (Command K)"
      >
        <Search aria-hidden />
        <span className="flex-1 text-left">Search</span>
        <Kbd>⌘K</Kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search" description="Search notes, lessons and practice">
        {/* This shadcn version's CommandDialog does not include the cmdk root. */}
        <Command>
          <CommandInput placeholder="Search topics, notes, lesson steps…" />
          <CommandList>
            <CommandEmpty>Search is coming in the next build.</CommandEmpty>
            <CommandGroup heading="Actions">
              <CommandItem disabled value="search-placeholder">The search index is not built yet</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
