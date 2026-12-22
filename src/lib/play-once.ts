import { prefersReducedMotion } from "./motion-preference";

/**
 * Plays something by itself, once: calls `frame` with a value from 0 to 1 over
 * `ms`. It stops early when `halt` returns true, such as when the visitor
 * takes over, or when motion gets reduced. Returns a function that cancels it.
 */
export function playOnce(
  ms: number,
  frame: (progress: number) => void,
  halt: () => boolean = () => false,
) {
  let id = 0;
  let start = 0;
  const tick = (now: number) => {
    start ||= now;
    if (halt() || prefersReducedMotion()) return;
    const progress = Math.min(1, (now - start) / ms);
    frame(progress);
    if (progress < 1) id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}
