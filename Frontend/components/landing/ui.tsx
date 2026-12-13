import { useId, type ButtonHTMLAttributes, type ElementType, type ReactNode } from "react";
import { ArrowUp, Check } from "lucide-react";

export const wrap = "mx-auto w-full max-w-[1200px] px-5 md:px-10 xl:px-0";
export const sectionPad = "py-16 lg:py-24";

export function Logo() {
  return (
    <a href="#" className="flex items-center gap-2.5" aria-label="Sollnis Pay home">
      <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-brand font-display font-bold text-dark">S</span>
      <span className="font-display text-xl font-bold">Sollnispay</span>
    </a>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: "primary" | "outline" | "dark";
};

export function Button({ children, variant = "primary", className = "", type = "button", ...props }: BtnProps) {
  const styles = {
    primary: "bg-brand text-dark",
    outline: "border-[1.5px] border-line text-cream",
    dark: "bg-dark text-cream",
  }[variant];
  return (
    <button
      type={type}
      {...props}
      className={`h-14 rounded-full px-8 text-base font-bold transition-transform hover:scale-105 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function SectionHead({
  eyebrow,
  title,
  accent,
  sub,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  accent: string;
  sub?: string;
  align?: "left" | "center";
}) {
  const center = align === "center";
  return (
    <div className={`mb-10 lg:mb-14 ${center ? "mx-auto text-center" : ""}`}>
      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-xs font-medium text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-brand" />
        {eyebrow}
      </div>

      <h2 className="font-display text-[43px] font-semibold leading-[1.1]  lg:text-[65px]">
        {title}{" "}
        <span className="font-accent text-[1em] font-normal italic tracking-normal text-brand">
          {accent}
        </span>
      </h2>

      {sub && (
        <p className={`mt-5 max-w-xl text-base leading-relaxed text-muted lg:text-lg ${center ? "mx-auto" : ""}`}>
          {sub}
        </p>
      )}
    </div>
  );
}

export function CheckList({ items, tone = "light" }: { items: string[]; tone?: "light" | "dark" }) {
  return (
    <ul className="flex flex-col gap-3.5">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-3 text-base">
          <span className={`flex h-[26px] w-[26px] flex-none items-center justify-center rounded-full ${tone === "dark" ? "bg-dark text-brand" : "bg-brand text-dark"}`}>
            <Check size={15} />
          </span>
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Spinning circular-text sticker */
export function SpinBadge({ text, className = "", size = 150, bg = "#F58A1F", fg = "#1A110C" }: { text: string; className?: string; size?: number; bg?: string; fg?: string }) {
  const id = "b" + useId().replace(/:/g, "");
  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 140 140" className="absolute inset-0 animate-[orbit_14s_linear_infinite]">
        <circle cx="70" cy="70" r="70" fill={bg} />
        <defs>
          <path id={id} d="M70,70 m-50,0 a50,50 0 1,1 100,0 a50,50 0 1,1 -100,0" />
        </defs>
        <text fontSize="13" fontWeight="700" fill={fg} letterSpacing="2.4" style={{ fontFamily: "var(--font-grotesk), sans-serif" }}>
          <textPath href={`#${id}`}>{text}</textPath>
        </text>
      </svg>
      <span className="absolute inset-0 flex items-center justify-center" style={{ color: fg }}>
        <ArrowUp size={34} className="rotate-45" />
      </span>
    </div>
  );
}

export function FloatChip({ icon: Icon, text, className = "", duration = 6, delay = 0, light = false }: { icon: ElementType; text: string; className?: string; duration?: number; delay?: number; light?: boolean }) {
  return (
    <div
      className={`absolute z-10 flex animate-float items-center gap-2 rounded-2xl px-3.5 py-2.5 text-[13px] font-bold ${light ? "bg-cream text-dark shadow-[0_16px_30px_rgba(0,0,0,.4)]" : "border border-line bg-card text-cream"} ${className}`}
      style={{ animationDuration: `${duration}s`, animationDelay: `${delay}s` }}
    >
      <span className={`flex h-[26px] w-[26px] items-center justify-center rounded-full ${light ? "bg-brand text-dark" : "text-brand"}`}>
        <Icon size={light ? 15 : 16} />
      </span>
      {text}
    </div>
  );
}