// The stars behind the title card and the send-off: a sparse scatter of
// small white dots that twinkle while the board is played.

const BOARD_W = 1014;

// Fixed pseudo-random numbers so every render (and every capture) matches.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// Four speeds and a scattered head start each: dots that never fall into
// step with each other.
const TWINKLES = [1.8, 2.6, 3.4, 2.2];

// 22 across the top 440px, none on the title card's words and fewer around
// them.
const STARS = (() => {
  const next = seeded(71);
  const stars: { x: number; y: number; r: number; dur: number; delay: number }[] =
    [];
  while (stars.length < 22) {
    const x = next() * BOARD_W;
    const y = 10 + next() * 440;
    const chance = next();
    if (x > 30 && x < 420 && y > 140 && y < 420) continue;
    if (x < 440 && chance < 0.5) continue;
    const dur = TWINKLES[stars.length % TWINKLES.length];
    stars.push({ x, y, r: 0.5 + next() * 0.8, dur, delay: -next() * dur });
  }
  return stars;
})();

const SKY_STYLES = `
  @keyframes otv-twinkle {
    0%, 100% { opacity: .12 }
    50%      { opacity: .85 }
  }
  .otv-twinkle { animation: otv-twinkle 2s ease-in-out infinite }
  @media (prefers-reduced-motion: reduce) {
    .otv-twinkle { animation-play-state: paused !important }
  }
`;

/** A box to keep stars out of: left, top, right, bottom, in board px. */
export type ClearBox = [number, number, number, number];

/**
 * Fills its (relative) parent. `clear` lists words to keep stars away from,
 * so no dot lands beside them like a stray full stop.
 */
export function Sky({
  playing,
  clear = [],
}: {
  playing: boolean;
  clear?: ClearBox[];
}) {
  const stars = STARS.filter(
    (s) =>
      !clear.some(([l, t, r, b]) => s.x > l && s.x < r && s.y > t && s.y < b),
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <style>{SKY_STYLES}</style>
      <svg width="100%" height="100%" className="absolute inset-0" aria-hidden>
        {stars.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#FFFFFF"
            className="otv-twinkle"
            style={{
              animationDuration: `${s.dur}s`,
              animationDelay: `${s.delay}s`,
              // Held mid-twinkle at rest, so the still is not flat.
              animationPlayState: playing ? "running" : "paused",
            }}
          />
        ))}
      </svg>
    </div>
  );
}
