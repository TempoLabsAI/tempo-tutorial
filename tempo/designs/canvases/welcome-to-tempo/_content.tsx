import type { ComponentType, ReactNode } from "react";
import { Kbd } from "./_ui/primitives";
import { Keycap } from "./_keycap";
import {
  AddProjectDemo,
  AssetsDemo,
  AutoLayoutDemo,
  ChatDemo,
  CommentDemo,
  CommitDemo,
  DrawDemo,
  PositioningDemo,
  ReviewDemo,
  ShareDemo,
  ViewCodeDemo,
} from "./_demos";

// What the tutorial says and shows. The words are the shipped Welcome
// tutorial's.

export type Tint = "lilac" | "sky" | "mint" | "leaf" | "gold" | "rose";

export type Step = {
  title?: string;
  body?: ReactNode;
  /** The keys to press, drawn as keys. */
  keys?: ReactNode;
  note?: string;
  /** The colour of the plate behind the demo. */
  tint: Tint;
  Demo: ComponentType;
  /** The demo's natural size, in px. */
  size: [number, number];
  /** False when the demo draws its own glass frame around part of itself. */
  frame?: boolean;
  /** How far the demo may be enlarged to fill its plate. 1 unless set. */
  grow?: number;
};

export type Lesson = {
  n: number;
  title: string;
  subtitle: string;
  note?: string;
  steps: Step[];
  /** The tour's send-off, on the last screen. */
  ending?: { eyebrow: string; title: string; body: string };
};

const key = (label: string) => (
  <Kbd variant="large" className="w-8">
    {label}
  </Kbd>
);

export const BY_HAND: Lesson = {
  n: 2,
  title: "Control every pixel by hand",
  subtitle: "Because sometimes taste is hard to prompt.",
  note: "Play lets you click things like a real app. Turn it off for this screen: you're designing now.",
  steps: [
    {
      title: "Draw anything",
      body: "Pick a tool, then drag in the box.",
      keys: (
        <div className="flex flex-col gap-2.5 text-[15px] font-medium">
          {(
            [
              ["F", "Frame"],
              ["T", "Text"],
              ["R", "Rectangle"],
              ["O", "Ellipse"],
              ["P", "Pen"],
            ] as const
          ).map(([k, name]) => (
            <span key={k} className="flex flex-row items-center gap-3">
              {key(k)}
              {name}
            </span>
          ))}
        </div>
      ),
      tint: "mint",
      Demo: DrawDemo,
      size: [520, 260],
    },
    {
      title: "Auto layout",
      body: "Drag a box around all three cards, then press ⇧A. They snap into a row!",
      keys: (
        <div className="flex flex-row items-center gap-2">
          <Keycap label="shift" size="md" wide>
            ⇧
          </Keycap>
          <Keycap size="md">A</Keycap>
        </div>
      ),
      note: "Then flip it to a column or change the gap in the style panel.",
      tint: "gold",
      Demo: AutoLayoutDemo,
      size: [508, 303],
    },
    {
      title: "Positioning",
      body: "⌘-click the purple card to select it inside the row. Drag it out and it floats free. Drop it back and it snaps into line.",
      keys: (
        <div className="flex flex-row items-center gap-3 text-[15px] font-medium">
          <Keycap label="command" size="md" wide>
            ⌘
          </Keycap>
          + click
        </div>
      ),
      tint: "lilac",
      Demo: PositioningDemo,
      size: [508, 303],
    },
  ],
};

export const REAL_CODE: Lesson = {
  n: 3,
  title: "A familiar canvas. Real code.",
  subtitle:
    "Every element is part of your app. Edit it visually, inspect the source, or ask chat for a change.",
  steps: [
    {
      title: "Real components, not copies",
      body: "This sample project comes with its own components. Click one to select it: it is the real thing, so you can restyle it or drag it out. Connect your project later and yours show up the same way.",
      tint: "mint",
      Demo: AssetsDemo,
      size: [508, 225],
    },
    {
      title: "Look under the hood",
      body: (
        <>
          ⌘-click the button to select it, right-click, and choose{" "}
          <strong className="font-semibold">View Code</strong>. In Play, point
          at the icon or the label and its line of code lights up.
        </>
      ),
      tint: "sky",
      Demo: ViewCodeDemo,
      size: [508, 266],
    },
    {
      title: "A little help from chat",
      body: "⌘-click an element to select it, then press ⌘ L. Your selection travels with your message, so Tempo knows what to change.",
      note: "Try a small change. Then make it your own.",
      tint: "lilac",
      Demo: ChatDemo,
      size: [720, 262],
    },
  ],
};

export const SHARE: Lesson = {
  n: 4,
  title: "Share it with your team",
  subtitle: "Live link, feedback, commit, review. All in one place.",
  steps: [
    {
      title: "Share",
      body: "One click and the link is ready.",
      tint: "leaf",
      Demo: ShareDemo,
      size: [416, 262],
    },
    {
      title: "Comment",
      body: "Your team leaves feedback right on the canvas.",
      tint: "sky",
      Demo: CommentDemo,
      size: [540, 290],
      frame: false,
    },
    {
      title: "Commit & deploy",
      body: "Connect your Git and ship in a click.",
      tint: "gold",
      Demo: CommitDemo,
      size: [440, 300],
    },
    {
      title: "Review",
      body: "Tempo screenshots your screens on every pull request and shows what changed. Nothing merges until you approve.",
      tint: "rose",
      Demo: ReviewDemo,
      size: [520, 290],
    },
  ],
};

export const PROJECT: Lesson = {
  n: 5,
  title: "Start your own project",
  subtitle: "Click Add project at the bottom of the left sidebar.",
  steps: [
    {
      tint: "lilac",
      Demo: AddProjectDemo,
      size: [248, 300],
      grow: 1.3,
    },
  ],
  ending: {
    eyebrow: "End of the tour",
    title: "What will you design?",
    body: "Already have designs? Once your project is open, bring in a Figma file or screenshots.",
  },
};
