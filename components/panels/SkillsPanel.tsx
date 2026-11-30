"use client";

import { motion, useReducedMotion } from "framer-motion";
import { skills } from "@/lib/content";

export default function SkillsPanel() {
  const reduce = useReducedMotion();
  return (
    <div className="flex flex-col gap-6">
      {skills.map((g, gi) => (
        <section key={g.group} aria-label={g.group}>
          <h3 className="mb-2.5 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[.14em] text-muted">
            {g.group}
            {g.learning && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] tracking-wider text-accent-deep">in progress</span>}
          </h3>
          <ul className="flex flex-wrap gap-2">
            {g.items.map((s, i) => (
              <li
                key={s.name}
                className={`relative overflow-hidden rounded-full px-3.5 pb-[9px] pt-2 text-[14px] font-medium ${
                  g.learning ? "border border-dashed border-ink/25 bg-transparent" : "border border-ink/10 bg-paper-hi"
                }`}
              >
                {s.name}
                <span className="sr-only">{g.learning ? `, ${s.level}% along` : `, comfort ${s.level}%`}</span>
                <span className="absolute inset-x-3.5 bottom-[3px] h-[2px] overflow-hidden rounded-full bg-ink/[.07]" aria-hidden>
                  <motion.span
                    className={`block h-full rounded-full ${g.learning ? "bg-ink/50" : "bg-accent"}`}
                    initial={{ width: reduce ? `${s.level}%` : 0 }}
                    animate={{ width: `${s.level}%` }}
                    transition={{ duration: 0.9, delay: 0.15 + gi * 0.08 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
