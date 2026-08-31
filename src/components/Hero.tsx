import SignalField from "./SignalField";
import Logo from "./Logo";

export default function Hero() {
  return (
    <section id="top" className="relative min-h-[100svh] flex flex-col justify-center overflow-hidden bg-ink">
      <div className="absolute inset-0 bg-grid-fine [background-size:56px_56px] opacity-40" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent" aria-hidden="true" />

      <div className="absolute inset-0 flex items-center justify-center opacity-70" aria-hidden="true">
        <SignalField className="w-[140%] max-w-none md:w-full h-auto" variant="hero" />
      </div>

      <div className="relative container-xl pt-28 pb-20 md:pt-32">
        <div className="flex items-center gap-3 mb-8 reveal in-view">
          <Logo showWordmark={false} size={34} />
          <span className="font-mono text-[0.7rem] tracking-[0.2em] text-mist uppercase">
            An Aion-IA Company
          </span>
        </div>

        <p className="font-mono text-[0.7rem] tracking-[0.2em] text-mist uppercase mb-4">QIRIS</p>

        <h1 className="font-display font-medium text-paper text-balance leading-[0.95] text-[13vw] sm:text-[9vw] md:text-[6.4vw] lg:text-[5.6rem] tracking-tightest max-w-5xl">
          See what others cannot.
        </h1>

        <p className="mt-8 text-lg md:text-xl text-paper/80 max-w-xl">Quantum Communication &amp; Sensing</p>

        <p className="mt-4 text-base text-paper/55 max-w-lg leading-relaxed">
          QIRIS develops quantum technologies for communicating information and sensing the physical
          world with extraordinary precision.
        </p>

        <div className="mt-11 flex flex-wrap items-center gap-4">
          <a
            href="#technology"
            className="inline-flex items-center gap-2 bg-paper text-ink text-sm px-6 py-3.5 rounded-full hover:bg-paper/90 transition-colors duration-200"
          >
            Explore Technology
          </a>
          <a
            href="mailto:info@qiris.in"
            className="inline-flex items-center gap-2 border border-line text-paper text-sm px-6 py-3.5 rounded-full hover:border-paper/50 transition-colors duration-200"
          >
            Contact QIRIS
          </a>
        </div>
      </div>

      <div className="relative container-xl pb-10 hidden md:flex items-center justify-between text-mist font-mono text-[0.65rem] tracking-[0.15em] uppercase">
        <span>Signal detected</span>
        <span>Scroll to explore</span>
      </div>
    </section>
  );
}
