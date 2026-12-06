"use client";

import { useCallback, useSyncExternalStore } from "react";

import { readRaw, storeRaw } from "@/lib/progress";

/** Fired on this window when useStoredRaw writes (the `storage` event only reaches other tabs). */
const CHANGE = "study:raw-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}

/**
 * A raw localStorage string and its setter. Reads null on the server and during
 * hydration, then the stored value, so server-rendered pages do not mismatch.
 */
export function useStoredRaw(key: string): [string | null, (value: string) => void] {
  const value = useSyncExternalStore(subscribe, () => readRaw(key), () => null);
  const set = useCallback((next: string) => {
    storeRaw(key, next);
    window.dispatchEvent(new Event(CHANGE));
  }, [key]);
  return [value, set];
}
