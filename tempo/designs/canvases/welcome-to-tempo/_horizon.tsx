import type { CSSProperties } from "react";

// The colourful horizon from Tempo's landing page, as a still: a dark disc
// rising from below with one hot spot on its edge, and the heat colours
// ringing out from it along the edge: straw, gold, bronze, purple, violet,
// blue, ice.
//
// On the landing page it is a live shader that plays an ignition and then
// keeps moving. That is too heavy to run on a tutorial board, and the
// tutorial wants it simply there. So this is the landing page's own still
// of it, the settled light it paints where the shader cannot run, with the
// same sizes and colours. The only motion is the hot spot, which drifts and
// breathes a little while the board is played; it is one small layer moved
// by the compositor, so it costs next to nothing.

/** The landing page's heat colours, and over them the horizon's own. */
const COLOURS = {
  "--tn-straw": "#f6e7b0c7",
  "--tn-gold": "#e2b25acc",
  "--tn-bronze": "#b8703ee0",
  "--tn-purple": "#8a43749e",
  "--tn-violet": "#5a3f9e7a",
  "--tn-blue": "#2f6db5",
  "--tn-ice": "#7fb3d1",
  "--tn-hole-straw": "#f6e7b07d",
  "--tn-hole-gold": "#e2b25a5e",
  "--tn-hole-bronze": "#b8703e66",
  "--tn-hole-purple": "#8a4374fa",
  "--tn-hole-violet": "#5a3f9ee0",
} as CSSProperties;

// The disc on a 1440px page, and how it and the light scale with the width
// they are given: the landing page's numbers.
const DISC = { radiusX: 1112, radiusY: 608, pageWidth: 1440, least: 0.5 };
const DRAWN_AT = 1440;
const SIZE = 1.24;

// The colours ring out from the crest, and the mask keeps only a soft band
// of them along the disc's edge.
const STYLES = `
  .otv-horizon {
    --tn-rx: calc(1112px * var(--tn-disc, 1));
    --tn-ry: calc(608px * var(--tn-disc, 1));
    background: radial-gradient(
      ellipse calc(735px * var(--tn-fit, 1)) calc(340px * var(--tn-up, 1)) at
        50% var(--tn-crest, 477px) in oklab,
      #fff6e6,
      var(--tn-hole-straw, var(--tn-straw)) 5%,
      var(--tn-hole-gold, var(--tn-gold)) 17%,
      var(--tn-hole-bronze, var(--tn-bronze)) 33%,
      var(--tn-hole-purple, var(--tn-purple)) 49%,
      var(--tn-hole-violet, var(--tn-violet)) 63%,
      var(--tn-hole-blue, var(--tn-blue)) 79%,
      var(--tn-hole-ice, var(--tn-ice))
    );
    -webkit-mask: radial-gradient(
      ellipse var(--tn-rx) var(--tn-ry) at 50% calc(var(--tn-crest, 477px) + var(--tn-ry)),
      transparent 99.7%, #000 99.95%, rgb(0 0 0 / 70%) 100.6%,
      rgb(0 0 0 / 34%) 103.5%, rgb(0 0 0 / 12%) 110%, transparent 124%
    );
    mask: radial-gradient(
      ellipse var(--tn-rx) var(--tn-ry) at 50% calc(var(--tn-crest, 477px) + var(--tn-ry)),
      transparent 99.7%, #000 99.95%, rgb(0 0 0 / 70%) 100.6%,
      rgb(0 0 0 / 34%) 103.5%, rgb(0 0 0 / 12%) 110%, transparent 124%
    );
  }
  /* The still has no line of light on the edge itself and little glow over
     the crest, both of which the live one has. Two more layers, cut by the
     same disc, put them back. */
  .otv-horizon-glow, .otv-horizon-rim, .otv-horizon-disc {
    --tn-rx: calc(1112px * var(--tn-disc, 1));
    --tn-ry: calc(608px * var(--tn-disc, 1));
  }
  /* the disc itself: the board's black, so no star shows through it */
  .otv-horizon-disc {
    background: #050507;
    -webkit-mask: radial-gradient(
      ellipse var(--tn-rx) var(--tn-ry) at 50% calc(var(--tn-crest, 477px) + var(--tn-ry)),
      #000 99.9%, transparent 100.05%
    );
    mask: radial-gradient(
      ellipse var(--tn-rx) var(--tn-ry) at 50% calc(var(--tn-crest, 477px) + var(--tn-ry)),
      #000 99.9%, transparent 100.05%
    );
  }
  /* light standing over the crest: pale and only faintly warm */
  .otv-horizon-glow {
    background: radial-gradient(
      ellipse calc(430px * var(--tn-fit, 1)) calc(150px * var(--tn-up, 1)) at 50% var(--tn-crest, 477px),
      rgb(255 246 232 / 30%), rgb(236 206 160 / 13%) 30%,
      rgb(196 140 120 / 7%) 58%, transparent 100%
    );
    -webkit-mask: radial-gradient(
      ellipse var(--tn-rx) var(--tn-ry) at 50% calc(var(--tn-crest, 477px) + var(--tn-ry)),
      transparent 99.9%, #000 100.05%
    );
    mask: radial-gradient(
      ellipse var(--tn-rx) var(--tn-ry) at 50% calc(var(--tn-crest, 477px) + var(--tn-ry)),
      transparent 99.9%, #000 100.05%
    );
  }
  /* a hairline along the edge, white-hot at the crest and cooling outward */
  .otv-horizon-rim {
    background: radial-gradient(
      ellipse calc(735px * var(--tn-fit, 1)) calc(340px * var(--tn-up, 1)) at 50% var(--tn-crest, 477px),
      #fffaf2, #f7ecd4 12%, #e6c9a8 26%, #cf9a8c 42%, #a968a8 60%, #7566c8 78%, #5f95d6
    );
    -webkit-mask: radial-gradient(
      ellipse var(--tn-rx) var(--tn-ry) at 50% calc(var(--tn-crest, 477px) + var(--tn-ry)),
      transparent 99.86%, #000 99.97%, #000 100.08%, transparent 100.3%
    );
    mask: radial-gradient(
      ellipse var(--tn-rx) var(--tn-ry) at 50% calc(var(--tn-crest, 477px) + var(--tn-ry)),
      transparent 99.86%, #000 99.97%, #000 100.08%, transparent 100.3%
    );
  }
  @keyframes otv-hot-drift {
    from { transform: translateX(-34px) scale(0.92); opacity: 0.7 }
    to   { transform: translateX(34px) scale(1.08); opacity: 1 }
  }
  .otv-hot-moving { animation: otv-hot-drift 9s ease-in-out infinite alternate }
  @media (prefers-reduced-motion: reduce) {
    .otv-hot-moving { animation: none }
  }
`;

