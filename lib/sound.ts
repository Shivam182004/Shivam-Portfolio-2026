"use client";

import { useCallback, useSyncExternalStore } from "react";

// Click sound: "click1" from Kenney's UI Audio pack (CC0), https://kenney.nl/assets/ui-audio
const CLICK_SRC = "/sounds/click.mp3";
const MUTE_KEY = "sound-muted";
const MUTE_EVENT = "sound-muted-change";

let ctx: AudioContext | null = null;
let clickBuffer: AudioBuffer | null = null;
let loading: Promise<void> | null = null;

export function isMuted() {
  try {
    return window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

function setMutedValue(next: boolean) {
  try {
    window.localStorage.setItem(MUTE_KEY, next ? "1" : "0");
  } catch {
    // storage unavailable: the change still applies for this page via the event
  }
  window.dispatchEvent(new Event(MUTE_EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener(MUTE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(MUTE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useMuted() {
  const muted = useSyncExternalStore(subscribe, isMuted, () => false);
  const setMuted = useCallback((next: boolean) => setMutedValue(next), []);
  return [muted, setMuted] as const;
}

function getContext() {
  if (!ctx) {
    const Ctor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  return ctx;
}

let rawClick: Promise<ArrayBuffer> | null = null;

/** Download the sample ahead of time (no audio context needed yet). */
export function preloadClick() {
  rawClick ??= fetch(CLICK_SRC).then((res) => res.arrayBuffer());
  rawClick.catch(() => {
    rawClick = null;
  });
}

/** Create the audio context and decode the sample. Call from a user gesture. */
export function primeClick() {
  const ac = getContext();
  if (!ac) return;
  if (ac.state === "suspended") void ac.resume();
  if (!loading && !clickBuffer) {
    preloadClick();
    loading = rawClick!
      .then((data) => ac.decodeAudioData(data))
      .then((buffer) => {
        clickBuffer = buffer;
      })
      .catch(() => {
        loading = null;
      });
  }
}

export function playClick() {
  if (isMuted()) return;
  primeClick();
  if (!ctx) return;
  const ac = ctx;
  const play = () => {
    if (!clickBuffer) return;
    const source = ac.createBufferSource();
    source.buffer = clickBuffer;
    const gain = ac.createGain();
    gain.gain.value = 0.6;
    source.connect(gain).connect(ac.destination);
    source.start();
  };
  if (clickBuffer) play();
  else void loading?.then(play); // very first click: wait for decoding
}
