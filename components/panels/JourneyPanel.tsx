import { journey } from "@/lib/content";

export default function JourneyPanel() {
  return (
    <ol className="relative ml-1 border-l border-ink/15 pl-5">
      {journey.map((step) => (
        <li key={step.stage} className="relative pb-6 last:pb-0">
          <span className="absolute -left-[25.5px] top-[7px] h-2 w-2 rounded-full bg-accent ring-4 ring-paper-hi" aria-hidden />
          <p className="text-[12px] font-semibold uppercase tracking-[.14em] text-accent-deep">{step.stage}</p>
          <h3 className="mt-1 font-display text-[18px] font-semibold leading-snug">{step.title}</h3>
          <p className="mt-1 text-[15px] leading-relaxed text-muted">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
