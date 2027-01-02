"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";
import { onScroll } from "@/lib/reading";
import styles from "./demos.module.css";
import own from "./SchoolHours.module.css";

/** Minutes past midnight at which the school's website was photographed. */
const hours = [
  240, 345, 400, 440, 480, 560, 640, 720, 800, 880, 960, 1065, 1110, 1170, 1290,
];
const first = hours[0];
const last = hours.at(-1)!;
const noon = 720;

const clock = (minutes: number) => {
  const hour = Math.floor(minutes / 60);
  const rest = String(minutes % 60).padStart(2, "0");
  return `${hour % 12 || 12}:${rest} ${hour < 12 ? "am" : "pm"}`;
};

/** How far each photograph covers the one before it. */
const cover = (now: number) =>
  hours.map((hour, i) =>
    i === 0
      ? 1
      : Math.min(1, Math.max(0, (now - hours[i - 1]) / (hour - hours[i - 1]))),
  );

/**
 * The first screen of the school's website through one day. The day passes as
 * the page scrolls, until the visitor moves the clock.
 */
export function SchoolHours() {
  const view = useRef<HTMLDivElement>(null);
  const taken = useRef(false);
  const [now, setNow] = useState(noon);

  useEffect(
    () =>
      onScroll(view.current!, () => {
        if (taken.current || prefersReducedMotion()) return;
        const box = view.current!.getBoundingClientRect();
        const passed = (innerHeight - box.top) / (innerHeight + box.height);
        const day = Math.min(1, Math.max(0, (passed - 0.3) / 0.45));
        setNow(Math.round((first + day * (last - first)) / 5) * 5);
      }),
    [],
  );

  const shown = cover(now);
  return (
    <div ref={view} className={`scene ${own.view}`}>
      <div
        role="img"
        aria-label={`The first screen of the school website at ${clock(now)}: the word Chintamani behind the school building.`}
      >
        {hours.map((hour, i) => (
          <picture
            key={hour}
            style={{
              opacity: shown[i],
              visibility:
                !shown[i] || shown[i + 1] === 1 ? "hidden" : undefined,
            }}
          >
            <source
              media="(max-width: 700px)"
              srcSet={`/images/school/tall-${hour}.webp`}
              width={800}
              height={1000}
            />
            <img
              src={`/images/school/wide-${hour}.webp`}
              width={1800}
              height={945}
              alt=""
              loading="lazy"
              decoding="async"
            />
          </picture>
        ))}
      </div>
      <div className={`needs-script ${own.clock}`}>
        <p>{clock(now)}</p>
        <input
          className={styles.range}
          type="range"
          min={first}
          max={last}
          step={5}
          value={now}
          aria-label="Time of day at the school"
          aria-valuetext={clock(now)}
          style={
            {
              "--fill": `${((now - first) / (last - first)) * 100}%`,
            } as CSSProperties
          }
          onChange={(event) => {
            taken.current = true;
            setNow(Number(event.target.value));
          }}
        />
      </div>
    </div>
  );
}
