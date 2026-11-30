"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CassettePlayer } from "./CassettePlayer";
import { favouriteSong } from "@/lib/content";
import { useMuted } from "@/lib/sound";

export default function NowLooping() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [muted, setMuted] = useMuted();
  const rootRef = useRef<HTMLDivElement>(null);
  const cardId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative flex items-center gap-2">
      <button
        type="button"
        aria-label={muted ? "Turn sound on" : "Turn sound off"}
        aria-pressed={!muted}
        title={muted ? "Sound off" : "Sound on"}
        onClick={() => setMuted(!muted)}
        className="icon-btn h-10 w-10 shrink-0"
      >
        <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" focusable={false}>
          <path d="M4 9.5v5h3l4.5 3.6V5.9L7 9.5H4Z" fill="currentColor" stroke="none" />
          {muted ? <path d="m16 9.5 5 5m0-5-5 5" /> : <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.3a8 8 0 0 1 0 11.4" />}
        </svg>
      </button>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={cardId}
        onClick={() => {
          setLoaded(true);
          setOpen((o) => !o);
        }}
        className="group flex h-10 max-w-[240px] cursor-pointer items-center gap-2.5 rounded-full border border-ink/10 bg-paper-hi/85 py-1 pl-3 pr-4 text-left shadow-[0_1px_0_#fff_inset,0_10px_24px_-12px_rgba(70,44,10,0.4)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_1px_0_#fff_inset,0_14px_26px_-12px_rgba(70,44,10,0.45)] aria-expanded:border-accent"
      >
        <span className="eq" data-playing={playing || undefined} aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-accent-deep">
            {playing ? "Now looping" : "On repeat"}
          </span>
          <span className="hidden max-w-[150px] truncate text-[13px] font-medium sm:block">{favouriteSong.title}</span>
        </span>
        <span className="sr-only">{open ? "Hide cassette player" : "Show cassette player"}</span>
      </button>

      {/* Kept mounted so the song keeps playing while the card is hidden */}
      <div
        id={cardId}
        className={`absolute right-0 top-[calc(100%+12px)] z-30 w-[min(340px,calc(100vw-2.5rem))] origin-top-right transition-[opacity,transform,visibility] duration-300 ease-out motion-reduce:duration-[0.01ms] ${
          open ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-1 scale-95 opacity-0"
        }`}
      >
        {loaded && (
          <CassettePlayer
            artist={favouriteSong.artist}
            videoId={favouriteSong.youtubeId}
            trackTitle={favouriteSong.title}
            muted={muted}
            onMutedChange={setMuted}
            onPlaybackChange={setPlaying}
          />
        )}
      </div>
    </div>
  );
}
