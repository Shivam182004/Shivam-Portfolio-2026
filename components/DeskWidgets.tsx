"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { nowCard, techQuotes } from "@/lib/content";

type Clock = { time: string; hours: number; diffMinutes: number };

function partsIn(date: Date, timeZone?: string) {
  const parts = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "numeric", hourCycle: "h23", timeZone }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { hour: get("hour"), minute: get("minute") };
}

function readClock(timeZone: string): Clock {
  const now = new Date();
  let zone: string | undefined = timeZone;
  try {
    partsIn(now, zone);
  } catch {
    zone = undefined;
  }
  const mine = partsIn(now, zone);
  const yours = partsIn(now);
  // Minutes between the two wall clocks, folded into -12h..+12h
  let diff = mine.hour * 60 + mine.minute - (yours.hour * 60 + yours.minute);
  if (diff > 720) diff -= 1440;
  if (diff <= -720) diff += 1440;
  const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: zone }).format(now);
  return { time, hours: mine.hour + mine.minute / 60, diffMinutes: diff };
}

function useClock(timeZone: string) {
  const [clock, setClock] = useState<Clock | null>(null);

  useEffect(() => {
    const tick = () => setClock(readClock(timeZone));
    tick();
    const id = window.setInterval(tick, 10_000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  return clock;
}

function vibeFor(hours: number) {
  if (hours < 5) return "Should be asleep";
  if (hours < 9) return "Early-bird hours";
  if (hours < 12) return "Deep-work hours";
  if (hours < 14) return "Lunch break";
  if (hours < 18) return "Building time";
  if (hours < 22) return "Winding down";
  return "Night-owl hours";
}

function offsetLabel(diffMinutes: number) {
  if (diffMinutes === 0) return "Same time zone as you";
  const abs = Math.abs(diffMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const span = [h ? `${h}h` : "", m ? `${m}m` : ""].filter(Boolean).join(" ");
  return diffMinutes > 0 ? `${span} ahead of you` : `${span} behind you`;
}

const SunIcon = () => (
  <svg aria-hidden width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
  </svg>
);
const MoonIcon = () => (
  <svg aria-hidden width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a.7.7 0 0 0-.9-.9A9.5 9.5 0 1 0 21.4 15.5a.7.7 0 0 0-.9-.9Z" />
  </svg>
);

function QuoteNote({ enter, reduced }: { enter: object; reduced: boolean }) {
  const [index, setIndex] = useState<number | null>(null);

  // Picked after mount so server and client markup match
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setIndex(Math.floor(Math.random() * techQuotes.length)));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const shuffle = useCallback(() => {
    setIndex((current) => {
      let next = Math.floor(Math.random() * techQuotes.length);
      if (current !== null && techQuotes.length > 1) {
        while (next === current) next = Math.floor(Math.random() * techQuotes.length);
      }
      return next;
    });
  }, []);

  const quote = index === null ? null : techQuotes[index];

  return (
    <motion.button
      type="button"
      onClick={shuffle}
      aria-label="Show another quote"
      {...enter}
      className="group relative hidden min-h-[196px] -rotate-2 [@media(min-height:800px)]:block cursor-pointer rounded-[6px] bg-[#fff6c9] px-5 pb-5 pt-6 text-left shadow-[0_18px_32px_-18px_rgba(70,44,10,0.45),0_2px_0_rgba(255,255,255,0.7)_inset] transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1 hover:rotate-0 active:scale-[0.98]"
    >
      <span
        aria-hidden
        className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-2 bg-accent/35 backdrop-blur-[1px]"
      />
      <span className="font-hand text-[24px] leading-none text-accent-deep">Note to self</span>
      <AnimatePresence mode="wait" initial={false}>
        {quote && (
          <motion.span
            key={index}
            className="mt-3 block"
            initial={reduced ? false : { opacity: 0, y: 10, rotate: 1.5 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10, rotate: -1.5 }}
            transition={{ duration: reduced ? 0.01 : 0.28, ease: "easeOut" }}
          >
            <span className="block font-display text-[17px] font-medium leading-snug tracking-[-0.01em] text-balance">
              &ldquo;{quote.text}&rdquo;
            </span>
            <span className="mt-3 block text-[11px] font-semibold uppercase tracking-[.12em] text-muted">
              — {quote.author}
            </span>
          </motion.span>
        )}
      </AnimatePresence>
      <span
        aria-hidden
        className="absolute bottom-3 right-4 font-hand text-[17px] leading-none text-ink/35 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      >
        tap for another
      </span>
    </motion.button>
  );
}

/** Two small "desk" cards to the right of the robot. They step aside while a panel is open. */
export function DeskWidgets({ hidden, reduced }: { hidden: boolean; reduced: boolean }) {
  const [entered, setEntered] = useState(false);
  const day = useClock(nowCard.timeZone);
  const time = day?.time ?? null;
  const [clock, meridiem] = time ? [time.slice(0, -3), time.slice(-2)] : ["--:--", ""];
  // The staggered intro delay only applies on first load, not when a panel closes
  useEffect(() => {
    const id = window.setTimeout(() => setEntered(true), 2800);
    return () => window.clearTimeout(id);
  }, []);

  const enter = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, y: 18 },
    animate: { opacity: hidden ? 0 : 1, y: 0 },
    transition: reduced ? { duration: 0.01 } : { type: "spring" as const, stiffness: 120, damping: 20, delay: hidden || entered ? 0 : delay },
  });

  return (
    <aside
      aria-label="About me, right now"
      className={`absolute right-8 top-[116px] z-20 hidden w-[240px] flex-col gap-5 xl:flex 2xl:right-[9%] ${hidden ? "pointer-events-none" : ""}`}
    >
      <motion.div {...enter(1.2)} className="glass rounded-[26px] p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[.14em] text-muted">Local time · {nowCard.place}</p>
        <p className="mt-1.5 font-display text-[44px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
          {clock}
          <span className="ml-1.5 text-[16px] font-medium tracking-normal text-muted">{meridiem}</span>
        </p>
        <div className="mt-4" aria-hidden>
          <div className="relative h-1.5 rounded-full bg-[linear-gradient(to_right,#2d3b6b_0%,#2d3b6b_20%,#f6b26b_29%,#ffe08a_50%,#f6b26b_71%,#2d3b6b_80%,#2d3b6b_100%)]">
            {day && (
              <span
                className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-ink shadow-[0_2px_6px_rgba(31,29,26,0.35)] transition-[left] duration-1000 ease-out"
                style={{ left: `${(day.hours / 24) * 100}%` }}
              />
            )}
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] font-medium uppercase tracking-[.1em] text-muted/80">
            <span>12a</span>
            <span>12p</span>
            <span>12a</span>
          </div>
        </div>
        {day ? (
          <div className="mt-2.5 space-y-0.5 text-[13px]">
            <p className="flex items-center gap-1.5 font-medium">
              <span className="text-accent-deep">{day.hours >= 6 && day.hours < 19 ? <SunIcon /> : <MoonIcon />}</span>
              {vibeFor(day.hours)}
            </p>
            <p className="text-muted">{offsetLabel(day.diffMinutes)}</p>
          </div>
        ) : (
          <div className="mt-2.5 h-[38px]" />
        )}
      </motion.div>

      <QuoteNote enter={enter(1.4)} reduced={reduced} />
    </aside>
  );
}

/** A handwritten nudge toward the dock. Fades away as soon as someone uses it. */
export function DockHint({ reduced }: { reduced: boolean }) {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const onUse = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("[data-hub-id]")) setSeen(true);
    };
    document.addEventListener("pointerover", onUse);
    document.addEventListener("focusin", onUse);
    return () => {
      document.removeEventListener("pointerover", onUse);
      document.removeEventListener("focusin", onUse);
    };
  }, []);

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute left-[112px] top-[124px] z-10 hidden -rotate-6 items-start gap-1 xl:flex"
      initial={reduced ? false : { opacity: 0, x: -10 }}
      animate={{ opacity: seen ? 0 : 1, x: seen ? -10 : 0 }}
      transition={reduced ? { duration: 0.01 } : { duration: 0.6, delay: seen ? 0 : 2.2 }}
    >
      <svg width="46" height="38" viewBox="0 0 46 38" fill="none" className="mt-3 text-ink/55">
        <path d="M43 6C30 2 14 6 6 27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M5 18l1 10 10-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="font-hand text-[24px] leading-none text-ink/70">hover the dock</span>
    </motion.div>
  );
}
