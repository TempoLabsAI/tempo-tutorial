import { defineControls } from "tempo-sdk/assets";
import { SHARE } from "./_content";
import { ZigzagLesson } from "./_lessons";

/** Lesson 04: share, comment, commit and review, joined as a zigzag path. */
export function ShareWithYourTeam() {
  return <ZigzagLesson lesson={SHARE} />;
}

defineControls(ShareWithYourTeam, {});
