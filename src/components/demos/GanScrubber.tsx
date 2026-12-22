"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";
import { subscribeTheme } from "@/lib/theme-preference";
import history from "@/data/gan-epochs.json";
import styles from "./demos.module.css";

const { frames, losses } = history as { frames: number[]; losses: number[][] };
const side = 140;
const tile = 28;
/** Space between samples, in sample pixels. */
const gap = 3;
const shown = side + gap * 4;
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

/** Empty, middle and full tones for the samples, from the theme's hex tokens. */
function readTones() {
  const css = getComputedStyle(document.documentElement);
  return ["low", "mid", "high"].map((name) => {
    const hex = css.getPropertyValue(`--sample-${name}`).trim();
    return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  });
}

/** The 5 x 5 sample grid at each stage of training, from noise to digits. */
export function GanScrubber({ backdrop = false }: { backdrop?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheet = useRef<Uint8ClampedArray | null>(null);
  const step = useRef(0);
  const taken = useRef(false);
  const tones = useRef<number[][] | null>(null);
  const [value, setValue] = useState(0);

  function paint() {
    const canvas = canvasRef.current;
    const pixels = sheet.current;
    if (!canvas || !pixels) return;
    const [low, mid, high] = (tones.current ??= readTones());
    const ctx = canvas.getContext("2d")!;
    const image = ctx.createImageData(shown, shown);
    const from = Math.floor(step.current);
    const mix = step.current - from;
    const a = from * side * side;
    const b = Math.min(last, from + 1) * side * side;
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++) {
        const i = y * side + x;
        const v =
          (pixels[(a + i) * 4] * (1 - mix) + pixels[(b + i) * 4] * mix) / 255;
        const to =
          ((y + Math.floor(y / tile) * gap) * shown +
            x +
            Math.floor(x / tile) * gap) *
          4;
        for (let c = 0; c < 3; c++)
          image.data[to + c] =
            v < 0.5
              ? low[c] + (mid[c] - low[c]) * v * 2
              : mid[c] + (high[c] - mid[c]) * (v * 2 - 1);
        image.data[to + 3] = 255;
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
    const stopTheme = subscribeTheme(() => {
      tones.current = null;
      paint();
    });
    return () => {
      alive = false;
      observer.disconnect();
      cancelAnimationFrame(frame);
      stopTheme();
    };
  }, []);

  if (backdrop)
    return (
      <canvas ref={canvasRef} width={shown} height={shown} aria-hidden="true" />
    );

  const from = Math.floor(value);
  const epoch = Math.round(
    frames[from] +
      ((frames[from + 1] ?? frames[from]) - frames[from]) * (value - from),
  );
  return (
    <figure>
      <div className={`scene needs-script ${styles.split}`}>
        <div className={styles.board}>
          <canvas
            ref={canvasRef}
            width={shown}
            height={shown}
            className={styles.samples}
            role="img"
            aria-label={`Twenty-five generated images after epoch ${epoch} of 100.`}
          />
        </div>
        <div className={styles.epochs}>
          <p className={styles.epoch}>
            Epoch <strong>{epoch}</strong> <span>of 100</span>
          </p>
          <svg
            viewBox="0 0 100 60"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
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
            style={{ "--fill": `${(value / last) * 100}%` } as CSSProperties}
            aria-valuetext={`Epoch ${epoch} of 100`}
            onChange={(event) => {
              taken.current = true;
              step.current = Number(event.target.value);
              setValue(step.current);
              paint();
            }}
          />
          <p className={styles.legend}>
            <span style={{ "--own": "var(--accent)" } as CSSProperties}>
              Generator loss
            </span>
            <span style={{ "--own": "var(--second)" } as CSSProperties}>
              Discriminator loss
            </span>
          </p>
        </div>
      </div>
      <figcaption className={styles.caption}>
        <p className="note needs-script">
          Drag through the training. Every image starts as random noise. This is
          a fresh run of the notebook’s networks and settings, made for this
          page.
        </p>
        <p className="note without-script">
          This demo runs in the browser and needs JavaScript.
        </p>
      </figcaption>
    </figure>
  );
}
