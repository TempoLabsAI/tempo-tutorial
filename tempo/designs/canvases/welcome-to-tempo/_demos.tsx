import * as React from "react";
import { useState } from "react";
import {
  Check,
  Circle,
  Code2,
  Frame,
  HugeiconsIcon,
  MousePointer2,
  Share01Icon,
  Sparkles,
  Square,
  Type,
  X,
} from "./_ui/icons";
import { Avatar } from "@/design-system/primitives/Avatar";
import { Badge } from "@/design-system/primitives/Badge";
import { Button as AppButton } from "@/design-system/primitives/Button";
import { FilterChip } from "@/design-system/components/FilterChip";
import { HeartButton } from "@/design-system/components/HeartButton";
import { RatingStars } from "@/design-system/components/RatingStars";
import { CanvasContextMenu } from "./_ui/canvas-context-menu";
import {
  CanvasDesignToolbar,
  type CanvasToolbarItem,
} from "./_ui/canvas-design-toolbar";
import { ColumnIcon, PenToolIcon, RowIcon } from "./_ui/canvas-toolbar-icons";
import {
  ChangesPanel,
  type ChangesFile,
  type ChangesViewMode,
} from "./_ui/changes-panel";
import { CommentMessage, CommentPin, CommentThread } from "./_ui/comments";
import { Button, InlineResourceChip } from "./_ui/primitives";
import { CheckingState, SHARE_POPOVER_SURFACE } from "./_ui/share-progress";
import { PositionMatch } from "./_bits";
import { usePlayMotion } from "./_playMode";
import { ChatComposer } from "./_chat";
import { SidebarAddProjectPreview } from "./_finale";
import { Keycap } from "./_keycap";
import { SamplePricing } from "./_samplePricing";
import { Glass } from "./_glass";

// The try-it area of each step, lifted out of the lesson screens so a layout
// can place, zoom and crop it however it likes. Each one is the same real
// component the lesson used, at a fixed natural size (see content.tsx).

const noop = () => {};

// Same tools, icons, and shortcuts as the canvas toolbar in
// tempo-modules/canvas/renderer/design-shell/CanvasCenterPanel.tsx.
const TOOLBAR_ITEMS: CanvasToolbarItem[] = [
  {
    type: "button",
    id: "select",
    icon: <MousePointer2 className="size-4" strokeWidth={1.5} />,
    label: "Select",
    shortcut: { key: "v" },
  },
  {
    type: "dropdown-button",
    options: [
      {
        id: "draw-div",
        icon: <Frame className="size-4" strokeWidth={1.5} />,
        label: "Div",
        shortcut: { key: "f" },
      },
      {
        id: "draw-row",
        icon: <RowIcon />,
        label: "Row",
        shortcut: { key: "r", shift: true },
      },
      {
        id: "draw-column",
        icon: <ColumnIcon />,
        label: "Column",
        shortcut: { key: "c", shift: true },
      },
    ],
  },
  {
    type: "dropdown-button",
    options: [
      {
        id: "draw-element",
        icon: <Square className="size-4" strokeWidth={1.5} />,
        label: "Rectangle",
        shortcut: { key: "r" },
      },
      {
        id: "draw-shape-ellipse",
        icon: <Circle className="size-4" strokeWidth={1.5} />,
        label: "Ellipse",
        shortcut: { key: "o" },
      },
    ],
  },
  {
    type: "button",
    id: "pen",
    icon: <PenToolIcon className="size-4" />,
    label: "Pen",
    shortcut: { key: "p" },
  },
  {
    type: "dropdown-button",
    options: [
      {
        id: "text",
        icon: <Type className="size-4" strokeWidth={1.5} />,
        label: "Text",
        shortcut: { key: "t" },
      },
    ],
  },
];

/**
 * Draw: an empty box to drag in. The real canvas toolbar sits on top of its
 * corner, hanging past the box and the frame around it.
 */
export function DrawDemo() {
  return (
    <div className="relative h-[260px] w-[520px]">
      <div className="relative h-[260px] w-full rounded-xl border border-dashed border-white/25 bg-surface-container">
        <span className="absolute left-0 top-[118px] w-full text-center text-[14px] font-medium text-text-secondary">
          Draw here
        </span>
        <div className="absolute box-border w-[157px] h-[87px] left-[120px] top-[42px]" />
      </div>
      <div className="pointer-events-none absolute -bottom-3 -left-1 z-10 origin-bottom-left rotate-[-6deg] scale-[1.4] drop-shadow-[0_16px_28px_rgba(0,0,0,0.45)]">
        <CanvasDesignToolbar
          items={TOOLBAR_ITEMS}
          activeToolId="draw-div"
          onToolChange={noop}
        />
      </div>
    </div>
  );
}

