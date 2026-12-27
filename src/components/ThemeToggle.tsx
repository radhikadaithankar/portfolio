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
      className={`needs-script ${styles.toggle}`}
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
          <path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7" />
        </g>
        <path
          className={styles.moon}
          d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z"
        />
      </svg>
    </button>
  );
}
