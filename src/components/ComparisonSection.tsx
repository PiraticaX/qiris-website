import { useReveal } from "../lib/useReveal";

const CONVENTIONAL = ["Physical signal", "Sensor", "Measurement", "Practical limits"];
const QUANTUM = ["Physical signal", "Quantum state", "Quantum interaction", "Precision measurement", "New information"];

export default function ComparisonSection() {
  const headRef = useReveal<HTMLDivElement>();
  const leftRef = useReveal<HTMLDivElement>();
  const rightRef = useReveal<HTMLDivElement>();

  return (
    <section className="relative bg-graphite border-t border-line">
      <div className="container-xl py-28 md:py-36">
        <div ref={headRef} className="reveal max-w-2xl mb-16 md:mb-20">
          <h2 className="font-display font-medium text-paper text-balance leading-[1.05] text-3xl sm:text-4xl md:text-[3.25rem]">
            When conventional measurement reaches its limits.
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-px bg-line">
          <div ref={leftRef} className="reveal bg-graphite px-6 py-10 md:px-10 md:py-14">
            <p className="font-mono text-[0.7rem] tracking-[0.2em] text-mist uppercase mb-10">
              Conventional Sensing
            </p>
            <Pathway steps={CONVENTIONAL} muted />
          </div>

          <div ref={rightRef} className="reveal bg-ink px-6 py-10 md:px-10 md:py-14" style={{ transitionDelay: "120ms" }}>
            <p className="font-mono text-[0.7rem] tracking-[0.2em] text-signal uppercase mb-10">Quantum Sensing</p>
            <Pathway steps={QUANTUM} />
          </div>
        </div>

        <p className="mt-14 md:mt-16 max-w-2xl text-paper/60 leading-relaxed">
          Quantum sensing provides new measurement strategies for applications where extreme
          sensitivity, precision, timing or detection capability matters.
        </p>
      </div>
    </section>
  );
}

function Pathway({ steps, muted = false }: { steps: string[]; muted?: boolean }) {
  return (
    <ol className="space-y-0">
      {steps.map((step, i) => (
        <li key={step} className="flex items-start gap-4">
          <div className="flex flex-col items-center pt-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${muted ? "bg-mist/50" : "bg-signal"}`}
              aria-hidden="true"
            />
            {i < steps.length - 1 && (
              <span
                className={`w-px h-10 md:h-12 ${muted ? "bg-line" : "bg-signal/25"}`}
                aria-hidden="true"
              />
            )}
          </div>
          <p className={`pb-8 text-[0.95rem] ${muted ? "text-paper/55" : "text-paper/85"}`}>{step}</p>
        </li>
      ))}
    </ol>
  );
}
