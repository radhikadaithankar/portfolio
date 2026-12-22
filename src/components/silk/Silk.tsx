"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion, subscribeMotion } from "@/lib/motion-preference";
import { currentSilk, subscribeSilk } from "@/lib/silk-preference";
import { createLoom } from "./loom";
import styles from "./silk.module.css";

/**
 * Fills its parent with woven silk. Text marked `data-woven` inside the parent
 * is woven into the cloth; the real text stays in the page, turned transparent
 * only once the cloth is showing it.
 */
export function Silk({ border = 0 }: { border?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const loom = createLoom({
      canvas,
      border,
      words: () => [...host.querySelectorAll<HTMLElement>("[data-woven]")],
      colors: currentSilk,
      still: prefersReducedMotion,
    });
    if (!loom) return;

    let alive = true;
    const place = (event: PointerEvent, pressed: boolean) => {
      const box = canvas.getBoundingClientRect();
      loom.pointer(event.clientX - box.left, event.clientY - box.top, pressed);
    };
    const move = (event: PointerEvent) => place(event, false);
    const down = (event: PointerEvent) => place(event, true);
    const lost = (event: Event) => {
      event.preventDefault();
      delete host.dataset.clothed;
    };
    const resize = new ResizeObserver(() => alive && loom.resize());
    const sight = new IntersectionObserver(([entry]) =>
      loom.setVisible(entry.isIntersecting && !document.hidden),
    );
    const hidden = () => {
      const box = canvas.getBoundingClientRect();
      loom.setVisible(
        !document.hidden && box.bottom > 0 && box.top < innerHeight,
      );
    };
    const stopSilk = subscribeSilk(() => loom.refresh());
    const stopMotion = subscribeMotion(() => loom.refresh());

    void document.fonts.ready.then(() => {
      if (!alive) return;
      loom.resize();
      host.dataset.clothed = "";
      resize.observe(canvas);
      sight.observe(canvas);
    });
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerdown", down, { passive: true });
    canvas.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      alive = false;
      resize.disconnect();
      sight.disconnect();
      stopSilk();
      stopMotion();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", down);
      canvas.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", hidden);
      delete host.dataset.clothed;
      loom.destroy();
    };
  }, [border]);

  return <canvas ref={ref} className={styles.cloth} aria-hidden="true" />;
}
