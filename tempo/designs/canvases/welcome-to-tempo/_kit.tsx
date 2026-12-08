import type { CSSProperties, ReactNode } from "react";
import { TutorialStyles } from "./_bits";
import { THEME_BRIDGE } from "./_themeBridge";
import type { Step } from "./_content";
import { Backdrop } from "./_backdrop";
import { FRAME, Glass } from "./_glass";

// The shared pieces: the board and the plates.

/** A tutorial screen: dark, themed like the app, 1014 wide. */
export function Board({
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
      data-theme="dark"
      data-tutorial-token-scope=""
      style={{ ...THEME_BRIDGE, ...style }}
      className={`relative isolate w-[1014px] overflow-hidden rounded-[8px] border border-border-primary font-sans text-text-primary ${className}`}
    >
      <TutorialStyles />
      {children}
    </div>
  );
}

/** The least room a demo's frame keeps from its plate's edge. */
const PAD = 16;

/**
 * A plate with a step's whole demo in it, over that step's backdrop. The
 * demo sits in a frame of frosted glass (unless the step frames itself), is
 * never cropped (it shrinks to fit if it has to) and is centred. Leave out
 * `h` and the plate takes the height that gives the frame the same room
 * above and below as at its sides.
 */
export function Plate({
  step,
  w,
  h,
  className = "",
}: {
  step: Step;
  w: number;
  h?: number;
  className?: string;
}) {
  const { Demo, size, tint, grow = 1 } = step;
  const framed = step.frame !== false;
  const edge = framed ? FRAME * 2 : 0;
  const fw = size[0] + edge;
  const fh = size[1] + edge;
  const zoom = Math.min(
    grow,
    (w - PAD * 2) / fw,
    h ? (h - PAD * 2) / fh : grow,
  );
  const sw = fw * zoom;
  const sh = fh * zoom;
  const height = h ?? Math.round(sh + (w - sw));
  const place = {
    left: (w - sw) / 2,
    top: (height - sh) / 2,
    width: fw,
    height: fh,
    transform: `scale(${zoom.toFixed(3)})`,
    transformOrigin: "0 0",
  };
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-[14px] ${className}`}
      style={{ width: w, height }}
    >
      {/* seeded by the demo's size, so plates of one tint still differ */}
      <Backdrop tint={tint} seed={size[0] + size[1]} />
      {framed ? (
        <Glass className="absolute" style={place}>
          <Demo />
        </Glass>
      ) : (
        <div className="absolute" style={place}>
          <Demo />
        </div>
      )}
    </div>
  );
}
