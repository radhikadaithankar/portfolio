export const smooth = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

/** Calls `read` once now, and again at most once a frame as the page scrolls. */
export function onScroll(element: Element, read: () => void) {
  let frame = 0;
  const request = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      read();
    });
  };
  read();
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  const sizes = new ResizeObserver(request);
  sizes.observe(element);
  return () => {
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", request);
    sizes.disconnect();
    cancelAnimationFrame(frame);
  };
}

/**
 * How far each text has been reached, from 0 to 1, in order. The first always
 * counts as reached. `line` is where the eye reads, as a share of the window,
 * and `half` the scrolling either side of it that a change takes. On a phone a
 * picture covers the top of the window, so the eye reads lower down.
 */
export function reached(
  texts: Element[],
  { line, half } = { line: innerWidth > 900 ? 0.6 : 0.82, half: 0.18 },
) {
  return texts.map((text, i) => {
    if (i === 0) return 1;
    const top = text.getBoundingClientRect().top / innerHeight;
    return smooth((line + half - top) / (2 * half));
  });
}
