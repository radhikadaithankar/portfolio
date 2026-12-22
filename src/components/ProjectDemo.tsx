import type { Project } from "@/data/projects";
import { ArmDraw } from "./demos/ArmDraw";
import { DigitPad } from "./demos/DigitPad";
import { GanScrubber } from "./demos/GanScrubber";
import { PhoneSeam } from "./demos/PhoneSeam";
import { Wheelchair } from "./demos/Wheelchair";

const demos = {
  school: PhoneSeam,
  robot: ArmDraw,
  gesture: Wheelchair,
  networks: DigitPad,
  gan: GanScrubber,
} satisfies Record<
  Project["visual"],
  (props: { backdrop?: boolean }) => React.ReactNode
>;

export function ProjectDemo({ kind }: { kind: Project["visual"] }) {
  const Demo = demos[kind];
  return <Demo />;
}
