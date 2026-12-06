"use client";

import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";

import { MediaPlayer, MediaProvider, Track, useMediaRemote, useMediaState, type MediaStorage } from "@vidstack/react";
import { DefaultVideoLayout, defaultLayoutIcons } from "@vidstack/react/player/layouts/default";
import { Play } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useImperativeHandle, useMemo, useRef, type Ref } from "react";

import type { VideoChapter, YouTubeVideo } from "@/lib/content/types";
import { formatDuration, videoChapterAt } from "@/lib/lesson/watch-source";
import { readRaw, storeRaw } from "@/lib/progress";

import { chaptersVtt } from "./film-player";

/** Same preference keys as our films (film-player.tsx), so volume and speed carry over. */
const PREFS_KEY = "study:film";

export interface YouTubeHandle {
  seek: (seconds: number) => void;
}

/** Volume, mute and speed from the shared film prefs; the start time is `startAt` (no resume across videos). */
function youtubeStorage(startAt: number): MediaStorage {
  const get = <T,>(name: string, parse: (raw: string) => T | null): Promise<T | null> => {
    const raw = readRaw(`${PREFS_KEY}:${name}`);
    return Promise.resolve(raw === null ? null : parse(raw));
  };
  const set = (name: string, value: unknown) => { storeRaw(`${PREFS_KEY}:${name}`, String(value)); return Promise.resolve(); };
  const num = (raw: string) => (Number.isFinite(Number(raw)) ? Number(raw) : null);
  return {
    getVolume: () => get("volume", num),
    setVolume: (v) => set("volume", v),
    getMuted: () => get("muted", (raw) => raw === "true"),
    setMuted: (m) => set("muted", m),
    getPlaybackRate: () => get("rate", num),
    setPlaybackRate: (r) => set("rate", r),
    getCaptions: () => Promise.resolve(null),
    setCaptions: () => Promise.resolve(),
    getLang: () => Promise.resolve(null),
    getVideoQuality: () => Promise.resolve(null),
    getAudioGain: () => Promise.resolve(null),
    getTime: () => Promise.resolve(startAt > 0 ? startAt : null),
    setTime: () => Promise.resolve(),
  };
}

/** The video's chapters in the lesson-chapter shape chaptersVtt() takes. */
const asLessonChapters = (chapters: readonly VideoChapter[]) => chapters.map((c, i) => ({ title: c.label, time: c.t, step: i + 1 }));

/**
 * A curated YouTube video through Vidstack's YouTube provider, so it has the same custom
 * controls, keys and theme as our films (.lesson-film in styles/board.css). Vidstack embeds
 * from youtube-nocookie.com (provider `cookies` defaults to false). Mounted only after the
 * learner presses play on YouTubePoster, so nothing loads from YouTube before that.
 */
export function YouTubePlayer({
  video, startAt, onChapterChange, ref,
}: {
  video: YouTubeVideo;
  /** Where to start: the video's `start`, or a chapter the learner picked before loading. */
  startAt: number;
  onChapterChange?: (index: number) => void;
  ref?: Ref<YouTubeHandle>;
}) {
  const { resolvedTheme } = useTheme();
  const storage = useMemo(() => youtubeStorage(startAt), [startAt]);
  const chapters = video.chapters ?? [];

  return (
    <MediaPlayer
      className="lesson-film"
      title={video.title}
      src={`youtube/${video.youtubeId}`}
      playsInline
      autoPlay
      load="eager"
      storage={storage}
      keyTarget="document"
      keyShortcuts={{
        togglePaused: "k Space",
        toggleMuted: "m",
        toggleFullscreen: "f",
        seekBackward: "j J ArrowLeft",
        seekForward: "l L ArrowRight",
        volumeUp: "ArrowUp",
        volumeDown: "ArrowDown",
        speedUp: ">",
        slowDown: "<",
      }}
      data-testid="youtube-player"
    >
      <MediaProvider>
        <YouTubeChapterTrack chapters={chapters} />
      </MediaProvider>
      <DefaultVideoLayout
        icons={defaultLayoutIcons}
        colorScheme={resolvedTheme === "light" ? "light" : "dark"}
        seekStep={5}
        playbackRates={[0.75, 1, 1.25, 1.5, 1.75, 2]}
      />
      <YouTubeBridge chapters={chapters} onChapterChange={onChapterChange} handleRef={ref} />
    </MediaPlayer>
  );
}

function YouTubeChapterTrack({ chapters }: { chapters: readonly VideoChapter[] }) {
  const duration = useMediaState("duration");
  const content = useMemo(() => (duration > 0 && chapters.length ? chaptersVtt(asLessonChapters(chapters), duration) : null), [chapters, duration]);
  if (!content) return null;
  return <Track kind="chapters" type="vtt" content={content} language="en" label="Chapters" default />;
}

function YouTubeBridge({
  chapters, onChapterChange, handleRef,
}: {
  chapters: readonly VideoChapter[];
  onChapterChange?: (index: number) => void;
  handleRef?: Ref<YouTubeHandle>;
}) {
  const currentTime = useMediaState("currentTime");
  const canSeek = useMediaState("canSeek");
  const remote = useMediaRemote();
  const pending = useRef<number | null>(null);
  const index = chapters.length ? videoChapterAt(chapters, currentTime) : -1;

  useEffect(() => { onChapterChange?.(index); }, [index, onChapterChange]);

  useImperativeHandle(handleRef, () => ({
    seek(seconds) {
      if (canSeek) { remote.seek(seconds); remote.play(); }
      else pending.current = seconds;
    },
  }), [canSeek, remote]);

  useEffect(() => {
    if (canSeek && pending.current !== null) {
      remote.seek(pending.current);
      pending.current = null;
    }
  }, [canSeek, remote]);

  return null;
}

/**
 * Click-to-load poster: no request goes to YouTube (not even the thumbnail) until the
 * learner presses play. Same big play button as our films.
 */
export function YouTubePoster({ video, onLoad }: { video: YouTubeVideo; onLoad: () => void }) {
  return (
    <div
      className="relative grid aspect-video w-full overflow-hidden rounded-[var(--radius-lg)] border bg-[#111113] text-[#edeef0]"
      data-testid="youtube-poster"
    >
      <button
        type="button"
        onClick={onLoad}
        className="lesson-film-bigplay"
        aria-label={`Play ${video.title} (loads YouTube)`}
        data-testid="youtube-load"
      >
        <Play aria-hidden="true" className="size-8 translate-x-0.5 fill-current" />
      </button>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 space-y-1 bg-gradient-to-t from-black/60 to-transparent p-5 pt-16">
        <p className="text-lg leading-snug font-semibold">{video.title}</p>
        <p className="text-sm text-[#b0b4ba]">
          {video.channel}
          {video.durationSec ? <> · <span className="font-mono tabular-nums">{formatDuration(video.durationSec)}</span></> : null}
        </p>
        <p className="text-xs text-[#b0b4ba]">Plays from youtube-nocookie.com. Nothing loads from YouTube until you press play.</p>
      </div>
    </div>
  );
}
