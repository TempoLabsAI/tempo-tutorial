import { useEffect, useRef } from "react";
import { CursorMascot } from "./_ui/cursor-mascot";

// Shippy at the centre of his orbit: four thin glass rings crossing at
// different angles, four small stars riding them and a long thruster beam,
// as on the Welcome to Tempo screen.

const SIZE = 380;
const C = SIZE / 2;

// Every ring is the same circle, squashed vertically and turned to its own
// angle. These are the angles at rest, measured from the Welcome to Tempo
// screen (the last one is not readable there and is placed by eye).
const RING_RADIUS = 172;
const RING_ANGLES = [-3, 50.7, 94, 140];

// The whole system turns once every 34s while its squash breathes between
// 0.44 and 0.22 every 11s. The two never line up until 374s, so it does not
// read as a loop.
const SPIN_SECONDS = 34;
const SQUASH_SECONDS = 11;
const SQUASH_REST = 0.33;
const SQUASH_SWING = 0.11;

// `at` is where the star sits on its ring at rest, in degrees from the ring's
// right end; `period` is how long it takes to go round.
// `twist` and `pulse` are how long its sparkle and its core take to breathe.
// The four are the lesson screens' colours: purple, green, orange and blue.
const STARS = [
  { ring: 2, at: 114, period: 12.56, color: "#B79CF5", twist: 2.4, pulse: 1.7 },
  { ring: 3, at: 123, period: 14.94, color: "#A6DB74", twist: 3.1, pulse: 2.3 },
  { ring: 1, at: 37, period: 15.49, color: "#F5A56B", twist: 2.7, pulse: 1.9 },
  { ring: 2, at: 296, period: 16.56, color: "#7FC2F5", twist: 3.4, pulse: 2.1 },
];

type Half = "far" | "near";

/** Where everything is, `t` seconds into the motion. 0 is the resting pose. */
function poseAt(t: number) {
  const squash =
    SQUASH_REST + SQUASH_SWING * Math.sin((t / SQUASH_SECONDS) * Math.PI * 2);
  const spin = (t / SPIN_SECONDS) * 360;
  return {
    squash,
    rings: RING_ANGLES.map((rest) => rest + spin),
    stars: STARS.map((s) => {
      const turn = ((s.at + (t / s.period) * 360) * Math.PI) / 180;
      return {
        x: RING_RADIUS * Math.cos(turn),
        y: RING_RADIUS * squash * Math.sin(turn),
        // The top of a ring is its far side, the bottom its near side.
        half: (Math.sin(turn) < 0 ? "far" : "near") as Half,
      };
    }),
  };
}

const ringTransform = (angle: number) =>
  `translate(${C} ${C}) rotate(${angle.toFixed(3)})`;
// Undoes the ring's turn so the star's flare stays upright.
const starTransform = (x: number, y: number, ringAngle: number) =>
  `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(-ringAngle).toFixed(3)})`;

/** Moves the rings and stars inside `root` to the pose at `t`. */
function applyPose(root: HTMLElement, t: number) {
  const pose = poseAt(t);
  root.querySelectorAll<SVGGElement>("[data-ring]").forEach((el) => {
    const i = Number(el.dataset.ring);
    el.setAttribute("transform", ringTransform(pose.rings[i]));
  });
  root.querySelectorAll<SVGEllipseElement>("[data-ring-line]").forEach((el) => {
    el.setAttribute("ry", (RING_RADIUS * pose.squash).toFixed(2));
  });
  root.querySelectorAll<SVGGElement>("[data-star]").forEach((el) => {
    const j = Number(el.dataset.star);
    const star = pose.stars[j];
    el.setAttribute(
      "transform",
      starTransform(star.x, star.y, pose.rings[STARS[j].ring]),
    );
    // Hidden, not removed, so its sparkle keeps time across the two halves.
    el.style.visibility = el.dataset.half === star.half ? "" : "hidden";
  });
}

/**
 * One of the coloured lights on the rings, centred on the origin. Four
 * layers: a wide bloom, a tighter glow, a solid core and a thin sparkle
 * cross that twists as it breathes.
 */
