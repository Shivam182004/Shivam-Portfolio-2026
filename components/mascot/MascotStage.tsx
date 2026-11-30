"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState } from "react";
import type { ReactNode, RefObject } from "react";
import type { LookTarget, Mood } from "./Mascot3D";

/** Flat SVG stand-in shown while WebGL loads, or when it isn't available. */
export function MascotFallback() {
  return (
    <svg viewBox="0 0 200 220" className="h-full w-full" role="img" aria-label="Friendly robot developer">
      <ellipse cx="100" cy="206" rx="46" ry="6" fill="#2a2018" opacity=".12" />
      <rect x="62" y="116" width="76" height="66" rx="24" fill="#fbf8f1" />
      <rect x="88" y="182" width="24" height="12" rx="6" fill="#2a2825" />
      <rect x="40" y="38" width="120" height="86" rx="34" fill="#fbf8f1" />
      <rect x="54" y="52" width="92" height="58" rx="22" fill="#171513" />
      <rect x="76" y="70" width="12" height="22" rx="6" fill="#ffc15e" />
      <rect x="112" y="70" width="12" height="22" rx="6" fill="#ffc15e" />
      <path d="M88 98 q12 9 24 0" stroke="#ffc15e" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M32 84 a68 58 0 0 1 136 0" stroke="#ff6a2b" strokeWidth="6" fill="none" />
      <rect x="24" y="74" width="20" height="36" rx="10" fill="#ff6a2b" />
      <rect x="156" y="74" width="20" height="36" rx="10" fill="#ff6a2b" />
      <rect x="66" y="140" width="52" height="34" rx="6" fill="#d8d3c8" />
    </svg>
  );
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <MascotFallback /> : this.props.children;
  }
}

const Mascot3D = dynamic(() => import("./Mascot3D"), { ssr: false });

export default function MascotStage({
  mood,
  look,
  reduced,
  onReady,
}: {
  mood: Mood;
  look: RefObject<LookTarget>;
  reduced: boolean;
  onReady?: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);

  // Mount the canvas after first paint so the headline renders without waiting for three.js.
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="relative h-full w-full">
      <div
        className={`absolute inset-0 p-[14%] transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
        aria-hidden={ready}
      >
        <MascotFallback />
      </div>
      <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
        {mounted && (
          <Boundary>
            <Mascot3D
              mood={mood}
              look={look}
              reduced={reduced}
              onReady={() => {
                setReady(true);
                onReady?.();
              }}
            />
          </Boundary>
        )}
      </div>
    </div>
  );
}
