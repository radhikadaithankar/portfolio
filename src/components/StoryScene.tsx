import type { ReactNode } from "react";
import type { journey } from "@/data/journey";
import { Aurangabad } from "./scenes/Aurangabad";
import { Bakery } from "./scenes/Bakery";
import { Evaradh } from "./scenes/Evaradh";
import { London } from "./scenes/London";
import { Next } from "./scenes/Next";
import { School } from "./scenes/School";
import styles from "./scenes/scenes.module.css";

type SceneId = (typeof journey)[number]["id"];

const scenes: Record<SceneId, () => ReactNode> = {
  foundation: Aurangabad,
  london: London,
  unexpected: Bakery,
  home: School,
  evaradh: Evaradh,
  next: Next,
};

/** An illustration for one chapter. Its layers drift apart as it scrolls. */
export function StoryScene({ id }: { id: SceneId }) {
  const Art = scenes[id];
  return (
    <svg
      className={styles.scene}
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <Art />
      <defs>
        <radialGradient id={`edge-${id}`} r=".75">
          <stop offset=".62" stopOpacity="0" />
          <stop offset="1" stopOpacity=".34" />
        </radialGradient>
      </defs>
      {/* The corners fall away a little, as they do through a lens. */}
      <path d="M0 0H800V600H0Z" fill={`url(#edge-${id})`} />
    </svg>
  );
}