function Star({ index, alive }: { index: number; alive: boolean }) {
  const { twist, pulse } = STARS[index];
  return (
    <>
      <circle r={17} fill={`url(#otv-star-bloom-${index})`} />
      <circle r={9} fill={`url(#otv-star-glow-${index})`} />
      <circle
        r={2.2}
        fill="#FFFFFF"
        className={alive ? "otv-star-core" : undefined}
        style={{ animationDuration: `${pulse}s` }}
      />
      <g
        className={alive ? "otv-star-spikes" : undefined}
        style={{ animationDuration: `${twist}s` }}
      >
        <rect
          x={-8}
          y={-0.35}
          width={16}
          height={0.7}
          fill="url(#otv-flare)"
          transform="rotate(45)"
        />
        <rect
          x={-8}
          y={-0.35}
          width={16}
          height={0.7}
          fill="url(#otv-flare)"
          transform="rotate(-45)"
        />
      </g>
    </>
  );
}

/**
 * One half of every ring, with the stars currently on that half. The far
 * halves are drawn behind Shippy and the near halves in front of him.
 */
function RingHalves({ half, alive }: { half: Half; alive: boolean }) {
  const rest = poseAt(0);
  return (
    <svg
      width={SIZE}
      height={SIZE}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className={`pointer-events-none absolute inset-0 overflow-visible ${half === "far" ? "z-0" : "z-[3]"}`}
    >
      {RING_ANGLES.map((_, i) => (
        <g key={i} data-ring={i} transform={ringTransform(rest.rings[i])}>
          <ellipse
            data-ring-line
            rx={RING_RADIUS}
            ry={RING_RADIUS * rest.squash}
            fill="none"
            stroke="url(#otv-glass)"
            strokeWidth={0.9}
            clipPath={`url(#otv-half-${half})`}
          />
          {STARS.map((s, j) =>
            s.ring === i ? (
              <g
                key={j}
                data-star={j}
                data-half={half}
                transform={starTransform(
                  rest.stars[j].x,
                  rest.stars[j].y,
                  rest.rings[i],
                )}
                style={{
                  visibility:
                    rest.stars[j].half === half ? undefined : "hidden",
                }}
              >
                <Star index={j} alive={alive} />
              </g>
            ) : null,
          )}
        </g>
      ))}
    </svg>
  );
}

/** Gradients and the two half-plane clips, shared by both ring layers. */
function OrbitDefs() {
  const reach = RING_RADIUS + 4;
  return (
    <svg width={0} height={0} className="absolute" aria-hidden>
      <defs>
        {/* Glass: each ring catches light at its two ends, with a trace of
            colour, and thins out through the middle. */}
        <linearGradient id="otv-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.78" />
          <stop offset="0.2" stopColor="#F4F5FF" stopOpacity="0.4" />
          <stop offset="0.55" stopColor="#F4F5FF" stopOpacity="0.26" />
          <stop offset="0.86" stopColor="#F4F5FF" stopOpacity="0.44" />
          <stop offset="0.97" stopColor="#FFE6D8" stopOpacity="0.8" />
          <stop offset="1" stopColor="#FFC9D6" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="otv-flare" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.3" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="0.7" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        {STARS.map((s, i) => (
          <radialGradient key={`bloom-${i}`} id={`otv-star-bloom-${i}`}>
            <stop offset="0" stopColor={s.color} stopOpacity="0.2" />
            <stop offset="0.5" stopColor={s.color} stopOpacity="0.07" />
            <stop offset="1" stopColor={s.color} stopOpacity="0" />
          </radialGradient>
        ))}
        {STARS.map((s, i) => (
          <radialGradient key={`glow-${i}`} id={`otv-star-glow-${i}`}>
            <stop offset="0" stopColor={s.color} stopOpacity="0.38" />
            <stop offset="0.5" stopColor={s.color} stopOpacity="0.14" />
            <stop offset="1" stopColor={s.color} stopOpacity="0" />
          </radialGradient>
        ))}
        <clipPath id="otv-half-far" clipPathUnits="userSpaceOnUse">
          <rect x={-reach} y={-reach} width={reach * 2} height={reach} />
        </clipPath>
        <clipPath id="otv-half-near" clipPathUnits="userSpaceOnUse">
          <rect x={-reach} y={0} width={reach * 2} height={reach} />
        </clipPath>
      </defs>
    </svg>
  );
}

