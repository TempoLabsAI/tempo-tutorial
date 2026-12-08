import type { CSSProperties, ReactNode } from "react";

/** How thick the glass frame around a demo is. */
export const FRAME = 8;

/** A frame of frosted glass with a faint edge, around whatever it wraps. */
export function Glass({
  className = "",
  style,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-[20px] border border-white/15 bg-white/[0.14] shadow-[0_18px_40px_rgba(0,0,0,0.16)] backdrop-blur-md ${className}`}
      style={{ padding: FRAME - 1, ...style }}
    >
      {children}
    </div>
  );
}
