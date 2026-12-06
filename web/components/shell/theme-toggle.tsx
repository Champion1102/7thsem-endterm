"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { THEMES, type ThemeMode } from "@/lib/progress/keys";

const LABEL: Record<ThemeMode, string> = { system: "System", light: "Light", dark: "Dark" };
const ICON = { system: Monitor, light: Sun, dark: Moon } as const;

const subscribe = () => () => {};

/** Cycles System -> Light -> Dark, like v1's "Theme: X" button. */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  // The stored theme is unknown on the server; render the neutral System state until mounted.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const mode: ThemeMode = mounted && THEMES.includes(theme as ThemeMode) ? (theme as ThemeMode) : "system";
  const next = THEMES[(THEMES.indexOf(mode) + 1) % THEMES.length]!;
  const Icon = ICON[mode];
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setTheme(next)}
      aria-label={`Colour theme: ${LABEL[mode]}. Switch to ${LABEL[next]}.`}
      data-theme-mode={mode}
      className="gap-1.5 text-muted-foreground"
    >
      <Icon aria-hidden />
      <span className="hidden sm:inline">{LABEL[mode]}</span>
    </Button>
  );
}