const ORBIT_STYLES = `
  /* a slow float with no hard turnaround */
  @keyframes otv-shippy-bob {
    0%, 100% { transform: translateY(0) }
    50%      { transform: translateY(-15px) }
  }
  .otv-shippy-bob { animation: otv-shippy-bob 3.6s cubic-bezier(.37,0,.63,1) infinite }
  @keyframes otv-beam-flicker {
    0%, 100% { opacity: .8 }
    50%      { opacity: 1 }
  }
  .otv-beam-flicker { animation: otv-beam-flicker .35s ease-in-out infinite }
  @keyframes otv-halo-breathe {
    0%, 100% { transform: scale(.9) }
    50%      { transform: scale(1.08) }
  }
  .otv-halo-breathe { animation: otv-halo-breathe 4.8s ease-in-out infinite }
  @keyframes otv-star-spikes {
    from { opacity: .35; transform: scale(.7) rotate(0deg) }
    to   { opacity: 1; transform: scale(1.05) rotate(20deg) }
  }
  .otv-star-spikes {
    transform-box: fill-box; transform-origin: center;
    animation: otv-star-spikes 2.6s ease-in-out infinite alternate;
  }
  @keyframes otv-star-core {
    from { opacity: .7; transform: scale(.85) }
    to   { opacity: 1; transform: scale(1.12) }
  }
  .otv-star-core {
    transform-box: fill-box; transform-origin: center;
    animation: otv-star-core 2s ease-in-out infinite alternate;
  }
  @media (prefers-reduced-motion: reduce) {
    .otv-shippy-bob, .otv-beam-flicker,
    .otv-halo-breathe, .otv-star-spikes, .otv-star-core { animation: none }
  }
`;

/**
 * Turns the rings and stars inside the returned element while `spinning`,
 * and puts them back when it stops.
 */
function useOrbitMotion(spinning: boolean) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !spinning) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      applyPose(root, (now - start) / 1000);
      frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(frame);
      applyPose(root, 0);
    };
  }, [spinning]);
  return rootRef;
}

/** Shippy's size inside the rings, against his drawn size. */
const SHIPPY = 1.1;
/** Where his nozzle ends up once he is scaled about his own middle. */
const NOZZLE = 208.4 - 12.5 * SHIPPY;

/**
 * Upright at rest. `spinning` turns the ring system, sends the stars around
 * their rings, flickers his beam and sets him floating.
 */
export function ShippyOrbit({ spinning = false }: { spinning?: boolean }) {
  const rootRef = useOrbitMotion(spinning);
  return (
    <div
      ref={rootRef}
      className="relative isolate"
      style={{ width: SIZE, height: SIZE }}
    >
      <style>{ORBIT_STYLES}</style>
      <OrbitDefs />
      {/* the light he sits in: white at the heart, violet at the rim */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[54%]">
        <div
          className={`size-[258px] rounded-full bg-[radial-gradient(circle_closest-side,rgba(255,255,255,0.2)_0%,rgba(201,179,245,0.1)_34%,rgba(142,108,224,0.04)_62%,rgba(142,108,224,0)_100%)] ${spinning ? "otv-halo-breathe" : ""}`}
        />
      </div>
      {/* the thruster's long beam, running down to the horizon */}
      <div className={spinning ? "otv-shippy-bob" : ""}>
        <div
          className={`pointer-events-none absolute h-[390px] rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.85)_0%,rgba(255,255,255,0.5)_30%,rgba(255,255,255,0.16)_68%,transparent_100%)] ${spinning ? "otv-beam-flicker" : ""}`}
          style={{
            top: NOZZLE + 1.5,
            width: 10 * SHIPPY,
            left: 189.5 - 5 * SHIPPY,
            filter: `blur(${(4.5 * SHIPPY).toFixed(1)}px)`,
          }}
        />
      </div>
      <RingHalves half="far" alive={spinning} />

      <div className="absolute left-1/2 top-1/2 z-[2] -translate-x-1/2 -translate-y-[38%]">
        <div className={spinning ? "otv-shippy-bob" : ""}>
          <div className="relative origin-center" style={{ scale: String(SHIPPY) }}>
            {/* the hot spot right at the nozzle */}
            <div className="pointer-events-none absolute left-[41.8px] top-[62px] h-[5px] w-[9.4px] rounded-full bg-white/55 blur-[3.5px]" />
            {/* The float is ours, so his own stays off. */}
            <CursorMascot />
          </div>
        </div>
      </div>

      <RingHalves half="near" alive={spinning} />
    </div>
  );
}
