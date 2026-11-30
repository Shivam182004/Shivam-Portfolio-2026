import { about } from "@/lib/content";

export default function AboutPanel() {
  return (
    <div className="flex flex-col gap-4">
      {about.map((a, i) => (
        <p key={a.lead} className={i === 0 ? "text-[17px] leading-relaxed" : "text-[15px] leading-relaxed"}>
          <span className="mr-2 font-display text-[13px] font-semibold uppercase tracking-[.1em] text-accent-deep">{a.lead}</span>
          {a.text}
        </p>
      ))}
    </div>
  );
}
