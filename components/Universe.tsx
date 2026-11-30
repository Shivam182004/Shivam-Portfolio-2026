"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import MascotStage from "./mascot/MascotStage";
import type { LookTarget, Mood } from "./mascot/Mascot3D";
import { Dock, MobileRow } from "./Dock";
import { DeskWidgets, DockHint } from "./DeskWidgets";
import { ChatBot } from "./ChatBot";
import Popup from "./Popup";
import NowLooping from "./NowLooping";
import WorkPanel from "./panels/WorkPanel";
import ProjectsPanel from "./panels/ProjectsPanel";
import CommunityPanel from "./panels/CommunityPanel";
import SkillsPanel from "./panels/SkillsPanel";
import GithubPanel from "./panels/GithubPanel";
import AboutPanel from "./panels/AboutPanel";
import JourneyPanel from "./panels/JourneyPanel";
import ContactPanel from "./panels/ContactPanel";
import { site } from "@/lib/content";
import type { PanelId } from "@/lib/content";
import { IDLE_HUB, computePlacement } from "@/lib/placement";
import type { Placement } from "@/lib/placement";

const panelWidth: Record<PanelId, number> = {
  work: 660,
  projects: 480,
  community: 580,
  skills: 480,
  github: 480,
  about: 460,
  journey: 640,
  contact: 500,
};

// Half-width the robot needs on screen when a panel is open (the dock lives to its left)
const DOCK_HUB_HALF = 215;

type OpenState = { id: PanelId; trigger: HTMLElement | null; placement: Placement };

