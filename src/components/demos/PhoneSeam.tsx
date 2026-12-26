"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { schoolDay } from "@/data/projects";
import { playOnce } from "@/lib/play-once";
import { onScroll, reached } from "@/lib/reading";
import styles from "./PhoneSeam.module.css";

const views = [
  {
    role: "Teacher",
    src: "/images/eve-teacher-home.webp",
    alt: "Eve Compass home screen for a teacher: check in, the next class, take attendance and today's briefing.",
    text: "Marks attendance and sets homework from their phone.",
  },
  {
    role: "Parent",
    src: "/images/eve-parent-home.webp",
    alt: "Eve Compass home screen for a parent: today's plan, homework to review, attendance and fees.",
    text: "Hears about both as soon as they are recorded.",
  },
];

/**
 * One phone, two people. Dragging the seam moves between their screens.
 * `lead` is for a page that opens with it: the screens then load at once.
 * With a `day`, more screens wipe across as the page scrolls past the texts
 * marked `data-text` in the same `data-day` block. A teacher's screen comes
 * from the teacher's side, a parent's from the other.
 */
export function PhoneSeam({
  lead = false,
  day,
}: {
  lead?: boolean;
  day?: typeof schoolDay;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [seam, setSeam] = useState(50);
  const touched = useRef(false);
  const dayPhone = useRef<HTMLDivElement>(null);
  /** The screen of the day on show. 0 is the seam between the two homes. */
  const [shown, setShown] = useState(0);

  // One slow pass on first sight shows that the seam moves.
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let stopSweep = () => {};
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        stopSweep = playOnce(
          2600,
          (t) =>
            setSeam(
              t < 1 ? 50 + 42 * Math.sin(t * Math.PI * 2) * (1 - t * 0.35) : 50,
            ),
          () => touched.current,
        );
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      stopSweep();
    };
  }, []);

  useEffect(() => {
    const phone = dayPhone.current;
    const block = phone?.closest("[data-day]");
    if (!phone || !day || !block) return;
    const texts = [...block.querySelectorAll("[data-text]")];
    const screens = [...phone.querySelectorAll<HTMLElement>("[data-screen]")];
    return onScroll(block, () => {
      const pinned = getComputedStyle(screens[0]).display !== "none";
      // On a phone there is only a short space for words under the pinned one,
      // so its screen is ready as the first of them shows.
      const opened = !pinned
        ? day.map(() => 0)
        : innerWidth > 900
          ? reached(texts).slice(1)
          : reached(
              texts.map((text) => text.firstElementChild!),
              { line: 0.98, half: 0.1 },
            ).slice(1);
      const moving = opened.findIndex((value) => value > 0 && value < 1);
      opened.forEach((value, i) =>
        screens[i].style.setProperty("--open", value.toFixed(4)),
      );
      const open = moving < 0 ? 0 : opened[moving];
      const fromTeacher = moving >= 0 && day[moving].role === "Teacher";
      phone.style.setProperty(
        "--sweep",
        (fromTeacher ? open : 1 - open).toFixed(4),
      );
      phone.style.setProperty(
        "--sweeping",
        Math.min(1, Math.sin(open * Math.PI) * 4).toFixed(3),
      );
      setShown(opened.filter((value) => value > 0.5).length);
    });
  }, [day]);

  const role = shown && day ? day[shown - 1].role : null;
  const quiet = (index: number) =>
    role ? views[index].role !== role : index ? seam > 82 : seam < 18;

  return (
    <figure className={styles.figure}>
      <div
        ref={host}
        className={styles.scene}
        style={{ "--seam": seam / 100 } as CSSProperties}
      >
        {views.map((view, index) => (
          <div
            key={view.role}
            className={styles.role}
            data-quiet={quiet(index) || undefined}
          >
            <strong>{view.role}</strong>
            <span>{view.text}</span>
          </div>
        ))}
        <div
          ref={dayPhone}
          className={styles.phone}
          data-covered={shown > 0 || undefined}
        >
          <div className={styles.screen}>
            {views.map((view) => (
              <Image
                key={view.role}
                src={view.src}
                alt={view.alt}
                width={600}
                height={1352}
                sizes="(max-width: 700px) 62vw, 340px"
                priority={lead}
              />
            ))}
          </div>
          {day && (
            <div className={styles.day}>
              {day.map((screen) => (
                <div
                  key={screen.src}
                  data-screen={screen.role}
                  style={{ background: screen.edge }}
                >
                  <Image
                    src={screen.src}
                    alt={screen.alt}
                    width={600}
                    height={1298}
                    sizes="(max-width: 700px) 62vw, 340px"
                  />
                </div>
              ))}
            </div>
          )}
          <span className={styles.thread} aria-hidden="true" />
          <span className={styles.knob} aria-hidden="true" />
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(seam)}
            className="needs-script"
            disabled={shown > 0}
            aria-label="Move between the teacher's screen and the parent's screen"
            aria-valuetext={`${Math.round(seam)}% teacher, ${100 - Math.round(seam)}% parent`}
            onPointerDown={() => {
              touched.current = true;
            }}
            onChange={(event) => {
              touched.current = true;
              setSeam(Number(event.target.value));
            }}
          />
        </div>
      </div>
      <figcaption className="note">
        <span className={`needs-script ${styles.hint}`}>
          Drag across the phone.{" "}
        </span>
        Shown with a demo school and made-up names.
      </figcaption>
    </figure>
  );
}
