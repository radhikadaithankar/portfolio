"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";
import styles from "./PhoneSeam.module.css";

const views = [
  {
    role: "Teacher",
    src: "/images/eve-teacher-home.webp",
    alt: "Eve Compass home screen for a teacher: check in, the class happening now, take attendance and today's briefing.",
    text: "Marks attendance and sets homework from their phone.",
  },
  {
    role: "Parent",
    src: "/images/eve-parent-home.webp",
    alt: "Eve Compass home screen for a parent: their child's current lesson, homework to review, attendance and fees.",
    text: "Hears about both as soon as they are recorded.",
  },
];

/**
 * One phone, two people. Dragging the seam moves between their screens.
 * `lead` is for a page that opens with it: the screens then load at once.
 */
export function PhoneSeam({ lead = false }: { lead?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [seam, setSeam] = useState(50);
  const touched = useRef(false);

  // One slow pass on first sight shows that the seam moves.
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (prefersReducedMotion()) return;
        let start = 0;
        const sweep = (now: number) => {
          start ||= now;
          const t = Math.min(1, (now - start) / 2600);
          if (touched.current) return;
          setSeam(50 + 42 * Math.sin(t * Math.PI * 2) * (1 - t * 0.35));
          if (t < 1) frame = requestAnimationFrame(sweep);
          else setSeam(50);
        };
        frame = requestAnimationFrame(sweep);
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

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
            data-quiet={(index ? seam > 82 : seam < 18) || undefined}
          >
            <strong>{view.role}</strong>
            <span>{view.text}</span>
          </div>
        ))}
        <div className={styles.phone}>
          <div className={styles.screen}>
            {views.map((view) => (
              <Image
                key={view.role}
                src={view.src}
                alt={view.alt}
                width={520}
                height={1125}
                sizes="(max-width: 700px) 62vw, 340px"
                priority={lead}
              />
            ))}
          </div>
          <span className={styles.thread} aria-hidden="true">
            <i />
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(seam)}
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
        <span className="needs-script">Drag across the phone. </span>
        Shown with a demo school and made-up names.
      </figcaption>
    </figure>
  );
}
