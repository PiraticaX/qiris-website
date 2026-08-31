import { useReveal } from "../lib/useReveal";

export default function Intro() {
  const ref = useReveal<HTMLDivElement>();

  return (
    <section className="relative bg-ink border-t border-line">
      <div className="container-xl py-28 md:py-40">
        <div ref={ref} className="reveal grid md:grid-cols-12 gap-8 md:gap-6 items-start">
          <div className="md:col-span-3">
            <p className="font-mono text-[0.7rem] tracking-[0.2em] text-mist uppercase">The Quantum Frontier</p>
          </div>
          <div className="md:col-span-9">
            <h2 className="font-display font-medium text-paper text-balance leading-[1.05] text-3xl sm:text-4xl md:text-5xl max-w-3xl">
              The next generation of technology will not only compute more.
              It will perceive more.
            </h2>
            <p className="mt-8 text-paper/60 max-w-xl leading-relaxed">
              Quantum technology introduces new ways to interact with information and the physical
              world. QIRIS explores these possibilities through quantum communication and sensing.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
