"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";
import { currentSilk, subscribeSilk } from "@/lib/silk-preference";
import history from "@/data/gan-epochs.json";
import styles from "./demos.module.css";

const { frames, losses } = history as { frames: number[]; losses: number[][] };
const side = 140;
const last = frames.length - 1;
/** The slider moves evenly through the saved grids, which crowd the early epochs. */
const place = (epoch: number) => {
  const next = frames.findIndex((frame) => frame >= epoch);
  if (next <= 0) return 0;
  return (
    next - 1 + (epoch - frames[next - 1]) / (frames[next] - frames[next - 1])
  );
};
const most = Math.max(...losses.flat());
const path = (column: number) =>
  losses
    .map(
      (row, i) =>
        `${i ? "L" : "M"}${((place(i + 1) / last) * 100).toFixed(2)} ${(60 - (row[column] / most) * 56).toFixed(2)}`,
    )
    .join("");
const paths = [path(1), path(0)];

const channel = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** The 5 x 5 sample grid at each stage of training, from noise to digits. */
export function GanScrubber() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheet = useRef<Uint8ClampedArray | null>(null);
  const step = useRef(0);
  const taken = useRef(false);
  const [value, setValue] = useState(0);

  function paint() {
    const canvas = canvasRef.current;
    const pixels = sheet.current;
    if (!canvas || !pixels) return;
    const ctx = canvas.getContext("2d")!;
    const image = ctx.createImageData(side, side);
    const from = Math.floor(step.current);
    const mix = step.current - from;
    const a = from * side * side * 4;
    const b = Math.min(last, from + 1) * side * side * 4;
    const low = channel(
      getComputedStyle(document.documentElement)
        .getPropertyValue("--deep")
        .trim(),
    );
    const high = [255, 250, 238];
    const mid = channel(currentSilk().weft);
    for (let i = 0; i < side * side * 4; i += 4) {
      const v = (pixels[a + i] * (1 - mix) + pixels[b + i] * mix) / 255;
      for (let c = 0; c < 3; c++)
        image.data[i + c] =
          v < 0.5
            ? low[c] + (mid[c] - low[c]) * v * 2
            : mid[c] + (high[c] - mid[c]) * (v * 2 - 1);
      image.data[i + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let alive = true;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const image = new Image();
        image.src = "/models/gan-epochs.webp";
        void image.decode().then(
          () => {
            if (!alive) return;
            const scratch = document.createElement("canvas");
            scratch.width = side;
            scratch.height = side * frames.length;
            const ctx = scratch.getContext("2d")!;
            ctx.drawImage(image, 0, 0);
            sheet.current = ctx.getImageData(
              0,
              0,
              scratch.width,
              scratch.height,
            ).data;
            if (prefersReducedMotion()) {
              step.current = last;
              setValue(last);
              paint();
              return;
            }
            paint();
            let start = 0;
            const play = (now: number) => {
              start ||= now;
              if (taken.current) return;
              const t = Math.min(1, (now - start) / 6500);
              step.current = t * last;
              setValue(step.current);
              paint();
              if (t < 1) frame = requestAnimationFrame(play);
            };
            frame = requestAnimationFrame(play);
          },
          () => undefined,
        );
      },
      { threshold: 0.35 },
    );
    observer.observe(canvas);
    const stop = subscribeSilk(paint);
    return () => {
      alive = false;
      observer.disconnect();
      cancelAnimationFrame(frame);
      stop();
    };
  }, []);

  const from = Math.floor(value);
  const epoch = Math.round(
    frames[from] +
      ((frames[from + 1] ?? frames[from]) - frames[from]) * (value - from),
  );
  return (
    <figure>
      <canvas
        ref={canvasRef}
        width={side}
        height={side}
        className={styles.samples}
        role="img"
        aria-label={`Twenty-five generated images after epoch ${epoch} of 100.`}
      />
      <div className={styles.epochs}>
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
          <path d={paths[0]} stroke="var(--accent)" />
          <path d={paths[1]} stroke="var(--second)" />
          <path
            d={`M${(value / last) * 100} 0V60`}
            stroke="var(--ink)"
            style={{ strokeWidth: 1 }}
          />
        </svg>
        <input
          type="range"
          min={0}
          max={last}
          step="any"
          value={value}
          aria-label="Training progress"
          aria-valuetext={`Epoch ${epoch} of 100`}
          onChange={(event) => {
            taken.current = true;
            step.current = Number(event.target.value);
            setValue(step.current);
            paint();
          }}
        />
        <p className={styles.legend}>
          <strong>
            {epoch === 0 ? "Untrained: only noise" : `Epoch ${epoch} of 100`}
          </strong>
          <span style={{ "--own": "var(--accent)" } as CSSProperties}>
            Generator loss
          </span>
          <span style={{ "--own": "var(--second)" } as CSSProperties}>
            Discriminator loss
          </span>
        </p>
      </div>
      <figcaption className={styles.caption}>
        <p className="note">
          Drag through the training. Every image starts as random noise. This is
          a fresh run of the notebook’s networks and settings, made for this
          page.
        </p>
      </figcaption>
    </figure>
  );
}
