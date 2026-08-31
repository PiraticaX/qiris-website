import { useReveal } from "../lib/useReveal";

export default function Contact() {
  const ref = useReveal<HTMLDivElement>();

  return (
    <section id="contact" className="relative bg-graphite border-t border-line scroll-mt-24">
      <div className="container-xl py-28 md:py-40">
        <div ref={ref} className="reveal max-w-3xl">
          <h2 className="font-display font-medium text-paper text-balance leading-[1.02] text-4xl sm:text-5xl md:text-6xl">
            Build the next sensing frontier.
          </h2>
          <p className="mt-7 text-paper/60 leading-relaxed max-w-xl">
            Interested in quantum communication, quantum sensing, research partnerships or emerging
            applications? Start a conversation with QIRIS.
          </p>

          <a
            href="mailto:info@qiris.in"
            className="mt-10 inline-block font-display text-2xl sm:text-3xl text-paper border-b border-line hover:border-paper/50 transition-colors duration-200 pb-1"
          >
            info@qiris.in
          </a>

          <div className="mt-10">
            <a
              href="mailto:info@qiris.in"
              className="inline-flex items-center gap-2 bg-paper text-ink text-sm px-6 py-3.5 rounded-full hover:bg-paper/90 transition-colors duration-200"
            >
              Contact QIRIS <span aria-hidden="true">&rarr;</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
