import { schoolDay, type Project } from "@/data/projects";
import { ArmDraw } from "./demos/ArmDraw";
import { DigitPad } from "./demos/DigitPad";
import { GanScrubber } from "./demos/GanScrubber";
import { PhoneSeam } from "./demos/PhoneSeam";
import { Wheelchair } from "./demos/Wheelchair";

const demos = {
  gesture: Wheelchair,
  networks: DigitPad,
  gan: GanScrubber,
} satisfies Record<
  Exclude<Project["visual"], "school" | "robot">,
  (props: { backdrop?: boolean }) => React.ReactNode
>;

/**
 * `lead` marks the demo that opens a project page. Elsewhere, on the home page,
 * the phone plays through a school day and the arm draws, as the page scrolls.
 */
export function ProjectDemo({
  kind,
  lead = false,
}: {
  kind: Project["visual"];
  lead?: boolean;
}) {
  if (kind === "school")
    return <PhoneSeam lead={lead} day={lead ? undefined : schoolDay} />;
  if (kind === "robot") return <ArmDraw scrub={!lead} />;
  const Demo = demos[kind];
  return <Demo />;
}
