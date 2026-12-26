"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { onScroll, reached } from "@/lib/reading";
import { at, stops } from "@/lib/story-stops";
import styles from "./sections/Story.module.css";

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
    return onScroll(element, () => {
      const opened = reached(texts);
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
    });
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
