"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import type { Ref } from "react";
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

export type OrbitHandle = {
  /** Icon centre in the orbit's own (unscaled) coordinates. */
  getIcon: (id: PanelId) => { x: number; y: number } | null;
  getRadii: () => { rx: number; ry: number };
  getCenter: () => { x: number; y: number };
};

type ButtonProps = {
  id: PanelId;
  label: string;
  active: boolean;
  onSelect: (id: PanelId, el: HTMLButtonElement) => void;
  onHover?: (id: PanelId | null) => void;
  onGuard?: () => boolean;
};

function HubButton({ id, label, active, onSelect, onHover, onGuard }: ButtonProps) {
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
        if (onGuard?.()) return;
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

const BASE_SPEED = 0.07; // rad/s, about 90s per revolution
const SIZE = 64;

function norm(a: number) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

export function Orbit({
  ref,
  activeId,
  paused,
  reduced,
  onSelect,
  onHover,
  onPoke,
  onDragStart,
}: {
  ref: Ref<OrbitHandle>;
  activeId: PanelId | null;
  paused: boolean;
  reduced: boolean;
  onSelect: ButtonProps["onSelect"];
  onHover: (id: PanelId | null) => void;
  onPoke: () => void;
  onDragStart: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGEllipseElement>(null);
  const els = useRef<(HTMLLIElement | null)[]>([]);
  const pos = useRef<{ x: number; y: number }[]>(hubItems.map(() => ({ x: 0, y: 0 })));
  const s = useRef({
    w: 0, h: 0, rx: 0, ry: 0,
    angle: 0, vel: 0, speed: 1,
    hover: false, focus: false, dragging: false, moved: false,
    down: null as null | { x: number; y: number; id: number },
    lastAng: 0, lastT: 0,
    paused, reduced,
  });

  useEffect(() => {
    s.current.paused = paused;
    s.current.reduced = reduced;
  }, [paused, reduced]);

  useImperativeHandle(ref, () => ({
    getIcon: (id) => pos.current[hubItems.findIndex((i) => i.id === id)] ?? null,
    getRadii: () => ({ rx: s.current.rx, ry: s.current.ry }),
    getCenter: () => ({ x: s.current.w / 2, y: s.current.h / 2 }),
  }));

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const st = s.current;

    const measure = () => {
      st.w = el.offsetWidth;
      st.h = el.offsetHeight;
      st.ry = Math.max(120, Math.min(st.h / 2 - SIZE / 2 - 10, 330));
      st.rx = Math.max(160, Math.min(st.w / 2 - SIZE / 2 - 16, 500, st.ry * 1.9));
      ringRef.current?.setAttribute("rx", String(st.rx));
      ringRef.current?.setAttribute("ry", String(st.ry));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    let raf = 0;
    let last = performance.now();
    let revealed = false;
    const n = hubItems.length;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;
      const still = st.paused || st.hover || st.focus || st.dragging || st.reduced;
      st.speed += ((still ? 0 : 1) - st.speed) * Math.min(1, dt * 3);
      if (!st.dragging) {
        st.angle += (BASE_SPEED * st.speed + st.vel) * dt;
        st.vel *= Math.exp(-dt * 2.2);
        if (Math.abs(st.vel) < 0.002) st.vel = 0;
      }
      const cx = st.w / 2;
      const cy = st.h / 2;
      for (let i = 0; i < n; i++) {
        const a = st.angle + (i * Math.PI * 2) / n - Math.PI / 2;
        const x = cx + Math.cos(a) * st.rx;
        const y = cy + Math.sin(a) * st.ry;
        pos.current[i].x = x;
        pos.current[i].y = y;
        const bob = st.reduced ? 0 : Math.sin(t * 0.9 + i * 1.7) * 5;
        const depth = (Math.sin(a) + 1) / 2;
        const scale = 0.94 + depth * 0.08;
        const item = els.current[i];
        if (item) item.style.transform = `translate3d(${x - SIZE / 2}px, ${y - SIZE / 2 + bob}px, 0) scale(${scale})`;
      }
      if (!revealed && st.w > 0) {
        revealed = true;
        el.dataset.ready = "1";
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const angleAt = (clientX: number, clientY: number) => {
    const st = s.current;
    const rect = root.current!.getBoundingClientRect();
    const k = rect.width / Math.max(st.w, 1);
    return Math.atan2((clientY - (rect.top + rect.height / 2)) / (st.ry * k), (clientX - (rect.left + rect.width / 2)) / (st.rx * k));
  };

  return (
    <div
      ref={root}
      className="orbit-root absolute inset-0 touch-pan-y select-none"
      onPointerDown={(e) => {
        const st = s.current;
        st.moved = false;
        st.down = { x: e.clientX, y: e.clientY, id: e.pointerId };
        st.lastAng = angleAt(e.clientX, e.clientY);
        st.lastT = performance.now();
      }}
      onPointerMove={(e) => {
        const st = s.current;
        if (!st.down || st.down.id !== e.pointerId) return;
        if (!st.dragging) {
          if (Math.hypot(e.clientX - st.down.x, e.clientY - st.down.y) < 6) return;
          st.dragging = true;
          st.moved = true;
          root.current?.setPointerCapture(e.pointerId);
          st.lastAng = angleAt(e.clientX, e.clientY);
          onDragStart();
        }
        const ang = angleAt(e.clientX, e.clientY);
        const da = norm(ang - st.lastAng);
        const now = performance.now();
        const dt = Math.max((now - st.lastT) / 1000, 0.008);
        st.angle += da;
        st.vel = Math.max(-1.6, Math.min(1.6, st.vel * 0.6 + (da / dt) * 0.4));
        st.lastAng = ang;
        st.lastT = now;
      }}
      onPointerUp={(e) => {
        const st = s.current;
        if (st.down?.id !== e.pointerId) return;
        st.down = null;
        st.dragging = false;
        if (st.reduced) st.vel = 0;
        // Let the click that follows a drag be swallowed, but not later keyboard clicks.
        setTimeout(() => {
          st.moved = false;
        }, 0);
      }}
      onPointerCancel={() => {
        const st = s.current;
        st.down = null;
        st.dragging = false;
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !s.current.moved) onPoke();
      }}
      style={{ cursor: "grab" }}
    >
      <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <ellipse
          ref={ringRef}
          cx="50%"
          cy="50%"
          rx="300"
          ry="200"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".16"
          strokeDasharray="2 9"
          strokeLinecap="round"
          strokeWidth="1.6"
        />
      </svg>
      <nav aria-label="Explore my universe">
        <ul>
          {hubItems.map((item, i) => (
            <li
              key={item.id}
              ref={(el) => {
                els.current[i] = el;
              }}
              className="orb-slot group"
              style={{ width: SIZE, height: SIZE }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") s.current.hover = true;
              }}
              onPointerLeave={() => {
                s.current.hover = false;
              }}
              onFocusCapture={(e) => {
                s.current.focus = (e.target as HTMLElement).matches(":focus-visible");
              }}
              onBlurCapture={() => {
                s.current.focus = false;
              }}
            >
              <HubButton
                id={item.id}
                label={item.hover}
                active={activeId === item.id}
                onSelect={onSelect}
                onHover={onHover}
                onGuard={() => s.current.moved}
              />
              <span className="orb-label" aria-hidden>
                {item.hover}
              </span>
            </li>
          ))}
        </ul>
      </nav>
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
