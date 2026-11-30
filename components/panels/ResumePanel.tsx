import { DownloadIcon } from "../icons";
import { resume, site } from "@/lib/content";

export default function ResumePanel() {
  return (
    <div className="flex flex-col gap-5">
      <a className="btn btn-primary self-start" href={site.resume} download>
        <DownloadIcon width={18} height={18} /> Download Résumé
      </a>
      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {resume.map((g) => (
          <section key={g.group} aria-label={g.group}>
            <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-[.14em] text-muted">{g.group}</h3>
            <ol className="relative ml-1 border-l border-ink/15 pl-5">
              {g.entries.map((e) => (
                <li key={e.what} className="relative pb-3.5 last:pb-0">
                  <span className="absolute -left-[25.5px] top-[7px] h-2 w-2 rounded-full bg-accent ring-4 ring-paper-hi" aria-hidden />
                  <p className="text-[12px] tabular-nums text-muted">{e.when}</p>
                  <p className="text-[15px] font-medium leading-snug">{e.what}</p>
                  <p className="text-[13.5px] text-muted">{e.where}</p>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
