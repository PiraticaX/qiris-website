import { Compass, Mountain, ShieldHalf, Building2, Radio, FlaskConical } from "lucide-react";
import { useReveal } from "../lib/useReveal";

const APPLICATIONS = [
  {
    icon: Compass,
    title: "Navigation",
    copy: "New approaches to precision inertial navigation and positioning.",
  },
  {
    icon: Mountain,
    title: "Geophysics",
    copy: "Detect subtle variations in gravitational and magnetic fields.",
  },
  {
    icon: ShieldHalf,
    title: "Aerospace & Defence",
    copy: "Advanced sensing, navigation, timing and detection.",
  },
  {
    icon: Building2,
    title: "Infrastructure",
    copy: "Highly sensitive monitoring of physical and structural changes.",
  },
  {
    icon: Radio,
    title: "Telecommunications",
    copy: "Future quantum communication networks and secure information systems.",
  },
  {
    icon: FlaskConical,
    title: "Scientific Discovery",
    copy: "Push measurement toward previously difficult-to-observe physical phenomena.",
  },
];

export default function Applications() {
  const headRef = useReveal<HTMLDivElement>();

  return (
    <section id="applications" className="relative bg-graphite border-t border-line scroll-mt-24">
      <div className="container-xl py-28 md:py-36">
        <div ref={headRef} className="reveal max-w-2xl mb-4">
          <h2 className="font-display font-medium text-paper text-balance leading-[1.05] text-3xl sm:text-4xl md:text-[3.25rem]">
            Where quantum measurement matters.
          </h2>
        </div>
        <p className="text-sm text-mist mb-16 md:mb-20 max-w-xl">
          Potential application domains QIRIS is exploring as the technology matures.
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-line border border-line">
          {APPLICATIONS.map((app, i) => (
            <AppCard key={app.title} {...app} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function AppCard({
  icon: Icon,
  title,
  copy,
  index,
}: {
  icon: typeof Compass;
  title: string;
  copy: string;
  index: number;
}) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className="reveal bg-graphite px-6 py-10 md:px-8 md:py-12 group transition-colors duration-300 hover:bg-ink"
      style={{ transitionDelay: `${(index % 3) * 80}ms` }}
    >
      <Icon size={20} strokeWidth={1.3} className="text-mist group-hover:text-signal transition-colors duration-300 mb-6" aria-hidden="true" />
      <h3 className="font-display text-lg text-paper mb-2.5">{title}</h3>
      <p className="text-sm text-paper/55 leading-relaxed">{copy}</p>
    </div>
  );
}
