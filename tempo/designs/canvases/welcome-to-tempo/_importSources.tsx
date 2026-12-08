import { Button } from "./_ui/primitives";
import { ArrowUpRight, MousePointer2, Sparkles } from "./_ui/icons";
import { requestImportDesigns } from "./_tutorialBridge";
import { SamplePricing } from "./_samplePricing";
import { Plate } from "./_kit";
import type { Step } from "./_content";

// The ways to bring designs you already have into a project, one plate each:
// the sources the app's Import designs dialog takes, plus turning a page of
// your running app (a route storyboard) into an editable design with AI.

const STAR_PATH =
  "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z";
const PUZZLE_PATH =
  "M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z";

function ToolbarGlyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-3 shrink-0" fill="none" stroke="#5f6368" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

/** Chrome's light toolbar with the Tempo extension's capture popup open. */
function ChromeDemo() {
  return (
    <div className="w-[208px] overflow-hidden rounded-lg bg-white shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
      <div className="flex items-center gap-2 bg-[#f1f3f4] py-2 pl-2.5 pr-2">
        <div className="flex h-6 min-w-0 flex-1 items-center justify-between rounded-full bg-white px-2.5 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]">
          <span className="truncate text-[9px] text-[#3c4043]">yoursite.com/pricing</span>
          <ToolbarGlyph d={STAR_PATH} />
        </div>
        <span className="flex size-[18px] shrink-0 items-center justify-center rounded-[4px] bg-[#111] text-[10px] font-bold leading-none text-white ring-2 ring-[#a78bfa]/60">
          T
        </span>
        <ToolbarGlyph d={PUZZLE_PATH} />
        <span className="size-4 shrink-0 rounded-full bg-gradient-to-br from-[#8ab4f8] to-[#34a853]" />
      </div>
      <div className="relative h-[96px] bg-white">
        <div className="flex flex-col gap-1.5 p-3">
          <span className="h-1.5 w-20 rounded-full bg-[#e8eaed]" />
          <span className="h-1.5 w-14 rounded-full bg-[#e8eaed]" />
        </div>
        {/* the extension's popup, hanging from its icon */}
        <div className="absolute right-[38px] top-1.5 w-[104px] rounded-md bg-white p-2 shadow-[0_4px_16px_rgba(0,0,0,0.18),0_0_0_1px_rgba(0,0,0,0.06)]">
          <span className="block text-[8px] font-medium text-[#202124]">Tempo</span>
          <span className="mt-0.5 block text-[7px] text-[#5f6368]">Send this page to your canvas</span>
          <span className="mt-1.5 block rounded-[3px] bg-[#111] py-1 text-center text-[7px] font-medium text-white">
            Capture page
          </span>
        </div>
      </div>
    </div>
  );
}

/** The Figma mark. */
function FigmaDemo() {
  return (
    <svg viewBox="0 0 38 57" width={44} height={66} aria-label="Figma">
      <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE" />
      <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83" />
      <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#FF7262" />
      <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E" />
      <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF" />
    </svg>
  );
}

/** A real screenshot (the sample pricing page) being dragged in. */
function ScreenshotDemo() {
  return (
    <div className="relative p-3">
      <div className="-rotate-3 overflow-hidden rounded-md shadow-[0_16px_36px_rgba(0,0,0,0.45)] ring-1 ring-white/40">
        <SamplePricing width={136} />
      </div>
      <MousePointer2 className="absolute bottom-1 right-2 size-4 fill-white text-[#141414] drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" />
    </div>
  );
}

function MiniPage({ selected = false }: { selected?: boolean }) {
  return (
    <div className="flex h-[66px] w-[70px] flex-col gap-1.5 rounded-[4px] bg-[#f4f4f6] p-2 shadow-[0_6px_16px_rgba(0,0,0,0.3)]">
      <span className="h-1.5 w-9 rounded-full bg-[#c8c8d0]" />
      <span
        className={
          selected
            ? "relative h-6 rounded-[2px] bg-white outline outline-1 outline-[#7c5cff]"
            : "h-6 rounded-[2px] bg-white"
        }
      >
        {selected ? (
          <>
            <span className="absolute -left-[3px] -top-[3px] size-1.5 border border-[#7c5cff] bg-white" />
            <span className="absolute -right-[3px] -top-[3px] size-1.5 border border-[#7c5cff] bg-white" />
            <span className="absolute -bottom-[3px] -left-[3px] size-1.5 border border-[#7c5cff] bg-white" />
            <span className="absolute -bottom-[3px] -right-[3px] size-1.5 border border-[#7c5cff] bg-white" />
          </>
        ) : null}
      </span>
      <span className="h-1.5 w-6 rounded-full bg-[#dcdce2]" />
    </div>
  );
}

/** A live page of the running app becoming an editable design. */
function LiveAppDemo() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex flex-col gap-1">
        <span className="flex items-center gap-1 text-[9px] font-medium text-white">
          <span className="size-1.5 rounded-full bg-[#28c840]" />
          Live page
        </span>
        <MiniPage />
      </div>
      <Sparkles className="mt-3 size-4 text-white" />
      <div className="flex flex-col gap-1">
        <span className="text-[9px] font-medium text-white">Editable</span>
        <MiniPage selected />
      </div>
    </div>
  );
}

const SOURCES: { title: string; body: string; step: Step }[] = [
  {
    title: "Chrome extension",
    body: "Capture any live page straight to your canvas.",
    step: { tint: "sky", Demo: ChromeDemo, size: [208, 128], frame: false },
  },
  {
    title: "Figma",
    body: "Drop in a .fig file or paste copied frames.",
    step: { tint: "lilac", Demo: FigmaDemo, size: [44, 66], frame: false },
  },
  {
    title: "Screenshots",
    body: "Drop or paste an image of any screen.",
    step: { tint: "gold", Demo: ScreenshotDemo, size: [160, 135], frame: false },
  },
  {
    title: "Your live app",
    body: "Ask AI to turn a page of your running app into an editable design.",
    step: { tint: "mint", Demo: LiveAppDemo, size: [176, 84], frame: false },
  },
];

/** Bring designs you already have: the line, the button, then a plate per source. */
export function ImportSources() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h3 className="text-[24px] font-semibold leading-[30px] tracking-[-0.01em]">
            Already have designs?
          </h3>
          <p className="text-[16px] leading-[24px] text-text-secondary">
            Once your project is open, bring them in from any of these.
          </p>
        </div>
        {/* Opens the app's real Import designs dialog (in Play). */}
        <Button variant="outline" size="sm" onClick={requestImportDesigns}>
          Import designs
          <ArrowUpRight className="size-3.5" />
        </Button>
      </div>
      <div className="grid grid-cols-4 gap-4">
        {SOURCES.map((source) => (
          <div key={source.title} className="flex flex-col gap-3">
            <Plate step={source.step} w={213} h={160} />
            <div className="flex flex-col gap-1">
              <span className="text-[15px] font-medium text-text-primary">
                {source.title}
              </span>
              <span className="text-[13px] leading-[19px] text-text-secondary">
                {source.body}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
