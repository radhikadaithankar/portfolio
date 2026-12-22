"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";
import { ArmDraw } from "./demos/ArmDraw";
import { GanScrubber } from "./demos/GanScrubber";
import styles from "./HeroScreens.module.css";

/** The projects as lit screens on a stage. They lean towards the pointer. */
export function HeroScreens() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element || !matchMedia("(hover: hover)").matches) return;
    const aim = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;
    function follow() {
      now.x += (aim.x - now.x) * 0.07;
      now.y += (aim.y - now.y) * 0.07;
      element!.style.setProperty("--mx", now.x.toFixed(4));
      element!.style.setProperty("--my", now.y.toFixed(4));
      const left = Math.abs(aim.x - now.x) + Math.abs(aim.y - now.y);
      frame = left > 0.002 ? requestAnimationFrame(follow) : 0;
    }
    function onMove(event: PointerEvent) {
      if (window.scrollY > innerHeight * 1.3) return;
      const still = prefersReducedMotion();
      aim.x = still ? 0 : (event.clientX / innerWidth) * 2 - 1;
      aim.y = still ? 0 : (event.clientY / innerHeight) * 2 - 1;
      frame ||= requestAnimationFrame(follow);
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={host} className={styles.stage}>
      <Link
        href="#panda-manipulator"
        className={`needs-script ${styles.panel} ${styles.arm}`}
        aria-label="Go to the robot arm project"
      >
        <ArmDraw backdrop />
      </Link>
      <Link
        href="#generative-networks"
        className={`needs-script ${styles.panel} ${styles.digits}`}
        aria-label="Go to the generative network project"
      >
        <GanScrubber backdrop />
      </Link>
      <Link
        href="#eve-compass"
        className={styles.phones}
        aria-label="Go to the Eve Compass project"
      >
        {["teacher", "parent"].map((role) => (
          <span key={role} className={`${styles.phone} ${styles[role]}`}>
            <Image
              src={`/images/eve-${role}-home.webp`}
              alt=""
              width={600}
              height={1352}
              priority
              sizes="(max-width: 700px) 46vw, 320px"
            />
          </span>
        ))}
      </Link>
    </div>
  );
}
