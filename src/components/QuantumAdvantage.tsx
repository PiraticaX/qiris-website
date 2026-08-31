import { Waves, Crosshair, Timer, Binary } from "lucide-react";
import { useReveal } from "../lib/useReveal";

const CONCEPTS = [
  {
    icon: Waves,
    title: "Sensitivity",
    copy: "Detect subtle changes in physical environments.",
  },
  {
    icon: Crosshair,
    title: "Precision",
    copy: "Push measurement accuracy toward new boundaries.",
  },
  {
    icon: Timer,
    title: "Timing",
    copy: "Use quantum-enabled approaches for highly precise temporal measurements.",
  },
  {
    icon: Binary,
    title: "Information",
    copy: "Reveal physical information that may be difficult to obtain using conventional approaches.",
  },
];

export default function QuantumAdvantage() {
  const headRef = useReveal<HTMLDivElement>();

  return (
    <section className="relative bg-ink border-t border-line">
      <div className="container-xl py-28 md:py-36">
        <div ref={headRef} className="reveal max-w-2xl mb-16 md:mb-20">
          <h2 className="font-display font-medium text-paper text-balance leading-[1.05] text-3xl sm:text-4xl md:text-[3.25rem]">
            A new way to measure reality.
          </h2>
          <p className="mt-6 text-paper/60 leading-relaxed">
            Quantum sensing uses carefully controlled quantum systems to measure physical quantities
            with exceptional sensitivity and precision.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-line">
          {CONCEPTS.map((item, i) => (
            <ConceptCard key={item.title} {...item} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ConceptCard({
  icon: Icon,
  title,
  copy,
  index,
}: {
  icon: typeof Waves;
  title: string;
  copy: string;
  index: number;
}) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className="reveal border-b border-r border-line px-6 py-10 lg:px-8 lg:py-12"
      style={{ transitionDelay: `${index * 90}ms` }}
    >
      <Icon size={20} strokeWidth={1.3} className="text-signal mb-6" aria-hidden="true" />
      <h3 className="font-display text-lg text-paper mb-2.5">{title}</h3>
      <p className="text-sm text-paper/55 leading-relaxed">{copy}</p>
    </div>
  );
}
