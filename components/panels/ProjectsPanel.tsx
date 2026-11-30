import { ArrowUpRight } from "../icons";
import { sideProjects } from "@/lib/content";

export default function ProjectsPanel() {
  return (
    <div>
      <p className="mb-4 text-[15px] leading-relaxed text-muted">
        Smaller things I built to learn, scratch an itch, or just because it sounded fun.
      </p>
      <ul className="divide-y divide-ink/10 overflow-hidden rounded-[20px] border border-ink/10 bg-paper-hi">
        {sideProjects.map((p) => (
          <li key={p.name}>
            <a
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-ink/[.035]"
            >
              <div className="min-w-0 flex-1">
                <p className="font-display text-[17px] font-semibold">{p.name}</p>
                <p className="mt-0.5 text-[14px] leading-snug text-muted">{p.blurb}</p>
              </div>
              <span className="shrink-0 rounded-full bg-ink/[.06] px-2.5 py-1 text-[12px] font-medium">{p.tag}</span>
              <ArrowUpRight
                width={18}
                height={18}
                className="shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
