import { defineControls } from "tempo-sdk/assets";
import { REAL_CODE } from "./_content";
import { GridLesson } from "./_lessons";

/** Lesson 03: the app's own components, the code behind one, and chat. */
export function UnderTheHood() {
  return <GridLesson lesson={REAL_CODE} />;
}

defineControls(UnderTheHood, {});
