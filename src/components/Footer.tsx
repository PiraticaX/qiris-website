import Logo from "./Logo";

const LINKS = [
  { label: "Technology", href: "#technology" },
  { label: "Communication", href: "#communication" },
  { label: "Sensing", href: "#sensing" },
  { label: "Applications", href: "#applications" },
  { label: "Research", href: "#research" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  return (
    <footer className="relative bg-ink border-t border-line">
      <div className="container-xl py-16 md:py-20">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-12">
          <div>
            <Logo size={30} />
            <p className="mt-4 text-sm text-mist">An Aion-IA Company</p>
            <p className="text-sm text-mist">Quantum Communication &amp; Sensing</p>
            <a
              href="mailto:info@qiris.in"
              className="inline-block mt-4 text-sm text-paper/80 hover:text-paper border-b border-transparent hover:border-line transition-colors duration-200"
            >
              info@qiris.in
            </a>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-3">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-paper/60 hover:text-paper transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-16 pt-8 border-t border-line">
          <p className="text-xs text-mist">© 2026 QIRIS. An Aion-IA Company. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
