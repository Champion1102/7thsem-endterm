"use client";

// "How to use this": a short spotlight tour of the real UI. The page is dimmed and a
// cut-out rings the real element (an amber "look here" ring); a small popover beside it
// says what it is, with Back / Next / Skip and "3 of 6". Steps that live on another page
// navigate there first. Nothing advances on a timer: the learner presses Next.
// Keys: Esc skips, → or Enter goes on, ← goes back; Tab stays inside the popover.
// Opened by OPEN_GUIDE_EVENT (sidebar footer, ⌘K, the Today hint, onboarding step 2).
// Finishing or skipping records `seen` in study:guide:v1.

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";

import { href, parsePath } from "./routes";
import type { NavSubject } from "./shell-data";
import { markGuide, OPEN_GUIDE_EVENT } from "./shell-store";

export interface TourStep {
  id: string;
  /** Page the step lives on (path, optionally with a query). */
  route: string;
  /** CSS selector of the element to ring. */
  target: string;
  title: string;
  body: string;
}

/** The six steps for one subject. Steps on a block use the first block in Best order that has a lesson. */
export function tourSteps(subject: Pick<NavSubject, "id" | "order" | "lessons" | "blocks">): TourStep[] {
  const s = subject.id;
  const lessonBlock = subject.order.map((id) => subject.blocks.find((b) => b.id === id)).find((b) => b && subject.lessons[b.id]);
  const noteBlock = lessonBlock ?? subject.blocks[0];
  const steps: (TourStep | null)[] = [
    {
      id: "walkthroughs", route: href.subject(s), target: '[data-tour="nav-walkthroughs"]',
      title: "Start here: Walkthroughs",
      body: "Every block, explained step by step on a moving board. It covers everything the exam needs, so do these first.",
    },
    lessonBlock ? {
      id: "walk", route: href.learn(s, lessonBlock.slug), target: '[data-tour="stage-walk"]',
      title: "Walk through a block",
      body: "Each block has three tabs. Walk through is the full lesson: read a step, see the board change, then go on.",
    } : null,
    lessonBlock ? {
      id: "practice", route: href.learn(s, lessonBlock.slug), target: '[data-tour="stage-practice"]',
      title: "Then practice",
      body: "Answer the block's questions. A wrong answer shows you why, so you can try again.",
    } : null,
    lessonBlock ? {
      id: "watch", route: href.learn(s, lessonBlock.slug), target: '[data-tour="stage-watch"]',
      title: "Watch, when you want more",
      body: "Short YouTube clips in English or Hindi, cut so each topic comes once. The Videos page in the sidebar lists every block.",
    } : {
      id: "videos", route: href.subject(s), target: '[data-tour="nav-videos"]',
      title: "Videos, when you want more",
      body: "Short YouTube clips in English or Hindi for every block, cut so each topic comes once.",
    },
    noteBlock ? {
      id: "notes", route: href.notes(s, noteBlock.slug), target: '[data-tour="notes-depth"]',
      title: "Notes and Revise, for revision",
      body: "Read the full notes, or switch to a 1-day, 2-hour or 30-minute version when time is short.",
    } : null,
    {
      id: "papers", route: href.papers(s), target: '[data-tour="papers-list"]',
      title: "Papers: the final check",
      body: "Solved past papers. Try each question on paper first, then open the answer. Reopen this tour from How to use this.",
    },
  ];
  return steps.filter((x): x is TourStep => x !== null);
}

const PAD = 6;
const SPRING = { stiffness: 420, damping: 38, mass: 0.9 };

/**
 * A viewport-sized rectangle with a rounded hole at (x, y, w, h), for fill-rule evenodd. Keep the
 * outer rectangle the size of the screen: a huge one (or a 9999px box-shadow) can stall painting.
 */
