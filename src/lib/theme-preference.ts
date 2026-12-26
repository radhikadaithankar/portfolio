"use client";

import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "./motion-preference";

export type Theme = "dark" | "light";

/** Browser bar colour for each theme. Same values as `--paper`. */
const chrome: Record<Theme, string> = { dark: "#080d10", light: "#f3f6f4" };
const listeners = new Set<() => void>();

/** The inline script in the root layout sets `data-theme` before first paint. */
export const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

/** Listeners run synchronously, so a canvas can repaint before the next frame. */
export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function syncBrowserBar() {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", chrome[currentTheme()]);
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  // A cookie, not localStorage, so that cv.radhikakd.com opens in the same
  // theme. cv-site/theme.js reads it and cv-site/site.js writes it.
  const shared = location.hostname.endsWith("radhikakd.com")
    ? "; domain=radhikakd.com; secure"
    : "";
  document.cookie = `theme=${theme}; path=/; max-age=31536000; samesite=lax${shared}`;
  syncBrowserBar();
  listeners.forEach((listener) => listener());
}

/** Switches theme. The new one spreads out from `origin`, like a lamp coming on. */
export function setTheme(theme: Theme, origin: { x: number; y: number }) {
  if (!document.startViewTransition || prefersReducedMotion())
    return apply(theme);
  const reach = Math.hypot(
    Math.max(origin.x, innerWidth - origin.x),
    Math.max(origin.y, innerHeight - origin.y),
  );
  const at = `at ${origin.x}px ${origin.y}px`;
  document
    .startViewTransition(() => apply(theme))
    .ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0 ${at})`, `circle(${reach}px ${at})`] },
        {
          duration: 750,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      ),
    )
    // A skipped transition has already applied the theme.
    .catch(() => undefined);
}

export function useTheme() {
  return useSyncExternalStore(
    subscribeTheme,
    currentTheme,
    (): Theme => "dark",
  );
}
