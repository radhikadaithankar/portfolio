import type { Project } from "@/data/projects";
import { ArmDraw } from "./demos/ArmDraw";
import { DigitPad } from "./demos/DigitPad";
import { GanScrubber } from "./demos/GanScrubber";
import { PhoneSeam } from "./demos/PhoneSeam";
import { Wheelchair } from "./demos/Wheelchair";

const demos = {
  robot: ArmDraw,
  gesture: Wheelchair,
  networks: DigitPad,
  gan: GanScrubber,
} satisfies Record<
  Exclude<Project["visual"], "school">,
  (props: { backdrop?: boolean }) => React.ReactNode
>;

/** `lead` marks the demo that opens a project page. */
export function ProjectDemo({
  kind,
  lead = false,
}: {
  kind: Project["visual"];
  lead?: boolean;
}) {
  if (kind === "school") return <PhoneSeam lead={lead} />;
  const Demo = demos[kind];
  return <Demo />;
}
