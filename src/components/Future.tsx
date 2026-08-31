import SignalField from "./SignalField";
import { useReveal } from "../lib/useReveal";

export default function Future() {
  const ref = useReveal<HTMLDivElement>();

  return (
    <section className="relative bg-ink border-t border-line overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center opacity-25" aria-hidden="true">
        <SignalField className="w-[160%] max-w-none md:w-full h-auto" variant="compact" />
      </div>

      <div className="relative container-xl py-32 md:py-44">
        <div ref={ref} className="reveal max-w-3xl">
          <h2 className="font-display font-medium text-paper text-balance leading-[1.02] text-4xl sm:text-5xl md:text-6xl">
            The world is full of signals.
          </h2>
          <p className="mt-8 text-lg md:text-xl text-paper/70 max-w-xl leading-relaxed">
            The future will be defined not only by what we can compute, but by what we can detect,
            measure and understand.
          </p>
          <p className="mt-6 text-paper font-display text-xl">QIRIS is building toward that future.</p>
        </div>
      </div>
    </section>
  );
}
