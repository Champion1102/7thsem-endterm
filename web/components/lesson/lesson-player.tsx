"use client";

import "@/styles/board.css";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { useSidebar } from "@/components/ui/sidebar";
import type { Lesson } from "@/lib/content/types";
import { chapterIndexFor, hasFixedDarkBoard, stepOrNull } from "@/lib/lesson/logic";
import { ignoreKey, lessonHref, parseStage, type Stage } from "@/lib/lesson/urls";
import { useHydrated, useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

import { ShortcutsDialog, StageHeader, StepTicks, StepsSheet } from "./lesson-chrome";
import { LessonSummary } from "./lesson-summary";
import { PracticeStage, type PracticeLinks } from "./practice-stage";
import { WalkStep } from "./walk-stage";
import { WatchStage } from "./watch-stage";

export interface LessonPlayerProps {
  lesson: Lesson;
  /** The player's own path, e.g. /compiler-design/learn/06-bottom-up/ */
  base: string;
  links: PracticeLinks;
}

// ---------------------------------------------------------------- small hooks

const noop = () => () => {};
function subscribeFullscreen(callback: () => void) {
  document.addEventListener("fullscreenchange", callback);
  return () => document.removeEventListener("fullscreenchange", callback);
}

/** The player is full-bleed: collapse the sidebar while it is open, restore it on leave. */
function useAutoCollapseSidebar() {
  const sidebar = useSidebar();
  const latest = useRef(sidebar);
  useEffect(() => { latest.current = sidebar; });
  useEffect(() => {
    const api = latest;
    const wasOpen = api.current.open && !api.current.isMobile;
    if (wasOpen) api.current.setOpen(false);
    return () => { if (wasOpen) api.current.setOpen(true); };
  }, []);
}

// ---------------------------------------------------------------- player

/**
 * The lesson player: Watch, Walk through and Practise for one lesson.lesson.js, ported
 * from lessons/course-topic.html + assets/course-topic.js. The URL is the state
 * (?stage=&step=&q=&chapter=&report=&end=); moves use history.pushState, which Next's
 * useSearchParams follows, so Back and Forward work without page loads. Progress uses
 * the v1 localStorage keys through lib/progress.
 */
export function LessonPlayer({ lesson, base, links }: LessonPlayerProps) {
  const params = useSearchParams();
  const stage = parseStage(params.get("stage"));
  const topic = lesson.topic;
  const total = lesson.steps.length;
  const checks = lesson.checks.length;

  const hydrated = useHydrated();
  useEffect(() => { useProgress.getState().loadLesson(topic, total, checks); }, [topic, total, checks]);
  const progress = useProgress((s) => s.lessons[topic]);
  const setPredict = useProgress((s) => s.setPredict);
  const ready = hydrated && progress !== undefined;
  useAutoCollapseSidebar();

  const retryQ = checks ? stepOrNull(params.get("q"), checks) : null;
  const end = params.get("end") === "1";
  const stepParam = stepOrNull(params.get("step"), total);
  // v1 film links use #step=N; read it once storage is ready (client only).
  const hashStep = ready ? stepOrNull(new URLSearchParams(window.location.hash.slice(1)).get("step"), total) : null;
  const walkStep = stepParam ?? hashStep ?? progress?.walkStep ?? 1;

  const navigate = useCallback((href: string) => {
    window.history.pushState(null, "", href);
  }, []);

  // Resume: put the resolved step into the URL (stored walk-step, or a #step= link).
  useEffect(() => {
    if (!ready || stage !== "walk" || end || stepParam !== null) return;
    window.history.replaceState(null, "", lessonHref(base, { stage: "walk", step: walkStep, q: retryQ }));
  }, [ready, stage, end, stepParam, walkStep, base, retryQ]);

  // v1 renderStep: store the step; the last step marks the lesson complete for the hub.
  useEffect(() => {
    if (!ready || stage !== "walk" || end) return;
    const store = useProgress.getState();
    if (store.lessons[topic]?.walkStep !== walkStep) store.setWalkStep(topic, walkStep);
    if (walkStep === total && !store.legacy.completed[topic]) store.setCompleted(topic, true);
  }, [ready, stage, end, walkStep, topic, total]);

  // Stage switches change the page, so start at the top.
  const lastStage = useRef(stage);
  useEffect(() => {
    if (lastStage.current !== stage) window.scrollTo({ top: 0 });
    lastStage.current = stage;
  }, [stage]);

  const stageHrefs: Record<Stage, string> = {
    watch: lessonHref(base, { q: retryQ }),
    walk: lessonHref(base, { stage: "walk", q: retryQ }),
    practice: lessonHref(base, { stage: "practice", q: retryQ }),
  };

  // ---- panels, full screen and stage keys
  const [stepsOpen, setStepsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const canFullscreen = useSyncExternalStore(noop, () => document.fullscreenEnabled, () => false);
  const isFullscreen = useSyncExternalStore(subscribeFullscreen, () => Boolean(document.fullscreenElement), () => false);
  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { /* unavailable in this window */ }
  }, []);

  const keyState = useRef({ stage, stageHrefs, canFullscreen });
  useEffect(() => { keyState.current = { stage, stageHrefs, canFullscreen }; });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "?" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const target = event.target as Element | null;
        if (target?.closest?.("input, textarea, select, [contenteditable]")) return;
        event.preventDefault();
        setHelpOpen((open) => !open);
        return;
      }
      if (ignoreKey(event)) return;
      const { stage: current, stageHrefs: hrefs, canFullscreen: fs } = keyState.current;
      const key = event.key.toLowerCase();
      if (key === "w") { event.preventDefault(); navigate(current === "watch" ? hrefs.walk : hrefs.watch); }
      else if (key === "p" && current !== "practice") { event.preventDefault(); navigate(hrefs.practice); }
      else if (key === "s" && current === "walk") { event.preventDefault(); setStepsOpen((open) => !open); }
      else if (key === "f" && fs && current !== "watch") { event.preventDefault(); void toggleFullscreen(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [navigate, toggleFullscreen]);

  const fixedDark = useMemo(() => hasFixedDarkBoard(lesson.steps.map((s) => s.board)), [lesson.steps]);
  const predicts = progress?.predicts ?? {};
  const chapterIndex = stage === "walk" && !end ? chapterIndexFor(lesson.chapters, walkStep) : -1;
  const showStep = ready && stage === "walk" && !end;

  let body: React.ReactNode;
  if (!ready) {
    body = <p className="mx-auto w-full max-w-[80rem] py-10 text-muted-foreground" role="status">Loading lesson…</p>;
  } else if (stage === "watch") {
    body = (
      <WatchStage
        lesson={lesson}
        base={base}
        chapterParam={stepOrNull(params.get("chapter"), lesson.chapters.length)}
        resumeStep={progress.walkStep}
        retryQ={retryQ}
        navigate={navigate}
      />
    );
  } else if (stage === "walk" && end) {
    body = <LessonSummary lesson={lesson} base={base} predicts={predicts} links={links} navigate={navigate} />;
  } else if (stage === "walk") {
    body = (
      <WalkStep
        key={walkStep}
        lesson={lesson}
        base={base}
        step={walkStep}
        retryQ={retryQ}
        record={predicts[walkStep]}
        fixedDark={fixedDark}
        navigate={navigate}
        onPredict={(n, record) => setPredict(topic, n, record)}
      />
    );
  } else {
    body = (
      <PracticeStage
        lesson={lesson}
        base={base}
        q={stepOrNull(params.get("q"), checks)}
        report={params.get("report") === "1"}
        attempts={progress.checks}
        links={links}
        navigate={navigate}
      />
    );
  }

  return (
    <div
      className="-m-3 flex min-h-[calc(100svh-5.5rem)] flex-col gap-4 md:-m-4"
      data-testid="lesson-player"
      data-stage={stage}
      data-ready={ready || undefined}
      data-topic={topic}
    >
      <div className={cn("mx-auto flex w-full max-w-[80rem] flex-col gap-2", stage === "watch" && "max-w-[72rem] min-[1800px]:max-w-[100rem]")}>
        <StageHeader
          base={base}
          stage={stage}
          stageHrefs={stageHrefs}
          chapterTitle={chapterIndex >= 0 ? lesson.chapters[chapterIndex]!.title : null}
          step={showStep ? walkStep : null}
          total={total}
          onSteps={() => setStepsOpen(true)}
          onHelp={() => setHelpOpen(true)}
          fullscreen={canFullscreen ? isFullscreen : null}
          onFullscreen={() => void toggleFullscreen()}
          navigate={navigate}
        />
        {ready && stage === "walk" && (
          <StepTicks lesson={lesson} base={base} step={end ? null : walkStep} retryQ={retryQ} predicts={predicts} navigate={navigate} />
        )}
      </div>
      {body}
      {ready && (
        <StepsSheet
          open={stepsOpen}
          onOpenChange={setStepsOpen}
          lesson={lesson}
          base={base}
          step={showStep ? walkStep : null}
          retryQ={retryQ}
          predicts={predicts}
          navigate={navigate}
        />
      )}
      <ShortcutsDialog open={helpOpen} onOpenChange={setHelpOpen} />
    </div>
  );
}

/** Server-rendered placeholder while the player reads the URL and storage (Suspense fallback). */
export function LessonPlayerFallback({ title }: { title: string }) {
  return (
    <div className="mx-auto w-full max-w-[80rem] space-y-2 py-2" data-testid="lesson-fallback">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-muted-foreground" role="status">Loading lesson…</p>
    </div>
  );
}
