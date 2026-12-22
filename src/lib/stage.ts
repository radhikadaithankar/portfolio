"use client";

import { prefersReducedMotion, subscribeMotion } from "./motion-preference";
import { subscribeSilk } from "./silk-preference";

export type Palette = Record<
  "ink" | "paper" | "accent" | "second" | "deep" | "zari",
  string
>;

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

function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string) => css.getPropertyValue(name).trim();
  return {
    ink: read("--ink"),
    paper: read("--paper"),
    accent: read("--accent"),
    second: read("--second"),
    deep: read("--deep"),
    zari: read("--zari"),
  };
}

/**
 * Runs a 2D canvas: sharp at any pixel density, resized with its element, and
 * idle whenever it is offscreen or `draw` has nothing left to animate.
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
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    const dpr = canvas.width / width;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (
      draw({ ctx, width, height, dt, palette, still: prefersReducedMotion() })
    )
      frame = requestAnimationFrame(tick);
    else last = 0;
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
  const stopSilk = subscribeSilk(() => {
    palette = readPalette();
    wake();
  });
  const stopMotion = subscribeMotion(wake);

  return {
    wake,
    destroy() {
      cancelAnimationFrame(frame);
      visible = false;
      resize.disconnect();
      near.disconnect();
      seenWatch.disconnect();
      stopSilk();
      stopMotion();
    },
  };
}
