import type { ReactNode } from "react";
import { Sparkles } from "./_ui/icons";
import { Button } from "./_ui/primitives";
import { usePlayMotion } from "./_playMode";
import { requestImportDesigns } from "./_tutorialBridge";
import type { Lesson, Step } from "./_content";
import { Sky } from "./_sky";
import { LandingHorizon } from "./_horizon";
import { Board, Plate } from "./_kit";

// The four lesson screens. All share the black page, the header and the
// plates; each has the arrangement that suits what it teaches:
//  - By hand: words on the left, a try-it area on the right, row by row
//  - Real code: two demos side by side, then one across
//  - Share and review: a zigzag down the page, each step joined to the next
//  - Your project: where to click, then the tour's send-off

function Header({ lesson }: { lesson: Lesson }) {
  return (
    <header className="flex flex-col gap-3">
      <span className="text-[13px] font-medium uppercase tracking-[0.18em] text-text-secondary">
        0{lesson.n} / 05
      </span>
      <h2 className="text-[40px] font-semibold leading-[46px] tracking-[-0.025em]">
        {lesson.title}
      </h2>
      <p className="text-[17px] leading-[26px] text-text-secondary">
        {lesson.subtitle}
      </p>
      {lesson.note ? (
        <p className="text-[14px] leading-[20px] text-text-secondary">
          {lesson.note}
        </p>
      ) : null}
    </header>
  );
}

/** A step's name with its line of copy under it as a subtitle. */
function StepWords({
  step,
  className = "",
  children,
}: {
  step: Step;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <h3 className="text-[24px] font-semibold leading-[30px] tracking-[-0.01em]">
        {step.title}
      </h3>
      <p className="text-[16px] leading-[24px] text-text-secondary">{step.body}</p>
      {children}
    </div>
  );
}

function Extras({ step }: { step: Step }) {
  return (
    <>
      {step.keys ? <div className="pt-2">{step.keys}</div> : null}
      {step.note ? (
        <p className="pt-1 text-[14px] leading-[21px] text-text-secondary">
          {step.note}
        </p>
      ) : null}
    </>
  );
}

/** By hand: words and keys on the left, the try-it area on the right. */
export function RowsLesson({ lesson }: { lesson: Lesson }) {
  return (
    <Board className="flex flex-col gap-12 bg-[#050507] p-14">
      <Header lesson={lesson} />
      {lesson.steps.map((step, i) => (
        <div key={i} className="flex flex-row gap-10">
          {/* words at the top, the keys to press at the bottom, so the
              column is used all the way down its plate */}
          <div className="flex w-[300px] shrink-0 flex-col justify-between gap-6 py-2">
            <StepWords step={step}>
              {step.note ? (
                <p className="pt-1 text-[14px] leading-[21px] text-text-secondary">
                  {step.note}
                </p>
              ) : null}
            </StepWords>
            {step.keys}
          </div>
          <Plate step={step} w={562} />
        </div>
      ))}
    </Board>
  );
}

/** Half the 902px content width, less the 36px gap between the pair. */
const HALF = 433;

/** Real code: two demos side by side, then one across the full width. */
export function GridLesson({ lesson }: { lesson: Lesson }) {
  const [first, second, ...rest] = lesson.steps;
  // the pair share a height: the taller of the two demos, with room around it
  const pairHeight =
    Math.round(
      Math.max(first.size[1], second.size[1]) *
        Math.min(1, (HALF - 56) / Math.max(first.size[0], second.size[0])),
    ) + 56;
  return (
    <Board className="flex flex-col gap-12 bg-[#050507] p-14">
      <Header lesson={lesson} />
      <div className="flex flex-row items-stretch gap-9">
        {[first, second].map((step, i) => (
          <div key={i} className="flex flex-col gap-5" style={{ width: HALF }}>
            <StepWords step={step} className="flex-1">
              <Extras step={step} />
            </StepWords>
            <Plate step={step} w={HALF} h={pairHeight} />
          </div>
        ))}
      </div>
      {rest.map((step, i) => (
        <div key={i} className="flex flex-col gap-5">
          <StepWords step={step}>
            <Extras step={step} />
          </StepWords>
          <Plate step={step} w={902} h={step.size[1] + 140} />
        </div>
      ))}
    </Board>
  );
}