// The blocks you move around: pastel, lit from above, with a soft edge and
// a shadow under them, so they read as objects and not flat rectangles.
const GLOSS =
  "border border-black/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),inset_0_-2px_0_rgba(0,0,0,0.1),0_10px_20px_-6px_rgba(0,0,0,0.55)]";
const LILAC = "bg-[linear-gradient(180deg,#E4CBFF_0%,#B98AF5_100%)]";
const SKY = "bg-[linear-gradient(180deg,#CBF0FF_0%,#7FCEF7_100%)]";
const GOLD = "bg-[linear-gradient(180deg,#FFE3A8_0%,#F0B152_100%)]";

const CARD = `left-auto top-auto relative [order:0] [grid-row-start:auto] [grid-row-end:auto] [grid-column-start:auto] [grid-column-end:auto] flex h-[48px] items-center rounded-[14px] px-5 text-[15px] font-semibold text-[#141414] flex-row ${GLOSS}`;
const LOOSE =
  "p-0 gap-[103px] size-[max-content] flex flex-row flex-nowrap grid-cols-none grid-rows-none items-start justify-start box-border [grid-template-areas:none] [grid-auto-flow:row] [grid-auto-columns:auto] [grid-auto-rows:auto] [align-content:start] [justify-items:start]";

/** Auto layout: three loose cards that become a row with ⇧A. */
export function AutoLayoutDemo() {
  return (
    <div
      data-otv-playground=""
      className="flex w-[508px] flex-col overflow-hidden rounded-xl bg-surface-container"
    >
      <div className="relative h-[190px]">
        <span className="absolute left-5 top-4 text-[11px] font-medium text-text-secondary">
          Select these
        </span>
        <div className={`${LOOSE} absolute left-[64px] top-[46px]`}>
          <div className={LOOSE}>
            <div data-otv-watch="line-card" className={`${CARD} ${LILAC}`}>
              One
            </div>
            <div className={`${CARD} ${SKY}`}>Two</div>
            <div className={`${CARD} ${GOLD}`}>Three</div>
          </div>
        </div>
      </div>
      {/* Auto layout types; the dot lights up once the cards are laid out. */}
      <div className="flex flex-row gap-14 border-t border-border-primary bg-surface-container-low px-5 py-4">
        <div className="flex flex-col gap-2">
          <div className="flex h-[30px] w-[44px] flex-row items-center gap-[3px] rounded-[5px] border border-border-secondary p-[4px]">
            <span className="h-full flex-1 rounded-[2px] bg-text-tertiary/50" />
            <span className="h-full flex-1 rounded-[2px] bg-text-tertiary/50" />
            <span className="h-full flex-1 rounded-[2px] bg-text-tertiary/50" />
          </div>
          <div className="flex flex-row items-center gap-1.5 text-[12px] font-semibold text-text-primary">
            Row
            <PositionMatch watch="line-card" kind="row" />
          </div>
          <span className="text-[11px] text-text-secondary">⇧R to draw a row</span>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex h-[30px] w-[44px] flex-col gap-[3px] rounded-[5px] border border-border-secondary p-[4px]">
            <span className="w-full flex-1 rounded-[2px] bg-text-tertiary/50" />
            <span className="w-full flex-1 rounded-[2px] bg-text-tertiary/50" />
            <span className="w-full flex-1 rounded-[2px] bg-text-tertiary/50" />
          </div>
          <div className="flex flex-row items-center gap-1.5 text-[12px] font-semibold text-text-primary">
            Column
            <PositionMatch watch="line-card" kind="column" />
          </div>
          <span className="text-[11px] text-text-secondary">
            ⇧C to draw a column
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <div className="grid h-[30px] w-[44px] grid-cols-2 gap-[3px] rounded-[5px] border border-border-secondary p-[4px]">
            <span className="rounded-[2px] bg-text-tertiary/50" />
            <span className="rounded-[2px] bg-text-tertiary/50" />
            <span className="rounded-[2px] bg-text-tertiary/50" />
            <span className="rounded-[2px] bg-text-tertiary/50" />
          </div>
          <div className="flex flex-row items-center gap-1.5 text-[12px] font-semibold text-text-primary">
            Grid
            <PositionMatch watch="line-card" kind="grid" />
          </div>
          <span className="text-[11px] text-text-secondary">⇧G to draw a grid</span>
        </div>
      </div>
    </div>
  );
}

