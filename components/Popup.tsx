"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { motion, useDragControls } from "framer-motion";
import { CloseIcon } from "./icons";
import { panelTitles } from "@/lib/content";
import type { PanelId } from "@/lib/content";
import type { Placement } from "@/lib/placement";

const spring = { type: "spring", stiffness: 420, damping: 32, mass: 0.9 } as const;

export default function Popup({
  id,
  placement,
  reduced,
  onClose,
  children,
}: {
  id: PanelId;
  placement: Placement;
  reduced: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const controls = useDragControls();
  const { title, kicker } = panelTitles[id];
  const sheet = placement.mode === "sheet";

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  const header = (
    <header className="flex shrink-0 items-start justify-between gap-4 px-5 pb-3 pt-4 sm:px-7 sm:pt-6">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[.14em] text-accent-deep">{kicker}</p>
        <h2 id={`panel-${id}-title`} className="mt-1 font-display text-[28px] font-semibold leading-none tracking-tight sm:text-[32px]">
          {title}
        </h2>
      </div>
      <button type="button" className="icon-btn -mr-1 shrink-0" onClick={onClose} aria-label="Close">
        <CloseIcon width={18} height={18} />
      </button>
    </header>
  );

  const body = (
    <motion.div
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-1 [mask-image:linear-gradient(to_bottom,transparent,#000_10px)] sm:px-7 sm:pb-7"
      initial={reduced ? false : { opacity: 0, filter: "blur(6px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.28, delay: 0.05 }}
    >
      {children}
    </motion.div>
  );

  if (sheet) {
    return (
      <>
        <motion.div
          className="fixed inset-0 z-30 bg-ink/10 md:hidden"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        />
        <motion.div
          ref={ref}
          role="dialog"
          aria-labelledby={`panel-${id}-title`}
          tabIndex={-1}
          data-popup
          className="glass fixed inset-x-0 bottom-0 z-40 mx-auto flex max-h-[max(46svh,calc(100svh-300px))] w-full max-w-[640px] flex-col rounded-t-[28px] outline-none md:max-h-[54svh]"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%", transition: { duration: 0.2, ease: "easeIn" } }}
          transition={reduced ? { duration: 0.01 } : spring}
          drag="y"
          dragControls={controls}
          dragListener={false}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.5 }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 110 || info.velocity.y > 600) onClose();
          }}
        >
          <div className="flex shrink-0 cursor-grab touch-none justify-center pt-2.5 active:cursor-grabbing" onPointerDown={(e) => controls.start(e)} aria-hidden>
            <span className="h-1.5 w-10 rounded-full bg-ink/20" />
          </div>
          {header}
          {body}
        </motion.div>
      </>
    );
  }

  const { box, origin } = placement;
  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-labelledby={`panel-${id}-title`}
      tabIndex={-1}
      data-popup
      className="glass fixed z-40 flex flex-col rounded-[28px] outline-none"
      style={{ left: box.left, top: box.top, bottom: box.bottom, width: box.width, maxHeight: box.maxHeight, transformOrigin: origin }}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.86 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: reduced ? 1 : 0.94, transition: { duration: 0.14 } }}
      transition={reduced ? { duration: 0.12 } : { ...spring, opacity: { duration: 0.2 } }}
    >
      {header}
      {body}
    </motion.div>
  );
}
