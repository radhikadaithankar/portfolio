"use client";

import { setReducedMotion, useReducedMotion } from "@/lib/motion-preference";
import styles from "./MotionToggle.module.css";

export function MotionToggle() {
  const reduced = useReducedMotion();
  return (
    <button
      className={`needs-script ${styles.toggle}`}
      type="button"
      aria-pressed={reduced}
      onClick={() => setReducedMotion(!reduced)}
    >
      Reduce motion
      <span aria-hidden="true" />
    </button>
  );
}