/** Positioning: pull the purple card out of its row and drop it back in. */
export function PositioningDemo() {
  return (
    <div
      data-otv-playground=""
      className="flex w-[508px] flex-col overflow-hidden rounded-xl bg-surface-container"
    >
      <div className="relative h-[190px]">
        <span className="absolute left-5 top-4 text-[11px] font-medium text-text-secondary">
          Auto layout row
        </span>
        <div className="absolute left-5 top-[40px] flex min-w-[300px] flex-row gap-2.5 rounded-xl border border-dashed border-[#99DFFE] bg-surface-blueberry p-2.5">
          <div
            className={`flex h-[64px] w-[84px] items-center justify-center rounded-[12px] text-[13px] font-semibold text-[#141414] ${SKY} ${GLOSS}`}
          >
            One
          </div>
          <div
            data-otv-watch="float-card"
            className={`flex h-[64px] w-[84px] items-center justify-center rounded-[12px] text-[13px] font-semibold text-[#141414] ${LILAC} ${GLOSS}`}
          >
            Drag me
          </div>
          <div
            className={`flex h-[64px] w-[84px] items-center justify-center rounded-[12px] text-[13px] font-semibold text-[#141414] ${GOLD} ${GLOSS}`}
          >
            Three
          </div>
        </div>
      </div>
      {/* Position types; the dot follows the purple card live. */}
      <div className="flex flex-row gap-14 border-t border-border-primary bg-surface-container-low px-5 py-4">
        <div className="flex flex-col gap-2">
          <div className="flex h-[30px] w-[44px] flex-row items-center gap-[3px] rounded-[5px] border border-border-secondary p-[4px]">
            <span className="h-full flex-1 rounded-[2px] bg-text-tertiary/50" />
            <span className="h-full flex-1 rounded-[2px] bg-[#CD9DFA]" />
            <span className="h-full flex-1 rounded-[2px] bg-text-tertiary/50" />
          </div>
          <div className="flex flex-row items-center gap-1.5 text-[12px] font-semibold text-text-primary">
            In the flow
            <PositionMatch watch="float-card" kind="static" />
          </div>
          <span className="text-[11px] text-text-secondary">Follows the layout</span>
        </div>
        <div className="flex flex-col gap-2">
          <div className="relative h-[30px] w-[44px] rounded-[5px] border border-border-secondary">
            <span className="absolute left-[18px] top-[9px] h-[14px] w-[18px] rounded-[2px] bg-[#CD9DFA]" />
          </div>
          <div className="flex flex-row items-center gap-1.5 text-[12px] font-semibold text-text-primary">
            Absolute
            <PositionMatch watch="float-card" kind="absolute" />
          </div>
          <span className="text-[11px] text-text-secondary">Floats free</span>
        </div>
      </div>
    </div>
  );
}

// The tutorial's own theme recolours the accent inside its lessons. Hand it
// back to the app here, so its components look as they do in the app.
const APP_ACCENT = {
  "--color-accent": "var(--accent)",
  "--color-accent-hover": "var(--accent-hover)",
  "--color-accent-press": "var(--accent-press)",
} as React.CSSProperties;

/** One component in the Assets panel, centred in its cell. */
function Cell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[112px] items-center justify-center bg-white">
      {children}
    </div>
  );
}

/**
 * Assets: six of the sample app's own components on one white panel, with
 * hairlines between them. They are imported from where the app imports
 * them, so a change made here is a change to the app.
 */
export function AssetsDemo() {
  return (
    <div
      className="grid w-[508px] grid-cols-3 gap-px overflow-hidden rounded-xl bg-[#E4E4E7]"
      style={APP_ACCENT}
    >
      <Cell>
        <div className="w-[124px]">
          <AppButton variant="primary" size="md">
            Reserve
          </AppButton>
        </div>
      </Cell>
      <Cell>
        <Badge variant="gold">Guest favorite</Badge>
      </Cell>
      <Cell>
        <Avatar alt="Maya Chen" size="lg" />
      </Cell>
      <Cell>
        <FilterChip label="Beachfront" count={12} />
      </Cell>
      <Cell>
        <RatingStars rating={4.92} count={184} size="md" />
      </Cell>
      <Cell>
        <HeartButton saved surface="inline" size="lg" />
      </Cell>
    </div>
  );
}

