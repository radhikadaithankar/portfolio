"use client";

import type { CSSProperties } from "react";
import { silks } from "@/data/silks";
import { setSilk, useSilkId } from "@/lib/silk-preference";
import styles from "./silk.module.css";

export function SilkPicker({ name }: { name: string }) {
  const active = useSilkId();
  return (
    <div
      className={styles.picker}
      role="radiogroup"
      aria-labelledby={`${name}-label`}
    >
      <span id={`${name}-label`}>Change the silk</span>
      {silks.map((silk) => (
        <label
          key={silk.id}
          className={styles.swatch}
          title={silk.name}
          style={{ "--a": silk.warp, "--b": silk.weft } as CSSProperties}
        >
          <input
            type="radio"
            name={name}
            value={silk.id}
            checked={active === silk.id}
            onChange={() => setSilk(silk.id)}
            aria-label={silk.name}
          />
          <span />
        </label>
      ))}
    </div>
  );
}
