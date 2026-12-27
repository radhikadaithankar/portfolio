"use client";

import { prefersReducedMotion, subscribeMotion } from "./motion-preference";
import { subscribeTheme } from "./theme-preference";

const tokens = [
  "ink",
  "paper",
  "accent",
  "second",
  "deep",
  "prop",
  "shade",
] as const;
/** The current theme's colours, from the tokens in globals.css. */
export type Palette = Record<(typeof tokens)[number], string>;

export type Scene = {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** Seconds since the last frame, at most 0.05. 0 on a redraw after a pause. */
  dt: number;
  palette: Palette;
  still: boolean;
};

export type Stage = {
  /** Ask for a new frame. Safe to call at any time. */
  wake(): void;
  destroy(): void;
};

let probe: CanvasRenderingContext2D | null = null;

/**
 * A CSS colour as red, green and blue, each from 0 to 255. The browser reads
 * the colour, so every notation works, including the short hex that a build
 * tool may rewrite a token to.
 */
export function rgbOf(color: string): [number, number, number] {
  if (!probe) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    probe = canvas.getContext("2d", { willReadFrequently: true })!;
  }
  // An unreadable colour leaves the fill as it was, so start from black.
  probe.fillStyle = "#000";
  probe.fillStyle = color.trim();
  probe.fillRect(0, 0, 1, 1);
  const [red, green, blue] = probe.getImageData(0, 0, 1, 1).data;
  return [red, green, blue];
}

function readPalette() {
  const css = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    tokens.map((name) => [name, css.getPropertyValue(`--${name}`).trim()]),
  ) as Palette;
}

/**
 * Runs a 2D canvas: sharp at any pixel density, resized with its element,
 * repainted when the theme changes, and idle whenever it is offscreen or
 * `draw` has nothing left to animate.
 *
 * `draw` returns true to ask for another frame. `seen` runs once, the first
 * time the canvas is properly in view.
 */
export function createStage(
  canvas: HTMLCanvasElement,
  draw: (scene: Scene) => boolean,
  seen?: () => void,
): Stage {
  const ctx = canvas.getContext("2d")!;
  let palette = readPalette();
  let width = 0;
  let height = 0;
  let visible = false;
  let frame = 0;
  let last = 0;
  let first = true;

  function tick(now: number) {
    frame = 0;
    if (!visible || !width) return;
    const dt = last ? Math.max(0, Math.min(0.05, (now - last) / 1000)) : 0;
    last = now;
    const dpr = canvas.width / width;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const more = draw({
      ctx,
      width,
      height,
      dt,
      palette,
      still: prefersReducedMotion(),
    });
    // `draw` may have called `wake`, which has then booked the next frame.
    // Booking a second would run every frame twice from here on.
    if (more && !frame) frame = requestAnimationFrame(tick);
    if (!frame) last = 0;
  }
  function wake() {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  }
  const resize = new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    wake();
  });
  const near = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    wake();
  });
  const seenWatch = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting || !first) return;
      first = false;
      seenWatch.disconnect();
      seen?.();
      wake();
    },
    { threshold: 0.45 },
  );
  resize.observe(canvas);
  near.observe(canvas);
  seenWatch.observe(canvas);
  const stopMotion = subscribeMotion(wake);
  // Repaints at once, so the new colours are in the picture the theme
  // transition takes of the page.
  const stopTheme = subscribeTheme(() => {
    palette = readPalette();
    cancelAnimationFrame(frame);
    tick(performance.now());
  });

  return {
    wake,
    destroy() {
      cancelAnimationFrame(frame);
      visible = false;
      resize.disconnect();
      near.disconnect();
      seenWatch.disconnect();
      stopMotion();
      stopTheme();
    },
  };
}
