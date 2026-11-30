"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentPropsWithRef } from "react";
import { loadYouTubeApi, YT_STATE } from "@/lib/youtube";
import type { YTPlayer } from "@/lib/youtube";

const REEL_SPOKES = [0, 60, 120, 180, 240, 300] as const;
const TAPE_WINDOW_DIVIDERS = [0, 1, 2, 3, 4] as const;
const MIN_REWIND_DURATION = 220;
const MAX_REWIND_DURATION = 1000;
const DEFAULT_VOLUME = 0.78;
const CASSETTE_TEXTURE =
  "url(\"data:image/svg+xml,%3Csvg width='180' height='180' viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.92' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
const BUTTON_CLASSES =
  "grid aspect-square cursor-pointer place-items-center rounded-full border text-[#fdfdfc] transition-[background-color,opacity,transform] duration-150 ease-out active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 motion-reduce:duration-[0.01ms]";

export type CassettePlayerProps = Omit<ComponentPropsWithRef<"div">, "children"> & {
  artist?: string;
  /** YouTube video id; the video itself stays hidden and only its audio is used. */
  videoId: string;
  catalogueNumber?: string;
  initialVolume?: number;
  loop?: boolean;
  /** Silences both the song and the click sounds. */
  muted: boolean;
  onMutedChange: (muted: boolean) => void;
  onPlaybackChange?: (isPlaying: boolean) => void;
  sideLabel?: string;
  trackTitle: string;
};

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

