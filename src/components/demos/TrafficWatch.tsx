"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion, subscribeMotion } from "@/lib/motion-preference";
import traffic from "@/data/traffic-boxes.json";
import styles from "./demos.module.css";
import own from "./TrafficWatch.module.css";

const { fps, labels, frames } = traffic;
/** The moment the poster shows, in seconds. */
const poster = 1;
/** Mint in both themes, because the footage is dark in both. */
const mint = "#8af0c6";

/** Draws what the tracker found at one moment: a number and a box for each. */
function paint(canvas: HTMLCanvasElement, seconds: number) {
  const scale = Math.min(2, devicePixelRatio);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (canvas.width !== Math.round(width * scale)) {
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
  }
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.font = `560 ${width < 500 ? 12 : 14}px ${getComputedStyle(canvas).fontFamily}`;
  ctx.textBaseline = "middle";
  const found = frames[Math.min(frames.length - 1, Math.floor(seconds * fps))];
  for (const [id, label, x1, y1, x2, y2] of found) {
    const left = (x1 / 1000) * width;
    const top = (y1 / 1000) * height;
    const wide = ((x2 - x1) / 1000) * width;
    const high = ((y2 - y1) / 1000) * height;
    ctx.strokeStyle = mint;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(left, top, wide, high, 8);
    ctx.stroke();
    const name = `${id}  ${labels[label]}`;
    const tag = ctx.measureText(name).width + 16;
    const from = Math.min(Math.max(0, left), width - tag);
    ctx.fillStyle = mint;
    ctx.beginPath();
    ctx.roundRect(from, Math.max(0, top - 28), tag, 23, 7);
    ctx.fill();
    ctx.fillStyle = "#08120f";
    ctx.fillText(name, from + 8, Math.max(0, top - 28) + 12);
  }
}

/** Street footage with VisionTrack's own results drawn over it. */
export function TrafficWatch() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedByVisitor = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [boxes, setBoxes] = useState(true);

  useEffect(() => {
    const video = videoRef.current!;
    const canvas = canvasRef.current!;
    let visible = false;
    let frame = 0;
    const show = () =>
      paint(canvas, video.played.length ? video.currentTime : poster);
    const tick = () => {
      show();
      frame = requestAnimationFrame(tick);
    };
    const onPlay = () => {
      cancelAnimationFrame(frame);
      tick();
      setPlaying(true);
    };
    const onPause = () => {
      cancelAnimationFrame(frame);
      show();
      setPlaying(false);
    };
    const sync = () => {
      if (!visible || document.hidden) video.pause();
      else if (!pausedByVisitor.current && !prefersReducedMotion())
        // Autoplay may be blocked. The button still works.
        void video.play().catch(() => undefined);
    };
    const stopMotion = subscribeMotion(() => {
      if (prefersReducedMotion()) video.pause();
      else sync();
    });
    const sight = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.3 },
    );
    const size = new ResizeObserver(show);
    sight.observe(video);
    size.observe(canvas);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    document.addEventListener("visibilitychange", sync);
    return () => {
      stopMotion();
      sight.disconnect();
      size.disconnect();
      cancelAnimationFrame(frame);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  function toggle() {
    const video = videoRef.current!;
    pausedByVisitor.current = !video.paused;
    if (video.paused) void video.play().catch(() => undefined);
    else video.pause();
  }

  return (
    <figure>
      <div className={`scene ${own.view}`}>
        <video
          ref={videoRef}
          src="/media/traffic.mp4"
          poster="/media/traffic.jpg"
          width={1080}
          height={640}
          aria-label="Cars passing on a street at sunset. Each one the tracker finds has a numbered box that moves with it."
          muted
          loop
          playsInline
          preload="none"
        />
        <canvas ref={canvasRef} aria-hidden="true" hidden={!boxes} />
      </div>
      <figcaption className={styles.caption}>
        <p className="note">
          VisionTrack’s own results on a stock clip. It gets some wrong: watch
          for a car it calls a truck.
        </p>
        <div className={`needs-script ${styles.controls}`}>
          <button type="button" className="control" onClick={toggle}>
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            className="control"
            onClick={() => setBoxes(!boxes)}
          >
            {boxes ? "Hide the boxes" : "Show the boxes"}
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
