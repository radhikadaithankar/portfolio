"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { AppScreen } from "@/data/projects";
import styles from "./ScreenStrip.module.css";

/** A row of app screens. Swipe it, scroll it, or step through with the buttons. */
export function ScreenStrip({ screens }: { screens: AppScreen[] }) {
  const strip = useRef<HTMLUListElement>(null);
  /** Which ends still have screens beyond them. */
  const [more, setMore] = useState({ before: false, after: true });

  useEffect(() => {
    const list = strip.current;
    if (!list) return;
    const update = () =>
      setMore({
        before: list.scrollLeft > 4,
        after: list.scrollLeft < list.scrollWidth - list.clientWidth - 4,
      });
    update();
    list.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      list.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  function step(direction: 1 | -1) {
    const list = strip.current;
    const item = list?.querySelector("li");
    if (!list || !item) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    list.scrollBy({ left: direction * 2 * (item.offsetWidth + gap) });
  }

  return (
    <figure className={styles.figure}>
      <ul
        ref={strip}
        className={styles.strip}
        tabIndex={0}
        aria-label="More screens from the app. Scroll sideways to see them all."
      >
        {screens.map((screen) => (
          <li key={screen.src}>
            <span className={styles.phone}>
              <Image
                src={screen.src}
                alt={screen.alt}
                width={600}
                height={1298}
                sizes="(max-width: 700px) 62vw, 260px"
              />
            </span>
            <p>
              <strong>{screen.title}</strong>
              <span>{screen.who}</span>
            </p>
          </li>
        ))}
      </ul>
      <figcaption className={styles.foot}>
        <p className="note">More of the app, shown with demo data.</p>
        <div className={`needs-script ${styles.steps}`}>
          <button
            type="button"
            className="control"
            disabled={!more.before}
            onClick={() => step(-1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="control"
            disabled={!more.after}
            onClick={() => step(1)}
          >
            Next
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
