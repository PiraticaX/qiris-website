import qirisLogo from "../assets/qiris-logo.png";

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: number;
}

/**
 * QIRIS brand mark. Uses the supplied logo asset (white mark on a black
 * circular badge) at all sizes rather than redrawing it — per brief, the
 * original asset is never distorted or replaced.
 */
export default function Logo({ className = "", showWordmark = true, size = 30 }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img
        src={qirisLogo}
        alt="QIRIS"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="shrink-0 select-none"
        draggable={false}
      />
      {showWordmark && (
        <span className="font-display text-[1.15rem] font-medium tracking-tight leading-none text-paper">
          QIRIS
        </span>
      )}
    </div>
  );
}
