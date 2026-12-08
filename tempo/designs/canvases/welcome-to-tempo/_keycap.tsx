import type { ReactNode } from "react";

/**
 * A keyboard key (OS hardware, not Tempo UI), drawn flat and at native size
 * so it stays crisp. The design-system Kbd is an inline shortcut hint and
 * gets blurry and thin-bordered when scaled up, so the big tutorial keys use
 * this instead.
 */

type KeycapTone = "dark" | "light";
type KeycapSize = "sm" | "md" | "lg";

const TONE: Record<
  KeycapTone,
  { cap: string; face: string; glyph: string; label: string }
> = {
  dark: {
    // Flat: one even fill, a hairline edge and a thin lip underneath. No
    // bezel and no raised face.
    cap: "bg-[#242428] border border-white/[0.09] shadow-[0_2px_0_rgba(0,0,0,0.45)]",
    face: "",
    glyph: "text-white/90",
    label: "text-white/50",
  },
  light: {
    cap: "bg-[#F4F3F0] border border-black/10 shadow-[0_2px_0_rgba(0,0,0,0.12)]",
    face: "",
    glyph: "text-[#1C1C1E]",
    label: "text-black/45",
  },
};

const SIZE: Record<
  KeycapSize,
  {
    square: string;
    wide: string;
    radius: string;
    faceRadius: string;
    glyph: string;
    label: string;
  }
> = {
  sm: {
    square: "h-[44px] w-[44px]",
    wide: "h-[44px] w-[56px]",
    radius: "rounded-[10px]",
    faceRadius: "rounded-[6px]",
    glyph: "text-[17px]",
    label: "text-[8px]",
  },
  md: {
    square: "h-[52px] w-[52px]",
    wide: "h-[52px] w-[68px]",
    radius: "rounded-[11px]",
    faceRadius: "rounded-[9px]",
    glyph: "text-[20px]",
    label: "text-[9px]",
  },
  lg: {
    square: "h-[76px] w-[76px]",
    wide: "h-[76px] w-[96px]",
    radius: "rounded-[16px]",
    faceRadius: "rounded-[11px]",
    glyph: "text-[28px]",
    label: "text-[10px]",
  },
};

export function KeycapStyles() {
  return (
    <style>{`
      @keyframes otv-keypress {
        0%, 14%, 46%, 100% { transform: translateY(0); filter: brightness(1) }
        20%, 40% { transform: translateY(2px); filter: brightness(0.9) }
      }
    `}</style>
  );
}

export function Keycap({
  children,
  label,
  tone = "dark",
  size = "lg",
  wide = false,
  press = "none",
}: {
  children: ReactNode;
  /** Small secondary legend under the glyph, e.g. "command". */
  label?: string;
  tone?: KeycapTone;
  size?: KeycapSize;
  wide?: boolean;
  /** Loop a subtle press. "first" goes down, "second" follows a beat later. */
  press?: "none" | "first" | "second";
}) {
  const t = TONE[tone];
  const s = SIZE[size];
  const pressClass =
    press === "first"
      ? "animate-[otv-keypress_2.8s_ease-in-out_infinite]"
      : press === "second"
        ? "animate-[otv-keypress_2.8s_ease-in-out_infinite] [animation-delay:180ms]"
        : "";
  return (
    <span
      className={`relative inline-flex shrink-0 select-none ${wide ? s.wide : s.square} ${s.radius} ${t.cap} ${pressClass}`}
    >
      <span
        className={`flex h-full w-full flex-col items-center justify-center gap-0.5 ${s.faceRadius} ${t.face}`}
      >
        <span
          className={`font-sans leading-none font-medium tracking-[-0.01em] ${s.glyph} ${t.glyph}`}
        >
          {children}
        </span>
        {label ? (
          <span
            className={`font-sans leading-none font-medium tracking-[0.02em] ${s.label} ${t.label}`}
          >
            {label}
          </span>
        ) : null}
      </span>
    </span>
  );
}
