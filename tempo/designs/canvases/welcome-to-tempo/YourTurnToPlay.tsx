import { defineControls } from "tempo-sdk/assets";
import { BY_HAND } from "./_content";
import { RowsLesson } from "./_lessons";

/** Lesson 02: draw, auto layout and positioning, each with a try-it area. */
export function YourTurnToPlay() {
  return <RowsLesson lesson={BY_HAND} />;
}

defineControls(YourTurnToPlay, {});