function easeInOutCubic(p: number) {
  return p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function clampVolume(v: number) {
  return Number.isFinite(v) ? Math.min(Math.max(v, 0), 1) : DEFAULT_VOLUME;
}

const Icon = ({ children }: { children: React.ReactNode }) => (
  <svg aria-hidden width="17" height="17" viewBox="0 0 24 24" fill="currentColor" focusable={false}>
    {children}
  </svg>
);
const PlayGlyph = () => (
  <Icon>
    <path d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.6-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6Z" />
  </Icon>
);
const PauseGlyph = () => (
  <Icon>
    <rect x="6.5" y="5" width="4" height="14" rx="1.2" />
    <rect x="13.5" y="5" width="4" height="14" rx="1.2" />
  </Icon>
);
const RewindGlyph = () => (
  <Icon>
    <path d="M12 5a7 7 0 1 1-6.6 9.3 1 1 0 0 1 1.9-.6A5 5 0 1 0 8 8.6l1.4 1.4a.7.7 0 0 1-.5 1.2H4.7a.7.7 0 0 1-.7-.7V6.3a.7.7 0 0 1 1.2-.5l1.4 1.4A7 7 0 0 1 12 5Z" />
  </Icon>
);
const SpeakerGlyph = ({ muted }: { muted: boolean }) => (
  <Icon>
    <path d="M4 9.5v5a1 1 0 0 0 1 1h2.6l4.3 3.4a.8.8 0 0 0 1.3-.6V5.7a.8.8 0 0 0-1.3-.6L7.6 8.5H5a1 1 0 0 0-1 1Z" />
    {muted ? (
      <path d="m16.2 9.2 4.6 5.6m0-5.6-4.6 5.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    ) : (
      <path d="M16.3 9.1a4 4 0 0 1 0 5.8m2.4-8.2a7.4 7.4 0 0 1 0 10.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    )}
  </Icon>
);

function Reel({ className }: { className: string }) {
  return (
    <div className={cx("absolute top-1/2 z-3 aspect-square w-[78cqh] -translate-x-1/2 -translate-y-1/2", className)}>
      <svg
        aria-hidden
        className="absolute inset-0 origin-center rotate-(--reel-rotation) rounded-full will-change-transform motion-reduce:rotate-0!"
        viewBox="0 0 100 100"
      >
        <circle fill="#f5f0e6" cx="50" cy="50" r="48" />
        {REEL_SPOKES.map((deg) => (
          <path
            key={deg}
            d="M46 3h8v9a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z"
            fill="#1b1a18"
            stroke="#11100f"
            strokeWidth="1.25"
            strokeLinejoin="round"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
        <circle fill="none" stroke="#1b1a18" strokeWidth="3" cx="50" cy="50" r="48" />
      </svg>
    </div>
  );
}

function Screw({ className }: { className: string }) {
  const slot =
    "absolute top-1/2 right-[18%] left-[18%] h-[14%] -translate-y-1/2 rounded-full bg-[#1d1d1b] shadow-[inset_0_1px_1px_rgba(0,0,0,0.82),0_1px_rgba(255,255,255,0.1)]";
  return (
    <div
      aria-hidden
      className={cx(
        "absolute z-3 aspect-square w-[3.3%] rounded-full border border-[#060606] bg-[radial-gradient(circle_at_36%_30%,#5f5f5c,#30302e_48%,#171716_78%)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.26),0_1px_1px_rgba(0,0,0,0.38)]",
        className,
      )}
    >
      <span className={cx(slot, "rotate-45")} />
      <span className={cx(slot, "-rotate-45")} />
    </div>
  );
}

export function CassettePlayer({
  artist,
  videoId,
  catalogueNumber = "LOOP",
  className,
  initialVolume = DEFAULT_VOLUME,
  loop = true,
  muted,
  onMutedChange,
  onPlaybackChange,
  sideLabel = "Side A",
  trackTitle,
  ...rest
}: CassettePlayerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const cassetteRef = useRef<HTMLDivElement>(null);
  const durationRef = useRef(0);
  const isPlayingRef = useRef(false);
  const loopRef = useRef(loop);
  const rewindRef = useRef<number | null>(null);
  const resumeAfterRewindRef = useRef(false);
  const resumeAfterScrubRef = useRef(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const volume = clampVolume(initialVolume);

  useEffect(() => {
    loopRef.current = loop;
  }, [loop]);

  const updateVisuals = useCallback((time: number) => {
    const el = cassetteRef.current;
    if (!el) return;
    const total = durationRef.current;
    const progress = total > 0 ? Math.min(Math.max(time / total, 0), 1) : 0;
    el.style.setProperty("--reel-rotation", `${(time * 300) % 360}deg`);
    el.style.setProperty("--left-tape-scale", `${1 - progress * 0.4}`);
    el.style.setProperty("--right-tape-scale", `${0.6 + progress * 0.4}`);
  }, []);

  const setPlaying = useCallback(
    (next: boolean) => {
      if (isPlayingRef.current === next) return;
      isPlayingRef.current = next;
      setIsPlaying(next);
      onPlaybackChange?.(next);
    },
    [onPlaybackChange],
  );

  const syncDuration = useCallback(() => {
    const player = playerRef.current;
    const next = player ? player.getDuration() : 0;
    if (Number.isFinite(next) && next > 0 && next !== durationRef.current) {
      durationRef.current = next;
      setDuration(next);
    }
  }, []);

  // Create the hidden YouTube player
  useEffect(() => {
    let cancelled = false;
    let player: YTPlayer | null = null;

    loadYouTubeApi()
      .then((YT) => {
        const host = hostRef.current;
        if (cancelled || !host) return;
        const mount = document.createElement("div");
        host.appendChild(mount);
        player = new YT.Player(mount, {
          width: "200",
          height: "200",
          videoId,
          playerVars: {
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (e) => {
              if (cancelled) return;
              playerRef.current = e.target;
              e.target.setVolume(Math.round(volume * 100));
              setReady(true);
              syncDuration();
            },
            onStateChange: (e) => {
              if (cancelled) return;
              if (e.data === YT_STATE.playing) {
                setPlaying(true);
                setError(null);
                syncDuration();
              } else if (e.data === YT_STATE.paused) {
                setPlaying(false);
              } else if (e.data === YT_STATE.ended) {
                if (loopRef.current) {
                  e.target.seekTo(0, true);
                  e.target.playVideo();
                } else {
                  setPlaying(false);
                }
              } else if (e.data === YT_STATE.cued) {
                syncDuration();
              }
            },
            onError: () => setError("This track could not be loaded from YouTube."),
          },
        });
      })
      .catch(() => {
        if (!cancelled) setError("The YouTube player could not be loaded.");
      });

    return () => {
      cancelled = true;
      playerRef.current = null;
      setReady(false);
      player?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player) return;
    if (muted) player.mute();
    else player.unMute();
  }, [muted, ready]);

  // The duration is only known once YouTube has loaded the video metadata
  useEffect(() => {
    if (!ready || duration > 0) return;
    const id = window.setInterval(syncDuration, 400);
    return () => window.clearInterval(id);
  }, [ready, duration, syncDuration]);

  // Smooth reel spin and progress while playing
  useEffect(() => {
    if (!isPlaying) return;
    let frame = 0;
    const tick = () => {
      const player = playerRef.current;
      if (player) {
        const t = player.getCurrentTime();
        updateVisuals(t);
        setCurrentTime(t);
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [isPlaying, updateVisuals]);

  useEffect(
    () => () => {
      if (rewindRef.current !== null) window.cancelAnimationFrame(rewindRef.current);
    },
    [],
  );

  function cancelRewind() {
    if (rewindRef.current === null) return;
    window.cancelAnimationFrame(rewindRef.current);
    rewindRef.current = null;
    resumeAfterRewindRef.current = false;
    playerRef.current?.seekTo(currentTime, true);
    updateVisuals(currentTime);
  }

  function togglePlayback() {
    const player = playerRef.current;
    if (!player) return;
    cancelRewind();
    const state = player.getPlayerState();
    if (state === YT_STATE.playing || state === YT_STATE.buffering) player.pauseVideo();
    else player.playVideo();
  }

  function restart() {
    const player = playerRef.current;
    if (!player) return;

    if (rewindRef.current !== null) window.cancelAnimationFrame(rewindRef.current);
    resumeAfterRewindRef.current = resumeAfterRewindRef.current || isPlayingRef.current;
    if (isPlayingRef.current) player.pauseVideo();

    const from = currentTime;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finish = () => {
      rewindRef.current = null;
      player.seekTo(0, true);
      setCurrentTime(0);
      updateVisuals(0);
      const resume = resumeAfterRewindRef.current;
      resumeAfterRewindRef.current = false;
      if (resume) player.playVideo();
    };

    if (from <= 0 || reduceMotion) {
      finish();
      return;
    }

    const distance = duration > 0 ? Math.min(Math.max(from / duration, 0), 1) : 1;
    const rewindMs = MIN_REWIND_DURATION + (MAX_REWIND_DURATION - MIN_REWIND_DURATION) * distance;
    const startedAt = performance.now();

    const step = (now: number) => {
      const linear = Math.min((now - startedAt) / rewindMs, 1);
      const t = from * (1 - easeInOutCubic(linear));
      updateVisuals(t);
      setCurrentTime(t);
      if (linear < 1) {
        rewindRef.current = window.requestAnimationFrame(step);
        return;
      }
      finish();
    };
    rewindRef.current = window.requestAnimationFrame(step);
  }

  function seek(next: number) {
    const player = playerRef.current;
    if (!player) return;
    cancelRewind();
    const t = Math.min(Math.max(next, 0), durationRef.current);
    player.seekTo(t, false);
    setCurrentTime(t);
    updateVisuals(t);
  }

  function startScrubbing() {
    const player = playerRef.current;
    if (!player) return;
    cancelRewind();
    resumeAfterScrubRef.current = isPlayingRef.current;
    if (isPlayingRef.current) player.pauseVideo();
  }

  function finishScrubbing() {
    const player = playerRef.current;
    const resume = resumeAfterScrubRef.current;
    resumeAfterScrubRef.current = false;
    if (!player) return;
    player.seekTo(currentTime, true);
    if (resume) player.playVideo();
  }

  function toggleMute() {
    onMutedChange(!muted);
  }

  const progressPct = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

  return (
    <div
      aria-label={`${trackTitle} audio player`}
      role="group"
      {...rest}
      className={cx(
        "w-full [--label-bg:#fbf7ee] [--label-border:rgba(251,247,238,0.5)] [--label-catalogue:rgba(31,29,26,0.7)] [--label-ink:#1f1d1a] [--label-kicker:rgba(31,29,26,0.85)] [container-type:inline-size]",
        className,
      )}
    >
      {/* Off-screen host for the YouTube player; the cassette is the only UI. */}
      <div
        aria-hidden
        className="pointer-events-none fixed top-0 -left-[9999px] size-[200px] overflow-hidden opacity-0"
        ref={hostRef}
      />

      <div
        className="relative aspect-[1.58] w-full overflow-hidden rounded-[18px] border border-[#050505] bg-[linear-gradient(165deg,#373735_0%,#20201f_52%,#0e0e0d_100%)] shadow-[0_28px_48px_rgba(70,44,10,0.28),0_8px_16px_rgba(70,44,10,0.18),inset_0_2px_1px_rgba(255,255,255,0.2),inset_0_-3px_3px_rgba(0,0,0,0.74)] [--left-tape-scale:1] [--reel-rotation:0deg] [--right-tape-scale:0.6]"
        ref={cassetteRef}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-1.5 rounded-[13px] border border-white/12 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.62)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 mix-blend-multiply"
          style={{ backgroundImage: CASSETTE_TEXTURE }}
        />
        <Screw className="top-[4%] left-[2.53%]" />
        <Screw className="top-[4%] right-[2.53%]" />
        <Screw className="bottom-[4%] left-[2.53%]" />
        <Screw className="right-[2.53%] bottom-[4%]" />

        <div className="absolute top-[9.5%] right-[8.5%] bottom-[24%] left-[8.5%] z-1 overflow-clip rounded-[9px] border-4 border-transparent bg-(--label-bg) text-(--label-ink) shadow-[inset_0_0_12px_rgba(92,74,49,0.12)] [container-type:inline-size] [overflow-clip-margin:border-box]">
          <div className="relative z-2 mx-4 mt-4 flex items-stretch justify-between">
            <div className="grid min-w-0 content-between gap-y-2">
              <span className="truncate font-mono text-[clamp(8px,2.5cqw,11px)] font-bold uppercase leading-none tracking-[0.12em] text-(--label-kicker)">
                {artist ?? "On repeat"}
              </span>
              <span className="block truncate font-display text-[clamp(12px,4.6cqw,20px)] font-semibold leading-none tracking-[-0.04em]">
                {trackTitle}
              </span>
            </div>

            <div className="ml-2 grid shrink-0 content-between justify-items-end gap-y-2 font-mono font-bold uppercase leading-none">
              <span className="rounded-full border border-(--label-ink) bg-(--label-ink) px-[7px] py-1 text-[clamp(8px,2.5cqw,11px)] tracking-[0.08em] text-(--label-bg)">
                {sideLabel}
              </span>
              <span className="text-[clamp(7px,2.2cqw,10px)] tracking-[0.08em] text-(--label-catalogue)">
                {catalogueNumber}
              </span>
            </div>
          </div>

          <div className="relative mt-4 h-[34%]">
            <div aria-hidden className="absolute -inset-x-1 top-1/2 grid h-[58%] -translate-y-1/2 grid-rows-3 gap-y-1">
              <span className="bg-accent" />
              <span className="bg-[#f4b73f]" />
              <span className="bg-[#5aa9d6]" />
            </div>

            <div className="absolute inset-x-[17.5%] inset-y-0 z-3 overflow-hidden rounded-full bg-[#1b1a18] bg-[linear-gradient(rgba(255,255,255,0.13),transparent_45%)] shadow-[0_0_0_4px_var(--label-border),inset_0_3px_8px_rgba(0,0,0,0.58)] [container-type:size]">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-25 mix-blend-multiply"
                style={{ backgroundImage: CASSETTE_TEXTURE }}
              />
              <div
                aria-hidden
                className="absolute top-[12%] right-[28%] bottom-[12%] left-[28%] z-2 flex items-center justify-evenly overflow-hidden rounded-[3px] border-2 border-[#11100f] bg-[#393631] bg-[linear-gradient(to_bottom,rgba(255,255,255,0.1),transparent_42%)] shadow-[inset_0_3px_6px_rgba(0,0,0,0.72),0_0_0_2px_rgba(255,255,255,0.08)]"
              >
                <span className="absolute top-1/2 left-[calc(50cqh-28cqw)] aspect-square h-[360%] -translate-x-1/2 -translate-y-1/2 scale-(--left-tape-scale) rounded-full border border-[#0d0a08] bg-[repeating-radial-gradient(circle,#050505_0_2px,#171717_2px_4px)] shadow-[inset_0_0_5px_rgba(0,0,0,0.7),0_1px_2px_rgba(0,0,0,0.5)] will-change-transform" />
                <span className="absolute top-1/2 left-[calc(72cqw-50cqh)] aspect-square h-[360%] -translate-x-1/2 -translate-y-1/2 scale-(--right-tape-scale) rounded-full border border-[#0d0a08] bg-[repeating-radial-gradient(circle,#050505_0_2px,#171717_2px_4px)] shadow-[inset_0_0_5px_rgba(0,0,0,0.7),0_1px_2px_rgba(0,0,0,0.5)] will-change-transform" />
                {TAPE_WINDOW_DIVIDERS.map((d) => (
                  <span className="relative z-1 h-[42%] w-0.5 bg-[rgba(224,215,195,0.28)]" key={d} />
                ))}
              </div>
              <Reel className="left-[50cqh]" />
              <Reel className="left-[calc(100%-50cqh)]" />
            </div>
          </div>

          <div className="absolute right-4 bottom-3 left-4 z-5 grid gap-y-0.5">
            <input
              aria-label={`Seek through ${trackTitle}`}
              aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
              className="tape-range"
              disabled={duration <= 0}
              max={Math.max(duration, 0.01)}
              min={0}
              onChange={(e) => seek(Number(e.target.value))}
              onKeyUp={finishScrubbing}
              onPointerCancel={finishScrubbing}
              onPointerDown={startScrubbing}
              onPointerUp={finishScrubbing}
              step={0.01}
              style={{ "--p": `${progressPct}%` } as React.CSSProperties}
              type="range"
              value={Math.min(currentTime, Math.max(duration, 0.01))}
            />
            <div className="flex items-baseline justify-between font-sans text-xs leading-4 tabular-nums">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute -inset-1 z-10 rounded-[inherit] border-4 border-(--label-border)"
          />
        </div>

        <div className="absolute right-[27%] bottom-[3.5%] left-[27%] z-4 grid h-[16%] grid-cols-[1fr_auto_1fr] place-items-center gap-x-[clamp(6px,1.5cqw,10px)] bg-[color-mix(in_srgb,#63635e_20%,transparent)] px-[12%] shadow-[inset_0_3px_8px_rgba(0,0,0,0.5)] [clip-path:polygon(13%_0,87%_0,100%_100%,0_100%)]">
          <button
            aria-label="Restart track"
            className={cx(
              BUTTON_CLASSES,
              "w-[clamp(24px,6.5cqw,32px)] border-[#82827c] bg-[#63635e] shadow-[0_2px_5px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-[#7c7b74]",
            )}
            disabled={currentTime <= 0}
            onClick={restart}
            type="button"
          >
            <RewindGlyph />
          </button>
          <button
            aria-label={isPlaying ? `Pause ${trackTitle}` : `Play ${trackTitle}`}
            className={cx(
              BUTTON_CLASSES,
              "w-[clamp(30px,8.2cqw,43px)] border-[#bcbbb5]/50 bg-[#8d8d86] shadow-[0_3px_8px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-[#82827c]",
            )}
            onClick={togglePlayback}
            type="button"
          >
            {isPlaying ? <PauseGlyph /> : <PlayGlyph />}
          </button>
          <button
            aria-label={muted ? "Unmute" : "Mute"}
            className={cx(
              BUTTON_CLASSES,
              "w-[clamp(24px,6.5cqw,32px)] border-[#82827c] bg-[#63635e] shadow-[0_2px_5px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-[#7c7b74]",
            )}
            onClick={toggleMute}
            type="button"
          >
            <SpeakerGlyph muted={muted} />
          </button>
        </div>
      </div>

      {error ? (
        <p className="mt-3 text-center text-sm text-accent-deep" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
