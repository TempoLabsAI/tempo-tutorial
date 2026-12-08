import { ArrowUpRight } from "./_ui/icons";
import { defineControls } from "tempo-sdk/assets";
import { usePlayMode, usePlayMotion } from "./_playMode";
import { ShippyOrbit } from "./_shippyOrbit";
import { Sky } from "./_sky";
import { LandingHorizon } from "./_horizon";
import { Board } from "./_kit";

// Screen 1, the title card: a black sky with a few stars, Shippy in his
// rings on the right, the words on the left, and the landing page's
// colourful horizon below, its hot spot straight under him.

/** Centre of Shippy's orbit, in board px. */
const ORBIT: [number, number] = [735, 284];
/** Where the top of the horizon's rim sits, straight under Shippy. */
const HORIZON_Y = 468;
/** Size of Shippy and his rings. */
const SCALE = 0.7;

/** A picture of a storyboard's Play button. Not a control. */
function PlayButtonPicture() {
  return (
    <span
      aria-hidden
      className="flex size-6 items-center justify-center rounded-sm bg-[rgba(2,175,252,0.2)] text-[var(--blueberry-200)]"
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path
          d="M9.4453 6.423C9.26855 7.0945 8.43335 7.569 6.76285 8.51805C5.148 9.43545 4.3406 9.8942 3.68991 9.7098C3.4209 9.63355 3.1758 9.4888 2.97812 9.28935C2.5 8.80695 2.5 7.8713 2.5 6C2.5 4.1287 2.5 3.19305 2.97812 2.71066C3.1758 2.51123 3.4209 2.36644 3.68991 2.29021C4.3406 2.10583 5.148 2.56454 6.76285 3.48197C8.43335 4.43099 9.26855 4.9055 9.4453 5.577C9.51825 5.8542 9.51825 6.1458 9.4453 6.423Z"
          stroke="currentColor"
          strokeWidth="0.75"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/**
 * Lesson 01: the title card. Press Play and the stars and Shippy wake up;
 * with reduced motion on they hold still.
 */
export function DesignWithCode() {
  const inPlay = usePlayMode();
  const moving = usePlayMotion();
  return (
    <Board className="h-[600px] bg-[#050507]">
      {/* a few stars, then the landing page's horizon, cresting under Shippy */}
      <Sky playing={moving} />
      <LandingHorizon
        x={ORBIT[0]}
        y={HORIZON_Y}
        reach={ORBIT[0]}
        playing={moving}
      />

      <div className="absolute left-14 top-1/2 flex w-[480px] -translate-y-[58%] flex-col gap-5">
        <span className="text-[13px] font-medium uppercase tracking-[0.18em] text-text-secondary">
          01 / 05 · Welcome to Tempo
        </span>
        <h1 className="text-[64px] font-semibold leading-[66px] tracking-[-0.035em]">
          Design
          <br />
          with code.
        </h1>
        <p className="max-w-[395px] text-[17px] leading-[26px] text-text-secondary">
          A canvas that feels familiar.
          <br />
          Real code beneath everything you create.
        </p>
      </div>

      <div className="absolute right-6 top-5 z-20 flex items-center gap-2 text-[15px] font-medium text-text-primary">
        {inPlay ? (
          "You're in! Click outside to exit, then head right →"
        ) : (
          <>
            Press
            <PlayButtonPicture />
            Play up here
            <ArrowUpRight className="size-5 text-[var(--blueberry-300)]" />
          </>
        )}
      </div>

      <div
        className="pointer-events-none absolute"
        style={{
          left: ORBIT[0] - 190,
          top: ORBIT[1] - 190,
          scale: String(1.3 * SCALE),
        }}
      >
        <ShippyOrbit spinning={moving} />
      </div>
    </Board>
  );
}

defineControls(DesignWithCode, {});
