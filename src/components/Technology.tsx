import { useReveal } from "../lib/useReveal";

const COMM_TOPICS = [
  "Quantum Key Distribution",
  "Quantum Networks",
  "Photonic Quantum Communication",
  "Secure Information Exchange",
  "Quantum Network Infrastructure",
];

const SENSING_DOMAINS = [
  "Magnetic fields",
  "Gravity",
  "Acceleration",
  "Rotation",
  "Time",
  "Electromagnetic phenomena",
  "Inertial measurements",
  "Environmental changes",
];

export default function Technology() {
  const headRef = useReveal<HTMLDivElement>();

  return (
    <section id="technology" className="relative bg-ink border-t border-line">
      <div className="container-xl py-28 md:py-36">
        <div ref={headRef} className="reveal max-w-2xl mb-16 md:mb-20">
          <p className="font-mono text-[0.7rem] tracking-[0.2em] text-mist uppercase mb-5">Technology</p>
          <h2 className="font-display font-medium text-paper text-balance leading-[1.05] text-3xl sm:text-4xl md:text-[3.25rem]">
            Two frontiers. One quantum foundation.
          </h2>
        </div>

        {/* Communication panel */}
        <CommPanel />

        {/* Sensing panel — larger, dominant */}
        <SensingPanel />
      </div>
    </section>
  );
}

function CommPanel() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div id="communication" ref={ref} className="reveal grid md:grid-cols-12 gap-8 md:gap-10 py-14 border-t border-line scroll-mt-24">
      <div className="md:col-span-4">
        <p className="font-mono text-[0.7rem] tracking-[0.2em] text-mist uppercase mb-4">01 · Quantum Communication</p>
        <h3 className="font-display text-2xl md:text-3xl text-paper leading-tight">
          Secure information. Quantum foundations.
        </h3>
      </div>
      <div className="md:col-span-8 md:pl-4">
        <p className="text-paper/60 leading-relaxed max-w-xl mb-8">
          QIRIS explores quantum communication technologies for transmitting and protecting
          information using the principles of quantum mechanics.
        </p>
        <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
          {COMM_TOPICS.map((t) => (
            <li key={t} className="flex items-start gap-3 text-sm text-paper/75 border-t border-line pt-3">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SensingPanel() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div id="sensing" ref={ref} className="reveal border-t border-b border-line py-16 md:py-20 scroll-mt-24">
      <div className="grid md:grid-cols-12 gap-8 md:gap-10">
        <div className="md:col-span-4">
          <p className="font-mono text-[0.7rem] tracking-[0.2em] text-signal uppercase mb-4">02 · Quantum Sensing</p>
          <h3 className="font-display text-3xl md:text-4xl lg:text-[2.75rem] text-paper leading-[1.05]">
            Measure the invisible.
          </h3>
          <p className="mt-6 text-paper/60 leading-relaxed max-w-md">
            QIRIS explores quantum sensing technologies capable of detecting extremely subtle
            variations in physical quantities.
          </p>
        </div>

        <div className="md:col-span-8 md:pl-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-line border border-line mb-10">
            {SENSING_DOMAINS.map((d) => (
              <div key={d} className="bg-ink px-4 py-5">
                <p className="text-sm text-paper/80 leading-snug">{d}</p>
              </div>
            ))}
          </div>

          <p className="font-display text-xl md:text-2xl text-paper leading-snug max-w-lg text-balance">
            When the signal becomes smaller, precision becomes the technology.
          </p>
        </div>
      </div>
    </div>
  );
}
