import type { Tint } from "./_content";
import blue from "./assets/backdrop-blue.jpg";
import green from "./assets/backdrop-green.jpg";
import leaf from "./assets/backdrop-leaf.jpg";
import orange from "./assets/backdrop-orange.jpg";
import purple from "./assets/backdrop-purple.jpg";

// The plates' backgrounds: soft, grainy blurs of colour, one per tint.
// The pictures are in ./assets. The tall ones are stored turned on their
// side so they cover a wide plate without being stretched.

type Picture = {
  src: string;
  /** Colour laid over the picture, lightening its darks towards that colour. */
  wash?: string;
  /** A CSS filter on the picture. */
  filter?: string;
};

const PICTURES: Record<Tint, Picture> = {
  mint: { src: green },
  leaf: { src: leaf },
  sky: { src: blue },
  // The orange picture is much darker than the others, with a near-black
  // corner. The wash lifts it to a pale apricot, with a little yellow and
  // pink in it, so it sits with the rest of the set.
  gold: {
    src: orange,
    wash: "radial-gradient(70% 90% at 12% 12%, #FFE9A6 0%, rgba(255,233,166,0) 70%), linear-gradient(115deg, #FBB26B 0%, #F8A27C 100%)",
  },
  lilac: { src: purple },
  // Stand-in until there is a pink picture: the purple one, turned to pink.
  rose: { src: purple, filter: "hue-rotate(52deg) saturate(1.05)" },
};

/**
 * Fills its (relative) parent. `seed` picks which part of the picture shows
 * and whether it is mirrored, so plates of one tint are not the same crop.
 */
export function Backdrop({ tint, seed }: { tint: Tint; seed: number }) {
  const { src, wash, filter } = PICTURES[tint];
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Larger than the plate on every side, so the picture always covers
          it, whatever the plate's shape, with room to choose a crop. */}
      <div
        className="absolute -inset-[18%]"
        style={{
          backgroundImage: `url(${src})`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundPosition: `${(seed * 37) % 100}% ${(seed * 61) % 100}%`,
          transform: seed % 2 === 1 ? "scaleX(-1)" : undefined,
          filter,
        }}
      />
      {wash ? (
        <div
          className="absolute inset-0 opacity-80 mix-blend-screen"
          style={{ backgroundImage: wash }}
        />
      ) : null}
    </div>
  );
}
