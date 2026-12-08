import { defineControls } from "tempo-sdk/assets";
import { PROJECT } from "./_content";
import { ProjectLesson } from "./_lessons";

/** Lesson 05: start your own project, and the tour's send-off. */
export function YourProject() {
  return <ProjectLesson lesson={PROJECT} />;
}

defineControls(YourProject, {});