type ButtonPart = "button" | "icon" | "label";

// The button's source, a line at a time, with the part each line draws.
const CODE_LINES: { text: string; part: ButtonPart }[] = [
  { text: '<Button variant="secondary" size="lg">', part: "button" },
  { text: "  <Sparkles />", part: "icon" },
  { text: "  Make it yours", part: "label" },
  { text: "</Button>", part: "button" },
];

const partOutline = (mine: ButtonPart, selected: ButtonPart) =>
  mine === selected ? "2px solid var(--text-blueberry)" : "none";

/**
 * View Code: the selected button above its source. In Play, pointing at the
 * icon or the label lights its line; right-clicking opens the real canvas
 * menu, where View Code lives.
 */
export function ViewCodeDemo() {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [part, setPart] = useState<ButtonPart>("button");
  return (
    <div ref={setHost} className="relative flex w-[508px] flex-col gap-4">
      <div className="flex min-h-[100px] items-center justify-center rounded-xl border border-border-primary bg-surface-container-low">
        <span
          className="rounded-lg border-2 p-1.5"
          style={{
            borderColor:
              part === "button" ? "var(--text-blueberry)" : "transparent",
          }}
          onMouseLeave={() => setPart("button")}
        >
          <Button
            variant="secondary"
            size="lg"
            onContextMenu={(event) => {
              event.preventDefault();
              setMenu({ x: event.clientX, y: event.clientY });
            }}
          >
            <span
              className="inline-flex rounded-[3px]"
              style={{ outline: partOutline("icon", part) }}
              onMouseEnter={() => setPart("icon")}
            >
              <Sparkles className="size-4" />
            </span>
            <span
              className="inline-flex rounded-[3px]"
              style={{ outline: partOutline("label", part) }}
              onMouseEnter={() => setPart("label")}
            >
              Make it yours
            </span>
          </Button>
        </span>
      </div>
      <div className="overflow-hidden rounded-xl border border-border-primary bg-surface-container-low shadow-lg">
        <div className="flex items-center gap-2 border-b border-border-secondary px-4 py-2 text-xs text-text-secondary">
          <Code2 className="size-3.5" />
          Button.tsx
          <span className="ml-auto flex size-7 items-center justify-center text-text-secondary">
            <X className="size-3.5" />
          </span>
        </div>
        {/* The source, with the selected part's lines lit. */}
        <div className="flex flex-col py-3 font-mono text-[12px] leading-[22px]">
          {CODE_LINES.map((line, index) => {
            const lit = line.part === part;
            return (
              <div
                key={line.text}
                className="flex h-[22px] flex-row"
                style={{
                  backgroundColor: lit ? "rgba(2,175,252,0.14)" : "transparent",
                  boxShadow: lit
                    ? "inset 2px 0 0 var(--text-blueberry)"
                    : "none",
                }}
              >
                <span className="w-9 shrink-0 select-none pr-3 text-right text-text-secondary">
                  {index + 1}
                </span>
                <span className="whitespace-pre" style={{ opacity: lit ? 1 : 0.6 }}>
                  {line.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      {menu && host && (
        <CanvasContextMenu
          position={menu}
          filepath="Button.tsx"
          container={host}
          onViewCode={() => setMenu(null)}
          onClose={() => setMenu(null)}
        />
      )}
    </div>
  );
}

const CHANGE_PROMPT =
  "Give the selected element softer corners and try a different color. Keep the layout simple.";

/**
 * Chat: the element you selected, joined to the chip it becomes in the real
 * composer, so the picture shows the selection travelling with the message.
 * The two keys that open chat sit over the corner, the way the toolbar sits
 * over the Draw box.
 */
export function ChatDemo() {
  return (
    <div className="relative flex h-[262px] w-[720px] flex-col">
      {/* the selected element, on a dark strip so its blue outline shows */}
      <div className="mb-2 flex h-[68px] items-center rounded-xl bg-surface-container-low pl-[14px]">
        <span className="relative rounded-lg border-2 border-[#02AFFC] p-1.5">
          <Button variant="secondary" size="lg">
            <Sparkles className="size-4" />
            Make it yours
          </Button>
        </span>
      </div>
      {/* from the selection down to its chip in the message */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-[65px] top-[62px] z-10 h-[44px] w-[2px] bg-[#02AFFC]"
      >
        <span className="absolute -bottom-[3px] -left-[2px] size-[6px] rounded-full bg-[#02AFFC]" />
      </span>
      <div className="rounded-xl bg-surface-container-low p-4">
        <ChatComposer
          text={CHANGE_PROMPT}
          contextItems={[{ id: "selected-card", type: "canvas", label: "Button" }]}
        />
      </div>
      {/* hangs below the box, so the composer itself sits in the middle */}
      <div className="pointer-events-none absolute -bottom-[40px] -left-[30px] flex origin-bottom-left rotate-[-6deg] gap-1.5 drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)]">
        <Keycap label="command" size="md" wide>
          ⌘
        </Keycap>
        <Keycap size="md">L</Keycap>
      </div>
    </div>
  );
}

/**
 * Share: the canvas's Share button and the popover it opens. Its Shippy
 * clip plays only while the board is played, and never with reduced motion.
 */
export function ShareDemo() {
  const moving = usePlayMotion();
  return (
    <div className="flex w-[416px] flex-col gap-2">
      <div className="flex items-center justify-between gap-2 rounded-lg border border-border-primary bg-surface-container py-1.5 pl-3 pr-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.3)]">
        <InlineResourceChip type="canvas" label="playground" />
        {/* ShareCanvasButton's trigger, verbatim classes + icon. The real
            component wraps the live SharePopover (Convex-backed), so only
            its trigger markup is rendered here. */}
        <span className="flex h-7 min-w-0 items-center gap-1.5 rounded-md bg-surface-lavender px-3 text-xs font-medium text-text-lavender">
          <HugeiconsIcon icon={Share01Icon} size={14} className="shrink-0" />
          <span className="truncate">Share</span>
        </span>
      </div>
      <div
        className={`rounded-lg border shadow-[0_22px_50px_rgba(0,0,0,0.4)] ${SHARE_POPOVER_SURFACE.className}`}
      >
        <div className="flex flex-col gap-3">
          <CheckingState
            detail="Creating share link..."
            bleed={SHARE_POPOVER_SURFACE.bleedPx}
            still={!moving}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Comment: a pin on the design being reviewed, and its thread. Only the
 * thread sits in a glass frame; the design lies large on the backdrop
 * behind it, cropped by the plate.
 */
export function CommentDemo() {
  return (
    <div className="relative h-[290px] w-[540px]">
      {/* large, and running off the plate's top, bottom and left edges */}
      <div className="absolute left-[-176px] top-[-72px] shadow-[0_14px_36px_rgba(0,0,0,0.18)]">
        <SamplePricing width={560} />
      </div>
      <div className="absolute left-[138px] top-[70px]">
        <CommentPin users={[{ initials: "M", color: "#ce5347" }]} status="unread" />
      </div>
      <Glass className="absolute right-0 top-[10px]">
        <CommentThread
          replyAuthor={{ initials: "V", color: "#7c6bd6" }}
          showResolve
          onResolve={noop}
          onMarkUnread={noop}
          onCopyLink={noop}
          onDeleteThread={noop}
          replyInputProps={{ value: "" }}
        >
          <CommentMessage
            authorName="Maya"
            authorInitials="M"
            authorColor="#ce5347"
            timestamp="2 min. ago"
            onReactionClick={noop}
            reactions={[{ emoji: "\u{1F440}", count: 1 }]}
          >
            Can this card pop a bit more?
          </CommentMessage>
        </CommentThread>
      </Glass>
    </div>
  );
}

const FILES: ChangesFile[] = [
  {
    path: "src/pages/Playground.tsx",
    fileName: "Playground.tsx",
    directory: "src/pages",
    additions: 142,
    deletions: 0,
    status: "untracked",
    staged: true,
  },
  {
    path: "src/components/PlayCard.tsx",
    fileName: "PlayCard.tsx",
    directory: "src/components",
    additions: 38,
    deletions: 6,
    status: "modified",
    staged: true,
  },
  {
    path: "src/styles/tokens.css",
    fileName: "tokens.css",
    directory: "src/styles",
    additions: 4,
    deletions: 1,
    status: "modified",
    staged: true,
  },
];

/** Commit: the real Changes panel, with a message ready to commit. */
export function CommitDemo() {
  const [viewMode, setViewMode] = useState<ChangesViewMode>("uncommitted");
  const [message, setMessage] = useState("Refine the playground");
  return (
    <div className="flex h-[300px] w-[440px] flex-col overflow-hidden rounded-lg border border-border-primary bg-surface-container-low shadow-[0_18px_44px_rgba(0,0,0,0.35)]">
      <ChangesPanel
        label="Changes"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        files={FILES}
        currentBranch="playground"
        defaultBranch="main"
        branches={["main", "playground"]}
        onBranchChange={noop}
        hasRemote
        hasStagedFiles
        commitMessage={message}
        onCommitMessageChange={setMessage}
        onCommit={noop}
        onCommitAndPush={noop}
      />
    </div>
  );
}

// Visual review's own highlight: the changed pixels painted neon green over
// the capture, at the strength it uses on small previews. The colour and
// opacity are VISUAL_REVIEW_DIFF_HIGHLIGHT_COLOR and
// VISUAL_REVIEW_DIFF_THUMB_OPACITY from the design system's
// visual-review-diff-mask.tsx.
const DIFF_GREEN = "#39ff14";
const DIFF_OPACITY = 0.7;

// What differs between the two pricing designs, in the design's own 696x540
// px: the middle card moved up 18px, so its edges and everything in it
// shifted, it gained a badge, and its button changed colour.
const DIFF_MARKS: [x: number, y: number, w: number, h: number][] = [
  [307, 150, 125, 33], // the "Most popular" badge
  [249, 168, 198, 18], // the strip the card grew into at the top
  [249, 498, 198, 12], // and at the bottom
  [270, 192, 92, 45], // plan name
  [270, 231, 132, 72], // price
  [270, 303, 156, 57], // button
  [270, 369, 86, 36], // "Features"
  [270, 417, 111, 30],
  [270, 441, 135, 30],
  [270, 465, 99, 30],
];

/** The changed pixels, over a SamplePricing of any size. */
function DiffMask() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 696 540"
      className="pointer-events-none absolute inset-0 size-full"
      style={{ opacity: DIFF_OPACITY }}
    >
      {DIFF_MARKS.map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx={5} fill={DIFF_GREEN} />
      ))}
    </svg>
  );
}

/** Review: what changed on a pull request, before and after, and the decision. */
export function ReviewDemo() {
  return (
    <div className="flex h-[290px] w-[520px] flex-col overflow-hidden rounded-xl bg-surface-container-low shadow-[0_18px_44px_rgba(0,0,0,0.35)]">
      <div className="flex items-center justify-between border-b border-border-primary px-5 py-2.5">
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] font-medium text-text-primary">
            Refine the playground
          </span>
          <span className="text-[11px] text-text-secondary">
            Pull request · 1 of 12 screens changed
          </span>
        </div>
        <span className="text-[11px] font-medium text-text-secondary">
          Needs your review
        </span>
      </div>
      <div className="flex min-h-0 flex-1 divide-x divide-border-primary">
        <div className="flex flex-1 flex-col gap-2 px-4 py-3">
          <span className="text-[11px] font-medium text-text-secondary">Before</span>
          <div className="flex flex-1 items-center justify-center">
            <SamplePricing width={176} />
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 px-4 py-3">
          <div className="flex items-center justify-between text-[11px] font-medium">
            <span className="text-text-secondary">After</span>
            <span className="text-text-secondary">1 change</span>
          </div>
          <div className="flex flex-1 items-center justify-center">
            <div className="relative">
              <SamplePricing lifted width={176} />
              <DiffMask />
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-border-primary px-5 py-2">
        <Button variant="ghost" size="sm">
          Request changes
        </Button>
        <Button variant="primary" size="sm">
          <Check className="size-4" />
          Approve
        </Button>
      </div>
    </div>
  );
}

/**
 * Add project: the real left sidebar, kept short so its Add project button
 * (the folder icon beside "Projects") is the main thing in the picture, with
 * that button marked. The preview
 * comes with a frame and outline of its own; the plate gives every demo the
 * same glass frame, so its own is taken off here.
 */
export function AddProjectDemo() {
  return (
    <div className="relative [&>div]:!h-[184px] [&>div]:!w-[248px] [&>div]:!border-0 [&>div]:!p-0 [&>div]:!shadow-none">
      <SidebarAddProjectPreview />
      {/* the one thing to click, marked the way the canvas marks a selection */}
      <span
        aria-hidden
        className="pointer-events-none absolute right-[4px] top-[4px] size-[32px] rounded-md border-[1.5px] border-[#02AFFC] shadow-[0_0_0_4px_rgba(2,175,252,0.2)]"
      />
    </div>
  );
}
