"use client";

import { useEffect, useRef } from "react";
import { onScroll, smooth } from "@/lib/reading";
import styles from "./Signature.module.css";

/**
 * The name that closes every page. The light from My story comes down and
 * rests as the dot of its i. Scenery: the footer already gives the name.
 */
export function Signature() {
  const name = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = name.current!;
    return onScroll(document.documentElement, () => {
      const page = document.documentElement;
      const left = page.scrollHeight - innerHeight - scrollY;
      const landed = smooth(1 - left / (innerHeight * 0.6));
      const away = 1 - landed;
      element.style.setProperty("--landed", landed.toFixed(4));
      element.style.setProperty(
        "--x",
        `${(Math.sin(away * Math.PI * 0.8) * 34).toFixed(2)}vw`,
      );
      element.style.setProperty("--y", `${(-68 * away).toFixed(2)}svh`);
    });
  }, []);

  return (
    <div ref={name} className={styles.name} aria-hidden="true">
      <span>Radh</span>
      <span className={styles.dotless}>
        <span>ı</span>
        <i />
      </span>
      <span>ka</span>
    </div>
  );
}
