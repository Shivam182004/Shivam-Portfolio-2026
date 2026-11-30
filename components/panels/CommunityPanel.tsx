import Image from "next/image";
import { MomentArt } from "../Art";
import { moments } from "@/lib/content";

export default function CommunityPanel() {
  return (
    <div>
      <p className="mb-4 text-[15px] leading-relaxed text-muted">
        Hackathon all-nighters, meetups, open-source and a lot of chai. The best part of building is who you build with.
      </p>
      <ul className="columns-2 gap-3 sm:columns-3 [&>li]:mb-3">
        {moments.map((m) => (
          <li key={m.caption} className="break-inside-avoid">
            <figure className="group overflow-hidden rounded-[18px] border border-ink/10 bg-paper-hi">
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: `1 / ${m.ratio}` }}>
                {m.src ? (
                  <Image src={m.src} alt={m.caption} fill sizes="200px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
                    <MomentArt seed={m.seed} tone={m.tone} />
                  </div>
                )}
                <span className="absolute left-2 top-2 rounded-full bg-paper-hi/90 px-2 py-0.5 text-[11px] font-medium shadow-sm">
                  {m.kind}
                </span>
              </div>
              <figcaption className="px-3 py-2.5 text-[13px] leading-snug">{m.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
