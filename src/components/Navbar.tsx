import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";

const LINKS = [
  { label: "Technology", href: "#technology" },
  { label: "Communication", href: "#communication" },
  { label: "Sensing", href: "#sensing" },
  { label: "Applications", href: "#applications" },
  { label: "Research", href: "#research" },
  { label: "About", href: "#about" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-500 ${
        scrolled ? "bg-ink/85 backdrop-blur-md border-b border-line" : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="container-xl flex items-center justify-between h-16 md:h-[4.5rem]">
        <a href="#top" className="flex items-center gap-3 text-paper" aria-label="QIRIS home">
          <Logo size={24} />
          <span className="hidden sm:inline font-mono text-[0.65rem] text-mist tracking-wide border-l border-line pl-3 leading-none">
            An Aion-IA Company
          </span>
        </a>

        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[0.8rem] text-paper/75 hover:text-paper transition-colors duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href="mailto:info@qiris.in"
          className="hidden lg:inline-flex items-center gap-2 text-[0.8rem] text-paper border border-line hover:border-paper/50 rounded-full px-4 py-2 transition-colors duration-200"
        >
          Contact <span aria-hidden="true">&rarr;</span>
        </a>

        <button
          className="lg:hidden text-paper p-2 -mr-2"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="lg:hidden bg-ink border-t border-line">
          <nav className="container-xl flex flex-col py-4" aria-label="Mobile">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="py-3 text-[0.95rem] text-paper/85 border-b border-line/60 last:border-0"
              >
                {link.label}
              </a>
            ))}
            <a
              href="mailto:info@qiris.in"
              onClick={() => setMenuOpen(false)}
              className="mt-4 inline-flex items-center justify-center gap-2 text-[0.85rem] text-ink bg-paper rounded-full px-4 py-3"
            >
              Contact <span aria-hidden="true">&rarr;</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
