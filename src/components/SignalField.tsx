interface SignalFieldProps {
  className?: string;
  variant?: "hero" | "compact";
}

/**
 * The recurring QIRIS visual motif: a faint ambient signal resolves into a
 * drawn waveform, with discrete points snapping into place along it —
 * "something invisible exists, QIRIS detects it, information emerges."
 * Pure SVG + CSS, no canvas/WebGL, so it stays cheap on mobile.
 */
export default function SignalField({ className = "", variant = "hero" }: SignalFieldProps) {
  const points = [96, 210, 324, 438, 552, 666];

  return (
    <svg
      viewBox="0 0 760 320"
      className={className}
      role="img"
      aria-label="Abstract visualization of a faint signal resolving into precise measurement points"
    >
      {/* fine measurement grid */}
      <g stroke="#B7BEC7" strokeOpacity="0.07" strokeWidth="1">
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 69} y1="0" x2={i * 69} y2="320" />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 64} x2="760" y2={i * 64} />
        ))}
      </g>

      {/* ambient, barely-visible pre-signal */}
      <g className="signal-ambient" opacity={variant === "hero" ? 0.35 : 0.2}>
        <path
          d="M0,180 C 60,150 100,210 160,175 C 220,140 260,205 320,170 C 380,135 420,200 480,168 C 540,136 580,195 640,165 C 690,140 730,175 760,160"
          fill="none"
          stroke="#8A9199"
          strokeWidth="1"
        />
      </g>

      {/* resolved waveform */}
      <path
        d="M0,200 C 80,200 80,120 160,120 C 240,120 240,220 320,220 C 400,220 400,100 480,100 C 560,100 560,210 640,210 C 700,210 720,150 760,150"
        fill="none"
        stroke="#F3F2EE"
        strokeWidth="1.4"
        className="signal-line"
      />

      {/* resolved measurement points */}
      {points.map((x, i) => {
        const yMap: Record<number, number> = {
          96: 158,
          210: 132,
          324: 190,
          438: 118,
          552: 178,
          666: 158,
        };
        return (
          <g key={x} className="signal-point" style={{ animationDelay: `${1.9 + i * 0.16}s` }}>
            <circle cx={x} cy={yMap[x]} r="3.2" fill="#F3F2EE" />
            <circle cx={x} cy={yMap[x]} r="9" fill="none" stroke="#8FA79B" strokeOpacity="0.5" strokeWidth="0.6" />
          </g>
        );
      })}
    </svg>
  );
}