/**
 * The horizon, cresting at (`x`, `y`) in its (relative) parent's px. `reach`
 * is how far it extends to each side of `x`; the disc is sized from that,
 * as it is from the page's width on the landing page. `playing` lets the
 * hot spot drift.
 */
export function LandingHorizon({
  x,
  y,
  reach,
  playing = false,
}: {
  x: number;
  y: number;
  reach: number;
  playing?: boolean;
}) {
  const width = reach * 2;
  const disc = Math.max(DISC.least, width / DISC.pageWidth) * SIZE;
  const fit = Math.min(2.5, Math.max(0.2, width / DRAWN_AT));
  const up = 0.4 + 0.6 * fit;
  return (
    <>
      <style>{STYLES}</style>
      <div
        aria-hidden
        className="pointer-events-none absolute top-0"
        style={
          {
            left: x - reach,
            width,
            // to the parent's bottom, so the disc covers all below its edge
            bottom: 0,
            "--tn-crest": `${y}px`,
            "--tn-disc": disc.toFixed(4),
            "--tn-fit": fit.toFixed(4),
            "--tn-up": up.toFixed(4),
            ...COLOURS,
          } as CSSProperties
        }
      >
        {/* held back a little: the still's blue end is stronger than the
            live horizon's */}
        <div className="otv-horizon absolute inset-0 opacity-70" />
        <div className="otv-horizon-disc absolute inset-0" />
        <div className="otv-horizon-glow absolute inset-0" />
        <div className="otv-horizon-rim absolute inset-0" />
      </div>
      {/* The hot spot. The edge is all but level this close to the crest,
          so a box that ends on it is enough to keep the glow above it. */}
      <div
        aria-hidden
        className="pointer-events-none absolute h-[90px] w-[360px] overflow-hidden"
        style={{ left: x - 180, top: y - 90 }}
      >
        <div
          className={`absolute bottom-[-34px] left-[70px] h-[68px] w-[220px] rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,250,242,0.7)_0%,rgba(248,236,214,0.24)_42%,rgba(248,236,214,0)_100%)] ${playing ? "otv-hot-moving" : ""}`}
        />
      </div>
    </>
  );
}
