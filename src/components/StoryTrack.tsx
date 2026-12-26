"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { at, stops } from "@/lib/story-stops";
import styles from "./sections/Story.module.css";

const smooth = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

/**
 * The chapters, told by one picture that stays while the text scrolls. A light
 * travels from drawing to drawing, and each new one opens out of it. This only
 * measures. Story.module.css decides when there is room and motion for it, and
 * otherwise sets each picture beside its own text.
 */
export function StoryTrack({ children }: { children: ReactNode }) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const element = list.current!;
    const pictures = [
      ...element.querySelectorAll<HTMLElement>("[data-picture]"),
    ];
    const texts = [...element.querySelectorAll<HTMLElement>("[data-text]")];
    let frame = 0;
    function measure() {
      frame = 0;
      // On a phone the picture covers the top, so the eye reads lower down.
      const line = innerHeight * (innerWidth > 900 ? 0.6 : 0.82);
      const half = innerHeight * 0.18;
      const opened = texts.map((text, i) =>
        i === 0
          ? 1
          : smooth(
              (line - text.getBoundingClientRect().top + half) / (2 * half),
            ),
      );
      const place = opened.reduce((sum, value) => sum + value, -1);
      const from = Math.min(Math.floor(place), stops.length - 2);
      const step = place - from;
      const [ax, ay] = at(stops[from]);
      const [bx, by] = at(stops[from + 1]);
      element.style.setProperty(
        "--x",
        `${(ax + (bx - ax) * step).toFixed(2)}%`,
      );
      element.style.setProperty(
        "--y",
        `${(ay + (by - ay) * step - Math.sin(step * Math.PI) * 9).toFixed(2)}%`,
      );
      element.style.setProperty(
        "--swell",
        (1 + Math.sin(step * Math.PI) * 1.4).toFixed(3),
      );
      pictures.forEach((picture, i) => {
        picture.style.setProperty("--open", opened[i].toFixed(4));
        picture.style.setProperty(
          "--near",
          Math.max(0, 1 - Math.abs(place - i) * 2.2).toFixed(3),
        );
        // Not begun, or wholly behind the next one.
        const hidden = opened[i] === 0 || opened[i + 1] === 1;
        picture.toggleAttribute("data-hidden", hidden);
      });
    }
    const request = () => {
      frame ||= requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", request, { passive: true });
    const sizes = new ResizeObserver(request);
    sizes.observe(element);
    window.addEventListener("resize", request);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      sizes.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const [x, y] = at(stops[0]);
  return (
    <ol ref={list} style={{ "--x": `${x}%`, "--y": `${y}%` } as CSSProperties}>
      {children}
      <li className={styles.light} aria-hidden="true">
        <div>
          <i />
        </div>
      </li>
    </ol>
  );
}
