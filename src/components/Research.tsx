import { useReveal } from "../lib/useReveal";

const PIPELINE = [
  "Fundamental Physics",
  "Quantum Systems",
  "Precision Engineering",
  "Integrated Technology",
  "Real-World Impact",
];

export default function Research() {
  const headRef = useReveal<HTMLDivElement>();
  const pipeRef = useReveal<HTMLDivElement>();

  return (
    <section id="research" className="relative bg-graphite border-t border-line scroll-mt-24">
      <div className="container-xl py-28 md:py-36">
        <div ref={headRef} className="reveal grid md:grid-cols-12 gap-8 md:gap-6 mb-16 md:mb-20">
          <div className="md:col-span-4">
            <h2 className="font-display font-medium text-paper text-balance leading-[1.05] text-3xl sm:text-4xl md:text-[3rem]">
              Built from first principles.
            </h2>
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <p className="text-paper/60 leading-relaxed max-w-xl">
              QIRIS brings together quantum physics, photonics, precision engineering, electronics,
              computation and systems design to translate fundamental research into real-world
              technology.
            </p>
          </div>
        </div>

        <div ref={pipeRef} className="reveal">
          <ol className="flex flex-col md:flex-row md:items-stretch border border-line divide-y md:divide-y-0 md:divide-x divide-line">
            {PIPELINE.map((stage, i) => (
              <li key={stage} className="flex-1 px-6 py-8 md:py-10">
                <p className="font-mono text-[0.65rem] tracking-[0.2em] text-mist uppercase mb-4">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <p className="font-display text-base md:text-lg text-paper leading-snug">{stage}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
