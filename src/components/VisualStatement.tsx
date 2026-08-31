import { useReveal } from "../lib/useReveal";

const STAGES = ["Signal", "Quantum State", "Measurement", "Intelligence"];

export default function VisualStatement() {
  const headRef = useReveal<HTMLDivElement>();

  return (
    <section className="relative bg-ink border-t border-line overflow-hidden">
      <div className="absolute inset-0 bg-grid-fine [background-size:64px_64px] opacity-30" aria-hidden="true" />
      <div className="relative container-xl py-28 md:py-40">
        <div ref={headRef} className="reveal mb-20 md:mb-28">
          <h2 className="font-display font-medium text-paper text-balance leading-[1.02] text-4xl sm:text-5xl md:text-6xl lg:text-7xl max-w-4xl">
            From information to perception.
          </h2>
        </div>

        <div className="relative">
          {/* connecting line */}
          <div className="hidden md:block absolute left-0 right-0 top-[10px] h-px bg-line" aria-hidden="true" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-6">
            {STAGES.map((stage, i) => (
              <StageItem key={stage} label={stage} index={i} isLast={i === STAGES.length - 1} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function StageItem({ label, index, isLast }: { label: string; index: number; isLast: boolean }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className="reveal relative" style={{ transitionDelay: `${index * 160}ms` }}>
      <div className="flex items-center gap-3 mb-5">
        <span className="h-[9px] w-[9px] rounded-full bg-paper" aria-hidden="true" />
        {!isLast && <span className="hidden md:block h-px flex-1 bg-line" aria-hidden="true" />}
      </div>
      <p className="font-mono text-[0.65rem] tracking-[0.2em] text-mist uppercase mb-2">
        {String(index + 1).padStart(2, "0")}
      </p>
      <p className="font-display text-xl md:text-2xl text-paper">{label}</p>
    </div>
  );
}
