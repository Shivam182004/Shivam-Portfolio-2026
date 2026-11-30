"use client";

import { useRef } from "react";
import { ScreenArt } from "../Art";
import { ArrowUpRight, ChevronIcon, GithubIcon } from "../icons";
import { work } from "@/lib/content";

export default function WorkPanel() {
  const track = useRef<HTMLUListElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = (card?.getBoundingClientRect().width ?? 280) + 16;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between px-1">
        <p className="text-[13px] text-muted">Swipe, scroll or use the arrows →</p>
        <div className="hidden gap-2 sm:flex">
          <button type="button" className="icon-btn rotate-180" onClick={() => scrollBy(-1)} aria-label="Previous project">
            <ChevronIcon width={18} height={18} />
          </button>
          <button type="button" className="icon-btn" onClick={() => scrollBy(1)} aria-label="Next project">
            <ChevronIcon width={18} height={18} />
          </button>
        </div>
      </div>

      <ul
        ref={track}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:-mx-7 sm:px-7"
        aria-label="Selected projects"
        tabIndex={0}
      >
        {work.map((p) => (
          <li key={p.title} className="w-[78%] min-w-[250px] max-w-[300px] shrink-0 snap-start sm:w-[290px]">
            <article className="flex h-full flex-col overflow-hidden rounded-[22px] border border-ink/10 bg-paper-hi shadow-[0_1px_0_rgba(255,255,255,.8)_inset,0_8px_24px_-14px_rgba(60,40,10,.25)]">
              <div className="aspect-[16/10] overflow-hidden">
                <ScreenArt seed={p.art.seed} tone={p.art.tone} />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div>
                  <h3 className="font-display text-xl font-semibold leading-tight">{p.title}</h3>
                  <p className="mt-1 text-[14px] leading-snug text-muted">{p.blurb}</p>
                </div>
                <ul className="flex flex-wrap gap-1.5" aria-label="Tech stack">
                  {p.stack.map((s) => (
                    <li key={s} className="rounded-full bg-ink/[.06] px-2.5 py-1 text-[12px] font-medium">
                      {s}
                    </li>
                  ))}
                </ul>
                <p className="flex items-center gap-2 text-[13px] font-medium text-accent-deep">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                  {p.outcome}
                </p>
                <div className="mt-auto flex gap-2 pt-1">
                  <a className="btn btn-primary !h-10 flex-1 !px-3 !text-[14px]" href={p.demo} target="_blank" rel="noopener noreferrer">
                    Live Demo <ArrowUpRight width={16} height={16} />
                  </a>
                  <a className="btn btn-ghost !h-10 !px-3 !text-[14px]" href={p.repo} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} on GitHub`}>
                    <GithubIcon width={16} height={16} /> GitHub
                  </a>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