export default function Universe() {
  const reduced = !!useReducedMotion();
  const [open, setOpen] = useState<OpenState | null>(null);
  const [mood, setMood] = useState<Mood>("idle");

  const rootRef = useRef<HTMLDivElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);
  const mascotRef = useRef<HTMLDivElement>(null);
  const look = useRef<LookTarget>({ x: 0, y: 0, hover: false });
  const moodTimer = useRef<number | undefined>(undefined);
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const react = useCallback((m: Mood, ms: number) => {
    setMood(m);
    window.clearTimeout(moodTimer.current);
    moodTimer.current = window.setTimeout(() => setMood("idle"), ms);
  }, []);

  useEffect(() => () => window.clearTimeout(moodTimer.current), []);

  const placementFor = useCallback((id: PanelId): Placement => {
    const region = regionRef.current;
    const root = rootRef.current;
    if (!region || !root) return { mode: "sheet", hub: IDLE_HUB };
    const rootTop = root.getBoundingClientRect().top;
    const regionBox = { left: region.offsetLeft, top: rootTop + region.offsetTop, width: region.offsetWidth, height: region.offsetHeight };

    // The dock sits on the left edge, so panels always open to the right of the robot,
    // level with the clicked icon.
    const button = Array.from(document.querySelectorAll<HTMLElement>(`[data-hub-id="${id}"]`)).find((b) => b.offsetParent !== null);
    const rect = button?.getBoundingClientRect();
    const regionCenterY = regionBox.top + regionBox.height / 2;
    const iconY = rect ? rect.top + rect.height / 2 : regionCenterY;
    return computePlacement({
      vw: window.innerWidth,
      vh: window.innerHeight,
      region: regionBox,
      rx: DOCK_HUB_HALF,
      icon: { x: regionBox.width / 2, y: regionBox.height / 2 + (iconY - regionCenterY) / 0.86 },
      panelWidth: panelWidth[id],
    });
  }, []);

  const close = useCallback((restoreFocus = true) => {
    const current = openRef.current;
    if (!current) return;
    setOpen(null);
    if (restoreFocus) current.trigger?.focus({ preventScroll: true });
  }, []);

  const openPanel = useCallback(
    (id: PanelId, trigger: HTMLElement | null) => {
      if (openRef.current?.id === id) {
        close();
        return;
      }
      setOpen({ id, trigger, placement: placementFor(id) });
      if (id === "contact") react("celebrate", 2600);
      if (window.innerWidth < 768) window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    },
    [close, placementFor, react, reduced],
  );

  const openFromCta = useCallback(
    (id: PanelId) => {
      const buttons = Array.from(document.querySelectorAll<HTMLElement>(`[data-hub-id="${id}"]`));
      const visible = buttons.find((b) => b.offsetParent !== null) ?? null;
      openPanel(id, visible);
    },
    [openPanel],
  );

  // Esc, outside click, resize
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && openRef.current) close();
    };
    const onDown = (e: PointerEvent) => {
      if (!openRef.current) return;
      if ((e.target as Element).closest("[data-popup],[data-hub-id]")) return;
      close(false);
    };
    const onResize = () => setOpen((o) => (o ? { ...o, placement: placementFor(o.id) } : o));
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", onResize);
    };
  }, [close, placementFor]);

  // Head follows the cursor
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || look.current.hover) return;
      const rect = mascotRef.current?.getBoundingClientRect();
      if (!rect) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.4;
      look.current.x = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth / 2)));
      look.current.y = Math.max(-1, Math.min(1, -(e.clientY - cy) / (window.innerHeight / 2)));
    };
    const onLeave = () => {
      look.current.x = 0;
      look.current.y = 0;
    };
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const onHover = useCallback((id: PanelId | null) => {
    if (!id) {
      look.current.hover = false;
      return;
    }
    const button = Array.from(document.querySelectorAll<HTMLElement>(`[data-hub-id="${id}"]`)).find((b) => b.offsetParent !== null);
    const mascot = mascotRef.current?.getBoundingClientRect();
    if (!button || !mascot) return;
    const rect = button.getBoundingClientRect();
    const dx = rect.left + rect.width / 2 - (mascot.left + mascot.width / 2);
    const dy = rect.top + rect.height / 2 - (mascot.top + mascot.height * 0.4);
    look.current = {
      x: Math.max(-1, Math.min(1, dx / (window.innerWidth / 2))),
      y: Math.max(-1, Math.min(1, -dy / (window.innerHeight / 2))),
      hover: true,
    };
  }, []);

  // The robot glances toward the chat while someone is typing to it
  const onChatFocus = useCallback((focused: boolean) => {
    look.current = focused ? { x: 0.75, y: 0.05, hover: true } : { x: 0, y: 0, hover: false };
  }, []);

  const welcome = useCallback(() => {
    window.setTimeout(() => react("wave", reduced ? 1600 : 3000), 450);
  }, [react, reduced]);

  const hub = open?.placement.hub ?? IDLE_HUB;

  return (
    <div ref={rootRef} className="relative isolate min-h-svh overflow-x-clip md:h-svh md:min-h-[620px]">
      <Backdrop />

      <header className="relative z-20 mx-auto flex max-w-[1240px] items-center justify-between px-5 py-4 md:absolute md:inset-x-0 md:top-0 md:px-8 md:py-5">
        <p className="flex items-center gap-2.5 font-display text-[15px] font-semibold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[13px] text-paper" aria-hidden>
            {site.firstName.charAt(0)}
          </span>
          {site.name}
          <span className="hidden font-body text-[13px] font-normal text-muted sm:inline">/ {site.role}</span>
        </p>
        <div className="flex items-center gap-5">
          <NowLooping />
        </div>
      </header>

      <Dock activeId={open?.id ?? null} reduced={reduced} onSelect={openPanel} onHover={onHover} />
      <DockHint reduced={reduced} />
      <DeskWidgets hidden={!!open} reduced={reduced} />

      <main>
        <motion.div
          ref={regionRef}
          className="relative z-10 pt-2 md:absolute md:inset-x-0 md:bottom-[300px] md:top-14 md:pt-0 lg:bottom-[210px]"
          animate={{ x: hub.x, y: hub.y, scale: hub.scale }}
          transition={reduced ? { duration: 0.01 } : { type: "spring", stiffness: 140, damping: 22 }}
        >
          <div
            ref={mascotRef}
            className="pointer-events-none relative mx-auto h-[260px] w-[260px] md:absolute md:left-1/2 md:top-1/2 md:h-[min(80%,520px)] md:w-auto md:-translate-x-1/2 md:-translate-y-1/2 md:aspect-square"
          >
            <div className="absolute inset-[10%] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,.95)_0%,rgba(255,255,255,0)_68%)]" aria-hidden />
            <MascotStage mood={mood} look={look} reduced={reduced} onReady={welcome} />
            {/* Anchored beside the robot's face so the conversation feels like it comes from the robot */}
            <ChatBot
              hidden={!!open}
              reduced={reduced}
              onMood={react}
              onOpenPanel={openFromCta}
              onFocusChange={onChatFocus}
            />
          </div>
        </motion.div>

        <div className="relative z-10 md:hidden">
          <MobileRow activeId={open?.id ?? null} onSelect={openPanel} />
        </div>

        <section
          aria-labelledby="hero-title"
          className="relative z-10 mx-auto flex max-w-[1240px] flex-col items-center gap-5 px-5 pb-10 pt-4 text-center md:absolute md:inset-x-0 md:bottom-0 md:px-8 md:pb-8 md:pt-0 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:text-left"
        >
          <div className="max-w-[560px]">
            <h1 id="hero-title" className="font-display text-[46px] font-semibold leading-[.95] tracking-[-0.035em] sm:text-[56px] lg:text-[68px]">
              Hi, I&apos;m{" "}
              <span className="relative inline-block">
                {site.firstName}.
                <svg className="absolute -bottom-1.5 left-0 w-full text-accent" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden height="10">
                  <path d="M2 8c30-6 62-7 96-4s68 2 100-2" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-4 text-balance text-[18px] text-muted sm:text-[20px]">Welcome to my little corner of the internet.</p>
          </div>

          <div className="flex max-w-[430px] flex-col items-center gap-4 lg:items-start">
            <p className="text-balance text-[17px] leading-snug">
              I love building things people actually need. I care about the code, the customer and the business behind it.
            </p>
            <p className="-mt-2 text-[14px] text-muted">Click around my universe to see what I build, who I build with, and how I think.</p>
            <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
              <button type="button" className="btn btn-primary" onClick={() => openFromCta("work")}>
                Explore My Universe
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => openFromCta("contact")}>
                Say Hello
              </button>
            </div>
          </div>
        </section>
      </main>

      <AnimatePresence mode="wait">
        {open && (
          <Popup
            key={open.id}
            id={open.id}
            placement={open.placement}
            reduced={reduced}
            onClose={() => close()}
          >
            {open.id === "work" && <WorkPanel />}
            {open.id === "projects" && <ProjectsPanel />}
            {open.id === "community" && <CommunityPanel />}
            {open.id === "skills" && <SkillsPanel />}
            {open.id === "github" && <GithubPanel />}
            {open.id === "about" && <AboutPanel />}
            {open.id === "journey" && <JourneyPanel />}
            {open.id === "contact" && <ContactPanel onSent={() => react("thumbs", 2800)} />}
          </Popup>
        )}
      </AnimatePresence>
    </div>
  );
}

function Backdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(42,40,37,.16)_1px,transparent_0)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_at_50%_45%,#000_30%,transparent_80%)]" />
    </div>
  );
}
