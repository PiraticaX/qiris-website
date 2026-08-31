import { useReveal } from "../lib/useReveal";

export default function AionIA() {
  const ref = useReveal<HTMLDivElement>();

  return (
    <section id="about" className="relative bg-ink border-t border-line scroll-mt-24">
      <div className="container-xl py-24 md:py-28">
        <div ref={ref} className="reveal max-w-2xl">
          <p className="font-mono text-[0.7rem] tracking-[0.2em] text-mist uppercase mb-5">About</p>
          <h2 className="font-display font-medium text-paper text-balance leading-[1.1] text-2xl sm:text-3xl">
            QIRIS is an Aion-IA company.
          </h2>
          <p className="mt-5 text-paper/55 leading-relaxed max-w-lg">
            Built on the research foundations of Aion-IA, QIRIS focuses on transforming advances in
            quantum science into technologies for communication and sensing.
          </p>
        </div>
      </div>
    </section>
  );
}
