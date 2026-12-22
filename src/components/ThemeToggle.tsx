"use client";

import { useEffect } from "react";
import { setTheme, syncBrowserBar, useTheme } from "@/lib/theme-preference";
import styles from "./ThemeToggle.module.css";

/** Both icons are in the page and CSS shows one, so the first paint is right. */
export function ThemeToggle() {
  const theme = useTheme();
  useEffect(syncBrowserBar, []);
  return (
    <button
      type="button"
      className={styles.toggle}
      aria-pressed={theme === "light"}
      aria-label="Light theme"
      title={theme === "light" ? "Switch to dark" : "Switch to light"}
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        setTheme(theme === "light" ? "dark" : "light", {
          x: box.left + box.width / 2,
          y: box.top + box.height / 2,
        });
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <g className={styles.sun}>
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2.4M12 19.100v2.400M2.500 12h2.400M19.100 12h2.400M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700" />
        </g>
        <path
          className={styles.moon}
          d="M20 14.200A8.200 8.200 0 0 1 9.800 4a8.200 8.200 0 1 0 10.200 10.200z"
        />
      </svg>
    </button>
  );
}