const CARD_W = 560;
const CARD_H = 330;
const ROW_GAP = 48;

/**
 * Share and review: each step is a plate that alternates sides, with its
 * words beside it, joined to the next by a line that leaves the plate's side
 * and lands on the next one's top edge.
 */
export function ZigzagLesson({ lesson }: { lesson: Lesson }) {
  const { steps } = lesson;
  const rowTop = (i: number) => i * (CARD_H + ROW_GAP);
  return (
    <Board className="flex flex-col gap-12 bg-[#050507] p-14">
      <Header lesson={lesson} />
      <div className="relative flex flex-col" style={{ gap: ROW_GAP }}>
        {steps.map((step, i) => {
          const right = i % 2 === 1;
          return (
            <div
              key={i}
              className={`flex items-center gap-10 ${right ? "flex-row-reverse" : "flex-row"}`}
              style={{ height: CARD_H }}
            >
              <Plate step={step} w={CARD_W} h={CARD_H} />
              <StepWords
                step={step}
                className={`max-w-[280px] ${right ? "text-right" : ""}`}
              />
            </div>
          );
        })}
        {/* the joins, in the steps' own px (the content is 902 wide) */}
        <svg
          aria-hidden
          className="pointer-events-none absolute left-0 top-0"
          width={902}
          height={rowTop(steps.length)}
          fill="none"
        >
          {steps.slice(0, -1).map((_, i) => {
            const fromRight = i % 2 === 1;
            const y = rowTop(i) + 250;
            const next = rowTop(i + 1);
            const x0 = fromRight ? 902 - CARD_W : CARD_W;
            const x1 = fromRight ? 168 : 734;
            const turn = fromRight ? 12 : -12;
            return (
              <g key={i}>
                <path
                  d={`M ${x0} ${y} H ${x1 + turn} Q ${x1} ${y} ${x1} ${y + 12} V ${next}`}
                  stroke="rgba(255,255,255,0.32)"
                  strokeWidth="1.5"
                />
                <circle cx={x0} cy={y} r="3" fill="rgba(255,255,255,0.75)" />
                <circle cx={x1} cy={next} r="3" fill="rgba(255,255,255,0.75)" />
              </g>
            );
          })}
        </svg>
      </div>
    </Board>
  );
}

/**
 * Your project: where to click to start one, then the tour's send-off, on
 * the first screen's stars and horizon.
 */
export function ProjectLesson({ lesson }: { lesson: Lesson }) {
  const moving = usePlayMotion();
  const [step] = lesson.steps;
  const ending = lesson.ending;
  return (
    <Board className="flex flex-col bg-[#050507]">
      <div className="flex flex-row items-center justify-between gap-10 p-14">
        <div className="flex flex-col gap-3">
          <span className="text-[13px] font-medium uppercase tracking-[0.18em] text-text-secondary">
            0{lesson.n} / 05
          </span>
          <h2 className="text-[40px] font-semibold leading-[46px] tracking-[-0.025em]">
            {lesson.title}
          </h2>
          <p className="text-[17px] leading-[26px] text-text-secondary">
            {lesson.subtitle}
          </p>
        </div>
        <Plate step={step} w={424} h={456} />
      </div>

      {ending ? (
        <div className="relative h-[330px] overflow-hidden border-t border-border-primary">
          <Sky playing={moving} clear={[[30, 30, 990, 200]]} />
          <LandingHorizon x={507} y={250} reach={507} playing={moving} />
          <div className="absolute inset-x-14 top-[52px] flex flex-row items-end justify-between gap-10">
            <div className="flex flex-col gap-3">
              <span className="text-[13px] font-medium uppercase tracking-[0.18em] text-text-secondary">
                {ending.eyebrow}
              </span>
              <h3 className="whitespace-nowrap text-[48px] font-semibold leading-[54px] tracking-[-0.03em]">
                {ending.title}
              </h3>
              <p className="whitespace-nowrap text-[17px] leading-[26px] text-text-secondary">
                {ending.body}
              </p>
            </div>
            <Button variant="primary" size="lg" onClick={requestImportDesigns}>
              <Sparkles className="size-5" />
              Import designs
            </Button>
          </div>
        </div>
      ) : null}
    </Board>
  );
}
