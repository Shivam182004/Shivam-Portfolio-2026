"use client";

import { useEffect } from "react";
import { playClick, preloadClick, primeClick } from "@/lib/sound";

const INTERACTIVE = "button, a[href], [role='button'], summary, input[type='range'], input[type='checkbox'], select";

function isDisabled(el: Element) {
  return el.matches(":disabled") || el.getAttribute("aria-disabled") === "true";
}

/** Plays the click sound whenever a visitor presses a button or link anywhere on the page. */
export default function ClickSounds() {
  useEffect(() => {
    preloadClick();
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = (e.target as Element | null)?.closest(INTERACTIVE);
      if (!target) {
        primeClick();
        return;
      }
      if (!isDisabled(target)) playClick();
    };
    // Keyboard activation (Enter / Space) fires click with no pointer
    const onClick = (e: MouseEvent) => {
      if (e.detail !== 0) return;
      const target = (e.target as Element | null)?.closest(INTERACTIVE);
      if (target && !isDisabled(target)) playClick();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}