export function holePath(vw: number, vh: number, x: number, y: number, w: number, h: number): string {
  const outer = `M0 0H${vw}V${vh}H0Z`;
  if (w <= 0 || h <= 0) return outer;
  const r = Math.min(8, w / 2, h / 2);
  return `${outer}M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}`
    + `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}
const GAP = 14;
const MARGIN = 12;
type Side = "right" | "bottom" | "top" | "left";
interface Box { top: number; left: number; width: number; height: number }

const samePath = (a: string, b: string) => a.split("?")[0]!.replace(/\/+$/, "") === b.split("?")[0]!.replace(/\/+$/, "");
const sameBox = (a: Box | null, b: Box | null) => a === b || Boolean(a && b && a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height);

/** Where the popover goes beside the ring: the first side with room, else centred on screen. */
export function placePopover(ring: Box | null, pop: { width: number; height: number }, view: { width: number; height: number }) {
  if (!ring) return { side: null, x: (view.width - pop.width) / 2, y: (view.height - pop.height) / 2, arrow: 0 };
  const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));
  const room: Record<Side, boolean> = {
    right: ring.left + ring.width + GAP + pop.width + MARGIN <= view.width,
    bottom: ring.top + ring.height + GAP + pop.height + MARGIN <= view.height,
    top: ring.top - GAP - pop.height - MARGIN >= 0,
    left: ring.left - GAP - pop.width - MARGIN >= 0,
  };
  const side = (["right", "bottom", "top", "left"] as Side[]).find((sd) => room[sd]);
  if (!side) return { side: null, x: (view.width - pop.width) / 2, y: view.height - pop.height - MARGIN * 2, arrow: 0 };
  if (side === "right" || side === "left") {
    const x = side === "right" ? ring.left + ring.width + GAP : ring.left - GAP - pop.width;
    const y = clamp(ring.top + ring.height / 2 - pop.height / 2, MARGIN, view.height - pop.height - MARGIN);
    return { side, x, y, arrow: clamp(ring.top + ring.height / 2 - y, 16, pop.height - 16) };
  }
  const y = side === "bottom" ? ring.top + ring.height + GAP : ring.top - GAP - pop.height;
  const x = clamp(ring.left + ring.width / 2 - pop.width / 2, MARGIN, view.width - pop.width - MARGIN);
  return { side, x, y, arrow: clamp(ring.left + ring.width / 2 - x, 16, pop.width - 16) };
}

export function Tour({ subjects }: { subjects: NavSubject[] }) {
  const pathname = usePathname();
  const [run, setRun] = useState<{ subject: NavSubject; steps: TourStep[]; index: number } | null>(null);

  useEffect(() => {
    const onOpen = () => {
      const id = parsePath(window.location.pathname).subject;
      const subject = subjects.find((s) => s.id === id) ?? subjects[0];
      if (subject) setRun({ subject, steps: tourSteps(subject), index: 0 });
    };
    window.addEventListener(OPEN_GUIDE_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_GUIDE_EVENT, onOpen);
  }, [subjects]);

  const close = useCallback(() => { markGuide("seen"); setRun(null); }, []);
  const go = useCallback((delta: number) => {
    setRun((r) => {
      if (!r) return r;
      const index = r.index + delta;
      if (index >= r.steps.length) { markGuide("seen"); return null; }
      return { ...r, index: Math.max(0, index) };
    });
  }, []);

  if (!run) return null;
  return createPortal(
    <TourLayer key={run.subject.id} step={run.steps[run.index]!} index={run.index} total={run.steps.length} pathname={pathname} onBack={() => go(-1)} onNext={() => go(1)} onSkip={close} />,
    document.body,
  );
}

function TourLayer({ step, index, total, pathname, onBack, onNext, onSkip }: {
  step: TourStep; index: number; total: number; pathname: string; onBack: () => void; onNext: () => void; onSkip: () => void;
}) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const popRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  // Tagged with the step id: a new step keeps the old ring until its own target is found,
  // so the ring glides from one element to the next.
  const [found, setFound] = useState<{ id: string; box: Box } | null>(null);
  const [missingId, setMissingId] = useState<string | null>(null);
  const [pop, setPop] = useState({ width: 320, height: 180 });
  const [view, setView] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const onPage = samePath(pathname, step.route);
  const last = index === total - 1;

  // Go to the step's page when it lives elsewhere.
  useEffect(() => {
    if (!onPage) router.push(step.route);
  }, [onPage, router, step.route]);

  // Find the element (it may render after hydration), bring it into view, then follow it every
  // frame: layout shifts, the sidebar collapsing, scrolling and window resizes all move it.
  useEffect(() => {
    if (!onPage) return;
    let frame = 0;
    let scrolled = false;
    const started = performance.now();
    const tick = () => {
      const el = document.querySelector<HTMLElement>(step.target);
      const rect = el?.getBoundingClientRect();
      if (el && rect && rect.width > 0 && rect.height > 0) {
        if (!scrolled) {
          scrolled = true;
          if (rect.top < 0 || rect.bottom > window.innerHeight) el.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
        }
        const box = { top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 };
        setFound((prev) => (prev && prev.id === step.id && sameBox(prev.box, box) ? prev : { id: step.id, box }));
      } else if (performance.now() - started > 4000) {
        setMissingId(step.id);
      }
      setView((v) => (v.width === window.innerWidth && v.height === window.innerHeight ? v : { width: window.innerWidth, height: window.innerHeight }));
      const p = popRef.current;
      if (p) setPop((v) => (v.width === p.offsetWidth && v.height === p.offsetHeight ? v : { width: p.offsetWidth, height: p.offsetHeight }));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onPage, step.id, step.target, reduced]);

  useLayoutEffect(() => { nextRef.current?.focus({ preventScroll: true }); }, [index]);

  // Keys, in the capture phase so the page (the lesson player's own shortcuts) never sees them.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const popover = popRef.current;
      const inside = popover?.contains(document.activeElement);
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onSkip(); return; }
      if (e.key === "ArrowRight" || (e.key === "Enter" && !(inside && document.activeElement instanceof HTMLButtonElement))) {
        e.preventDefault(); e.stopPropagation(); onNext(); return;
      }
      if (e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); if (index > 0) onBack(); return; }
      if (e.key === "Tab" && popover) {
        const items = [...popover.querySelectorAll<HTMLElement>("button:not([disabled])")];
        if (!items.length) return;
        const at = items.indexOf(document.activeElement as HTMLElement);
        const to = e.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : (at === -1 || at === items.length - 1 ? 0 : at + 1);
        e.preventDefault(); e.stopPropagation();
        items[to]!.focus();
        return;
      }
      if (!e.metaKey && !e.ctrlKey && e.key.length === 1) e.stopPropagation(); // no page shortcuts underneath
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [index, onBack, onNext, onSkip]);

  const missing = onPage && missingId === step.id && found?.id !== step.id;
  const ring = onPage && !missing && found ? found.box : null;
  const ready = onPage && (found?.id === step.id || missing);
  const place = placePopover(ring, pop, view);
  const transition = reduced ? { duration: 0 } : { type: "spring" as const, ...SPRING };

  // The hole and the ring follow four springs. No ring: the hole shrinks to nothing mid-screen.
  const sx = useSpring(0, SPRING);
  const sy = useSpring(0, SPRING);
  const sw = useSpring(0, SPRING);
  const sh = useSpring(0, SPRING);
  const placed = useRef(false);
  const goal = ring ?? { left: view.width / 2, top: view.height / 2, width: 0, height: 0 };
  useEffect(() => {
    const jump = reduced || !placed.current;
    if (ring) placed.current = true;
    ([[sx, goal.left], [sy, goal.top], [sw, goal.width], [sh, goal.height]] as const).forEach(([v, to]) => (jump ? v.jump(to) : v.set(to)));
  }, [goal.left, goal.top, goal.width, goal.height, ring, reduced, sx, sy, sw, sh]);
  const vw = useMotionValue(view.width);
  const vh = useMotionValue(view.height);
  useEffect(() => { vw.set(view.width); vh.set(view.height); }, [view.width, view.height, vw, vh]);
  const hole = useTransform([vw, vh, sx, sy, sw, sh], (v) => holePath(...(v as [number, number, number, number, number, number])));

  return (
    <div className="fixed inset-0 z-[100]" data-testid="tour" data-step={step.id}>
      {/* Catches clicks so the dimmed page stays still; the tour moves only by its buttons and keys. */}
      <div className="absolute inset-0" aria-hidden onPointerDown={(e) => e.preventDefault()} />
      {/* The dim layer: one even-odd path with a rounded hole, driven by the same springs as the ring. */}
      <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden>
        <motion.path
          d={hole} fill="#08090b" fillOpacity={0.55} fillRule="evenodd"
          initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.2 }}
        />
      </svg>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 rounded-lg ring-2 ring-focus-border"
        style={{ x: sx, y: sy, width: sw, height: sh, opacity: ring ? 1 : 0 }}
      />

      <motion.div
        ref={popRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        className="absolute top-0 left-0 w-[20rem] rounded-xl border bg-popover p-4 text-popover-foreground shadow-lg outline-none"
        initial={false}
        animate={{ x: place.x, y: place.y, opacity: ready ? 1 : 0 }}
        transition={transition}
        data-side={place.side ?? "center"}
      >
        {place.side && (
          <span
            aria-hidden
            className="absolute size-3 rotate-45 border bg-popover"
            style={
              place.side === "right" ? { left: -6.5, top: place.arrow - 6, borderTopColor: "transparent", borderRightColor: "transparent" }
                : place.side === "left" ? { right: -6.5, top: place.arrow - 6, borderBottomColor: "transparent", borderLeftColor: "transparent" }
                : place.side === "bottom" ? { top: -6.5, left: place.arrow - 6, borderBottomColor: "transparent", borderRightColor: "transparent" }
                : { bottom: -6.5, left: place.arrow - 6, borderTopColor: "transparent", borderLeftColor: "transparent" }
            }
          />
        )}
        <p className="text-xs font-semibold tracking-[.06em] text-focus uppercase tabular-nums" data-testid="tour-count">
          Tour · {index + 1} of {total}
        </p>
        <h2 id="tour-title" className="mt-1.5 text-[15px] leading-snug font-semibold">{step.title}</h2>
        <p id="tour-body" className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {missing ? `${step.body} (This part is not on the screen right now.)` : step.body}
        </p>
        <div className="mt-4 flex items-center gap-2">
          {!last && (
            <Button type="button" variant="ghost" size="sm" className="-ml-2 text-muted-foreground" onClick={onSkip} data-testid="tour-skip">Skip tour</Button>
          )}
          <span className="ml-auto" />
          {index > 0 && <Button type="button" variant="outline" size="sm" onClick={onBack} data-testid="tour-back">Back</Button>}
          <Button ref={nextRef} type="button" size="sm" onClick={onNext} data-testid="tour-next">{last ? "Finish" : "Next"}</Button>
        </div>
      </motion.div>
    </div>
  );
}
