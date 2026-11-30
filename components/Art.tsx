import type { Tone } from "@/lib/content";

const palette: Record<Tone, { bg: string; a: string; b: string; c: string }> = {
  sun: { bg: "#fbe3cf", a: "#ff6a2b", b: "#ffb98a", c: "#2a2825" },
  sage: { bg: "#e1eadb", a: "#5f8f6b", b: "#aecaa6", c: "#2a2825" },
  sky: { bg: "#dce8ef", a: "#3f7ea6", b: "#a2c6dd", c: "#2a2825" },
  plum: { bg: "#ecdfe7", a: "#8a4f7d", b: "#c9a0bc", c: "#2a2825" },
};

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A tiny app-window illustration used as a project thumbnail. */
export function ScreenArt({ seed, tone }: { seed: number; tone: Tone }) {
  const c = palette[tone];
  const r = rng(seed);
  const rows = Array.from({ length: 3 }, (_, i) => ({ w: 40 + r() * 60, y: 52 + i * 14 }));
  const bars = Array.from({ length: 5 }, () => 14 + r() * 34);
  return (
    <svg viewBox="0 0 240 150" className="h-full w-full" role="img" aria-label="Project preview illustration" preserveAspectRatio="xMidYMid slice">
      <rect width="240" height="150" fill={c.bg} />
      <circle cx={170 + r() * 40} cy={30 + r() * 20} r={46 + r() * 14} fill={c.b} opacity=".55" />
      <g transform="translate(28 22)">
        <rect width="184" height="116" rx="12" fill="#fffdf8" />
        <rect width="184" height="20" rx="12" fill={c.c} opacity=".92" />
        <rect y="10" width="184" height="10" fill={c.c} opacity=".92" />
        <circle cx="12" cy="10" r="3" fill={c.a} />
        <circle cx="22" cy="10" r="3" fill="#fffdf8" opacity=".5" />
        <circle cx="32" cy="10" r="3" fill="#fffdf8" opacity=".5" />
        <rect x="14" y="32" width="54" height="8" rx="4" fill={c.c} opacity=".85" />
        {rows.map((row, i) => (
          <rect key={i} x="14" y={row.y - 6 + 8} width={row.w} height="6" rx="3" fill={c.c} opacity={0.14} />
        ))}
        <rect x="14" y="94" width="44" height="14" rx="7" fill={c.a} />
        {bars.map((h, i) => (
          <rect key={i} x={100 + i * 15} y={106 - h} width="9" height={h} rx="4.5" fill={i % 2 ? c.b : c.a} />
        ))}
      </g>
    </svg>
  );
}

/** Abstract poster used until real event photos are added. */
export function MomentArt({ seed, tone }: { seed: number; tone: Tone }) {
  const c = palette[tone];
  const r = rng(seed);
  const hills = [0, 1, 2].map((i) => ({
    cx: 20 + r() * 160,
    cy: 120 + i * 18 + r() * 12,
    rx: 70 + r() * 50,
    ry: 40 + r() * 30,
    fill: i === 0 ? c.b : i === 1 ? c.a : c.c,
    o: i === 2 ? 0.9 : 1,
  }));
  const dots = Array.from({ length: 9 }, () => ({ x: r() * 200, y: r() * 90, s: 1 + r() * 2.2 }));
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="200" fill={c.bg} />
      <circle cx={40 + r() * 120} cy={50 + r() * 20} r={26 + r() * 10} fill={c.a} opacity=".9" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.s} fill={c.c} opacity=".25" />
      ))}
      {hills.map((h, i) => (
        <ellipse key={i} cx={h.cx} cy={h.cy} rx={h.rx} ry={h.ry} fill={h.fill} opacity={h.o} />
      ))}
    </svg>
  );
}

export function Monogram({ letter }: { letter: string }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" role="img" aria-label="Avatar">
      <rect width="64" height="64" fill="#2a2825" />
      <circle cx="46" cy="18" r="22" fill="#ff6a2b" opacity=".95" />
      <text x="32" y="43" textAnchor="middle" fontSize="30" fontWeight="700" fill="#fbf8f1" fontFamily="var(--font-display), sans-serif">
        {letter}
      </text>
    </svg>
  );
}
