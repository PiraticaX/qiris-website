import qirisLogo from "../assets/logo.png";

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: number;
}

export default function Logo({
  className = "",
  showWordmark = true,
  size = 48,
}: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img
        src={qirisLogo}
        alt="QIRIS"
        className="h-auto w-auto shrink-0 select-none object-contain"
        style={{ height: size, width: "auto" }}
        draggable={false}
      />
    </div>
  );
}
