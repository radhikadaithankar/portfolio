import type { CSSProperties } from "react";
import type { journey } from "@/data/journey";

type SceneId = (typeof journey)[number]["id"];

/** What the light stops at in each drawing, in the drawing's own units. */
export const stops: [SceneId, number, number][] = [
  ["foundation", 176, 480], // the cursor on the first screen of code
  ["london", 438, 127], // the last node of the network
  ["unexpected", 671, 344], // the top of the sales chart
  ["home", 400, 284], // the crest on the school
  ["evaradh", 400, 84], // the crown of the tree
  ["next", 438, 424], // the open door
];
/** A drawing is 800 wide, and its frame shows the top 552 of it. */
export const at = ([, x, y]: (typeof stops)[number]) =>
  [x / 8, y / 5.52] as const;

/** Where a drawing opens from: the stop the light leaves to reach it. */
export function opening(index: number) {
  const [x, y] = at(stops[Math.max(0, index - 1)]);
  return { "--from-x": `${x}%`, "--from-y": `${y}%` } as CSSProperties;
}
