"use client";

import { useEffect, useRef } from "react";
import type { ProjectMedia } from "@/data/projects";
import { prefersReducedMotion, subscribeMotion } from "@/lib/motion-preference";
import styles from "./ProjectVideo.module.css";

/** Loads and plays only while in view. A visitor's own pause is respected. */
export function ProjectVideo({ media }: { media: ProjectMedia }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let visible = false;
    let pausedByVisitor = false;
    const allowed = () =>
      visible && !document.hidden && !prefersReducedMotion();
    const sync = () => {
      if (!allowed()) video.pause();
      else if (!pausedByVisitor)
        // Autoplay may be blocked; the controls still work.
        void video.play().catch(() => undefined);
    };
    const onPause = () => {
      if (allowed()) pausedByVisitor = true;
    };
    const onPlay = () => {
      pausedByVisitor = false;
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.2 },
    );
    observer.observe(video);
    const stopMotion = subscribeMotion(sync);
    document.addEventListener("visibilitychange", sync);
    video.addEventListener("pause", onPause);
    video.addEventListener("play", onPlay);
    return () => {
      observer.disconnect();
      stopMotion();
      document.removeEventListener("visibilitychange", sync);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("play", onPlay);
    };
  }, []);

  return (
    <figure className={styles.figure}>
      <video
        ref={ref}
        src={media.src}
        poster={media.poster}
        aria-label={media.alt}
        muted
        loop
        playsInline
        controls
        preload="none"
      />
      {media.caption && (
        <figcaption className="note">{media.caption}</figcaption>
      )}
    </figure>
  );
}
