"use client";

import { useEffect, useRef } from "react";
import {
  CrayonBox,
  HeartCat,
  HuggingCats,
  IcedCoffee,
  LightningBolt,
  PaperPlane,
  Rocket,
  SpiralNotebook,
} from "trazo-stickers";
import { hubItems } from "@/lib/content";
import type { PanelId } from "@/lib/content";

const hubStickers = {
  work: Rocket,
  projects: CrayonBox,
  community: HuggingCats,
  skills: LightningBolt,
  github: HeartCat,
  about: IcedCoffee,
  journey: SpiralNotebook,
  contact: PaperPlane,
} satisfies Record<PanelId, typeof Rocket>;

type ButtonProps = {
  id: PanelId;
  label: string;
  active: boolean;
  onSelect: (id: PanelId, el: HTMLButtonElement) => void;
  onHover?: (id: PanelId | null) => void;
};

function HubButton({ id, label, active, onSelect, onHover }: ButtonProps) {
  const Sticker = hubStickers[id];
  return (
    <button
      type="button"
      data-hub-id={id}
      className="orb"
      aria-haspopup="dialog"
      aria-expanded={active}
      aria-label={label}
      onClick={(e) => {
        onSelect(id, e.currentTarget);
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && onHover?.(id)}
      onPointerLeave={(e) => e.pointerType === "mouse" && onHover?.(null)}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && onHover?.(id)}
      onBlur={() => onHover?.(null)}
    >
      <Sticker size={46} />
    </button>
  );
}

const GAP = 8;
const PAD = 12;
const MAX_SCALE = 1.75;
const MIN_BASE = 36;
const MAX_BASE = 50;
const HEADER = 72;
const INTRO_MS = 700;
const INTRO_STAGGER_MS = 70;

const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;

/**
 * A vertical dock on the left edge. Icons grow with a smooth cosine falloff
 * around the cursor (macOS-style); the neighbours are pushed apart as they
 * grow. Magnification is computed from the icons' resting positions so the
 * icon under the cursor never jitters while the dock reflows.
 */
export function Dock({
  activeId,
  reduced,
  onSelect,
  onHover,
}: {
  activeId: PanelId | null;
  reduced: boolean;
  onSelect: ButtonProps["onSelect"];
  onHover: (id: PanelId | null) => void;
}) {
  const field = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const st = useRef({
    base: MAX_BASE,
    pointerY: null as number | null,
    focusIndex: -1,
    hoverIndex: -1,
    scales: hubItems.map(() => 1),
    reduced,
  });

  useEffect(() => {
    st.current.reduced = reduced;
  }, [reduced]);

  useEffect(() => {
    const host = field.current;
    const el = plate.current;
    if (!host || !el) return;
    const s = st.current;
    const n = hubItems.length;

    // Size icons to the space between the header and the hero text
    const measure = () => {
      const reserve = window.innerWidth >= 1024 ? 250 : 300;
      const room = host.offsetHeight - HEADER - reserve;
      const base = Math.floor((room - 2 * PAD - (n - 1) * GAP) / n / 1.04);
      s.base = Math.max(MIN_BASE, Math.min(MAX_BASE, base));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);

    let raf = 0;
    let last = performance.now();
    const start = last;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const { base } = s;
      const hostRect = host.getBoundingClientRect();
      const reserve = window.innerWidth >= 1024 ? 250 : 300;
      const centerScreen = hostRect.top + HEADER + (hostRect.height - HEADER - reserve) / 2;

      // Pointer position relative to the dock's fixed centre
      let pointerRel: number | null = null;
      if (!s.reduced) {
        if (s.pointerY !== null) pointerRel = s.pointerY - centerScreen;
        else if (s.focusIndex >= 0) pointerRel = (s.focusIndex - (n - 1) / 2) * (base + GAP);
      }

      const radius = base * 2.7;
      const ease = Math.min(1, dt * 16);
      let total = (n - 1) * GAP;
      for (let i = 0; i < n; i++) {
        let target = 1;
        if (pointerRel !== null) {
          const restRel = (i - (n - 1) / 2) * (base + GAP);
          const d = Math.abs(pointerRel - restRel);
          if (d < radius) target = 1 + (MAX_SCALE - 1) * (1 + Math.cos((Math.PI * d) / radius)) / 2;
        }
        s.scales[i] += (target - s.scales[i]) * ease;
        total += base * s.scales[i];
      }

      el.style.width = `${base + 2 * PAD}px`;
      el.style.height = `${total + 2 * PAD}px`;
      el.style.top = `${centerScreen - hostRect.top}px`;

      let cursor = -total / 2;
      for (let i = 0; i < n; i++) {
        const size = base * s.scales[i];
        const centerRel = cursor + size / 2;
        cursor += size + GAP;

        const li = items.current[i];
        if (!li) continue;
        const intro = s.reduced ? 1 : Math.min(Math.max((now - start - i * INTRO_STAGGER_MS) / INTRO_MS, 0), 1);
        const slide = (1 - easeOutCubic(intro)) * -28;
        li.style.width = `${base}px`;
        li.style.height = `${base}px`;
        li.style.opacity = String(intro);
        li.style.setProperty("--s", s.scales[i].toFixed(3));
        li.style.setProperty("--size", `${base}px`);
        li.style.transform = `translate3d(${slide}px, ${centerRel - base / 2}px, 0)`;
        (li.firstElementChild as HTMLElement).style.transform = `scale(${s.scales[i]})`;
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={field} className="pointer-events-none absolute inset-y-0 left-4 z-20 hidden md:block lg:left-6">
      <div
        ref={plate}
        className="glass pointer-events-auto absolute left-0 -translate-y-1/2 rounded-[28px]"
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") st.current.pointerY = e.clientY;
        }}
        onPointerLeave={() => {
          st.current.pointerY = null;
        }}
      >
        <nav aria-label="Explore my universe" className="relative h-full w-full">
          <ul className="relative h-full w-full">
            {hubItems.map((item, i) => (
              <li
                key={item.id}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className="dock-item"
                style={{ opacity: 0 }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") st.current.hoverIndex = i;
                }}
                onPointerLeave={() => {
                  if (st.current.hoverIndex === i) st.current.hoverIndex = -1;
                }}
                onFocusCapture={(e) => {
                  if ((e.target as HTMLElement).matches(":focus-visible")) st.current.focusIndex = i;
                }}
                onBlurCapture={() => {
                  if (st.current.focusIndex === i) st.current.focusIndex = -1;
                }}
              >
                <div className="dock-icon">
                  <HubButton
                    id={item.id}
                    label={item.hover}
                    active={activeId === item.id}
                    onSelect={onSelect}
                    onHover={onHover}
                  />
                </div>
                <span className="dock-label" aria-hidden>
                  {item.hover}
                </span>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

export function MobileRow({
  activeId,
  onSelect,
}: {
  activeId: PanelId | null;
  onSelect: ButtonProps["onSelect"];
}) {
  return (
    <nav aria-label="Explore my universe">
      <ul className="no-scrollbar flex snap-x gap-4 overflow-x-auto scroll-px-5 px-5 pb-3 pt-1">
        {hubItems.map((item) => (
          <li key={item.id} className="flex shrink-0 snap-start flex-col items-center gap-2">
            <HubButton id={item.id} label={item.hover} active={activeId === item.id} onSelect={onSelect} />
            <span className="text-[12px] font-medium text-muted" aria-hidden>
              {item.label}
            </span>
          </li>
        ))}
      </ul>
    </nav>
  );
}
